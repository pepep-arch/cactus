import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBackupCsv, buildBackupJsonBundle, escapeCsvCell } from './archiveExport';
import { DEFAULT_ICE_CARD } from '../services/storage';

test('escapeCsvCell neutralizes spreadsheet formula injection and quotes commas/newlines', () => {
  assert.equal(escapeCsvCell('=SUM(A1:A5)'), "'=SUM(A1:A5)");
  assert.equal(escapeCsvCell('+cmd|calc'), "'+cmd|calc");
  assert.equal(escapeCsvCell('milk, eggs, "bread"'), '"milk, eggs, ""bread"""');
  assert.equal(escapeCsvCell('plain note'), 'plain note');
});

test('buildBackupCsv compiles tool logs, vision JSON records, and quick notes cleanly', () => {
  const csv = buildBackupCsv({
    toolLogs: [
      {
        id: 'log-1',
        timestamp: 1700000000000,
        prompt: 'Set timer 2 min',
        toolName: 'set_timer',
        confidence: 0.95,
        latencyMs: 140,
        engine: 'simulated-demo',
        status: 'executed',
        arguments: { durationSec: 120 },
        resultSummary: 'Timer started',
      },
    ],
    visionRecords: [
      {
        id: 'scan-1',
        timestamp: 1700000001000,
        imageUrl: '/sample.jpg',
        sceneSummary: 'Desk with coffee mug',
        objects: [],
        ocrBlocks: [],
        inferenceMs: 210,
        engine: 'simulated-demo',
        sanitizedTokensCount: 1,
        rawJson: '{"sceneSummary":"Desk with coffee mug"}',
        source: 'phone-screen',
      },
    ],
    notes: [
      {
        id: 'note-1',
        title: 'Gate Code',
        body: '=4829',
        createdAt: 1700000002000,
        tags: ['home'],
      },
    ],
  });

  const lines = csv.split('\r\n');
  assert.equal(lines.length, 4);
  assert.ok(lines[0].startsWith('record_type,id,timestamp_iso'));
  assert.ok(lines[1].includes('tool_execution_log'));
  assert.ok(lines[2].includes('vision_scan_json'));
  assert.ok(lines[3].includes("'=4829"));
});

test('buildBackupJsonBundle compiles schemaVersion 2 archive without errors', () => {
  const bundle = buildBackupJsonBundle({
    notes: [],
    checklists: [],
    structuredRecords: [],
    toolLogs: [],
    visionRecords: [],
    automations: [],
    iceCard: DEFAULT_ICE_CARD,
  });
  assert.equal(bundle.schemaVersion, 2);
  assert.ok(Array.isArray(bundle.toolLogs));
  assert.ok(Array.isArray(bundle.visionRecords));
});
