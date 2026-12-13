import type { AppTab, PhoneControlActionType, VisionScanResult } from '../types';
import { matchEmergencyIntent } from '../data/emergencyPlaybooks';
import { matchSurvivalIntent } from '../data/survivalManual';

export interface LocalToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, string>;
  elevated?: boolean;
}

export interface NeedleToolCallResult {
  toolName: string;
  confidence: number;
  arguments: Record<string, unknown>;
  replyText: string;
  needsCloudFallback: boolean;
  requiresConfirmation?: boolean;
  phoneAction?: {
    actionType: PhoneControlActionType;
    title: string;
    description: string;
    isSafeAction: boolean;
  };
}

export const LOCAL_TOOL_REGISTRY: LocalToolDefinition[] = [
  {
    name: 'create_note',
    description: 'Save a quick note locally to IndexedDB/localStorage.',
    parameters: { title: 'string', body: 'string', tags: 'string[]' },
  },
  {
    name: 'create_checklist',
    description: 'Create an interactive checklist from comma or line-separated items.',
    parameters: { title: 'string', items: 'string[]' },
  },
  {
    name: 'set_timer',
    description: 'Start a countdown timer or reminder with an offline Web Audio alert.',
    parameters: { label: 'string', durationSec: 'number' },
  },
  {
    name: 'math_unit_convert',
    description: 'Evaluate arithmetic expressions or convert common physical units offline.',
    parameters: { expression: 'string', result: 'string', detail: 'string' },
  },
  {
    name: 'extract_structured',
    description: 'Extract spoken or typed text into a structured JSON task or expense record.',
    parameters: { kind: '"task" | "expense"', title: 'string', payload: 'object' },
  },
  {
    name: 'cross_tab_action',
    description: 'Navigate to Vision scanner or open a hardcoded Emergency protocol.',
    parameters: { targetTab: '"vision" | "emergency" | "system"', playbookId: 'string?' },
  },
  {
    name: 'vision_qa',
    description: 'Answer questions or extract structured items from an attached Mirage Vision JSON record.',
    parameters: { query: 'string', summary: 'string', extractedItems: 'string[]' },
  },
  {
    name: 'take_screenshot',
    description: 'Capture the Android phone screen via Shizuku/Termux bridge.',
    parameters: { runMirage: 'boolean' },
    elevated: true,
  },
  {
    name: 'place_call',
    description: 'Place a phone call via Shizuku/Termux bridge after confirmation.',
    parameters: { target: 'string' },
    elevated: true,
  },
  {
    name: 'send_message',
    description: 'Draft or send an SMS/message via Shizuku/Termux bridge after confirmation.',
    parameters: { recipient: 'string', body: 'string' },
    elevated: true,
  },
  {
    name: 'launch_app',
    description: 'Launch an installed Android app via Shizuku/Termux bridge.',
    parameters: { appName: 'string' },
    elevated: true,
  },
  {
    name: 'ui_action',
    description: 'Perform an elevated UI tap, swipe, or text input via Shizuku bridge.',
    parameters: { operation: '"tap" | "swipe" | "type"', target: 'string', text: 'string?' },
    elevated: true,
  },
  {
    name: 'device_control',
    description: 'Toggle Android Wi-Fi, Bluetooth, Do Not Disturb, Flashlight, or read Battery via Shizuku/Termux bridge.',
    parameters: { action: '"wifi_on" | "wifi_off" | "bt_on" | "bt_off" | "dnd_on" | "dnd_off" | "torch_on" | "torch_off" | "battery"' },
    elevated: true,
  },
  {
    name: 'save_memory',
    description: 'Save a personal fact, preference, project, or routine to offline Memories.',
    parameters: { content: 'string', category: '"Personal" | "Preferences" | "Projects" | "Routines"' },
  },
];

/**
 * Safe recursive-descent arithmetic evaluator (no eval / Function).
 */
