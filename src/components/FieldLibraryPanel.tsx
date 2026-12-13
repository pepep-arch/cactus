import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  Bookmark,
  Check,
  ChevronRight,
  Clock,
  Flashlight,
  HeartPulse,
  PhoneCall,
  Search,
  X,
} from 'lucide-react';
import type { FieldLibraryCategory, FieldTip } from '../types';
import {
  FIELD_DIAGRAM_PATHS,
  FIELD_LIBRARY_CATEGORIES,
  FIELD_LIBRARY_DISCLAIMER,
  FIELD_LIBRARY_TIPS,
} from '../data/fieldLibrary';

interface FieldLibraryPanelProps {
  emergencyNumber: string;
  bookmarks: string[];
  onToggleBookmark: (id: string) => void;
  torchOn: boolean;
  onToggleTorch: () => void;
  cprActive: boolean;
  onToggleCpr: () => void;
  initialOpenTipId?: string | null;
  onClearInitialTip?: () => void;
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const FieldLibraryPanel: React.FC<FieldLibraryPanelProps> = ({
  emergencyNumber,
  bookmarks,
  onToggleBookmark,
  torchOn,
  onToggleTorch,
  cprActive,
  onToggleCpr,
  initialOpenTipId,
  onClearInitialTip,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Saved' | FieldLibraryCategory>('All');
  const [activeTip, setActiveTip] = useState<FieldTip | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [activeTimerKey, setActiveTimerKey] = useState<string | null>(null);
  const [timerRemaining, setTimerRemaining] = useState<number>(0);

  useEffect(() => {
    if (initialOpenTipId) {
      const found = FIELD_LIBRARY_TIPS.find((t) => t.id === initialOpenTipId);
      if (found) setActiveTip(found);
      onClearInitialTip?.();
    }
  }, [initialOpenTipId, onClearInitialTip]);

  useEffect(() => {
    if (!activeTimerKey || timerRemaining <= 0) return;
    const id = window.setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setActiveTimerKey(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeTimerKey, timerRemaining]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FIELD_LIBRARY_TIPS.filter((tip) => {
      if (selectedCategory === 'Saved' && !bookmarks.includes(tip.id)) return false;
      if (
        selectedCategory !== 'All' &&
        selectedCategory !== 'Saved' &&
        tip.category !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        tip.title.toLowerCase().includes(q) ||
        tip.summary.toLowerCase().includes(q) ||
        tip.category.toLowerCase().includes(q) ||
        tip.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [search, selectedCategory, bookmarks]);

  const startStepTimer = (key: string, seconds: number) => {
    if (activeTimerKey === key) {
      setActiveTimerKey(null);
      setTimerRemaining(0);
    } else {
      setActiveTimerKey(key);
      setTimerRemaining(seconds);
    }
  };

  return (
    <div className="space-y-3">
      {/* Search & Count */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${FIELD_LIBRARY_TIPS.length} offline medical & survival guides...`}
          className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className={`px-3 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap border ${
            selectedCategory === 'All'
              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200'
              : 'bg-zinc-900 border-zinc-800 text-zinc-400'
          }`}
        >
          All ({FIELD_LIBRARY_TIPS.length})
        </button>
        <button
          type="button"
          onClick={() => setSelectedCategory('Saved')}
          className={`px-3 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap border ${
            selectedCategory === 'Saved'
              ? 'bg-amber-500/20 border-amber-500/50 text-amber-200'
              : 'bg-zinc-900 border-zinc-800 text-zinc-400'
          }`}
        >
          Saved ({bookmarks.length})
        </button>
        {FIELD_LIBRARY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap border ${
              selectedCategory === cat
                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200'
                : 'bg-zinc-900 border-zinc-800 text-zinc-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results List */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-zinc-500 rounded-2xl bg-zinc-900/50 border border-zinc-800">
            No matching guides found. Try searching &ldquo;CPR&rdquo;, &ldquo;bleeding&rdquo;, &ldquo;water&rdquo;, or &ldquo;snake&rdquo;.
          </div>
        ) : (
          filtered.map((tip) => {
            const isBookmarked = bookmarks.includes(tip.id);
            return (
              <button
                key={tip.id}
                type="button"
                onClick={() => setActiveTip(tip)}
                className="w-full text-left p-3.5 rounded-2xl bg-zinc-900/75 hover:bg-zinc-900 border border-zinc-800/90 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                        tip.severity === 'Critical'
                          ? 'bg-red-500/20 text-red-300'
                          : tip.severity === 'High'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      {tip.severity}
                    </span>
                    <span className="text-[10px] text-zinc-500 truncate">{tip.category}</span>
                    {isBookmarked && <Bookmark className="w-3 h-3 text-amber-400 fill-amber-400" />}
                  </div>
                  <div className="text-sm font-semibold text-zinc-100 truncate">{tip.title}</div>
                  <div className="text-xs text-zinc-400 line-clamp-1">{tip.summary}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-500 shrink-0" />
              </button>
            );
          })
        )}
      </div>

      {/* Authoritative Disclaimer Footer */}
      <p className="text-[11px] text-zinc-500 leading-relaxed px-1 pt-2">
        {FIELD_LIBRARY_DISCLAIMER}
      </p>

      {/* Interactive Walkthrough Modal */}
      {activeTip && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-lg max-h-[92vh] bg-[#0B0B0F] border border-zinc-800 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-zinc-800 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                      activeTip.severity === 'Critical'
                        ? 'bg-red-500/20 text-red-300'
                        : activeTip.severity === 'High'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    {activeTip.severity}
                  </span>
                  <span className="text-[10px] text-zinc-400">{activeTip.sourceBadge}</span>
                </div>
                <h3 className="text-base font-bold text-zinc-50">{activeTip.title}</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleBookmark(activeTip.id)}
                  className="p-2 rounded-xl bg-zinc-900 text-zinc-400 hover:text-amber-400"
                  aria-label="Bookmark guide"
                >
                  <Bookmark
                    className={`w-4 h-4 ${
                      bookmarks.includes(activeTip.id) ? 'text-amber-400 fill-amber-400' : ''
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTip(null)}
                  className="p-2 rounded-xl bg-zinc-900 text-zinc-400 hover:text-zinc-100"
                  aria-label="Close guide"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {activeTip.diagramId && (
                <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950">
                  <img
                    src={FIELD_DIAGRAM_PATHS[activeTip.diagramId]}
                    alt={`${activeTip.title} diagram`}
                    className="w-full h-auto object-cover"
                  />
                </div>
              )}

              <p className="text-xs text-zinc-300 leading-relaxed">{activeTip.summary}</p>

              {activeTip.hasCprMetronome && (
                <button
                  type="button"
                  onClick={onToggleCpr}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border ${
                    cprActive
                      ? 'bg-red-500/20 border-red-500/60 text-red-200'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-100'
                  }`}
                >
                  <HeartPulse className={`w-4 h-4 ${cprActive ? 'animate-pulse text-red-400' : ''}`} />
                  {cprActive ? 'Stop 110 BPM CPR Metronome' : 'Start 110 BPM CPR Metronome'}
                </button>
              )}

              {/* Checkable Steps */}
              <div className="space-y-2">
                <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
                  Step-by-Step Protocol (Tap to check off)
                </div>
                {activeTip.steps.map((step, idx) => {
                  const key = `${activeTip.id}-${idx}`;
                  const done = Boolean(checkedSteps[key]);
                  const isRunningTimer = activeTimerKey === key;
                  return (
                    <div
                      key={key}
                      className={`p-3 rounded-xl border transition-colors ${
                        done
                          ? 'bg-emerald-500/10 border-emerald-500/30'
                          : step.critical
                          ? 'bg-zinc-900 border-red-500/30'
                          : 'bg-zinc-900/70 border-zinc-800'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }))
                        }
                        className="w-full text-left flex items-start gap-2.5"
                      >
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-bold ${
                            done
                              ? 'bg-emerald-500 text-zinc-950'
                              : 'bg-zinc-800 text-zinc-300'
                          }`}
                        >
                          {done ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : idx + 1}
                        </span>
                        <span
                          className={`text-xs leading-relaxed ${
                            done ? 'line-through text-zinc-500' : 'text-zinc-100'
                          }`}
                        >
                          {step.text}
                        </span>
                      </button>

                      {step.timerSec && (
                        <div className="mt-2 pl-7">
                          <button
                            type="button"
                            onClick={() => startStepTimer(key, step.timerSec!)}
                            className={`px-3 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 ${
                              isRunningTimer
                                ? 'bg-amber-500 text-zinc-950'
                                : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            {isRunningTimer
                              ? `Timer: ${formatTimer(timerRemaining)} (Tap to stop)`
                              : `Start ${
                                  step.timerSec >= 60
                                    ? `${Math.round(step.timerSec / 60)} min`
                                    : `${step.timerSec}s`
                                } timer`}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* DO NOT Warnings */}
              {activeTip.doNot.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 space-y-1.5">
                  <div className="text-[11px] uppercase tracking-wider text-red-400 font-bold flex items-center gap-1.5">
                    <AlertOctagon className="w-3.5 h-3.5" /> Critical Mistakes to Avoid
                  </div>
                  {activeTip.doNot.map((rule, idx) => (
                    <div key={idx} className="text-xs text-red-200/90 leading-relaxed">
                      • {rule}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pinned Emergency Action Bar */}
            <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-950 flex items-center gap-2">
              <a
                href={`tel:${emergencyNumber}`}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                <PhoneCall className="w-3.5 h-3.5" /> Call {emergencyNumber}
              </a>
              <button
                type="button"
                onClick={onToggleTorch}
                className={`px-4 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-1.5 border ${
                  torchOn
                    ? 'bg-amber-400 text-zinc-950 border-amber-300'
                    : 'bg-zinc-900 text-zinc-200 border-zinc-700'
                }`}
              >
                <Flashlight className="w-3.5 h-3.5" /> {torchOn ? 'Torch ON' : 'Torch'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
