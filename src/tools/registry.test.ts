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

test('Needle 3 router recognizes all 5 elevated Shizuku phone-control tools with confirmation flags', () => {
  const shot = runNeedleToolRouter('Take a screenshot');
  assert.equal(shot.toolName, 'take_screenshot');
  assert.equal(shot.requiresConfirmation, true);
  assert.equal(shot.phoneAction?.isSafeAction, true);

  const call = runNeedleToolRouter('Call Sam Morgan');
  assert.equal(call.toolName, 'place_call');
  assert.equal(call.requiresConfirmation, true);
  assert.equal(call.phoneAction?.isSafeAction, false);

  const msg = runNeedleToolRouter('Send message to Priya: On my way now');
  assert.equal(msg.toolName, 'send_message');
  assert.equal(msg.requiresConfirmation, true);
  assert.equal(msg.arguments.recipient, 'Priya');

  const launch = runNeedleToolRouter('Launch Maps');
  assert.equal(launch.toolName, 'launch_app');
  assert.equal(launch.requiresConfirmation, true);
  assert.equal(launch.arguments.appName, 'Maps');

  const ui = runNeedleToolRouter('Tap Join button');
  assert.equal(ui.toolName, 'ui_action');
  assert.equal(ui.requiresConfirmation, true);
  assert.equal(ui.arguments.operation, 'tap');
});

test('Emergency deterministic voice router matches expanded playbooks and SOS triggers', () => {
  const choking = matchEmergencyIntent('Someone is choking');
  assert.equal(choking.type, 'playbook');
  if (choking.type === 'playbook') {
    assert.equal(choking.playbookId, 'choking');
  }
  const snake = matchEmergencyIntent('Snake bite on leg');
  assert.equal(snake.type, 'playbook');
  if (snake.type === 'playbook') {
    assert.equal(snake.playbookId, 'snake_bite');
  }
  const allergy = matchEmergencyIntent('Severe allergic reaction swelling');
  assert.equal(allergy.type, 'playbook');
  if (allergy.type === 'playbook') {
    assert.equal(allergy.playbookId, 'allergic_reaction');
  }
  assert.equal(matchEmergencyIntent('Trigger SOS siren now').type, 'siren');
  assert.equal(matchEmergencyIntent('Show my ICE medical card').type, 'ice_card');
});
