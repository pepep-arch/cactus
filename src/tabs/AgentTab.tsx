import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import NumberFlow from '@number-flow/react';
import type {
  AgentMessage,
  AppSettings,
  AppTab,
  AutomationWorkflow,
  BridgeConnectionStatus,
  ChecklistItem,
  EngineMode,
  NoteItem,
  StructuredRecord,
  TimerItem,
  VisionScanResult,
} from '../types';
import { useVoiceCapture } from '../hooks/useVoiceCapture';
import { nativeBridge } from '../services/nativeBridge';
import { AutomationsPanel } from '../components/AutomationsPanel';
import {
  MorphingAddNoteCard,
  MORPH_SPRING,
  TextShimmer,
} from '../components/MotionPrimitives';
import {
  AttachmentTileStrip,
  ElevatedConfirmModal,
  QuickTimerBuilder,
  TickDial,
} from '../components/MotionWidgets';
import {
  Mic,
  MicOff,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  Square,
  StickyNote,
  Play,
  Pause,
  RotateCcw,
  Trash2,
  Calculator,
  Braces,
  ArrowUpRight,
  Cloud,
  X,
  ScanEye,
  ListChecks,
  ShieldCheck,
  Check,
  Workflow,
  MessageSquare,
  PhoneCall,
  Camera,
  Smartphone,
  Hand,
} from 'lucide-react';

interface AgentTabProps {
  messages: AgentMessage[];
  notes: NoteItem[];
  checklists: ChecklistItem[];
  timers: TimerItem[];
  records: StructuredRecord[];
  automations: AutomationWorkflow[];
  runningWorkflowId: string | null;
  attachedVision: VisionScanResult | null;
  engineMode: EngineMode;
  bridgeStatus: BridgeConnectionStatus;
  isOnline: boolean;
  settings: AppSettings;
  isProcessing: boolean;
  askingGeminiId: string | null;
  onSendPrompt: (text: string, source?: 'local-needle3' | 'voice-whistle') => void;
  onAskGemini: (messageId: string, originalPrompt: string) => void;
  onConfirmPhoneAction: (messageId: string) => void;
  onCancelPhoneAction: (messageId: string) => void;
  onToggleAutoApproveSafe: () => void;
  onToggleWorkflow: (id: string) => void;
  onRunWorkflow: (wf: AutomationWorkflow) => void;
  onCreateWorkflow: (wf: AutomationWorkflow) => void;
  onDeleteWorkflow: (id: string) => void;
  onDismissVision: () => void;
  onToggleChecklistItem: (checklistId: string, itemId: string) => void;
  onDeleteNote: (noteId: string) => void;
  onDeleteChecklist: (checklistId: string) => void;
  onDeleteRecord: (recordId: string) => void;
  onToggleTimer: (timerId: string) => void;
  onResetTimer: (timerId: string) => void;
  onDeleteTimer: (timerId: string) => void;
  onNavigateTab: (tab: AppTab, playbookId?: string, survivalChapterId?: string) => void;
}

const QUICK_ACTIONS = [
  { label: 'Take Screenshot', prompt: 'Take a screenshot' },
  { label: 'Launch App', prompt: 'Launch Maps' },
  { label: 'Add Note', prompt: 'Add note: ' },
  { label: 'Set Timer', prompt: 'Set timer for 5 minutes for ' },
  { label: 'Create Checklist', prompt: 'Create checklist: ' },
  { label: 'Extract Tasks', prompt: 'Extract task: ' },
];

const PIPELINE_STEPS = [
  'Speech-to-text',
  'Intent extraction',
  'Local knowledge match',
  'Formatting response',
];