export function evaluateSafeMath(expr: string): number | null {
  const cleaned = expr
    .replace(/[×xX]/g, '*')
    .replace(/÷/g, '/')
    .replace(/,/g, '')
    .trim();

  if (!cleaned || !/^[0-9+\-*/().%\s]+$/.test(cleaned)) {
    return null;
  }

  let pos = 0;

  function skipWs() {
    while (pos < cleaned.length && cleaned[pos] === ' ') pos += 1;
  }

  function parseExpression(): number | null {
    let left = parseTerm();
    if (left === null) return null;
    while (true) {
      skipWs();
      const op = cleaned[pos];
      if (op === '+' || op === '-') {
        pos += 1;
        const right = parseTerm();
        if (right === null) return null;
        left = op === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  function parseTerm(): number | null {
    let left = parseFactor();
    if (left === null) return null;
    while (true) {
      skipWs();
      const op = cleaned[pos];
      if (op === '*' || op === '/' || op === '%') {
        pos += 1;
        const right = parseFactor();
        if (right === null) return null;
        if (op === '*') left *= right;
        else if (op === '/') {
          if (right === 0) return null;
          left /= right;
        } else {
          if (right === 0) return null;
          left %= right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  function parseFactor(): number | null {
    skipWs();
    if (cleaned[pos] === '+') {
      pos += 1;
      return parseFactor();
    }
    if (cleaned[pos] === '-') {
      pos += 1;
      const val = parseFactor();
      return val === null ? null : -val;
    }
    if (cleaned[pos] === '(') {
      pos += 1;
      const val = parseExpression();
      skipWs();
      if (cleaned[pos] !== ')') return null;
      pos += 1;
      return val;
    }
    const start = pos;
    let hasDot = false;
    while (pos < cleaned.length) {
      const ch = cleaned[pos];
      if (ch >= '0' && ch <= '9') {
        pos += 1;
      } else if (ch === '.' && !hasDot) {
        hasDot = true;
        pos += 1;
      } else {
        break;
      }
    }
    if (pos === start) return null;
    const num = Number(cleaned.slice(start, pos));
    return Number.isFinite(num) ? num : null;
  }

  const value = parseExpression();
  skipWs();
  if (pos !== cleaned.length || value === null || !Number.isFinite(value)) {
    return null;
  }
  return value;
}

interface UnitConversionResult {
  expression: string;
  result: string;
  detail: string;
}

export function tryUnitConversion(input: string): UnitConversionResult | null {
  const m = input
    .toLowerCase()
    .match(
      /(-?\d+(?:\.\d+)?)\s*(km|kilometers?|mi|miles?|kg|kilograms?|lb|lbs|pounds?|c|celsius|f|fahrenheit|l|liters?|litres?|gal|gallons?|cm|centimeters?|in|inch|inches|m|meters?|ft|feet|foot)\s+(?:to|in)\s+(km|kilometers?|mi|miles?|kg|kilograms?|lb|lbs|pounds?|c|celsius|f|fahrenheit|l|liters?|litres?|gal|gallons?|cm|centimeters?|in|inch|inches|m|meters?|ft|feet|foot)\b/
    );

  if (!m) return null;
  const val = parseFloat(m[1]);
  const from = normalizeUnit(m[2]);
  const to = normalizeUnit(m[3]);
  if (!from || !to) return null;

  let converted: number | null = null;
  let formula = '';

  if (from === to) {
    converted = val;
    formula = 'Identity conversion';
  } else if (from === 'km' && to === 'mi') {
    converted = val * 0.621371;
    formula = '1 km = 0.621371 mi';
  } else if (from === 'mi' && to === 'km') {
    converted = val * 1.609344;
    formula = '1 mi = 1.609344 km';
  } else if (from === 'kg' && to === 'lb') {
    converted = val * 2.204623;
    formula = '1 kg = 2.204623 lb';
  } else if (from === 'lb' && to === 'kg') {
    converted = val * 0.453592;
    formula = '1 lb = 0.453592 kg';
  } else if (from === 'c' && to === 'f') {
    converted = (val * 9) / 5 + 32;
    formula = '(°C × 9/5) + 32';
  } else if (from === 'f' && to === 'c') {
    converted = ((val - 32) * 5) / 9;
    formula = '(°F − 32) × 5/9';
  } else if (from === 'l' && to === 'gal') {
    converted = val * 0.264172;
    formula = '1 L = 0.264172 US gal';
  } else if (from === 'gal' && to === 'l') {
    converted = val * 3.785412;
    formula = '1 US gal = 3.785412 L';
  } else if (from === 'cm' && to === 'in') {
    converted = val / 2.54;
    formula = '1 in = 2.54 cm';
  } else if (from === 'in' && to === 'cm') {
    converted = val * 2.54;
    formula = '1 in = 2.54 cm';
  } else if (from === 'm' && to === 'ft') {
    converted = val * 3.28084;
    formula = '1 m = 3.28084 ft';
  } else if (from === 'ft' && to === 'm') {
    converted = val * 0.3048;
    formula = '1 ft = 0.3048 m';
  }

  if (converted === null) return null;
  const formatted = Number(converted.toFixed(2)).toString();
  return {
    expression: `${val} ${formatUnitLabel(from)} → ${formatUnitLabel(to)}`,
    result: `${formatted} ${formatUnitLabel(to)}`,
    detail: formula,
  };
}

function normalizeUnit(u: string): string | null {
  if (u.startsWith('km') || (u.startsWith('kilo') && u.includes('m'))) return 'km';
  if (u === 'mi' || u.startsWith('mile')) return 'mi';
  if (u === 'kg' || u.startsWith('kilogram')) return 'kg';
  if (u.startsWith('lb') || u.startsWith('pound')) return 'lb';
  if (u === 'c' || u.startsWith('cels')) return 'c';
  if (u === 'f' || u.startsWith('fahr')) return 'f';
  if (u === 'l' || u.startsWith('lit')) return 'l';
  if (u.startsWith('gal')) return 'gal';
  if (u === 'cm' || u.startsWith('centi')) return 'cm';
  if (u === 'in' || u.startsWith('inch')) return 'in';
  if (u === 'm' || u.startsWith('meter')) return 'm';
  if (u === 'ft' || u === 'feet' || u === 'foot') return 'ft';
  return null;
}

function formatUnitLabel(u: string): string {
  if (u === 'c') return '°C';
  if (u === 'f') return '°F';
  if (u === 'l') return 'L';
  return u;
}

export function parseDurationSeconds(input: string): number | null {
  const lower = input.toLowerCase();
  let total = 0;
  let matched = false;

  const hMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours)\b/);
  if (hMatch) {
    total += Math.round(parseFloat(hMatch[1]) * 3600);
    matched = true;
  }

  const mMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes)\b/);
  if (mMatch) {
    total += Math.round(parseFloat(mMatch[1]) * 60);
    matched = true;
  }

  const sMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:s|sec|secs|second|seconds)\b/);
  if (sMatch) {
    total += Math.round(parseFloat(sMatch[1]));
    matched = true;
  }

  return matched && total > 0 ? total : null;
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Deterministic Needle 3 local tool router.
 * Executes inside the Web Worker (as the simulated engine or fallback alongside WASM weights).
 */
export function runNeedleToolRouter(
  input: string,
  attachedVision?: VisionScanResult,
  confidenceThreshold = 0.65
): NeedleToolCallResult {
  const trimmed = input.trim();
  const lower = trimmed.toLowerCase();

  // 1. Explicit Vision JSON extraction intents (when a Mirage scan is attached)
  if (attachedVision) {
    const ocrCombined = attachedVision.ocrBlocks.map((b) => b.text).join('\n');

    if (/\b(checklist|list|grocer|items|tasks?)\b/.test(lower) && attachedVision.ocrBlocks.length > 0) {
      const lines = ocrCombined
        .split(/[\n•\-]+/)
        .map((l) => l.replace(/^[|\d.)\s]+/, '').trim())
        .filter((l) => l.length > 2 && !/^(grocery list|the daily|total|thank you|paracetamol)/i.test(l));
      const items = lines.length >= 2 ? lines.slice(0, 10) : attachedVision.objects.map((o) => o.label);
      return {
        toolName: 'create_checklist',
        confidence: 0.93,
        arguments: {
          title: 'Scanned Items Checklist',
          items,
          source: 'mirage_vision_json',
        },
        replyText: `Extracted ${items.length} items from Mirage's scan and created an offline checklist.`,
        needsCloudFallback: false,
      };
    }

    if (/\b(expense|receipt|total|cost|price|spent)\b/.test(lower)) {
      const moneyMatch = ocrCombined.match(/\$?\s*(\d+(?:\.\d{2}))/g);
      const amounts = (moneyMatch ?? [])
        .map((m) => parseFloat(m.replace(/[^0-9.]/g, '')))
        .filter((n) => Number.isFinite(n));
      const total = amounts.length > 0 ? Math.max(...amounts) : 0;
      return {
        toolName: 'extract_structured',
        confidence: 0.91,
        arguments: {
          kind: 'expense',
          title: 'Scanned Receipt Expense',
          payload: {
            merchant: attachedVision.ocrBlocks[0]?.text.split('\n')[0] || 'Scanned Merchant',
            totalAmount: total,
            currency: 'USD',
            detectedObjects: attachedVision.objects.map((o) => o.label),
            capturedAt: new Date(attachedVision.timestamp).toISOString(),
          },
        },
        replyText:
          total > 0
            ? `Logged a structured expense of $${total.toFixed(2)} from the scanned Mirage record.`
            : `Extracted structured receipt metadata from Mirage's scan.`,
        needsCloudFallback: false,
      };
    }

    if (/\b(text|read|ocr|say|written|label)\b/.test(lower) && !/^(?:draft|send|text|message)\s+\S+/i.test(trimmed)) {
      return {
        toolName: 'vision_qa',
        confidence: 0.92,
        arguments: {
          query: trimmed,
          ocrBlockCount: attachedVision.ocrBlocks.length,
          text: ocrCombined,
        },
        replyText:
          ocrCombined.length > 0
            ? `Mirage read ${attachedVision.ocrBlocks.length} text blocks:\n${ocrCombined}`
            : 'No readable OCR text blocks were detected in this scan.',
        needsCloudFallback: false,
      };
    }
  }

  // 1b. Natural casual chat & assistant help (instant, offline, zero friction)
  if (
    /^(?:hi|hello|hey|yo|hiya|namaste|vanakkam|sup|good\s+(?:morning|afternoon|evening|night)|howdy)[!.,?\s]*$/i.test(
      trimmed
    )
  ) {
    return {
      toolName: 'chat_reply',
      confidence: 0.99,
      arguments: { intent: 'greeting' },
      replyText:
        "Hey! I'm running privately offline on your device. I can save notes, remember facts, start timers, run calculations, scan photos, or control your phone via Shizuku. What do you need?",
      needsCloudFallback: false,
    };
  }

  if (/^(?:thanks|thank\s+you|thx|ty|cool|awesome|great|nice|ok|okay|got\s+it)[!.,?\s]*$/i.test(trimmed)) {
    return {
      toolName: 'chat_reply',
      confidence: 0.98,
      arguments: { intent: 'acknowledgement' },
      replyText: 'Anytime — ready whenever you need me.',
      needsCloudFallback: false,
    };
  }

  if (/\b(what\s+(?:all\s+)?can\s+(?:you|u)\s+do|wht\s+can\s+(?:you|u)\s+do|help\s+me|your\s+capabilities|how\s+do\s+(?:you|u)\s+work|commands|features)\b/.test(lower)) {
    return {
      toolName: 'chat_reply',
      confidence: 0.97,
      arguments: { intent: 'capabilities' },
      replyText:
        'Everything here runs offline on your phone:\n• Save notes, checklists, expenses & memories ("Remember my blood group is O+")\n• Start countdown timers & convert units / math\n• Control Android via Shizuku (Screenshot, Wi-Fi, Bluetooth, DND, Torch, Battery, Launch App, Call/SMS)\n• Jump straight to Emergency & 200+ Offline Survival Guides.',
      needsCloudFallback: false,
    };
  }

  if (/\b(what do you remember|my memories|show memories|list memories|what do you know about me)\b/.test(lower)) {
    return {
      toolName: 'list_memories',
      confidence: 0.96,
      arguments: { query: trimmed },
      replyText: 'Opening your offline Memories summary.',
      needsCloudFallback: false,
    };
  }

  // 1b-news. Live News Fetch via Termux bridge (RSS, zero API key)
  if (/\b(latest\s+news|fetch\s+news|get\s+news|news\s+about|news\s+on|headlines|today'?s\s+news|tech\s+news|india\s+news|market\s+news|ai\s+news)\b/i.test(trimmed) || /^news\b/i.test(trimmed)) {
    const topicMatch = trimmed.match(/(?:news\s+(?:about|on|for)|headlines\s+(?:about|on|for))\s+(.+)$/i);
    let topic = topicMatch ? topicMatch[1].trim() : '';
    if (!topic) {
      if (/\b(tech|ai|technology)\b/i.test(lower)) topic = 'technology AI';
      else if (/\b(market|stock|nifty|sensex|finance)\b/i.test(lower)) topic = 'India stock market';
      else if (/\b(india|tamil\s*nadu|chennai|coimbatore)\b/i.test(lower)) topic = 'India';
      else topic = 'India top news';
    }
    return {
      toolName: 'fetch_news',
      confidence: 0.95,
      arguments: { topic },
      replyText: `Fetching live headlines for "${topic}" via Termux bridge…`,
      needsCloudFallback: false,
    };
  }

  // 1b-web. Webpage fetch / summarize via Termux bridge
  const urlMatch = trimmed.match(/https?:\/\/[^\s]+/i);
  if (urlMatch && /\b(read|fetch|summarize|summary|open|check|get)\b/i.test(lower)) {
    return {
      toolName: 'fetch_web',
      confidence: 0.94,
      arguments: { url: urlMatch[0], prompt: trimmed },
      replyText: `Fetching ${urlMatch[0]} via Termux bridge…`,
      needsCloudFallback: false,
    };
  }

  // 1b-extra-device. Notifications & Volume
  if (/\b(read|check|show|list)\s+(?:my\s+)?notifications?\b/i.test(lower)) {
    return {
      toolName: 'device_control',
      confidence: 0.94,
      arguments: { action: 'read_notifications' },
      replyText: 'Reading active Android notifications via Shizuku bridge.',
      needsCloudFallback: false,
      requiresConfirmation: true,
      phoneAction: {
        actionType: 'device_control',
        title: 'Read Notifications',
        description: 'Fetch active Android notification titles via Shizuku.',
        isSafeAction: true,
      },
    };
  }

  if (/\b(volume\s+up|increase\s+volume|louder)\b/i.test(lower)) {
    return {
      toolName: 'device_control',
      confidence: 0.94,
      arguments: { action: 'volume_up' },
      replyText: 'Increasing media volume via Shizuku bridge.',
      needsCloudFallback: false,
      requiresConfirmation: true,
      phoneAction: {
        actionType: 'device_control',
        title: 'Volume Up',
        description: 'Raise Android media volume via Shizuku.',
        isSafeAction: true,
      },
    };
  }

  if (/\b(volume\s+down|decrease\s+volume|lower\s+volume|quieter)\b/i.test(lower)) {
    return {
      toolName: 'device_control',
      confidence: 0.94,
      arguments: { action: 'volume_down' },
      replyText: 'Lowering media volume via Shizuku bridge.',
      needsCloudFallback: false,
      requiresConfirmation: true,
      phoneAction: {
        actionType: 'device_control',
        title: 'Volume Down',
        description: 'Lower Android media volume via Shizuku.',
        isSafeAction: true,
      },
    };
  }

  if (/\b(mute\s+volume|mute\s+phone|silent\s+mode)\b/i.test(lower)) {
    return {
      toolName: 'device_control',
      confidence: 0.94,
      arguments: { action: 'volume_mute' },
      replyText: 'Muting media volume via Shizuku bridge.',
      needsCloudFallback: false,
      requiresConfirmation: true,
      phoneAction: {
        actionType: 'device_control',
        title: 'Mute Volume',
        description: 'Mute Android media volume via Shizuku.',
        isSafeAction: true,
      },
    };
  }

  // 1b-multistep. Complex multi-step phone goal
  if (
    /^(?:open|launch|go\s+to)\s+[a-z0-9\s]+\s+(?:and|then|to)\s+.+$/i.test(trimmed) ||
    /^(?:automate|do\s+on\s+phone|run\s+steps?)\s*:?\s+.+$/i.test(trimmed)
  ) {
    return {
      toolName: 'multi_step_agent',
      confidence: 0.92,
      arguments: { goal: trimmed },
      replyText: `Planning multi-step Android execution for: "${trimmed}"`,
      needsCloudFallback: false,
    };
  }

  // Guard blank "Remember that" chip tap
  if (/^(?:remember\s*(?:that)?|save\s+(?:to\s+)?memor(?:y|ies)|keep\s+in\s+mind)\s*:?\s*$/i.test(trimmed)) {
    return {
      toolName: 'chat_reply',
      confidence: 0.96,
      arguments: { intent: 'memory_prompt' },
      replyText: 'What would you like me to remember? Example: "Remember that my blood group is AB-."',
      needsCloudFallback: false,
    };
  }

  // 1c. Explicit Memory Save ("Remember that...", "Save memory: ...")
  const memoryMatch = trimmed.match(
    /^(?:remember\s+(?:that\s+)?|save\s+(?:to\s+)?memor(?:y|ies)\s*:?\s*|keep\s+in\s+mind\s+(?:that\s+)?)(.+)$/i
  );
  if (memoryMatch && memoryMatch[1].trim().length > 2) {
    const content = memoryMatch[1].trim();
    const category = /\b(prefer|like|love|hate|favorite|always|never|theme|accent)\b/i.test(content)
      ? 'Preferences'
      : /\b(project|app|build|exam|jee|study|code|repo|work)\b/i.test(content)
      ? 'Projects'
      : /\b(daily|morning|evening|routine|every\s+day|schedule|gym|sleep)\b/i.test(content)
      ? 'Routines'
      : 'Personal';
    return {
      toolName: 'save_memory',
      confidence: 0.95,
      arguments: { content, category },
      replyText: `Saved to Memories (${category}): "${content}"`,
      needsCloudFallback: false,
    };
  }

  // 1d. Android Device Controls via Shizuku/Termux bridge (Wi-Fi, Bluetooth, DND, Torch, Battery)
  if (/\b(battery|battery level|battery status|charge level)\b/.test(lower)) {
    return {
      toolName: 'device_control',
      confidence: 0.95,
      arguments: { action: 'battery' },
      replyText: 'Checking Android battery status via Termux/Shizuku bridge.',
      needsCloudFallback: false,
      requiresConfirmation: true,
      phoneAction: {
        actionType: 'device_control',
        title: 'Read Battery Status',
        description: 'Query live battery percentage and temperature via Termux/Shizuku bridge.',
        isSafeAction: true,
      },
    };
  }

  if (/\b(wi-?fi)\b/.test(lower) && /\b(on|off|enable|disable|toggle|turn)\b/.test(lower)) {
    const turnOff = /\b(off|disable)\b/.test(lower);
    const action = turnOff ? 'wifi_off' : 'wifi_on';
    return {
      toolName: 'device_control',
      confidence: 0.94,
      arguments: { action },
      replyText: `Ready to turn Wi-Fi ${turnOff ? 'OFF' : 'ON'} via Shizuku bridge.`,
      needsCloudFallback: false,
      requiresConfirmation: true,
      phoneAction: {
        actionType: 'device_control',
        title: turnOff ? 'Turn Wi-Fi OFF' : 'Turn Wi-Fi ON',
        description: `Switch Android Wi-Fi ${turnOff ? 'off' : 'on'} using Shizuku.`,
        isSafeAction: true,
      },
    };
  }

  if (/\b(bluetooth|bt)\b/.test(lower) && /\b(on|off|enable|disable|toggle|turn)\b/.test(lower)) {
    const turnOff = /\b(off|disable)\b/.test(lower);
    const action = turnOff ? 'bt_off' : 'bt_on';
    return {
      toolName: 'device_control',
      confidence: 0.94,
      arguments: { action },
      replyText: `Ready to turn Bluetooth ${turnOff ? 'OFF' : 'ON'} via Shizuku bridge.`,
      needsCloudFallback: false,
      requiresConfirmation: true,
      phoneAction: {
        actionType: 'device_control',
        title: turnOff ? 'Turn Bluetooth OFF' : 'Turn Bluetooth ON',
        description: `Switch Android Bluetooth ${turnOff ? 'off' : 'on'} using Shizuku.`,
        isSafeAction: true,
      },
    };
  }

  if (/\b(dnd|do not disturb|silent mode)\b/.test(lower)) {
    const turnOff = /\b(off|disable)\b/.test(lower);
    const action = turnOff ? 'dnd_off' : 'dnd_on';
    return {
      toolName: 'device_control',
      confidence: 0.94,
      arguments: { action },
      replyText: `Ready to turn Do Not Disturb ${turnOff ? 'OFF' : 'ON'} via Shizuku bridge.`,
      needsCloudFallback: false,
      requiresConfirmation: true,
      phoneAction: {
        actionType: 'device_control',
        title: turnOff ? 'Disable Do Not Disturb' : 'Enable Do Not Disturb',
        description: `Toggle Android Do Not Disturb ${turnOff ? 'off' : 'on'} via Shizuku.`,
        isSafeAction: true,
      },
    };
  }

  if (/\b(torch|flashlight)\b/.test(lower) && /\b(on|off|enable|disable|toggle|turn)\b/.test(lower)) {
    const turnOff = /\b(off|disable)\b/.test(lower);
    const action = turnOff ? 'torch_off' : 'torch_on';
    return {
      toolName: 'device_control',
      confidence: 0.95,
      arguments: { action },
      replyText: `Ready to turn Flashlight ${turnOff ? 'OFF' : 'ON'} via Termux torch.`,
      needsCloudFallback: false,
      requiresConfirmation: true,
      phoneAction: {
        actionType: 'device_control',
        title: turnOff ? 'Turn Flashlight OFF' : 'Turn Flashlight ON',
        description: `Switch rear camera LED flashlight ${turnOff ? 'off' : 'on'}.`,
        isSafeAction: true,
      },
    };
  }

  // 2. Cross-tab emergency & survival routing (NEVER AI instructions—jumps straight to verified card/chapter!)
  const survivalMatch = matchSurvivalIntent(trimmed);
  if (
    survivalMatch &&
    /\b(purify|purification|sodis|ors|oral rehydration|rehydration|boil water|filter water|morse|shadow stick|sun compass|polaris|cyclone|flood|flooding|heatwave|lightning|go-bag|go bag|72-hour|72 hour|power outage|blackout|grid down|carbon monoxide|generator|wound irrigation|splint|sling|latrine|sanitation|survival manual|survival)\b/.test(
      lower
    )
  ) {
    return {
      toolName: 'cross_tab_action',
      confidence: survivalMatch.confidence,
      arguments: {
        targetTab: 'emergency' as AppTab,
        survivalChapterId: survivalMatch.chapterId,
        matchedKeyword: survivalMatch.matchedKeyword,
        safetyNotice: 'Routed to verified offline Survival Manual chapter (zero AI generation).',
      },
      replyText: `Opening the offline Survival Manual chapter for "${survivalMatch.matchedKeyword}" (100% hardcoded field reference).`,
      needsCloudFallback: false,
    };
  }

  const emergencyIntent = matchEmergencyIntent(trimmed);
  if (
    emergencyIntent.type === 'playbook' &&
    /\b(emergency|help|protocol|first aid|cpr|bleeding|choking|burn|burns|snake|bite|heatstroke|fever|vomit|faint|sugar|fracture|sprain|allergic|anaphylaxis|earthquake|fire|unresponsive)\b/.test(
      lower
    )
  ) {
    return {
      toolName: 'cross_tab_action',
      confidence: emergencyIntent.confidence,
      arguments: {
        targetTab: 'emergency' as AppTab,
        playbookId: emergencyIntent.playbookId,
        safetyNotice: 'Routed to verified offline emergency playbook (zero AI generation).',
      },
      replyText: `Opening the verified offline emergency guide immediately. Medical and emergency instructions are never AI-generated.`,
      needsCloudFallback: false,
    };
  }

  // 3. Elevated Shizuku / Termux Phone-Control Tools (Always require Confirm / Cancel unless safe + auto-approved)
  if (/\b(take\s+(?:a\s+)?screenshot|screenshot|capture\s+(?:phone\s+)?screen)\b/.test(lower)) {
    return {
      toolName: 'take_screenshot',
      confidence: 0.96,
      arguments: { runMirage: /\b(ocr|mirage|read|scan)\b/.test(lower) },
      replyText: 'Ready to capture the phone screen via the Shizuku bridge.',
      needsCloudFallback: false,
      requiresConfirmation: true,
      phoneAction: {
        actionType: 'take_screenshot',
        title: 'Take Phone Screenshot',
        description: 'Capture the current Android screen via Shizuku/Termux bridge.',
        isSafeAction: true,
      },
    };
  }

  const callMatch = trimmed.match(/^(?:place\s+(?:a\s+)?call\s+to|call|dial)\s+(.+)$/i);
  if (callMatch && !/\b(112|911)\b/.test(lower)) {
    const target = callMatch[1].trim();
    return {
      toolName: 'place_call',
      confidence: 0.94,
      arguments: { target },
      replyText: `Prepared elevated phone call request to ${target}. Confirm below to execute via Shizuku.`,
      needsCloudFallback: false,
      requiresConfirmation: true,
      phoneAction: {
        actionType: 'place_call',
        title: `Place Call to ${target}`,
        description: `Initiate an outgoing voice call to "${target}" via the local Shizuku bridge.`,
        isSafeAction: false,
      },
    };
  }

  const msgMatch = trimmed.match(
    /^(?:draft|send)\s+(?:a\s+)?(?:message|sms|text)\s+(?:to\s+)?([^:]+?)(?:\s*(?::|saying|that)\s+(.+))?$/i
  );
  if (msgMatch || /^(?:text|message)\s+\S+/i.test(trimmed)) {
    const recipient = msgMatch?.[1]?.trim() || trimmed.replace(/^(?:text|message)\s+/i, '').split(/\s+/)[0] || 'Contact';
    const body =
      msgMatch?.[2]?.trim() ||
      trimmed.replace(/^(?:draft|send|text|message)\s+(?:a\s+)?(?:message|sms|text)?\s*(?:to\s+)?\S+\s*/i, '').trim() ||
      'Running 5 minutes late.';
    return {
      toolName: 'send_message',
      confidence: 0.93,
      arguments: { recipient, body },
      replyText: `Prepared message draft for ${recipient}. Review and confirm before sending via Shizuku.`,
      needsCloudFallback: false,
      requiresConfirmation: true,
      phoneAction: {
        actionType: 'send_message',
        title: `Message ${recipient}`,
        description: `Draft/send via Shizuku: "${body}"`,
        isSafeAction: false,
      },
    };
  }

  const launchMatch = trimmed.match(
    /^(?:launch|open\s+app|start\s+app)\s+(.+)$/i
  );
  if (launchMatch && !/\b(vision|camera|scanner|mirage|emergency|sos|ice|system)\b/.test(lower)) {
    const appName = launchMatch[1].replace(/\bapp\b/i, '').trim();
    return {
      toolName: 'launch_app',
      confidence: 0.94,
      arguments: { appName },
      replyText: `Prepared elevated app launch for ${appName}. Confirm below to run via Shizuku.`,
      needsCloudFallback: false,
      requiresConfirmation: true,
      phoneAction: {
        actionType: 'launch_app',
        title: `Launch ${appName}`,
        description: `Open "${appName}" on Android via Shizuku bridge.`,
        isSafeAction: false,
      },
    };
  }

  const uiMatch = trimmed.match(/^(?:ui\s+)?(tap|swipe|type)\s+(.+)$/i);
  if (uiMatch) {
    const operation = uiMatch[1].toLowerCase() as 'tap' | 'swipe' | 'type';
    const target = uiMatch[2].trim();
    return {
      toolName: 'ui_action',
      confidence: 0.91,
      arguments: { operation, target },
      replyText: `Prepared elevated UI ${operation} action ("${target}"). Confirm before injecting input via Shizuku.`,
      needsCloudFallback: false,
      requiresConfirmation: true,
      phoneAction: {
        actionType: 'ui_action',
        title: `UI ${operation.toUpperCase()}: ${target}`,
        description: `Execute Shizuku Accessibility/Input ${operation} targeting "${target}".`,
        isSafeAction: false,
      },
    };
  }

  // 4. Cross-tab Vision / Emergency / System navigation
  if (
    /\b(open|launch|start|go to|switch to)\s+(?:the\s+)?(vision|camera|scanner|mirage)\b/.test(lower) ||
    /^scan\b/.test(lower)
  ) {
    return {
      toolName: 'cross_tab_action',
      confidence: 0.94,
      arguments: { targetTab: 'vision' as AppTab },
      replyText: 'Opening the Mirage Vision Scanner tab.',
      needsCloudFallback: false,
    };
  }

  if (/\b(open|launch|go to|switch to)\s+(?:the\s+)?(emergency|sos|ice card)\b/.test(lower)) {
    return {
      toolName: 'cross_tab_action',
      confidence: 0.95,
      arguments: { targetTab: 'emergency' as AppTab },
      replyText: 'Switching to the Emergency SOS tab.',
      needsCloudFallback: false,
    };
  }

  // 5. Countdown Timers & Reminders
  if (/\b(timer|countdown|alarm|remind me in|set .* for)\b/.test(lower)) {
    const durationSec = parseDurationSeconds(trimmed) ?? 300;
    const labelMatch = trimmed.match(/(?:for|to|called|named|label)\s+["']?([^"'\n]+?)["']?$/i);
    let label = 'Countdown Timer';
    if (labelMatch) {
      const candidate = labelMatch[1]
        .replace(/^\d+(?:\.\d+)?\s*(?:h|hr|hrs|hour|hours|m|min|mins|minute|minutes|s|sec|secs|second|seconds)\b\s*/i, '')
        .replace(/^(?:for|to)\s+/i, '')
        .trim();
      if (candidate.length > 1) {
        label = candidate.charAt(0).toUpperCase() + candidate.slice(1);
      }
    }
    return {
      toolName: 'set_timer',
      confidence: 0.95,
      arguments: { label, durationSec },
      replyText: `Started a ${formatDuration(durationSec)} offline countdown timer (${label}) with Web Audio alert.`,
      needsCloudFallback: false,
    };
  }

  // 6. Unit Conversions & Math
  const unitConversion = tryUnitConversion(trimmed);
  if (unitConversion) {
    return {
      toolName: 'math_unit_convert',
      confidence: 0.97,
      arguments: { ...unitConversion },
      replyText: `${unitConversion.expression} = ${unitConversion.result}`,
      needsCloudFallback: false,
    };
  }

  const mathCandidate = trimmed
    .replace(/^(?:calculate|compute|what is|what's|solve|eval)\s+/i, '')
    .replace(/\?$/, '')
    .trim();
  if (/[+\-*/×÷%]/.test(mathCandidate)) {
    const mathVal = evaluateSafeMath(mathCandidate);
    if (mathVal !== null) {
      const formatted = Number.isInteger(mathVal)
        ? mathVal.toString()
        : Number(mathVal.toFixed(4)).toString();
      return {
        toolName: 'math_unit_convert',
        confidence: 0.98,
        arguments: {
          expression: mathCandidate,
          result: formatted,
          detail: 'Exact local arithmetic evaluation',
        },
        replyText: `${mathCandidate} = ${formatted}`,
        needsCloudFallback: false,
      };
    }
  }

  // 7. Structured Expense or Task Extraction
  const expenseMatch = trimmed.match(
    /(?:spent|paid|expense|bought|cost)\s+.*?(\$|\€|\£|usd|eur|inr)?\s*(\d+(?:\.\d{1,2})?)/i
  );
  if (expenseMatch || /\b(expense|receipt|log spending)\b/.test(lower)) {
    const amountMatch = trimmed.match(/(\$|€|£)?\s*(\d+(?:\.\d{1,2})?)/);
    const amount = amountMatch ? parseFloat(amountMatch[2]) : 0;
    const currencySymbol = amountMatch?.[1] || '$';
    const currency = currencySymbol === '€' ? 'EUR' : currencySymbol === '£' ? 'GBP' : 'USD';
    const category = /coffee|lunch|dinner|food|cafe|grocery|groceries|breakfast/.test(lower)
      ? 'Food & Drink'
      : /uber|taxi|bus|train|fuel|gas|flight|parking|metro|ride/.test(lower)
      ? 'Transport'
      : /med|pharmacy|doctor|clinic|first aid/.test(lower)
      ? 'Health'
      : 'General';

    return {
      toolName: 'extract_structured',
      confidence: 0.9,
      arguments: {
        kind: 'expense',
        title: `${category} Expense`,
        payload: {
          amount,
          currency,
          category,
          rawInput: trimmed,
          recordedAt: new Date().toISOString().slice(0, 10),
        },
      },
      replyText: `Extracted structured JSON expense (${currency} ${amount.toFixed(2)} · ${category}).`,
      needsCloudFallback: false,
    };
  }

  if (/\b(extract task|extract tasks|json task|todo|task:|action item)\b/.test(lower)) {
    const cleanedBody = trimmed
      .replace(/^(?:extract\s+tasks?|json\s+task|create\s+task|add\s+task|task)\s*:?\s*/i, '')
      .trim();
    const priority = /\b(urgent|asap|critical|high)\b/.test(lower)
      ? 'high'
      : /\b(low|later|someday)\b/.test(lower)
      ? 'low'
      : 'medium';
    const dueMatch = trimmed.match(
      /\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|next week)\b/i
    );
    const due = dueMatch ? dueMatch[1].toLowerCase() : 'unscheduled';

    return {
      toolName: 'extract_structured',
      confidence: 0.89,
      arguments: {
        kind: 'task',
        title: cleanedBody.slice(0, 48) || 'Extracted Task',
        payload: {
          task: cleanedBody || trimmed,
          priority,
          due,
          status: 'open',
        },
      },
      replyText: `Extracted structured JSON task (priority: ${priority}, due: ${due}).`,
      needsCloudFallback: false,
    };
  }

  // 8. Checklists
  if (/\b(checklist|shopping list|packing list|grocery list|list of)\b/.test(lower)) {
    const bodyPart = trimmed
      .replace(/^.*?(?:checklist|shopping list|packing list|grocery list|list of)\s*(?:for|with|:|-)?\s*/i, '')
      .trim();
    const rawItems = (bodyPart || trimmed)
      .split(/,|\band\b|\n/i)
      .map((s) => s.replace(/^[\s\-•*]+/, '').trim())
      .filter((s) => s.length > 0 && !/^(create|make|new|a|my|checklist)$/i.test(s));

    const items =
      rawItems.length > 0 ? rawItems : ['Water bottle', 'Portable charger', 'Flashlight'];

    const title = /grocery|shopping/.test(lower)
      ? 'Shopping Checklist'
      : /packing|trip|travel/.test(lower)
      ? 'Packing Checklist'
      : 'Quick Checklist';

    return {
      toolName: 'create_checklist',
      confidence: 0.93,
      arguments: { title, items },
      replyText: `Created "${title}" with ${items.length} offline items.`,
      needsCloudFallback: false,
    };
  }

  // 9. Notes
  if (/\b(note|remember|jot down|save that|write down|memo)\b/.test(lower)) {
    const body = trimmed
      .replace(/^(?:add\s+a?\s*note|create\s+a?\s*note|take\s+a?\s*note|note|remember|jot\s+down|save\s+that|write\s+down|memo)\s*(?:that|:|-)?\s*/i, '')
      .trim();
    const title = body.split(/[.!?\n]/)[0].slice(0, 42) || 'Quick Note';
    return {
      toolName: 'create_note',
      confidence: 0.92,
      arguments: {
        title,
        body: body || trimmed,
        tags: ['local'],
      },
      replyText: `Saved note "${title}" to offline storage.`,
      needsCloudFallback: false,
    };
  }

  // 10. General Vision Q&A fallback when a Mirage scan is attached and no explicit device tool matched
  if (attachedVision) {
    const ocrCombined = attachedVision.ocrBlocks.map((b) => b.text).join('\n');
    const objLabels = attachedVision.objects.map(
      (o) => `${o.label} (${Math.round(o.confidence * 100)}%)`
    );
    const isComplexQuestion = /\b(why|explain|compare|suggest|recipe|recommend|diagnose|how should)\b/.test(lower);
    const conf = isComplexQuestion ? 0.52 : 0.86;
    return {
      toolName: 'vision_qa',
      confidence: conf,
      arguments: {
        query: trimmed,
        sceneSummary: attachedVision.sceneSummary,
        objectCount: attachedVision.objects.length,
        objects: objLabels,
      },
      replyText: `${attachedVision.sceneSummary} Detected: ${objLabels.join(', ')}.${
        ocrCombined
          ? ` Visible text includes: "${ocrCombined.slice(0, 110)}${ocrCombined.length > 110 ? '…' : ''}".`
          : ''
      }`,
      needsCloudFallback: conf < confidenceThreshold,
    };
  }

  // 11. Low-confidence fallback
  const confidence = 0.44;
  return {
    toolName: 'local_fallback',
    confidence,
    arguments: {
      query: trimmed,
      matchedTools: [],
      suggestion:
        'Rephrase as a Note, Checklist, Timer, Calculation, Phone Action (Take Screenshot, Call, Message, Launch App) — or use Hybrid Cloud when online.',
    },
    replyText:
      'Needle 3 did not match a high-confidence local device tool for this request. Try a Note, Checklist, Timer, Unit Conversion, or Shizuku phone action (Take screenshot, Call, Launch app), or enable Hybrid Cloud Mode in System.',
    needsCloudFallback: confidence < confidenceThreshold,
  };
}
