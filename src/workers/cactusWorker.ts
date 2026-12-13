/// <reference lib="webworker" />
import type {
  BoundingBox,
  EngineMode,
  ModelAssetInfo,
  OcrBlock,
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

let engineMode: EngineMode = 'initializing';
let cachedModels: ModelAssetInfo[] = MODEL_SPECS.map((m) => ({
  ...m,
  status: 'checking',
  cachedInSW: false,
}));

// Optional runtime reference if real /models/cactus.js & wasm are present
interface CactusWasmModule {
  runMirage?: (imageUrl: string) => Promise<string>;
  runNeedle?: (prompt: string) => Promise<string>;
  runWhistle?: (audioBytes: number) => Promise<string>;
}
let liveModule: CactusWasmModule | null = null;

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
    const contentType = res.headers.get('content-type') || '';
    const contentLength = Number(res.headers.get('content-length') || '0');
    // Guard against SPA fallback returning index.html with 200 OK
    const isHtmlFallback = contentType.includes('text/html');
    if (res.ok && !isHtmlFallback && contentLength > 64) {
      return {
        ...spec,
        status: cachedInSW ? 'cached' : 'ready',
        cachedInSW,
        actualBytes: contentLength,
      };
    }
  } catch {
    // Offline or missing model binary
  }

  return {
    ...spec,
    status: 'simulated',
    cachedInSW,
  };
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
    if (jsRes.ok && !ct.includes('text/html')) {
      wasmJsPresent = true;
    }
  } catch {
    wasmJsPresent = false;
  }

  const allBinariesReady =
    wasmJsPresent &&
    results.every((m) => m.status === 'ready' || m.status === 'cached');

  if (allBinariesReady) {
    try {
      // Dynamic import for live Cactus JS glue if dropped into public/models/
      const modUrl = '/models/cactus.js';
      const imported = (await import(/* @vite-ignore */ modUrl)) as {
        default?: () => Promise<CactusWasmModule>;
      };
      if (typeof imported?.default === 'function') {
        liveModule = await imported.default();
        engineMode = 'wasm-live';
      } else {
        engineMode = 'simulated-demo';
      }
    } catch {
      engineMode = 'simulated-demo';
    }
  } else {
    engineMode = 'simulated-demo';
  }

  return { mode: engineMode, models: cachedModels, wasmJsPresent };
}

/**
 * Generates realistic Mirage raw JSON output (intentionally including a `-nan`
 * depth metadata field when in simulated mode so the sanitizer pipeline is genuinely
 * exercised on every scan).
 */
