import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeModelJson, parseSanitizedJson } from './jsonSanitizer';

test('replaces bare -nan, NaN, Infinity, and -Infinity with null', () => {
  const raw = '{"score": -nan, "depth": Infinity, "min": -Infinity, "alt": NaN, "ok": 0.94}';
  const { data, replacedCount } = parseSanitizedJson<Record<string, number | null>>(raw);
  assert.equal(replacedCount, 4);
  assert.deepEqual(data, {
    score: null,
    depth: null,
    min: null,
    alt: null,
    ok: 0.94,
  });
});

test('replaces invalid tokens inside nested arrays without touching string literals', () => {
  const raw =
    '{"label":"Infinity pool -nan demo","bbox":[0.1,-nan,Infinity,0.5],"note":"Contains \\"NaN\\" text"}';
  const { data, replacedCount } = parseSanitizedJson<{
    label: string;
    bbox: Array<number | null>;
    note: string;
  }>(raw);
  assert.equal(replacedCount, 2);
  assert.equal(data.label, 'Infinity pool -nan demo');
  assert.equal(data.note, 'Contains "NaN" text');
  assert.deepEqual(data.bbox, [0.1, null, null, 0.5]);
});

test('leaves valid JSON untouched with zero replacements', () => {
  const raw = '{"objects":[{"label":"mug","confidence":0.92}]}';
  const res = sanitizeModelJson(raw);
  assert.equal(res.replacedCount, 0);
  assert.equal(res.sanitized, raw);
});
