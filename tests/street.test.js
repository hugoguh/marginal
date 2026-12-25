/* What a street must always be. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { buildStreet, reachable } from './helpers.js';
import { CHARACTERS } from '../src/content/characters/index.js';
import { ERRANDS } from '../src/content/errands.js';
import { BLOCKS } from '../src/content/blocks.js';
import { CAR } from '../src/rules/tune.js';

const print = (S) => createHash('sha256').update(JSON.stringify(S)).digest('hex').slice(0, 12);

for (const goal of Object.keys(ERRANDS))
  test(`everyone can finish 60 different streets without help (${goal})`, () => {
    for (let seed = 1; seed <= 60; seed++) {
      const S = buildStreet(seed, goal);
      for (const { id } of CHARACTERS) {
        const way = reachable(id, S);
        assert.ok(way.ok, `${id} is stuck on street ${seed} at ${way.far.toFixed(1)} of ${S.shopX.toFixed(1)} m`);
      }
    }
  });

test('everyone can pass every block on its own', () => {
  for (const name of Object.keys(BLOCKS))
    for (let seed = 1; seed <= 6; seed++) {
      const S = buildStreet(seed, 'bakery', Array(20).fill(name));
      for (const { id } of CHARACTERS) assert.ok(reachable(id, S).ok, `${id} is stuck at a "${name}" (street ${seed})`);
    }
});

test('the same number gives the same street, and another number another one', () => {
  assert.equal(print(buildStreet(3)), print(buildStreet(3)));
  assert.notEqual(print(buildStreet(3)), print(buildStreet(4)));
});

/* If this fails you changed the streets. If you meant to, copy the new values from the message. */
test('known streets have not changed by accident', () => {
  assert.deepEqual(
    [1, 2, 3].map((seed) => print(buildStreet(seed))),
    ['9fd346ea1a02', 'fb67dbf44415', '22aeddcf95f2'],
  );
});

test('changing one block leaves the blocks after it alone', () => {
  const plan = ['full', 'half', 'sign', 'posts'];
  const shape = () => {
    const S = buildStreet(8, 'bakery', [...plan]);
    return S.cars.filter((c) => c.tilt).map((c) => [c.z, c.style])[0];
  };
  const before = shape(),
    full = BLOCKS.full;
  BLOCKS.full = (b) => {
    for (let i = 0; i < 9; i++) b.r();
    full(b);
  };
  try {
    assert.deepEqual(shape(), before);
  } finally {
    BLOCKS.full = full;
  }
});

test('the council sign leaves 88 cm, and the narrow part is too narrow for wheels', () => {
  const wheels = CHARACTERS.filter((c) => c.traits?.wheels);
  for (let seed = 1; seed < 30; seed++) {
    const S = buildStreet(seed);
    for (const q of S.signs) assert.ok(Math.abs(-(q.z + q.hz) - 0.885) < 0.01);
    for (const q of S.segs.filter((s) => s.k === 'jut')) for (const c of wheels) assert.ok(-q.z < 2 * c.body.hz);
  }
});

test('nearly every street has one stone in the way, on open sidewalk', () => {
  let found = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const S = buildStreet(seed);
    if (!S.stone) continue;
    found++;
    for (const c of S.cars) assert.ok(Math.abs(c.x - S.stone.x) > (c.hx || 2.05), `street ${seed}: the stone is under a car`);
  }
  assert.ok(found > 50, `only ${found} of 60 streets have a stone`);
});

test('the pickup is only in the parking lot, and cars in painted spaces stay inside them', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const S = buildStreet(seed);
    for (const c of S.cars) {
      if (c.kind === 'big') assert.ok(c.turn && S.segs.some((q) => q.k === 'lot' && c.x > q.x0 && c.x < q.x1), `street ${seed}`);
      const bay = c.legal && !c.turn && S.bays.find((q) => q.inset && Math.abs(q.x - c.x) < 0.1);
      if (bay) assert.ok(c.z - CAR.hz >= -bay.inset, `street ${seed}: over the line`);
    }
  }
});

test('there is always a car half on the sidewalk at the bakery door, and always a way in', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const S = buildStreet(seed),
      car = S.cars.find((c) => c.kind === 'bread');
    assert.ok(car && Math.abs(car.x - S.shopX) < CAR.hx, `street ${seed}: not at the door`);
    assert.ok(car.z - CAR.hz < -1 && car.z + CAR.hz > 0, `street ${seed}: not half on the sidewalk`);
    /* the widest body is the twins' stroller, 72 cm */
    assert.ok(2.6 + car.z - CAR.hz > 0.9, `street ${seed}: nobody fits past it`);
  }
});
