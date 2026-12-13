/// <reference lib="webworker" />
import type {
  BoundingBox,
  EngineMode,
  ModelAssetInfo,
  OcrBlock,
  PhoneControlActionType,
  VisionScanResult,
} from '../types';
import { parseSanitizedJson } from '../utils/jsonSanitizer';
import { runNeedleToolRouter, type NeedleToolCallResult } from '../tools/registry';

declare const self: DedicatedWorkerGlobalScope;

export type WorkerRequest =
  | { id: string; type: 'init' }
  | { id: string; type: 'verify_cache' }
  | {
      id: string;
      type: 'needle_infer';
      payload: {
        prompt: string;
        attachedVision?: VisionScanResult;
        confidenceThreshold?: number;
        memoryContext?: string;
      };
    }
  | {
      id: string;
      type: 'mirage_scan';
      payload: {
        imageUrl: string;
        presetId?: 'desk' | 'medkit' | 'phonescreen' | 'custom';
        source?: 'camera' | 'gallery' | 'sample' | 'phone-screen';
        width: number;
        height: number;
        avgLuminance?: number;
      };
    }
  | {
      id: string;
      type: 'whistle_transcribe';
      payload: {
        audioByteLength: number;
        pcmFloat32?: Float32Array;
        fallbackTranscript?: string;
        context?: 'agent' | 'emergency';
      };
    };

export interface WorkerResponse {
  id: string;
  ok: boolean;
  data?: unknown;
  error?: string;
}

const CACTUS_TEXT = 1;
const CACTUS_SPEECH = 2;
const CACTUS_VISION = 4;

interface CactusEmscriptenModule {
  HEAPU8: Uint8Array;
  UTF8ToString: (ptr: number) => string;
  _malloc: (size: number) => number;
  _free: (ptr: number) => void;
  _cactus_load: (ptr: number, len: bigint) => number;
  _cactus_models: () => number;
  _cactus_last_error: () => number;
  _cactus_init: (sysPtr: number, toolsPtr: number, indexPtr: number) => number;
  _cactus_reset: () => void;
  _cactus_complete: (
    inputPtr: number,
    pcmPtr: number,
    samples: number,
    maxNewTokens: number,
    outPtr: number,
    outCap: number
  ) => number;
  _cactus_describe: (
    rgbPtr: number,
    width: number,
    height: number,
    optsPtr: number,
    langPtr: number,
    kwPtr: number,
    outPtr: number,
    outCap: number
  ) => number;
  _cactus_transcribe: (
    pcmPtr: number,
    samples: number,
    langPtr: number,
    kwPtr: number,
    wordTimestamps: number,
    outPtr: number,
    outCap: number
  ) => number;
}

const MODEL_SPECS: Array<Omit<ModelAssetInfo, 'status' | 'cachedInSW' | 'actualBytes'>> = [
  {
    id: 'cactus-wasm',
    name: 'Cactus Runtime (WASM)',
    filename: 'cactus.wasm',
    path: '/models/cactus.wasm',
    role: 'WebAssembly inference kernel & SIMD runtime',
    expectedSizeMB: 1.2,
  },
  {
    id: 'mirage',
    name: 'Mirage Vision',
    filename: 'mirage.cact',
    path: '/models/mirage.cact',
    role: 'On-device object detection, masks & OCR',
    expectedSizeMB: 21.6,
  },
  {
    id: 'whistle',
    name: 'Whistle Speech',
    filename: 'whistle.cact',
    path: '/models/whistle.cact',
    role: 'Offline low-latency speech-to-text',
    expectedSizeMB: 16.9,
  },
  {
    id: 'needle3',
    name: 'Needle 3 Tools',
    filename: 'needle3.cact',
    path: '/models/needle3.cact',
    role: 'Compact on-device function calling & routing',
    expectedSizeMB: 29.0,
  },
];

const BOX_COLORS = ['#10B981', '#38BDF8', '#F59E0B', '#A78BFA', '#EF4444', '#22C55E'];

