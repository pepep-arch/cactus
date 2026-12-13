import { useCallback, useEffect, useState } from 'react';
import type {
  AgentMessage,
  AppSettings,
  AppTab,
  ChecklistItem,
  EngineMode,
  IceMedicalCard,
  ModelAssetInfo,
  NoteItem,
  StructuredRecord,
  TimerItem,
  VisionScanResult,
} from './types';
import { cactusClient } from './services/cactusClient';
import { offlineStorage } from './services/storage';
import { offlineAudio } from './services/audioAlerts';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { TopStatusBar } from './components/TopStatusBar';
import { BottomNav } from './components/BottomNav';
import { AgentTab } from './tabs/AgentTab';
import { VisionTab } from './tabs/VisionTab';
import { EmergencyTab } from './tabs/EmergencyTab';
import { SystemTab } from './tabs/SystemTab';

const WELCOME_MESSAGE: AgentMessage = {
  id: 'msg-welcome',
  role: 'assistant',
  text: 'Ready offline. Ask Needle 3 to save a note, build a checklist, start a countdown timer, convert units, extract a JSON task or expense, or open the Vision scanner.',
  timestamp: Date.now(),
  source: 'local-needle3',
};

export default function App() {
  const isOnline = useOnlineStatus();
  const [activeTab, setActiveTab] = useState<AppTab>('agent');
  const [engineMode, setEngineMode] = useState<EngineMode>('initializing');
  const [models, setModels] = useState<ModelAssetInfo[]>([
    {
      id: 'cactus-wasm',
      name: 'Cactus Runtime (WASM)',
      filename: 'cactus.wasm',
      path: '/models/cactus.wasm',
      role: 'WebAssembly inference kernel & SIMD runtime',
      expectedSizeMB: 1.2,
      status: 'checking',
      cachedInSW: false,
    },
    {
      id: 'mirage',
      name: 'Mirage Vision',
      filename: 'mirage.cact',
      path: '/models/mirage.cact',
      role: 'On-device object detection, masks & OCR',
      expectedSizeMB: 21.6,
      status: 'checking',
      cachedInSW: false,
    },
    {
      id: 'whistle',
      name: 'Whistle Speech',
      filename: 'whistle.cact',
      path: '/models/whistle.cact',
      role: 'Offline low-latency speech-to-text',
      expectedSizeMB: 16.9,
      status: 'checking',
      cachedInSW: false,
    },
    {
      id: 'needle3',
      name: 'Needle 3 Tools',
      filename: 'needle3.cact',
      path: '/models/needle3.cact',
      role: 'Compact on-device function calling & routing',
      expectedSizeMB: 29.0,
      status: 'checking',
      cachedInSW: false,
    },
  ]);

  const [messages, setMessages] = useState<AgentMessage[]>([WELCOME_MESSAGE]);
  const [notes, setNotes] = useState<NoteItem[]>(() => offlineStorage.loadNotes());
  const [checklists, setChecklists] = useState<ChecklistItem[]>(() =>
    offlineStorage.loadChecklists()
  );
  const [timers, setTimers] = useState<TimerItem[]>(() => offlineStorage.loadTimers());
  const [records, setRecords] = useState<StructuredRecord[]>(() =>
    offlineStorage.loadRecords()
  );
  const [iceCard, setIceCard] = useState<IceMedicalCard>(() => offlineStorage.loadIceCard());
  const [settings, setSettings] = useState<AppSettings>(() => offlineStorage.loadSettings());

  const [latestScan, setLatestScan] = useState<VisionScanResult | null>(null);
  const [attachedVision, setAttachedVision] = useState<VisionScanResult | null>(null);
  const [requestedPlaybookId, setRequestedPlaybookId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [askingGeminiId, setAskingGeminiId] = useState<string | null>(null);

  // Boot dedicated Cactus Web Worker
  useEffect(() => {
    let active = true;
    cactusClient
      .init()
      .then((info) => {
        if (!active) return;
        setEngineMode(info.mode);
        setModels(info.models);
      })
      .catch(() => {
        if (!active) return;
        setEngineMode('simulated-demo');
      });
    return () => {
      active = false;
    };
  }, []);

  // Persist local data to IndexedDB / localStorage whenever state updates
  useEffect(() => {
    void offlineStorage.saveNotes(notes);
  }, [notes]);

  useEffect(() => {
    void offlineStorage.saveChecklists(checklists);
  }, [checklists]);

  useEffect(() => {
    void offlineStorage.saveTimers(timers);
  }, [timers]);

  useEffect(() => {
    void offlineStorage.saveRecords(records);
  }, [records]);

  useEffect(() => {
    void offlineStorage.saveIceCard(iceCard);
  }, [iceCard]);

  useEffect(() => {
    void offlineStorage.saveSettings(settings);
  }, [settings]);

  // Live 1s countdown timer loop + Web Audio completion chime
  useEffect(() => {
    const hasRunning = timers.some((t) => t.status === 'running');
    if (!hasRunning) return;

    const id = window.setInterval(() => {
      let chimeTriggered = false;
      setTimers((prev) =>
        prev.map((t) => {
          if (t.status !== 'running') return t;
          const nextRemaining = Math.max(0, t.remainingSec - 1);
          if (nextRemaining === 0) {
            chimeTriggered = true;
            return { ...t, remainingSec: 0, status: 'done' };
          }
          return { ...t, remainingSec: nextRemaining };
        })
      );
      if (chimeTriggered) {
        offlineAudio.playTimerChime();
      }
    }, 1000);

    return () => window.clearInterval(id);
  }, [timers]);

  const handleNavigateTab = useCallback((tab: AppTab, playbookId?: string) => {
    if (playbookId) {
      setRequestedPlaybookId(playbookId);
    }
    setActiveTab(tab);
  }, []);

  const handleSendPrompt = useCallback(
    async (text: string, source: 'local-needle3' | 'voice-whistle' = 'local-needle3') => {
      const userMsg: AgentMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text,
        timestamp: Date.now(),
        source,
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsProcessing(true);

      try {
        const res = await cactusClient.runNeedle(
          text,
          attachedVision ?? undefined,
          settings.confidenceThreshold
        );

        let actionCard: AgentMessage['actionCard'];

        if (res.toolName === 'create_note') {
          const title = String(res.arguments.title || 'Quick Note');
          const body = String(res.arguments.body || text);
          const tags = Array.isArray(res.arguments.tags)
            ? res.arguments.tags.map(String)
            : ['local'];
          const newNote: NoteItem = {
            id: `note-${Date.now()}`,
            title,
            body,
            createdAt: Date.now(),
            tags,
          };
          setNotes((prev) => [newNote, ...prev]);
          actionCard = { type: 'note', noteId: newNote.id, title, body };
        } else if (res.toolName === 'create_checklist') {
          const title = String(res.arguments.title || 'Checklist');
          const rawItems = Array.isArray(res.arguments.items)
            ? res.arguments.items.map(String)
            : [];
          const items = rawItems.map((itemText, idx) => ({
            id: `ci-${Date.now()}-${idx}`,
            text: itemText,
            done: false,
          }));
          const newCl: ChecklistItem = {
            id: `cl-${Date.now()}`,
            title,
            items,
            createdAt: Date.now(),
          };
          setChecklists((prev) => [newCl, ...prev]);
          actionCard = { type: 'checklist', checklistId: newCl.id, title, items };
        } else if (res.toolName === 'set_timer') {
          const label = String(res.arguments.label || 'Countdown Timer');
          const durationSec = Math.max(5, Number(res.arguments.durationSec || 60));
          const now = Date.now();
          const newTimer: TimerItem = {
            id: `tm-${now}`,
            label,
            durationSec,
            remainingSec: durationSec,
            status: 'running',
            createdAt: now,
            endsAt: now + durationSec * 1000,
          };
          setTimers((prev) => [newTimer, ...prev]);
          actionCard = { type: 'timer', timerId: newTimer.id, label, durationSec };
        } else if (res.toolName === 'math_unit_convert') {
          actionCard = {
            type: 'math',
            expression: String(res.arguments.expression || text),
            result: String(res.arguments.result || ''),
            detail: String(res.arguments.detail || 'Offline computation'),
          };
        } else if (res.toolName === 'extract_structured') {
          const kind = res.arguments.kind === 'expense' ? 'expense' : 'task';
          const title = String(res.arguments.title || 'Extracted Record');
          const payload =
            res.arguments.payload && typeof res.arguments.payload === 'object'
              ? (res.arguments.payload as Record<string, unknown>)
              : {};
          const newRec: StructuredRecord = {
            id: `rec-${Date.now()}`,
            kind,
            title,
            createdAt: Date.now(),
            payload,
          };
          setRecords((prev) => [newRec, ...prev]);
          actionCard = { type: 'structured', record: newRec };
        } else if (res.toolName === 'cross_tab_action') {
          const targetTab = (res.arguments.targetTab as AppTab) || 'vision';
          const playbookId =
            typeof res.arguments.playbookId === 'string'
              ? res.arguments.playbookId
              : undefined;
          actionCard = {
            type: 'cross_tab',
            targetTab,
            playbookId,
            summary:
              targetTab === 'emergency'
                ? 'Open Verified Emergency Protocol'
                : 'Open Mirage Vision Scanner',
          };
          if (playbookId) {
            setRequestedPlaybookId(playbookId);
          }
          window.setTimeout(() => {
            setActiveTab(targetTab);
          }, 420);
        }

        const assistantMsg: AgentMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.replyText,
          timestamp: Date.now(),
          source: 'local-needle3',
          actionCard,
          trace: {
            toolName: res.toolName,
            confidence: res.confidence,
            arguments: res.arguments,
            latencyMs: res.latencyMs,
            engine: res.engine,
            needsCloudFallback: res.needsCloudFallback,
          },
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } finally {
        setIsProcessing(false);
      }
    },
    [attachedVision, settings.confidenceThreshold]
  );

  const handleAskGemini = useCallback(
    async (messageId: string, originalPrompt: string) => {
      if (!settings.hybridCloudEnabled || !isOnline) return;
      setAskingGeminiId(messageId);
      try {
        const res = await fetch('/api/gemini/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: originalPrompt,
            visionContext: attachedVision
              ? {
                  sceneSummary: attachedVision.sceneSummary,
                  objects: attachedVision.objects.map((o) => ({
                    label: o.label,
                    confidence: o.confidence,
                  })),
                  ocrText: attachedVision.ocrBlocks.map((b) => b.text),
                }
              : undefined,
          }),
        });
        const data = (await res.json()) as { text?: string; error?: string };
        if (!res.ok || !data.text) {
          throw new Error(data.error || 'Gemini cloud request failed.');
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `gem-${Date.now()}`,
            role: 'assistant',
            text: data.text!,
            timestamp: Date.now(),
            source: 'cloud-gemini',
          },
        ]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            id: `gem-err-${Date.now()}`,
            role: 'assistant',
            text:
              err instanceof Error
                ? `Hybrid Cloud error: ${err.message}`
                : 'Hybrid Cloud request failed. Your local offline tools remain available.',
            timestamp: Date.now(),
            source: 'cloud-gemini',
          },
        ]);
      } finally {
        setAskingGeminiId(null);
      }
    },
    [attachedVision, isOnline, settings.hybridCloudEnabled]
  );

  const handleSendVisionToAgent = useCallback((scan: VisionScanResult) => {
    setAttachedVision(scan);
    setActiveTab('agent');
    setMessages((prev) => [
      ...prev,
      {
        id: `vis-handoff-${Date.now()}`,
        role: 'assistant',
        text: `Loaded Mirage scan (${scan.objects.length} objects, ${scan.ocrBlocks.length} OCR blocks). Ask a question about this image or tap a quick action above to extract a checklist or log an expense.`,
        timestamp: Date.now(),
        source: 'local-needle3',
      },
    ]);
  }, []);

  const handleVerifyCache = useCallback(async () => {
    const info = await cactusClient.verifyCache();
    setEngineMode(info.mode);
    setModels(info.models);
  }, []);

  const handleExportJson = useCallback(() => {
    const bundle = offlineStorage.createExportBundle({
      notes,
      checklists,
      structuredRecords: records,
      iceCard,
    });
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cactus-field-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [checklists, iceCard, notes, records]);

  const handleImportJson = useCallback((jsonText: string) => {
    try {
      const bundle = offlineStorage.parseImportBundle(jsonText);
      if (bundle.notes.length > 0) setNotes(bundle.notes);
      if (bundle.checklists.length > 0) setChecklists(bundle.checklists);
      if (bundle.structuredRecords.length > 0) setRecords(bundle.structuredRecords);
      setIceCard(bundle.iceCard);
      return {
        ok: true,
        message: `Restored ${bundle.notes.length} notes, ${bundle.checklists.length} checklists, and ICE Medical Card.`,
      };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Failed to import JSON backup.',
      };
    }
  }, []);

  const activeTimerCount = timers.filter((t) => t.status === 'running').length;

  return (
    <div className="min-h-dvh bg-[#09090B] text-zinc-100">
      <TopStatusBar
        activeTab={activeTab}
        isOnline={isOnline}
        engineMode={engineMode}
        hybridCloudEnabled={settings.hybridCloudEnabled}
        onOpenSystem={() => setActiveTab('system')}
      />

      <main>
        {activeTab === 'agent' && (
          <AgentTab
            messages={messages}
            notes={notes}
            checklists={checklists}
            timers={timers}
            records={records}
            attachedVision={attachedVision}
            engineMode={engineMode}
            isOnline={isOnline}
            settings={settings}
            isProcessing={isProcessing}
            askingGeminiId={askingGeminiId}
            onSendPrompt={(text, source) => void handleSendPrompt(text, source)}
            onAskGemini={(id, prompt) => void handleAskGemini(id, prompt)}
            onDismissVision={() => setAttachedVision(null)}
            onToggleChecklistItem={(clId, itemId) =>
              setChecklists((prev) =>
                prev.map((cl) =>
                  cl.id === clId
                    ? {
                        ...cl,
                        items: cl.items.map((it) =>
                          it.id === itemId ? { ...it, done: !it.done } : it
                        ),
                      }
                    : cl
                )
              )
            }
            onDeleteNote={(id) => setNotes((prev) => prev.filter((n) => n.id !== id))}
            onDeleteChecklist={(id) =>
              setChecklists((prev) => prev.filter((c) => c.id !== id))
            }
            onDeleteRecord={(id) => setRecords((prev) => prev.filter((r) => r.id !== id))}
            onToggleTimer={(id) =>
              setTimers((prev) =>
                prev.map((t) => {
                  if (t.id !== id) return t;
                  if (t.status === 'running') return { ...t, status: 'paused' };
                  const nextRem = t.remainingSec === 0 ? t.durationSec : t.remainingSec;
                  return { ...t, remainingSec: nextRem, status: 'running' };
                })
              )
            }
            onResetTimer={(id) =>
              setTimers((prev) =>
                prev.map((t) =>
                  t.id === id ? { ...t, remainingSec: t.durationSec, status: 'paused' } : t
                )
              )
            }
            onDeleteTimer={(id) => setTimers((prev) => prev.filter((t) => t.id !== id))}
            onNavigateTab={handleNavigateTab}
          />
        )}

        {activeTab === 'vision' && (
          <VisionTab
            engineMode={engineMode}
            latestScan={latestScan}
            onScanComplete={setLatestScan}
            onSendToAgent={handleSendVisionToAgent}
          />
        )}

        {activeTab === 'emergency' && (
          <EmergencyTab
            iceCard={iceCard}
            onSaveIceCard={setIceCard}
            initialPlaybookId={requestedPlaybookId}
          />
        )}

        {activeTab === 'system' && (
          <SystemTab
            engineMode={engineMode}
            models={models}
            settings={settings}
            isOnline={isOnline}
            onVerifyCache={handleVerifyCache}
            onUpdateSettings={setSettings}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        activeTimerCount={activeTimerCount}
      />
    </div>
  );
}
