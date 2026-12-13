import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import NumberFlow from '@number-flow/react';
import { Check, RotateCcw, X, Play } from 'lucide-react';
import { MORPH_SPRING } from './MotionPrimitives';
import { nativeBridge } from '../services/nativeBridge';

export interface AttachmentTileItem {
  id: string;
  src: string;
  alt: string;
  progress: number; // 0..100
}

interface AttachmentTileStripProps {
  items: AttachmentTileItem[];
  onDismiss: (id: string) => void;
  onSelect?: (id: string) => void;
  className?: string;
}

/**
 * 56x56px rounded attachment tiles that spring in sequentially, draw a thin
 * clockwise SVG accent ring with a 9px counting percentage while loading/scanning,
 * then blur out the percentage and blur in the corner × dismiss button at 100%.
 */
export function AttachmentTileStrip({
  items,
  onDismiss,
  onSelect,
  className = '',
}: AttachmentTileStripProps) {
  if (items.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      <AnimatePresence initial={false}>
        {items.map((item, idx) => {
          const clamped = Math.max(0, Math.min(100, Math.round(item.progress)));
          const isDone = clamped >= 100;

          return (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.68, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.68, filter: 'blur(4px)' }}
              transition={{ ...MORPH_SPRING, delay: idx * 0.055 }}
              className="relative h-14 w-14 shrink-0"
            >
              <button
                type="button"
                onClick={() => onSelect?.(item.id)}
                aria-label={item.alt}
                className="relative block h-14 w-14 overflow-hidden rounded-2xl border border-[#27272A] bg-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover transition-opacity duration-200 ${
                    isDone ? 'opacity-100' : 'opacity-65'
                  }`}
                />
              </button>

              {/* Thin clockwise SVG accent ring drawing around 56x56 rounded tile border */}
              <AnimatePresence>
                {!isDone && (
                  <motion.svg
                    key="ring"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    viewBox="0 0 56 56"
                    className="pointer-events-none absolute inset-0 h-14 w-14"
                    aria-hidden="true"
                  >
                    <rect
                      x="1.25"
                      y="1.25"
                      width="53.5"
                      height="53.5"
                      rx="14.75"
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="1.75"
                    />
                    <motion.rect
                      x="1.25"
                      y="1.25"
                      width="53.5"
                      height="53.5"
                      rx="14.75"
                      fill="none"
                      stroke="#818CF8"
                      strokeWidth="2"
                      strokeLinecap="round"
                      pathLength={100}
                      strokeDasharray="100"
                      animate={{ strokeDashoffset: 100 - clamped }}
                      transition={{ duration: 0.14, ease: 'linear' }}
                    />
                  </motion.svg>
                )}
              </AnimatePresence>

              {/* Exact same top-right corner spot: 9px counting % blurs out → × dismiss blurs in */}
              <div className="absolute -right-1.5 -top-1.5 z-10 flex h-5 min-w-[20px] items-center justify-center">
                <AnimatePresence mode="wait" initial={false}>
                  {!isDone ? (
                    <motion.span
                      key="pct"
                      initial={{ opacity: 0, filter: 'blur(4px)', scale: 0.75 }}
                      animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
                      exit={{ opacity: 0, filter: 'blur(4px)', scale: 0.72 }}
                      transition={{ duration: 0.18 }}
                      className="flex h-5 items-center justify-center rounded-full border border-indigo-400/40 bg-[#141417] px-1.5 font-mono text-[9px] font-bold leading-none text-zinc-100 tabular-nums shadow-md"
                    >
                      {clamped}%
                    </motion.span>
                  ) : (
                    <motion.button
                      key="dismiss"
                      type="button"
                      initial={{ opacity: 0, filter: 'blur(4px)', scale: 0.72 }}
                      animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
                      exit={{ opacity: 0, filter: 'blur(4px)', scale: 0.72 }}
                      transition={{ duration: 0.2 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        void nativeBridge.haptic('light');
                        onDismiss(item.id);
                      }}
                      aria-label={`Remove ${item.alt}`}
                      className="flex h-5 w-5 items-center justify-center rounded-full border border-[#3F3F46] bg-[#18181B] text-zinc-200 shadow-md transition-colors hover:bg-[#27272A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
                    >
                      <X className="h-3 w-3" strokeWidth={2.4} aria-hidden="true" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export interface CollapsingStepItem {
  id: string;
  title: string;
  detail?: string;
  icon: ReactNode;
  critical?: boolean;
}

interface CollapsingStepChecklistProps {
  groupId: string;
  steps: CollapsingStepItem[];
  completedIds: Record<string, boolean>;
  onToggle: (stepId: string) => void;
  onReset?: () => void;
  tone?: 'neutral' | 'emergency';
  title?: string;
  className?: string;
}

/**
 * Collapsing checklist-to-icon-chain animation with @number-flow/react rolling counter:
 * completed rows collapse smoothly while their circular icon morphs via layoutId into
 * a horizontal connected chain below the header, revealing "All steps done" at completion.
 */
export function CollapsingStepChecklist({
  groupId,
  steps,
  completedIds,
  onToggle,
  onReset,
  tone = 'neutral',
  title,
  className = '',
}: CollapsingStepChecklistProps) {
  const completedSteps = steps.filter((s) => Boolean(completedIds[s.id]));
  const remainingSteps = steps.filter((s) => !completedIds[s.id]);
  const doneCount = completedSteps.length;
  const allDone = steps.length > 0 && doneCount === steps.length;
  const isEmergency = tone === 'emergency';

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {/* Header with NumberFlow rolling counter */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {title && (
            <h3 className="font-display text-xs font-semibold text-zinc-400">{title}</h3>
          )}
          <p className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 tabular-nums">
            <NumberFlow
              value={doneCount}
              className="font-mono text-sm font-bold text-zinc-50 tabular-nums"
            />
            <span className="text-zinc-400">
              of <span className="font-mono tabular-nums">{steps.length}</span> steps done
            </span>
          </p>
        </div>

        {doneCount > 0 && onReset && (
          <button
            type="button"
            onClick={() => {
              void nativeBridge.haptic('light');
              onReset();
            }}
            className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[#27272A] bg-[#09090B] px-2.5 text-[11px] font-medium text-zinc-400 transition-colors hover:border-zinc-500 hover:text-zinc-100"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Horizontal chain of completed circular icon pills */}
      <AnimatePresence initial={false}>
        {completedSteps.length > 0 && (
          <motion.div
            key="completed-chain"
            layout
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={MORPH_SPRING}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap items-center gap-y-2 py-0.5">
              {completedSteps.map((step, idx) => (
                <div key={step.id} className="flex items-center">
                  <motion.button
                    type="button"
                    layout
                    layoutId={`step-chain-pill-${groupId}-${step.id}`}
                    transition={MORPH_SPRING}
                    onClick={() => {
                      void nativeBridge.haptic('light');
                      onToggle(step.id);
                    }}
                    title={`Undo: ${step.title}`}
                    aria-label={`Completed: ${step.title}. Tap to undo`}
                    className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                      isEmergency
                        ? 'border-rose-500/45 bg-[#2A1317] text-rose-300 hover:border-rose-400 focus-visible:ring-rose-500/70'
                        : 'border-emerald-500/35 bg-[#12211A] text-emerald-300 hover:border-emerald-400 focus-visible:ring-zinc-400'
                    }`}
                  >
                    <span className="flex h-4 w-4 items-center justify-center">{step.icon}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full ${
                        isEmergency
                          ? 'bg-rose-500 text-white'
                          : 'bg-emerald-500 text-[#09090B]'
                      }`}
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                  </motion.button>

                  {idx < completedSteps.length - 1 && (
                    <motion.span
                      layout
                      initial={{ scaleX: 0, opacity: 0 }}
                      animate={{ scaleX: 1, opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      aria-hidden="true"
                      className={`mx-1 h-[1.5px] w-4 origin-left rounded-full ${
                        isEmergency ? 'bg-rose-500/40' : 'bg-zinc-700'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Remaining incomplete step rows */}
      {!allDone ? (
        <ul className="space-y-2">
          <AnimatePresence initial={false}>
            {remainingSteps.map((step) => (
              <motion.li
                key={step.id}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0, overflow: 'hidden' }}
                transition={MORPH_SPRING}
              >
                <button
                  type="button"
                  onClick={() => {
                    void nativeBridge.haptic('light');
                    onToggle(step.id);
                  }}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                    step.critical
                      ? 'border-rose-900/50 bg-[#1A1113] hover:border-rose-700/60'
                      : 'border-[#27272A] bg-[#09090B] hover:border-zinc-600'
                  }`}
                >
                  <motion.span
                    layoutId={`step-chain-pill-${groupId}-${step.id}`}
                    transition={MORPH_SPRING}
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                      step.critical
                        ? 'border-rose-500/40 bg-[#261316] text-rose-300'
                        : 'border-[#27272A] bg-[#141417] text-zinc-300'
                    }`}
                  >
                    <span className="flex h-4 w-4 items-center justify-center">{step.icon}</span>
                  </motion.span>

                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="font-display text-sm font-semibold leading-snug text-zinc-100">
                      {step.title}
                    </p>
                    {step.detail && (
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">{step.detail}</p>
                    )}
                  </div>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <motion.div
          key="all-steps-done"
          layout
          initial={{ opacity: 0, scale: 0.96, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={MORPH_SPRING}
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
            isEmergency
              ? 'border-rose-500/35 bg-[#201114]'
              : 'border-emerald-500/30 bg-[#101C16]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full ${
                isEmergency
                  ? 'bg-rose-500/20 text-rose-300'
                  : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-sm font-semibold text-zinc-50">All steps done</p>
              <p className="text-[11px] text-zinc-400">
                Tap any completed icon above to revisit a step.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

interface ElevatedConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  variant?: 'accent' | 'crimson';
  icon: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  metaLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Clean rounded dark confirmation card matching the radial-glow bobbing-icon
 * modal video: soft radial header glow, gently bobbing centered icon, corner ×,
 * crisp title + 1-line description, and two-button pill footer sliding up with spring physics.
 */
export function ElevatedConfirmModal({
  open,
  title,
  description,
  variant = 'accent',
  icon,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  metaLabel,
  onConfirm,
  onCancel,
}: ElevatedConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  const isCrimson = variant === 'crimson';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <motion.div
            key="confirm-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onCancel}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            key="confirm-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="elevated-confirm-title"
            initial={{ opacity: 0, y: 36, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="relative z-10 w-full max-w-[360px] overflow-hidden rounded-[28px] border border-white/[0.11] bg-[#121216] shadow-[0_28px_72px_rgba(0,0,0,0.88)]"
          >
            {/* Radial Glow Header + Gently Bobbing Centered Icon */}
            <div
              className="relative flex h-[174px] items-center justify-center"
              style={{
                background: isCrimson
                  ? 'radial-gradient(circle at 50% 24%, rgba(225, 29, 72, 0.56) 0%, rgba(136, 19, 55, 0.24) 48%, rgba(18, 18, 22, 0) 82%)'
                  : 'radial-gradient(circle at 50% 24%, rgba(129, 140, 248, 0.56) 0%, rgba(79, 70, 229, 0.22) 48%, rgba(18, 18, 22, 0) 82%)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  void nativeBridge.haptic('light');
                  onCancel();
                }}
                aria-label="Dismiss confirmation"
                className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.14] text-zinc-100 backdrop-blur-sm transition-colors hover:bg-white/[0.24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <motion.div
                animate={{ y: [0, -7, 0], rotate: [-2.5, 2.5, -2.5] }}
                transition={{
                  repeat: Infinity,
                  duration: 3.1,
                  ease: 'easeInOut',
                }}
                className={`flex h-20 w-20 items-center justify-center rounded-[26px] border shadow-[0_18px_40px_rgba(0,0,0,0.55)] ${
                  isCrimson
                    ? 'border-rose-400/35 bg-gradient-to-b from-rose-500/85 to-rose-700/85 text-white'
                    : 'border-indigo-300/35 bg-gradient-to-b from-indigo-400/85 to-indigo-600/85 text-white'
                }`}
              >
                {icon}
              </motion.div>
            </div>

            {/* Crisp Title + 1-Line Description + Pill Footer */}
            <div className="px-6 pb-6 pt-1">
              {metaLabel && (
                <p className="mb-1 font-mono text-[10.5px] text-zinc-500">{metaLabel}</p>
              )}
              <h2
                id="elevated-confirm-title"
                className="font-display text-xl font-bold tracking-tight text-white"
              >
                {title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400 line-clamp-2">
                {description}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    void nativeBridge.haptic('light');
                    onCancel();
                  }}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-white/[0.08] px-4 text-sm font-semibold text-zinc-200 transition-colors hover:bg-white/[0.14] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
                >
                  {cancelLabel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void nativeBridge.haptic('medium');
                    onConfirm();
                  }}
                  className={`inline-flex min-h-[46px] items-center justify-center rounded-full px-4 text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                    isCrimson
                      ? 'bg-rose-600 hover:bg-rose-500 focus-visible:ring-rose-400'
                      : 'bg-indigo-500 hover:bg-indigo-400 focus-visible:ring-indigo-300'
                  }`}
                >
                  {confirmLabel}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface TickDialProps {
  size?: number;
  ticks?: number;
  progress: number; // 0..1
  tone?: 'neutral' | 'emergency';
  pulsing?: boolean;
  centerTop?: ReactNode;
  centerMain: ReactNode;
  centerSub?: string;
}

/**
 * Clean circular perimeter tick-mark dial inspired by the Focus Timer video.
 */
export function TickDial({
  size = 188,
  ticks = 60,
  progress,
  tone = 'neutral',
  pulsing = false,
  centerTop,
  centerMain,
  centerSub,
}: TickDialProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const litTicks = Math.round(clamped * ticks);
  const isEmergency = tone === 'emergency';

  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center select-none"
    >
      <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
        <circle
          cx="100"
          cy="100"
          r="94"
          fill="#0B0B0E"
          stroke="#27272A"
          strokeWidth="1.25"
        />
        <circle
          cx="100"
          cy="100"
          r="66"
          fill="none"
          stroke="#1D1D22"
          strokeWidth="1"
        />
        {Array.from({ length: ticks }, (_, i) => {
          const angle = ((i / ticks) * 360 - 90) * (Math.PI / 180);
          const isMajor = i % 5 === 0;
          const rOuter = 86;
          const rInner = isMajor ? 73 : 78;
          const x1 = 100 + rInner * Math.cos(angle);
          const y1 = 100 + rInner * Math.sin(angle);
          const x2 = 100 + rOuter * Math.cos(angle);
          const y2 = 100 + rOuter * Math.sin(angle);
          const isLit = i < litTicks;

          const strokeColor = isLit
            ? isEmergency
              ? pulsing
                ? '#FB7185'
                : '#E11D48'
              : '#F4F4F5'
            : isMajor
            ? '#3F3F46'
            : '#23232A';

          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={strokeColor}
              strokeWidth={isMajor ? 2 : 1.25}
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
        {centerTop && <div className="mb-0.5">{centerTop}</div>}
        <div
          className={`transition-transform duration-100 ${
            pulsing ? 'scale-105' : 'scale-100'
          }`}
        >
          {centerMain}
        </div>
        {centerSub && (
          <span
            className={`mt-0.5 truncate font-medium text-zinc-400 uppercase ${
              size < 120
                ? 'max-w-[54px] text-[7.5px] tracking-wider'
                : 'max-w-[116px] text-[10px] tracking-widest'
            }`}
          >
            {centerSub}
          </span>
        )}
      </div>
    </div>
  );
}

interface QuickTimerBuilderProps {
  onStartTimer: (minutes: number, label: string) => void;
  onClose?: () => void;
}

const TIMER_PRESETS = [1, 5, 15, 30];

/**
 * Earn-keypad inspired numeric timer creator with @number-flow/react rolling digits,
 * 1m | 5m | 15m quick preset pills, and a horizontal spring shake on invalid input.
 */
export function QuickTimerBuilder({ onStartTimer, onClose }: QuickTimerBuilderProps) {
  const [rawMinutes, setRawMinutes] = useState('5');
  const [label, setLabel] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);

  const parsedNum = Number(rawMinutes);
  const displayMinutes = Number.isFinite(parsedNum) && parsedNum >= 0 ? Math.min(999, Math.floor(parsedNum)) : 0;

  const triggerShake = (message: string) => {
    setErrorMsg(message);
    setShakeCount((c) => c + 1);
    void nativeBridge.haptic('heavy');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(rawMinutes);
    if (!rawMinutes.trim() || !Number.isFinite(val) || val < 1 || val > 180) {
      triggerShake('Enter a valid duration between 1 and 180 minutes');
      return;
    }
    setErrorMsg(null);
    void nativeBridge.haptic('medium');
    onStartTimer(Math.round(val), label.trim() || `${Math.round(val)}m Focus Timer`);
    setLabel('');
    onClose?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#27272A] bg-[#09090B] p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-xs font-semibold text-zinc-300">
          Quick Countdown Timer
        </span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close timer builder"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 hover:bg-[#141417] hover:text-zinc-200"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Rolling NumberFlow Display with Horizontal Spring Shake on Invalid Input */}
      <motion.div
        key={shakeCount}
        animate={shakeCount > 0 ? { x: [0, -10, 10, -7, 7, -3, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.42, ease: 'easeInOut' }}
        className="mt-2 flex flex-col items-center justify-center py-2"
      >
        <div className="flex items-baseline gap-1.5">
          <NumberFlow
            value={displayMinutes}
            className={`font-display text-4xl font-bold tracking-tight tabular-nums ${
              errorMsg ? 'text-rose-400' : 'text-zinc-50'
            }`}
          />
          <span className="font-mono text-sm font-medium text-zinc-400">min</span>
        </div>
        {errorMsg ? (
          <p className="mt-1 text-[11px] font-medium text-rose-400">{errorMsg}</p>
        ) : (
          <p className="mt-1 font-mono text-[11px] text-zinc-500 tabular-nums">
            {String(displayMinutes).padStart(2, '0')}:00 · Offline Web Audio chime
          </p>
        )}
      </motion.div>

      {/* Quick Preset Pills: 1m | 5m | 15m | 30m */}
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {TIMER_PRESETS.map((preset) => {
          const active = displayMinutes === preset && rawMinutes === String(preset);
          return (
            <button
              key={preset}
              type="button"
              onClick={() => {
                void nativeBridge.haptic('light');
                setRawMinutes(String(preset));
                setErrorMsg(null);
              }}
              className={`min-h-[34px] rounded-full border text-xs font-semibold tabular-nums transition-colors ${
                active
                  ? 'border-zinc-300 bg-[#27272A] text-white'
                  : 'border-[#27272A] bg-[#141417] text-zinc-400 hover:border-zinc-500 hover:text-zinc-100'
              }`}
            >
              {preset}m
            </button>
          );
        })}
      </div>

      {/* Numeric & Label Inputs */}
      <div className="mt-3 grid grid-cols-[96px_1fr] gap-2">
        <div>
          <label htmlFor="quick-timer-minutes" className="sr-only">
            Minutes
          </label>
          <input
            id="quick-timer-minutes"
            type="number"
            inputMode="numeric"
            value={rawMinutes}
            onChange={(e) => {
              setRawMinutes(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="Min"
            className={`min-h-[40px] w-full rounded-xl border bg-[#141417] px-3 font-mono text-xs text-zinc-100 tabular-nums focus:outline-none ${
              errorMsg ? 'border-rose-500/70' : 'border-[#27272A] focus:border-zinc-500'
            }`}
          />
        </div>
        <div>
          <label htmlFor="quick-timer-label" className="sr-only">
            Timer label
          </label>
          <input
            id="quick-timer-label"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Label (e.g., Boil water, Focus)"
            className="min-h-[40px] w-full rounded-xl border border-[#27272A] bg-[#141417] px-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        className="mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-zinc-100 px-4 text-xs font-semibold text-[#09090B] transition-colors hover:bg-white"
      >
        <Play className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Start Timer</span>
      </button>
    </form>
  );
}
