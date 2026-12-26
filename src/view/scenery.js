/* The street itself: ground, buildings, the far side, hills and sky, doors, pastries, and the abyss. */
import { TUNE } from '../rules/tune.js';
import { PROPS } from '../content/props.js';
import { ERRANDS } from '../content/errands.js';
import { CITY } from '../content/city.js';

export function createScenery(kit) {
  const { T, words, street, scene, plate, MeshBuilder, glow, random, pick, tuft, house, stoneWall, hedge, bush, hydra, pole, wire } = kit;
  /* ground, in pieces of 24 m so that only what is near gets drawn */
  const X0 = -40,
    X1 = street.end + 20,
    CH = 24,
    chunks = {},
    ck = (x) => {
      const i = Math.floor(x / CH);
      return (chunks[i] = chunks[i] || { g: new MeshBuilder(), rd: new MeshBuilder(), far: new MeshBuilder() });
    };
  for (let x = X0; x < X1; x += 8) {
    const c = ck(x + 4);
    c.g.box(x + 4, -0.3, -2, 8, 0.42, 4, '#77766f');
    c.g.box(x + 4, -0.25, -14, 8, 0.3, 22, '#7ba05a');
    c.rd.box(x + 4, -0.4, 5, 8, 0.4, 9.98, '#4e525c');
    c.g.box(x + 4, -0.3, 12, 8, 0.42, 4, '#77766f');
  }
  for (const z of [-0.1, 10.1])
    for (let x = X0; x < X1;) {
      const w = 0.55 + random() * 0.6;
      if (!(z < 0 && street.ramps.some((p) => Math.abs(p.x - x - w / 2) < p.hw)))
        ck(x).g.box(x + w / 2, -0.1, z, w - 0.03, 0.25 + random() * 0.03, 0.24 + random() * 0.03, pick(['#4c4e55', '#565860', '#44464e', '#5f6066']));
      x += w;
    }
  for (const p of street.ramps) {
    const m = ck(p.x).g;
    m.box(p.x, -0.06, -0.14, p.hw * 2, 0.17, 0.36, '#d9c04a', { rx: 0.36 });
    for (let i = 0; i < 4; i++) m.box(p.x - p.hw + 0.25 + i * 0.4, 0.025, -0.12, 0.1, 0.1, 0.3, '#8a7a30', { rx: 0.36 });
  }
  for (let i = 0; i < (X1 - X0) * 4; i++) {
    const x = X0 + random() * (X1 - X0);
    ck(x).rd.box(x, 0, 0.2 + random() * 9.6, 0.1 + random() * 0.9, 0.006, 0.05 + random() * 0.16, pick(['#565b66', '#484c56', '#5d626d', '#525762']));
  }
  {
    const c = document.createElement('canvas');
    c.width = 1020;
    c.height = 44;
    const q = c.getContext('2d');
    for (let x = 0; x < 1020; x++)
      for (let y = 0; y < 44; y++) {
        const conc = x > 300 && x < 500;
        let a;
        if (conc) {
          const n = random() * 16,
            j = x % 34 < 1;
          a = j ? [92, 94, 84] : [146 + n, 144 + n, 132 + n];
          if (Math.sin(x * 0.05 + Math.sin(y * 0.2) * 2) > 0.93) a = [104, 110, 92];
        } else {
          const row = y >> 2,
            ox = (row % 2) * 2,
            ed = y % 4 === 0 || (x + ox) % 5 === 0,
            h = (((((x + ox) / 5) | 0) * 73 + row * 151) % 19) / 19;
          a = ed ? (random() < 0.55 ? [96, 116, 66] : [74, 78, 68]) : [112 + h * 30, 113 + h * 28, 110 + h * 24];
          const u = (x % 102) - 51,
            v = y - 22,
            k = ((x / 102) | 0) % 2,
            mo = k
              ? Math.abs(u) <= 7 && Math.abs(v) <= 5 && Math.abs(u) * 0.55 + Math.abs(v) < 8
              : (Math.abs(u) <= 2 && Math.abs(v) <= 9) || (Math.abs(v) <= 2 && Math.abs(u) <= 9) || (Math.abs(u) === Math.abs(v) && Math.abs(u) < 7);
          if (mo && !ed) a = [226 + h * 20, 220 + h * 18, 206 + h * 16];
        }
        if ((y < 3 && random() < 0.5) || (y > 40 && random() < 0.35)) a = [104 + random() * 24, 128 + random() * 24, 62];
        q.fillStyle = `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})`;
        q.fillRect(x, y, 1, 1);
      }
    for (const z of [-1.51, 11.51]) {
      const t = new T.CanvasTexture(c);
      t.wrapS = T.RepeatWrapping;
      t.repeat.set((X1 - X0) / 60, 1);
      t.magFilter = T.NearestFilter;
      t.generateMipmaps = false;
      t.minFilter = T.LinearFilter;
      const m = new T.Mesh(new T.PlaneGeometry(X1 - X0, 2.58), new T.MeshLambertMaterial({ map: t }));
      m.rotation.x = -Math.PI / 2;
      m.position.set((X0 + X1) / 2, 0.152, z);
      m.receiveShadow = true;
      scene.add(m);
    }
  }
  for (let i = 0; i < (X1 - X0) * 1.1; i++) {
    const k = random() < 0.7,
      x = X0 + random() * (X1 - X0);
    tuft(k ? ck(x).rd : ck(x).g, x, k ? 0 : 0.15, k ? 0.08 : -0.3, 0.8);
  }
  for (let i = 0; i < (X1 - X0) * 3.2; i++) {
    const x = X0 + random() * (X1 - X0),
      k = random();
    (k < 0.55 ? ck(x).g : ck(x).rd).box(
      x,
      k < 0.55 ? 0.155 : 0.005,
      k < 0.55 ? -2.5 + random() * random() * 2.2 : 0.1 + random() * random() * 2.4,
      0.1 + random() * 0.12,
      0.014,
      0.09 + random() * 0.1,
      pick(['#d2763a', '#c2622e', '#e0943f', '#b3552c', '#e6b04a']),
      { ry: random() * 3 },
    );
  }
  for (let x = 11; x < X1 - 20; x += 34) ck(x).rd.cyl(x, 0.02, 4, 0.42, 0.02, '#33363f');
  /* legal parking is just a few white marks */
  const marks = (m, x, z, w, d, y) => {
    for (const side of [-1, 1])
      for (const end of [-1, 1])
        m.box(x + (side * w) / 2, y, z + end * (d / 2 - 0.25), 0.1, 0.012, 0.5, '#e9ebee').box(
          x + side * (w / 2 - 0.25),
          y,
          z + (end * d) / 2,
          0.5,
          0.012,
          0.1,
          '#e9ebee',
        );
  };
  for (const b of street.bays) {
    if (!b.inset) {
      marks(ck(b.x).rd, b.x, 8.6, 5, 2, 0.004);
      continue;
    }
    /* cut into the sidewalk, which gets what is left */
    const m = ck(b.x).g;
    m.box(b.x, 0.1, -b.inset / 2 + 0.05, b.w + 0.1, 0.06, b.inset + 0.1, '#565a63');
    m.box(b.x, 0.1, -b.inset - 0.06, b.w + 0.3, 0.14, 0.14, '#5f6066');
    marks(m, b.x, -b.inset / 2, b.w - 0.1, b.inset - 0.15, 0.162);
  }
  /* the houses, walls and hedges */
  const HS = CITY.houses.map((look) => (m, x, w, o) => house(m, x, w, look.height, look.wall, { ...look, ...o }));
  let hp = street.seed % HS.length;
  /* a house with the next look in line */
  const dwelling = ({ m, s, w, x, o }, looks, more) => {
    hp = (hp + 1 + (s.v % 2)) % HS.length;
    HS[looks ? looks[hp % 2] : hp](m, x, w - 0.1, { ...o, doorIndex: s.v % Math.max(2, Math.round((w - 0.1) / 2.3)), ...more });
  };
  const garageDoor = (m, s) => {
    const X = s.garage;
    m.box(X, 0.14, s.z - 0.02, 2.9, 2.62, 0.16, '#d9d5c8')
      .box(X, 0.14, s.z + 0.04, 2.46, 2.36, 0.08, '#17181d')
      .box(X, 2.3, s.z + 0.12, 2.46, 0.3, 0.14, '#8f979c');
    for (let i = 0; i < 3; i++) m.box(X, 2.33 + i * 0.09, s.z + 0.2, 2.4, 0.03, 0.02, '#6f777c');
    const g = plate([words.garage], '#23252c', '#ffffff', 1.7, { pad: 2, border: '#23252c' });
    g.position.set(X, 3.06, s.z + 0.16);
    scene.add(g);
    m.cyl(X - 1.24, 3.06, s.z + 0.08, 0.25, 0.05, '#d8433c', { rx: Math.PI / 2, n: 16 })
      .cyl(X - 1.24, 3.06, s.z + 0.11, 0.18, 0.05, '#2f6fe0', { rx: Math.PI / 2, n: 16 })
      .box(X - 1.24, 3.04, s.z + 0.14, 0.38, 0.05, 0.02, '#d8433c', { rz: -0.78 });
  };
  /* how each kind of building in b.seg() is drawn. x is its middle, w its width, s.x0 and s.x1 its ends.
     o goes on to house(), stoneWall() and hedge(), so that they also work across the road */
  const kinds = {
    house(place) {
      const { m, s } = place,
        doorsAt = s.doors ? street.doors.filter((d) => d.x > s.x0 && d.x < s.x1).map((d) => d.x + 0.62) : null;
      dwelling(place, null, { ...(doorsAt ? { doorsAt, flush: 1 } : {}), ...(s.garage ? { garageAt: s.garage } : {}) });
      if (s.garage) garageDoor(m, s);
    },
    /* sticks out over the sidewalk, with a door in each side */
    jut(place) {
      const { m, s } = place;
      dwelling(place, [3, 1], { flush: 1 });

      for (const [X, d] of [
        [s.x0 + 0.02, -1],
        [s.x1 - 0.02, 1],
      ]) {
        m.box(X + d * 0.02, 0.14, -1.32, 0.1, 2.34, 1.12, '#f3f1ea')
          .box(X + d * 0.06, 0.16, -1.32, 0.1, 2.16, 0.88, '#b7443e')
          .box(X + d * 0.12, 1.1, -1.02, 0.06, 0.08, 0.08, '#e2c25a')
          .box(X + d * 0.2, 0.13, -1.32, 0.4, 0.09, 1.1, '#5f6066');
        for (let k = 0; k < 2; k++) m.box(X + d * 0.115, 0.4 + k * 0.9, -1.32, 0.02, 0.66, 0.6, '#8c3430');
      }
      const cx = (s.x0 + s.x1) / 2;
      m.box(cx, 4.2, -1.9, 0.8, 2.1, 0.8, '#f1eee6').box(cx, 6.3, -1.9, 0.96, 0.16, 0.96, '#666972').box(cx, 6.44, -1.9, 0.5, 0.28, 0.5, '#b95f44');
    },
    wall({ m, s, w, far, o }) {
      stoneWall(m, s.x0 + 0.05, s.x1 - 0.05, 2.3 + (s.v % 4) * 0.1, o);
      const zz = far ? 16 : s.z - 2;
      for (let i = 0; i < w / 2.6; i++)
        bush(m, s.x0 + 1.2 + i * 2.6, 2, zz, 1 + random() * 0.5, random() < 0.2 ? ['#6f9a48', '#83ad55', '#5f8a40'] : null);
    },
    lot({ m, s, w, x }) {
      m.box(x, -0.1, -5.1, w, 0.245, 4.7, '#5a5e66');
      stoneWall(m, s.x0 + 0.05, s.x1 - 0.05, 2.2, { z: -7.1 });
      for (const X of [s.x0 + 1.4, s.x0 + 4.4, s.x0 + 7.6, s.x0 + 11]) m.box(X, 0.14, -5, 0.1, 0.02, 4.2, '#e4e6ea');
      for (const X of [s.x0 + 0.2, s.x1 - 0.2]) m.box(X, 0.1, -5, 0.34, 1.1, 4.6, '#6f7278');
      m.box(s.x0 + 7.6, 0.1, -6.6, 0.09, 2.5, 0.09, '#d8d4e6')
        .box(s.x0 + 7.6, 2.1, -6.55, 0.62, 0.62, 0.05, '#2f6fe0')
        .box(s.x0 + 7.52, 2.22, -6.51, 0.08, 0.38, 0.02, '#ffffff')
        .box(s.x0 + 7.62, 2.42, -6.51, 0.2, 0.18, 0.02, '#ffffff');
      for (let i = 0; i < 4; i++) bush(m, s.x0 + 1.6 + i * 3.1, 1.4, -8.6, 1.3);
    },
    hedge({ m, s, w, far, o }) {
      hedge(m, s.x0 + 0.05, s.x1 - 0.05, 2.5 + (s.v % 4) * 0.15, o);
      for (let i = 0; i < w / 4; i++) bush(m, s.x0 + 2 + i * 4, 2.2, far ? 17 : -5.4, 1.2 + random() * 0.5);
    },
    shop({ m, s, w, x }) {
      ERRANDS[street.goal].building(kit, m, s, x, w);
    },
  };
  const build = (m, s, far) => {
    const o = far ? { z: 14, f: -1 } : { z: s.z - 0.12 };
    kinds[s.k]({ m, s, far, o, w: s.x1 - s.x0, x: (s.x0 + s.x1) / 2 });
  };
  {
    const s0 = { k: 'house', x0: X0, x1: -14, z: -2.6, v: 3 };
    let a = X0;
    while (a < -14) {
      const w = Math.min(9, -14 - a);
      build(ck(a + w / 2).g, { ...s0, x0: a, x1: a + w, v: (random() * 99) | 0 });
      a += w;
    }
  }
  for (const s of street.segs) build(ck((s.x0 + s.x1) / 2).g, s);
  for (let a = X0; a < X1;) {
    const k = pick(['house', 'house', 'house', 'wall', 'hedge']),
      w = 8 + random() * 3;
    build(ck(a + w / 2).far, { k, x0: a, x1: a + w, z: 14, v: (random() * 99) | 0 }, 1);
    a += w;
  }
  for (let x = X0; x < X1; x += 4.6)
    bush(
      ck(x).g,
      x + random() * 2,
      0.6 + random(),
      -11 - random() * 7,
      1.4 + random() * 0.8,
      random() < 0.25 ? ['#c98a3f', '#b9743a', '#a8883f'] : null,
    );
  const thin = [],
    solo = (x, z, f) => {
      const m = new MeshBuilder();
      f(m);
      const o = m.done();
      o.px = x;
      o.pz = z;
      scene.add(o);
      thin.push(o);
    };
  {
    let last = null;
    for (const x of street.poles ? [-29, ...street.poles, street.end + 12] : []) {
      solo(x, -0.36, (m) => pole(m, x, -0.36, 1));
      if (last !== null) wire(ck((x + last) / 2).g, last, x, -0.36);
      last = x;
    }
    last = null;
    for (let x = X0 + 4; x < X1; x += 20) {
      pole(ck(x).far, x, 10.5, -1);
      if (last !== null) wire(ck((x + last) / 2).far, last, x, 10.5);
      last = x;
    }
  }
  for (const p of street.posts) solo(p.x, p.z, (m) => PROPS[p.k].draw && PROPS[p.k].draw(kit, m, p));
  for (let i = 0; i < (X1 - X0) / 9; i++) {
    const x = X0 + random() * (X1 - X0);
    hydra(ck(x).far, x, 0.4, 11.9 + random() * 0.8, 0.9 + random() * 0.4);
  }
  const road = new T.Group(),
    farSide = new T.Group();
  for (const i in chunks) {
    scene.add(chunks[i].g.done());
    road.add(chunks[i].rd.done());
    farSide.add(chunks[i].far.done());
  }
  /* crosswalks are separate, because the council can take them away */
  const crosswalks = {};
  for (const x of street.crossings) {
    const m = new MeshBuilder();
    for (let i = 0; i < 6; i++) m.box(x, 0, 0.9 + i * 1.5, 2 * TUNE.crossing, 0.014, 0.75, '#e4e6ea');
    road.add((crosswalks[x] = m.done()));
  }
  scene.add(road, farSide);
  /* hills, sea and sky travel with you */
  const sky = new MeshBuilder(),
    { horizon } = CITY;
  sky.box(120, -3, 20, 100, 0.1, 260, horizon.water, { e: 1 });
  for (let i = 0; i < 60; i++) sky.box(80 + random() * 70, -2.88, -10 + random() * 40, 0.5, 0.03, 1 + random() * 4, pick(horizon.glints), { e: 1 });
  const hh = (x, z) => horizon.hills.reduce((y, h) => y + h.high * Math.exp(-((z - h.z) ** 2) / h.dz - (x - h.x) ** 2 / h.dx), -4);
  for (let i = 0; i < 22; i++)
    for (let j = 0; j < 66; j++) {
      const x = 78 + i * 2.6,
        z = -72 + j * 2.6,
        a = hh(x, z),
        b = hh(x + 2.6, z),
        c = hh(x, z + 2.6),
        d = hh(x + 2.6, z + 2.6);
      if (Math.max(a, b, c, d) < -2.9) continue;
      const group = new T.BufferGeometry();
      group.setAttribute(
        'position',
        new T.Float32BufferAttribute([x, a, z, x, c, z + 2.6, x + 2.6, b, z, x + 2.6, b, z, x, c, z + 2.6, x + 2.6, d, z + 2.6], 3),
      );
      const ci = ((i / 3) | 0) * 7 + ((j / 4) | 0) * 5,
        he = j % 4 === 0 || i % 3 === 0;
      sky.geo(group, 0, 0, 0, he ? horizon.hedges : horizon.fields[ci % horizon.fields.length], { e: 1 });
      if (!he && random() < 0.06) sky.box(x + 1.3, (a + d) / 2, z + 1.3, 0.3, 0.35, 0.6, horizon.walls, { e: 1 });
      if (he && random() < 0.05)
        sky
          .box(x + 1.3, (a + d) / 2, z + 1.3, 1.1, 0.8, 1.4, horizon.walls, { e: 1 })
          .box(x + 1.3, (a + d) / 2 + 0.8, z + 1.3, 1.2, 0.4, 1.5, horizon.roofs, { e: 1 });
    }
  for (let i = 0; i < 16; i++) {
    const z = -60 + i * 9 + random() * 6,
      y = 17 + random() * 13;
    for (let k = 0; k < 5; k++)
      sky.box(168, y + random() * 1.6, z + k * 2.6, 1, 1.1 + random() * 1.4, 3.6 + random() * 3, pick(['#ffffff', '#e6ebee', '#d5dde3']), { e: 1 });
  }
  const skyDome = sky.done();
  skyDome.children.forEach((m) => {
    m.material = glow.clone();
    m.material.fog = false;
    m.material.side = T.DoubleSide;
    m.frustumCulled = false;
  });
  scene.add(skyDome);
  /* the street as an abyss: built the first time it is asked for */
  let cliffG = null;
  function showCliff(v) {
    if (v && !cliffG) makeCliff();
    if (cliffG) cliffG.visible = v;
    road.visible = !v;
  }
  function makeCliff() {
    cliffG = new T.Group();
    const mix = (a, k) => '#' + new T.Color(a).lerp(new T.Color('#a9c6d2'), k).getHexString();
    for (let s = X0; s < X1; s += CH) {
      const cl = new MeshBuilder();
      cl.box(s + 12, -46, -12.2, CH, 45.8, 23.6, '#4c5058');
      cl.box(s + 12, -46, 12.4, CH, 45.6, 4.4, '#4c5058');
      for (let x = s; x < s + CH;) {
        const w = Math.min(s + CH - x, 0.7 + random() * 1.1);
        let y = -0.12;
        while (y > -30) {
          const h = 1.2 + random() * 3.6,
            k = Math.min(0.92, Math.max(0, -y / 34)),
            d = 0.25 + random() * 0.5;
          cl.box(
            x + w / 2,
            y - h,
            -0.42 + random() * 0.16 - (y > -1 ? 0.1 : 0),
            w - 0.04,
            h - 0.05,
            d,
            mix(pick(['#4a4b52', '#5a5a5e', '#3f4148', '#66625c', '#54504a']), k),
          );
          if (y > -14 && random() < 0.1) cl.box(x + w / 2, y - 0.05, -0.1, w * 0.8, 0.12, 0.3, pick(['#7fae4a', '#5f9440', '#93bf55']));
          y -= h;
        }
        x += w;
      }
      for (let x = s; x < s + CH; x += 2)
        for (let y = 0; y < 6; y++)
          cl.box(x + 1, -0.4 - (y + 1) * 5, 10.3, 1.94, 4.9, 0.5, mix(pick(['#4a4b52', '#5a5a5e', '#3f4148']), (y + 1) / 6.5));
      if (random() < 0.7) {
        const x = s + random() * CH,
          y = -6 - random() * 8,
          z = 2.5 + random() * 5;
        for (const q of [-1, 1]) cl.box(x + q * 0.33, y, z, 0.62, 0.05, 0.16, '#ffffff', { e: 1, rz: q * 0.35 });
        cl.box(x, y - 0.06, z, 0.16, 0.12, 0.4, '#eef2f4', { e: 1 });
      }
      cliffG.add(cl.done());
    }
    const fl = new MeshBuilder();
    fl.box((X0 + X1) / 2, -41, 5, 900, 0.1, 400, '#a9c6d2', { e: 1 });
    cliffG.add(fl.done());
    scene.add(cliffG);
  }
  const plank = new MeshBuilder()
    .box(0, -0.1, 0, 1.5, 0.08, 0.34, '#b98a50')
    .box(0, -0.1, 0.36, 1.5, 0.08, 0.32, '#a87a44')
    .box(0, -0.1, -0.36, 1.5, 0.08, 0.32, '#c49a60')
    .done();
  scene.add(plank);
  /* swinging doors */
  const doorMeshes = street.doors.map((d) => {
    const group = new T.Group(),
      m = new MeshBuilder();
    m.box(0.6, 0.2, 0, 1.2, 2.4, 0.09, '#2a6b52')
      .box(1.05, 1.2, 0.08, 0.08, 0.08, 0.08, '#e2c25a')
      .box(1.05, 1.2, -0.08, 0.08, 0.08, 0.08, '#e2c25a');
    for (let k = 0; k < 3; k++)
      m.box(0.6, 0.36 + k * 0.72, 0.05, 0.8, 0.56, 0.02, '#1f5641').box(0.6, 0.36 + k * 0.72, -0.05, 0.8, 0.56, 0.02, '#1f5641');
    group.add(m.done());
    group.position.set(d.x, 0, d.z);
    const w = plate(['!'], '#2a1f45', '#ffd23f', 0.4, { glow: 1, pad: 1, border: '#2a1f45', two: 1 });
    w.position.set(0.6, 3.3, 0.5);
    group.warn = w;
    const H = new T.Group();
    H.add(w);
    H.position.copy(group.position);
    scene.add(group, H);
    group.d = d;
    return group;
  });
  /* the stone */
  if (street.stone) {
    const { x, z } = street.stone;
    scene.add(
      new MeshBuilder()
        .box(x, 0.12, z, 0.46, 0.2, 0.36, '#77796f', { ry: 0.4, tx: 0.8, tz: 0.8 })
        .box(x + 0.03, 0.31, z, 0.3, 0.1, 0.24, '#8d8f85', { ry: 0.4, tx: 0.6, tz: 0.6 })
        .done(),
    );
  }
  /* pastries */
  const pastryMeshes = street.pastries.map((p) => {
    const group = new MeshBuilder()
      .cyl(0, 0, 0, 0.2, 0.12, '#c98a3a', { n: 12, r2: 0.24 })
      .cyl(0, 0.075, 0, 0.2, 0.05, '#ffd75e', { n: 12, e: 1 })
      .box(0.05, 0.1, 0.04, 0.09, 0.02, 0.08, '#a85a24')
      .box(-0.07, 0.1, -0.05, 0.07, 0.02, 0.06, '#a85a24')
      .done();
    group.scale.setScalar(1.35);
    group.position.set(p.x, 0.55, p.z);
    scene.add(group);
    group.p = p;
    return group;
  });
  return { X0, X1, farSide, skyDome, thin, plank, doorMeshes, pastryMeshes, crosswalks, showCliff };
}
