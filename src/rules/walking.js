/* Walking: how fast, where it stops, the curb for wheels, shutters that push, tight gaps, and planks over the abyss.
   Needs from the rules kit: G, W, say, feel, soothe, streak, endStreak, solids, wallAt, atRamp, box, edge, clear. */
import { TUNE } from './tune.js';
import { hit } from './space.js';

export function createWalking({ G, W, say, feel, soothe, streak, endStreak, solids: allSolids, wallAt, atRamp, box, edge, clear, standing }) {
  const body = 2 * W.hz;
  let bumpT = 0,
    plankT = 0,
    squeezeFrom = null;
  /* bumps hurt once, not sixty times a second */
  const restWalking = (dt) => {
    if (bumpT > 0) bumpT -= dt;
  };
  /* back to the last good place on the sidewalk */
  const respawn = () => {
    endStreak();
    G.x = G.safe.x;
    G.z = G.safe.z;
    G.vx = G.vz = 0;
    plankT = 0;
  };
  /* a tight gap, and somebody else's paint. scratches: with less room to spare than this, in meters */
  const scratch = (gap, solids) => {
    if (W.scratches && G.moving && !G.onRoad && gap < body + W.scratches) {
      const me = box(G.x, G.z),
        c = solids.find(
          (q) =>
            q.k === 'car' &&
            !q.ref.scratched &&
            q.ref.kind !== 'police' &&
            Math.abs(q.x - me.x) < q.hx + me.hx &&
            Math.abs(q.z - me.z) < q.hz + me.hz + 0.2,
        );
      if (c) {
        c.ref.scratched = true;
        G.bills++;
        feel(-TUNE.bill);
        G.charge = Math.min(100, G.charge + TUNE.charge.scratch);
        say('scratch', { id: c.ref.id, x: G.x, n: G.bills });
      }
    }
  };
  /* how narrow did it get */
  const squeeze = (gap, tight) => {
    if (tight && G.moving) {
      if (!squeezeFrom) squeezeFrom = { w: gap };
      squeezeFrom.w = Math.min(squeezeFrom.w, gap);
    } else if (squeezeFrom && !tight) {
      if (!G.onRoad && squeezeFrom.w > body - 0.02) {
        const cm = Math.round(squeezeFrom.w * 100);
        if (G.narrow === null || cm < G.narrow) G.narrow = cm;
        soothe(TUNE.gain.squeeze);
        say('squeezed', { cm });
        streak();
      }
      squeezeFrom = null;
    }
  };
  const walk = (inp, dt) => {
    let ix = inp ? inp.x || 0 : 0,
      iz = inp ? inp.z || 0 : 0;
    const m = Math.hypot(ix, iz);
    if (m > 1) {
      ix /= m;
      iz /= m;
    }
    if (G.lock > 0) ix = iz = 0;
    const a = Math.min(1, dt * (W.wheels ? 6 : 11));
    G.vx += (ix * W.v - G.vx) * a;
    G.vz += (iz * W.v * 0.72 - G.vz) * a;
    G.moving = Math.hypot(G.vx, G.vz) > 0.25;
    if (Math.abs(ix) > 0.2) G.face = Math.sign(ix);
    G.gap = clear().w;
    const tight = !G.onRoad && G.gap < body + 0.75;
    let sway = 0;
    if (tight && G.moving && !G.steady)
      sway = (Math.sin(G.t * 1.9) * 0.6 + Math.sin(G.t * 3.7 + 1) * 0.4) * (W.wheels ? 0.42 : 0.5) * Math.min(1, (body + 0.75 - G.gap) / 0.6);
    G.sway = sway;
    const solids = [...allSolids(), ...standing()],
      wasRoad = G.onRoad;
    const tryMove = (nx, nz) => {
      const q = box(nx, nz);
      if (q.z - q.hz < wallAt(q.x - q.hx, q.x + q.hx)) return { k: 'wall' };
      const cur = box(G.x, G.z);
      return solids.find((b) => hit(q, b) && !(hit(cur, b) && Math.hypot(q.x - b.x, q.z - b.z) >= Math.hypot(cur.x - b.x, cur.z - b.z))) || null;
    };
    let nx = G.x + G.vx * dt,
      nz = G.z + (G.vz + sway) * dt,
      b = tryMove(nx, G.z);
    nx = Math.max(-9, nx);
    if (b) {
      if (bumpT <= 0 && Math.abs(G.vx) > 1.1) {
        bumpT = 0.8;
        if (b.k !== 'wall') feel(-(b.k === 'door' ? TUNE.hurt.door : TUNE.hurt.bump));
        /* a waiting car is a car like any other, but not one of the parked ones */
        say('bump', b.k === 'traffic' ? { on: 'car' } : { on: b.k, id: b.ref && b.ref.id, kind: b.ref && b.ref.k });
      }
      G.vx *= 0.1;
      nx = G.x;
    }
    /* wheels cannot take the curb: only a ramp will do */
    if (W.wheels) {
      const out0 = G.z > edge,
        out1 = nz > edge,
        z1 = edge + 2 * W.hz;
      if (!out0 && out1 && !atRamp(nx)) {
        nz = Math.min(G.z, edge);
        if (bumpT <= 0 && iz > 0.3) {
          bumpT = 0.9;
          feel(-TUNE.hurt.curb);
          say('curb');
        }
        G.vz = Math.min(0, G.vz);
      } else if (out0 && G.z >= z1 - 0.001 && nz < z1 && !atRamp(nx)) {
        nz = Math.max(z1, Math.min(G.z, nz + 1));
        if (nz > G.z) nz = G.z;
        if (bumpT <= 0 && iz < -0.3) {
          bumpT = 0.9;
          feel(-TUNE.hurt.curb);
          say('curb');
        }
        G.vz = Math.max(0, G.vz);
      } else if (out0 && nx !== G.x && !atRamp(nx) && nz < z1) nx = G.x;
    }
    b = tryMove(nx, nz);
    if (b) {
      nz = G.z;
      G.vz *= 0.2;
      if (b.k === 'door' && bumpT <= 0) {
        bumpT = 0.8;
        feel(-TUNE.hurt.door);
        say('bump', { on: 'door' });
      }
    }
    /* a shutter that opens into you pushes you along. "door" is its name in the rules */
    const stuck = solids.find((q) => q.k === 'door' && hit(box(nx, nz), q));
    if (stuck) {
      nx -= (nx + W.ox < stuck.x ? 1 : -1) * 2.4 * dt;
      if (bumpT <= 0) {
        bumpT = 0.9;
        feel(-TUNE.hurt.door);
        say('bump', { on: 'door' });
      }
    }
    G.x = nx;
    G.z = Math.min(9.3, nz);
    G.onRoad = G.z > edge + (W.wheels ? 0.01 : 0);
    if (G.onRoad && !wasRoad) say('road');
    if (!G.onRoad && wasRoad) say('sidewalk');
    if (!G.onRoad && !solids.some((q) => hit(box(G.x, G.z), q))) G.safe = { x: G.x, z: G.z };
    scratch(G.gap, solids);
    squeeze(G.gap, tight);
  };
  /* the road as an abyss: planks do not last */
  const stepPlank = (dt) => {
    /* it waits while a button holds you, and is only new again after the sidewalk */
    if (!G.onRoad) plankT = 0;
    else if (!G.lock) {
      plankT += dt;
      if (plankT > TUNE.plank) {
        feel(-TUNE.hurt.fall);
        say('fall');
        respawn();
      }
    }
  };
  const newPlank = () => {
    plankT = 0;
  };
  /* how much longer the plank holds, from 1 to 0. Null when you are not on one */
  const plankLeft = () => (G.cliff && G.onRoad && !G.over && !G.inside ? Math.max(0, 1 - plankT / TUNE.plank) : null);
  return { restWalking, respawn, walk, stepPlank, newPlank, plankLeft };
}
