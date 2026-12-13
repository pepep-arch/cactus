import { useRef, useState } from 'react';
import type {
  AppSettings,
  EngineMode,
  ModelAssetInfo,
} from '../types';
import { nativeBridge } from '../services/nativeBridge';
import { PWAInstallButton } from '../components/PWAInstallButton';
import {
  Cpu,
  HardDrive,
  RefreshCw,
  Cloud,
  Download,
  Upload,
  CheckCircle2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';

interface SystemTabProps {
  engineMode: EngineMode;
  models: ModelAssetInfo[];
  settings: AppSettings;
  isOnline: boolean;
  onVerifyCache: () => Promise<void>;
  onUpdateSettings: (next: AppSettings) => void;
  onExportJson: () => void;
  onImportJson: (jsonText: string) => { ok: boolean; message: string };
}

export function SystemTab({
  engineMode,
  models,
  settings,
  isOnline,
  onVerifyCache,
  onUpdateSettings,
  onExportJson,
  onImportJson,
}: SystemTabProps) {
  const [verifying, setVerifying] = useState(false);
  const [lastVerifiedAt, setLastVerifiedAt] = useState<string | null>(null);
  const [storageInfo, setStorageInfo] = useState<{
    persisted: boolean;
    quotaMB: number | null;
    usageMB: number | null;
  } | null>(null);
  const [importStatus, setImportStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalModelMB = models.reduce((acc, m) => acc + m.expectedSizeMB, 0);

  const handleVerify = async () => {
    setVerifying(true);
    void nativeBridge.haptic('light');
    try {
      await onVerifyCache();
      setLastVerifiedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } finally {
      setVerifying(false);
    }
  };

  const handleRequestPersist = async () => {
    void nativeBridge.haptic('light');
    const info = await nativeBridge.requestPersistentStorage();
    setStorageInfo(info);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = onImportJson(String(reader.result || ''));
      setImportStatus(result);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 px-4 pt-4 pb-24 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
      {/* Left Column: Cactus Model Manager & Offline Cache */}
      <section aria-label="On-device model manager" className="rounded-2xl border border-[#232329] bg-[#111115] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-zinc-100">
              Cactus Local Models
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400 font-mono tabular-nums">
              Web Worker WASM · Total footprint ~{totalModelMB.toFixed(1)} MB
            </p>
          </div>
          <button
            type="button"
            disabled={verifying}
            onClick={() => void handleVerify()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#2B2B34] bg-[#18181E] px-3.5 text-xs font-semibold text-zinc-100 transition-colors hover:border-teal-500/60 disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-teal-400 ${verifying ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{verifying ? 'Verifying…' : 'Verify Offline Cache'}</span>
          </button>
        </div>

        {/* Engine Mode Banner */}
        <div className="mt-4 rounded-xl border border-[#27272E] bg-[#0B0B0E] p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-100">
            <Cpu className="h-4 w-4 text-teal-400 shrink-0" aria-hidden="true" />
            <span>
              {engineMode === 'wasm-live'
                ? 'Live WASM Engine Active'
                : 'Demo Engine — Drop .cact files in public/models/ to run live'}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
            {engineMode === 'wasm-live'
              ? 'All Cactus Compute binaries verified in public/models/ and executing inside the dedicated Web Worker.'
              : 'Preview fallback is active because /models/cactus.wasm or .cact weights were not served. All tabs, overlays, voice flows, and Needle 3 tools remain fully interactive.'}
          </p>
          {lastVerifiedAt && (
            <p className="mt-1.5 font-mono text-[11px] text-teal-400 tabular-nums">
              Cache verified at {lastVerifiedAt}
            </p>
          )}
        </div>

        {/* 4 Model Asset Rows */}
        <div className="mt-4 divide-y divide-[#1E1E24] rounded-xl border border-[#23232A] bg-[#0B0B0E]">
          {models.map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-3 px-3.5 py-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-semibold text-zinc-100">
                    {m.name}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-400">
                    {m.filename}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-400">{m.role}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono text-xs font-semibold text-zinc-200 tabular-nums">
                  ~{m.expectedSizeMB.toFixed(1)} MB
                </p>
                <p
                  className={`font-mono text-[11px] ${
                    m.status === 'ready' || m.status === 'cached'
                      ? 'text-teal-400'
                      : 'text-zinc-400'
                  }`}
                >
                  {m.status === 'cached'
                    ? 'Cached (SW)'
                    : m.status === 'ready'
                    ? 'Live Ready'
                    : 'Demo Fallback'}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Persistent Storage Request */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#23232A] bg-[#0B0B0E] p-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-100">
              <HardDrive className="h-4 w-4 text-teal-400" aria-hidden="true" />
              <span>Persistent Offline Storage</span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-400">
              {storageInfo
                ? `${storageInfo.persisted ? 'Persistence granted' : 'Standard browser quota'}${
                    storageInfo.quotaMB !== null
                      ? ` · ${storageInfo.usageMB ?? 0} MB / ${storageInfo.quotaMB} MB`
                      : ''
                  }`
                : 'Prevents Android / Chrome from evicting cached .cact weights under storage pressure.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleRequestPersist()}
            className="min-h-[42px] rounded-xl border border-[#2B2B34] bg-[#18181E] px-3.5 text-xs font-medium text-zinc-100 hover:border-teal-500/50 whitespace-nowrap"
          >
            {storageInfo?.persisted ? 'Persisted' : 'Request Persistence'}
          </button>
        </div>
      </section>

      {/* Right Column: Hybrid Cloud Mode, Data Export/Import, PWA & Capacitor Runtime */}
      <div className="flex flex-col gap-5">
        {/* Hybrid Cloud Toggle */}
        <section aria-label="Hybrid cloud settings" className="rounded-2xl border border-[#232329] bg-[#111115] p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4 text-teal-400" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-zinc-100">
                  Hybrid Cloud Fallback
                </h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Off by default. When enabled and online, low-confidence Agent queries offer a 1-tap “Ask Gemini” action via the secure server proxy. Emergency protocols remain strictly offline and never use cloud AI.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.hybridCloudEnabled}
              aria-label="Toggle Hybrid Cloud Fallback"
              onClick={() => {
                void nativeBridge.haptic('light');
                onUpdateSettings({
                  ...settings,
                  hybridCloudEnabled: !settings.hybridCloudEnabled,
                });
              }}
              className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
                settings.hybridCloudEnabled
                  ? 'border-teal-400 bg-teal-500'
                  : 'border-[#32323D] bg-[#1B1B22]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-zinc-950 transition-transform ${
                  settings.hybridCloudEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="mt-4 border-t border-[#202027] pt-3.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="needle-threshold" className="text-zinc-300">
                Needle 3 confidence threshold
              </label>
              <span className="font-mono font-semibold text-teal-400 tabular-nums">
                {Math.round(settings.confidenceThreshold * 100)}%
              </span>
            </div>
            <input
              id="needle-threshold"
              type="range"
              min={0.4}
              max={0.9}
              step={0.05}
              value={settings.confidenceThreshold}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  confidenceThreshold: parseFloat(e.target.value),
                })
              }
              className="mt-2 h-1.5 w-full accent-teal-500 cursor-pointer"
            />
            <p className="mt-1.5 text-[11px] text-zinc-500">
              Status: {settings.hybridCloudEnabled ? (isOnline ? 'Enabled & Ready (/api/gemini/ask)' : 'Enabled · Waiting for connection') : 'Strict Offline Only'}
            </p>
          </div>
        </section>

        {/* Data Export / Import */}
        <section aria-label="Offline data backup" className="rounded-2xl border border-[#232329] bg-[#111115] p-5">
          <h2 className="font-display text-base font-semibold text-zinc-100">
            Data Export &amp; Import
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Back up or restore your Notes, Checklists, Extracted Records, and ICE Medical Card as a portable JSON file.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="sr-only"
            aria-label="Import backup JSON file"
          />

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                void nativeBridge.haptic('light');
                onExportJson();
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-teal-500 px-3 text-xs font-semibold text-zinc-950 transition-colors hover:bg-teal-400 whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export JSON</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#2B2B34] bg-[#18181E] px-3 text-xs font-medium text-zinc-100 transition-colors hover:border-teal-500/50 whitespace-nowrap"
            >
              <Upload className="h-4 w-4 text-teal-400" aria-hidden="true" />
              <span>Import JSON</span>
            </button>
          </div>

          {importStatus && (
            <p
              className={`mt-3 flex items-center gap-1.5 text-xs ${
                importStatus.ok ? 'text-teal-400' : 'text-red-400'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{importStatus.message}</span>
            </p>
          )}
        </section>

        {/* PWA & Capacitor Readiness Card */}
        <section aria-label="App installation and Capacitor runtime" className="rounded-2xl border border-[#232329] bg-[#111115] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-teal-400" aria-hidden="true" />
              <h2 className="font-display text-sm font-semibold text-zinc-100">
                PWA &amp; Capacitor Bridge
              </h2>
            </div>
            <span className="font-mono text-[11px] text-zinc-400">
              platform: {nativeBridge.getPlatform()}
            </span>
          </div>
          <div className="mt-2.5 flex items-center gap-2 text-xs text-zinc-400">
            <ShieldCheck className="h-4 w-4 text-teal-400 shrink-0" aria-hidden="true" />
            <span>
              Hardware hooks (Torch, Haptics, Clipboard, Share) auto-bind to Capacitor plugins in APK builds.
            </span>
          </div>
          <div className="mt-3.5">
            <PWAInstallButton />
          </div>
        </section>
      </div>
    </div>
  );
}
