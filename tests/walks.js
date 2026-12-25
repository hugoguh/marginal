/* Plays whole walks with random steering and buttons, and makes a fingerprint of everything that happened. */
import { createHash } from 'node:crypto';
import { create } from './helpers.js';

const dice = (n) => () => (n = (n * 1664525 + 1013904223) >>> 0) / 2 ** 32;
const round = (v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
const WAYS = [{ x: 1, z: 0 }, { x: 1, z: 0 }, { x: 1, z: 0 }, { x: 1, z: 1 }, { x: 1, z: -1 }, { x: 0, z: 1 }, { x: -1, z: 0 }, null];
const BUTTONS = ['crown', 'power', 'call', 'call', 'favor', 'enter'];

export function fingerprint(who) {
  const hash = createHash('sha256'),
    note = (...things) => hash.update(JSON.stringify(things, (_, v) => round(v)));
  for (const seed of [1, 2])
    for (const cliff of [false, true]) {
      const G = create({ who, seed, steady: seed === 1 }),
        r = dice(seed * 977 + cliff);
      let way = WAYS[0];
      G.setCliff(cliff);
      for (let k = 0; k < 60 * 70 && !G.over; k++) {
        if (k % 20 === 0) way = WAYS[Math.floor(r() * WAYS.length)];
        if (r() < 0.02) G.act(BUTTONS[Math.floor(r() * BUTTONS.length)]);
        if (r() < 0.02) G.patience = Math.max(G.patience, 80);
        if (r() < 0.004) G.x += r() * 14; /* see more of the street */
        G.step(way);
        note(G.x, G.z, G.patience, G.charge, G.left, G.lock, G.gap, G.can().callTo, ...G.take());
      }
      note(G.over, G.score(), G.tickets, G.S.signs.length, G.S.crossings);
    }
  return hash.digest('hex').slice(0, 12);
}