export function AgentTab({
  messages,
  notes,
  checklists,
  timers,
  records,
  automations,
  runningWorkflowId,
  attachedVision,
  engineMode,
  bridgeStatus,
  isOnline,
  settings,
  isProcessing,
  askingGeminiId,
  onSendPrompt,
  onAskGemini,
  onConfirmPhoneAction,
  onCancelPhoneAction,
  onToggleAutoApproveSafe,
  onToggleWorkflow,
  onRunWorkflow,
  onCreateWorkflow,
  onDeleteWorkflow,
  onDismissVision,
  onToggleChecklistItem,
  onDeleteNote,
  onDeleteChecklist,
  onDeleteRecord,
  onToggleTimer,
  onResetTimer,
  onDeleteTimer,
  onNavigateTab,
}: AgentTabProps) {
  const [subTab, setSubTab] = useState<'assistant' | 'automations'>('assistant');
  const [input, setInput] = useState('');
  const [expandedTraces, setExpandedTraces] = useState<Record<string, boolean>>({});
  const [drawerTab, setDrawerTab] = useState<'timers' | 'notes' | 'checklists' | 'records'>('notes');
  const [mobileWorkspaceOpen, setMobileWorkspaceOpen] = useState(false);
  const [isAddNoteOpen, setIsAddNoteOpen] = useState(false);
  const [isTimerBuilderOpen, setIsTimerBuilderOpen] = useState(false);
  const [dismissedModalIds, setDismissedModalIds] = useState<Record<string, boolean>>({});
  const [visionTileProgress, setVisionTileProgress] = useState(100);
  const feedEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { isListening, isTranscribing, liveCaption, startListening, stopListening } =
    useVoiceCapture('agent', (transcript) => {
      if (transcript.trim()) {
        onSendPrompt(transcript.trim(), 'voice-whistle');
      }
    });

  useEffect(() => {
    if (subTab === 'assistant') {
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, subTab]);

  // Animate 56x56 attachment tile ring 0 -> 100% whenever a new Vision scan is attached
  useEffect(() => {
    if (!attachedVision) {
      setVisionTileProgress(0);
      return;
    }
    setVisionTileProgress(14);
    const steps = [38, 66, 89, 100];
    const timers = steps.map((val, idx) =>
      window.setTimeout(() => setVisionTileProgress(val), 130 * (idx + 1))
    );
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [attachedVision]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isProcessing) return;
    void nativeBridge.haptic('light');
    setInput('');
    onSendPrompt(trimmed, 'local-needle3');
  };

  const toggleTrace = (id: string) => {
    setExpandedTraces((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const applyQuickAction = (prefix: string) => {
    void nativeBridge.haptic('light');
    if (prefix === 'Take a screenshot' || prefix === 'Launch Maps') {
      onSendPrompt(prefix, 'local-needle3');
      return;
    }
    setInput(prefix);
    inputRef.current?.focus();
  };

  // Find newest pending Shizuku action to display in the radial-glow ElevatedConfirmModal
  const activePendingMessage = [...messages]
    .reverse()
    .find((m) => m.pendingAction?.status === 'pending' && !dismissedModalIds[m.id]);

  const getPendingActionIcon = (actionType?: string) => {
    switch (actionType) {
      case 'place_call':
        return <PhoneCall className="h-9 w-9" strokeWidth={1.85} aria-hidden="true" />;
      case 'send_message':
        return <MessageSquare className="h-9 w-9" strokeWidth={1.85} aria-hidden="true" />;
      case 'take_screenshot':
        return <Camera className="h-9 w-9" strokeWidth={1.85} aria-hidden="true" />;
      case 'launch_app':
        return <Smartphone className="h-9 w-9" strokeWidth={1.85} aria-hidden="true" />;
      case 'ui_action':
        return <Hand className="h-9 w-9" strokeWidth={1.85} aria-hidden="true" />;
      default:
        return <ShieldCheck className="h-9 w-9" strokeWidth={1.85} aria-hidden="true" />;
    }
  };

  const getPromptForAssistantMessage = (idx: number): string => {
    for (let i = idx - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'user') return messages[i].text;
    }
    return '';
  };

  const runningTimers = timers.filter((t) => t.status === 'running');

  // Derive honest on-device pipeline stage count from real worker/voice state
  const completedSteps = isListening
    ? 0
    : isTranscribing
    ? 1
    : isProcessing
    ? 3
    : messages.length > 1
    ? 4
    : 3;

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 px-4 sm:px-6 pt-4 pb-28 lg:grid-cols-[1fr_360px] lg:items-start">
      {/* Main Column: Assistant + Automations Sub-Tab */}
      <section aria-label="On-device assistant workspace" className="flex flex-col gap-3.5">
        {/* Top Mode Switcher + Safe Auto-Approve Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Agent modes"
            className="inline-grid grid-cols-2 gap-1 rounded-xl border border-[#27272A] bg-[#141417] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'assistant'}
              onClick={() => setSubTab('assistant')}
              className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                subTab === 'assistant'
                  ? 'bg-[#222227] text-zinc-50'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Assistant</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'automations'}
              onClick={() => setSubTab('automations')}
              className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
                subTab === 'automations'
                  ? 'bg-[#222227] text-zinc-50'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Automations ({automations.length})</span>
            </button>
          </div>

          <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs text-zinc-400 hover:text-zinc-200 transition-colors">
            <input
              type="checkbox"
              checked={settings.bridge.autoApproveSafeActions}
              onChange={onToggleAutoApproveSafe}
              className="h-4 w-4 rounded accent-zinc-200"
            />
            <span>Auto-approve safe screenshots</span>
          </label>
        </div>

        {subTab === 'automations' ? (
          <AutomationsPanel
            workflows={automations}
            runningWorkflowId={runningWorkflowId}
            onToggleWorkflow={onToggleWorkflow}
            onRunWorkflow={onRunWorkflow}
            onCreateWorkflow={onCreateWorkflow}
            onDeleteWorkflow={onDeleteWorkflow}
          />
        ) : (
          <>
            {/* Local Pipeline Progress Card */}
            <div className="rounded-2xl border border-[#27272A] bg-[#141417] px-4 py-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-100 tabular-nums">
                  <NumberFlow value={completedSteps} className="font-mono text-sm font-bold text-zinc-50" />
                  <span>of {PIPELINE_STEPS.length} steps done</span>
                </p>
                <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                  <span className="font-mono tabular-nums">
                    {engineMode === 'wasm-live' ? 'WASM Live' : 'Demo Engine'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('system')}
                    className="text-zinc-300 underline-offset-4 hover:text-zinc-50 hover:underline whitespace-nowrap"
                  >
                    {bridgeStatus === 'connected' ? 'Bridge Live' : 'Configure'}
                  </button>
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-4 gap-1.5">
                {PIPELINE_STEPS.map((stepLabel, idx) => {
                  const done = idx < completedSteps;
                  const active = idx === completedSteps && (isListening || isTranscribing || isProcessing);
                  return (
                    <div key={stepLabel} className="relative flex flex-col items-center text-center">
                      {idx < PIPELINE_STEPS.length - 1 && (
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute left-[calc(50%+12px)] right-[calc(-50%+12px)] top-[11px] h-[1px] ${
                            idx < completedSteps - 1 ? 'bg-zinc-500' : 'bg-[#27272A]'
                          }`}
                        />
                      )}
                      <span
                        className={`relative z-10 flex h-[22px] w-[22px] items-center justify-center rounded-full border transition-colors ${
                          done
                            ? 'border-zinc-200 bg-zinc-200 text-[#09090B]'
                            : active
                            ? 'border-sky-400 bg-[#141417] text-sky-400'
                            : 'border-[#3F3F46] bg-[#141417] text-zinc-600'
                        }`}
                      >
                        {done ? (
                          <Check className="h-3 w-3" strokeWidth={2.75} aria-hidden="true" />
                        ) : (
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        )}
                      </span>
                      <span
                        className={`mt-2 text-[10px] sm:text-[11px] leading-tight ${
                          done || active ? 'text-zinc-300' : 'text-zinc-500'
                        }`}
                      >
                        {stepLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile quick toggle for saved offline items */}
            <div className="flex items-center justify-between lg:hidden">
              <p className="text-xs text-zinc-400 tabular-nums">
                {notes.length} notes · {checklists.length} lists · {runningTimers.length} active timers
              </p>
              <button
                type="button"
                onClick={() => setMobileWorkspaceOpen((v) => !v)}
                aria-expanded={mobileWorkspaceOpen}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#27272A] bg-[#141417] px-3 text-xs font-medium text-zinc-200 hover:border-zinc-600"
              >
                <ListChecks className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
                <span>{mobileWorkspaceOpen ? 'Hide Saved' : 'Saved Items'}</span>
              </button>
            </div>

            {/* Active Countdown Timer Dials */}
            {timers.length > 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {timers.map((timer) => {
                  const total = Math.max(1, timer.durationSec);
                  const remaining = Math.max(0, timer.remainingSec);
                  const progress = timer.status === 'done' ? 1 : remaining / total;
                  const mins = Math.floor(remaining / 60);
                  const secs = remaining % 60;

                  return (
                    <div
                      key={timer.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                        timer.status === 'done'
                          ? 'border-emerald-500/40 bg-[#121916]'
                          : 'border-[#27272A] bg-[#141417]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <TickDial
                          size={96}
                          ticks={40}
                          progress={progress}
                          pulsing={timer.status === 'running' && remaining <= 10 && remaining > 0}
                          centerMain={
                            <span className="inline-flex items-center font-mono text-sm font-bold text-zinc-50 tabular-nums">
                              <NumberFlow value={mins} format={{ minimumIntegerDigits: 2 }} />
                              <span>:</span>
                              <NumberFlow value={secs} format={{ minimumIntegerDigits: 2 }} />
                            </span>
                          }
                          centerSub={timer.status === 'done' ? 'DONE' : timer.status}
                        />
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-semibold text-zinc-100">
                            {timer.label}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
                            {Math.round(total / 60)}m total · Offline chime
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleTimer(timer.id)}
                          aria-label={timer.status === 'running' ? `Pause ${timer.label}` : `Start ${timer.label}`}
                          className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#27272A] bg-[#09090B] text-zinc-200 hover:border-zinc-500"
                        >
                          {timer.status === 'running' ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onResetTimer(timer.id)}
                          aria-label={`Reset ${timer.label}`}
                          className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#27272A] bg-[#09090B] text-zinc-400 hover:text-zinc-100"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTimer(timer.id)}
                          aria-label={`Delete ${timer.label}`}
                          className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-zinc-500 hover:bg-[#1C1C21] hover:text-zinc-200"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Conversational Feed (Clean #09090B canvas + #222227 user / #141417 assistant bubbles) */}
            <div
              className="flex flex-col gap-3.5 rounded-2xl border border-[#27272A] bg-[#09090B] p-4 min-h-[340px]"
              data-testid="agent-feed"
            >
              {messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                const traceOpen = Boolean(expandedTraces[msg.id]);
                const originalPrompt = getPromptForAssistantMessage(idx);

                return (
                  <article
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        isUser
                          ? 'bg-[#222227] text-zinc-50 rounded-br-sm border border-[#2E2E34]'
                          : 'border border-[#27272A] bg-[#141417] text-zinc-200 rounded-bl-sm'
                      }`}
                    >
                      <p className="whitespace-pre-line">{msg.text}</p>

                      {/* Elevated Shizuku Phone-Control Confirm / Cancel Card */}
                      {!isUser && msg.pendingAction && (
                        <div className="mt-3 rounded-xl border border-[#27272A] bg-[#09090B] p-3.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                              <span>{msg.pendingAction.title}</span>
                            </span>
                            <span className="font-mono text-[10px] text-zinc-500">
                              Shizuku Bridge
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-zinc-400">
                            {msg.pendingAction.description}
                          </p>

                          {msg.pendingAction.status === 'pending' ? (
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setDismissedModalIds((prev) => ({ ...prev, [msg.id]: false }));
                                }}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-zinc-100 px-3.5 text-xs font-semibold text-[#09090B] hover:bg-white"
                              >
                                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Review &amp; Confirm</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onCancelPhoneAction(msg.id)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#27272A] bg-[#141417] px-3.5 text-xs font-medium text-zinc-300 hover:border-zinc-500 hover:text-white"
                              >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Cancel</span>
                              </button>
                            </div>
                          ) : (
                            <p
                              className={`mt-2.5 font-mono text-[11px] ${
                                msg.pendingAction.status === 'executed'
                                  ? 'text-emerald-400'
                                  : 'text-zinc-500'
                              }`}
                            >
                              {msg.pendingAction.status === 'executed'
                                ? `Executed · ${msg.pendingAction.executionSummary ?? 'Done'}`
                                : 'Cancelled by user — action not sent to bridge.'}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Standard Local Action Cards */}
                      {!isUser && msg.actionCard?.type === 'note' && (
                        <div className="mt-3 rounded-xl border border-[#27272A] bg-[#09090B] p-3">
                          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                            <StickyNote className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
                            <span>Saved Offline Note</span>
                          </div>
                          <p className="mt-1 font-display text-sm font-semibold text-zinc-100">
                            {msg.actionCard.title}
                          </p>
                          <p className="mt-0.5 text-xs text-zinc-400">{msg.actionCard.body}</p>
                        </div>
                      )}

                      {!isUser && msg.actionCard?.type === 'checklist' && (() => {
                        const clId = msg.actionCard.checklistId;
                        const found = checklists.find((c) => c.id === clId);
                        const items = found?.items ?? msg.actionCard.items;
                        return (
                          <div className="mt-3 rounded-xl border border-[#27272A] bg-[#09090B] p-3">
                            <p className="font-display text-xs font-semibold text-zinc-100">
                              {msg.actionCard.title}
                            </p>
                            <ul className="mt-2 space-y-1">
                              {items.map((entry) => (
                                <li key={entry.id}>
                                  <button
                                    type="button"
                                    onClick={() => onToggleChecklistItem(clId, entry.id)}
                                    className="flex min-h-[38px] w-full items-center gap-2 rounded-lg px-1.5 text-left text-xs text-zinc-200 hover:bg-[#141417]"
                                  >
                                    {entry.done ? (
                                      <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                                    ) : (
                                      <Square className="h-4 w-4 text-zinc-500 shrink-0" aria-hidden="true" />
                                    )}
                                    <span className={entry.done ? 'line-through text-zinc-500' : ''}>
                                      {entry.text}
                                    </span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })()}

                      {!isUser && msg.actionCard?.type === 'math' && (
                        <div className="mt-3 rounded-xl border border-[#27272A] bg-[#09090B] p-3">
                          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                            <Calculator className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
                            <span>{msg.actionCard.expression}</span>
                          </div>
                          <p className="mt-1 font-mono text-xl font-bold text-zinc-50 tabular-nums">
                            {msg.actionCard.result}
                          </p>
                          <p className="mt-0.5 text-[11px] text-zinc-500">{msg.actionCard.detail}</p>
                        </div>
                      )}

                      {!isUser && msg.actionCard?.type === 'structured' && (
                        <div className="mt-3 rounded-xl border border-[#27272A] bg-[#09090B] p-3">
                          <div className="flex items-center justify-between text-xs text-zinc-300">
                            <span className="inline-flex items-center gap-1.5 font-medium">
                              <Braces className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                              <span>
                                Structured {msg.actionCard.record.kind === 'expense' ? 'Expense' : 'Task'} JSON
                              </span>
                            </span>
                            <span className="text-[11px] text-zinc-500">Saved locally</span>
                          </div>
                          <pre className="mt-2 overflow-x-auto rounded-lg border border-[#27272A] bg-[#141417] p-2.5 font-mono text-[11px] text-zinc-300">
                            {JSON.stringify(msg.actionCard.record.payload, null, 2)}
                          </pre>
                        </div>
                      )}

                      {!isUser && msg.actionCard?.type === 'cross_tab' && (
                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigateTab(
                                msg.actionCard!.type === 'cross_tab' ? msg.actionCard!.targetTab : 'agent',
                                msg.actionCard!.type === 'cross_tab' ? msg.actionCard!.playbookId : undefined,
                                msg.actionCard!.type === 'cross_tab' ? msg.actionCard!.survivalChapterId : undefined
                              )
                            }
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#27272A] bg-[#09090B] px-3.5 text-xs font-semibold text-zinc-100 hover:border-zinc-500"
                          >
                            <span>{msg.actionCard.summary}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Subtle Expandable Needle 3 Tool Call & Confidence Row */}
                    {!isUser && msg.trace && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          aria-expanded={traceOpen}
                          onClick={() => toggleTrace(msg.id)}
                          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#141417] px-2.5 py-1 font-mono text-[11px] text-zinc-400 transition-colors hover:border-zinc-600 hover:text-zinc-200 tabular-nums"
                        >
                          <span>Needle 3 · {msg.trace.toolName}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              msg.trace.confidence >= settings.confidenceThreshold
                                ? 'text-emerald-400'
                                : 'text-amber-400'
                            }
                          >
                            {Math.round(msg.trace.confidence * 100)}%
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{msg.trace.latencyMs}ms</span>
                          {traceOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>

                        {msg.trace.needsCloudFallback &&
                          settings.hybridCloudEnabled &&
                          isOnline &&
                          msg.source !== 'cloud-gemini' && (
                            <button
                              type="button"
                              disabled={askingGeminiId === msg.id}
                              onClick={() => onAskGemini(msg.id, originalPrompt)}
                              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#1C1C21] px-3 py-1 text-xs font-semibold text-zinc-100 transition-colors hover:border-zinc-500 disabled:opacity-50"
                            >
                              <Cloud className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                              <span>
                                {askingGeminiId === msg.id ? 'Asking Gemini…' : 'Ask Gemini'}
                              </span>
                            </button>
                          )}

                        {msg.trace.needsCloudFallback && !settings.hybridCloudEnabled && (
                          <button
                            type="button"
                            onClick={() => onNavigateTab('system')}
                            className="text-[11px] text-zinc-500 underline-offset-4 hover:text-zinc-200 hover:underline"
                          >
                            Enable Hybrid Cloud in System
                          </button>
                        )}
                      </div>
                    )}

                    {!isUser && msg.source === 'cloud-gemini' && (
                      <p className="mt-1 text-[11px] text-zinc-500">
                        Hybrid Cloud · Answered via Gemini server proxy
                      </p>
                    )}

                    {!isUser && msg.trace && traceOpen && (
                      <div className="mt-1.5 w-full max-w-[90%] sm:max-w-[82%] rounded-xl border border-[#27272A] bg-[#141417] p-3">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400 font-mono tabular-nums">
                          <span>tool: {msg.trace.toolName}</span>
                          <span>·</span>
                          <span>engine: {msg.trace.engine}</span>
                          <span>·</span>
                          <span>threshold: {Math.round(settings.confidenceThreshold * 100)}%</span>
                        </div>
                        <pre className="mt-2 overflow-x-auto font-mono text-[11px] text-zinc-300">
                          {JSON.stringify(msg.trace.arguments, null, 2)}
                        </pre>
                      </div>
                    )}
                  </article>
                );
              })}

              {(isProcessing || askingGeminiId !== null) && (
                <div className="flex items-center gap-2 py-1 text-xs font-mono">
                  <TextShimmer>Thinking...</TextShimmer>
                </div>
              )}

              <div ref={feedEndRef} />
            </div>

            {/* Composer Deck (56x56 Attachment Tile Strip + Quick Actions + Pill Input) */}
            <div className="rounded-2xl border border-[#27272A] bg-[#141417] p-3.5">
              {/* Animated 56x56 Attachment Tile Strip above Prompt Bar */}
              {attachedVision && (
                <div className="mb-3 border-b border-[#27272A] pb-3">
                  <div className="flex items-center gap-3">
                    <AttachmentTileStrip
                      items={[
                        {
                          id: attachedVision.id,
                          src: attachedVision.imageUrl,
                          alt: 'Attached Mirage vision scan',
                          progress: visionTileProgress,
                        },
                      ]}
                      onDismiss={() => onDismissVision()}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-100">
                        <ScanEye className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
                        <span>Mirage Vision Attached</span>
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-400 line-clamp-2">
                        {attachedVision.sceneSummary}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {['Create checklist from scan', 'Log receipt expense', 'Read all OCR text'].map(
                      (suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => onSendPrompt(suggestion, 'local-needle3')}
                          className="min-h-[34px] rounded-full border border-[#27272A] bg-[#09090B] px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-50 whitespace-nowrap"
                        >
                          {suggestion}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Morphing Add Note Inline Card */}
              <MorphingAddNoteCard
                isOpen={isAddNoteOpen}
                onOpenChange={setIsAddNoteOpen}
                onSubmitNote={(noteText) =>
                  onSendPrompt(`Add note: ${noteText}`, 'local-needle3')
                }
              />

              {/* Quick Countdown Timer Builder (Rolling NumberFlow + Presets + Shake Validation) */}
              {isTimerBuilderOpen && (
                <div className="mb-3">
                  <QuickTimerBuilder
                    onStartTimer={(minutes, timerLabel) =>
                      onSendPrompt(
                        `Set timer for ${minutes} minutes for ${timerLabel}`,
                        'local-needle3'
                      )
                    }
                    onClose={() => setIsTimerBuilderOpen(false)}
                  />
                </div>
              )}

              {/* Quick Actions */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2.5">
                {QUICK_ACTIONS.map((chip) => {
                  if (chip.label === 'Add Note') {
                    if (isAddNoteOpen) return null;
                    return (
                      <motion.button
                        key={chip.label}
                        layoutId="morph-add-note-card"
                        transition={MORPH_SPRING}
                        type="button"
                        onClick={() => {
                          void nativeBridge.haptic('light');
                          setIsTimerBuilderOpen(false);
                          setIsAddNoteOpen(true);
                        }}
                        className="min-h-[34px] rounded-full border border-[#27272A] bg-[#09090B] px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:text-zinc-50 whitespace-nowrap shrink-0"
                      >
                        {chip.label}
                      </motion.button>
                    );
                  }
                  if (chip.label === 'Set Timer') {
                    return (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => {
                          void nativeBridge.haptic('light');
                          setIsAddNoteOpen(false);
                          setIsTimerBuilderOpen((v) => !v);
                        }}
                        className={`min-h-[34px] rounded-full border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isTimerBuilderOpen
                            ? 'border-zinc-300 bg-[#222227] text-white'
                            : 'border-[#27272A] bg-[#09090B] text-zinc-300 hover:border-zinc-500 hover:text-zinc-50'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  }
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => applyQuickAction(chip.prompt)}
                      className="min-h-[34px] rounded-full border border-[#27272A] bg-[#09090B] px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-50 whitespace-nowrap shrink-0"
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              {(isListening || isTranscribing) && (
                <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <TextShimmer>
                      {isTranscribing ? 'Thinking...' : 'Whistle listening...'}
                    </TextShimmer>
                    {isListening && liveCaption && !liveCaption.toLowerCase().includes('listening') && (
                      <span className="truncate text-zinc-400">· {liveCaption}</span>
                    )}
                  </div>
                  {isListening && (
                    <button
                      type="button"
                      onClick={stopListening}
                      className="font-semibold text-zinc-100 underline underline-offset-4 shrink-0"
                    >
                      Stop
                    </button>
                  )}
                </div>
              )}

              {/* Sleek Pill Input Bar matching reference Screen 01 */}
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 rounded-full border border-[#27272A] bg-[#09090B] p-1.5 pl-4 focus-within:border-zinc-500 transition-colors"
              >
                <label htmlFor="agent-prompt-input" className="sr-only">
                  Ask offline assistant
                </label>
                <input
                  ref={inputRef}
                  id="agent-prompt-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Agent or type prompt…"
                  className="min-h-[42px] flex-1 bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => (isListening ? stopListening() : startListening())}
                  aria-label={isListening ? 'Stop voice capture' : 'Start Whistle voice input'}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors shrink-0 ${
                    isListening
                      ? 'border-sky-400 bg-sky-400/15 text-sky-300'
                      : 'border-[#27272A] bg-[#141417] text-zinc-300 hover:border-zinc-500 hover:text-zinc-50'
                  }`}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
                <button
                  type="submit"
                  disabled={!input.trim() || isProcessing}
                  aria-label="Send message"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 text-[#09090B] transition-colors hover:bg-white disabled:opacity-30 shrink-0"
                >
                  <ArrowUp className="h-4 w-4" strokeWidth={2.4} />
                </button>
              </form>
            </div>
          </>
        )}
      </section>

      {/* Saved Offline Workspace Panel */}
      <aside
        aria-label="Offline saved items"
        className={`${
          mobileWorkspaceOpen ? 'block' : 'hidden'
        } lg:block rounded-2xl border border-[#27272A] bg-[#141417] p-4`}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-zinc-100">Offline Vault</h2>
          <span className="font-mono text-[11px] text-zinc-500 tabular-nums">IndexedDB</span>
        </div>

        <div
          role="tablist"
          aria-label="Vault sections"
          className="mt-3 grid grid-cols-4 gap-1 rounded-xl border border-[#27272A] bg-[#09090B] p-1"
        >
          {(
            [
              { id: 'notes', label: 'Notes', count: notes.length },
              { id: 'checklists', label: 'Lists', count: checklists.length },
              { id: 'records', label: 'JSON', count: records.length },
              { id: 'timers', label: 'Timers', count: timers.length },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={drawerTab === t.id}
              onClick={() => setDrawerTab(t.id)}
              className={`min-h-[36px] rounded-lg px-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                drawerTab === t.id
                  ? 'bg-[#222227] text-zinc-50'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {t.label} <span className="font-mono text-[10px] text-zinc-400">{t.count}</span>
            </button>
          ))}
        </div>

        <div className="mt-3 space-y-2.5 max-h-[540px] overflow-y-auto pr-0.5">
          {drawerTab === 'notes' &&
            (notes.length === 0 ? (
              <p className="py-8 text-center text-xs text-zinc-500">
                No notes yet. Type "Add note: …" to save one offline.
              </p>
            ) : (
              notes.map((n) => (
                <div
                  key={n.id}
                  className="rounded-xl border border-[#27272A] bg-[#09090B] p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xs font-semibold text-zinc-100">
                      {n.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(n.id)}
                      aria-label={`Delete note ${n.title}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 hover:bg-[#1C1C21] hover:text-zinc-200 shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-zinc-400">
                    {n.body}
                  </p>
                  <p className="mt-2 font-mono text-[10px] text-zinc-500 tabular-nums">
                    {new Date(n.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    {n.tags.length > 0 ? ` · ${n.tags.join(' / ')}` : ''}
                  </p>
                </div>
              ))
            ))}

          {drawerTab === 'checklists' &&
            (checklists.length === 0 ? (
              <p className="py-8 text-center text-xs text-zinc-500">
                No checklists yet. Ask Needle 3 to create a shopping or packing list.
              </p>
            ) : (
              checklists.map((cl) => {
                const doneCount = cl.items.filter((i) => i.done).length;
                return (
                  <div
                    key={cl.id}
                    className="rounded-xl border border-[#27272A] bg-[#09090B] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-xs font-semibold text-zinc-100">
                          {cl.title}
                        </h3>
                        <p className="font-mono text-[10px] text-zinc-500 tabular-nums">
                          {doneCount}/{cl.items.length} done
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteChecklist(cl.id)}
                        aria-label={`Delete checklist ${cl.title}`}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 hover:bg-[#1C1C21] hover:text-zinc-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <ul className="mt-2 space-y-1">
                      {cl.items.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => onToggleChecklistItem(cl.id, item.id)}
                            className="flex min-h-[34px] w-full items-center gap-2 rounded-lg px-1 text-left text-xs text-zinc-300 hover:bg-[#141417]"
                          >
                            {item.done ? (
                              <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0" />
                            ) : (
                              <Square className="h-4 w-4 text-zinc-500 shrink-0" />
                            )}
                            <span className={item.done ? 'line-through text-zinc-500' : ''}>
                              {item.text}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })
            ))}

          {drawerTab === 'records' &&
            (records.length === 0 ? (
              <p className="py-8 text-center text-xs text-zinc-500">
                No extracted records yet. Try "Spent $14.50 on lunch" or "Extract task: renew passport tomorrow".
              </p>
            ) : (
              records.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl border border-[#27272A] bg-[#09090B] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-100">
                      {rec.title} · <span className="text-zinc-400">{rec.kind}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(rec.id)}
                      aria-label={`Delete record ${rec.title}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 hover:bg-[#1C1C21] hover:text-zinc-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <pre className="mt-2 overflow-x-auto rounded-lg border border-[#27272A] bg-[#141417] p-2 font-mono text-[10px] text-zinc-300">
                    {JSON.stringify(rec.payload, null, 2)}
                  </pre>
                </div>
              ))
            ))}

          {drawerTab === 'timers' && (
            <div className="space-y-3">
              <QuickTimerBuilder
                onStartTimer={(minutes, timerLabel) =>
                  onSendPrompt(
                    `Set timer for ${minutes} minutes for ${timerLabel}`,
                    'local-needle3'
                  )
                }
              />
              {timers.length === 0 ? (
                <p className="py-4 text-center text-xs text-zinc-500">
                  No active countdowns yet. Pick a preset above to start one offline.
                </p>
              ) : (
                timers.map((t) => {
                  const total = Math.max(1, t.durationSec);
                  const remaining = Math.max(0, t.remainingSec);
                  const mins = Math.floor(remaining / 60);
                  const secs = remaining % 60;
                  return (
                    <div
                      key={t.id}
                      className="flex flex-col items-center gap-3 rounded-xl border border-[#27272A] bg-[#09090B] p-4"
                    >
                      <TickDial
                        size={148}
                        ticks={60}
                        progress={t.status === 'done' ? 1 : remaining / total}
                        pulsing={t.status === 'running' && remaining <= 10 && remaining > 0}
                        centerMain={
                          <span className="inline-flex items-center font-mono text-xl font-bold text-zinc-50 tabular-nums">
                            <NumberFlow value={mins} format={{ minimumIntegerDigits: 2 }} />
                            <span>:</span>
                            <NumberFlow value={secs} format={{ minimumIntegerDigits: 2 }} />
                          </span>
                        }
                        centerSub={t.label}
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleTimer(t.id)}
                          aria-label={t.status === 'running' ? `Pause ${t.label}` : `Resume ${t.label}`}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-zinc-100 px-4 text-xs font-semibold text-[#09090B] hover:bg-white"
                        >
                          {t.status === 'running' ? (
                            <>
                              <Pause className="h-3.5 w-3.5" />
                              <span>Pause</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" />
                              <span>Start</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onResetTimer(t.id)}
                          aria-label={`Reset ${t.label}`}
                          className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-[#27272A] bg-[#141417] text-zinc-300 hover:border-zinc-500"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTimer(t.id)}
                          aria-label={`Delete ${t.label}`}
                          className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-[#27272A] bg-[#141417] text-zinc-500 hover:text-zinc-200"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Shizuku Elevated Action Confirmation Modal (Radial Glow + Bobbing Icon + Pill Footer) */}
      <ElevatedConfirmModal
        open={Boolean(activePendingMessage?.pendingAction)}
        title={activePendingMessage?.pendingAction?.title ?? 'Confirm Elevated Action'}
        description={
          activePendingMessage?.pendingAction?.description ??
          'Review this elevated Shizuku phone-control action before execution.'
        }
        variant={
          activePendingMessage?.pendingAction?.actionType === 'place_call' ||
          activePendingMessage?.pendingAction?.actionType === 'send_message'
            ? 'crimson'
            : 'accent'
        }
        icon={getPendingActionIcon(activePendingMessage?.pendingAction?.actionType)}
        metaLabel="SHIZUKU ELEVATED ACTION"
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        onConfirm={() => {
          if (!activePendingMessage) return;
          onConfirmPhoneAction(activePendingMessage.id);
        }}
        onCancel={() => {
          if (!activePendingMessage) return;
          onCancelPhoneAction(activePendingMessage.id);
        }}
      />
    </div>
  );
}
