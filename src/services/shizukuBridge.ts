import type {
  BridgeConfig,
  BridgeConnectionStatus,
  PhoneControlActionType,
  TelegramBotConfig,
} from '../types';

const DEMO_PHONE_SCREEN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900">
  <rect width="1200" height="900" fill="#18181D"/>
  <rect x="405" y="42" width="390" height="816" rx="44" fill="#0B0C10" stroke="#2D2E38" stroke-width="5"/>
  <text x="438" y="84" fill="#E4E4E7" font-family="system-ui,sans-serif" font-size="16" font-weight="600">9:41</text>
  <circle cx="600" cy="76" r="7" fill="#18181E" stroke="#272730" stroke-width="2"/>
  <text x="716" y="84" fill="#D4D4D8" font-family="system-ui,sans-serif" font-size="14" font-weight="600">5G  88%</text>
  <rect x="438" y="106" width="324" height="48" rx="24" fill="#181920" stroke="#2C2E3A" stroke-width="2"/>
  <circle cx="464" cy="130" r="8" fill="none" stroke="#9CA3AF" stroke-width="2"/>
  <line x1="470" y1="136" x2="475" y2="141" stroke="#9CA3AF" stroke-width="2"/>
  <text x="486" y="135" fill="#9CA3AF" font-family="system-ui,sans-serif" font-size="15">Search phone &amp; dashboard</text>
  <text x="442" y="196" fill="#F4F4F5" font-family="system-ui,sans-serif" font-size="22" font-weight="700">Today Overview</text>
  <rect x="438" y="218" width="324" height="154" rx="18" fill="#132222" stroke="#14B8A6" stroke-opacity="0.45" stroke-width="2"/>
  <rect x="456" y="238" width="28" height="28" rx="7" fill="#14B8A6" fill-opacity="0.2"/>
  <text x="464" y="258" fill="#2DD4BF" font-family="system-ui,sans-serif" font-size="15" font-weight="700">26</text>
  <text x="494" y="257" fill="#5EEAD4" font-family="system-ui,sans-serif" font-size="13" font-weight="600">Upcoming Calendar Reminder</text>
  <text x="456" y="294" fill="#FAFAFA" font-family="system-ui,sans-serif" font-size="22" font-weight="700">Team Standup</text>
  <text x="456" y="322" fill="#D4D4D8" font-family="system-ui,sans-serif" font-size="14">10:30 AM · Project X Sync (Video Call)</text>
  <rect x="688" y="326" width="58" height="28" rx="8" fill="#14B8A6"/>
  <text x="703" y="345" fill="#09090B" font-family="system-ui,sans-serif" font-size="13" font-weight="700">Join</text>
  <rect x="438" y="384" width="324" height="158" rx="18" fill="#121A24" stroke="#38BDF8" stroke-opacity="0.45" stroke-width="2"/>
  <circle cx="470" cy="422" r="16" fill="#0284C7"/>
  <text x="464" y="427" fill="#FFFFFF" font-family="system-ui,sans-serif" font-size="14" font-weight="700">P</text>
  <text x="496" y="418" fill="#7DD3FC" font-family="system-ui,sans-serif" font-size="13" font-weight="600">SMS Notification · Priya</text>
  <text x="698" y="418" fill="#94A3B8" font-family="system-ui,sans-serif" font-size="12">9:32 AM</text>
  <text x="456" y="462" fill="#F4F4F5" font-family="system-ui,sans-serif" font-size="16" font-weight="600">Send flight confirmation #AX492</text>
  <text x="456" y="486" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="15">before 5 PM today please.</text>
  <text x="456" y="522" fill="#38BDF8" font-family="system-ui,sans-serif" font-size="13" font-weight="600">Reply     Mark as read</text>
  <rect x="438" y="554" width="324" height="140" rx="18" fill="#1F1912" stroke="#F59E0B" stroke-opacity="0.45" stroke-width="2"/>
  <text x="456" y="582" fill="#FCD34D" font-family="system-ui,sans-serif" font-size="13" font-weight="600">Ride Receipt · Metro Ride</text>
  <text x="456" y="622" fill="#FAFAFA" font-family="system-ui,sans-serif" font-size="24" font-weight="700">$18.40 Paid</text>
  <text x="456" y="652" fill="#D4D4D8" font-family="system-ui,sans-serif" font-size="14">Tue, Oct 26 · 8:15 AM · Downtown</text>
  <text x="668" y="676" fill="#FBBF24" font-family="system-ui,sans-serif" font-size="13" font-weight="600">View details</text>
  <line x1="438" y1="766" x2="762" y2="766" stroke="#24242E" stroke-width="1.5"/>
  <text x="462" y="802" fill="#A1A1AA" font-family="system-ui,sans-serif" font-size="13">Home</text>
  <text x="546" y="802" fill="#A1A1AA" font-family="system-ui,sans-serif" font-size="13">Search</text>
  <text x="626" y="802" fill="#A1A1AA" font-family="system-ui,sans-serif" font-size="13">Alerts</text>
  <text x="706" y="802" fill="#A1A1AA" font-family="system-ui,sans-serif" font-size="13">Profile</text>
  <rect x="545" y="832" width="110" height="5" rx="3" fill="#52525B"/>
