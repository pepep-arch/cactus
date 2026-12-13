import { useState } from 'react';
import type {
  AutomationStep,
  AutomationStepKind,
  AutomationTriggerType,
  AutomationWorkflow,
} from '../types';
import { nativeBridge } from '../services/nativeBridge';
import {
  Play,
  Plus,
  Trash2,
  Clock,
  Send,
  Zap,
  ArrowRight,
  CheckCircle2,
  X,
} from 'lucide-react';

interface AutomationsPanelProps {
  workflows: AutomationWorkflow[];
  runningWorkflowId: string | null;
  onToggleWorkflow: (id: string) => void;
  onRunWorkflow: (workflow: AutomationWorkflow) => void;
  onCreateWorkflow: (workflow: AutomationWorkflow) => void;
  onDeleteWorkflow: (id: string) => void;
}

const STEP_TEMPLATES: Array<{ kind: AutomationStepKind; label: string; defaultConfig: Record<string, string> }> = [
  { kind: 'take_screenshot', label: 'Take Phone Screenshot (Shizuku)', defaultConfig: {} },
  { kind: 'mirage_ocr', label: 'Run Mirage OCR & Detection', defaultConfig: {} },
  { kind: 'save_note', label: 'Save Result as Offline Note', defaultConfig: { titlePrefix: 'Automation Note' } },
  { kind: 'launch_app', label: 'Launch Android App', defaultConfig: { appName: 'Calendar' } },
  { kind: 'set_timer', label: 'Start Countdown Timer (5 min)', defaultConfig: { label: 'Workflow Timer', durationSec: '300' } },
  { kind: 'send_message', label: 'Draft Message via Shizuku', defaultConfig: { recipient: 'Sam', body: 'Status update from Cactus Field' } },
];

