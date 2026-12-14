export const SOURCE = Object.freeze({ x: 104, y: 452 });
export const GOAL = Object.freeze({ x: 1080, y: 300 });

const WIDTH = 1200;
const HEIGHT = 700;
const RADIANS = Math.PI / 180;
const EPSILON = 1e-9;
const MIRROR_RADIUS = 34;
const GOAL_RADIUS = 35;

function tangent(angle) {
  return ((angle % 180) + 180) % 180;
}

// Tangents are undirected. At a 90° tie, rotate in the negative direction.
export function angleDelta(from, to) {
  return tangent(to - from + 90) - 90;
}

function heading(from, to, fallback) {
  const x = to.x - from.x;
  const y = to.y - from.y;
  return Math.hypot(x, y) <= EPSILON ? fallback : Math.atan2(y, x);
}

function edge(from, dx, dy) {
  const horizontal = Math.abs(dx) <= EPSILON
    ? Infinity
    : ((dx > 0 ? WIDTH : 0) - from.x) / dx;
  const vertical = Math.abs(dy) <= EPSILON
    ? Infinity
    : ((dy > 0 ? HEIGHT : 0) - from.y) / dy;
  const distance = Math.min(horizontal, vertical);
  return {
    x: Math.max(0, Math.min(WIDTH, from.x + dx * distance)),
    y: Math.max(0, Math.min(HEIGHT, from.y + dy * distance)),
  };
}

// Only the next target can catch a beam. A catch snaps the visible segment to
// its center, so the following mirror reflects the snapped incoming direction.
// Miss is the distance from the target to the forward ray, or zero on a win.
export function trace(mirrors) {
  const points = [SOURCE];
  if (mirrors.length === 0) {
    return {
      points,
      hits: 0,
      won: false,
      miss: Math.hypot(GOAL.x - SOURCE.x, GOAL.y - SOURCE.y),
      target: GOAL,
    };
  }

  const first = { x: mirrors[0].x, y: mirrors[0].y };
  points.push(first);
  let incoming = heading(SOURCE, first, 0);

  for (const [index, mirror] of mirrors.entries()) {
    const from = points.at(-1);
    const next = mirrors[index + 1];
    const target = next ? { x: next.x, y: next.y } : GOAL;
    const outgoing = 2 * tangent(mirror.angle) * RADIANS - incoming;
    const dx = Math.cos(outgoing);
    const dy = Math.sin(outgoing);
    const x = target.x - from.x;
    const y = target.y - from.y;
    const ahead = x * dx + y * dy;
    const offset = Math.hypot(x, y);
    const across = Math.abs(dx * y - dy * x);
    const radius = next ? MIRROR_RADIUS : GOAL_RADIUS;
    const hits = index + 1;

    if (offset > EPSILON && (ahead <= EPSILON || across > radius + EPSILON)) {
      points.push(edge(from, dx, dy));
      return { points, hits, won: false, miss: ahead > 0 ? across : offset, target };
    }

    points.push(target);
    if (!next) return { points, hits, won: true, miss: 0, target };
    incoming = heading(from, target, outgoing);
  }
}

// Each mirror bisects the incoming and desired outgoing headings.
// A coincident target passes the beam on without changing direction.
export function solution(mirrors) {
  let from = SOURCE;
  let incoming = 0;
  return mirrors.map((mirror, index) => {
    incoming = heading(from, mirror, incoming);
    const outgoing = heading(mirror, mirrors[index + 1] ?? GOAL, incoming);
    from = mirror;
    return tangent((incoming + outgoing) / (2 * RADIANS));
  });
}
