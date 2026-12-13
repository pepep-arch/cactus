import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { nativeBridge } from '../services/nativeBridge';

export const MORPH_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 32,
  mass: 0.85,
};

export const SEGMENT_SPRING = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 34,
  mass: 0.75,
};

interface TextShimmerProps {
  children: string;
  className?: string;
  duration?: number;
}

/**
 * Animated metallic sweep shimmer for live status lines
 * ("Mirage scanning...", "Whistle listening...", "Thinking...").
 */
export function TextShimmer({ children, className = '', duration = 1.75 }: TextShimmerProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <span className={`text-zinc-200 ${className}`}>{children}</span>;
  }

  return (
    <motion.span
      initial={{ backgroundPosition: '120% 0%' }}
      animate={{ backgroundPosition: ['120% 0%', '-20% 0%'] }}
      transition={{
        repeat: Infinity,
        duration,
        ease: 'linear',
      }}
      style={{
        backgroundImage:
          'linear-gradient(90deg, #71717a 0%, #71717a 36%, #ffffff 50%, #71717a 64%, #71717a 100%)',
        backgroundSize: '250% 100%',
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
      }}
      className={`inline-block font-medium ${className}`}
    >
      {children}
    </motion.span>
  );
}

export interface SegmentedTabOption<T extends string> {
  id: T;
  label: string;
  shortLabel?: string;
  count?: number;
  icon?: ReactNode;
}

interface SlidingSegmentedTabsProps<T extends string> {
  options: Array<SegmentedTabOption<T>>;
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  ariaLabel: string;
  tone?: 'neutral' | 'emergency';
  className?: string;
}

/**
 * Smooth sliding segmented pill control matching motion-primitives Day/Week/Month/Year bar.
 */
export function SlidingSegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  tone = 'neutral',
  className = '',
}: SlidingSegmentedTabsProps<T>) {
  const colsClass =
    options.length === 2
      ? 'grid-cols-2'
      : options.length === 4
      ? 'grid-cols-4'
      : 'grid-cols-3';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`grid ${colsClass} gap-1 rounded-xl border border-[#27272A] ${
        tone === 'emergency' ? 'bg-[#141417] p-1 sm:p-1.5 rounded-2xl' : 'bg-[#09090B] p-1'
      } ${className}`}
    >
      {options.map((opt) => {
        const isActive = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={
              typeof opt.count === 'number' ? `${opt.label} (${opt.count})` : opt.label
            }
            onClick={() => {
              void nativeBridge.haptic('light');
              onChange(opt.id);
            }}
            className={`relative inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 ${
              tone === 'emergency'
                ? 'min-h-[42px] rounded-xl px-1.5 sm:px-2.5 text-[11px] sm:text-xs font-semibold tabular-nums focus-visible:ring-rose-500/70'
                : 'min-h-[38px] rounded-lg px-2.5 text-xs focus-visible:ring-zinc-400'
            } ${
              isActive
                ? 'text-zinc-50'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={SEGMENT_SPRING}
                aria-hidden="true"
                className={`absolute inset-0 ${
                  tone === 'emergency'
                    ? 'rounded-xl border border-rose-500/40 bg-[#261316]'
                    : 'rounded-lg border border-white/[0.08] bg-[#27272A] shadow-sm'
                }`}
              />
            )}
            {opt.icon && <span className="relative z-10 shrink-0">{opt.icon}</span>}
            {opt.shortLabel ? (
              <>
                <span className="relative z-10 sm:hidden">{opt.shortLabel}</span>
                <span className="relative z-10 hidden sm:inline">{opt.label}</span>
              </>
            ) : (
              <span className="relative z-10">{opt.label}</span>
            )}
            {typeof opt.count === 'number' && (
              <span className="relative z-10 hidden sm:inline font-mono text-[11px] text-zinc-400 tabular-nums">
                ({opt.count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface MorphingAddNoteProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmitNote: (noteText: string) => void;
}

/**
 * Inline expanded card that morphs smoothly from the "Add Note" quick action chip.
 */
export function MorphingAddNoteCard({
  isOpen,
  onOpenChange,
  onSubmitNote,
}: MorphingAddNoteProps) {
  const [noteText, setNoteText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const id = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 80);
    return () => window.clearTimeout(id);
  }, [isOpen]);

  const handleClose = () => {
    void nativeBridge.haptic('light');
    onOpenChange(false);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleaned = noteText.trim();
    if (!cleaned) return;
    void nativeBridge.haptic('medium');
    onSubmitNote(cleaned);
    setNoteText('');
    onOpenChange(false);
  };

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.form
          key="morph-add-note-expanded"
          layoutId="morph-add-note-card"
          transition={MORPH_SPRING}
          onSubmit={handleSubmit}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              handleClose();
            } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
              handleSubmit();
            }
          }}
          aria-label="Quick add note editor"
          className="mb-3 overflow-hidden rounded-2xl border border-[#323238] bg-[#18181B] shadow-[0_14px_34px_rgba(0,0,0,0.55)]"
        >
          <div className="p-3 pb-2">
            <label htmlFor="morph-add-note-textarea" className="sr-only">
              Add Note
            </label>
            <textarea
              ref={textareaRef}
              id="morph-add-note-textarea"
              rows={3}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add Note"
              className="w-full resize-none bg-transparent text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="flex items-center justify-between border-t border-white/[0.06] px-2.5 py-2"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Back and close note editor"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-[#27272A] hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="submit"
              disabled={!noteText.trim()}
              className="inline-flex min-h-[34px] items-center justify-center rounded-lg border border-[#3F3F46] bg-[#27272A] px-3.5 text-xs font-medium text-zinc-100 transition-colors hover:bg-[#323238] hover:text-white disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
            >
              Submit
            </button>
          </motion.div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
