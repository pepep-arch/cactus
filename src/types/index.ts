export type AppTab = 'agent' | 'vision' | 'emergency' | 'system';

export type EngineMode = 'initializing' | 'wasm-live' | 'simulated-demo';

export type BridgeConnectionStatus = 'disconnected' | 'checking' | 'connected' | 'simulated';

export type AccentTheme = 'emerald' | 'cyan' | 'amber' | 'violet' | 'rose';

export type MemoryCategory = 'Personal' | 'Preferences' | 'Projects' | 'Routines';

export interface MemoryItem {
  id: string;
  content: string;
  category: MemoryCategory;
  createdAt: number;
  updatedAt: number;
  source: 'auto' | 'manual';
}

export interface UserProfile {
  displayName: string;
  accent: AccentTheme;
  emergencyNumber: string;
  customInstructions: string;
  quickActions: string[];
  autoSaveMemories: boolean;
  onboardingCompleted: boolean;
}

export interface ModelAssetInfo {
  id: 'cactus-wasm' | 'mirage' | 'whistle' | 'needle3';
  name: string;
  filename: string;
  path: string;
  role: string;
  expectedSizeMB: number;
  status: 'checking' | 'ready' | 'simulated' | 'cached' | 'missing';
  cachedInSW: boolean;
  actualBytes?: number;
}

export interface NoteItem {
  id: string;
  title: string;
  body: string;
  createdAt: number;
  tags: string[];
}

export interface ChecklistEntry {
  id: string;
  text: string;
  done: boolean;
}

export interface ChecklistItem {
  id: string;
  title: string;
  items: ChecklistEntry[];
  createdAt: number;
}

export interface TimerItem {
  id: string;
  label: string;
  durationSec: number;
  remainingSec: number;
  status: 'running' | 'paused' | 'done';
  createdAt: number;
  endsAt: number;
}

export interface StructuredRecord {
  id: string;
  kind: 'task' | 'expense';
  title: string;
  createdAt: number;
  payload: Record<string, unknown>;
}

export interface BoundingBox {
  id: string;
  label: string;
  confidence: number;
  /** Normalized 0..1 coordinates [x, y, width, height] */
  bbox: [number, number, number, number];
  /** Normalized polygon points [[x, y], ...] for segmentation mask */
  polygon: Array<[number, number]>;
  color: string;
}

export interface OcrBlock {
  id: string;
  text: string;
  confidence: number;
  /** Normalized 0..1 coordinates [x, y, width, height] */
  bbox: [number, number, number, number];
}

export interface VisionScanResult {
  id: string;
  timestamp: number;
  imageUrl: string;
  sceneSummary: string;
  objects: BoundingBox[];
  ocrBlocks: OcrBlock[];
  inferenceMs: number;
  engine: 'wasm-live' | 'simulated-demo';
  sanitizedTokensCount: number;
  rawJson: string;
  source?: 'camera' | 'gallery' | 'sample' | 'phone-screen';
}

export interface ToolExecutionTrace {
  toolName: string;
  confidence: number;
  arguments: Record<string, unknown>;
  latencyMs: number;
  engine: 'wasm-live' | 'simulated-demo';
  needsCloudFallback: boolean;
}

export interface ToolExecutionLog {
  id: string;
  timestamp: number;
  prompt: string;
  toolName: string;
  confidence: number;
  latencyMs: number;
  engine: 'wasm-live' | 'simulated-demo';
  status: 'executed' | 'confirmed' | 'cancelled' | 'fallback';
  arguments: Record<string, unknown>;
  resultSummary: string;
}

export type PhoneControlActionType =
  | 'take_screenshot'
  | 'place_call'
  | 'send_message'
  | 'launch_app'
  | 'ui_action'
  | 'device_control';

export interface PendingPhoneAction {
  id: string;
  actionType: PhoneControlActionType;
  title: string;
  description: string;
  isSafeAction: boolean;
  arguments: Record<string, unknown>;
  status: 'pending' | 'executed' | 'cancelled';
  executionSummary?: string;
}

export type AutomationTriggerType = 'manual' | 'schedule' | 'telegram';

export type AutomationStepKind =
  | 'take_screenshot'
  | 'mirage_ocr'
  | 'save_note'
  | 'launch_app'
  | 'set_timer'
  | 'send_message';

export interface AutomationStep {
  id: string;
  kind: AutomationStepKind;
  label: string;
  config: Record<string, string>;
}

export interface AutomationWorkflow {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  trigger: AutomationTriggerType;
  triggerValue: string;
  steps: AutomationStep[];
  lastRunAt?: number;
  lastRunSummary?: string;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  source?: 'local-needle3' | 'cloud-gemini' | 'voice-whistle' | 'automation';
  trace?: ToolExecutionTrace;
  attachedVision?: VisionScanResult;
  pendingAction?: PendingPhoneAction;
  actionCard?:
    | { type: 'note'; noteId: string; title: string; body: string }
    | { type: 'checklist'; checklistId: string; title: string; items: ChecklistEntry[] }
    | { type: 'timer'; timerId: string; label: string; durationSec: number }
    | { type: 'math'; expression: string; result: string; detail: string }
    | { type: 'structured'; record: StructuredRecord }
    | { type: 'memory'; memoryId: string; content: string; category: MemoryCategory }
    | {
        type: 'cross_tab';
        targetTab: AppTab;
        playbookId?: string;
        survivalChapterId?: string;
        summary: string;
      };
}

export interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
}

export interface IceMedicalCard {
  fullName: string;
  dateOfBirth: string;
  bloodGroup: string;
  allergies: string;
  medications: string;
  conditions: string;
  organDonor: boolean;
  contacts: EmergencyContact[];
  updatedAt: number;
}

export interface MedicalReportFile {
  id: string;
  label: string;
  category: 'Prescription' | 'Lab Result' | 'Scan / Imaging' | 'Vaccination' | 'Other';
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  uploadedAt: number;
}

export interface EmergencyPlaybookStep {
  id: string;
  instruction: string;
  detail: string;
  critical?: boolean;
}

export interface EmergencyPlaybook {
  id: string;
  title: string;
  category: 'Medical' | 'Trauma' | 'Environmental' | 'Hazard';
  urgency: 'Immediate' | 'High';
  sourceAttribution: string;
  summary: string;
  callEmergencyNote: string;
  keywords: string[];
  hasCprMetronome?: boolean;
  steps: EmergencyPlaybookStep[];
  doNot: string[];
}

export type FieldLibraryCategory =
  | 'Immediate Life-Saving'
  | 'Medical Checkup & Triage'
  | 'Trauma & Wounds'
  | 'Bites, Stings & Toxins'
  | 'Environmental & Heat/Cold'
  | 'Water & Sanitation'
  | 'Shelter & Fire'
  | 'Navigation & Signaling'
  | 'Natural Disasters'
  | 'Grid-Down & Home Prep';

export type FieldDiagramId =
  | 'cpr'
  | 'bleeding'
  | 'choking'
  | 'snakebite'
  | 'burns'
  | 'earthquake';

export interface FieldTipStep {
  text: string;
  timerSec?: number;
  critical?: boolean;
}

export interface FieldTip {
  id: string;
  title: string;
  category: FieldLibraryCategory;
  severity: 'Critical' | 'High' | 'Standard';
  sourceBadge: string;
  summary: string;
  steps: FieldTipStep[];
  doNot: string[];
  diagramId?: FieldDiagramId;
  featuredOrder?: number;
  hasCprMetronome?: boolean;
  keywords: string[];
}

export interface MedicalCheckupRecord {
  id: string;
  timestamp: number;
  patientName: string;
  abcde: {
    airway: string;
    breathingRate: string;
    circulationPulse: string;
    disabilityAvpu: string;
    exposureTemp: string;
  };
  sample: {
    symptoms: string;
    allergies: string;
    medications: string;
    pastHistory: string;
    lastIntake: string;
    events: string;
  };
  redFlags: string[];
  summary: string;
}

export type SurvivalCategory =
  | 'Water'
  | 'Shelter & Weather'
  | 'Signaling'
  | 'Grid-Down'
  | 'Field Care';

export type SurvivalDiagramId =
  | 'water-filter'
  | 'shelter-flood'
  | 'morse-compass'
  | 'grid-down-kit'
  | 'splint-sling';

export interface SurvivalKeyFact {
  label: string;
  value: string;
}

export interface SurvivalStep {
  id: string;
  title: string;
  detail: string;
}

export interface SurvivalChecklistItem {
  id: string;
  text: string;
  group?: string;
}

export interface SurvivalChapter {
  id: string;
  title: string;
  shortTitle: string;
  category: SurvivalCategory;
  sourceAttribution: string;
  summary: string;
  diagramId: SurvivalDiagramId;
  hasMorseSosTrigger?: boolean;
  keywords: string[];
  keyFacts: SurvivalKeyFact[];
  steps: SurvivalStep[];
  checklistTitle: string;
  checklist: SurvivalChecklistItem[];
  doList: string[];
  doNotList: string[];
}

export interface BridgeConfig {
  url: string;
  secretToken: string;
  autoApproveSafeActions: boolean;
}

export interface TelegramPermissions {
  allowCalls: boolean;
  allowMessages: boolean;
  allowScreenshots: boolean;
  allowAutomations: boolean;
}

export interface TelegramBotConfig {
  enabled: boolean;
  botToken: string;
  allowedChatIds: string;
  permissions: TelegramPermissions;
  lastSyncedAt?: number;
  syncStatus: 'unlinked' | 'synced-live' | 'synced-simulated' | 'error';
  syncMessage?: string;
}

export interface AppSettings {
  hybridCloudEnabled: boolean;
  cloudApiKey: string;
  cloudModel: string;
  confidenceThreshold: number;
  bridge: BridgeConfig;
  telegram: TelegramBotConfig;
}

export interface ExportBundle {
  schemaVersion: 2;
  exportedAt: string;
  notes: NoteItem[];
  checklists: ChecklistItem[];
  structuredRecords: StructuredRecord[];
  toolLogs: ToolExecutionLog[];
  visionRecords: VisionScanResult[];
  automations: AutomationWorkflow[];
  iceCard: IceMedicalCard;
  memories?: MemoryItem[];
  userProfile?: UserProfile;
  checkups?: MedicalCheckupRecord[];
}
