// Bounded curve helpers for the shape builder.
//
// Curved shapes are still exported as ordinary polygon point pairs, which is
// the format Kanvas/Cytoscape consumes. Unlike freehand Bezier sampling, the
// point counts here are hard-capped, so a curved shape can never grow into an
// unbounded polygon: a circle is always 32 points and Chaikin smoothing never
// returns more than 64 points.

export const CIRCLE_POINT_COUNT = 32;
export const MAX_SMOOTH_POINTS = 64;

// The drawing canvas is treated as 520px square, so exported points are
// normalized against its centre and half-extent into the -1..1 range.
export const CANVAS_CENTER = 260;
export const CANVAS_HALF_EXTENT = 260;

const isFinitePoint = (point) =>
  Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1]);

const cleanPoints = (points) => {
  if (!Array.isArray(points)) return [];
  const cleaned = points.filter(isFinitePoint).map(([x, y]) => [x, y]);
  // Drop a repeated closing point and consecutive duplicates so corner
  // cutting does not spend its point budget on zero-length edges.
  const deduped = cleaned.filter(
    ([x, y], i) => i === 0 || x !== cleaned[i - 1][0] || y !== cleaned[i - 1][1]
  );
  const last = deduped[deduped.length - 1];
  if (deduped.length > 1 && last[0] === deduped[0][0] && last[1] === deduped[0][1]) {
    deduped.pop();
  }
  return deduped;
};

// Evenly keep at most `maxPoints` points, preserving the overall outline.
const downsample = (points, maxPoints) => {
  if (points.length <= maxPoints) return points;
  const sampled = [];
  for (let i = 0; i < maxPoints; i++) {
    sampled.push(points[Math.floor((i * points.length) / maxPoints)]);
  }
  return sampled;
};

/*
 * Points on a circle as a closed polygon, starting at the top and going
 * clockwise. The count is capped at CIRCLE_POINT_COUNT no matter what is
 * requested, so the exported polygon stays small and predictable.
 */
export const circlePoints = (
  center = [CANVAS_CENTER, CANVAS_CENTER],
  radius = 192,
  pointCount = CIRCLE_POINT_COUNT
) => {
  const count = Math.max(3, Math.min(CIRCLE_POINT_COUNT, Math.floor(pointCount) || CIRCLE_POINT_COUNT));
  const [cx, cy] = isFinitePoint(center) ? center : [CANVAS_CENTER, CANVAS_CENTER];
  const r = Number.isFinite(radius) && radius > 0 ? radius : 192;
  const points = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    points.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
  }
  return points;
};

/*
 * One or more rounds of Chaikin corner-cutting on a closed polygon. Each
 * round doubles the point count, so rounds stop as soon as the next one
 * would exceed MAX_SMOOTH_POINTS; an oversized input is downsampled to the
 * cap first. The result is therefore always at most 64 points.
 */
export const chaikinSmooth = (points, iterations = 1, maxPoints = MAX_SMOOTH_POINTS) => {
  const cap = Math.max(3, Math.min(MAX_SMOOTH_POINTS, Math.floor(maxPoints) || MAX_SMOOTH_POINTS));
  let current = downsample(cleanPoints(points), cap);
  if (current.length < 3) return current;

  const rounds = Math.max(0, Math.floor(iterations) || 0);
  for (let round = 0; round < rounds; round++) {
    if (current.length * 2 > cap) break;
    const next = [];
    for (let i = 0; i < current.length; i++) {
      const [x1, y1] = current[i];
      const [x2, y2] = current[(i + 1) % current.length];
      next.push([0.75 * x1 + 0.25 * x2, 0.75 * y1 + 0.25 * y2]);
      next.push([0.25 * x1 + 0.75 * x2, 0.25 * y1 + 0.75 * y2]);
    }
    current = next;
  }
  return current;
};

/*
 * Flatten canvas points into normalized polygon point pairs
 * (x1 y1 x2 y2 ...) in the -1..1 range Kanvas/Cytoscape expects. This is
 * the same export format straight-line shapes already use.
 */
export const toNormalizedPolygonPairs = (
  points,
  center = CANVAS_CENTER,
  halfExtent = CANVAS_HALF_EXTENT
) => {
  const extent = Number.isFinite(halfExtent) && halfExtent !== 0 ? halfExtent : CANVAS_HALF_EXTENT;
  const origin = Number.isFinite(center) ? center : CANVAS_CENTER;
  return cleanPoints(points).flatMap(([x, y]) => [(x - origin) / extent, (y - origin) / extent]);
};
