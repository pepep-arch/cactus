import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  AgentMessage,
  AppSettings,
  AppTab,
  AutomationWorkflow,
  BridgeConnectionStatus,
  ChecklistItem,
  EngineMode,
  IceMedicalCard,
  MedicalCheckupRecord,
  MedicalReportFile,
  MemoryCategory,
  MemoryItem,
  UserProfile,
  ModelAssetInfo,
  NoteItem,
  PendingPhoneAction,
  StructuredRecord,
  TelegramBotConfig,
  TimerItem,
  ToolExecutionLog,
  VisionScanResult,
} from './types';
import { cactusClient } from './services/cactusClient';
import { offlineStorage } from './services/storage';
import { offlineAudio } from './services/audioAlerts';
import { shizukuBridge } from './services/shizukuBridge';
import { cloudFallback } from './services/cloudFallback';
import { buildBackupCsv, buildBackupJsonBundle } from './utils/archiveExport';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { TopStatusBar } from './components/TopStatusBar';
import { BottomNav } from './components/BottomNav';
import { AgentTab } from './tabs/AgentTab';
import { VisionTab } from './tabs/VisionTab';
import { EmergencyTab } from './tabs/EmergencyTab';
import { SystemTab } from './tabs/SystemTab';
import { OnboardingFlow } from './components/OnboardingFlow';
import { MemoriesModal } from './components/MemoriesModal';

const WELCOME_MESSAGE: AgentMessage = {
  id: 'msg-welcome',
  role: 'assistant',
  text: 'Everything runs privately offline on your device. Ask me to save notes, remember facts, start timers, toggle phone settings, or open emergency guides.',
  timestamp: Date.now(),
  source: 'local-needle3',
};

function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

let hasCompletedLaunchSplash = false;

interface LaunchSplashProps {
  onComplete: () => void;
}

function LaunchSplash({ onComplete }: LaunchSplashProps) {
  const [stage, setStage] = useState<'ring' | 'wordmark'>('ring');

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      const quickTimer = window.setTimeout(() => {
        hasCompletedLaunchSplash = true;
        onComplete();
      }, 150);
      return () => window.clearTimeout(quickTimer);
    }

    const morphTimer = window.setTimeout(() => {
      setStage('wordmark');
    }, 500);

    const exitTimer = window.setTimeout(() => {
      hasCompletedLaunchSplash = true;
      onComplete();
    }, 1120);

    return () => {
      window.clearTimeout(morphTimer);
      window.clearTimeout(exitTimer);
    };
  }, [onComplete]);

  return (
    <motion.div
      data-testid="launch-splash"
      aria-hidden="true"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        pointerEvents: 'none',
        transition: { duration: 0.38, ease: [0.4, 0, 0.2, 1] },
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black select-none"
    >
      <motion.div
        exit={{
          filter: 'blur(8px)',
          opacity: 0,
          scale: 1.03,
          transition: { duration: 0.38, ease: [0.4, 0, 0.2, 1] },
        }}
        className="relative flex items-center justify-center"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.58, rotate: -150, filter: 'blur(4px)' }}
          animate={
            stage === 'ring'
              ? { opacity: 1, scale: 1, rotate: 0, filter: 'blur(0px)' }
              : { opacity: 0, scale: 0.78, rotate: 42, filter: 'blur(6px)' }
          }
          transition={
            stage === 'ring'
              ? { duration: 0.46, ease: [0.16, 1, 0.3, 1] }
              : { duration: 0.2, ease: [0.4, 0, 1, 1] }
          }
          className="flex items-center justify-center"
        >
          <svg
            width="52"
            height="52"
            viewBox="0 0 52 52"
            fill="none"
            className="text-white"
          >
            <path
              d="M 34.3 14.55 Q 42.6 20.6 39.45 30.4 Q 36.3 40.2 26 40.2 Q 15.7 40.2 12.55 30.4 Q 9.4 20.6 17.7 14.55 Q 26 8.5 34.3 14.55 Z"
              stroke="currentColor"
              strokeWidth="3.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>

        <motion.span
          initial={{
            opacity: 0,
            scale: 0.9,
            filter: 'blur(6px)',
            letterSpacing: '0.04em',
          }}
          animate={
            stage === 'wordmark'
              ? {
                  opacity: 1,
                  scale: 1,
                  filter: 'blur(0px)',
                  letterSpacing: '-0.025em',
                }
              : {
                  opacity: 0,
                  scale: 0.9,
                  filter: 'blur(6px)',
                  letterSpacing: '0.04em',
                }
          }
          transition={
            stage === 'wordmark'
              ? { duration: 0.32, delay: 0.12, ease: [0.16, 1, 0.3, 1] }
              : { duration: 0.15 }
          }
          className="absolute font-display text-[38px] font-semibold leading-none text-white"
        >
          Cactus
        </motion.span>
      </motion.div>
    </motion.div>
  );
}