</svg>`;

export const DEMO_PHONE_SCREEN_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  DEMO_PHONE_SCREEN_SVG
)}`;

export interface BridgeHealthResponse {
  status: BridgeConnectionStatus;
  connected: boolean;
  simulated: boolean;
  latencyMs: number;
  bridgeVersion?: string;
  shizukuReady?: boolean;
  message: string;
}

export interface BridgeActionResult {
  ok: boolean;
  simulated: boolean;
  summary: string;
  screenshotUrl?: string;
  raw?: Record<string, unknown>;
}

/**
 * Validates that a configured bridge URL uses http/https and points to a safe local host.
 */
export function validateBridgeUrl(rawUrl: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Bridge URL is required.' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        valid: false,
        normalized: '',
        error: 'Bridge URL must start with http:// or https://.',
      };
    }
    const host = parsed.hostname.toLowerCase();
    const isLoopbackOrLan =
      host === '127.0.0.1' ||
      host === 'localhost' ||
      host === '::1' ||
      /^192\.168\.\d{1,3}\.\d{1,3}$/.test(host) ||
      /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host);

    if (!isLoopbackOrLan) {
      return {
        valid: false,
        normalized: '',
        error: 'For security, Bridge URL must target localhost (127.0.0.1) or a private LAN IP.',
      };
    }
    return { valid: true, normalized: trimmed };
  } catch {
    return { valid: false, normalized: '', error: 'Enter a valid URL such as http://127.0.0.1:8787.' };
  }
}

/**
 * Parses and validates mandatory Telegram numeric Chat ID whitelist entries.
 */
export function parseTelegramChatWhitelist(raw: string): {
  valid: boolean;
  ids: string[];
  error?: string;
} {
  const tokens = raw
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    return {
      valid: false,
      ids: [],
      error: 'At least one numeric Allowed Telegram Chat ID is mandatory before linking.',
    };
  }

  const invalid = tokens.filter((t) => !/^-?\d{5,20}$/.test(t));
  if (invalid.length > 0) {
    return {
      valid: false,
      ids: [],
      error: `Invalid Chat ID(s): ${invalid.join(', ')}. Use numeric Telegram IDs only.`,
    };
  }

  return { valid: true, ids: Array.from(new Set(tokens)) };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 2400
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

function buildHeaders(secretToken: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (secretToken.trim()) {
    headers['X-Bridge-Token'] = secretToken.trim();
  }
  return headers;
}

