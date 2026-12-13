import type {
  AutomationWorkflow,
  ChecklistItem,
  ExportBundle,
  IceMedicalCard,
  MedicalCheckupRecord,
  MemoryItem,
  NoteItem,
  StructuredRecord,
  ToolExecutionLog,
  UserProfile,
  VisionScanResult,
} from '../types';

export interface ArchiveInput {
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

export function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildBackupCsv(input: {
  toolLogs: ToolExecutionLog[];
  visionRecords: VisionScanResult[];
  notes: NoteItem[];
}): string {
  const header = [
    'record_type',
    'id',
    'timestamp_iso',
    'title_or_tool',
    'status_or_confidence',
    'summary_or_body',
    'structured_json',
  ];

  const rows: string[][] = [header];

  for (const log of input.toolLogs) {
    rows.push([
      'tool_execution_log',
      log.id,
      new Date(log.timestamp).toISOString(),
      log.toolName,
      `${log.status} (${Math.round(log.confidence * 100)}%, ${log.latencyMs}ms)`,
      `${log.prompt} => ${log.resultSummary}`,
      JSON.stringify(log.arguments),
    ]);
  }

  for (const scan of input.visionRecords) {
    rows.push([
      'vision_scan_json',
      scan.id,
      new Date(scan.timestamp).toISOString(),
      `mirage_${scan.source ?? 'scan'}`,
      `${scan.objects.length} objects / ${scan.ocrBlocks.length} OCR (${scan.inferenceMs}ms)`,
      scan.sceneSummary,
      scan.rawJson.replace(/\s+/g, ' '),
    ]);
  }

  for (const note of input.notes) {
    rows.push([
      'quick_note',
      note.id,
      new Date(note.createdAt).toISOString(),
      note.title,
      note.tags.join(';'),
      note.body,
      JSON.stringify({ title: note.title, tags: note.tags }),
    ]);
  }

  return rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
}

export function buildBackupJsonBundle(input: ArchiveInput): ExportBundle {
  return {
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    notes: input.notes,
    checklists: input.checklists,
    structuredRecords: input.structuredRecords,
    toolLogs: input.toolLogs,
    visionRecords: input.visionRecords.map((scan) => ({
      ...scan,
      imageUrl:
        scan.imageUrl.startsWith('data:') && scan.imageUrl.length > 64000
          ? '[inline-image-omitted-for-compact-archive]'
          : scan.imageUrl,
    })),
    automations: input.automations,
    iceCard: input.iceCard,
    ...(input.memories ? { memories: input.memories } : {}),
    ...(input.userProfile ? { userProfile: input.userProfile } : {}),
    ...(input.checkups ? { checkups: input.checkups } : {}),
  };
}
