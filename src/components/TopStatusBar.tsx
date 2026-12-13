import type { AppTab, EngineMode } from '../types';
import { Wifi, WifiOff, Cpu } from 'lucide-react';

interface TopStatusBarProps {
  activeTab: AppTab;
  isOnline: boolean;
  engineMode: EngineMode;
  hybridCloudEnabled: boolean;
  onOpenSystem: () => void;
}

const TAB_TITLES: Record<AppTab, string> = {
  agent: 'Agent',
  vision: 'Mirage Vision',
  emergency: 'Emergency SOS',
  system: 'System & Models',
};

export function TopStatusBar({
  activeTab,
  isOnline,
  engineMode,
  hybridCloudEnabled,
  onOpenSystem,
}: TopStatusBarProps) {
  const isEmergency = activeTab === 'emergency';

  const modelLabel =
    engineMode === 'wasm-live'
      ? 'WASM Ready'
      : engineMode === 'simulated-demo'
      ? 'Demo Engine'
      : 'Loading…';

  return (
    <header className="sticky top-0 z-30 h-12 bg-[#09090B] border-b border-[#232329] px-4">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`font-display text-base font-bold tracking-tight whitespace-nowrap shrink-0 ${
              isEmergency ? 'text-red-400' : 'text-zinc-100'
            }`}
          >
            Cactus Field
          </span>
          <span className="hidden sm:inline text-zinc-600 select-none" aria-hidden="true">
            /
          </span>
          <span className="hidden sm:inline text-sm font-medium text-zinc-400 truncate">
            {TAB_TITLES[activeTab]}
          </span>
        </div>

        {/* Requested compact status pill showing Offline/Online state + Model Ready status */}
        <button
          type="button"
          onClick={onOpenSystem}
          aria-label={`Connectivity ${isOnline ? 'Online' : 'Offline'}, Engine ${modelLabel}. Open System tab`}
          className="inline-flex items-center gap-2 rounded-full border border-[#27272E] bg-[#121216] px-3 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-[#3A3A44] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 whitespace-nowrap shrink-0"
        >
          <span className="inline-flex items-center gap-1">
            {isOnline ? (
              <Wifi className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            )}
            <span>{isOnline ? (hybridCloudEnabled ? 'Hybrid' : 'Online') : 'Offline'}</span>
          </span>
          <span className="text-zinc-600" aria-hidden="true">
            ·
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-zinc-300">
            <Cpu
              className={`h-3 w-3 ${
                engineMode === 'wasm-live' ? 'text-teal-400' : 'text-zinc-400'
              }`}
              aria-hidden="true"
            />
            <span>{modelLabel}</span>
          </span>
        </button>
      </div>
    </header>
  );
}