const NEEDLE_TOOLS_JSON = JSON.stringify([
  {
    name: 'create_note',
    description: 'Save a quick note locally.',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Short note title' },
        body: { type: 'string', description: 'Note content' },
      },
      required: ['title', 'body'],
    },
  },
  {
    name: 'create_checklist',
    description: 'Create an interactive checklist of items.',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Checklist title' },
        items: { type: 'array', items: { type: 'string' }, description: 'List items' },
      },
      required: ['title', 'items'],
    },
  },
  {
    name: 'set_timer',
    description: 'Start a countdown timer in seconds.',
    parameters: {
      type: 'object',
      properties: {
        label: { type: 'string', description: 'Timer label' },
        durationSec: { type: 'integer', description: 'Duration in seconds' },
      },
      required: ['label', 'durationSec'],
    },
  },
  {
    name: 'take_screenshot',
    description: 'Capture the Android phone screen via Shizuku.',
    parameters: {
      type: 'object',
      properties: { runMirage: { type: 'boolean', description: 'Analyze screenshot with Mirage' } },
      required: ['runMirage'],
    },
  },
  {
    name: 'place_call',
    description: 'Place a phone call to a contact or number.',
    parameters: {
      type: 'object',
      properties: { target: { type: 'string', description: 'Phone number or contact name' } },
      required: ['target'],
    },
  },
  {
    name: 'send_message',
    description: 'Send an SMS text message to a recipient.',
    parameters: {
      type: 'object',
      properties: {
        recipient: { type: 'string', description: 'Recipient name or phone number' },
        body: { type: 'string', description: 'Message text' },
      },
      required: ['recipient', 'body'],
    },
  },
  {
    name: 'launch_app',
    description: 'Open an installed Android app like Maps, WhatsApp, Camera, Settings, or YouTube.',
    parameters: {
      type: 'object',
      properties: { appName: { type: 'string', description: 'Name of the app to launch' } },
      required: ['appName'],
    },
  },
  {
    name: 'device_control',
    description: 'Control Android device settings like Wi-Fi, Bluetooth, DND, Torch/Flashlight, Battery, Brightness, or Volume.',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['wifi_on', 'wifi_off', 'bt_on', 'bt_off', 'dnd_on', 'dnd_off', 'torch_on', 'torch_off', 'battery'],
        },
      },
      required: ['action'],
    },
  },
]);

const textEncoder = new TextEncoder();

let engineMode: EngineMode = 'initializing';
let cachedModels: ModelAssetInfo[] = MODEL_SPECS.map((m) => ({
  ...m,
  status: 'checking',
  cachedInSW: false,
}));
let wasmModule: CactusEmscriptenModule | null = null;
let needleInitialized = false;

function allocCString(M: CactusEmscriptenModule, str: string): number {
  const bytes = textEncoder.encode(str);
  const ptr = M._malloc(bytes.length + 1);
  M.HEAPU8.set(bytes, ptr);
  M.HEAPU8[ptr + bytes.length] = 0;
  return ptr;
}

function getLastError(M: CactusEmscriptenModule): string {
  try {
    const ptr = M._cactus_last_error();
    return ptr ? M.UTF8ToString(ptr) : 'Unknown Cactus WASM error';
  } catch {
    return 'Unknown Cactus WASM error';
  }
}

async function probeModelAsset(
  spec: Omit<ModelAssetInfo, 'status' | 'cachedInSW' | 'actualBytes'>
): Promise<ModelAssetInfo> {
  let cachedInSW = false;
  try {
    if ('caches' in self) {
      const match = await self.caches.match(spec.path);
      cachedInSW = Boolean(match && match.ok);
    }
  } catch {
    cachedInSW = false;
  }

  try {
    const res = await fetch(spec.path, { method: 'HEAD' });
    const ct = res.headers.get('content-type') || '';
    const len = Number(res.headers.get('content-length') || '0');
    if (res.ok && !ct.includes('text/html') && len > 64) {
      return { ...spec, status: cachedInSW ? 'cached' : 'ready', cachedInSW, actualBytes: len };
    }
  } catch {
    // Offline or missing
  }

  return { ...spec, status: 'simulated', cachedInSW };
}

async function loadCactusRuntime(): Promise<CactusEmscriptenModule> {
  if (wasmModule) return wasmModule;

  const glueRes = await fetch('/models/cactus.js');
  if (!glueRes.ok) throw new Error('Failed to fetch /models/cactus.js');
  const glueText = await glueRes.text();

  const blobUrl = URL.createObjectURL(
    new Blob([`${glueText}\nexport default createCactus;`], { type: 'text/javascript' })
  );
  let createCactus: (opts: { wasmBinary: Uint8Array }) => Promise<CactusEmscriptenModule>;
  try {
    const mod = (await import(/* @vite-ignore */ blobUrl)) as {
      default: (opts: { wasmBinary: Uint8Array }) => Promise<CactusEmscriptenModule>;
    };
    createCactus = mod.default;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }

  const wasmRes = await fetch('/models/cactus.wasm');
  if (!wasmRes.ok) throw new Error('Failed to fetch /models/cactus.wasm');
  const wasmBinary = new Uint8Array(await wasmRes.arrayBuffer());

  wasmModule = await createCactus({ wasmBinary });
  return wasmModule;
}

