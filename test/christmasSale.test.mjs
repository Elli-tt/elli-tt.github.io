import assert from 'node:assert/strict';
import test from 'node:test';
import { christmasSaleState } from '../src/utils/christmasSale.ts';

const start = Date.parse('2026-12-22T00:00:00Z');
const end = Date.parse('2027-02-01T00:00:00Z');

test('sale and seasonal logo appear from start through 31 January UK time', () => {
  assert.deepEqual(christmasSaleState(start - 1), { active: false, nextCheckMs: 1 });
  assert.deepEqual(christmasSaleState(start), { active: true, nextCheckMs: 2_147_483_647 });
  assert.deepEqual(christmasSaleState(end - 1), { active: true, nextCheckMs: 1 });
  assert.deepEqual(christmasSaleState(end), { active: false, nextCheckMs: null });
  assert.deepEqual(christmasSaleState(end + 1), { active: false, nextCheckMs: null });
});
