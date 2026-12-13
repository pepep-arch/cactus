import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import NumberFlow from '@number-flow/react';
import type {
  AppSettings,
  BridgeConnectionStatus,
  EngineMode,
  ModelAssetInfo,
  TelegramBotConfig,
} from '../types';
import { nativeBridge } from '../services/nativeBridge';
import {
  parseTelegramChatWhitelist,
  validateBridgeUrl,
} from '../services/shizukuBridge';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { ElevatedConfirmModal } from '../components/MotionWidgets';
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
  Terminal,
  Send,
  Eye,
  EyeOff,
  FileSpreadsheet,
  AlertCircle,
  Activity,
  ScanEye,
  StickyNote,
  Database,
} from 'lucide-react';

interface SystemTabProps {
  engineMode: EngineMode;
  models: ModelAssetInfo[];
  settings: AppSettings;
  bridgeStatus: BridgeConnectionStatus;
  bridgeMessage: string | null;
  isOnline: boolean;
  toolLogsCount: number;
  visionRecordsCount: number;
  notesCount: number;
  onVerifyCache: () => Promise<void>;
  onUpdateSettings: (next: AppSettings) => void;
  onTestBridge: (overrideUrl?: string, overrideToken?: string) => Promise<void>;
  onSyncTelegram: (nextTelegram: TelegramBotConfig) => Promise<void>;
  onExportCsv: () => void;
  onExportJson: () => void;
  onImportJson: (jsonText: string) => { ok: boolean; message: string };
}

