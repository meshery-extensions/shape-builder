import assert from "node:assert/strict";
import test from "node:test";
import {
  CIRCLE_POINT_COUNT,
  MAX_SMOOTH_POINTS,
  chaikinSmooth,
  circlePoints,
  toNormalizedPolygonPairs
} from "./curveUtils.mjs";

const square = [[68, 68], [452, 68], [452, 452], [68, 452]];

test("circle is a bounded 32-point polygon on the requested radius", () => {
  const points = circlePoints([260, 260], 192);
  assert.equal(points.length, CIRCLE_POINT_COUNT);
  assert.equal(points.length, 32);
  for (const [x, y] of points) {
    assert.ok(Math.abs(Math.hypot(x - 260, y - 260) - 192) < 1e-9);
  }
  // Even an excessive request cannot grow the exported polygon.
  assert.equal(circlePoints([260, 260], 192, 10000).length, 32);
});

test("chaikin smoothing cuts corners and doubles points per round", () => {
  const once = chaikinSmooth(square, 1);
  assert.equal(once.length, 8);
  // No smoothed point is an original corner any more.
  for (const corner of square) {
    assert.ok(!once.some(([x, y]) => x === corner[0] && y === corner[1]));
  }
  assert.equal(chaikinSmooth(square, 2).length, 16);
});

test("smoothing never exceeds the 64-point cap", () => {
  assert.equal(MAX_SMOOTH_POINTS, 64);
  // Many rounds on a small shape stop at the cap instead of exploding.
  assert.ok(chaikinSmooth(square, 20).length <= 64);
  assert.equal(chaikinSmooth(square, 20).length, 64);
  // An oversized input is brought down to the cap.
  const many = Array.from({ length: 500 }, (_, i) => [260 + i, 260 + (i % 7)]);
  assert.ok(chaikinSmooth(many, 3).length <= 64);
  // A shape already at the cap is returned unchanged by further rounds.
  const atCap = chaikinSmooth(square, 4);
  assert.equal(atCap.length, 64);
  assert.deepEqual(chaikinSmooth(atCap, 1), atCap);
});

test("smoothing tolerates degenerate input", () => {
  assert.deepEqual(chaikinSmooth([], 1), []);
  assert.deepEqual(chaikinSmooth([[1, 2], [3, 4]], 1), [[1, 2], [3, 4]]);
  // A repeated closing point does not waste the budget.
  assert.equal(chaikinSmooth([...square, square[0]], 1).length, 8);
});

test("export is normalized polygon point pairs for Kanvas/Cytoscape", () => {
  const pairs = toNormalizedPolygonPairs(square);
  assert.equal(pairs.length, square.length * 2);
  assert.ok(pairs.every((value) => value >= -1 && value <= 1));
  assert.deepEqual(toNormalizedPolygonPairs([[260, 260], [520, 0]]), [0, 0, 1, -1]);

  const circlePairs = toNormalizedPolygonPairs(circlePoints());
  assert.equal(circlePairs.length, 64);
  assert.ok(circlePairs.every((value) => Math.abs(value) <= 1));

  const smoothPairs = toNormalizedPolygonPairs(chaikinSmooth(square, 20));
  assert.ok(smoothPairs.length <= MAX_SMOOTH_POINTS * 2);
});
