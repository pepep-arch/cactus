import { useState, useRef, useEffect } from 'react';
import type {
  AgentMessage,
  AppSettings,
  AppTab,
  ChecklistItem,
  EngineMode,
  NoteItem,
  StructuredRecord,
  TimerItem,
  VisionScanResult,
} from '../types';
import { formatDuration } from '../tools/registry';
import { useVoiceCapture } from '../hooks/useVoiceCapture';
import { nativeBridge } from '../services/nativeBridge';
import {
  Mic,
  MicOff,
  Send,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  Square,
  StickyNote,
  Timer,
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
} from 'lucide-react';

interface AgentTabProps {
  messages: AgentMessage[];
  notes: NoteItem[];
  checklists: ChecklistItem[];
  timers: TimerItem[];
  records: StructuredRecord[];
  attachedVision: VisionScanResult | null;
  engineMode: EngineMode;
  isOnline: boolean;
  settings: AppSettings;
  isProcessing: boolean;
  askingGeminiId: string | null;
  onSendPrompt: (text: string, source?: 'local-needle3' | 'voice-whistle') => void;
  onAskGemini: (messageId: string, originalPrompt: string) => void;
  onDismissVision: () => void;
  onToggleChecklistItem: (checklistId: string, itemId: string) => void;
  onDeleteNote: (noteId: string) => void;
  onDeleteChecklist: (checklistId: string) => void;
  onDeleteRecord: (recordId: string) => void;
  onToggleTimer: (timerId: string) => void;
  onResetTimer: (timerId: string) => void;
  onDeleteTimer: (timerId: string) => void;
  onNavigateTab: (tab: AppTab, playbookId?: string) => void;
}

const QUICK_ACTIONS = [
  { label: 'Add Note', prompt: 'Add note: ' },
  { label: 'Set Timer', prompt: 'Set timer for 5 minutes for ' },
  { label: 'Create Checklist', prompt: 'Create checklist: ' },
  { label: 'Extract Tasks', prompt: 'Extract task: ' },
];

