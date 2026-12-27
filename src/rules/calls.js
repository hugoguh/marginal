/* The phone: who answers, how long it takes, and what they do about it. Nothing useful, as a rule.
   Needs from the rules kit: G, S, W, r, say, feel, soothe, newId, solids, wallAt, freeAhead, roomAt, edge. */
import { TUNE, CAR, SIGN } from './tune.js';
import { wayThrough } from './way.js';

export function createCalls({ G, S, W, r, say, feel, soothe, newId, solids, wallAt, freeAhead, roomAt, edge }) {
  const behindSign = (x) => [1.1, 0.7, 0.35, 0.12].map((d) => x - SIGN.hx - d - W.hx - W.ox).find(roomAt);
  /* does the sign at x come down on you, or between you and the thing it is about? */
  const inTheWay = (x, about) => !G.onRoad && G.x + W.ox + W.hx > x - SIGN.hx - 1.1 && G.x + W.ox < about;
  /* the council puts up a sign. Whoever stands there jumps back, and everybody stops to look */
  const putUp = (x, about, more) => {
    const s = { id: newId(), x, ...SIGN, big: false, state: 'solid', ...more },
      to = inTheWay(x, about) ? behindSign(x) : undefined,
      back = to !== undefined && to < G.x ? G.x - to : 0;
    G.x -= back;
    if (back) G.safe = { x: G.x, z: G.z };
    G.vx = G.vz = 0;
    S.signs.push(s);
    /* never shorter than a wait already under way */
    G.show = Math.max(G.show, TUNE.lock.sign);
    G.lock = Math.max(G.lock, TUNE.lock.sign);
    return { id: s.id, back };
  };
  /* a warning belongs before the thing it warns about, with room for you before the warning, and room to get from one
     side of the sidewalk to the other between the warning and whatever stands next to it */
  const roomToTurn = 2 * W.hx + 0.2;
  const placeBefore = (about) => {
    for (let x = about - 2.2; x > Math.max(-4, about - 9); x -= 0.2)
      if (
        wallAt(x - 0.4, x + 0.4) <= SIGN.z - SIGN.hz &&
        !solids().some((b) => b.k !== 'door' && Math.abs(b.x - x) < b.hx + SIGN.hx + roomToTurn) &&
        S.doors.every((d) => Math.abs(d.x - x) > 1) &&
        (!inTheWay(x, about) || behindSign(x) !== undefined)
      )
        return x;
    return null;
  };
  /* no sidewalk, but now there is a sign that says so, right in front of you */
  const announceEnd = (end) => {
    end.reported = true;
    const sign = putUp(end.x - TUNE.endSign, end.x, { says: 'end' });
    /* for a judge they also remove the car */
    const c = W.vip && S.cars.find((q) => q.kind === 'end' && q.state === 'solid' && Math.abs(q.x - end.x) < 8);
    if (c) {
      c.state = 'leaving';
      say('police', { got: 3, id: c.id, vip: true });
    }
    say('deadend', { ...sign, n: G.tickets, vip: !!W.vip });
  };
  /* one entry for each number you can reach. Each is asked three times, once per step */
  const answer = {
    /* police and council together: they send you from one to the other */
    both(p) {
      p.step++;
      p.res.push(W.vip || p.step === 3);
      if (p.step < 3) return;
      G.phone = null;
      G.tickets++;
      const c = S.cars.find((q) => q.id === p.id);
      if (W.vip) {
        /* for a judge the car goes and the crosswalk stays */
        if (c.state === 'solid') {
          c.state = 'leaving';
          say('police', { got: 3, id: c.id, vip: true });
        } else say('ticket', { id: null, n: G.tickets });
      } else {
        /* no crosswalk, no problem */
        const x = S.crossings.find((q) => Math.abs(q - c.x) < 3);
        if (x === undefined) {
          say('ticket', { id: null, n: G.tickets });
          return;
        }
        S.crossings = S.crossings.filter((q) => q !== x);
        say('unpainted', { x, n: G.tickets });
      }
    },
    /* the place where the sidewalk stops */
    end(p) {
      p.step++;
      p.res.push(true);
      if (p.step < 3) return;
      G.phone = null;
      G.tickets++;
      announceEnd(S.ends.find((e) => e.id === p.id));
    },
    council(p) {
      p.step++;
      p.res.push(true);
      if (p.step < 3) return;
      G.phone = null;
      G.tickets++;
      const sg = S.signs.find((s) => s.id === p.id);
      if (W.vip) {
        if (sg) sg.state = 'leaving';
        say('ticket', { vip: true, id: p.id, n: G.tickets, about: p.about });
        return;
      }
      const x = placeBefore(p.x) ?? freeAhead(G.x + 6, 0.6);
      if (x !== null && S.signs.length < 9) {
        const sign = putUp(x, p.x, p.about === 'sign' ? { n: S.signs.filter((s) => s.n).length + 1 } : { says: 'mind' });
        say('ticket', { ...sign, n: G.tickets, about: p.about });
      } else say('ticket', { id: null, n: G.tickets });
    },
    police(p) {
      const c = S.cars.find((q) => q.id === p.id),
        /* their own car has its own odds, and you hear their phone ringing inside it */
        self = c?.kind === 'police';
      const ok = !self && p.step === 1 && G.calls === 1 ? true : r() < p.odds[p.step];
      p.res.push(ok);
      p.step++;
      if (self && p.step === 1) say('police', { got: 0, res: p.res, self });
      /* they answered and are not coming. Half of those times they first ask the one thing that would bring them */
      if (!ok && p.step === 2 && !self && r() < TUNE.garageAsk) {
        p.asked = 0;
        say('garage');
        return;
      }
      if (!ok && p.step < 3) {
        G.phone = null;
        say('police', { got: p.step - 1, res: p.res, self: self || undefined });
        return;
      }
      if (p.step === 3) {
        G.phone = null;
        if (ok && c && c.state === 'solid') {
          c.state = 'leaving';
          if (!self) soothe(TUNE.gain.towed);
          say('police', { got: 3, id: c.id, vip: !!W.vip, legal: !!c.legal, self: self || undefined });
          return;
        }
        /* they do not send a second car for one that has already gone */
        if (self) return;
        /* close enough to be seen doing it, even if it means squeezing in. But every street can be finished,
           so for wheels they look for a way through first, and give up after a few spots */
        const police = (x) => ({ id: 0, x, z: -1.2, state: 'solid', crowned: false, kind: 'police', style: 0 });
        let looks = 0;
        const leavesAWay = (x) => {
          if (!W.wheels) return true;
          if (++looks > 12) return false;
          S.cars.push(police(x));
          /* from the start of the street: the car is ahead of you, so you can always walk back to any way from there,
             and the start never has you squeezed into a gap too fine for the search to see */
          const { ok } = wayThrough({ S, W, solids, wallAt, edge });
          S.cars.pop();
          return ok;
        };
        const x = freeAhead(G.x + 6, CAR.hx, 0.4, leavesAWay);
        if (x !== null) {
          const q = { ...police(x), id: newId() };
          S.cars.push(q);
          /* as for a sign: everybody stops to look, and the clock waits */
          G.vx = G.vz = 0;
          /* never shorter than a wait already under way */
          G.show = Math.max(G.show, TUNE.lock.police);
          G.lock = Math.max(G.lock, TUNE.lock.police);
          say('police', { got: 2, id: q.id });
        } else say('police', { got: 1 });
      }
    },
  };
  const stepPhone = (dt) => {
    const p = G.phone;
    if (!p) return;
    p.t += dt;
    /* the garage question, a line at a time. The call was already lost, so it costs no more patience */
    if (p.asked !== undefined) {
      if (p.t < TUNE.garageLine) return;
      p.t = 0;
      if (++p.asked < 3) return;
      G.phone = null;
      say('police', { got: 1, res: p.res, garage: true });
      return;
    }
    feel(-TUNE.drain.phone * dt);
    if (p.t < TUNE.ring) return;
    p.t = 0;
    answer[p.to](p);
  };
  return { stepPhone };
}
