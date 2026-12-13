import { motion } from 'motion/react';
import type { AppTab } from '../types';
import { Bot, Eye, Siren, Settings } from 'lucide-react';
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
  { id: 'vision', label: 'Vision', icon: Eye },
  { id: 'emergency', label: 'Emergency', icon: Siren },
  { id: 'system', label: 'System', icon: Settings },
];

export function BottomNav({ activeTab, onChangeTab, activeTimerCount }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-4 inset-x-0 z-40 mx-4 rounded-full border border-white/[0.12] bg-[#141417]/82 p-1.5 shadow-[0_14px_36px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:mx-auto sm:max-w-[440px]"
    >
      <div
        role="tablist"
        aria-label="App sections"
        className="grid grid-cols-4 items-center gap-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isEmergency = item.id === 'emergency';

          const activeTextClass = isEmergency ? 'text-rose-400' : 'text-white';
          const activeIconClass = isEmergency ? 'text-rose-400' : 'text-white';
          const inactiveClass = isEmergency
            ? 'text-zinc-400 hover:text-rose-300'
            : 'text-zinc-400 hover:text-zinc-200';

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
              className={`relative flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                isEmergency
                  ? 'focus-visible:ring-rose-500/70'
                  : 'focus-visible:ring-zinc-400'
              } ${isActive ? activeTextClass : inactiveClass}`}
            >
              {isActive && (
                <motion.span
                  layoutId="bottom-nav-active-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
                  className={`absolute inset-0 rounded-full border ${
                    isEmergency
                      ? 'border-rose-500/35 bg-rose-500/[0.16]'
                      : 'border-white/[0.09] bg-white/[0.11]'
                  }`}
                  aria-hidden="true"
                />
              )}

              <span className="relative z-10 flex items-center justify-center">
                <Icon
                  className={`h-[20px] w-[20px] ${isActive ? activeIconClass : ''}`}
                  strokeWidth={isActive ? 2.15 : 1.7}
                  aria-hidden="true"
                />
                {item.id === 'agent' && activeTimerCount > 0 && (
                  <span className="absolute -right-2.5 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-zinc-100 px-1 font-mono text-[10px] font-bold text-[#09090B] tabular-nums">
                    {activeTimerCount}
                  </span>
                )}
              </span>

              <span className="relative z-10 text-[10.5px] font-medium leading-tight tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
