import { cloudFallback } from '../services/cloudFallback';
import React, { useRef, useState } from 'react';
import {
  Check,
  Cpu,
  Download,
  Palette,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Smartphone,
  Upload,
} from 'lucide-react';
import type {
  AccentTheme,
  AppSettings,
  BridgeConnectionStatus,
  EngineMode,
  ModelAssetInfo,
  TelegramBotConfig,
  UserProfile,
} from '../types';

interface SystemTabProps {
  engineMode: EngineMode;
  models: ModelAssetInfo[];
  settings: AppSettings;
  userProfile: UserProfile;
  bridgeStatus: BridgeConnectionStatus;
  bridgeMessage: string | null;
  isOnline: boolean;
  toolLogsCount: number;
  visionRecordsCount: number;
  notesCount: number;
  memoriesCount: number;
  onUpdateUserProfile: (profile: UserProfile) => void;
  onRerunOnboarding: () => void;
  onVerifyCache: () => Promise<void>;
  onUpdateSettings: (settings: AppSettings) => void;
  onTestBridge: () => Promise<void>;
  onSyncTelegram: (cfg: TelegramBotConfig) => Promise<void>;
  onExportCsv: () => void;
  onExportJson: () => void;
  onImportJson: (jsonText: string) => { ok: boolean; message: string };
}

const ACCENTS: Array<{ id: AccentTheme; label: string; dot: string }> = [
  { id: 'emerald', label: 'Emerald', dot: 'bg-emerald-500' },
  { id: 'cyan', label: 'Cyan', dot: 'bg-cyan-500' },
  { id: 'amber', label: 'Amber', dot: 'bg-amber-500' },
  { id: 'violet', label: 'Violet', dot: 'bg-violet-500' },
  { id: 'rose', label: 'Rose', dot: 'bg-rose-500' },
];

