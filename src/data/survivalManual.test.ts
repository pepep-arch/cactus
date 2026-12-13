import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SURVIVAL_CHAPTERS,
  matchSurvivalIntent,
  searchSurvivalChapters,
} from './survivalManual';
import { runNeedleToolRouter } from '../tools/registry';

test('SURVIVAL_CHAPTERS ships all 5 offline field survival chapters with key details', () => {
  assert.equal(SURVIVAL_CHAPTERS.length, 5);

  const water = SURVIVAL_CHAPTERS.find((c) => c.id === 'water-purification');
  assert.ok(water);
  assert.ok(
    water.keyFacts.some((f) => f.value.includes('6 tsp sugar') && f.value.includes('1/2 tsp salt'))
  );

  const signaling = SURVIVAL_CHAPTERS.find((c) => c.id === 'signaling-navigation');
  assert.ok(signaling);
  assert.equal(signaling.hasMorseSosTrigger, true);

  const gridDown = SURVIVAL_CHAPTERS.find((c) => c.id === 'grid-down-outage');
  assert.ok(gridDown);
  assert.ok(gridDown.checklist.length >= 8);
});

test('matchSurvivalIntent routes spoken survival queries deterministically', () => {
  assert.equal(matchSurvivalIntent('how to purify water')?.chapterId, 'water-purification');
  assert.equal(matchSurvivalIntent('ORS recipe')?.chapterId, 'water-purification');
  assert.equal(matchSurvivalIntent('Morse code SOS')?.chapterId, 'signaling-navigation');
  assert.equal(matchSurvivalIntent('72-hour go-bag checklist')?.chapterId, 'grid-down-outage');
  assert.equal(matchSurvivalIntent('cyclone flood safety')?.chapterId, 'shelter-weather');
  assert.equal(matchSurvivalIntent('improvised splint and wound irrigation')?.chapterId, 'field-care-hygiene');
  assert.equal(matchSurvivalIntent('completely unrelated hello'), null);
});

test('searchSurvivalChapters filters by text, category, and bookmarks', () => {
  const orsHits = searchSurvivalChapters('ORS', 'All', []);
  assert.ok(orsHits.length >= 1);
  assert.equal(orsHits[0].id, 'water-purification');

  const sodisHits = searchSurvivalChapters('SODIS', 'All', []);
  assert.equal(sodisHits.length, 1);
  assert.equal(sodisHits[0].id, 'water-purification');

  const bookmarkedOnly = searchSurvivalChapters('', 'Bookmarked', ['grid-down-outage']);
  assert.equal(bookmarkedOnly.length, 1);
  assert.equal(bookmarkedOnly[0].id, 'grid-down-outage');
});

test('Needle 3 router jumps straight to Survival Manual chapters without AI generation', () => {
  const waterRoute = runNeedleToolRouter('how to purify water with SODIS');
  assert.equal(waterRoute.toolName, 'cross_tab_action');
  assert.equal(waterRoute.arguments.targetTab, 'emergency');
  assert.equal(waterRoute.arguments.survivalChapterId, 'water-purification');

  const morseRoute = runNeedleToolRouter('show Morse code SOS');
  assert.equal(morseRoute.toolName, 'cross_tab_action');
  assert.equal(morseRoute.arguments.targetTab, 'emergency');
  assert.equal(morseRoute.arguments.survivalChapterId, 'signaling-navigation');
});