function buildSimulatedMirageRawJson(
  presetId: 'desk' | 'medkit' | 'phonescreen' | 'custom',
  width: number,
  height: number,
  avgLuminance = 128
): string {
  if (presetId === 'phonescreen') {
    const objects: BoundingBox[] = [
      {
        id: 'obj-search',
        label: 'Search Input',
        confidence: 0.92,
        bbox: [0.365, 0.115, 0.27, 0.055],
        polygon: [
          [0.365, 0.115],
          [0.635, 0.115],
          [0.635, 0.17],
          [0.365, 0.17],
        ],
        color: '#A78BFA',
      },
      {
        id: 'obj-calendar',
        label: 'Calendar Reminder Card',
        confidence: 0.96,
        bbox: [0.365, 0.24, 0.27, 0.175],
        polygon: [
          [0.365, 0.24],
          [0.635, 0.24],
          [0.635, 0.415],
          [0.365, 0.415],
        ],
        color: '#14B8A6',
      },
      {
        id: 'obj-sms',
        label: 'SMS Notification Card',
        confidence: 0.95,
        bbox: [0.365, 0.422, 0.27, 0.18],
        polygon: [
          [0.365, 0.422],
          [0.635, 0.422],
          [0.635, 0.602],
          [0.365, 0.602],
        ],
        color: '#38BDF8',
      },
      {
        id: 'obj-receipt-card',
        label: 'Ride Receipt Card',
        confidence: 0.94,
        bbox: [0.365, 0.61, 0.27, 0.16],
        polygon: [
          [0.365, 0.61],
          [0.635, 0.61],
          [0.635, 0.77],
          [0.365, 0.77],
        ],
        color: '#F59E0B',
      },
    ];

    const ocrBlocks: OcrBlock[] = [
      {
        id: 'ocr-cal',
        text: 'Upcoming Calendar Reminder\nTeam Standup\n10:30 AM · Project X Sync (Video Call)',
        confidence: 0.97,
        bbox: [0.375, 0.255, 0.24, 0.14],
      },
      {
        id: 'ocr-sms',
        text: 'SMS Notification · Priya (9:32 AM)\nSend flight confirmation #AX492 before 5 PM',
        confidence: 0.96,
        bbox: [0.375, 0.435, 0.245, 0.145],
      },
      {
        id: 'ocr-ride',
        text: 'Ride Receipt · Metro Ride\n$18.40 Paid · Tue, Oct 26 · 8:15 AM',
        confidence: 0.95,
        bbox: [0.375, 0.625, 0.245, 0.13],
      },
    ];

    return `{"sceneSummary":"Captured Android phone screen showing a 10:30 AM Team Standup calendar reminder, an SMS from Priya requesting flight confirmation #AX492 before 5 PM, and a $18.40 Metro Ride receipt.","depthEstimate":-nan,"aspectRatio":${(
      width / Math.max(1, height)
    ).toFixed(2)},"objects":${JSON.stringify(objects)},"ocrBlocks":${JSON.stringify(ocrBlocks)}}`;
  }
  if (presetId === 'desk') {
    const objects: BoundingBox[] = [
      {
        id: 'obj-mug',
        label: 'Coffee Mug',
        confidence: 0.96,
        bbox: [0.05, 0.08, 0.27, 0.34],
        polygon: [
          [0.09, 0.09],
          [0.25, 0.08],
          [0.32, 0.21],
          [0.28, 0.41],
          [0.13, 0.4],
          [0.05, 0.34],
          [0.08, 0.2],
        ],
        color: '#14B8A6',
      },
      {
        id: 'obj-notebook',
        label: 'Spiral Notebook',
        confidence: 0.94,
        bbox: [0.18, 0.24, 0.64, 0.71],
        polygon: [
          [0.18, 0.46],
          [0.69, 0.24],
          [0.82, 0.68],
          [0.28, 0.95],
        ],
        color: '#38BDF8',
      },
      {
        id: 'obj-receipt',
        label: 'Printed Receipt',
        confidence: 0.91,
        bbox: [0.72, 0.21, 0.21, 0.39],
        polygon: [
          [0.77, 0.21],
          [0.93, 0.26],
          [0.88, 0.6],
          [0.72, 0.53],
        ],
        color: '#F59E0B',
      },
      {
        id: 'obj-pen',
        label: 'Metal Pen',
        confidence: 0.87,
        bbox: [0.86, 0.38, 0.09, 0.38],
        polygon: [
          [0.93, 0.38],
          [0.95, 0.39],
          [0.88, 0.76],
          [0.86, 0.75],
        ],
        color: '#A78BFA',
      },
    ];

    const ocrBlocks: OcrBlock[] = [
      {
        id: 'ocr-list',
        text: 'Grocery List - 18 Oct 2023\nEggs (1 doz)\nMilk (Whole)\nBread (Sourdough)\nSpinach\nBananas\nTomatoes\nCoffee Beans\nToilet Paper\nToothpaste\nOlive Oil',
        confidence: 0.93,
        bbox: [0.47, 0.26, 0.25, 0.44],
      },
      {
        id: 'ocr-receipt-hdr',
        text: 'THE DAILY GRIND\n18 OCT 2023 10:15 AM\n1 Cappuccino $4.50\n1 Avocado Toast $10.00',
        confidence: 0.95,
        bbox: [0.75, 0.25, 0.15, 0.21],
      },
      {
        id: 'ocr-receipt-total',
        text: 'TOTAL $14.50\nTHANK YOU!',
        confidence: 0.97,
        bbox: [0.74, 0.43, 0.15, 0.12],
      },
    ];

    return `{"sceneSummary":"Wooden desk with a ceramic coffee mug, an open spiral notebook containing a handwritten grocery list, a printed cafe receipt totaling $14.50, and a silver pen.","depthEstimate":-nan,"aspectRatio":${(
      width / Math.max(1, height)
    ).toFixed(2)},"objects":${JSON.stringify(objects)},"ocrBlocks":${JSON.stringify(ocrBlocks)}}`;
  }

  if (presetId === 'medkit') {
    const objects: BoundingBox[] = [
      {
        id: 'obj-pouch',
        label: 'First Aid Pouch',
        confidence: 0.97,
        bbox: [0.25, 0.27, 0.33, 0.37],
        polygon: [
          [0.25, 0.36],
          [0.54, 0.27],
          [0.58, 0.56],
          [0.31, 0.64],
        ],
        color: '#EF4444',
      },
      {
        id: 'obj-bottle',
        label: 'Medicine Bottle',
        confidence: 0.95,
        bbox: [0.52, 0.42, 0.1, 0.26],
        polygon: [
          [0.53, 0.42],
          [0.61, 0.42],
          [0.62, 0.67],
          [0.52, 0.67],
        ],
        color: '#14B8A6',
      },
      {
        id: 'obj-gauze-lg',
        label: 'Sterile Gauze Roll',
        confidence: 0.92,
        bbox: [0.63, 0.4, 0.29, 0.23],
        polygon: [
          [0.72, 0.4],
          [0.92, 0.47],
          [0.88, 0.61],
          [0.63, 0.62],
        ],
        color: '#38BDF8',
      },
      {
        id: 'obj-scissors',
        label: 'Medical Scissors',
        confidence: 0.89,
        bbox: [0.59, 0.62, 0.36, 0.13],
        polygon: [
          [0.59, 0.72],
          [0.93, 0.62],
          [0.95, 0.71],
          [0.6, 0.75],
        ],
        color: '#F59E0B',
      },
      {
        id: 'obj-tape',
        label: 'Medical Tape',
        confidence: 0.82,
        bbox: [0.44, 0.68, 0.09, 0.08],
        polygon: [
          [0.45, 0.68],
          [0.52, 0.68],
          [0.53, 0.76],
          [0.44, 0.76],
        ],
        color: '#A78BFA',
      },
    ];

    const ocrBlocks: OcrBlock[] = [
      {
        id: 'ocr-pouch',
        text: 'FIRST AID KIT',
        confidence: 0.96,
        bbox: [0.38, 0.5, 0.15, 0.08],
      },
      {
        id: 'ocr-bottle',
        text: 'PARACETAMOL\n500mg | 30 Tablets\nLOT 24B01\nEXP 06/2026',
        confidence: 0.94,
        bbox: [0.53, 0.55, 0.09, 0.1],
      },
      {
        id: 'ocr-gauze',
        text: 'STERILE GAUZE\n7.5cm x 4.8m\n5cm x 4.5m',
        confidence: 0.91,
        bbox: [0.65, 0.43, 0.21, 0.16],
      },
    ];

    return `{"sceneSummary":"Open home first-aid kit on a wooden table containing a red medical pouch, a Paracetamol 500mg bottle (EXP 06/2026), two sterile gauze rolls, medical tape, and trauma scissors.","depthEstimate":Infinity,"aspectRatio":${(
      width / Math.max(1, height)
    ).toFixed(2)},"objects":${JSON.stringify(objects)},"ocrBlocks":${JSON.stringify(ocrBlocks)}}`;
  }

  // Custom user-captured or uploaded image: derive deterministic layout from image dimensions & brightness
  const lighting = avgLuminance > 155 ? 'brightly lit' : avgLuminance < 85 ? 'low-light' : 'evenly lit';
  const objects: BoundingBox[] = [
    {
      id: 'obj-primary',
      label: 'Primary Subject',
      confidence: 0.91,
      bbox: [0.18, 0.18, 0.52, 0.56],
      polygon: [
        [0.2, 0.2],
        [0.68, 0.18],
        [0.7, 0.72],
        [0.18, 0.74],
      ],
      color: '#14B8A6',
    },
    {
      id: 'obj-secondary',
      label: 'Foreground Region',
      confidence: 0.78,
      bbox: [0.64, 0.44, 0.26, 0.34],
      polygon: [
        [0.66, 0.45],
        [0.9, 0.47],
        [0.88, 0.78],
        [0.64, 0.75],
      ],
      color: '#38BDF8',
    },
    {
      id: 'obj-surface',
      label: 'Supporting Surface',
      confidence: 0.68,
      bbox: [0.06, 0.68, 0.88, 0.26],
      polygon: [
        [0.06, 0.7],
        [0.94, 0.68],
        [0.94, 0.94],
        [0.06, 0.94],
      ],
      color: '#F59E0B',
    },
  ];

  const ocrBlocks: OcrBlock[] = [
    {
      id: 'ocr-custom-1',
      text: `Captured frame (${width}×${height}px) — drop mirage.cact in public/models/ for live OCR`,
      confidence: 0.76,
      bbox: [0.14, 0.1, 0.72, 0.1],
    },
  ];

  return `{"sceneSummary":"${lighting.charAt(0).toUpperCase() + lighting.slice(1)} captured frame (${width}×${height}px) analyzed in Simulated Local Engine Mode with 3 salient regions.","depthEstimate":-nan,"objects":${JSON.stringify(
    objects
  )},"ocrBlocks":${JSON.stringify(ocrBlocks)}}`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;

  try {
    if (req.type === 'init' || req.type === 'verify_cache') {
      const info = await initializeEngine();
      const res: WorkerResponse = { id: req.id, ok: true, data: info };
      self.postMessage(res);
      return;
    }

    if (req.type === 'needle_infer') {
      const start = performance.now();
      let result: NeedleToolCallResult;

      if (engineMode === 'wasm-live' && liveModule?.runNeedle) {
        const raw = await liveModule.runNeedle(req.payload.prompt);
        const parsed = parseSanitizedJson<NeedleToolCallResult>(raw);
        result = parsed.data;
      } else {
        await sleep(160);
        result = runNeedleToolRouter(
          req.payload.prompt,
          req.payload.attachedVision,
          req.payload.confidenceThreshold ?? 0.65
        );
      }

      const latencyMs = Math.max(12, Math.round(performance.now() - start));
      self.postMessage({
        id: req.id,
        ok: true,
        data: {
          ...result,
          latencyMs,
          engine: engineMode === 'wasm-live' ? 'wasm-live' : 'simulated-demo',
        },
      } satisfies WorkerResponse);
      return;
    }

    if (req.type === 'mirage_scan') {
      const start = performance.now();
      let rawJson: string;

      if (engineMode === 'wasm-live' && liveModule?.runMirage) {
        rawJson = await liveModule.runMirage(req.payload.imageUrl);
      } else {
        await sleep(260);
        rawJson = buildSimulatedMirageRawJson(
          req.payload.presetId ?? 'custom',
          req.payload.width,
          req.payload.height,
          req.payload.avgLuminance
        );
      }

      const { data, replacedCount, sanitized } = parseSanitizedJson<{
        sceneSummary: string;
        objects: BoundingBox[];
        ocrBlocks: OcrBlock[];
      }>(rawJson);

      const inferenceMs = Math.max(45, Math.round(performance.now() - start));

      const scanResult: VisionScanResult = {
        id: `scan-${Date.now()}`,
        timestamp: Date.now(),
        imageUrl: req.payload.imageUrl,
        sceneSummary: data.sceneSummary,
        objects: data.objects ?? [],
        ocrBlocks: data.ocrBlocks ?? [],
        inferenceMs,
        engine: engineMode === 'wasm-live' ? 'wasm-live' : 'simulated-demo',
        sanitizedTokensCount: replacedCount,
        rawJson: JSON.stringify(JSON.parse(sanitized), null, 2),
        source: req.payload.source ?? (req.payload.presetId === 'phonescreen' ? 'phone-screen' : 'sample'),
      };

      self.postMessage({
        id: req.id,
        ok: true,
        data: scanResult,
      } satisfies WorkerResponse);
      return;
    }

    if (req.type === 'whistle_transcribe') {
      const start = performance.now();
      let transcript = req.payload.fallbackTranscript?.trim() || '';

      if (engineMode === 'wasm-live' && liveModule?.runWhistle) {
        transcript = await liveModule.runWhistle(req.payload.audioByteLength);
      } else {
        await sleep(220);
        if (!transcript) {
          transcript =
            req.payload.context === 'emergency'
              ? 'Severe bleeding on arm'
              : 'Set a timer for 3 minutes for coffee';
        }
      }

      const latencyMs = Math.max(20, Math.round(performance.now() - start));
      self.postMessage({
        id: req.id,
        ok: true,
        data: {
          transcript,
          latencyMs,
          engine: engineMode === 'wasm-live' ? 'wasm-live' : 'simulated-demo',
        },
      } satisfies WorkerResponse);
      return;
    }
  } catch (err) {
    self.postMessage({
      id: req.id,
      ok: false,
      error: err instanceof Error ? err.message : 'Worker inference error',
    } satisfies WorkerResponse);
  }
};