export const SystemTab: React.FC<SystemTabProps> = ({
  engineMode,
  models,
  settings,
  userProfile,
  bridgeStatus,
  bridgeMessage,
  toolLogsCount,
  visionRecordsCount,
  notesCount,
  memoriesCount,
  onUpdateUserProfile,
  onRerunOnboarding,
  onVerifyCache,
  onUpdateSettings,
  onTestBridge,
  onSyncTelegram,
  onExportCsv,
  onExportJson,
  onImportJson,
}) => {
  const [verifying, setVerifying] = useState(false);
  const [testingBridge, setTestingBridge] = useState(false);
  const [testingCloud, setTestingCloud] = useState(false);
  const [cloudTestMsg, setCloudTestMsg] = useState<string | null>(null);
  const [syncingTg, setSyncingTg] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; message: string } | null>(
    null
  );
  const [quickChipsInput, setQuickChipsInput] = useState(userProfile.quickActions.join(', '));
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = onImportJson(text);
      setImportFeedback(res);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSaveQuickChips = () => {
    const parsed = quickChipsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);
    if (parsed.length > 0) {
      onUpdateUserProfile({ ...userProfile, quickActions: parsed });
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 pt-3 pb-28 space-y-4">
      {/* 1. Customization & Personalization Card */}
      <section className="p-4 rounded-2xl bg-zinc-900/75 border border-zinc-800 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-zinc-100">Customization</h2>
          </div>
          <button
            type="button"
            onClick={onRerunOnboarding}
            className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[11px] font-medium text-zinc-300 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Re-run Setup
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">Display Name</label>
            <input
              type="text"
              value={userProfile.displayName}
              onChange={(e) =>
                onUpdateUserProfile({ ...userProfile, displayName: e.target.value })
              }
              placeholder="Your name"
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
            />
          </div>
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">Emergency Dial Number</label>
            <input
              type="tel"
              value={userProfile.emergencyNumber}
              onChange={(e) =>
                onUpdateUserProfile({ ...userProfile, emergencyNumber: e.target.value })
              }
              placeholder="112"
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] text-zinc-400 block mb-1.5">Accent Color</label>
          <div className="flex items-center gap-2.5">
            {ACCENTS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => onUpdateUserProfile({ ...userProfile, accent: a.id })}
                aria-label={a.label}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform ${
                  a.dot
                } ${
                  userProfile.accent === a.id
                    ? 'ring-2 ring-white ring-offset-2 ring-offset-zinc-900 scale-110'
                    : 'opacity-65 hover:opacity-100'
                }`}
              >
                {userProfile.accent === a.id && (
                  <Check className="w-3.5 h-3.5 text-zinc-950 stroke-[3]" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[11px] text-zinc-400 block mb-1">
            Custom Agent Instructions (optional)
          </label>
          <textarea
            rows={2}
            value={userProfile.customInstructions}
            onChange={(e) =>
              onUpdateUserProfile({ ...userProfile, customInstructions: e.target.value })
            }
            placeholder="e.g. Keep answers short, use metric units, default currency INR..."
            className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
          />
        </div>

        <div>
          <label className="text-[11px] text-zinc-400 block mb-1">
            Quick Action Chips (comma separated)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={quickChipsInput}
              onChange={(e) => setQuickChipsInput(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
            />
            <button
              type="button"
              onClick={handleSaveQuickChips}
              className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200"
            >
              Save
            </button>
          </div>
        </div>
      </section>

      {/* 2. Shizuku / Termux Bridge Card (Auto-approve lives cleanly here) */}
      <section className="p-4 rounded-2xl bg-zinc-900/75 border border-zinc-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-zinc-100">Shizuku / Termux Bridge</h2>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
              bridgeStatus === 'connected'
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-zinc-800 text-zinc-400'
            }`}
          >
            {bridgeStatus === 'connected' ? 'Connected' : 'Offline'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">Bridge URL</label>
            <input
              type="url"
              value={settings.bridge.url}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  bridge: { ...settings.bridge, url: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 font-mono"
            />
          </div>
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">Local Secret Token</label>
            <input
              type="password"
              value={settings.bridge.secretToken}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  bridge: { ...settings.bridge, secretToken: e.target.value },
                })
              }
              placeholder="Optional X-Bridge-Token"
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
            />
          </div>
        </div>

        <label className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 cursor-pointer">
          <div>
            <div className="text-xs font-medium text-zinc-200">
              Auto-approve safe device actions
            </div>
            <div className="text-[11px] text-zinc-500">
              Skip Confirm card for screenshots, battery, torch, Wi-Fi, and DND toggles. Calls/SMS
              always ask.
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.bridge.autoApproveSafeActions}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                bridge: { ...settings.bridge, autoApproveSafeActions: e.target.checked },
              })
            }
            className="w-4 h-4 accent-emerald-500"
          />
        </label>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={testingBridge}
            onClick={async () => {
              setTestingBridge(true);
              await onTestBridge();
              setTestingBridge(false);
            }}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold"
          >
            {testingBridge ? 'Testing…' : 'Test Connection'}
          </button>
          {bridgeMessage && <p className="text-[11px] text-zinc-400 flex-1">{bridgeMessage}</p>}
        </div>
      </section>

      {/* 2b. Optional Cloud Fallback (Gemini API) */}
      <section className="p-4 rounded-2xl bg-zinc-900/75 border border-zinc-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-zinc-100">Optional Cloud Fallback (Gemini API)</h2>
          </div>
          <label className="flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.hybridCloudEnabled}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  hybridCloudEnabled: e.target.checked,
                })
              }
              className="accent-emerald-500"
            />
            Enabled
          </label>
        </div>

        <p className="text-[11px] text-zinc-400 leading-relaxed">
          Offline tools and Emergency stay 100% local. When online with a key, Cactus Field uses
          Gemini Flash only as a fallback for open-ended chat, news summaries, and multi-step
          Android UI planning. Stored only on your phone.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">Gemini API Key</label>
            <input
              type="password"
              value={settings.cloudApiKey || ''}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  cloudApiKey: e.target.value,
                })
              }
              placeholder="AIzaSy..."
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 font-mono"
            />
          </div>
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">Model</label>
            <select
              value={settings.cloudModel || 'gemini-2.5-flash'}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  cloudModel: e.target.value,
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100"
            >
              <option value="gemini-2.5-flash">gemini-2.5-flash (recommended)</option>
              <option value="gemini-2.5-flash-lite">gemini-2.5-flash-lite (faster)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={testingCloud || !(settings.cloudApiKey || '').trim()}
            onClick={async () => {
              setTestingCloud(true);
              const res = await cloudFallback.testKey(
                settings.cloudApiKey || '',
                settings.cloudModel || 'gemini-2.5-flash'
              );
              setCloudTestMsg(res.message);
              setTestingCloud(false);
            }}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-zinc-100 text-xs font-semibold"
          >
            {testingCloud ? 'Testing…' : 'Test API Key'}
          </button>
          {cloudTestMsg && <p className="text-[11px] text-zinc-400 flex-1">{cloudTestMsg}</p>}
        </div>
      </section>

      {/* 3. Telegram Bot Link Card */}
      <section className="p-4 rounded-2xl bg-zinc-900/75 border border-zinc-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-bold text-zinc-100">Telegram Remote Bot</h2>
          </div>
          <label className="flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.telegram.enabled}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  telegram: { ...settings.telegram, enabled: e.target.checked },
                })
              }
              className="accent-emerald-500"
            />
            Enabled
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">Bot Token</label>
            <input
              type="password"
              value={settings.telegram.botToken}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  telegram: { ...settings.telegram, botToken: e.target.value },
                })
              }
              placeholder="123456:ABC..."
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 font-mono"
            />
          </div>
          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">
              Whitelisted Chat IDs (required)
            </label>
            <input
              type="text"
              value={settings.telegram.allowedChatIds}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  telegram: { ...settings.telegram, allowedChatIds: e.target.value },
                })
              }
              placeholder="e.g. 9791927435"
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 font-mono"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={syncingTg}
            onClick={async () => {
              setSyncingTg(true);
              await onSyncTelegram(settings.telegram);
              setSyncingTg(false);
            }}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold"
          >
            {syncingTg ? 'Syncing…' : 'Sync to Termux Bridge'}
          </button>
          {settings.telegram.syncMessage && (
            <span className="text-[11px] text-zinc-400 flex-1">{settings.telegram.syncMessage}</span>
          )}
        </div>
      </section>

      {/* 4. Cactus 4.0 Local Models Card */}
      <section className="p-4 rounded-2xl bg-zinc-900/75 border border-zinc-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <div>
              <h2 className="text-sm font-bold text-zinc-100">Cactus 4.0 On-Device Models</h2>
              <p className="text-[11px] text-zinc-500">
                Engine: {engineMode === 'wasm-live' ? 'WASM Live' : 'Offline Fallback'}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={verifying}
            onClick={async () => {
              setVerifying(true);
              await onVerifyCache();
              setVerifying(false);
            }}
            className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200 flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${verifying ? 'animate-spin' : ''}`} /> Verify
          </button>
        </div>

        <div className="space-y-1.5">
          {models.map((m) => (
            <div
              key={m.id}
              className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <div className="font-semibold text-zinc-200 truncate">{m.name}</div>
                <div className="text-[10px] text-zinc-500 truncate">{m.role}</div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                  m.status === 'ready' || m.status === 'cached'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-zinc-800 text-zinc-400'
                }`}
              >
                {m.status === 'ready' ? 'Loaded' : m.status === 'cached' ? 'Cached' : 'Fallback'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Offline Backup & Restore Card */}
      <section className="p-4 rounded-2xl bg-zinc-900/75 border border-zinc-800 space-y-3">
        <div>
          <h2 className="text-sm font-bold text-zinc-100">Offline Backup & Restore</h2>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            {notesCount} notes · {memoriesCount} memories · {visionRecordsCount} scans ·{' '}
            {toolLogsCount} logs
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExportJson}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON Backup
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" /> Restore JSON
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        {importFeedback && (
          <div
            className={`text-xs p-2.5 rounded-xl border ${
              importFeedback.ok
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}
          >
            {importFeedback.message}
          </div>
        )}
      </section>
    </div>
  );
};
