import type { AgentMessage } from '../types';

export interface GeminiFallbackRequest {
  apiKey: string;
  model: string;
  prompt: string;
  memorySummary?: string;
  recentMessages?: AgentMessage[];
  webContext?: string;
}

export interface GeminiFallbackResult {
  ok: boolean;
  text: string;
  error?: string;
  latencyMs: number;
}

export interface UiTreeNode {
  text: string;
  desc?: string;
  cls?: string;
  x: number;
  y: number;
  clickable?: boolean;
}

export interface PlannedPhoneStep {
  action:
    | 'launch_app'
    | 'tap'
    | 'type_text'
    | 'swipe'
    | 'press_key'
    | 'device_control'
    | 'open_url'
    | 'wait'
    | 'done'
    | 'ask_user';
  reason: string;
  appName?: string;
  x?: number;
  y?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  text?: string;
  key?: string;
  deviceAction?: string;
  url?: string;
  summary?: string;
}

const DEFAULT_MODEL = 'gemini-2.5-flash';

function extractCandidateText(json: unknown): string {
  const data = json as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  return parts
    .map((p) => p.text ?? '')
    .join('')
    .trim();
}

export const cloudFallback = {
  async chat(req: GeminiFallbackRequest): Promise<GeminiFallbackResult> {
    const start = Date.now();
    const apiKey = req.apiKey.trim();
    const model = (req.model || DEFAULT_MODEL).trim();

    if (!apiKey) {
      return {
        ok: false,
        text: '',
        error: 'No Gemini API key configured in System settings.',
        latencyMs: 0,
      };
    }

    const systemLines = [
      'You are Cactus Field, a concise, helpful personal Android assistant running on the user’s phone.',
      'Be direct, practical, and phone-screen friendly (short paragraphs or tight bullets, no filler).',
      'Never invent private data. Only use the provided user memories and fetched context.',
    ];
    if (req.memorySummary) {
      systemLines.push(`\nUser Context & Memories:\n${req.memorySummary}`);
    }
    if (req.webContext) {
      systemLines.push(`\nLive Fetched Context (from local Termux bridge):\n${req.webContext.slice(0, 6000)}`);
    }

    const historyContents = (req.recentMessages ?? [])
      .slice(-6)
      .filter((m) => m.text && m.text.trim().length > 0)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text.slice(0, 1200) }],
      }));

    // Ensure the current prompt is the final user turn
    const lastTurn = historyContents[historyContents.length - 1];
    if (!lastTurn || lastTurn.role !== 'user' || lastTurn.parts[0].text !== req.prompt) {
      historyContents.push({
        role: 'user',
        parts: [{ text: req.prompt }],
      });
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 18000);
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemLines.join('\n') }] },
            contents: historyContents,
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 700,
            },
          }),
          signal: controller.signal,
        }
      );
      clearTimeout(timer);

      const latencyMs = Math.max(1, Date.now() - start);
      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        return {
          ok: false,
          text: '',
          error: `Gemini API HTTP ${res.status}${errBody ? `: ${errBody.slice(0, 140)}` : ''}`,
          latencyMs,
        };
      }

      const json = await res.json();
      const reply = extractCandidateText(json);
      if (!reply) {
        return {
          ok: false,
          text: '',
          error: 'Gemini API returned an empty response.',
          latencyMs,
        };
      }
      return { ok: true, text: reply, latencyMs };
    } catch (err) {
      return {
        ok: false,
        text: '',
        error: err instanceof Error ? err.message : 'Network error reaching Gemini API.',
        latencyMs: Math.max(1, Date.now() - start),
      };
    }
  },

  async testKey(apiKey: string, model = DEFAULT_MODEL): Promise<{ ok: boolean; message: string }> {
    const res = await this.chat({
      apiKey,
      model,
      prompt: 'Reply with only: OK',
    });
    if (res.ok) {
      return { ok: true, message: `Gemini API connected (${model}, ${res.latencyMs}ms).` };
    }
    return { ok: false, message: res.error || 'Could not verify Gemini API key.' };
  },

  async planNextPhoneStep(params: {
    apiKey: string;
    model: string;
    goal: string;
    stepNumber: number;
    maxSteps: number;
    history: string[];
    uiNodes: UiTreeNode[];
  }): Promise<PlannedPhoneStep> {
    const compactNodes = params.uiNodes
      .slice(0, 45)
      .map((n, i) => `[${i}] "${n.text || n.desc || n.cls || 'node'}" @(${n.x},${n.y})${n.clickable ? ' clickable' : ''}`)
      .join('\n');

    const prompt = [
      `Goal: ${params.goal}`,
      `Step ${params.stepNumber} of ${params.maxSteps}.`,
      params.history.length > 0 ? `Previous steps:\n${params.history.join('\n')}` : 'Previous steps: none yet.',
      compactNodes ? `Visible Android UI elements:\n${compactNodes}` : 'Visible Android UI elements: (unavailable — start by launching the right app or using a direct action).',
      '',
      'Return ONLY valid JSON (no markdown fences) for the SINGLE next step:',
      '{"action":"launch_app|tap|type_text|swipe|press_key|device_control|open_url|wait|done|ask_user","reason":"short reason","appName":"...","x":540,"y":1200,"x1":540,"y1":1600,"x2":540,"y2":600,"text":"...","key":"HOME|BACK|ENTER|RECENTS","deviceAction":"wifi_on|wifi_off|bt_on|bt_off|dnd_on|dnd_off|torch_on|torch_off|battery|volume_up|volume_down|volume_mute|read_notifications","url":"https://...","summary":"final summary when done"}',
      'Safety rule: if the next step would send a message, place a call, make a purchase, or delete data, return action="ask_user" with a clear reason.',
    ].join('\n');

    const res = await this.chat({
      apiKey: params.apiKey,
      model: params.model,
      prompt,
    });

    if (!res.ok) {
      return { action: 'done', reason: res.error || 'Planner failed', summary: res.error };
    }

    try {
      const cleaned = res.text
        .replace(/^```(?:json)?/i, '')
        .replace(/```$/i, '')
        .trim();
      const parsed = JSON.parse(cleaned) as Partial<PlannedPhoneStep>;
      if (!parsed.action) {
        return { action: 'done', reason: 'No action returned', summary: res.text };
      }
      return {
        action: parsed.action,
        reason: parsed.reason || 'Next step',
        appName: parsed.appName,
        x: parsed.x,
        y: parsed.y,
        x1: parsed.x1,
        y1: parsed.y1,
        x2: parsed.x2,
        y2: parsed.y2,
        text: parsed.text,
        key: parsed.key,
        deviceAction: parsed.deviceAction,
        url: parsed.url,
        summary: parsed.summary,
      };
    } catch {
      return { action: 'done', reason: 'Completed', summary: res.text };
    }
  },
};
