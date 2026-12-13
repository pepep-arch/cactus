import type { AppTab } from '../types';
import { Bot, ScanEye, ShieldAlert, SlidersHorizontal } from 'lucide-react';
import { nativeBridge } from '../services/nativeBridge';

interface BottomNavProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  activeTimerCount: number;
}

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: typeof Bot;
}> = [
  { id: 'agent', label: 'Agent', icon: Bot },
  { id: 'vision', label: 'Vision', icon: ScanEye },
  { id: 'emergency', label: 'Emergency', icon: ShieldAlert },
  { id: 'system', label: 'System', icon: SlidersHorizontal },
];

export function BottomNav({ activeTab, onChangeTab, activeTimerCount }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-[#09090B] border-t border-[#232329]"
    >
      <div className="mx-auto grid h-full max-w-2xl grid-cols-4 items-center px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isEmergency = item.id === 'emergency';

          const activeColor = isEmergency ? 'text-red-400' : 'text-teal-400';
          const indicatorBg = isEmergency ? 'bg-red-500' : 'bg-teal-400';

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={item.label}
              onClick={() => {
                void nativeBridge.haptic('light');
                onChangeTab(item.id);
              }}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                isEmergency
                  ? 'focus-visible:ring-red-500'
                  : 'focus-visible:ring-teal-500'
              } ${
                isActive
                  ? activeColor
                  : isEmergency
                  ? 'text-zinc-400 hover:text-red-300'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {isActive && (
                <span
                  className={`absolute top-0 h-[2px] w-8 rounded-full ${indicatorBg}`}
                  aria-hidden="true"
                />
              )}
              <span className="relative">
                <Icon className="h-[21px] w-[21px]" strokeWidth={isActive ? 2.2 : 1.75} aria-hidden="true" />
                {item.id === 'agent' && activeTimerCount > 0 && (
                  <span className="absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-teal-500 px-1 font-mono text-[10px] font-bold text-zinc-950 tabular-nums">
                    {activeTimerCount}
                  </span>
                )}
              </span>
              <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
