/* Builds a street: the same number always gives the same street.
   x runs along the street, z across it: z < 0 is sidewalk, z = 0 is the edge of the curb, z > 0 is road. */
import { TUNE, CAR, PICKUP, SIGN } from './tune.js';
import { BLOCKS } from '../content/blocks.js';
import { PROPS } from '../content/props.js';
import { ERRANDS } from '../content/errands.js';

export const dice = (seed) => {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 6; i++) r();
  return r;
};

/* plan: an optional list of block names, for a street that never changes (the title screen) */
export function buildStreet(seed, goal = 'bakery', plan = null) {
  const S = {
    seed,
    goal,
    segs: [],
    cars: [],
    signs: [],
    ends: [],
    posts: [],
    doors: [],
    pastries: [],
    ramps: [],
    crossings: [],
    bays: [],
    boards: [],
    poles: [],
    stone: null,
    shopX: 0,
    end: 0,
  };
  const shuffle = dice(seed * 7919 + 13),
    errand = ERRANDS[goal];
  if (!errand) throw new Error('No such errand: ' + goal);
  let id = 1,
    wide = false;
  /* what a block may do. Each place in the row has dice of its own, so changing one block leaves the others alone */
  const b = {
    x: -14,
    r: shuffle,
    seg(k, w, z = TUNE.wall) {
      const s = { k, x0: b.x, x1: b.x + w, z, v: Math.floor(b.r() * 1e6) };
      S.segs.push(s);
      b.x += w;
      return s;
    },
    plain: () => (b.r() < 0.5 ? 'house' : b.r() < 0.55 ? 'wall' : 'hedge'),
    car(x, z, more) {
      S.cars.push({ id: id++, x, z, tilt: false, state: 'solid', crowned: false, style: Math.floor(b.r() * 8), ...more });
    },
    /* cars. legal: in a painted space.  kind: a special one, with its own words.
       across: parked across the sidewalk. edge: how far out it reaches. turn: 1 nose to the road, -1 tail to the road */
    across(x, edge, turn, more) {
      b.car(x, edge - CAR.hx, { hx: CAR.hz, hz: CAR.hx, turn, ...more });
    },
    /* the same, but too long for its space */
    pickupAcross(x, edge) {
      b.across(x, edge, -1, { z: edge - PICKUP.hx, hx: PICKUP.hz, hz: PICKUP.hx, kind: 'big' });
    },
    prop(k, x, z, more) {
      S.posts.push({ x, z, hx: PROPS[k].hx, hz: PROPS[k].hz, k, ...more });
    },
    sign(x) {
      S.signs.push({ id: id++, x, ...SIGN, big: true, state: 'solid' });
    },
    pastry(x, z) {
      S.pastries.push({ id: id++, x, z, got: false });
    },
    ramp(x, more) {
      S.ramps.push({ x, hw: 0.85, ...more });
    },
    /* a zebra crossing that arrives at x */
    crossing(x) {
      S.crossings.push(x);
    },
    /* a painted parking space cut into the sidewalk: w long, and `inset` meters of the sidewalk gone */
    inset(x, w = 5, inset = 1.7) {
      S.bays.push({ x, w, inset });
      b.ramp(x, { hw: w / 2 - 0.2, flat: true });
    },
    bay(x) {
      S.bays.push({ x });
    },
    /* the place where the sidewalk stops. reported: the council knows */
    deadEnd(x) {
      S.ends.push({ id: id++, x, z: -1.3, reported: false });
    },
    needsRoom() {
      wide = true;
    },
  };
  b.seg('house', 14);
  b.ramp(-3);
  b.seg(b.plain(), 5);
  const names = Object.keys(BLOCKS),
    order = plan ? [...plan] : [];
  const deal = () => {
    const c = [...names];
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(shuffle() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  };
  const stop = TUNE.length - 14;
  for (let slot = 0; b.x < stop; slot++) {
    if (!order.length) order.push(...deal());
    b.r = dice(seed * 7919 + 101 * (slot + 1));
    wide = false;
    BLOCKS[order.shift()](b);
    /* some breathing space between blocks, now and then with a billboard */
    const k = b.r();
    if (k < 0.55) {
      const s = b.seg(b.r() < 0.6 ? 'wall' : 'hedge', 4.9);
      if (!S.boards.some((q) => b.x - q.x < 50)) S.boards.push({ x: (s.x0 + s.x1) / 2 });
    } else if (k < 0.8 || wide) b.seg(b.plain(), 3 + b.r() * 2.5);
  }
  b.r = shuffle;
  b.seg(b.plain(), 4);
  const end = b.x;
  b.seg('shop', 8.4);
  S.shopX = end + 6.7;
  b.ramp(end + 1);
  if (errand.door) errand.door(b, S.shopX);
  for (const [k, w] of [
    ['house', 12],
    ['hedge', 12],
    ['house', 12],
    ['wall', 14],
    ['house', 14],
  ])
    b.seg(k, w);
  S.end = b.x;
  for (let x = 23; x < S.end - 20; x += 36) if (!S.crossings.some((c) => Math.abs(c - x) < 15)) S.crossings.push(x);
  hangWires(S, b);
  S.stone = placeStone(S, dice(seed * 101 + 5));
  hangShutters(S);
  return S;
}

/* a window shutter wherever a parked car leaves a narrow way beside a house. `car`: which one */
function hangShutters(S) {
  const [low, high] = TUNE.shutter.gap;
  for (const car of S.cars) {
    if (car.turn) continue;
    const half = car.hz || CAR.hz,
      gap = car.z - half - TUNE.wall;
    if (gap < low || gap > high) continue;
    if (!S.segs.some((q) => q.k === 'house' && !q.garage && q.x0 < car.x - 1 && q.x1 > car.x + 1)) continue;
    S.doors.push({ x: car.x, z: TUNE.wall, reach: TUNE.shutter.reach, hx: 0.12, car: car.id, open: 0, since: null, done: false });
  }
}

/* overhead wires hang from poles that stand where they do the least harm */
function hangWires(S, b) {
  const near = (list, x, d) => list.some((q) => Math.abs(q.x - x) < d);
  const taken = (x) =>
    near(S.cars, x, 3.6) ||
    near(S.signs, x, 2.2) ||
    near(
      S.posts.filter((q) => !PROPS[q.k].byWall),
      x,
      2.7,
    ) ||
    near(S.ramps, x, 1.3) ||
    S.segs.some((q) => q.z > -2.5 && x > q.x0 - 1.6 && x < q.x1 + 1.6);
  for (let x = -10; x < S.end; x += 19)
    for (const d of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5])
      if (!taken(x + d)) {
        S.poles.push(x + d);
        b.prop('pole2', x + d, -0.36);
        break;
      }
}

/* one small stone in the middle of the way, with nothing else around it. It stops nobody. It comes early, before
   most of the cars, because the poem about the car only makes sense after the one about the stone */
function placeStone(S, r) {
  const free = [];
  for (let x = 11; x < S.shopX - 14; x += 0.5)
    if (
      S.segs.every((q) => q.z < -2.5 || x < q.x0 - 2 || x > q.x1 + 2) &&
      [S.cars, S.signs, S.posts, S.pastries].every((list) => list.every((q) => Math.abs(q.x - x) > (q.hx || (list === S.cars ? CAR.hx : 0)) + 1.6)) &&
      S.bays.every((q) => Math.abs(q.x - x) > 4)
    )
      free.push(x);
  const early = free.filter((x) => x < free[0] + 6);
  return early.length ? { x: early[Math.floor(r() * early.length)], z: -1.25 } : null;
}
