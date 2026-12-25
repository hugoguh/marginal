/* Builds a person out of boxes. Characters pass clothes, hair and proportions. */
export function createPeople(kit) {
  const { T, MeshBuilder } = kit;
  const SKIN = ['#f2b98f', '#c98a63', '#8a5a44', '#e8a982'];
  function part(f, x, y, z) {
    const m = new MeshBuilder();
    f(m);
    const group = m.done(),
      p = new T.Group();
    p.add(group);
    p.position.set(x, y, z);
    return p;
  }
  /* A person, facing z. Options, all but the colors optional:
     size: k (overall scale), leg (length), tw and th (width and height of the body), hd (head)
     colors: top, pants, skin, hair, shoe, sock, stripe, skirt, scarf, pack (a backpack), cap
     details: vneck, belly, long (hair), bun, tache, specs
     Gives a group with parts: legL, legR, armL, armR, body. Set `fix` on an arm to keep walking from moving it. */
  function person(o) {
    const group = new T.Group(),
      k = o.k || 1,
      L = o.leg || 0.78,
      tw = o.tw || 0.44,
      th = o.th || 0.56,
      sk = o.skin;
    const leg = (s) =>
      part(
        (m) => {
          m.box(0, -L, 0, 0.17, L, 0.2, o.pants).box(0, -L, 0.05, 0.18, 0.1, 0.32, o.shoe || '#2a2540');
          if (o.sock) m.box(0, -L + 0.1, 0, 0.18, 0.12, 0.21, o.sock);
        },
        s * 0.12,
        L,
        0,
      );
    const arm = (s) =>
      part((m) => m.box(0, -0.44, 0, 0.13, 0.44, 0.17, o.top).box(0, -0.55, 0, 0.12, 0.12, 0.14, sk), s * (tw / 2 + 0.07), L + th - 0.04, 0);
    const b = part(
      (m) => {
        if (o.skirt) m.box(0, -0.38, 0, tw + 0.2, 0.44, 0.42, o.skirt, { tx: 0.72, tz: 0.75 });
        m.box(0, 0, 0, tw, th, 0.27, o.top);
        if (o.stripe) m.box(0, 0.2, 0, tw + 0.01, 0.1, 0.28, o.stripe);
        if (o.belly) m.box(0, 0.02, 0.2, 0.38, 0.36, 0.24, o.top).box(0, 0.07, 0.33, 0.27, 0.24, 0.1, o.top);
        if (o.pack)
          m.box(0, 0.08, -0.24, 0.4, 0.44, 0.24, o.pack)
            .box(0, 0.12, -0.38, 0.28, 0.2, 0.08, '#ffd05a')
            .box(0.13, 0.1, 0.14, 0.07, 0.46, 0.02, o.pack)
            .box(-0.13, 0.1, 0.14, 0.07, 0.46, 0.02, o.pack);
        if (o.scarf) m.box(0, th - 0.06, 0, 0.34, 0.12, 0.34, o.scarf).box(0.1, th - 0.34, 0.16, 0.1, 0.3, 0.05, o.scarf);
        if (o.vneck) m.box(0, th - 0.2, 0.14, 0.14, 0.2, 0.01, '#ffffff');
        const H = o.hd || 0.32,
          y = th + 0.05;
        m.box(0, th - 0.02, 0, 0.13, 0.1, 0.13, sk).box(0, y, 0, H, H, H * 0.95, sk);
        const e = H / 2;
        m.box(-0.075, y + H * 0.42, e - 0.005, 0.05, 0.07, 0.02, '#2a1f35')
          .box(0.075, y + H * 0.42, e - 0.005, 0.05, 0.07, 0.02, '#2a1f35')
          .box(0, y + H * 0.3, e + 0.01, 0.05, 0.06, 0.05, sk)
          .box(0, y + H * 0.14, e - 0.004, 0.11, 0.028, 0.02, '#a34a4a')
          .box(-0.075, y + H * 0.62, e, 0.08, 0.025, 0.02, o.hair, { rz: -0.25 })
          .box(0.075, y + H * 0.62, e, 0.08, 0.025, 0.02, o.hair, { rz: 0.25 });
        m.box(0, y + H * 0.78, -0.01, H + 0.05, H * 0.32, H + 0.04, o.hair).box(0, y + H * 0.25, -H / 2 + 0.01, H + 0.05, H * 0.6, 0.09, o.hair);
        if (o.long)
          m.box(0, y - 0.26, -H / 2 - 0.01, H + 0.02, 0.6, 0.12, o.hair)
            .box(H / 2 + 0.01, y - 0.02, -0.05, 0.05, 0.3, 0.2, o.hair)
            .box(-H / 2 - 0.01, y - 0.02, -0.05, 0.05, 0.3, 0.2, o.hair);
        if (o.bun) m.box(0, y + H * 1.0, -0.12, 0.18, 0.16, 0.18, o.hair);
        if (o.cap) m.box(0, y + H * 0.82, 0, H + 0.09, 0.13, H + 0.08, o.cap).box(0, y + H * 0.82, H / 2 + 0.08, H, 0.05, 0.16, o.cap);
        if (o.tache) m.box(0, y + H * 0.2, e + 0.02, 0.2, 0.05, 0.04, '#f4f1fb');
        if (o.specs) m.box(0, y + H * 0.44, e + 0.012, 0.27, 0.025, 0.02, '#2a2540');
      },
      0,
      L,
      0,
    );
    const p = { legL: leg(-1), legR: leg(1), armL: arm(-1), armR: arm(1), body: b };
    group.add(p.legL, p.legR, p.armL, p.armR, b);
    group.parts = p;
    group.scale.setScalar(k);
    group.leg = L;
    return group;
  }
  return { SKIN, part, person };
}
