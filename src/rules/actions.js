/* The four buttons: what is in front of you, what you can do about it, and doing it.
   Needs from the rules kit: G, S, W, r, character, say, feel, soothe, streak, nearest. */
import { TUNE } from './tune.js';
import { PROPS } from '../content/props.js';

export function createActions({ G, S, W, r, character, say, feel, soothe, streak, nearest }) {
  /* what the buttons act on: the nearest car or sign, or else a post or a tree right in front of you */
  const near = () =>
    nearest((b) => b.k === 'car' || b.k === 'sign') ||
    theEnd() ||
    nearest((b) => b.k === 'post' && !PROPS[b.ref.k].belongs && Math.abs(b.z - G.z) < b.hz + W.hz + 0.1);
  /* the place where the sidewalk stops, until somebody has reported it */
  const theEnd = () => {
    const e = S.ends.find((q) => !q.reported && q.x > G.x && q.x - G.x < TUNE.deadEnd);
    return e ? { k: 'end', ref: e, d: e.x - G.x } : null;
  };
  /* a house that sticks out has a door in its side, right where the sidewalk gives up */
  const house = () => S.segs.find((q) => q.k === 'jut' && q.x0 - (G.x + W.ox + W.hx) < 1.5 && q.x0 - G.x > -0.3 && !G.onRoad) || null;
  /* who answers when you call about this. A car on the last of the sidewalk is not the problem, the sidewalk is.
     A car in a painted space is everybody's problem, so nobody's */
  const whoTo = (n) => {
    if ((n.k === 'end' || n.ref.kind === 'end') && theEnd()) return 'end';
    if (n.ref.kind === 'painted') return 'both';
    return n.k === 'car' ? 'police' : 'council';
  };
  /* what a call would be about: the end of the sidewalk, also when a car is parked on it */
  const topic = (n) => (whoTo(n) === 'end' ? theEnd().ref : n.ref);
  /* the council's own work, and nobody has called about it yet */
  const reported = new Set(),
    worthACall = (n) => !reported.has(topic(n)) && (['end', 'both'].includes(whoTo(n)) || (n.k === 'sign' && n.ref.big));
  const can = () => {
    const n = near(),
      free = !G.lock && !G.over,
      isCar = n && n.k === 'car',
      enter = free && !!house() && !(isCar && !n.ref.crowned);
    return {
      near: n,
      enter,
      crown: free && !!isCar && !n.ref.crowned,
      power: free && !!isCar && G.charge >= 100,
      call: free && !G.phone && !!n,
      callTo: n ? whoTo(n) : null,
      tip: free && !G.phone && !!n && worthACall(n),
      favor: free && !!n && (n.k === 'car' || n.k === 'sign') && !G.favorUsed,
    };
  };
  /* a button that does nothing says why */
  const whyNot = (id, n) => {
    const isCar = n && n.k === 'car';
    if (G.lock || G.over) return null;
    if (id === 'crown') return isCar ? 'crowned' : n ? 'notaking' : 'noking';
    if (id === 'power') return G.charge < 100 ? 'charging' : 'nocar';
    if (id === 'call') return G.phone ? null : 'nothing';
    if (id === 'favor') return G.favorUsed ? 'favorused' : 'nofavor';
    return null;
  };
  const act = (id) => {
    const now = can(),
      n = now.near;
    if (!now[id]) {
      const why = whyNot(id, n);
      if (why) say('idle', { why });
      return false;
    }
    if (id === 'enter') {
      if (W.wheels) {
        G.lock = 0.6;
        feel(-TUNE.hurt.curb);
        say('step');
        return true;
      }
      const h = house();
      G.inside = { t: 0, from: G.x, to: h.x1 + 0.7 + W.hx - W.ox, x0: h.x0, x1: h.x1 };
      G.lock = TUNE.visit + 0.5;
      G.vx = G.vz = 0;
      say('enter', { x0: h.x0, x1: h.x1 });
      return true;
    }
    if (id === 'crown') {
      n.ref.crowned = true;
      G.crowns++;
      soothe(n.ref.kind === 'police' ? TUNE.gain.kingInUniform : TUNE.gain.crown);
      G.charge = Math.min(100, G.charge + TUNE.chargePerCrown);
      G.lock = TUNE.lock.crown;
      say('crown', { id: n.ref.id, n: G.crowns, kind: n.ref.kind || (n.ref.legal ? 'legal' : undefined) });
      streak();
    }
    if (id === 'power') {
      G.charge = 0;
      G.lock = character.powerTime;
      /* some powers are not on the clock: it waits, and so does patience, as while a sign comes down */
      if (W.stopsClock) G.show = G.lock;
      soothe(TUNE.gain.power);
      n.ref.state = 'leaving';
      say('power', { id: n.ref.id, who: G.who, turn: G.powers++ });
      streak();
    }
    if (id === 'favor') {
      G.favorUsed = true;
      G.lock = TUNE.lock.favor;
      soothe(TUNE.gain.favor);
      n.ref.state = 'leaving';
      say('favor', { id: n.ref.id, on: n.k, by: n.k === 'car' && r() < 0.45 ? 'captain' : 'cousin' });
    }
    if (id === 'call') {
      G.calls++;
      const to = whoTo(n),
        end = to === 'end' && theEnd();
      reported.add(topic(n));
      G.phone = {
        to,
        id: end ? end.ref.id : n.ref.id,
        x: n.ref.x,
        about: n.k,
        t: 0,
        step: 0,
        odds: to !== 'police' || W.vip ? [1, 1, 1] : n.ref.kind === 'police' ? [1, TUNE.policeOwnCar, 1] : W.police || TUNE.police,
        res: [],
      };
      say('phone', { to });
    }
    return true;
  };
  return { near, house, can, act, whoTo, topic, worthACall };
}
