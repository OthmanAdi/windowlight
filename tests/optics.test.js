import assert from 'node:assert/strict';
import test from 'node:test';
import { angleDelta, GOAL, solution, SOURCE, trace } from '../src/optics.js';

const route = [
  { x: 300, y: 452 },
  { x: 580, y: 452 },
  { x: 750, y: 380 },
];

function solved(mirrors) {
  const angles = solution(mirrors);
  return mirrors.map((mirror, index) => ({ ...mirror, angle: angles[index] }));
}

test('solves a full chain of mirrors in order', () => {
  const mirrors = solved(route);
  assert.ok(mirrors.every(({ angle }) => angle >= 0 && angle < 180));
  assert.deepEqual(trace(mirrors), {
    points: [SOURCE, ...route, GOAL],
    hits: 3,
    won: true,
    miss: 0,
    target: GOAL,
  });
  assert.equal(angleDelta(175, 5), 10);
  assert.equal(angleDelta(5, 175), -10);
  assert.equal(angleDelta(0, 90), -90);
});

test('receiving mirror relays the visibly snapped incoming segment', () => {
  const mirrors = solved(route);
  mirrors[0].angle += 3;
  assert.deepEqual(trace(mirrors).points, [SOURCE, ...route, GOAL]);

  mirrors[1].angle += 40;
  const result = trace(mirrors);
  assert.equal(result.hits, 2);
  assert.equal(result.won, false);
  assert.deepEqual(result.points.slice(0, -1), [SOURCE, ...route.slice(0, 2)]);
  assert.deepEqual(result.target, route[2]);
});

test('dragging a displaced first mirror to a screen coordinate solves the board', () => {
  const board = [{ x: 320, y: 340 }, ...route.slice(1)];
  const mirrors = solved(board);
  mirrors[0].y += 100;
  assert.equal(trace(mirrors).won, false);

  const rect = { left: 80, top: 60, width: 900, height: 525 };
  const pointer = { clientX: 320, clientY: 315 };
  mirrors[0].x = (pointer.clientX - rect.left) * 1200 / rect.width;
  mirrors[0].y = (pointer.clientY - rect.top) * 700 / rect.height;
  assert.deepEqual(trace(mirrors).points, [SOURCE, ...board, GOAL]);
});

test('extends a missed beam to the outgoing canvas edge', () => {
  const mirror = { x: 400, y: 452 };
  const cases = [
    { angle: 0, expected: { x: 1200, y: 452 } },
    { angle: 45, expected: { x: 400, y: 700 } },
    { angle: 90, expected: { x: 0, y: 452 } },
    { angle: 135, expected: { x: 400, y: 0 } },
  ];
  for (const { angle, expected } of cases) {
    const result = trace([{ ...mirror, angle }]);
    const point = result.points.at(-1);
    assert.ok(Math.hypot(point.x - expected.x, point.y - expected.y) < 1e-8);
    assert.equal(result.won, false);
    assert.equal(result.hits, 1);
    assert.ok(Number.isFinite(result.miss));
  }
});

test('overlapping mirrors at the source and the lens keep a finite solution', () => {
  const board = [SOURCE, SOURCE, route[0], route[0], GOAL];
  const result = trace(solved(board));
  assert.equal(result.won, true);
  assert.equal(result.hits, board.length);
  assert.deepEqual(result.points, [SOURCE, ...board, GOAL]);
  assert.equal(result.miss, 0);
  assert.ok(Number.isFinite(trace([]).miss));
});

test('uses 34 units for mirrors and 35 for the lens', () => {
  const [first, second] = solved(route);
  for (const [offset, expectedHits] of [[34, 2], [34.1, 1]]) {
    const target = { ...second, y: first.y + offset };
    assert.equal(trace([{ ...first, angle: 0 }, target]).hits, expectedHits);
  }

  const [last] = solved([{ x: 880, y: 300 }]);
  for (const [offset, won] of [[35, true], [35.1, false]]) {
    const adjustment = Math.asin(offset / 200) * 90 / Math.PI;
    const result = trace([{ ...last, angle: last.angle + adjustment }]);
    assert.equal(result.won, won);
    if (!won) assert.ok(Math.abs(result.miss - offset) < 1e-8);
  }
});

test('cannot snap behind the origin or skip to a later mirror', () => {
  const first = { x: 300, y: 452, angle: 0 };
  const behind = { x: 280, y: 452, angle: 0 };
  const laterOnRay = { x: 600, y: 452, angle: 0 };
  const result = trace([first, behind, laterOnRay]);
  assert.equal(result.hits, 1);
  assert.equal(result.won, false);
  assert.equal(result.miss, 20);
  assert.deepEqual(result.points.at(-1), { x: 1200, y: 452 });
  assert.deepEqual(result.target, { x: 280, y: 452 });
});