export function AutomationsPanel({
  workflows,
  runningWorkflowId,
  onToggleWorkflow,
  onRunWorkflow,
  onCreateWorkflow,
  onDeleteWorkflow,
}: AutomationsPanelProps) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [trigger, setTrigger] = useState<AutomationTriggerType>('manual');
  const [triggerValue, setTriggerValue] = useState('On demand');
  const [selectedSteps, setSelectedSteps] = useState<AutomationStep[]>([
    {
      id: 'draft-1',
      kind: 'take_screenshot',
      label: 'Take Phone Screenshot (Shizuku)',
      config: {},
    },
    {
      id: 'draft-2',
      kind: 'mirage_ocr',
      label: 'Run Mirage OCR & Detection',
      config: {},
    },
  ]);

  const handleAddStep = (kind: AutomationStepKind) => {
    const tpl = STEP_TEMPLATES.find((t) => t.kind === kind);
    if (!tpl) return;
    setSelectedSteps((prev) => [
      ...prev,
      {
        id: `draft-${Date.now()}-${prev.length}`,
        kind: tpl.kind,
        label: tpl.label,
        config: { ...tpl.defaultConfig },
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || selectedSteps.length === 0) return;
    const wf: AutomationWorkflow = {
      id: `auto-${Date.now()}`,
      name: name.trim(),
      description:
        description.trim() ||
        `Runs ${selectedSteps.map((s) => s.label).join(' → ')} locally.`,
      enabled: true,
      trigger,
      triggerValue:
        trigger === 'manual'
          ? 'On demand'
          : triggerValue.trim() || (trigger === 'schedule' ? '08:00 Daily' : '/run'),
      steps: selectedSteps,
    };
    onCreateWorkflow(wf);
    setName('');
    setDescription('');
    setTrigger('manual');
    setTriggerValue('On demand');
    setCreating(false);
    void nativeBridge.haptic('medium');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold text-zinc-100">
            Multi-Step Automations
          </h2>
          <p className="text-xs text-zinc-400">
            Chain Shizuku actions, Mirage OCR, Notes, and Timers with Manual, Schedule, or Telegram triggers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-zinc-100 px-4 text-xs font-semibold text-[#09090B] transition-colors hover:bg-white whitespace-nowrap"
        >
          {creating ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{creating ? 'Cancel' : 'New Automation'}</span>
        </button>
      </div>

      {creating && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#27272A] bg-[#141417] p-4 space-y-3"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs text-zinc-300">
              Workflow Name
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Receipt Snap to Note"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none"
              />
            </label>
            <label className="block text-xs text-zinc-300">
              Trigger Mode
              <select
                value={trigger}
                onChange={(e) => {
                  const next = e.target.value as AutomationTriggerType;
                  setTrigger(next);
                  setTriggerValue(
                    next === 'manual'
                      ? 'On demand'
                      : next === 'schedule'
                      ? '08:00 Daily'
                      : '/workflow'
                  );
                }}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3 text-sm text-zinc-100 focus:border-zinc-500 focus:outline-none"
              >
                <option value="manual">Manual (1-tap Run)</option>
                <option value="schedule">Schedule (Time of day)</option>
                <option value="telegram">Telegram Command</option>
              </select>
            </label>
          </div>

          {trigger !== 'manual' && (
            <label className="block text-xs text-zinc-300">
              {trigger === 'schedule' ? 'Schedule Time / Cadence' : 'Telegram Command (e.g. /snap)'}
              <input
                type="text"
                value={triggerValue}
                onChange={(e) => setTriggerValue(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3 font-mono text-xs text-zinc-100 focus:border-zinc-500 focus:outline-none"
              />
            </label>
          )}

          <label className="block text-xs text-zinc-300">
            Description (optional)
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary of what this automation does"
              className="mt-1 min-h-[40px] w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3 text-xs text-zinc-100 focus:border-zinc-500 focus:outline-none"
            />
          </label>

          <div>
            <p className="text-xs font-medium text-zinc-300 mb-1.5 tabular-nums">
              Pipeline Steps ({selectedSteps.length})
            </p>
            <div className="space-y-1.5">
              {selectedSteps.map((step, idx) => (
                <div
                  key={step.id}
                  className="flex items-center justify-between rounded-xl border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-zinc-200"
                >
                  <span>
                    <span className="font-mono text-zinc-400 mr-2 tabular-nums">{idx + 1}.</span>
                    {step.label}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedSteps((prev) => prev.filter((s) => s.id !== step.id))
                    }
                    aria-label={`Remove step ${step.label}`}
                    className="text-zinc-500 hover:text-zinc-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {STEP_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.kind}
                  type="button"
                  onClick={() => handleAddStep(tpl.kind)}
                  className="min-h-[34px] rounded-full border border-[#27272A] bg-[#09090B] px-3 text-[11px] font-medium text-zinc-300 hover:border-zinc-500 hover:text-zinc-50"
                >
                  + {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!name.trim() || selectedSteps.length === 0}
              className="min-h-[44px] rounded-full bg-zinc-100 px-5 text-xs font-semibold text-[#09090B] hover:bg-white disabled:opacity-40"
            >
              Save Automation Offline
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {workflows.map((wf) => {
          const isRunning = runningWorkflowId === wf.id;
          return (
            <article
              key={wf.id}
              className="rounded-2xl border border-[#27272A] bg-[#141417] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-sm font-semibold text-zinc-100">
                      {wf.name}
                    </h3>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400">
                      {wf.trigger === 'schedule' ? (
                        <Clock className="h-3 w-3 text-zinc-400" aria-hidden="true" />
                      ) : wf.trigger === 'telegram' ? (
                        <Send className="h-3 w-3 text-zinc-400" aria-hidden="true" />
                      ) : (
                        <Zap className="h-3 w-3 text-zinc-400" aria-hidden="true" />
                      )}
                      <span>
                        {wf.trigger} · {wf.triggerValue}
                      </span>
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {wf.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={wf.enabled}
                    aria-label={`Toggle automation ${wf.name}`}
                    onClick={() => onToggleWorkflow(wf.id)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${
                      wf.enabled
                        ? 'border-zinc-200 bg-zinc-100'
                        : 'border-[#27272A] bg-[#09090B]'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full transition-transform ${
                        wf.enabled ? 'translate-x-5 bg-[#09090B]' : 'translate-x-1 bg-zinc-500'
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteWorkflow(wf.id)}
                    aria-label={`Delete automation ${wf.name}`}
                    className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-zinc-500 hover:bg-[#1C1C21] hover:text-zinc-200"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Step chain */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-300">
                {wf.steps.map((step, idx) => (
                  <span key={step.id} className="inline-flex items-center gap-1.5">
                    <span className="rounded-lg border border-[#27272A] bg-[#09090B] px-2.5 py-1 font-mono">
                      {step.label}
                    </span>
                    {idx < wf.steps.length - 1 && (
                      <ArrowRight className="h-3 w-3 text-zinc-600" aria-hidden="true" />
                    )}
                  </span>
                ))}
              </div>

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#27272A] pt-3">
                <div className="min-w-0 text-[11px] text-zinc-400">
                  {wf.lastRunSummary ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{wf.lastRunSummary}</span>
                    </span>
                  ) : (
                    <span>Persisted in IndexedDB · Ready offline</span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => onRunWorkflow(wf)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#27272A] bg-[#09090B] px-4 text-xs font-semibold text-zinc-100 transition-colors hover:border-zinc-500 disabled:opacity-50 whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isRunning ? 'Running…' : 'Run Workflow'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
