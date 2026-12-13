import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUp,
  Brain,
  Check,
  CheckSquare,
  Clock,
  FolderOpen,
  Mic,
  MicOff,
  Play,
  Pause,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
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
  UserProfile,
  VisionScanResult,
} from '../types';
import { useVoiceCapture } from '../hooks/useVoiceCapture';
import { AutomationsPanel } from '../components/AutomationsPanel';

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
  userProfile: UserProfile;
  memoriesCount: number;
  isProcessing: boolean;
  askingGeminiId: string | null;
  onOpenMemories: () => void;
  onSendPrompt: (text: string, source?: 'local-needle3' | 'voice-whistle') => void;
  onAskGemini: (messageId: string, prompt: string) => void;
  onConfirmPhoneAction: (messageId: string) => void;
  onCancelPhoneAction: (messageId: string) => void;
  onToggleWorkflow: (id: string) => void;
  onRunWorkflow: (workflow: AutomationWorkflow) => void;
  onCreateWorkflow: (workflow: AutomationWorkflow) => void;
  onDeleteWorkflow: (id: string) => void;
  onDismissVision: () => void;
  onToggleChecklistItem: (checklistId: string, itemId: string) => void;
  onDeleteNote: (id: string) => void;
  onDeleteChecklist: (id: string) => void;
  onDeleteRecord: (id: string) => void;
  onToggleTimer: (id: string) => void;
  onResetTimer: (id: string) => void;
  onDeleteTimer: (id: string) => void;
  onNavigateTab: (tab: AppTab, playbookId?: string, survivalChapterId?: string) => void;
}

