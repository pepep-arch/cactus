import type { AppTab, BridgeConnectionStatus, EngineMode } from '../types';

interface TopStatusBarProps {
  activeTab: AppTab;
  isOnline: boolean;
  engineMode: EngineMode;
  bridgeStatus: BridgeConnectionStatus;
  hybridCloudEnabled: boolean;
  onOpenSystem: () => void;
}

const TAB_TITLES: Record<AppTab, string> = {
  agent: 'Agent',
  vision: 'Vision',
  emergency: 'Emergency',
  system: 'System',
};

export function TopStatusBar({
  activeTab,
  isOnline,
  engineMode,
  bridgeStatus,
  hybridCloudEnabled,
  onOpenSystem,
}: TopStatusBarProps) {
  const isEmergency = activeTab === 'emergency';

  const modelLabel =
    engineMode === 'wasm-live'
      ? 'Local Ready'
      : engineMode === 'simulated-demo'
      ? 'Local Ready'
      : 'Loading…';

  const bridgeConnected = bridgeStatus === 'connected';
  const bridgeLabel = bridgeConnected
    ? 'Connected'
    : bridgeStatus === 'checking'
    ? 'Checking'
    : 'Offline';

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#09090B]/95 backdrop-blur-sm border-b border-[#27272A] px-4 sm:px-6">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3">
        {/* Left: Minimal crisp tab heading matching reference */}
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-zinc-50 whitespace-nowrap shrink-0">
            {TAB_TITLES[activeTab]}
          </h1>
          <span
            className="hidden sm:inline text-xs font-medium text-zinc-500 whitespace-nowrap shrink-0"
            aria-label="Application name"
          >
            Cactus Field
          </span>
        </div>

        {/* Right: Sleek #141417 bordered status pill */}
        <button
          type="button"
          onClick={onOpenSystem}
          aria-label={`Connectivity ${isOnline ? 'Online' : 'Offline'}, Engine ${modelLabel}, Bridge ${bridgeLabel}. Open System tab`}
          className="inline-flex min-h-[34px] items-center gap-2 rounded-full border border-[#27272A] bg-[#141417] px-3 py-1 text-[11px] sm:text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 whitespace-nowrap shrink-0"
        >
          <span
            className={`h-2 w-2 rounded-full shrink-0 ${
              isEmergency
                ? 'bg-rose-400'
                : engineMode === 'initializing'
                ? 'bg-zinc-500'
                : 'bg-emerald-400'
            }`}
            aria-hidden="true"
          />
          <span className="tabular-nums">
            {isOnline ? (hybridCloudEnabled ? 'Hybrid' : 'Online') : 'Offline'} · {modelLabel}
          </span>
          <span className="hidden md:inline text-zinc-600" aria-hidden="true">
            ·
          </span>
          <span
            className={`hidden md:inline font-mono text-[11px] tabular-nums ${
              bridgeConnected ? 'text-emerald-400' : 'text-zinc-500'
            }`}
          >
            Bridge: {bridgeLabel}
          </span>
        </button>
      </div>
    </header>
  );
}