export function AgentTab({
  messages,
  notes,
  checklists,
  timers,
  records,
  attachedVision,
  engineMode,
  isOnline,
  settings,
  isProcessing,
  askingGeminiId,
  onSendPrompt,
  onAskGemini,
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
  const [input, setInput] = useState('');
  const [expandedTraces, setExpandedTraces] = useState<Record<string, boolean>>({});
  const [drawerTab, setDrawerTab] = useState<'timers' | 'notes' | 'checklists' | 'records'>('notes');
  const [mobileWorkspaceOpen, setMobileWorkspaceOpen] = useState(false);
  const feedEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { isListening, isTranscribing, liveCaption, startListening, stopListening } =
    useVoiceCapture('agent', (transcript) => {
      if (transcript.trim()) {
        onSendPrompt(transcript.trim(), 'voice-whistle');
      }
    });

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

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
    setInput(prefix);
    inputRef.current?.focus();
  };

  // Find the original user prompt preceding an assistant message (for Ask Gemini fallback)
  const getPromptForAssistantMessage = (idx: number): string => {
    for (let i = idx - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'user') return messages[i].text;
    }
    return '';
  };

  const runningTimers = timers.filter((t) => t.status === 'running');

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 px-4 pt-4 pb-24 lg:grid-cols-[1fr_360px] lg:items-start">
      {/* Main Conversational + Action Card Feed */}
      <section aria-label="On-device assistant conversation" className="flex flex-col gap-3">
        {engineMode === 'simulated-demo' && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#27272E] bg-[#121216] px-3.5 py-2.5 text-xs text-zinc-300">
            <span>
              <strong className="font-semibold text-teal-400">Demo Engine</strong> — Drop{' '}
              <code className="font-mono text-zinc-200">.cact</code> files in{' '}
              <code className="font-mono text-zinc-200">public/models/</code> to run live
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('system')}
              className="text-xs font-medium text-teal-400 underline-offset-4 hover:underline whitespace-nowrap"
            >
              View models
            </button>
          </div>
        )}

        {/* Mobile quick toggle for saved offline items */}
        <div className="flex items-center justify-between lg:hidden">
          <p className="text-xs text-zinc-400">
            {notes.length} notes · {checklists.length} checklists · {runningTimers.length} active timers
          </p>
          <button
            type="button"
            onClick={() => setMobileWorkspaceOpen((v) => !v)}
            aria-expanded={mobileWorkspaceOpen}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#27272E] bg-[#121216] px-3 text-xs font-medium text-zinc-200"
          >
            <ListChecks className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
            <span>{mobileWorkspaceOpen ? 'Hide Saved' : 'Saved Items'}</span>
          </button>
        </div>

        {/* Active Timers Strip (Always visible when a timer is running or finished) */}
        {timers.length > 0 && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {timers.map((timer) => (
              <div
                key={timer.id}
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                  timer.status === 'done'
                    ? 'border-teal-500/60 bg-teal-950/30'
                    : 'border-[#25252C] bg-[#121216]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <Timer className="h-3.5 w-3.5 text-teal-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">{timer.label}</span>
                  </div>
                  <p className="mt-0.5 font-mono text-xl font-semibold text-zinc-100 tabular-nums">
                    {timer.status === 'done' ? '00:00 · Done' : formatDuration(timer.remainingSec)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleTimer(timer.id)}
                    aria-label={timer.status === 'running' ? `Pause ${timer.label}` : `Start ${timer.label}`}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#2A2A32] bg-[#18181D] text-zinc-200 hover:border-teal-500/50"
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
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#2A2A32] bg-[#18181D] text-zinc-400 hover:text-zinc-100"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTimer(timer.id)}
                    aria-label={`Delete ${timer.label}`}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-zinc-500 hover:bg-[#1E1E24] hover:text-zinc-200"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Attached Vision Context Banner */}
        {attachedVision && (
          <div className="rounded-xl border border-teal-500/40 bg-[#111919] p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <img
                  src={attachedVision.imageUrl}
                  alt="Attached Mirage vision scan"
                  referrerPolicy="no-referrer"
                  className="h-12 w-14 rounded-lg border border-[#27272E] object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-400">
                    <ScanEye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mirage Vision Record Attached</span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-300 line-clamp-2">
                    {attachedVision.sceneSummary}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onDismissVision}
                aria-label="Remove attached vision scan"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-zinc-400 hover:bg-[#1C2727] hover:text-zinc-100 shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {['Create checklist from scan', 'Log receipt expense', 'Read all OCR text'].map(
                (suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => onSendPrompt(suggestion, 'local-needle3')}
                    className="min-h-[36px] rounded-lg border border-teal-500/30 bg-[#0D1414] px-2.5 text-xs font-medium text-teal-300 transition-colors hover:border-teal-400 whitespace-nowrap"
                  >
                    {suggestion}
                  </button>
                )
              )}
            </div>
          </div>
        )}

        {/* Message List */}
        <div
          className="flex flex-col gap-3 rounded-2xl border border-[#222228] bg-[#0D0D10] p-4 min-h-[340px]"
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
                  className={`max-w-[92%] sm:max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-teal-500 text-zinc-950 font-medium'
                      : 'border border-[#25252C] bg-[#141418] text-zinc-100'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {/* Action Cards embedded cleanly inside assistant response */}
                  {!isUser && msg.actionCard?.type === 'note' && (
                    <div className="mt-3 rounded-xl border border-[#2A2A33] bg-[#0F0F13] p-3">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-teal-400">
                        <StickyNote className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Saved Offline Note</span>
                      </div>
                      <p className="mt-1 font-display text-sm font-semibold text-zinc-100">
                        {msg.actionCard.title}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-400">{msg.actionCard.body}</p>
                    </div>
                  )}

                  {!isUser && msg.actionCard?.type === 'checklist' && (() => {
                    const liveChecklist = checklists.find(
                      (c) => c.id === msg.actionCard?.type && false
                    );
                    const clId = msg.actionCard.checklistId;
                    const found = checklists.find((c) => c.id === clId);
                    const items = found?.items ?? msg.actionCard.items;
                    void liveChecklist;
                    return (
                      <div className="mt-3 rounded-xl border border-[#2A2A33] bg-[#0F0F13] p-3">
                        <p className="font-display text-xs font-semibold text-teal-400">
                          {msg.actionCard.title}
                        </p>
                        <ul className="mt-2 space-y-1">
                          {items.map((entry) => (
                            <li key={entry.id}>
                              <button
                                type="button"
                                onClick={() => onToggleChecklistItem(clId, entry.id)}
                                className="flex min-h-[38px] w-full items-center gap-2 rounded-lg px-1.5 text-left text-xs text-zinc-200 hover:bg-[#191920]"
                              >
                                {entry.done ? (
                                  <CheckSquare className="h-4 w-4 text-teal-400 shrink-0" aria-hidden="true" />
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
                    <div className="mt-3 rounded-xl border border-[#2A2A33] bg-[#0F0F13] p-3">
                      <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <Calculator className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
                        <span>{msg.actionCard.expression}</span>
                      </div>
                      <p className="mt-1 font-mono text-xl font-bold text-teal-400 tabular-nums">
                        {msg.actionCard.result}
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-500">{msg.actionCard.detail}</p>
                    </div>
                  )}

                  {!isUser && msg.actionCard?.type === 'structured' && (
                    <div className="mt-3 rounded-xl border border-[#2A2A33] bg-[#0F0F13] p-3">
                      <div className="flex items-center justify-between text-xs text-teal-400">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Braces className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            Structured {msg.actionCard.record.kind === 'expense' ? 'Expense' : 'Task'} JSON
                          </span>
                        </span>
                        <span className="text-[11px] text-zinc-500">Saved locally</span>
                      </div>
                      <pre className="mt-2 overflow-x-auto rounded-lg bg-[#09090B] p-2.5 font-mono text-[11px] text-zinc-300">
                        {JSON.stringify(msg.actionCard.record.payload, null, 2)}
                      </pre>
                    </div>
                  )}

                  {!isUser && msg.actionCard?.type === 'cross_tab' && (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab(msg.actionCard!.type === 'cross_tab' ? msg.actionCard!.targetTab : 'agent',
                            msg.actionCard!.type === 'cross_tab' ? msg.actionCard!.playbookId : undefined)
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-950/30 px-3 text-xs font-semibold text-teal-300 hover:bg-teal-950/60"
                      >
                        <span>{msg.actionCard.summary}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Subtle Expandable Needle 3 Tool Call & Confidence Chip */}
                {!isUser && msg.trace && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-expanded={traceOpen}
                      onClick={() => toggleTrace(msg.id)}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#23232A] bg-[#111115] px-2.5 py-1 font-mono text-[11px] text-zinc-400 transition-colors hover:border-[#343440] hover:text-zinc-200 tabular-nums"
                    >
                      <span>Needle 3 · {msg.trace.toolName}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          msg.trace.confidence >= settings.confidenceThreshold
                            ? 'text-teal-400'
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

                    {/* Low-confidence 1-tap Ask Gemini button when Hybrid Cloud enabled + online */}
                    {msg.trace.needsCloudFallback &&
                      settings.hybridCloudEnabled &&
                      isOnline &&
                      msg.source !== 'cloud-gemini' && (
                        <button
                          type="button"
                          disabled={askingGeminiId === msg.id}
                          onClick={() => onAskGemini(msg.id, originalPrompt)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-teal-500/50 bg-teal-950/40 px-3 py-1 text-xs font-semibold text-teal-300 transition-colors hover:bg-teal-900/50 disabled:opacity-50"
                        >
                          <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {askingGeminiId === msg.id ? 'Asking Gemini…' : 'Ask Gemini'}
                          </span>
                        </button>
                      )}

                    {msg.trace.needsCloudFallback && !settings.hybridCloudEnabled && (
                      <button
                        type="button"
                        onClick={() => onNavigateTab('system')}
                        className="text-[11px] text-zinc-400 underline-offset-4 hover:text-teal-400 hover:underline"
                      >
                        Enable Hybrid Cloud in System
                      </button>
                    )}
                  </div>
                )}

                {!isUser && msg.source === 'cloud-gemini' && (
                  <p className="mt-1 text-[11px] text-zinc-400">
                    Hybrid Cloud · Answered via Gemini server proxy
                  </p>
                )}

                {!isUser && msg.trace && traceOpen && (
                  <div className="mt-1.5 w-full max-w-[92%] sm:max-w-[85%] rounded-xl border border-[#23232A] bg-[#09090B] p-3">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400 font-mono">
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

          {isProcessing && (
            <div className="text-xs font-mono text-teal-400">
              Needle 3 executing local tool call…
            </div>
          )}

          <div ref={feedEndRef} />
        </div>

        {/* Quick Action Chips + Input Composer */}
        <div className="rounded-2xl border border-[#232329] bg-[#111115] p-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2.5">
            {QUICK_ACTIONS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => applyQuickAction(chip.prompt)}
                className="min-h-[36px] rounded-lg border border-[#292932] bg-[#17171D] px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-teal-500/50 hover:text-teal-300 whitespace-nowrap shrink-0"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {(isListening || isTranscribing) && (
            <div className="mb-2 flex items-center justify-between rounded-xl border border-teal-500/40 bg-teal-950/30 px-3 py-2 text-xs text-teal-200">
              <span>{isTranscribing ? 'Whistle transcribing offline…' : liveCaption}</span>
              {isListening && (
                <button
                  type="button"
                  onClick={stopListening}
                  className="font-semibold text-teal-300 underline"
                >
                  Stop
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <label htmlFor="agent-prompt-input" className="sr-only">
              Ask offline assistant
            </label>
            <input
              ref={inputRef}
              id="agent-prompt-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Needle 3… e.g. 'Set timer 3 min' or '12 km to miles'"
              className="min-h-[48px] flex-1 rounded-xl border border-[#292932] bg-[#09090B] px-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-teal-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => (isListening ? stopListening() : startListening())}
              aria-label={isListening ? 'Stop voice capture' : 'Start Whistle voice input'}
              className={`flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border transition-colors shrink-0 ${
                isListening
                  ? 'border-teal-400 bg-teal-500 text-zinc-950'
                  : 'border-[#292932] bg-[#18181E] text-zinc-200 hover:border-teal-500/50'
              }`}
            >
              {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>
            <button
              type="submit"
              disabled={!input.trim() || isProcessing}
              aria-label="Send message"
              className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl bg-teal-500 text-zinc-950 transition-colors hover:bg-teal-400 disabled:opacity-40 shrink-0"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
        </div>
      </section>

      {/* Saved Offline Workspace Panel (Notes, Checklists, Timers, Extracted JSON) */}
      <aside
        aria-label="Offline saved items"
        className={`${
          mobileWorkspaceOpen ? 'block' : 'hidden'
        } lg:block rounded-2xl border border-[#222228] bg-[#111115] p-4`}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-zinc-100">Offline Vault</h2>
          <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
            IndexedDB
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Vault sections"
          className="mt-3 grid grid-cols-4 gap-1 rounded-xl bg-[#09090B] p-1"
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
              className={`min-h-[38px] rounded-lg px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                drawerTab === t.id
                  ? 'bg-[#1C1C22] text-teal-400'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {t.label} <span className="font-mono text-[10px] opacity-80">{t.count}</span>
            </button>
          ))}
        </div>

        <div className="mt-3 space-y-2.5 max-h-[520px] overflow-y-auto pr-0.5">
          {drawerTab === 'notes' &&
            (notes.length === 0 ? (
              <p className="py-6 text-center text-xs text-zinc-500">
                No notes yet. Type "Add note: …" to save one offline.
              </p>
            ) : (
              notes.map((n) => (
                <div
                  key={n.id}
                  className="rounded-xl border border-[#23232A] bg-[#0B0B0E] p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xs font-semibold text-zinc-100">
                      {n.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(n.id)}
                      aria-label={`Delete note ${n.title}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 hover:bg-[#1A1A20] hover:text-zinc-200 shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">{n.body}</p>
                  <p className="mt-2 font-mono text-[10px] text-zinc-500">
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
              <p className="py-6 text-center text-xs text-zinc-500">
                No checklists yet. Ask Needle 3 to create a shopping or packing list.
              </p>
            ) : (
              checklists.map((cl) => {
                const doneCount = cl.items.filter((i) => i.done).length;
                return (
                  <div
                    key={cl.id}
                    className="rounded-xl border border-[#23232A] bg-[#0B0B0E] p-3"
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
                        className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 hover:bg-[#1A1A20] hover:text-zinc-200"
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
                            className="flex min-h-[34px] w-full items-center gap-2 rounded-lg px-1 text-left text-xs text-zinc-300 hover:bg-[#17171D]"
                          >
                            {item.done ? (
                              <CheckSquare className="h-4 w-4 text-teal-400 shrink-0" />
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
              <p className="py-6 text-center text-xs text-zinc-500">
                No extracted records yet. Try "Spent $14.50 on lunch" or "Extract task: renew passport tomorrow".
              </p>
            ) : (
              records.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl border border-[#23232A] bg-[#0B0B0E] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-teal-400">
                      {rec.title} · {rec.kind}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(rec.id)}
                      aria-label={`Delete record ${rec.title}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 hover:bg-[#1A1A20] hover:text-zinc-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <pre className="mt-2 overflow-x-auto rounded-lg bg-[#141418] p-2 font-mono text-[10px] text-zinc-300">
                    {JSON.stringify(rec.payload, null, 2)}
                  </pre>
                </div>
              ))
            ))}

          {drawerTab === 'timers' &&
            (timers.length === 0 ? (
              <p className="py-6 text-center text-xs text-zinc-500">
                No active timers. Try "Set timer for 2 minutes".
              </p>
            ) : (
              timers.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-xl border border-[#23232A] bg-[#0B0B0E] p-3"
                >
                  <div>
                    <p className="text-xs font-medium text-zinc-200">{t.label}</p>
                    <p className="font-mono text-base font-bold text-teal-400 tabular-nums">
                      {formatDuration(t.remainingSec)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleTimer(t.id)}
                    aria-label={t.status === 'running' ? `Pause ${t.label}` : `Resume ${t.label}`}
                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#292932] bg-[#16161C] text-zinc-200"
                  >
                    {t.status === 'running' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                </div>
              ))
            ))}
        </div>
      </aside>
    </div>
  );
}
