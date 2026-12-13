import test from 'node:test';
import assert from 'node:assert/strict';
import { encodePlusCode, formatCoordinates } from './openLocationCode';

test('encodes known reference coordinates accurately', () => {
  // Mountain View (37.4219983, -122.084 -> 849VCWC8+QC; 37.4220, -122.0841 -> 849VCWC8+R9)
  assert.equal(encodePlusCode(37.4219983, -122.084, 10), '849VCWC8+QC');
  assert.equal(encodePlusCode(37.422, -122.0841, 10), '849VCWC8+R9');
  // Central London (Trafalgar Square area)
  assert.equal(encodePlusCode(51.5074, -0.1278, 10), '9C3XGV4C+XV');
  // 11-character high-precision Plus Code
  assert.equal(encodePlusCode(37.4219983, -122.084, 11).length, 12); // 11 chars + '+'
  assert.ok(encodePlusCode(37.4219983, -122.084, 11).startsWith('849VCWC8+QC'));
});

test('handles boundary latitudes and wrapped longitudes', () => {
  const northPole = encodePlusCode(90, 0, 10);
  assert.equal(northPole.length, 11);
  assert.equal(northPole[8], '+');

  const wrapped = encodePlusCode(0, 185, 10);
  const direct = encodePlusCode(0, -175, 10);
  assert.equal(wrapped, direct);
});

test('formats coordinates cleanly with N/S and E/W indicators', () => {
  assert.equal(formatCoordinates(37.422, -122.084), '37.42200° N, 122.08400° W');
  assert.equal(formatCoordinates(-33.8688, 151.2093), '33.86880° S, 151.20930° E');
});
