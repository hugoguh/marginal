/* What you come across: pastries, the stone, cars you have not met yet, and things worth a call.
   Needs from the rules kit: G, S, W, say, soothe, streak, near, whoTo, topic, worthACall. */
import { TUNE } from './tune.js';

export function createFinds({ G, S, W, say, soothe, streak, near, whoTo, topic, worthACall }) {
  const met = new Set(),
    tipped = new Set();
  let stoneSeen = false,
    /* the poem about the car answers the poem about the stone, so it waits until the stone is behind you */
    verse = 0;
  const look = () => {
    /* pastries */
    for (const p of S.pastries)
      if (!p.got && Math.abs(p.x - G.x - W.ox * 0.5) < W.hx + 0.42 && Math.abs(p.z - G.z) < W.hz + 0.34) {
        p.got = true;
        soothe(TUNE.gain.pastry);
        G.pastries++;
        say('pastry', { id: p.id });
        streak();
      }
    /* in the middle of the way there was a car. Or only a stone. Said by those who know the poem */
    const ahead = near();
    if (ahead && ahead.k === 'car' && !met.has(ahead.ref.id)) {
      met.add(ahead.ref.id);
      if (W.reads && (stoneSeen || !S.stone || G.x > S.stone.x + 1)) say('meet', { id: ahead.ref.id, n: ++verse });
    }
    if (ahead && !G.phone && worthACall(ahead) && !tipped.has(topic(ahead))) {
      tipped.add(topic(ahead));
      say('tip', { about: whoTo(ahead) });
    }
    if (!stoneSeen && S.stone && !G.onRoad && Math.abs(S.stone.x - G.x) < 0.9) {
      stoneSeen = true;
      soothe(TUNE.gain.stone);
      if (W.reads) say('stone');
    }
  };
  return { look };
}
