import type {
  AppSettings,
  AutomationWorkflow,
  ChecklistItem,
  ExportBundle,
  IceMedicalCard,
  MedicalCheckupRecord,
  MedicalReportFile,
  MemoryItem,
  NoteItem,
  StructuredRecord,
  TimerItem,
  ToolExecutionLog,
  UserProfile,
  VisionScanResult,
} from '../types';

const DB_NAME = 'cactus-offline-db';
const DB_VERSION = 2;
const KV_STORE = 'kv';
const REPORTS_STORE = 'medical_reports';
const LS_PREFIX = 'cactus_offline_v2_';

export const DEFAULT_USER_PROFILE: UserProfile = {
  displayName: '',
  accent: 'emerald',
  emergencyNumber: '112',
  customInstructions: '',
  quickActions: ['Add Note', 'Set Timer', 'News', 'Screenshot', 'Toggle DND', 'Battery', 'Remember'],
  autoSaveMemories: true,
  onboardingCompleted: false,
};

export const DEFAULT_ICE_CARD: IceMedicalCard = {
  fullName: '',
  dateOfBirth: '',
  bloodGroup: '',
  allergies: '',
  medications: '',
  conditions: '',
  organDonor: false,
  contacts: [],
  updatedAt: 0,
};

export const DEFAULT_SETTINGS: AppSettings = {
  hybridCloudEnabled: false,
  cloudApiKey: '',
  cloudModel: 'gemini-2.5-flash',
  confidenceThreshold: 0.65,
  bridge: {
    url: 'http://127.0.0.1:8787',
    secretToken: '',
    autoApproveSafeActions: false,
  },
  telegram: {
    enabled: false,
    botToken: '',
    allowedChatIds: '',
    permissions: {
      allowCalls: false,
      allowMessages: false,
      allowScreenshots: true,
      allowAutomations: true,
    },
    syncStatus: 'unlinked',
  },
};

export const INITIAL_NOTES: NoteItem[] = [];

export const INITIAL_CHECKLISTS: ChecklistItem[] = [
  {
    id: 'cl-field-kit',
    title: 'Offline Go-Bag Checklist',
    createdAt: Date.now() - 3600_000,
    items: [
      { id: 'ci-1', text: 'Charged power bank & USB-C cable', done: false },
      { id: 'ci-2', text: 'First-aid gauze, tape & antiseptic wipes', done: false },
      { id: 'ci-3', text: '3L drinking water & purification tablets', done: false },
    ],
  },
];

