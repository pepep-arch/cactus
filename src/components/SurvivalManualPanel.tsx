import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { SurvivalCategory, SurvivalChapter } from '../types';
import { SURVIVAL_CHAPTERS, searchSurvivalChapters } from '../data/survivalManual';
import { SurvivalDiagram } from './SurvivalDiagrams';
import { nativeBridge } from '../services/nativeBridge';
import { MORPH_SPRING } from './MotionPrimitives';
import {
  Search,
  Bookmark,
  Volume2,
  Radio,
  CheckSquare,
  Square,
  CheckCircle2,
  XCircle,
  Plus,
  X,
} from 'lucide-react';

interface SurvivalManualPanelProps {
  expandedChapterId: string | null;
  onExpandedChapterChange: (id: string | null) => void;
  bookmarks: string[];
  onToggleBookmark: (id: string) => void;
  checklistState: Record<string, boolean>;
  onToggleChecklistItem: (itemId: string) => void;
  morseActive: boolean;
  morseLit: boolean;
  morseSymbol: string;
  onToggleMorseSos: () => void;
}

const FILTER_CHIPS: Array<SurvivalCategory | 'All' | 'Bookmarked'> = [
  'All',
  'Bookmarked',
  'Water',
  'Shelter & Weather',
  'Signaling',
  'Grid-Down',
  'Field Care',
];