const QUICK_ACTION_PROMPTS: Record<string, string> = {
  'Add Note': 'Add note: ',
  'Set Timer': 'Set a timer for 5 minutes',
  Screenshot: 'Take a screenshot',
  'News': 'Latest India and tech news',
  'Toggle DND': 'Turn on Do Not Disturb',
  Battery: 'Check battery status',
  Remember: 'Remember that ',
  'Wi-Fi Off': 'Turn off Wi-Fi',
  'Torch On': 'Turn on flashlight',
};

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const AgentTab: React.FC<AgentTabProps> = ({
  messages,
  notes,
  checklists,
  timers,
  records,
  automations,
  runningWorkflowId,
  attachedVision,
  bridgeStatus,
  isOnline,
  settings,
  userProfile,
  memoriesCount,
  isProcessing,
  askingGeminiId,
  onOpenMemories,
  onSendPrompt,
  onAskGemini,
  onConfirmPhoneAction,
  onCancelPhoneAction,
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
}) => {
  const [subTab, setSubTab] = useState<'assistant' | 'automations'>('assistant');
  const [vaultOpen, setVaultOpen] = useState(false);
  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    isListening,
    isTranscribing,
    liveCaption,
    voiceError,
    startListening,
    stopListening,
  } = useVoiceCapture('agent', (text: string) => {
    if (text.trim()) {
      onSendPrompt(text.trim(), 'voice-whistle');
    }
  });
  const isRecording = isListening;
  const liveTranscript = liveCaption;
  const toggleRecording = () => {
    if (isListening) stopListening();
    else void startListening();
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = input.trim();
    if (!cleaned || isProcessing) return;
    setInput('');
    onSendPrompt(cleaned, 'local-needle3');
  };

  const handleQuickChip = (label: string) => {
    const mapped = QUICK_ACTION_PROMPTS[label] ?? label;
    if (mapped.endsWith(' ')) {
      setInput(mapped);
      inputRef.current?.focus();
    } else {
      onSendPrompt(mapped, 'local-needle3');
    }
  };

  const runningTimers = timers.filter((t) => t.status === 'running');
  const vaultCount = notes.length + checklists.length + timers.length + records.length;

  return (
    <div className="max-w-2xl mx-auto px-4 pt-3 pb-28 min-h-[calc(100dvh-56px)] flex flex-col">
      {/* Compact Top Bar: fits 360px phone screens cleanly without right-edge clipping */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-3">
        <div className="inline-flex p-0.5 rounded-xl bg-zinc-900 border border-zinc-800/90">
          <button
            type="button"
            onClick={() => setSubTab('assistant')}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
              subTab === 'assistant'
                ? 'bg-zinc-800 text-zinc-50'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Assistant
          </button>
          <button
            type="button"
            onClick={() => setSubTab('automations')}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
              subTab === 'automations'
                ? 'bg-zinc-800 text-zinc-50'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Auto
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenMemories}
            className="px-2 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] font-medium text-emerald-300 flex items-center gap-1 transition-colors"
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Memories</span>
            {memoriesCount > 0 && (
              <span className="px-1 rounded bg-emerald-500/20 text-[10px] font-bold">
                {memoriesCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setVaultOpen(true)}
            className="px-2 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] font-medium text-zinc-300 flex items-center gap-1 transition-colors"
          >
            <FolderOpen className="w-3.5 h-3.5 text-zinc-400" />
            <span>Vault</span>
            {vaultCount > 0 && (
              <span className="text-[10px] text-zinc-500 font-mono">({vaultCount})</span>
            )}
          </button>
        </div>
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
        <div className="flex-1 flex flex-col justify-between gap-3">
          {/* Active Running Timer Strip (only visible when a timer is running) */}
          {runningTimers.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {runningTimers.map((t) => (
                <div
                  key={t.id}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-xs shrink-0"
                >
                  <Clock className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  <span className="text-zinc-200 font-medium">{t.label}</span>
                  <span className="font-mono font-bold text-emerald-300">
                    {formatClock(t.remainingSec)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleTimer(t.id)}
                    className="text-zinc-400 hover:text-zinc-100"
                    aria-label="Pause timer"
                  >
                    <Pause className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Chat Thread */}
          <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'bg-emerald-600/25 border border-emerald-500/35 text-zinc-50 rounded-br-md'
                        : 'bg-zinc-900/85 border border-zinc-800/90 text-zinc-200 rounded-bl-md'
                    }`}
                  >
                    {msg.text}

                    {/* Action Card: Memory Saved */}
                    {msg.actionCard?.type === 'memory' && (
                      <div className="mt-2.5 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 text-emerald-200">
                          <Brain className="w-3.5 h-3.5 shrink-0" />
                          <span>Saved to {msg.actionCard.category}</span>
                        </div>
                        <button
                          type="button"
                          onClick={onOpenMemories}
                          className="text-[11px] font-semibold text-emerald-400 hover:underline"
                        >
                          Manage
                        </button>
                      </div>
                    )}

                    {/* Action Card: Cross-tab jump */}
                    {msg.actionCard?.type === 'cross_tab' && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab(
                            msg.actionCard!.type === 'cross_tab'
                              ? msg.actionCard!.targetTab
                              : 'emergency',
                            msg.actionCard!.type === 'cross_tab'
                              ? msg.actionCard!.playbookId
                              : undefined,
                            msg.actionCard!.type === 'cross_tab'
                              ? msg.actionCard!.survivalChapterId
                              : undefined
                          )
                        }
                        className="mt-2.5 w-full py-2 px-3 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-200 text-xs font-semibold text-left flex items-center justify-between"
                      >
                        <span>{msg.actionCard.summary}</span>
                        <span>Open →</span>
                      </button>
                    )}

                    {/* Pending Shizuku Confirmation Card */}
                    {msg.pendingAction && (
                      <div className="mt-3 p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-semibold text-zinc-100 flex items-center gap-1.5">
                            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                            {msg.pendingAction.title}
                          </div>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                              msg.pendingAction.status === 'executed'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : msg.pendingAction.status === 'cancelled'
                                ? 'bg-zinc-800 text-zinc-400'
                                : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {msg.pendingAction.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400">{msg.pendingAction.description}</p>
                        {msg.pendingAction.executionSummary && (
                          <p className="text-[11px] text-zinc-300 bg-zinc-900 p-2 rounded-lg">
                            {msg.pendingAction.executionSummary}
                          </p>
                        )}
                        {msg.pendingAction.status === 'pending' && (
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => onConfirmPhoneAction(msg.id)}
                              className="flex-1 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold flex items-center justify-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" /> Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => onCancelPhoneAction(msg.id)}
                              className="px-3.5 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Optional Hybrid Cloud Escalation button */}
                    {!isUser &&
                      msg.trace?.needsCloudFallback &&
                      settings.hybridCloudEnabled &&
                      isOnline && (
                        <button
                          type="button"
                          disabled={askingGeminiId === msg.id}
                          onClick={() =>
                            onAskGemini(msg.id, String(msg.trace?.arguments?.query || msg.text))
                          }
                          className="mt-2.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-emerald-300 font-medium inline-flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          {askingGeminiId === msg.id ? 'Asking Cloud...' : 'Ask Hybrid Cloud'}
                        </button>
                      )}
                  </div>
                </div>
              );
            })}

            {/* Live Compact Processing Pill — ONLY visible while running */}
            {isProcessing && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-xs text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Running locally on device…
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Bottom Composer Dock */}
          <div className="space-y-2 pt-2">
            {/* Attached Vision Pill */}
            {attachedVision && (
              <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-emerald-500/30 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={attachedVision.imageUrl}
                    alt="Attached scan"
                    className="w-7 h-7 rounded-lg object-cover shrink-0"
                  />
                  <span className="text-zinc-300 truncate">
                    Vision attached ({attachedVision.objects.length} objects)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onDismissVision}
                  className="text-zinc-500 hover:text-zinc-200 p-1"
                  aria-label="Detach vision scan"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Honest Voice Error Banner */}
            {voiceError && (
              <div className="px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-between gap-2 text-xs text-red-200">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span>{voiceError}</span>
                </div>

              </div>
            )}

            {/* Quick Action Chips */}
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {userProfile.quickActions.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleQuickChip(chip)}
                  className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] font-medium text-zinc-300 whitespace-nowrap transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 p-1.5 rounded-2xl bg-zinc-900 border border-zinc-800 focus-within:border-emerald-500/50 transition-colors"
            >
              <input
                ref={inputRef}
                type="text"
                value={isRecording ? liveTranscript || 'Listening…' : input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isRecording || isTranscribing}
                placeholder="Ask anything, save a memory, or control your phone..."
                className="flex-1 bg-transparent px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />

              <button
                type="button"
                onClick={toggleRecording}
                disabled={isTranscribing}
                aria-label={isRecording ? 'Stop voice capture' : 'Start voice capture'}
                className={`p-2.5 rounded-xl transition-colors ${
                  isRecording
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-zinc-800 text-zinc-300 hover:text-zinc-100'
                }`}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <button
                type="submit"
                disabled={!input.trim() || isProcessing}
                aria-label="Send message"
                className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-35 text-zinc-950 transition-colors"
              >
                <ArrowUp className="w-4 h-4 stroke-[2.5]" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Offline Local Vault Drawer (Notes, Checklists, Timers, Records) */}
      {vaultOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-lg max-h-[85vh] bg-[#0B0B0F] border border-zinc-800 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-zinc-100">Offline Local Vault</h3>
                <p className="text-[11px] text-zinc-500">
                  {notes.length} notes · {checklists.length} checklists · {timers.length} timers ·{' '}
                  {records.length} records
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVaultOpen(false)}
                className="p-2 rounded-xl bg-zinc-900 text-zinc-400 hover:text-zinc-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Timers */}
              {timers.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                    Timers
                  </div>
                  {timers.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-semibold text-zinc-200">{t.label}</div>
                        <div className="font-mono text-sm text-emerald-400">
                          {formatClock(t.remainingSec)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onToggleTimer(t.id)}
                          className="p-2 rounded-lg bg-zinc-800 text-zinc-200"
                        >
                          {t.status === 'running' ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onResetTimer(t.id)}
                          className="p-2 rounded-lg bg-zinc-800 text-zinc-300"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTimer(t.id)}
                          className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Notes */}
              {notes.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                    Notes ({notes.length})
                  </div>
                  {notes.map((n) => (
                    <div
                      key={n.id}
                      className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-zinc-100">{n.title}</div>
                        <p className="text-xs text-zinc-400 mt-0.5">{n.body}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(n.id)}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Checklists */}
              {checklists.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                    Checklists ({checklists.length})
                  </div>
                  {checklists.map((cl) => (
                    <div
                      key={cl.id}
                      className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-semibold text-zinc-100 flex items-center gap-1.5">
                          <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                          {cl.title}
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteChecklist(cl.id)}
                          className="p-1 rounded-lg text-zinc-500 hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="space-y-1">
                        {cl.items.map((it) => (
                          <button
                            key={it.id}
                            type="button"
                            onClick={() => onToggleChecklistItem(cl.id, it.id)}
                            className="w-full text-left flex items-center gap-2 text-xs py-0.5"
                          >
                            <span
                              className={`w-4 h-4 rounded border flex items-center justify-center ${
                                it.done
                                  ? 'bg-emerald-500 border-emerald-500 text-zinc-950'
                                  : 'border-zinc-700'
                              }`}
                            >
                              {it.done && <Check className="w-3 h-3 stroke-[3]" />}
                            </span>
                            <span className={it.done ? 'line-through text-zinc-500' : 'text-zinc-300'}>
                              {it.text}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Structured Records */}
              {records.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                    Structured Records ({records.length})
                  </div>
                  {records.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-start justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs font-semibold text-zinc-100">{rec.title}</div>
                        <pre className="text-[10px] text-zinc-400 mt-1 font-mono whitespace-pre-wrap">
                          {JSON.stringify(rec.payload)}
                        </pre>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(rec.id)}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {vaultCount === 0 && (
                <div className="text-center py-10 text-xs text-zinc-500">
                  Your offline vault is empty. Ask the agent to save a note, checklist, or timer.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