export const INITIAL_AUTOMATIONS: AutomationWorkflow[] = [
  {
    id: 'auto-screen-ocr-note',
    name: 'Screenshot → Mirage OCR → Save Note',
    description:
      'Captures the active phone screen via Shizuku, extracts visible text with Mirage OCR, and saves a timestamped note offline.',
    enabled: true,
    trigger: 'manual',
    triggerValue: 'On demand',
    steps: [
      {
        id: 'st-1',
        kind: 'take_screenshot',
        label: 'Capture phone screen via Shizuku',
        config: {},
      },
      {
        id: 'st-2',
        kind: 'mirage_ocr',
        label: 'Run Mirage OCR & detection',
        config: {},
      },
      {
        id: 'st-3',
        kind: 'save_note',
        label: 'Save extracted OCR text as Note',
        config: { titlePrefix: 'Screen Capture OCR' },
      },
    ],
  },
  {
    id: 'auto-morning-routine',
    name: 'Morning Routine',
    description:
      'Launches Calendar via Shizuku bridge, starts a 15-minute focus timer, and logs a daily standup note.',
    enabled: true,
    trigger: 'schedule',
    triggerValue: '07:30 Daily',
    steps: [
      {
        id: 'st-m1',
        kind: 'launch_app',
        label: 'Launch Calendar app',
        config: { appName: 'Calendar' },
      },
      {
        id: 'st-m2',
        kind: 'set_timer',
        label: 'Start 15 min morning briefing timer',
        config: { label: 'Morning Briefing', durationSec: '900' },
      },
      {
        id: 'st-m3',
        kind: 'save_note',
        label: 'Log daily routine note',
        config: {
          titlePrefix: 'Morning Routine',
          body: 'Checked calendar, hydration & battery level.',
        },
      },
    ],
  },
  {
    id: 'auto-telegram-snap',
    name: 'Remote Screen Check (/snap)',
    description:
      'Triggered from an allowed Telegram Chat ID to capture a phone screenshot and run Mirage summary.',
    enabled: false,
    trigger: 'telegram',
    triggerValue: '/snap',
    steps: [
      {
        id: 'st-t1',
        kind: 'take_screenshot',
        label: 'Capture phone screen via Shizuku',
        config: {},
      },
      {
        id: 'st-t2',
        kind: 'mirage_ocr',
        label: 'Summarize visible notifications with Mirage',
        config: {},
      },
    ],
  },
];

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(KV_STORE)) {
          db.createObjectStore(KV_STORE);
        }
        if (!db.objectStoreNames.contains(REPORTS_STORE)) {
          db.createObjectStore(REPORTS_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbWrite(key: string, value: unknown): Promise<void> {
  try {
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
  } catch {
    // Quota or private mode
  }
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(KV_STORE, 'readwrite');
      tx.objectStore(KV_STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function lsRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(LS_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const offlineStorage = {
  loadUserProfile(): UserProfile {
    const stored = lsRead<Partial<UserProfile>>('user_profile', DEFAULT_USER_PROFILE);
    return {
      ...DEFAULT_USER_PROFILE,
      ...stored,
      quickActions:
        Array.isArray(stored.quickActions) && stored.quickActions.length > 0
          ? stored.quickActions
          : DEFAULT_USER_PROFILE.quickActions,
    };
  },
  saveUserProfile(profile: UserProfile): Promise<void> {
    return idbWrite('user_profile', profile);
  },

  loadMemories(): MemoryItem[] {
    return lsRead<MemoryItem[]>('memories', []);
  },
  saveMemories(memories: MemoryItem[]): Promise<void> {
    return idbWrite('memories', memories);
  },

  loadCheckups(): MedicalCheckupRecord[] {
    return lsRead<MedicalCheckupRecord[]>('medical_checkups', []);
  },
  saveCheckups(checkups: MedicalCheckupRecord[]): Promise<void> {
    return idbWrite('medical_checkups', checkups.slice(0, 50));
  },

  loadFieldBookmarks(): string[] {
    return lsRead<string[]>('field_bookmarks', []);
  },
  saveFieldBookmarks(ids: string[]): Promise<void> {
    return idbWrite('field_bookmarks', ids);
  },

  loadNotes(): NoteItem[] {
    return lsRead<NoteItem[]>('notes', INITIAL_NOTES);
  },
  saveNotes(notes: NoteItem[]): Promise<void> {
    return idbWrite('notes', notes);
  },

  loadChecklists(): ChecklistItem[] {
    return lsRead<ChecklistItem[]>('checklists', INITIAL_CHECKLISTS);
  },
  saveChecklists(checklists: ChecklistItem[]): Promise<void> {
    return idbWrite('checklists', checklists);
  },

  loadTimers(): TimerItem[] {
    return lsRead<TimerItem[]>('timers', []);
  },
  saveTimers(timers: TimerItem[]): Promise<void> {
    return idbWrite('timers', timers);
  },

  loadRecords(): StructuredRecord[] {
    return lsRead<StructuredRecord[]>('records', []);
  },
  saveRecords(records: StructuredRecord[]): Promise<void> {
    return idbWrite('records', records);
  },

  loadToolLogs(): ToolExecutionLog[] {
    return lsRead<ToolExecutionLog[]>('tool_logs', []);
  },
  saveToolLogs(logs: ToolExecutionLog[]): Promise<void> {
    return idbWrite('tool_logs', logs.slice(0, 200));
  },

  loadVisionHistory(): VisionScanResult[] {
    return lsRead<VisionScanResult[]>('vision_history', []);
  },
  saveVisionHistory(scans: VisionScanResult[]): Promise<void> {
    return idbWrite('vision_history', scans.slice(0, 20));
  },

  loadAutomations(): AutomationWorkflow[] {
    return lsRead<AutomationWorkflow[]>('automations', INITIAL_AUTOMATIONS);
  },
  saveAutomations(workflows: AutomationWorkflow[]): Promise<void> {
    return idbWrite('automations', workflows);
  },

  loadIceCard(): IceMedicalCard {
    return lsRead<IceMedicalCard>('ice_card', DEFAULT_ICE_CARD);
  },
  saveIceCard(card: IceMedicalCard): Promise<void> {
    return idbWrite('ice_card', card);
  },

  loadSurvivalBookmarks(): string[] {
    return lsRead<string[]>('survival_bookmarks', ['water-purification']);
  },
  saveSurvivalBookmarks(ids: string[]): Promise<void> {
    return idbWrite('survival_bookmarks', ids);
  },

  loadSurvivalChecklists(): Record<string, boolean> {
    return lsRead<Record<string, boolean>>('survival_checklists', {});
  },
  saveSurvivalChecklists(state: Record<string, boolean>): Promise<void> {
    return idbWrite('survival_checklists', state);
  },

  loadSettings(): AppSettings {
    const stored = lsRead<Partial<AppSettings>>('settings', DEFAULT_SETTINGS);
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      bridge: {
        ...DEFAULT_SETTINGS.bridge,
        ...(stored.bridge ?? {}),
      },
      telegram: {
        ...DEFAULT_SETTINGS.telegram,
        ...(stored.telegram ?? {}),
        permissions: {
          ...DEFAULT_SETTINGS.telegram.permissions,
          ...(stored.telegram?.permissions ?? {}),
        },
      },
    };
  },
  saveSettings(settings: AppSettings): Promise<void> {
    return idbWrite('settings', settings);
  },

  async loadMedicalReports(): Promise<MedicalReportFile[]> {
    const db = await openDb();
    if (!db) return lsRead<MedicalReportFile[]>('medical_reports_fallback', []);
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(REPORTS_STORE, 'readonly');
        const req = tx.objectStore(REPORTS_STORE).getAll();
        req.onsuccess = () => {
          const items = (req.result as MedicalReportFile[] | undefined) ?? [];
          resolve(items.sort((a, b) => b.uploadedAt - a.uploadedAt));
        };
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  },

  async saveMedicalReport(report: MedicalReportFile): Promise<void> {
    const db = await openDb();
    if (!db) {
      const curr = lsRead<MedicalReportFile[]>('medical_reports_fallback', []);
      try {
        localStorage.setItem(
          LS_PREFIX + 'medical_reports_fallback',
          JSON.stringify([report, ...curr])
        );
      } catch {
        // Ignore quota exceeded
      }
      return;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(REPORTS_STORE, 'readwrite');
        tx.objectStore(REPORTS_STORE).put(report);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  },

  async deleteMedicalReport(id: string): Promise<void> {
    const db = await openDb();
    if (!db) {
      const curr = lsRead<MedicalReportFile[]>('medical_reports_fallback', []);
      try {
        localStorage.setItem(
          LS_PREFIX + 'medical_reports_fallback',
          JSON.stringify(curr.filter((r) => r.id !== id))
        );
      } catch {
        // Ignore
      }
      return;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(REPORTS_STORE, 'readwrite');
        tx.objectStore(REPORTS_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  },

  parseImportBundle(jsonText: string): ExportBundle {
    const parsed = JSON.parse(jsonText) as Partial<ExportBundle>;
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid JSON backup file.');
    }
    if (
      !Array.isArray(parsed.notes) &&
      !parsed.iceCard &&
      !Array.isArray(parsed.toolLogs) &&
      !Array.isArray(parsed.memories)
    ) {
      throw new Error('Backup JSON must include notes, memories, tool logs, or an ICE card.');
    }
    return {
      schemaVersion: 2,
      exportedAt:
        typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      checklists: Array.isArray(parsed.checklists) ? parsed.checklists : [],
      structuredRecords: Array.isArray(parsed.structuredRecords) ? parsed.structuredRecords : [],
      toolLogs: Array.isArray(parsed.toolLogs) ? parsed.toolLogs : [],
      visionRecords: Array.isArray(parsed.visionRecords) ? parsed.visionRecords : [],
      automations: Array.isArray(parsed.automations) ? parsed.automations : [],
      iceCard:
        parsed.iceCard && typeof parsed.iceCard === 'object' ? parsed.iceCard : DEFAULT_ICE_CARD,
      memories: Array.isArray(parsed.memories) ? parsed.memories : undefined,
      userProfile:
        parsed.userProfile && typeof parsed.userProfile === 'object'
          ? { ...DEFAULT_USER_PROFILE, ...parsed.userProfile }
          : undefined,
      checkups: Array.isArray(parsed.checkups) ? parsed.checkups : undefined,
    };
  },
};
