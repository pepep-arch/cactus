export type AppTab = 'agent' | 'vision' | 'emergency' | 'system';

export type EngineMode = 'initializing' | 'wasm-live' | 'simulated-demo';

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
}

export interface ToolExecutionTrace {
  toolName: string;
  confidence: number;
  arguments: Record<string, unknown>;
  latencyMs: number;
  engine: 'wasm-live' | 'simulated-demo';
  needsCloudFallback: boolean;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  source?: 'local-needle3' | 'cloud-gemini' | 'voice-whistle';
  trace?: ToolExecutionTrace;
  attachedVision?: VisionScanResult;
  actionCard?:
    | { type: 'note'; noteId: string; title: string; body: string }
    | { type: 'checklist'; checklistId: string; title: string; items: ChecklistEntry[] }
    | { type: 'timer'; timerId: string; label: string; durationSec: number }
    | { type: 'math'; expression: string; result: string; detail: string }
    | { type: 'structured'; record: StructuredRecord }
    | { type: 'cross_tab'; targetTab: AppTab; playbookId?: string; summary: string };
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
  summary: string;
  callEmergencyNote: string;
  keywords: string[];
  hasCprMetronome?: boolean;
  steps: EmergencyPlaybookStep[];
  doNot: string[];
}

export interface AppSettings {
  hybridCloudEnabled: boolean;
  confidenceThreshold: number;
}

export interface ExportBundle {
  schemaVersion: 1;
  exportedAt: string;
  notes: NoteItem[];
  checklists: ChecklistItem[];
  structuredRecords: StructuredRecord[];
  iceCard: IceMedicalCard;
}
