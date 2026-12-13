import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateSafeMath,
  tryUnitConversion,
  parseDurationSeconds,
  runNeedleToolRouter,
} from './registry';
import { matchEmergencyIntent } from '../data/emergencyPlaybooks';

test('evaluateSafeMath computes arithmetic safely without eval', () => {
  assert.equal(evaluateSafeMath('12 * (4 + 6) / 3'), 40);
  assert.equal(evaluateSafeMath('14.50 + 4.50'), 19);
  assert.equal(evaluateSafeMath('10 / 0'), null);
  assert.equal(evaluateSafeMath('process.exit(1)'), null);
});

test('tryUnitConversion converts common units accurately', () => {
  const kmToMi = tryUnitConversion('10 km to miles');
  assert.ok(kmToMi);
  assert.equal(kmToMi.result, '6.21 mi');

  const cToF = tryUnitConversion('100 c to f');
  assert.ok(cToF);
  assert.equal(cToF.result, '212 °F');
});

test('parseDurationSeconds parses hours, minutes, and seconds', () => {
  assert.equal(parseDurationSeconds('Set timer for 2 minutes'), 120);
  assert.equal(parseDurationSeconds('1h 30m countdown'), 5400);
  assert.equal(parseDurationSeconds('45 seconds'), 45);
});

test('Needle 3 router dispatches notes, checklists, timers, expenses, and low-confidence fallback', () => {
  const note = runNeedleToolRouter('Add note: Gate code is 4829');
  assert.equal(note.toolName, 'create_note');
  assert.ok(note.confidence >= 0.9);
  assert.equal(note.needsCloudFallback, false);

  const checklist = runNeedleToolRouter('Create shopping list: milk, eggs, and batteries');
  assert.equal(checklist.toolName, 'create_checklist');
  assert.deepEqual(checklist.arguments.items, ['milk', 'eggs', 'batteries']);

  const timer = runNeedleToolRouter('Set a timer for 3 minutes for tea');
  assert.equal(timer.toolName, 'set_timer');
  assert.equal(timer.arguments.durationSec, 180);

  const expense = runNeedleToolRouter('Spent $14.50 on lunch at Daily Grind');
  assert.equal(expense.toolName, 'extract_structured');
  assert.equal(expense.arguments.kind, 'expense');

  const unknown = runNeedleToolRouter('Explain quantum decoherence in superconducting qubits');
  assert.equal(unknown.toolName, 'local_fallback');
  assert.equal(unknown.needsCloudFallback, true);
});

test('Emergency deterministic voice router matches playbooks and SOS triggers with 0ms fallback', () => {
  assert.equal(matchEmergencyIntent('Someone is choking').type, 'playbook');
  const choking = matchEmergencyIntent('Someone is choking');
  if (choking.type === 'playbook') {
    assert.equal(choking.playbookId, 'choking');
  }
  assert.equal(matchEmergencyIntent('Trigger SOS siren now').type, 'siren');
  assert.equal(matchEmergencyIntent('Show my ICE medical card').type, 'ice_card');
});
