import type { EngineMode, ModelAssetInfo, VisionScanResult } from '../types';
import type { NeedleToolCallResult } from '../tools/registry';
import type { WorkerRequest, WorkerResponse } from '../workers/cactusWorker';

export interface EngineInitInfo {
  mode: EngineMode;
  models: ModelAssetInfo[];
  wasmJsPresent: boolean;
}

export interface NeedleResponse extends NeedleToolCallResult {
  latencyMs: number;
  engine: 'wasm-live' | 'simulated-demo';
}

export interface WhistleResponse {
  transcript: string;
  latencyMs: number;
  engine: 'wasm-live' | 'simulated-demo';
}

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type WorkerPayloadRequest = DistributiveOmit<WorkerRequest, 'id'>;

class CactusWorkerClient {
  private worker: Worker | null = null;
  private pending = new Map<
    string,
    { resolve: (value: unknown) => void; reject: (err: Error) => void }
  >();
  private counter = 0;

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(
        new URL('../workers/cactusWorker.ts', import.meta.url),
        { type: 'module' }
      );
      this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const res = event.data;
        const entry = this.pending.get(res.id);
        if (!entry) return;
        this.pending.delete(res.id);
        if (res.ok) {
          entry.resolve(res.data);
        } else {
          entry.reject(new Error(res.error || 'Worker request failed'));
        }
      };
      this.worker.onerror = (err) => {
        for (const [, entry] of this.pending) {
          entry.reject(new Error(err.message || 'Cactus Worker error'));
        }
        this.pending.clear();
      };
    }
    return this.worker;
  }

  private call<T>(req: WorkerPayloadRequest): Promise<T> {
    const worker = this.ensureWorker();
    const id = `req-${++this.counter}-${Date.now()}`;
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, {
        resolve: resolve as (v: unknown) => void,
        reject,
      });
      worker.postMessage({ ...req, id });
    });
  }

  init(): Promise<EngineInitInfo> {
    return this.call<EngineInitInfo>({ type: 'init' });
  }

  verifyCache(): Promise<EngineInitInfo> {
    return this.call<EngineInitInfo>({ type: 'verify_cache' });
  }

  runNeedle(
    prompt: string,
    attachedVision?: VisionScanResult,
    confidenceThreshold = 0.65,
    memoryContext?: string
  ): Promise<NeedleResponse> {
    return this.call<NeedleResponse>({
      type: 'needle_infer',
      payload: { prompt, attachedVision, confidenceThreshold, memoryContext },
    });
  }

  runMirage(payload: {
    imageUrl: string;
    presetId?: 'desk' | 'medkit' | 'phonescreen' | 'custom';
    source?: 'camera' | 'gallery' | 'sample' | 'phone-screen';
    width: number;
    height: number;
    avgLuminance?: number;
  }): Promise<VisionScanResult> {
    return this.call<VisionScanResult>({
      type: 'mirage_scan',
      payload,
    });
  }

  runWhistle(payload: {
    audioByteLength: number;
    pcmFloat32?: Float32Array;
    fallbackTranscript?: string;
    context?: 'agent' | 'emergency';
  }): Promise<WhistleResponse> {
    return this.call<WhistleResponse>({
      type: 'whistle_transcribe',
      payload,
    });
  }
}

export const cactusClient = new CactusWorkerClient();