export function SurvivalManualPanel({
  expandedChapterId,
  onExpandedChapterChange,
  bookmarks,
  onToggleBookmark,
  checklistState,
  onToggleChecklistItem,
  morseActive,
  morseLit,
  morseSymbol,
  onToggleMorseSos,
}: SurvivalManualPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<
    SurvivalCategory | 'All' | 'Bookmarked'
  >('All');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const filteredChapters = searchSurvivalChapters(searchQuery, activeCategory, bookmarks);
  const expandedChapter: SurvivalChapter | null = expandedChapterId
    ? SURVIVAL_CHAPTERS.find((c) => c.id === expandedChapterId) ?? null
    : null;

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (!expandedChapter) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        setIsSpeaking(false);
        onExpandedChapterChange(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [expandedChapter, onExpandedChapterChange]);

  const closeModal = () => {
    void nativeBridge.haptic('light');
    if (isSpeaking && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    onExpandedChapterChange(null);
  };

  const toggleReadAloud = (chapter: SurvivalChapter) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const script = [
      `${chapter.title}. ${chapter.summary}`,
      ...chapter.keyFacts.map((f) => `${f.label}: ${f.value}.`),
      ...chapter.steps.map((s, idx) => `Step ${idx + 1}. ${s.title}. ${s.detail}`),
    ].join(' ');
    const utterance = new SpeechSynthesisUtterance(script);
    utterance.rate = 0.96;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Search + Category Filter Chips */}
      <div className="rounded-2xl border border-[#27272A] bg-[#141417] p-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
              aria-hidden="true"
            />
            <label htmlFor="survival-manual-search" className="sr-only">
              Search offline survival manual
            </label>
            <input
              id="survival-manual-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search water, ORS, SODIS, cyclone, Morse SOS, 72-hour kit…"
              className="min-h-[44px] w-full rounded-xl border border-[#27272A] bg-[#09090B] pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-rose-500/60 focus:outline-none"
            />
          </div>
          <span className="font-mono text-[11px] text-zinc-500 whitespace-nowrap">
            WHO · Red Cross · NDMA · FM 21-76
          </span>
        </div>

        <div
          role="group"
          aria-label="Filter survival chapters by category"
          className="mt-3 flex flex-wrap gap-1.5"
        >
          {FILTER_CHIPS.map((chip) => {
            const active = activeCategory === chip;
            const label =
              chip === 'Bookmarked' ? `Bookmarked (${bookmarks.length})` : chip;
            return (
              <button
                key={chip}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCategory(chip)}
                className={`min-h-[34px] rounded-full border px-3 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                  active
                    ? 'border-rose-500/50 bg-[#261316] text-rose-100'
                    : 'border-[#27272A] bg-[#09090B] text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Morphing Survival Chapter Cards Grid */}
      <section aria-label="Survival manual chapters">
        {filteredChapters.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#27272A] bg-[#141417] px-4 py-8 text-center">
            <p className="text-xs font-medium text-zinc-300">
              No matching chapters found.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="mt-2 text-xs font-semibold text-rose-400 hover:text-rose-300"
            >
              Reset search &amp; filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredChapters.map((ch) => {
              const saved = bookmarks.includes(ch.id);
              const doneCount = ch.checklist.filter((item) =>
                Boolean(checklistState[item.id])
              ).length;
              return (
                <motion.div
                  key={ch.id}
                  layoutId={`survival-card-${ch.id}`}
                  transition={MORPH_SPRING}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${ch.title}`}
                  onClick={() => {
                    void nativeBridge.haptic('light');
                    onExpandedChapterChange(ch.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      void nativeBridge.haptic('light');
                      onExpandedChapterChange(ch.id);
                    }
                  }}
                  className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-[#27272A] bg-[#141417] p-4 text-left transition-colors hover:border-rose-500/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/70"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-medium text-rose-400 tabular-nums">
                        {ch.category} · {ch.steps.length} steps
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void nativeBridge.haptic('light');
                          onToggleBookmark(ch.id);
                        }}
                        aria-pressed={saved}
                        aria-label={
                          saved
                            ? `Remove bookmark for ${ch.title}`
                            : `Bookmark ${ch.title}`
                        }
                        className="-mr-1 -mt-1 flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-[#1C1C21] hover:text-rose-300"
                      >
                        <Bookmark
                          className={`h-4 w-4 ${
                            saved ? 'fill-rose-400 text-rose-400' : 'text-zinc-500'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <motion.h3
                      layoutId={`survival-title-${ch.id}`}
                      transition={MORPH_SPRING}
                      className="mt-1 font-display text-base font-semibold leading-snug text-zinc-50"
                    >
                      {ch.title}
                    </motion.h3>
                    <motion.p
                      layoutId={`survival-sub-${ch.id}`}
                      transition={MORPH_SPRING}
                      className="mt-1.5 text-xs leading-relaxed text-zinc-400 line-clamp-2"
                    >
                      {ch.summary}
                    </motion.p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#27272A]/80 pt-3">
                    <span className="truncate font-mono text-[11px] text-zinc-500 tabular-nums">
                      {ch.keyFacts[0]?.label}: {ch.keyFacts[0]?.value} · {doneCount}/
                      {ch.checklist.length}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#27272A] bg-[#1C1C21] text-zinc-300 transition-colors group-hover:border-rose-500/40 group-hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* Morphed Full Detail Modal */}
      <AnimatePresence>
        {expandedChapter && (
          <motion.div
            key="survival-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeModal}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {expandedChapter && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          <motion.article
            layoutId={`survival-card-${expandedChapter.id}`}
            transition={MORPH_SPRING}
            role="dialog"
            aria-modal="true"
            aria-label={expandedChapter.title}
            className="pointer-events-auto relative flex max-h-[86dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#27272A] bg-[#141417] shadow-[0_24px_70px_rgba(0,0,0,0.85)]"
          >
              {/* Sticky Corner Close Button */}
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close survival chapter"
                className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#27272A] bg-[#1C1C21]/95 text-zinc-200 transition-colors hover:bg-[#27272A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/70"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="flex flex-col gap-4 overflow-y-auto p-5 sm:p-6">
                {/* Chapter Header */}
                <div className="pr-11">
                  <p className="text-xs font-medium text-rose-400">
                    {expandedChapter.category} · {expandedChapter.sourceAttribution}
                  </p>
                  <motion.h2
                    layoutId={`survival-title-${expandedChapter.id}`}
                    transition={MORPH_SPRING}
                    className="mt-1 font-display text-xl font-bold text-zinc-50"
                  >
                    {expandedChapter.title}
                  </motion.h2>
                  <motion.p
                    layoutId={`survival-sub-${expandedChapter.id}`}
                    transition={MORPH_SPRING}
                    className="mt-1.5 text-sm leading-relaxed text-zinc-300"
                  >
                    {expandedChapter.summary}
                  </motion.p>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col gap-4"
                >
                  {/* Action Strip */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleReadAloud(expandedChapter)}
                      aria-pressed={isSpeaking}
                      className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isSpeaking
                          ? 'border-rose-500/60 bg-[#3B1519] text-rose-100'
                          : 'border-[#27272A] bg-[#09090B] text-zinc-100 hover:border-zinc-500'
                      }`}
                    >
                      <Volume2 className="h-4 w-4 text-rose-400" aria-hidden="true" />
                      <span>{isSpeaking ? 'Stop Reading' : 'Read Aloud'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        void nativeBridge.haptic('light');
                        onToggleBookmark(expandedChapter.id);
                      }}
                      aria-pressed={bookmarks.includes(expandedChapter.id)}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        bookmarks.includes(expandedChapter.id)
                          ? 'border-rose-500/50 bg-[#261316] text-rose-200'
                          : 'border-[#27272A] bg-[#09090B] text-zinc-300 hover:border-zinc-500'
                      }`}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          bookmarks.includes(expandedChapter.id)
                            ? 'fill-rose-400 text-rose-400'
                            : ''
                        }`}
                        aria-hidden="true"
                      />
                      <span>
                        {bookmarks.includes(expandedChapter.id) ? 'Bookmarked' : 'Bookmark'}
                      </span>
                    </button>
                  </div>

                  {/* 1-Tap International SOS Morse Signal Trigger */}
                  {expandedChapter.hasMorseSosTrigger && (
                    <div
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 transition-colors ${
                        morseActive
                          ? morseLit
                            ? 'border-zinc-100 bg-rose-700 text-white'
                            : 'border-rose-500/60 bg-[#321317] text-rose-100'
                          : 'border-rose-900/50 bg-[#201114] text-rose-100'
                      }`}
                    >
                      <div>
                        <p className="font-display text-sm font-bold">
                          International SOS Morse Beacon (• • •  — — —  • • •)
                        </p>
                        <p className="mt-0.5 font-mono text-xs opacity-90 tabular-nums">
                          {morseActive
                            ? `TRANSMITTING LIVE · ${morseSymbol} · 880 Hz Audio + Torch/Visual`
                            : '1-tap synchronized Torch LED / visual flash + 880 Hz Web Audio SOS pattern'}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-pressed={morseActive}
                        onClick={onToggleMorseSos}
                        className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 text-xs font-bold transition-colors whitespace-nowrap ${
                          morseActive
                            ? 'bg-[#09090B] text-zinc-100 border border-zinc-400 hover:bg-zinc-900'
                            : 'bg-rose-600 text-white hover:bg-rose-500'
                        }`}
                      >
                        <Radio className="h-4 w-4" aria-hidden="true" />
                        <span>{morseActive ? 'Stop SOS Morse' : 'Trigger SOS Morse'}</span>
                      </button>
                    </div>
                  )}

                  {/* Key Numbers & Critical Reference Strip */}
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {expandedChapter.keyFacts.map((fact) => (
                      <div
                        key={fact.label}
                        className="rounded-xl border border-[#27272A] bg-[#09090B] p-3"
                      >
                        <p className="text-[11px] font-medium text-zinc-500">{fact.label}</p>
                        <p className="mt-1 font-mono text-xs font-bold text-zinc-100 tabular-nums">
                          {fact.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Offline Inline SVG Field Diagram */}
                  <SurvivalDiagram diagramId={expandedChapter.diagramId} />

                  {/* Numbered Practical Steps */}
                  <div>
                    <h3 className="font-display text-xs font-semibold text-zinc-400">
                      Field Procedure
                    </h3>
                    <ol className="mt-2.5 space-y-2.5">
                      {expandedChapter.steps.map((step, idx) => (
                        <li
                          key={step.id}
                          className="rounded-xl border border-[#27272A] bg-[#09090B] p-3.5"
                        >
                          <p className="font-display text-sm font-semibold text-zinc-100">
                            <span className="tabular-nums">{idx + 1}.</span> {step.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                            {step.detail}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Interactive Persisted Checklist */}
                  {(() => {
                    const completedChecklistCount = expandedChapter.checklist.filter((item) =>
                      Boolean(checklistState[item.id])
                    ).length;
                    const checklistGroups = expandedChapter.checklist.reduce<
                      Array<{ groupName: string | null; items: typeof expandedChapter.checklist }>
                    >((acc, item) => {
                      const groupName = item.group ?? null;
                      const existing = acc.find((g) => g.groupName === groupName);
                      if (existing) {
                        existing.items.push(item);
                      } else {
                        acc.push({ groupName, items: [item] });
                      }
                      return acc;
                    }, []);

                    return (
                      <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-sm font-semibold text-zinc-100">
                            {expandedChapter.checklistTitle}
                          </h3>
                          <span className="font-mono text-xs text-rose-300 tabular-nums">
                            {completedChecklistCount} / {expandedChapter.checklist.length} done
                          </span>
                        </div>

                        <div className="mt-3 space-y-3">
                          {checklistGroups.map((grp, gIdx) => (
                            <div key={grp.groupName ?? `grp-${gIdx}`}>
                              {grp.groupName && (
                                <p className="mb-1.5 text-[11px] font-semibold text-zinc-400">
                                  {grp.groupName}
                                </p>
                              )}
                              <div className="space-y-1.5">
                                {grp.items.map((item) => {
                                  const checked = Boolean(checklistState[item.id]);
                                  return (
                                    <button
                                      key={item.id}
                                      type="button"
                                      aria-pressed={checked}
                                      onClick={() => {
                                        void nativeBridge.haptic('light');
                                        onToggleChecklistItem(item.id);
                                      }}
                                      className={`flex min-h-[42px] w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                                        checked
                                          ? 'border-[#27272A] bg-[#09090B] text-zinc-500'
                                          : 'border-[#27272A] bg-[#141417] text-zinc-200 hover:border-rose-500/40'
                                      }`}
                                    >
                                      <span className="mt-0.5 shrink-0">
                                        {checked ? (
                                          <CheckSquare
                                            className="h-4 w-4 text-rose-400"
                                            aria-hidden="true"
                                          />
                                        ) : (
                                          <Square
                                            className="h-4 w-4 text-zinc-500"
                                            aria-hidden="true"
                                          />
                                        )}
                                      </span>
                                      <span className={checked ? 'line-through' : ''}>
                                        {item.text}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Do / Do Not Callouts */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-4">
                      <div className="flex items-center gap-1.5 font-display text-xs font-semibold text-emerald-400">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>DO — Best Field Practices</span>
                      </div>
                      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-300 list-disc list-inside">
                        {expandedChapter.doList.map((rule) => (
                          <li key={rule}>{rule}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-rose-900/50 bg-[#1B1012] p-4">
                      <div className="flex items-center gap-1.5 font-display text-xs font-semibold text-rose-400">
                        <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>DO NOT — Critical Hazards</span>
                      </div>
                      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-300 list-disc list-inside">
                        {expandedChapter.doNotList.map((rule) => (
                          <li key={rule}>{rule}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              </div>
          </motion.article>
        </div>
      )}
    </div>
  );
}
