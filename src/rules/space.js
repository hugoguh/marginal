/* Where things are, and what fits: everything solid, as boxes on a flat street. Changes nothing.
   x runs along the street, z across it: below 0 is sidewalk, above 0 is road. Needs from the rules kit: G, S, W. */
import { TUNE, CAR } from './tune.js';

export const hit = (a, b) => Math.abs(a.x - b.x) < a.hx + b.hx && Math.abs(a.z - b.z) < a.hz + b.hz;

export function createSpace({ G, S, W }) {
  /* everything solid, as boxes */
  const solids = () => {
    const b = [];
    for (const c of S.cars) if (c.state === 'solid') b.push({ x: c.x, z: c.z, hx: c.hx || CAR.hx, hz: c.hz || CAR.hz, ref: c, k: 'car' });
    for (const c of S.signs) if (c.state === 'solid') b.push({ x: c.x, z: c.z, hx: c.hx, hz: c.hz, ref: c, k: 'sign' });
    for (const c of S.posts) b.push({ x: c.x, z: c.z, hx: c.hx, hz: c.hz, ref: c, k: 'post' });
    for (const d of S.doors)
      if (d.open > 0.25) b.push({ x: d.x, z: d.z + (d.reach * d.open) / 2, hx: d.hx, hz: (d.reach * d.open) / 2, ref: d, k: 'door' });
    return b;
  };
  /* moving cars that are standing still are only in the way, like parked ones. Not in solids(): nobody crowns them,
     calls about them or measures a gap by them. walking.js adds them to what stops you */
  const standing = () =>
    G.traffic.filter((c) => c.now < TUNE.harmless).map((c) => ({ x: c.x, z: c.z, hx: CAR.hx, hz: CAR.hz - 0.05, ref: c, k: 'traffic' }));
  const wallAt = (x0, x1) => {
    let z = -99;
    for (const s of S.segs) if (s.x1 > x0 && s.x0 < x1) z = Math.max(z, s.z);
    return z;
  };
  const atRamp = (x) => S.ramps.some((p) => Math.abs(p.x - x) < p.hw);
  const box = (x, z) => ({ x: x + W.ox, z, hx: W.hx, hz: W.hz });
  /* the outer limit of the sidewalk for this body: feet may hang over the curb, wheels may not */
  const edge = W.wheels ? 0.04 - W.hz : -0.02;
  /* free width between the wall (or whatever stands there) and the next thing toward the road */
  const clear = () => {
    const a = box(G.x, G.z),
      near = solids().filter((b) => Math.abs(a.x - b.x) < a.hx + b.hx + 0.1);
    let lo = wallAt(a.x - a.hx, a.x + a.hx),
      hi = 0;
    for (const b of near) {
      if (b.z < G.z) lo = Math.max(lo, b.z + b.hz);
      else hi = Math.min(hi, b.z - b.hz);
    }
    return { lo, hi, w: hi - lo };
  };
  /* the nearest thing of the wanted sort within reach */
  const nearest = (wanted) => {
    let best = null,
      bd = 9;
    const f = G.x + W.ox;
    for (const b of solids())
      if (wanted(b)) {
        const d = Math.max(0, Math.abs(b.x - f) - b.hx - W.hx);
        if (d < TUNE.reach && d < bd && Math.abs(b.z - G.z) < b.hz + 2.5) {
          bd = d;
          best = { k: b.k, ref: b.ref, d };
        }
      }
    return best;
  };
  /* the next free stretch of sidewalk, for a police car or one more sign */
  const freeAhead = (from, len, gap = 1.6, fine = () => true) => {
    for (let x = from; x < S.shopX - 9; x += 0.5) {
      const w = wallAt(x - len, x + len);
      if (w > -2.5) continue;
      if (solids().every((b) => Math.abs(b.x - x) > b.hx + len + gap) && S.doors.every((d) => Math.abs(d.x - x) > len + 1) && fine(x)) return x;
    }
    return null;
  };
  /* where you would stand, x or a little further back, if nothing is there */
  const roomAt = (x) => {
    const q = box(x, G.z);
    return x > -8 && q.z - q.hz >= wallAt(q.x - q.hx, q.x + q.hx) && !solids().some((b) => b.k !== 'door' && hit(q, b));
  };
  return { solids, standing, wallAt, atRamp, box, edge, clear, nearest, freeAhead, roomAt };
}
