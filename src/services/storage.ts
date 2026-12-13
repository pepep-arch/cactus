import type {
  AppSettings,
  ChecklistItem,
  ExportBundle,
  IceMedicalCard,
  NoteItem,
  StructuredRecord,
  TimerItem,
} from '../types';

const DB_NAME = 'cactus-offline-db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const LS_PREFIX = 'cactus_offline_v1_';

export const DEFAULT_ICE_CARD: IceMedicalCard = {
  fullName: 'Alex Morgan',
  dateOfBirth: '1991-04-18',
  bloodGroup: 'O+',
  allergies: 'Penicillin, Peanuts',
  medications: 'Albuterol inhaler (as needed)',
  conditions: 'Mild Exercise-Induced Asthma',
  organDonor: true,
  contacts: [
    {
      id: 'ice-c1',
      name: 'Sam Morgan',
      relation: 'Spouse',
      phone: '+1 555-0148',
    },
    {
      id: 'ice-c2',
      name: 'Dr. Priya Nair',
      relation: 'Primary Care',
      phone: '+1 555-0192',
    },
  ],
  updatedAt: Date.now(),
};

export const DEFAULT_SETTINGS: AppSettings = {
  hybridCloudEnabled: false,
  confidenceThreshold: 0.65,
};

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-welcome',
    title: 'Offline Go-Bag Check',
    body: 'Power bank charged to 100%, spare USB-C cable, headlamp batteries, and printed emergency phone sheet packed.',
    createdAt: Date.now() - 3600_000 * 5,
    tags: ['offline', 'gear'],
  },
];

export const INITIAL_CHECKLISTS: ChecklistItem[] = [
  {
    id: 'cl-travel',
    title: 'Field Kit Checklist',
    createdAt: Date.now() - 3600_000 * 3,
    items: [
      { id: 'ci-1', text: 'Offline maps downloaded', done: true },
      { id: 'ci-2', text: 'First-aid gauze & antiseptic wipes', done: false },
      { id: 'ci-3', text: '20,000 mAh battery pack', done: false },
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
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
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
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(value, key);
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

  loadIceCard(): IceMedicalCard {
    return lsRead<IceMedicalCard>('ice_card', DEFAULT_ICE_CARD);
  },
  saveIceCard(card: IceMedicalCard): Promise<void> {
    return idbWrite('ice_card', card);
  },

  loadSettings(): AppSettings {
    return lsRead<AppSettings>('settings', DEFAULT_SETTINGS);
  },
  saveSettings(settings: AppSettings): Promise<void> {
    return idbWrite('settings', settings);
  },

  createExportBundle(data: {
    notes: NoteItem[];
    checklists: ChecklistItem[];
    structuredRecords: StructuredRecord[];
    iceCard: IceMedicalCard;
  }): ExportBundle {
    return {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      ...data,
    };
  },

  parseImportBundle(jsonText: string): ExportBundle {
    const parsed = JSON.parse(jsonText) as Partial<ExportBundle>;
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid JSON backup file.');
    }
    if (!Array.isArray(parsed.notes) && !parsed.iceCard) {
      throw new Error('Backup JSON must include notes or an ICE Medical Card.');
    }
    return {
      schemaVersion: 1,
      exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      checklists: Array.isArray(parsed.checklists) ? parsed.checklists : [],
      structuredRecords: Array.isArray(parsed.structuredRecords) ? parsed.structuredRecords : [],
      iceCard: parsed.iceCard && typeof parsed.iceCard === 'object' ? parsed.iceCard : DEFAULT_ICE_CARD,
    };
  },
};