export default function App() {
  const isOnline = useOnlineStatus();
  const [showSplash, setShowSplash] = useState<boolean>(() => !hasCompletedLaunchSplash);
  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);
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
  const [toolLogs, setToolLogs] = useState<ToolExecutionLog[]>(() =>
    offlineStorage.loadToolLogs()
  );
  const [visionHistory, setVisionHistory] = useState<VisionScanResult[]>(() =>
    offlineStorage.loadVisionHistory()
  );
  const [automations, setAutomations] = useState<AutomationWorkflow[]>(() =>
    offlineStorage.loadAutomations()
  );
  const [iceCard, setIceCard] = useState<IceMedicalCard>(() => offlineStorage.loadIceCard());
  const [medicalReports, setMedicalReports] = useState<MedicalReportFile[]>([]);
  const [survivalBookmarks, setSurvivalBookmarks] = useState<string[]>(() =>
    offlineStorage.loadSurvivalBookmarks()
  );
  const [survivalChecklists, setSurvivalChecklists] = useState<Record<string, boolean>>(() =>
    offlineStorage.loadSurvivalChecklists()
  );
  const [settings, setSettings] = useState<AppSettings>(() => offlineStorage.loadSettings());
  const [userProfile, setUserProfile] = useState<UserProfile>(() =>
    offlineStorage.loadUserProfile()
  );
  const [memories, setMemories] = useState<MemoryItem[]>(() => offlineStorage.loadMemories());
  const [checkups, setCheckups] = useState<MedicalCheckupRecord[]>(() =>
    offlineStorage.loadCheckups()
  );
  const [fieldBookmarks, setFieldBookmarks] = useState<string[]>(() =>
    offlineStorage.loadFieldBookmarks()
  );
  const [memoriesOpen, setMemoriesOpen] = useState(false);
  const [forceOnboarding, setForceOnboarding] = useState(false);

  const [bridgeStatus, setBridgeStatus] = useState<BridgeConnectionStatus>('disconnected');
  const [bridgeMessage, setBridgeMessage] = useState<string | null>(null);
  const [runningWorkflowId, setRunningWorkflowId] = useState<string | null>(null);

  const [latestScan, setLatestScan] = useState<VisionScanResult | null>(
    () => offlineStorage.loadVisionHistory()[0] ?? null
  );
  const [attachedVision, setAttachedVision] = useState<VisionScanResult | null>(null);
  const [requestedPlaybookId, setRequestedPlaybookId] = useState<string | null>(null);
  const [requestedSurvivalChapterId, setRequestedSurvivalChapterId] = useState<string | null>(
    null
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [askingGeminiId, setAskingGeminiId] = useState<string | null>(null);

  // Boot dedicated Cactus Web Worker + load IndexedDB Medical Reports + check local Shizuku bridge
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

    offlineStorage
      .loadMedicalReports()
      .then((loaded) => {
        if (active) setMedicalReports(loaded);
      })
      .catch(() => {
        // Keep empty state
      });

    setBridgeMessage(
      'Local bridge idle. Tap Test Connection when your Termux/Shizuku server is running on Android; safe Demo Fallback is active in preview.'
    );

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
    void offlineStorage.saveToolLogs(toolLogs);
  }, [toolLogs]);

  useEffect(() => {
    void offlineStorage.saveVisionHistory(visionHistory);
  }, [visionHistory]);

  useEffect(() => {
    void offlineStorage.saveAutomations(automations);
  }, [automations]);

  useEffect(() => {
    void offlineStorage.saveIceCard(iceCard);
  }, [iceCard]);

  useEffect(() => {
    void offlineStorage.saveSurvivalBookmarks(survivalBookmarks);
  }, [survivalBookmarks]);

  useEffect(() => {
    void offlineStorage.saveSurvivalChecklists(survivalChecklists);
  }, [survivalChecklists]);

  useEffect(() => {
    void offlineStorage.saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    void offlineStorage.saveUserProfile(userProfile);
  }, [userProfile]);

  useEffect(() => {
    void offlineStorage.saveMemories(memories);
  }, [memories]);

  useEffect(() => {
    void offlineStorage.saveCheckups(checkups);
  }, [checkups]);

  useEffect(() => {
    void offlineStorage.saveFieldBookmarks(fieldBookmarks);
  }, [fieldBookmarks]);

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

  const appendToolLog = useCallback((entry: Omit<ToolExecutionLog, 'id' | 'timestamp'>) => {
    setToolLogs((prev) => [
      {
        ...entry,
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
      },
      ...prev.slice(0, 199),
    ]);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeTab]);

  const handleNavigateTab = useCallback(
    (tab: AppTab, playbookId?: string, survivalChapterId?: string) => {
      if (playbookId) {
        setRequestedPlaybookId(playbookId);
        setRequestedSurvivalChapterId(null);
      }
      if (survivalChapterId) {
        setRequestedSurvivalChapterId(survivalChapterId);
        setRequestedPlaybookId(null);
      }
      setActiveTab(tab);
    },
    []
  );

  const handleVisionScanComplete = useCallback((scan: VisionScanResult) => {
    setLatestScan(scan);
    setVisionHistory((prev) => [scan, ...prev.filter((s) => s.id !== scan.id)].slice(0, 20));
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
        const memorySummary = [
          userProfile.displayName ? `User: ${userProfile.displayName}` : '',
          userProfile.customInstructions ? `Preferences: ${userProfile.customInstructions}` : '',
          ...memories.slice(0, 12).map((m) => `[${m.category}] ${m.content}`),
        ]
          .filter(Boolean)
          .join('\n');

        const res = await cactusClient.runNeedle(
          text,
          attachedVision ?? undefined,
          settings.confidenceThreshold,
          memorySummary || undefined
        );

        let actionCard: AgentMessage['actionCard'];
        let pendingAction: PendingPhoneAction | undefined;
        let finalReply = res.replyText;

        if (res.requiresConfirmation && res.phoneAction) {
          const canAutoRun =
            res.phoneAction.isSafeAction && settings.bridge.autoApproveSafeActions;

          if (canAutoRun) {
            const execResult = await shizukuBridge.executePhoneAction(
              settings.bridge,
              res.phoneAction.actionType,
              res.arguments
            );
            pendingAction = {
              id: `pa-${Date.now()}`,
              actionType: res.phoneAction.actionType,
              title: res.phoneAction.title,
              description: res.phoneAction.description,
              isSafeAction: res.phoneAction.isSafeAction,
              arguments: res.arguments,
              status: 'executed',
              executionSummary: execResult.summary,
            };
            finalReply = `Auto-approved safe action: ${execResult.summary}`;
            if (res.phoneAction.actionType === 'take_screenshot' && execResult.screenshotUrl) {
              const scan = await cactusClient.runMirage({
                imageUrl: execResult.screenshotUrl,
                presetId: execResult.simulated ? 'phonescreen' : 'custom',
                source: 'phone-screen',
                width: 1080,
                height: 1920,
              });
              handleVisionScanComplete(scan);
              setAttachedVision(scan);
            }
            appendToolLog({
              prompt: text,
              toolName: res.toolName,
              confidence: res.confidence,
              latencyMs: res.latencyMs,
              engine: res.engine,
              status: 'executed',
              arguments: res.arguments,
              resultSummary: execResult.summary,
            });
          } else {
            pendingAction = {
              id: `pa-${Date.now()}`,
              actionType: res.phoneAction.actionType,
              title: res.phoneAction.title,
              description: res.phoneAction.description,
              isSafeAction: res.phoneAction.isSafeAction,
              arguments: res.arguments,
              status: 'pending',
            };
          }
        } else if (res.toolName === 'save_memory') {
          const content = String(res.arguments.content || text).trim();
          const category = (res.arguments.category as MemoryCategory) || 'Personal';
          if (userProfile.autoSaveMemories) {
            const newMem: MemoryItem = {
              id: `mem-${Date.now()}`,
              content,
              category,
              createdAt: Date.now(),
              updatedAt: Date.now(),
              source: 'auto',
            };
            setMemories((prev) => [newMem, ...prev]);
            actionCard = { type: 'memory', memoryId: newMem.id, content, category };
            finalReply = `Got it — saved to Memories (${category}).`;
          } else {
            finalReply = 'Auto-save Memories is turned off. Open Memories to add this manually.';
          }
          appendToolLog({
            prompt: text,
            toolName: res.toolName,
            confidence: res.confidence,
            latencyMs: res.latencyMs,
            engine: res.engine,
            status: 'executed',
            arguments: res.arguments,
            resultSummary: `Memory (${category}): ${content.slice(0, 60)}`,
          });
        } else if (res.toolName === 'list_memories') {
          if (memories.length === 0) {
            finalReply = 'No memories saved yet. Say "Remember that..." or tap Memories to add one.';
          } else {
            finalReply =
              `Here is what I remember (${memories.length}):\n` +
              memories
                .slice(0, 8)
                .map((m) => `• [${m.category}] ${m.content}`)
                .join('\n');
          }
        } else if (res.toolName === 'create_note') {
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
          appendToolLog({
            prompt: text,
            toolName: res.toolName,
            confidence: res.confidence,
            latencyMs: res.latencyMs,
            engine: res.engine,
            status: 'executed',
            arguments: res.arguments,
            resultSummary: `Saved note "${title}"`,
          });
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
          appendToolLog({
            prompt: text,
            toolName: res.toolName,
            confidence: res.confidence,
            latencyMs: res.latencyMs,
            engine: res.engine,
            status: 'executed',
            arguments: res.arguments,
            resultSummary: `Created checklist "${title}" (${items.length} items)`,
          });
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
          appendToolLog({
            prompt: text,
            toolName: res.toolName,
            confidence: res.confidence,
            latencyMs: res.latencyMs,
            engine: res.engine,
            status: 'executed',
            arguments: res.arguments,
            resultSummary: `Started ${durationSec}s timer "${label}"`,
          });
        } else if (res.toolName === 'math_unit_convert') {
          actionCard = {
            type: 'math',
            expression: String(res.arguments.expression || text),
            result: String(res.arguments.result || ''),
            detail: String(res.arguments.detail || 'Offline computation'),
          };
          appendToolLog({
            prompt: text,
            toolName: res.toolName,
            confidence: res.confidence,
            latencyMs: res.latencyMs,
            engine: res.engine,
            status: 'executed',
            arguments: res.arguments,
            resultSummary: `${actionCard.expression} = ${actionCard.result}`,
          });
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
          appendToolLog({
            prompt: text,
            toolName: res.toolName,
            confidence: res.confidence,
            latencyMs: res.latencyMs,
            engine: res.engine,
            status: 'executed',
            arguments: res.arguments,
            resultSummary: `Extracted ${kind}: "${title}"`,
          });
        } else if (res.toolName === 'cross_tab_action') {
          const targetTab = (res.arguments.targetTab as AppTab) || 'vision';
          const playbookId =
            typeof res.arguments.playbookId === 'string'
              ? res.arguments.playbookId
              : undefined;
          const survivalChapterId =
            typeof res.arguments.survivalChapterId === 'string'
              ? res.arguments.survivalChapterId
              : undefined;
          actionCard = {
            type: 'cross_tab',
            targetTab,
            playbookId,
            survivalChapterId,
            summary: survivalChapterId
              ? 'Open Offline Survival Manual'
              : targetTab === 'emergency'
              ? 'Open Verified Emergency Protocol'
              : 'Open Mirage Vision Scanner',
          };
          appendToolLog({
            prompt: text,
            toolName: res.toolName,
            confidence: res.confidence,
            latencyMs: res.latencyMs,
            engine: res.engine,
            status: 'executed',
            arguments: res.arguments,
            resultSummary: actionCard.summary,
          });
          if (playbookId) {
            setRequestedPlaybookId(playbookId);
            setRequestedSurvivalChapterId(null);
          }
          if (survivalChapterId) {
            setRequestedSurvivalChapterId(survivalChapterId);
            setRequestedPlaybookId(null);
          }
          window.setTimeout(() => {
            setActiveTab(targetTab);
          }, 420);
        } else if (res.toolName === 'fetch_news') {
          const topic = String(res.arguments.topic || 'India top news');
          const newsRes = await shizukuBridge.fetchNews(settings.bridge, topic);
          if (!newsRes.ok || newsRes.items.length === 0) {
            finalReply = newsRes.summary;
          } else {
            const headlinesList = newsRes.items
              .slice(0, 8)
              .map((item, idx) => `${idx + 1}. ${item.title}${item.source ? ` — ${item.source}` : ''}`)
              .join('\n');
            if (settings.hybridCloudEnabled && settings.cloudApiKey?.trim()) {
              const sum = await cloudFallback.chat({
                apiKey: settings.cloudApiKey,
                model: settings.cloudModel || 'gemini-2.5-flash',
                prompt: `Give a crisp 5-bullet briefing of these "${topic}" headlines for a phone screen.`,
                memorySummary: memorySummary || undefined,
                webContext: headlinesList,
              });
              finalReply = sum.ok ? sum.text : `Live headlines (${topic}):\n${headlinesList}`;
            } else {
              finalReply = `Live headlines (${topic}):\n${headlinesList}`;
            }
          }
          appendToolLog({
            prompt: text,
            toolName: res.toolName,
            confidence: res.confidence,
            latencyMs: res.latencyMs,
            engine: res.engine,
            status: newsRes.ok ? 'executed' : 'fallback',
            arguments: res.arguments,
            resultSummary: newsRes.summary,
          });
        } else if (res.toolName === 'fetch_web') {
          const targetUrl = String(res.arguments.url || '');
          const webRes = await shizukuBridge.fetchWeb(settings.bridge, targetUrl);
          if (!webRes.ok || !webRes.text) {
            finalReply = webRes.summary;
          } else if (settings.hybridCloudEnabled && settings.cloudApiKey?.trim()) {
            const sum = await cloudFallback.chat({
              apiKey: settings.cloudApiKey,
              model: settings.cloudModel || 'gemini-2.5-flash',
              prompt: text,
              memorySummary: memorySummary || undefined,
              webContext: `${webRes.title ? webRes.title + '\n' : ''}${webRes.text}`,
            });
            finalReply = sum.ok ? sum.text : `${webRes.title || targetUrl}\n\n${webRes.text.slice(0, 900)}`;
          } else {
            finalReply = `${webRes.title || targetUrl}\n\n${webRes.text.slice(0, 900)}`;
          }
          appendToolLog({
            prompt: text,
            toolName: res.toolName,
            confidence: res.confidence,
            latencyMs: res.latencyMs,
            engine: res.engine,
            status: webRes.ok ? 'executed' : 'fallback',
            arguments: res.arguments,
            resultSummary: webRes.summary,
          });
        } else if (res.toolName === 'multi_step_agent') {
          const goal = String(res.arguments.goal || text);
          const bridgeHealth = await shizukuBridge.testConnection(settings.bridge);
          if (!bridgeHealth.connected) {
            finalReply = `Multi-step automation needs your local Termux/Shizuku bridge running at ${settings.bridge.url}. Start bridge.py in Termux and retry.`;
          } else if (!settings.hybridCloudEnabled || !settings.cloudApiKey?.trim()) {
            finalReply =
              'Multi-step dynamic phone planning requires the optional Gemini API fallback key in System → Optional Cloud Fallback. For 100% offline chains, use the Auto tab workflows.';
          } else {
            const stepLog: string[] = [];
            const maxSteps = 5;
            for (let step = 1; step <= maxSteps; step += 1) {
              const tree = await shizukuBridge.getUiTree(settings.bridge);
              const plan = await cloudFallback.planNextPhoneStep({
                apiKey: settings.cloudApiKey,
                model: settings.cloudModel || 'gemini-2.5-flash',
                goal,
                stepNumber: step,
                maxSteps,
                history: stepLog,
                uiNodes: tree.nodes,
              });
              if (plan.action === 'done') {
                stepLog.push(`✓ Done: ${plan.summary || plan.reason}`);
                break;
              }
              if (plan.action === 'ask_user') {
                stepLog.push(`⏸ Paused for safety: ${plan.reason}`);
                break;
              }
              if (plan.action === 'launch_app' && plan.appName) {
                const r = await shizukuBridge.executePhoneAction(settings.bridge, 'launch_app', { appName: plan.appName });
                stepLog.push(`${step}. Launch ${plan.appName} → ${r.summary}`);
              } else if (plan.action === 'tap' && typeof plan.x === 'number' && typeof plan.y === 'number') {
                const r = await shizukuBridge.executePhoneAction(settings.bridge, 'ui_action', { operation: 'tap', x: plan.x, y: plan.y });
                stepLog.push(`${step}. Tap (${plan.x},${plan.y}) [${plan.reason}] → ${r.summary}`);
              } else if (plan.action === 'type_text' && plan.text) {
                const r = await shizukuBridge.executePhoneAction(settings.bridge, 'ui_action', { operation: 'type_text', text: plan.text });
                stepLog.push(`${step}. Type "${plan.text}" → ${r.summary}`);
              } else if (plan.action === 'swipe') {
                const r = await shizukuBridge.executePhoneAction(settings.bridge, 'ui_action', {
                  operation: 'swipe',
                  x1: plan.x1 ?? 540,
                  y1: plan.y1 ?? 1600,
                  x2: plan.x2 ?? 540,
                  y2: plan.y2 ?? 600,
                });
                stepLog.push(`${step}. Swipe [${plan.reason}] → ${r.summary}`);
              } else if (plan.action === 'press_key' && plan.key) {
                const r = await shizukuBridge.executePhoneAction(settings.bridge, 'ui_action', { operation: 'press_key', key: plan.key });
                stepLog.push(`${step}. Key ${plan.key} → ${r.summary}`);
              } else if (plan.action === 'open_url' && plan.url) {
                const r = await shizukuBridge.executePhoneAction(settings.bridge, 'ui_action', { operation: 'open_url', url: plan.url });
                stepLog.push(`${step}. Open URL → ${r.summary}`);
              } else if (plan.action === 'device_control' && plan.deviceAction) {
                const r = await shizukuBridge.deviceControl(settings.bridge, plan.deviceAction);
                stepLog.push(`${step}. Device ${plan.deviceAction} → ${r.summary}`);
              } else if (plan.action === 'wait') {
                await new Promise((r) => setTimeout(r, 900));
                stepLog.push(`${step}. Waited for screen update.`);
              }
              await new Promise((r) => setTimeout(r, 750));
            }
            finalReply = `Multi-step execution log:\n${stepLog.join('\n')}`;
          }
          appendToolLog({
            prompt: text,
            toolName: res.toolName,
            confidence: res.confidence,
            latencyMs: res.latencyMs,
            engine: res.engine,
            status: 'executed',
            arguments: res.arguments,
            resultSummary: finalReply.slice(0, 120),
          });
        } else {
          if (res.needsCloudFallback && settings.hybridCloudEnabled && settings.cloudApiKey?.trim()) {
            const cloudRes = await cloudFallback.chat({
              apiKey: settings.cloudApiKey,
              model: settings.cloudModel || 'gemini-2.5-flash',
              prompt: text,
              memorySummary: memorySummary || undefined,
              recentMessages: messages,
            });
            if (cloudRes.ok) {
              finalReply = cloudRes.text;
            } else {
              finalReply = `${res.replyText}\n\n(Cloud fallback error: ${cloudRes.error})`;
            }
          }
          appendToolLog({
            prompt: text,
            toolName: res.toolName,
            confidence: res.confidence,
            latencyMs: res.latencyMs,
            engine: res.engine,
            status: res.needsCloudFallback ? 'fallback' : 'executed',
            arguments: res.arguments,
            resultSummary: finalReply.slice(0, 120),
          });
        }

        const assistantMsg: AgentMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: finalReply,
          timestamp: Date.now(),
          source: 'local-needle3',
          actionCard,
          pendingAction,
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
    [
      appendToolLog,
      attachedVision,
      handleVisionScanComplete,
      settings.bridge,
      settings.confidenceThreshold,
    ]
  );

  const handleConfirmPhoneAction = useCallback(
    async (messageId: string) => {
      const targetMsg = messages.find((m) => m.id === messageId);
      const pending = targetMsg?.pendingAction;
      if (!pending || pending.status !== 'pending') return;

      const execResult = await shizukuBridge.executePhoneAction(
        settings.bridge,
        pending.actionType,
        pending.arguments
      );

      if (pending.actionType === 'take_screenshot' && execResult.screenshotUrl) {
        const scan = await cactusClient.runMirage({
          imageUrl: execResult.screenshotUrl,
          presetId: execResult.simulated ? 'phonescreen' : 'custom',
          source: 'phone-screen',
          width: 1080,
          height: 1920,
        });
        handleVisionScanComplete(scan);
        setAttachedVision(scan);
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId && m.pendingAction
            ? {
                ...m,
                pendingAction: {
                  ...m.pendingAction,
                  status: 'executed',
                  executionSummary: execResult.summary,
                },
              }
            : m
        )
      );

      appendToolLog({
        prompt: pending.title,
        toolName: pending.actionType,
        confidence: targetMsg?.trace?.confidence ?? 0.9,
        latencyMs: targetMsg?.trace?.latencyMs ?? 12,
        engine: engineMode === 'wasm-live' ? 'wasm-live' : 'simulated-demo',
        status: 'confirmed',
        arguments: pending.arguments,
        resultSummary: execResult.summary,
      });
    },
    [appendToolLog, engineMode, handleVisionScanComplete, messages, settings.bridge]
  );

  const handleCancelPhoneAction = useCallback(
    (messageId: string) => {
      const targetMsg = messages.find((m) => m.id === messageId);
      const pending = targetMsg?.pendingAction;
      if (!pending || pending.status !== 'pending') return;

      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId && m.pendingAction
            ? {
                ...m,
                pendingAction: {
                  ...m.pendingAction,
                  status: 'cancelled',
                },
              }
            : m
        )
      );

      appendToolLog({
        prompt: pending.title,
        toolName: pending.actionType,
        confidence: targetMsg?.trace?.confidence ?? 0.9,
        latencyMs: 0,
        engine: engineMode === 'wasm-live' ? 'wasm-live' : 'simulated-demo',
        status: 'cancelled',
        arguments: pending.arguments,
        resultSummary: 'Cancelled by user before execution',
      });
    },
    [appendToolLog, engineMode, messages]
  );

  const handleRunWorkflow = useCallback(
    async (wf: AutomationWorkflow) => {
      setRunningWorkflowId(wf.id);
      const stepSummaries: string[] = [];
      let latestScreenshotUrl: string | null = null;
      let latestScreenshotSimulated = true;
      let latestOcrText = '';

      try {
        for (const step of wf.steps) {
          if (step.kind === 'take_screenshot') {
            const shot = await shizukuBridge.captureScreen(settings.bridge);
            latestScreenshotUrl = shot.screenshotUrl ?? null;
            latestScreenshotSimulated = shot.simulated;
            stepSummaries.push(
              shot.simulated ? 'Captured preview phone screen' : 'Captured live phone screen'
            );
          } else if (step.kind === 'mirage_ocr') {
            const imgUrl =
              latestScreenshotUrl ||
              (await shizukuBridge.captureScreen(settings.bridge)).screenshotUrl ||
              '';
            const scan = await cactusClient.runMirage({
              imageUrl: imgUrl,
              presetId: latestScreenshotSimulated ? 'phonescreen' : 'custom',
              source: 'phone-screen',
              width: 1080,
              height: 1920,
            });
            handleVisionScanComplete(scan);
            setAttachedVision(scan);
            latestOcrText = scan.ocrBlocks.map((b) => b.text).join(' · ');
            stepSummaries.push(
              `Mirage extracted ${scan.ocrBlocks.length} OCR blocks (${scan.objects.length} UI regions)`
            );
          } else if (step.kind === 'save_note') {
            const prefix = step.config.titlePrefix || wf.name;
            const body =
              latestOcrText ||
              step.config.body ||
              `Completed automation "${wf.name}" offline at ${new Date().toLocaleTimeString()}.`;
            const newNote: NoteItem = {
              id: `note-auto-${Date.now()}`,
              title: `${prefix} · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
              body,
              createdAt: Date.now(),
              tags: ['automation', 'offline'],
            };
            setNotes((prev) => [newNote, ...prev]);
            stepSummaries.push(`Saved note "${newNote.title}"`);
          } else if (step.kind === 'launch_app') {
            const appName = step.config.appName || 'Calendar';
            const res = await shizukuBridge.executePhoneAction(settings.bridge, 'launch_app', {
              appName,
            });
            stepSummaries.push(res.summary);
          } else if (step.kind === 'set_timer') {
            const durationSec = Math.max(5, Number(step.config.durationSec || 600));
            const label = step.config.label || wf.name;
            const now = Date.now();
            const newTimer: TimerItem = {
              id: `tm-auto-${now}`,
              label,
              durationSec,
              remainingSec: durationSec,
              status: 'running',
              createdAt: now,
              endsAt: now + durationSec * 1000,
            };
            setTimers((prev) => [newTimer, ...prev]);
            stepSummaries.push(`Started ${Math.round(durationSec / 60)}m timer "${label}"`);
          } else if (step.kind === 'send_message') {
            const recipient = step.config.recipient || 'Emergency Contact';
            const body = latestOcrText || step.config.body || `Automated update from ${wf.name}`;
            const res = await shizukuBridge.executePhoneAction(settings.bridge, 'send_message', {
              recipient,
              body,
            });
            stepSummaries.push(res.summary);
          }
        }

        const summaryText = stepSummaries.join(' → ');
        setAutomations((prev) =>
          prev.map((item) =>
            item.id === wf.id
              ? { ...item, lastRunAt: Date.now(), lastRunSummary: summaryText }
              : item
          )
        );

        appendToolLog({
          prompt: `Automation: ${wf.name}`,
          toolName: 'run_automation',
          confidence: 1,
          latencyMs: 24,
          engine: engineMode === 'wasm-live' ? 'wasm-live' : 'simulated-demo',
          status: 'executed',
          arguments: { workflowId: wf.id, trigger: wf.trigger, steps: wf.steps.length },
          resultSummary: summaryText,
        });

        setMessages((prev) => [
          ...prev,
          {
            id: `auto-msg-${Date.now()}`,
            role: 'assistant',
            text: `Ran automation "${wf.name}": ${summaryText}`,
            timestamp: Date.now(),
            source: 'automation',
          },
        ]);
      } finally {
        setRunningWorkflowId(null);
      }
    },
    [appendToolLog, engineMode, handleVisionScanComplete, settings.bridge]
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
        text: `Loaded Mirage scan (${scan.objects.length} objects, ${scan.ocrBlocks.length} OCR blocks). Ask a question about this capture or tap a quick action above to save a note, checklist, or expense.`,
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

  const handleTestBridge = useCallback(
    async (overrideUrl?: string, overrideToken?: string) => {
      setBridgeStatus('checking');
      const health = await shizukuBridge.testConnection({
        ...settings.bridge,
        url: overrideUrl ?? settings.bridge.url,
        secretToken: overrideToken ?? settings.bridge.secretToken,
      });
      setBridgeStatus(health.status);
      setBridgeMessage(health.message);
    },
    [settings.bridge]
  );

  const handleSyncTelegram = useCallback(
    async (nextTelegram: TelegramBotConfig) => {
      const result = await shizukuBridge.syncTelegramConfig(settings.bridge, nextTelegram);
      const updatedTelegram: TelegramBotConfig = {
        ...nextTelegram,
        syncStatus: result.status,
        syncMessage: result.message,
        lastSyncedAt: Date.now(),
      };
      setSettings((prev) => ({
        ...prev,
        telegram: updatedTelegram,
      }));
    },
    [settings.bridge]
  );

  const handleAddMedicalReport = useCallback(async (report: MedicalReportFile) => {
    await offlineStorage.saveMedicalReport(report);
    setMedicalReports((prev) => [report, ...prev]);
  }, []);

  const handleDeleteMedicalReport = useCallback(async (id: string) => {
    await offlineStorage.deleteMedicalReport(id);
    setMedicalReports((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleExportCsv = useCallback(() => {
    const csv = buildBackupCsv({
      toolLogs,
      visionRecords: visionHistory,
      notes,
    });
    triggerDownload(
      csv,
      `cactus-field-archive-${new Date().toISOString().slice(0, 10)}.csv`,
      'text/csv;charset=utf-8'
    );
  }, [notes, toolLogs, visionHistory]);

  const handleExportJson = useCallback(() => {
    const bundle = buildBackupJsonBundle({
      notes,
      checklists,
      structuredRecords: records,
      toolLogs,
      visionRecords: visionHistory,
      automations,
      iceCard,
      memories,
      userProfile,
      checkups,
    });
    triggerDownload(
      JSON.stringify(bundle, null, 2),
      `cactus-field-backup-${new Date().toISOString().slice(0, 10)}.json`,
      'application/json'
    );
  }, [automations, checklists, iceCard, notes, records, toolLogs, visionHistory]);

  const handleImportJson = useCallback((jsonText: string) => {
    try {
      const bundle = offlineStorage.parseImportBundle(jsonText);
      if (bundle.notes.length > 0) setNotes(bundle.notes);
      if (bundle.checklists.length > 0) setChecklists(bundle.checklists);
      if (bundle.structuredRecords.length > 0) setRecords(bundle.structuredRecords);
      if (bundle.toolLogs.length > 0) setToolLogs(bundle.toolLogs);
      if (bundle.visionRecords.length > 0) setVisionHistory(bundle.visionRecords);
      if (bundle.automations.length > 0) setAutomations(bundle.automations);
      setIceCard(bundle.iceCard);
      if (bundle.memories) setMemories(bundle.memories);
      if (bundle.userProfile) setUserProfile(bundle.userProfile);
      if (bundle.checkups) setCheckups(bundle.checkups);
      return {
        ok: true,
        message: `Restored ${bundle.notes.length} notes, ${bundle.toolLogs.length} tool logs, ${bundle.visionRecords.length} vision scans, and ICE Card.`,
      };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Failed to import JSON backup.',
      };
    }
  }, []);

  const activeTimerCount = timers.filter((t) => t.status === 'running').length;

  const showOnboarding = forceOnboarding || !userProfile.onboardingCompleted;

  return (
    <div className="min-h-dvh bg-[#09090B] text-zinc-100" data-accent={userProfile.accent}>
      <TopStatusBar
        activeTab={activeTab}
        isOnline={isOnline}
        engineMode={engineMode}
        bridgeStatus={bridgeStatus}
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
            automations={automations}
            runningWorkflowId={runningWorkflowId}
            attachedVision={attachedVision}
            engineMode={engineMode}
            bridgeStatus={bridgeStatus}
            isOnline={isOnline}
            settings={settings}
            userProfile={userProfile}
            memoriesCount={memories.length}
            isProcessing={isProcessing}
            askingGeminiId={askingGeminiId}
            onOpenMemories={() => setMemoriesOpen(true)}
            onSendPrompt={(text, source) => void handleSendPrompt(text, source)}
            onAskGemini={(id, prompt) => void handleAskGemini(id, prompt)}
            onConfirmPhoneAction={(id) => void handleConfirmPhoneAction(id)}
            onCancelPhoneAction={handleCancelPhoneAction}
            onToggleWorkflow={(id) =>
              setAutomations((prev) =>
                prev.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w))
              )
            }
            onRunWorkflow={(wf) => void handleRunWorkflow(wf)}
            onCreateWorkflow={(wf) => setAutomations((prev) => [wf, ...prev])}
            onDeleteWorkflow={(id) =>
              setAutomations((prev) => prev.filter((w) => w.id !== id))
            }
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
            bridgeConfig={settings.bridge}
            latestScan={latestScan}
            onScanComplete={handleVisionScanComplete}
            onSendToAgent={handleSendVisionToAgent}
          />
        )}

        {activeTab === 'emergency' && (
          <EmergencyTab
            emergencyNumber={userProfile.emergencyNumber || '112'}
            bridgeConfig={settings.bridge}
            iceCard={iceCard}
            onSaveIceCard={setIceCard}
            medicalReports={medicalReports}
            onAddMedicalReport={handleAddMedicalReport}
            onDeleteMedicalReport={handleDeleteMedicalReport}
            checkups={checkups}
            onSaveCheckup={(rec) => setCheckups((prev) => [rec, ...prev])}
            onDeleteCheckup={(id) => setCheckups((prev) => prev.filter((c) => c.id !== id))}
            fieldBookmarks={fieldBookmarks}
            onToggleFieldBookmark={(tipId) =>
              setFieldBookmarks((prev) =>
                prev.includes(tipId) ? prev.filter((id) => id !== tipId) : [...prev, tipId]
              )
            }
            initialTipId={requestedPlaybookId || requestedSurvivalChapterId}
          />
        )}

        {activeTab === 'system' && (
          <SystemTab
            engineMode={engineMode}
            models={models}
            settings={settings}
            userProfile={userProfile}
            bridgeStatus={bridgeStatus}
            bridgeMessage={bridgeMessage}
            isOnline={isOnline}
            toolLogsCount={toolLogs.length}
            visionRecordsCount={visionHistory.length}
            notesCount={notes.length}
            memoriesCount={memories.length}
            onUpdateUserProfile={setUserProfile}
            onRerunOnboarding={() => setForceOnboarding(true)}
            onVerifyCache={handleVerifyCache}
            onUpdateSettings={setSettings}
            onTestBridge={handleTestBridge}
            onSyncTelegram={handleSyncTelegram}
            onExportCsv={handleExportCsv}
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

      <MemoriesModal
        open={memoriesOpen}
        memories={memories}
        autoSaveEnabled={userProfile.autoSaveMemories}
        onToggleAutoSave={(enabled) =>
          setUserProfile((prev) => ({ ...prev, autoSaveMemories: enabled }))
        }
        onAddMemory={(content, category) =>
          setMemories((prev) => [
            {
              id: `mem-${Date.now()}`,
              content,
              category,
              createdAt: Date.now(),
              updatedAt: Date.now(),
              source: 'manual',
            },
            ...prev,
          ])
        }
        onUpdateMemory={(id, content, category) =>
          setMemories((prev) =>
            prev.map((m) =>
              m.id === id ? { ...m, content, category, updatedAt: Date.now() } : m
            )
          )
        }
        onDeleteMemory={(id) => setMemories((prev) => prev.filter((m) => m.id !== id))}
        onClose={() => setMemoriesOpen(false)}
      />

      {showOnboarding && !showSplash && (
        <OnboardingFlow
          profile={userProfile}
          iceCard={iceCard}
          onComplete={(nextProfile, nextIce) => {
            setUserProfile(nextProfile);
            if (nextIce) setIceCard(nextIce);
            setForceOnboarding(false);
            if (nextProfile.displayName) {
              setMessages((prev) =>
                prev.length === 1 && prev[0].id === 'msg-welcome'
                  ? [
                      {
                        ...prev[0],
                        text: `Hi ${nextProfile.displayName}. Everything runs privately offline on your device. Ask me to save notes, remember facts, start timers, toggle phone settings, or open emergency guides.`,
                      },
                    ]
                  : prev
              );
            }
          }}
        />
      )}

      <AnimatePresence>
        {showSplash && <LaunchSplash onComplete={handleSplashComplete} />}
      </AnimatePresence>
    </div>
  );
}