export function SystemTab({
  engineMode,
  models,
  settings,
  bridgeStatus,
  bridgeMessage,
  isOnline,
  toolLogsCount,
  visionRecordsCount,
  notesCount,
  onVerifyCache,
  onUpdateSettings,
  onTestBridge,
  onSyncTelegram,
  onExportCsv,
  onExportJson,
  onImportJson,
}: SystemTabProps) {
  const [verifying, setVerifying] = useState(false);
  const [testingBridge, setTestingBridge] = useState(false);
  const [syncingTelegram, setSyncingTelegram] = useState(false);
  const [lastVerifiedAt, setLastVerifiedAt] = useState<string | null>(null);
  const [storageInfo, setStorageInfo] = useState<{
    persisted: boolean;
    quotaMB: number | null;
    usageMB: number | null;
  } | null>(null);
  const [importStatus, setImportStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const [showBridgeToken, setShowBridgeToken] = useState(false);
  const [showBotToken, setShowBotToken] = useState(false);
  const [draftBridgeUrl, setDraftBridgeUrl] = useState(settings.bridge.url);
  const [draftBridgeToken, setDraftBridgeToken] = useState(settings.bridge.secretToken);
  const [draftTelegram, setDraftTelegram] = useState<TelegramBotConfig>(settings.telegram);
  const [telegramValidationError, setTelegramValidationError] = useState<string | null>(null);
  const [bridgeShakeCount, setBridgeShakeCount] = useState(0);
  const [telegramShakeCount, setTelegramShakeCount] = useState(0);
  const [persistPromptOpen, setPersistPromptOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraftBridgeUrl(settings.bridge.url);
    setDraftBridgeToken(settings.bridge.secretToken);
  }, [settings.bridge.url, settings.bridge.secretToken]);

  useEffect(() => {
    setDraftTelegram(settings.telegram);
  }, [settings.telegram]);

  const totalModelMB = models.reduce((acc, m) => acc + m.expectedSizeMB, 0);
  const bridgeUrlCheck = validateBridgeUrl(draftBridgeUrl);
  const whitelistCheck = parseTelegramChatWhitelist(draftTelegram.allowedChatIds);

  const handleVerify = async () => {
    setVerifying(true);
    void nativeBridge.haptic('light');
    try {
      await onVerifyCache();
      setLastVerifiedAt(
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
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

  const handleSaveAndTestBridge = async () => {
    void nativeBridge.haptic('light');
    const urlValidation = validateBridgeUrl(draftBridgeUrl);
    if (!urlValidation.valid) {
      setBridgeShakeCount((c) => c + 1);
      void nativeBridge.haptic('heavy');
      return;
    }
    const cleanUrl = draftBridgeUrl.trim() || 'http://127.0.0.1:8787';
    onUpdateSettings({
      ...settings,
      bridge: {
        ...settings.bridge,
        url: cleanUrl,
        secretToken: draftBridgeToken.trim(),
      },
    });
    setTestingBridge(true);
    try {
      await onTestBridge(cleanUrl, draftBridgeToken.trim());
    } finally {
      setTestingBridge(false);
    }
  };

  const handleSaveAndSyncTelegram = async () => {
    void nativeBridge.haptic('light');
    setTelegramValidationError(null);
    if (draftTelegram.enabled) {
      if (!whitelistCheck.valid) {
        setTelegramValidationError(
          whitelistCheck.error || 'Enter at least one numeric Allowed Telegram Chat ID.'
        );
        setTelegramShakeCount((c) => c + 1);
        void nativeBridge.haptic('heavy');
        return;
      }
      if (!draftTelegram.botToken.trim()) {
        setTelegramValidationError('Enter your Telegram Bot Token before linking.');
        setTelegramShakeCount((c) => c + 1);
        void nativeBridge.haptic('heavy');
        return;
      }
    }
    setSyncingTelegram(true);
    try {
      await onSyncTelegram(draftTelegram);
    } finally {
      setSyncingTelegram(false);
    }
  };

  const toggleTelegramPermission = (key: keyof TelegramBotConfig['permissions']) => {
    setDraftTelegram((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [key]: !prev.permissions[key],
      },
    }));
  };

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 px-4 sm:px-6 pt-4 pb-28 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
      {/* Left Column: Shizuku/Termux Bridge, Telegram Bot Link, and Cactus Local Models */}
      <div className="flex flex-col gap-5">
        {/* Shizuku / Termux Local Bridge Card */}
        <section
          aria-label="Shizuku and Termux Local Bridge"
          className="rounded-2xl border border-[#27272A] bg-[#141417] p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-[220px] flex-1">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-zinc-50">
                  Shizuku / Termux Local Bridge
                </h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Connect to your on-device Termux REST bridge for Android screenshots, calls, messaging, app launches, and UI input.
              </p>
            </div>
            <span
              className={`font-mono text-[11px] font-medium tabular-nums shrink-0 ${
                bridgeStatus === 'connected' ? 'text-emerald-400' : 'text-zinc-400'
              }`}
            >
              {bridgeStatus === 'connected'
                ? 'Bridge: Connected'
                : bridgeStatus === 'checking'
                ? 'Bridge: Checking…'
                : 'Bridge: Offline'}
            </span>
          </div>

          <motion.div
            key={`bridge-shake-${bridgeShakeCount}`}
            animate={bridgeShakeCount > 0 ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.36, ease: 'easeInOut' }}
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            <label className="block text-xs text-zinc-300">
              Bridge URL (Local / LAN)
              <input
                type="url"
                value={draftBridgeUrl}
                onChange={(e) => setDraftBridgeUrl(e.target.value)}
                placeholder="http://127.0.0.1:8787"
                className={`mt-1 min-h-[44px] w-full rounded-xl border bg-[#09090B] px-3 font-mono text-xs text-zinc-100 focus:outline-none ${
                  !bridgeUrlCheck.valid
                    ? 'border-amber-400/70'
                    : 'border-[#27272A] focus:border-zinc-500'
                }`}
              />
            </label>

            <label className="block text-xs text-zinc-300">
              Local Secret Token (X-Bridge-Token)
              <div className="relative mt-1">
                <input
                  type={showBridgeToken ? 'text' : 'password'}
                  value={draftBridgeToken}
                  onChange={(e) => setDraftBridgeToken(e.target.value)}
                  placeholder="Optional local shared secret"
                  autoComplete="off"
                  className="min-h-[44px] w-full rounded-xl border border-[#27272A] bg-[#09090B] pl-3 pr-10 font-mono text-xs text-zinc-100 focus:border-zinc-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowBridgeToken((v) => !v)}
                  aria-label={showBridgeToken ? 'Hide bridge secret token' : 'Show bridge secret token'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-zinc-400 hover:text-zinc-200"
                >
                  {showBridgeToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>
          </motion.div>

          {!bridgeUrlCheck.valid && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-300">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{bridgeUrlCheck.error}</span>
            </p>
          )}

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#27272A] bg-[#09090B] px-3.5 py-2.5">
            <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.bridge.autoApproveSafeActions}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    bridge: {
                      ...settings.bridge,
                      autoApproveSafeActions: e.target.checked,
                    },
                  })
                }
                className="h-4 w-4 rounded accent-zinc-200"
              />
              <span>Auto-approve safe actions (Screenshots only)</span>
            </label>

            <button
              type="button"
              disabled={testingBridge}
              onClick={() => void handleSaveAndTestBridge()}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-zinc-100 px-4 text-xs font-semibold text-[#09090B] transition-colors hover:bg-white disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${testingBridge ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{testingBridge ? 'Testing…' : 'Test Connection'}</span>
            </button>
          </div>

          {bridgeMessage && (
            <p className="mt-2.5 text-xs leading-relaxed text-zinc-500 font-mono">
              {bridgeMessage}
            </p>
          )}
        </section>

        {/* Telegram Bot Link Card */}
        <section
          aria-label="Telegram Bot Link"
          className="rounded-2xl border border-[#27272A] bg-[#141417] p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Send className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-zinc-50">
                  Telegram Bot Link
                </h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Trigger whitelisted automations or phone actions remotely via your local Termux bridge. Mandatory numeric Chat ID whitelist prevents unauthorized commands.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={draftTelegram.enabled}
              aria-label="Enable Telegram Bot Link"
              onClick={() => {
                setTelegramValidationError(null);
                setDraftTelegram((prev) => ({ ...prev, enabled: !prev.enabled }));
              }}
              className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
                draftTelegram.enabled
                  ? 'border-zinc-200 bg-zinc-100'
                  : 'border-[#27272A] bg-[#09090B]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full transition-transform ${
                  draftTelegram.enabled ? 'translate-x-6 bg-[#09090B]' : 'translate-x-1 bg-zinc-500'
                }`}
              />
            </button>
          </div>

          <motion.div
            key={`telegram-shake-${telegramShakeCount}`}
            animate={telegramShakeCount > 0 ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.36, ease: 'easeInOut' }}
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            <label className="block text-xs text-zinc-300">
              Bot Token (from @BotFather)
              <div className="relative mt-1">
                <input
                  type={showBotToken ? 'text' : 'password'}
                  value={draftTelegram.botToken}
                  onChange={(e) =>
                    setDraftTelegram((prev) => ({ ...prev, botToken: e.target.value }))
                  }
                  placeholder="123456:ABC-DEF..."
                  autoComplete="off"
                  className="min-h-[44px] w-full rounded-xl border border-[#27272A] bg-[#09090B] pl-3 pr-10 font-mono text-xs text-zinc-100 focus:border-zinc-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowBotToken((v) => !v)}
                  aria-label={showBotToken ? 'Hide Telegram bot token' : 'Show Telegram bot token'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-zinc-400 hover:text-zinc-200"
                >
                  {showBotToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            <label className="block text-xs text-zinc-300">
              Allowed Telegram Chat IDs (Mandatory)
              <input
                type="text"
                value={draftTelegram.allowedChatIds}
                onChange={(e) => {
                  setTelegramValidationError(null);
                  setDraftTelegram((prev) => ({ ...prev, allowedChatIds: e.target.value }));
                }}
                placeholder="e.g. 512904812, 98341205"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3 font-mono text-xs text-zinc-100 focus:border-zinc-500 focus:outline-none tabular-nums"
              />
            </label>
          </motion.div>

          {/* Granular Permission Toggles */}
          <div className="mt-3.5">
            <p className="mb-2 text-[11px] font-semibold text-zinc-500">
              Remote Action Permissions
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['allowCalls', 'Allow Calls'],
                  ['allowMessages', 'Allow Messages'],
                  ['allowScreenshots', 'Allow Screenshots'],
                  ['allowAutomations', 'Allow Automations'],
                ] as const
              ).map(([permKey, label]) => {
                const active = draftTelegram.permissions[permKey];
                return (
                  <button
                    key={permKey}
                    type="button"
                    role="switch"
                    aria-checked={active}
                    onClick={() => toggleTelegramPermission(permKey)}
                    className={`flex min-h-[42px] items-center justify-between rounded-xl border px-3 text-xs font-medium transition-colors ${
                      active
                        ? 'border-zinc-500 bg-[#1C1C21] text-zinc-50'
                        : 'border-[#27272A] bg-[#09090B] text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`font-mono text-[10px] ${
                        active ? 'text-emerald-400' : 'text-zinc-500'
                      }`}
                    >
                      {active ? 'ALLOW' : 'BLOCK'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {telegramValidationError && (
            <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-300">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{telegramValidationError}</span>
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-[11px] font-mono text-zinc-400">
              Status:{' '}
              <span
                className={
                  settings.telegram.syncStatus === 'synced-live'
                    ? 'text-emerald-400'
                    : settings.telegram.syncStatus === 'error'
                    ? 'text-amber-400'
                    : 'text-zinc-300'
                }
              >
                {settings.telegram.syncStatus === 'synced-live'
                  ? 'Synced Live via Bridge'
                  : settings.telegram.syncStatus === 'synced-simulated'
                  ? 'Saved Locally (Bridge Offline)'
                  : settings.telegram.syncStatus === 'error'
                  ? 'Validation Error'
                  : 'Not Linked'}
              </span>
            </div>

            <button
              type="button"
              disabled={syncingTelegram}
              onClick={() => void handleSaveAndSyncTelegram()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#27272A] bg-[#09090B] px-4 text-xs font-semibold text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-[#1C1C21] disabled:opacity-50 whitespace-nowrap"
            >
              <span>{syncingTelegram ? 'Syncing…' : 'Save & Sync via Bridge'}</span>
            </button>
          </div>

          {settings.telegram.syncMessage && (
            <p className="mt-2 text-xs text-zinc-500">{settings.telegram.syncMessage}</p>
          )}
        </section>

        {/* Cactus Local Models Manager */}
        <section
          aria-label="On-device model manager"
          className="rounded-2xl border border-[#27272A] bg-[#141417] p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-zinc-50">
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
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#27272A] bg-[#09090B] px-4 text-xs font-semibold text-zinc-100 transition-colors hover:border-zinc-500 disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-zinc-300 ${verifying ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{verifying ? 'Verifying…' : 'Verify Offline Cache'}</span>
            </button>
          </div>

          <div className="mt-4 rounded-xl border border-[#27272A] bg-[#09090B] p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-100">
              <Cpu className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
              <span>
                {engineMode === 'wasm-live'
                  ? 'Live WASM Engine Active'
                  : 'Demo Engine — Drop .cact files in public/models/ to run live'}
              </span>
            </div>
            {lastVerifiedAt && (
              <p className="mt-1.5 font-mono text-[11px] text-emerald-400 tabular-nums">
                Cache verified at {lastVerifiedAt}
              </p>
            )}
          </div>

          <div className="mt-3 divide-y divide-[#27272A] rounded-xl border border-[#27272A] bg-[#09090B]">
            {models.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-semibold text-zinc-100">
                      {m.name}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500">{m.filename}</span>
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
                        ? 'text-emerald-400'
                        : 'text-zinc-500'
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

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#27272A] bg-[#09090B] p-3.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-100">
                <HardDrive className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                <span>Persistent Offline Storage</span>
              </div>
              <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                {storageInfo
                  ? `${storageInfo.persisted ? 'Persistence granted' : 'Standard browser quota'}${
                      storageInfo.quotaMB !== null
                        ? ` · ${storageInfo.usageMB ?? 0} MB / ${storageInfo.quotaMB} MB`
                        : ''
                    }`
                  : 'Protects IndexedDB notes, medical reports, and cached .cact weights.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPersistPromptOpen(true)}
              className="min-h-[38px] rounded-full border border-[#27272A] bg-[#141417] px-3.5 text-xs font-medium text-zinc-100 hover:border-zinc-500 whitespace-nowrap"
            >
              {storageInfo?.persisted ? 'Persisted' : 'Request Persistence'}
            </button>
          </div>
        </section>
      </div>

      {/* Right Column: 2-Column Minimal Stat Cards, CSV & JSON Backup Archive, Hybrid Cloud Fallback, PWA */}
      <div className="flex flex-col gap-5">
        {/* 2-Column Minimal Offline Telemetry Stat Cards (NumberFlow + Minimal Bar Sparklines) */}
        <section aria-label="Offline usage statistics" className="grid grid-cols-2 gap-3">
          {[
            {
              id: 'stat-logs',
              label: 'Tool Logs',
              value: toolLogsCount,
              unit: '',
              sub: 'Needle 3 local calls',
              icon: <Activity className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />,
              bars: [32, 48, 40, 66, 54, 78, Math.min(100, 26 + toolLogsCount * 12)],
            },
            {
              id: 'stat-vision',
              label: 'Vision Scans',
              value: visionRecordsCount,
              unit: '',
              sub: 'Mirage OCR records',
              icon: <ScanEye className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />,
              bars: [22, 34, 52, 42, 60, 48, Math.min(100, 24 + visionRecordsCount * 18)],
            },
            {
              id: 'stat-notes',
              label: 'Quick Notes',
              value: notesCount,
              unit: '',
              sub: 'Saved in IndexedDB',
              icon: <StickyNote className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />,
              bars: [28, 40, 36, 58, 68, 62, Math.min(100, 28 + notesCount * 16)],
            },
            {
              id: 'stat-models',
              label: 'Cached Weights',
              value: Math.round(totalModelMB),
              unit: 'MB',
              sub: `${models.length} WASM bundles`,
              icon: <Database className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />,
              bars: [65, 65, 72, 72, 85, 85, 100],
            },
          ].map((stat) => (
            <div
              key={stat.id}
              className="flex flex-col justify-between rounded-2xl border border-[#27272A] bg-[#141417] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-400">{stat.label}</span>
                {stat.icon}
              </div>

              <div className="mt-2.5 flex items-baseline gap-1">
                <NumberFlow
                  value={stat.value}
                  className="font-display text-2xl font-bold tracking-tight text-zinc-50 tabular-nums"
                />
                {stat.unit && (
                  <span className="font-mono text-xs font-medium text-zinc-400">
                    {stat.unit}
                  </span>
                )}
              </div>

              {/* Minimal 7-bar sparkline */}
              <div className="mt-3 flex h-7 items-end gap-1" aria-hidden="true">
                {stat.bars.map((heightPct, bIdx) => (
                  <span
                    key={bIdx}
                    style={{ height: `${Math.max(18, heightPct)}%` }}
                    className={`flex-1 rounded-sm transition-all duration-300 ${
                      bIdx === stat.bars.length - 1 ? 'bg-zinc-200' : 'bg-[#27272A]'
                    }`}
                  />
                ))}
              </div>

              <p className="mt-2 truncate font-mono text-[10px] text-zinc-500">{stat.sub}</p>
            </div>
          ))}
        </section>

        {/* Data Export & Import Archive (CSV + JSON) */}
        <section
          aria-label="Offline data export and backup"
          className="rounded-2xl border border-[#27272A] bg-[#141417] p-5"
        >
          <h2 className="font-display text-base font-semibold text-zinc-50">
            Data Export &amp; Backup Archive
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
            Compile local tool execution logs, scanned Mirage vision JSON records, and quick notes into a downloadable CSV or full JSON backup archive (bridge &amp; bot secrets excluded).
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="sr-only"
            aria-label="Import backup JSON file"
          />

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                void nativeBridge.haptic('light');
                onExportCsv();
                setExportNotice(
                  `Compiled CSV archive (${toolLogsCount} tool logs, ${visionRecordsCount} vision scans, ${notesCount} notes).`
                );
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-zinc-100 px-4 text-xs font-semibold text-[#09090B] transition-colors hover:bg-white whitespace-nowrap"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV Archive</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void nativeBridge.haptic('light');
                onExportJson();
                setExportNotice('Compiled full JSON backup archive (schema v2).');
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#27272A] bg-[#09090B] px-4 text-xs font-semibold text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-[#1C1C21] whitespace-nowrap"
            >
              <Download className="h-4 w-4 text-zinc-300" aria-hidden="true" />
              <span>Export JSON Archive</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-2.5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-[#27272A] bg-[#09090B] px-4 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500"
          >
            <Upload className="h-4 w-4 text-zinc-400" aria-hidden="true" />
            <span>Import JSON Backup</span>
          </button>

          {exportNotice && (
            <p className="mt-3 flex items-center gap-1.5 text-xs text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{exportNotice}</span>
            </p>
          )}

          {importStatus && (
            <p
              className={`mt-2.5 flex items-center gap-1.5 text-xs ${
                importStatus.ok ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{importStatus.message}</span>
            </p>
          )}
        </section>

        {/* Hybrid Cloud Toggle (Server-side Gemini Proxy — no client API key UI) */}
        <section
          aria-label="Hybrid cloud settings"
          className="rounded-2xl border border-[#27272A] bg-[#141417] p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-zinc-50">
                  Hybrid Cloud Fallback
                </h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Off by default. When enabled and online, low-confidence Agent queries offer a 1-tap “Ask Gemini” action via the secure server proxy. Emergency guides remain strictly offline.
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
                  ? 'border-zinc-200 bg-zinc-100'
                  : 'border-[#27272A] bg-[#09090B]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full transition-transform ${
                  settings.hybridCloudEnabled ? 'translate-x-6 bg-[#09090B]' : 'translate-x-1 bg-zinc-500'
                }`}
              />
            </button>
          </div>

          <div className="mt-4 border-t border-[#27272A] pt-3.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="needle-threshold" className="text-zinc-300">
                Needle 3 confidence threshold
              </label>
              <span className="inline-flex items-baseline font-mono font-semibold text-zinc-100 tabular-nums">
                <NumberFlow value={Math.round(settings.confidenceThreshold * 100)} />
                <span>%</span>
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              {[0.6, 0.75, 0.9].map((preset) => {
                const active = Math.abs(settings.confidenceThreshold - preset) < 0.01;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      void nativeBridge.haptic('light');
                      onUpdateSettings({
                        ...settings,
                        confidenceThreshold: preset,
                      });
                    }}
                    className={`min-h-[30px] flex-1 rounded-full border text-[11px] font-mono font-semibold tabular-nums transition-colors ${
                      active
                        ? 'border-zinc-300 bg-[#222227] text-white'
                        : 'border-[#27272A] bg-[#09090B] text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'
                    }`}
                  >
                    {Math.round(preset * 100)}%
                  </button>
                );
              })}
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
              className="mt-2.5 h-1.5 w-full accent-zinc-200 cursor-pointer"
            />
            <p className="mt-1.5 text-[11px] text-zinc-500">
              Status:{' '}
              {settings.hybridCloudEnabled
                ? isOnline
                  ? 'Enabled & Ready (/api/gemini/ask)'
                  : 'Enabled · Waiting for connection'
                : 'Strict Offline Only'}
            </p>
          </div>
        </section>

        {/* PWA & Capacitor Readiness Card */}
        <section
          aria-label="App installation and Capacitor runtime"
          className="rounded-2xl border border-[#27272A] bg-[#141417] p-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-zinc-400" aria-hidden="true" />
              <h2 className="font-display text-sm font-semibold text-zinc-50">
                PWA &amp; Capacitor Bridge
              </h2>
            </div>
            <span className="font-mono text-[11px] text-zinc-500">
              platform: {nativeBridge.getPlatform()}
            </span>
          </div>
          <div className="mt-2.5 flex items-center gap-2 text-xs text-zinc-400">
            <ShieldCheck className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
            <span>
              Hardware hooks (Torch, Haptics, Clipboard, Share) auto-bind to Capacitor plugins in APK builds.
            </span>
          </div>
          <div className="mt-3.5">
            <PWAInstallButton />
          </div>
        </section>
      </div>

      {/* Offline Persistent Storage Permission Prompt */}
      <ElevatedConfirmModal
        open={persistPromptOpen}
        title="Protect Offline Vault"
        description="Request persistent browser storage so IndexedDB notes, medical reports, and cached .cact weights are not evicted."
        variant="accent"
        icon={<HardDrive className="h-9 w-9" strokeWidth={1.85} aria-hidden="true" />}
        metaLabel="OFFLINE STORAGE PERMISSION"
        confirmLabel="Allow Persistence"
        cancelLabel="Not Now"
        onConfirm={() => {
          setPersistPromptOpen(false);
          void handleRequestPersist();
        }}
        onCancel={() => setPersistPromptOpen(false)}
      />
    </div>
  );
}
