/* The cameras. shot(p) says where to stand (p), what to look at (t) and how wide (f), for a walker at p.
   past: how many meters ago you passed the corner of a house or wall that sticks out, or null. Then the street camera
   swings out over the road, because from behind that corner would hide you.
   behind: the camera follows from behind, so "up" on the keyboard means forward. green: the council's picture. */
/* the street camera's look at something further on, such as a sign coming down: from behind and from the road side,
   so that you see it happen and can read it */
export const SPOT = (s) =>
  s.wide
    ? /* a car is much bigger than a sign: from further back, and high enough to show what is said above it */
      { p: [s.x - 9, 3.4, 3.4], t: [s.x - 0.3, 1.4, s.z + 0.3], f: 42 }
    : { p: [s.x - 5.4, 2.5, 1.7], t: [s.x + 0.4, 1.25, s.z + 0.25], f: 40 };

export const CAMERAS = {
  street: {
    behind: true,
    shot(p, past) {
      const low = { p: [p.x - 4.7, 3.05, Math.max(-1.6, Math.min(2.5, p.z * 0.75 + 1.15))], t: [p.x + 4.6, 0.9, p.z * 0.6 - 0.25] },
        out = { p: [p.x - 3.2, 3.3, 3.9], t: [p.x + 1.6, 0.9, p.z * 0.6 - 0.1] },
        k = past === null ? 0 : Math.max(0, Math.min(1, (4.5 - past) / 1.5)),
        mix = (a, b) => a.map((v, n) => v + (b[n] - v) * k);
      return { p: mix(low.p, out.p), t: mix(low.t, out.t), f: 50 };
    },
  },
  city: { shot: (p) => ({ p: [p.x + 15.6, 14.5, 21], t: [p.x + 3.6, 0.6, 0.2], f: 17.5 }) },
  cctv: { green: true, shot: (p) => ({ p: [p.x + 1.6, 11.5, 5.2], t: [p.x + 2.4, 0, -0.5], f: 40 }) },
};

/* the last corner behind you that sticks out this far into the sidewalk */
export function pastCorner(segs, x) {
  const near = segs.filter((s) => s.z > -1.5 && s.x1 <= x && x - s.x1 < 5).map((s) => x - s.x1);
  return near.length ? Math.min(...near) : null;
}
