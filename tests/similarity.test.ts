import test from 'node:test';
import assert from 'node:assert/strict';
import {
  averageNormalizedEmbeddings,
  cosineSimilarity,
  isSafeHttpUrl,
  l2Normalize,
} from '../src/lib/similarity.ts';

test('l2Normalize scales vector to unit magnitude and handles zero vectors safely', () => {
  const unit = l2Normalize([3, 4]);
  assert.ok(Math.abs(unit[0] - 0.6) < 1e-9);
  assert.ok(Math.abs(unit[1] - 0.8) < 1e-9);

  const zero = l2Normalize([0, 0, 0]);
  assert.deepEqual(zero, [0, 0, 0]);
});

test('cosineSimilarity returns expected similarity bounds for aligned, orthogonal, and opposite vectors', () => {
  assert.ok(Math.abs(cosineSimilarity([1, 2, 3], [2, 4, 6]) - 1) < 1e-9);
  assert.ok(Math.abs(cosineSimilarity([1, 0], [0, 1]) - 0) < 1e-9);
  assert.ok(Math.abs(cosineSimilarity([1, 0], [-1, 0]) - -1) < 1e-9);
  assert.equal(cosineSimilarity([], []), 0);
});

test('averageNormalizedEmbeddings combines multimodal query vectors cleanly into a unit vector', () => {
  const combined = averageNormalizedEmbeddings([
    [10, 0],
    [0, 10],
  ]);
  const expected = Math.SQRT1_2;
  assert.ok(Math.abs(combined[0] - expected) < 1e-9);
  assert.ok(Math.abs(combined[1] - expected) < 1e-9);
  assert.deepEqual(averageNormalizedEmbeddings([]), []);
});

test('isSafeHttpUrl allows http/https and rejects javascript/data/file URLs', () => {
  assert.equal(isSafeHttpUrl('https://bls.gov/ooh/'), true);
  assert.equal(isSafeHttpUrl('http://example.com/report'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('not a valid url'), false);
});