async function ensureWeightsLoaded(flag: number, path: string): Promise<CactusEmscriptenModule> {
  const M = await loadCactusRuntime();
  if ((M._cactus_models() & flag) !== 0) return M;

  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to fetch ${path}`);
  const bytes = new Uint8Array(await res.arrayBuffer());

  const ptr = M._malloc(bytes.byteLength);
  if (!ptr) throw new Error(`WASM malloc failed for ${path}`);
  try {
    M.HEAPU8.set(bytes, ptr);
    const rc = M._cactus_load(ptr, BigInt(bytes.byteLength));
    if (rc < 0) {
      throw new Error(`cactus_load(${path}) failed (${rc}): ${getLastError(M)}`);
    }
  } finally {
    M._free(ptr);
  }
  return M;
}

async function initializeEngine(): Promise<{
  mode: EngineMode;
  models: ModelAssetInfo[];
  wasmJsPresent: boolean;
}> {
  const results = await Promise.all(MODEL_SPECS.map((spec) => probeModelAsset(spec)));
  cachedModels = results;

  let wasmJsPresent = false;
  try {
    const jsRes = await fetch('/models/cactus.js', { method: 'HEAD' });
    const ct = jsRes.headers.get('content-type') || '';
    if (jsRes.ok && !ct.includes('text/html')) wasmJsPresent = true;
  } catch {
    wasmJsPresent = false;
  }

  const wasmReady =
    wasmJsPresent && results.some((m) => m.id === 'cactus-wasm' && (m.status === 'ready' || m.status === 'cached'));

  if (wasmReady) {
    try {
      await loadCactusRuntime();
      engineMode = 'wasm-live';
    } catch (err) {
      console.warn('[CactusWorker] WASM init failed, using Demo Engine:', err);
      engineMode = 'simulated-demo';
    }
  } else {
    engineMode = 'simulated-demo';
  }

  return { mode: engineMode, models: cachedModels, wasmJsPresent };
}

async function decodeImageToRgb(
  imageUrl: string,
  maxDim = 512
): Promise<{ rgb: Uint8Array; width: number; height: number }> {
  const res = await fetch(imageUrl);
  const blob = await res.blob();
  const bitmap = await createImageBitmap(blob);
  try {
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height, 1));
    const width = Math.max(16, Math.round(bitmap.width * scale));
    const height = Math.max(16, Math.round(bitmap.height * scale));
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('OffscreenCanvas 2D context unavailable');
    ctx.drawImage(bitmap, 0, 0, width, height);
    const rgba = ctx.getImageData(0, 0, width, height).data;
    const rgb = new Uint8Array(width * height * 3);
    for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
      rgb[j] = rgba[i];
      rgb[j + 1] = rgba[i + 1];
      rgb[j + 2] = rgba[i + 2];
    }
    return { rgb, width, height };
  } finally {
    bitmap.close();
  }
}

function normalizeBox1000(b?: number[]): [number, number, number, number] {
  if (!Array.isArray(b) || b.length < 4) return [0.1, 0.1, 0.3, 0.3];
  const x1 = Math.max(0, Math.min(1, (Number(b[0]) || 0) / 1000));
  const y1 = Math.max(0, Math.min(1, (Number(b[1]) || 0) / 1000));
  const x2 = Math.max(x1 + 0.01, Math.min(1, (Number(b[2]) || 0) / 1000));
  const y2 = Math.max(y1 + 0.01, Math.min(1, (Number(b[3]) || 0) / 1000));
  return [x1, y1, Math.max(0.01, x2 - x1), Math.max(0.01, y2 - y1)];
}

async function runLiveMirage(imageUrl: string): Promise<{
  sceneSummary: string;
  objects: BoundingBox[];
  ocrBlocks: OcrBlock[];
  sanitizedTokensCount: number;
  rawJson: string;
}> {
  const M = await ensureWeightsLoaded(CACTUS_VISION, '/models/mirage.cact');
  const { rgb, width, height } = await decodeImageToRgb(imageUrl, 512);

  const optsJson = JSON.stringify({
    fields: ['bbox', 'score'],
    max_objects: 20,
    max_text_lines: 25,
  });

  const outCap = 512 * 1024;
  const rgbPtr = M._malloc(rgb.byteLength);
  const optsPtr = allocCString(M, optsJson);
  const outPtr = M._malloc(outCap);

  let rawOutput = '';
  try {
    M.HEAPU8.set(rgb, rgbPtr);
    const rc = M._cactus_describe(rgbPtr, width, height, optsPtr, 0, 0, outPtr, outCap);
    if (rc < 0) throw new Error(`cactus_describe failed (${rc}): ${getLastError(M)}`);
    rawOutput = M.UTF8ToString(outPtr);
  } finally {
    M._free(rgbPtr);
    M._free(optsPtr);
    M._free(outPtr);
  }

  const { data, replacedCount, sanitized } = parseSanitizedJson<{
    description?: string;
    scene?: Record<string, string>;
    objects?: Array<{ id?: number | string; name?: string; bbox?: number[]; score?: number }>;
    text?: Array<{ string?: string; text?: string; bbox?: number[]; score?: number }>;
  }>(rawOutput);

  const objects: BoundingBox[] = (data.objects ?? []).map((obj, idx) => {
    const bbox = normalizeBox1000(obj.bbox);
    const [x, y, w, h] = bbox;
    return {
      id: `mirage-obj-${obj.id ?? idx}`,
      label: obj.name || 'Object',
      confidence: typeof obj.score === 'number' && Number.isFinite(obj.score) ? obj.score : 0.7,
      bbox,
      polygon: [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      color: BOX_COLORS[idx % BOX_COLORS.length],
    };
  });

  const ocrBlocks: OcrBlock[] = (data.text ?? [])
    .map((item, idx) => ({
      id: `mirage-ocr-${idx}`,
      text: (item.string ?? item.text ?? '').trim(),
      confidence: typeof item.score === 'number' && Number.isFinite(item.score) ? item.score : 0.8,
      bbox: normalizeBox1000(item.bbox),
    }))
    .filter((b) => b.text.length > 0);

  const sceneParts = data.scene
    ? Object.entries(data.scene)
        .filter(([, v]) => Boolean(v))
        .map(([k, v]) => `${k}: ${v}`)
    : [];
  const objNames = objects.slice(0, 5).map((o) => o.label).join(', ');
  const sceneSummary =
    data.description ||
    [
      sceneParts.length ? `Scene (${sceneParts.join(', ')})` : 'Mirage live scan',
      objNames ? `Detected: ${objNames}` : 'No objects above threshold',
      ocrBlocks.length ? `OCR lines: ${ocrBlocks.length}` : '',
    ]
      .filter(Boolean)
      .join(' · ');

  return {
    sceneSummary,
    objects,
    ocrBlocks,
    sanitizedTokensCount: replacedCount,
    rawJson: JSON.stringify(JSON.parse(sanitized), null, 2),
  };
}

const ELEVATED_TOOLS: Record<string, PhoneControlActionType> = {
  take_screenshot: 'take_screenshot',
  place_call: 'place_call',
  send_message: 'send_message',
  launch_app: 'launch_app',
  ui_action: 'ui_action',
  device_control: 'device_control',
};

async function runLiveNeedle(
  prompt: string,
  attachedVision?: VisionScanResult,
  confidenceThreshold = 0.65,
  memoryContext?: string
): Promise<NeedleToolCallResult | null> {
  const M = await ensureWeightsLoaded(CACTUS_TEXT, '/models/needle3.cact');

  if (!needleInitialized) {
    const sysPtr = allocCString(
      M,
      'You are Cactus Field, an offline Android field assistant. Pick the single best tool when the user requests an action.'
    );
    const toolsPtr = allocCString(M, NEEDLE_TOOLS_JSON);
    try {
      const rc = M._cactus_init(sysPtr, toolsPtr, 0);
      if (rc < 0) throw new Error(`cactus_init failed (${rc}): ${getLastError(M)}`);
      needleInitialized = true;
    } finally {
      M._free(sysPtr);
      M._free(toolsPtr);
    }
  }

  const visionContext = attachedVision
    ? `\nAttached vision scan: ${attachedVision.sceneSummary}. OCR: ${attachedVision.ocrBlocks
        .map((b) => b.text)
        .join(' | ')
        .slice(0, 400)}`
    : '';
  const memBlock = memoryContext ? `\nUser memories: ${memoryContext.slice(0, 350)}` : '';
  const fullInput = `${prompt}${visionContext}${memBlock}`;

  const outCap = 64 * 1024;
  const inputPtr = allocCString(M, fullInput);
  const outPtr = M._malloc(outCap);
  let rawOutput = '';
  try {
    M._cactus_reset();
    const rc = M._cactus_complete(inputPtr, 0, 0, 256, outPtr, outCap);
    if (rc < 0) throw new Error(`cactus_complete failed (${rc}): ${getLastError(M)}`);
    rawOutput = M.UTF8ToString(outPtr);
  } finally {
    M._free(inputPtr);
    M._free(outPtr);
  }

  const { data } = parseSanitizedJson<{
    success?: boolean;
    type?: string;
    function_calls?: Array<{ name: string; arguments?: Record<string, unknown> }>;
    confidence?: number;
    reasoning?: string;
  }>(rawOutput);

  const call = data.function_calls?.[0];
  if (!call?.name) return null;

  const args = call.arguments && typeof call.arguments === 'object' ? call.arguments : {};
  const confidence =
    typeof data.confidence === 'number' && Number.isFinite(data.confidence) ? data.confidence : 0.86;
  const elevatedType = ELEVATED_TOOLS[call.name];

  if (elevatedType) {
    const targetSummary = String(
      args.appName ||
        args.action ||
        args.target ||
        args.recipient ||
        (call.name === 'take_screenshot' ? 'Android screen' : 'device')
    );
    return {
      toolName: call.name,
      confidence,
      arguments: args,
      replyText: `Needle 3 selected ${call.name} (${targetSummary}). Confirm to run via Shizuku bridge.`,
      needsCloudFallback: confidence < confidenceThreshold,
      requiresConfirmation: true,
      phoneAction: {
        actionType: elevatedType,
        title: `Run ${call.name.replace(/_/g, ' ')}`,
        description: `Execute ${call.name} (${targetSummary}) via local Shizuku bridge.`,
        isSafeAction:
          elevatedType === 'take_screenshot' ||
          elevatedType === 'launch_app' ||
          elevatedType === 'device_control',
      },
    };
  }

  return {
    toolName: call.name,
    confidence,
    arguments: args,
    replyText: `Needle 3 executed ${call.name} on-device.`,
    needsCloudFallback: confidence < confidenceThreshold,
  };
}

function buildFallbackMirage(width: number, height: number, avgLuminance = 128) {
  const lighting = avgLuminance > 155 ? 'Brightly lit' : avgLuminance < 85 ? 'Low-light' : 'Evenly lit';
  const objects: BoundingBox[] = [
    {
      id: 'obj-primary',
      label: 'Demo Subject (WASM offline)',
      confidence: 0.88,
      bbox: [0.18, 0.18, 0.52, 0.56],
      polygon: [
        [0.18, 0.18],
        [0.7, 0.18],
        [0.7, 0.74],
        [0.18, 0.74],
      ],
      color: '#10B981',
    },
  ];
  const ocrBlocks: OcrBlock[] = [
    {
      id: 'ocr-fallback',
      text: `Demo mode (${width}×${height}px) — bundle mirage.cact in APK for live OCR`,
      confidence: 0.75,
      bbox: [0.14, 0.1, 0.72, 0.1],
    },
  ];
  return {
    sceneSummary: `[Demo] ${lighting} frame (${width}×${height}px). Live Mirage WASM runs automatically in the bundled Android APK.`,
    objects,
    ocrBlocks,
    sanitizedTokensCount: 0,
    rawJson: JSON.stringify({ mode: 'demo', objects, ocrBlocks }, null, 2),
  };
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;

  try {
    if (req.type === 'init' || req.type === 'verify_cache') {
      const info = await initializeEngine();
      self.postMessage({ id: req.id, ok: true, data: info } satisfies WorkerResponse);
      return;
    }

    if (req.type === 'needle_infer') {
      const start = performance.now();
      // Check deterministic local router first for conversational greetings, memory commands, and exact device shortcuts
      const localMatch = runNeedleToolRouter(
        req.payload.prompt,
        req.payload.attachedVision,
        req.payload.confidenceThreshold ?? 0.65
      );
      let result: NeedleToolCallResult = localMatch;
      let usedLive = false;

      if (engineMode === 'wasm-live' && localMatch.toolName === 'local_fallback') {
        try {
          const live = await runLiveNeedle(
            req.payload.prompt,
            req.payload.attachedVision,
            req.payload.confidenceThreshold ?? 0.65,
            req.payload.memoryContext
          );
          if (live) {
            result = live;
            usedLive = true;
          }
        } catch (err) {
          console.warn('[CactusWorker] Live Needle fallback:', err);
        }
      } else if (engineMode === 'wasm-live') {
        usedLive = true;
      }

      const latencyMs = Math.max(12, Math.round(performance.now() - start));
      self.postMessage({
        id: req.id,
        ok: true,
        data: { ...result, latencyMs, engine: usedLive ? 'wasm-live' : 'simulated-demo' },
      } satisfies WorkerResponse);
      return;
    }

    if (req.type === 'mirage_scan') {
      const start = performance.now();
      let usedLive = false;
      let out: {
        sceneSummary: string;
        objects: BoundingBox[];
        ocrBlocks: OcrBlock[];
        sanitizedTokensCount: number;
        rawJson: string;
      };

      if (engineMode === 'wasm-live') {
        try {
          out = await runLiveMirage(req.payload.imageUrl);
          usedLive = true;
        } catch (err) {
          console.warn('[CactusWorker] Live Mirage fallback:', err);
          out = buildFallbackMirage(req.payload.width, req.payload.height, req.payload.avgLuminance);
        }
      } else {
        out = buildFallbackMirage(req.payload.width, req.payload.height, req.payload.avgLuminance);
      }

      const scanResult: VisionScanResult = {
        id: `scan-${Date.now()}`,
        timestamp: Date.now(),
        imageUrl: req.payload.imageUrl,
        sceneSummary: out.sceneSummary,
        objects: out.objects,
        ocrBlocks: out.ocrBlocks,
        inferenceMs: Math.max(30, Math.round(performance.now() - start)),
        engine: usedLive ? 'wasm-live' : 'simulated-demo',
        sanitizedTokensCount: out.sanitizedTokensCount,
        rawJson: out.rawJson,
        source: req.payload.source ?? 'sample',
      };

      self.postMessage({ id: req.id, ok: true, data: scanResult } satisfies WorkerResponse);
      return;
    }

    if (req.type === 'whistle_transcribe') {
      const start = performance.now();
      let transcript = req.payload.fallbackTranscript?.trim() || '';
      let usedLive = false;

      if (engineMode === 'wasm-live' && req.payload.pcmFloat32 && req.payload.pcmFloat32.length > 0) {
        try {
          const M = await ensureWeightsLoaded(CACTUS_SPEECH, '/models/whistle.cact');
          const pcm = req.payload.pcmFloat32;
          const pcmBytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength);
          const outCap = 32 * 1024;
          const pcmPtr = M._malloc(pcmBytes.byteLength);
          const langPtr = allocCString(M, 'en');
          const outPtr = M._malloc(outCap);
          try {
            M.HEAPU8.set(pcmBytes, pcmPtr);
            const rc = M._cactus_transcribe(pcmPtr, pcm.length, langPtr, 0, 0, outPtr, outCap);
            if (rc >= 0) {
              const parsed = parseSanitizedJson<{ text?: string; response?: string }>(M.UTF8ToString(outPtr));
              transcript = (parsed.data.text || parsed.data.response || transcript).trim();
              usedLive = true;
            }
          } finally {
            M._free(pcmPtr);
            M._free(langPtr);
            M._free(outPtr);
          }
        } catch (err) {
          console.warn('[CactusWorker] Live Whistle error:', err);
        }
      }

      self.postMessage({
        id: req.id,
        ok: true,
        data: {
          transcript,
          latencyMs: Math.max(20, Math.round(performance.now() - start)),
          engine: usedLive ? 'wasm-live' : 'simulated-demo',
        },
      } satisfies WorkerResponse);
    }
  } catch (err) {
    self.postMessage({
      id: req.id,
      ok: false,
      error: err instanceof Error ? err.message : 'Worker inference error',
    } satisfies WorkerResponse);
  }
};