export const shizukuBridge = {
  async testConnection(config: BridgeConfig): Promise<BridgeHealthResponse> {
    const check = validateBridgeUrl(config.url);
    if (!check.valid) {
      return {
        status: 'disconnected',
        connected: false,
        simulated: false,
        latencyMs: 0,
        message: check.error || 'Invalid bridge URL.',
      };
    }

    const start = Date.now();
    try {
      const res = await fetchWithTimeout(
        `${check.normalized}/health`,
        {
          method: 'GET',
          headers: buildHeaders(config.secretToken),
        },
        1800
      );
      const latencyMs = Math.max(1, Date.now() - start);
      if (!res.ok) {
        return {
          status: 'disconnected',
          connected: false,
          simulated: false,
          latencyMs,
          message: `Bridge responded with HTTP ${res.status}. Check local secret token.`,
        };
      }
      const data = (await res.json().catch(() => ({}))) as {
        version?: string;
        shizuku?: boolean;
      };
      return {
        status: 'connected',
        connected: true,
        simulated: false,
        latencyMs,
        bridgeVersion: data.version || '2.0',
        shizukuReady: data.shizuku ?? true,
        message: `Connected to Termux/Shizuku bridge (${latencyMs}ms).`,
      };
    } catch {
      const latencyMs = Math.max(1, Date.now() - start);
      return {
        status: 'disconnected',
        connected: false,
        simulated: false,
        latencyMs,
        message: `Local bridge offline at ${check.normalized}. Start bridge.py in Termux for live Android control.`,
      };
    }
  },

  async captureScreen(config: BridgeConfig): Promise<BridgeActionResult> {
    const check = validateBridgeUrl(config.url);
    if (check.valid) {
      try {
        const res = await fetchWithTimeout(
          `${check.normalized}/action/screenshot`,
          {
            method: 'POST',
            headers: buildHeaders(config.secretToken),
            body: JSON.stringify({ format: 'jpeg', quality: 85 }),
          },
          3000
        );
        if (res.ok) {
          const data = (await res.json()) as { dataUrl?: string; width?: number; height?: number };
          if (data.dataUrl) {
            return {
              ok: true,
              simulated: false,
              screenshotUrl: data.dataUrl,
              summary: `Captured live Android screen via Shizuku (${data.width ?? 1080}×${data.height ?? 2400}).`,
              raw: data,
            };
          }
        }
      } catch {
        // Offline below
      }
    }

    return {
      ok: false,
      simulated: true,
      screenshotUrl: DEMO_PHONE_SCREEN_URL,
      summary:
        'Termux/Shizuku bridge is offline — showing sample dashboard preview instead of a live screenshot.',
      raw: { mode: 'offline-preview', preset: 'phonescreen' },
    };
  },

  async setTorch(config: BridgeConfig, enabled: boolean): Promise<BridgeActionResult> {
    const check = validateBridgeUrl(config.url);
    if (!check.valid) {
      return { ok: false, simulated: false, summary: check.error || 'Invalid bridge URL.' };
    }
    try {
      const res = await fetchWithTimeout(
        `${check.normalized}/action/torch`,
        {
          method: 'POST',
          headers: buildHeaders(config.secretToken),
          body: JSON.stringify({ enabled }),
        },
        2200
      );
      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as { summary?: string };
        return {
          ok: true,
          simulated: false,
          summary: data.summary || `Hardware flashlight turned ${enabled ? 'ON' : 'OFF'} via Termux.`,
          raw: data,
        };
      }
    } catch {
      // Offline
    }
    return {
      ok: false,
      simulated: false,
      summary: `Bridge offline at ${check.normalized} — could not toggle hardware torch.`,
    };
  },

  async getUiTree(config: BridgeConfig): Promise<{
    ok: boolean;
    nodes: Array<{ text: string; desc?: string; cls?: string; x: number; y: number; clickable?: boolean }>;
    summary: string;
  }> {
    const check = validateBridgeUrl(config.url);
    if (!check.valid) return { ok: false, nodes: [], summary: check.error || 'Invalid bridge URL.' };
    try {
      const res = await fetchWithTimeout(
        `${check.normalized}/action/ui_tree`,
        { method: 'POST', headers: buildHeaders(config.secretToken), body: '{}' },
        4500
      );
      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          nodes?: Array<{ text: string; desc?: string; cls?: string; x: number; y: number; clickable?: boolean }>;
          summary?: string;
        };
        return {
          ok: data.ok !== false,
          nodes: Array.isArray(data.nodes) ? data.nodes : [],
          summary: data.summary || `Read ${data.nodes?.length ?? 0} UI elements.`,
        };
      }
    } catch {
      // Offline
    }
    return {
      ok: false,
      nodes: [],
      summary: `Bridge offline at ${check.normalized} — could not inspect Android UI tree.`,
    };
  },

  async fetchNews(
    config: BridgeConfig,
    topic: string
  ): Promise<{
    ok: boolean;
    items: Array<{ title: string; source?: string; link?: string; pubDate?: string }>;
    summary: string;
  }> {
    const check = validateBridgeUrl(config.url);
    if (!check.valid) return { ok: false, items: [], summary: check.error || 'Invalid bridge URL.' };
    try {
      const res = await fetchWithTimeout(
        `${check.normalized}/action/news`,
        {
          method: 'POST',
          headers: buildHeaders(config.secretToken),
          body: JSON.stringify({ topic: topic || 'top' }),
        },
        6500
      );
      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          items?: Array<{ title: string; source?: string; link?: string; pubDate?: string }>;
          summary?: string;
        };
        return {
          ok: data.ok !== false,
          items: Array.isArray(data.items) ? data.items : [],
          summary: data.summary || `Fetched ${data.items?.length ?? 0} headlines.`,
        };
      }
    } catch {
      // Offline
    }
    return {
      ok: false,
      items: [],
      summary: `Bridge offline at ${check.normalized} — start bridge.py in Termux to fetch live news.`,
    };
  },

  async fetchWeb(
    config: BridgeConfig,
    url: string
  ): Promise<{ ok: boolean; title?: string; text: string; summary: string }> {
    const check = validateBridgeUrl(config.url);
    if (!check.valid) return { ok: false, text: '', summary: check.error || 'Invalid bridge URL.' };
    try {
      const res = await fetchWithTimeout(
        `${check.normalized}/action/fetch`,
        {
          method: 'POST',
          headers: buildHeaders(config.secretToken),
          body: JSON.stringify({ url }),
        },
        7500
      );
      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          title?: string;
          text?: string;
          summary?: string;
        };
        return {
          ok: data.ok !== false,
          title: data.title,
          text: data.text || '',
          summary: data.summary || `Fetched ${url}`,
        };
      }
    } catch {
      // Offline
    }
    return {
      ok: false,
      text: '',
      summary: `Bridge offline at ${check.normalized} — start bridge.py in Termux to fetch webpages.`,
    };
  },

  async deviceControl(
    config: BridgeConfig,
    action: string
  ): Promise<BridgeActionResult> {
    return this.executePhoneAction(config, 'device_control', { action });
  },

  async executePhoneAction(
    config: BridgeConfig,
    actionType: PhoneControlActionType,
    args: Record<string, unknown>
  ): Promise<BridgeActionResult> {
    if (actionType === 'take_screenshot') {
      return this.captureScreen(config);
    }

    const endpointMap: Record<Exclude<PhoneControlActionType, 'take_screenshot'>, string> = {
      place_call: '/action/call',
      send_message: '/action/message',
      launch_app: '/action/launch',
      ui_action: '/action/ui',
      device_control: '/action/device',
    };

    const check = validateBridgeUrl(config.url);
    if (!check.valid) {
      return {
        ok: false,
        simulated: false,
        summary: check.error || 'Invalid bridge URL.',
      };
    }

    try {
      const res = await fetchWithTimeout(
        `${check.normalized}${endpointMap[actionType]}`,
        {
          method: 'POST',
          headers: buildHeaders(config.secretToken),
          body: JSON.stringify(args),
        },
        3000
      );
      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; summary?: string };
        return {
          ok: data.ok !== false,
          simulated: false,
          summary: data.summary || `Executed ${actionType} via Shizuku bridge.`,
          raw: data,
        };
      }
      const errText = await res.text().catch(() => '');
      return {
        ok: false,
        simulated: false,
        summary: `Bridge returned HTTP ${res.status}${errText ? `: ${errText.slice(0, 120)}` : ''}.`,
      };
    } catch {
      return {
        ok: false,
        simulated: false,
        summary: `Termux/Shizuku bridge is offline at ${check.normalized}. Start bridge.py in Termux to run "${actionType}".`,
      };
    }
  },

  async syncTelegramConfig(
    bridgeConfig: BridgeConfig,
    telegram: TelegramBotConfig
  ): Promise<{
    ok: boolean;
    simulated: boolean;
    status: TelegramBotConfig['syncStatus'];
    message: string;
  }> {
    const wl = parseTelegramChatWhitelist(telegram.allowedChatIds);
    if (telegram.enabled && !wl.valid) {
      return {
        ok: false,
        simulated: false,
        status: 'error',
        message: wl.error || 'Invalid Chat ID whitelist.',
      };
    }
    if (telegram.enabled && !telegram.botToken.trim()) {
      return {
        ok: false,
        simulated: false,
        status: 'error',
        message: 'Enter your Telegram Bot Token before linking.',
      };
    }

    const check = validateBridgeUrl(bridgeConfig.url);
    if (check.valid) {
      try {
        const res = await fetchWithTimeout(
          `${check.normalized}/telegram/config`,
          {
            method: 'POST',
            headers: buildHeaders(bridgeConfig.secretToken),
            body: JSON.stringify({
              enabled: telegram.enabled,
              botToken: telegram.botToken.trim(),
              allowedChatIds: wl.ids,
              permissions: telegram.permissions,
            }),
          },
          2200
        );
        if (res.ok) {
          return {
            ok: true,
            simulated: false,
            status: 'synced-live',
            message: `Synced live with Termux bridge · Whitelisted ${wl.ids.length} Chat ID${wl.ids.length > 1 ? 's' : ''}.`,
          };
        }
      } catch {
        // Offline below
      }
    }

    return {
      ok: true,
      simulated: true,
      status: telegram.enabled ? 'synced-simulated' : 'unlinked',
      message: telegram.enabled
        ? `Saved locally with ${wl.ids.length} whitelisted Chat ID${wl.ids.length > 1 ? 's' : ''}. Will sync once Termux bridge is running.`
        : 'Telegram Bot link disabled.',
    };
  },
};
