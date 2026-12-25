/* Cars, police cars, crowns and hazard lights. */
import { farBoards } from './billboards.js';

import { PAINT } from '../content/looks.js';

export function createVehicles(kit) {
  const { T, words, street, scene, plate, MeshBuilder, random, pick, X0, X1, farSide } = kit;
  /* vehicles */
  function car(col, dk, o = {}) {
    const m = new MeshBuilder(),
      gl = '#34404f',
      tr = '#23252c';
    m.box(0, 0.36, 0, 4.1, 0.52, 1.8, col, { tx: 0.975, tz: 0.96 });
    m.box(0, 0.27, 0, 3.9, 0.2, 1.7, tr);
    m.box(-1.42, 0.88, 0, 1.15, 0.2, 1.7, col, { tx: 0.72, tz: 0.92, sx: 0.14 });
    m.box(0.5, 0.88, 0, 2.95, 0.2, 1.72, col, { tx: 0.97, tz: 0.97 });
    m.box(0.38, 1.06, 0, 2.95, 0.56, 1.6, gl, { tx: 0.68, tz: 0.83, sx: 0.12 });
    m.box(0.52, 1.6, 0, 1.96, 0.09, 1.32, col, { tx: 0.9, tz: 0.9 });
    m.box(1.72, 1.52, 0, 0.34, 0.07, 1.2, col);
    for (const s of [1, -1]) {
      m.box(-0.72, 1.06, s * 0.76, 0.1, 0.57, 0.06, col, { sx: 0.42, rx: -s * 0.18 });
      m.box(0.4, 1.06, s * 0.755, 0.1, 0.57, 0.07, tr, { rx: -s * 0.2 });
      m.box(1.38, 1.06, s * 0.745, 0.42, 0.57, 0.07, col, { rx: -s * 0.2, sx: -0.16 });
      m.box(-0.55, 1.06, s * 0.95, 0.22, 0.16, 0.18, o.mir || col);
      m.box(-0.02, 0.84, s * 0.9, 0.2, 0.05, 0.03, tr).box(0.98, 0.84, s * 0.9, 0.2, 0.05, 0.03, tr);
      m.box(-0.42, 0.42, s * 0.905, 0.025, 0.6, 0.01, dk).box(0.5, 0.42, s * 0.905, 0.025, 0.6, 0.01, dk);
      m.box(0, 0.62, s * 0.9, 3.1, 0.03, 0.02, dk);
      for (const x of [-1.28, 1.24]) {
        m.box(x, 0.34, s * 0.86, 0.92, 0.44, 0.12, tr, { tx: 0.72 });
        m.cyl(x, 0.35, s * 0.8, 0.36, 0.24, '#1b1c22', { rx: Math.PI / 2, n: 16 })
          .cyl(x, 0.35, s * 0.915, 0.24, 0.04, '#c9ced4', { rx: Math.PI / 2, n: 10 })
          .cyl(x, 0.35, s * 0.93, 0.07, 0.05, '#6d737b', { rx: Math.PI / 2, n: 6 });
        for (let k = 0; k < 5; k++)
          m.box(x + Math.cos(k * 1.257) * 0.15, 0.35 + Math.sin(k * 1.257) * 0.15 - 0.03, s * 0.94, 0.07, 0.06, 0.01, '#4a4f57');
      }
      m.box(-1.98, 0.68, s * 0.62, 0.14, 0.16, 0.42, '#fdf6df', { e: 1, ry: s * 0.22 });
      m.box(1.98, 0.78, s * 0.72, 0.1, 0.34, 0.24, '#e23b3b', { e: 1 });
      m.box(-2.02, 0.4, s * 0.68, 0.06, 0.1, 0.2, '#e6e9ec');
    }
    m.box(-2.03, 0.52, 0, 0.06, 0.2, 0.84, tr);
    m.box(-2.06, 0.6, 0, 0.03, 0.03, 0.78, '#c9ced4');
    m.box(-2.05, 0.35, 0, 0.04, 0.12, 0.56, '#f7f7f2').box(-2.055, 0.35, 0.25, 0.045, 0.12, 0.06, '#3a6fc4');
    m.box(2.02, 0.34, 0, 0.06, 0.16, 1.62, tr).box(2.03, 0.62, 0, 0.04, 0.13, 0.54, '#f7f7f2').box(2.035, 0.62, 0.24, 0.045, 0.13, 0.06, '#3a6fc4');
    m.box(1.7, 1.2, 0, 0.03, 0.03, 0.5, tr, { rz: 0.3 });
    if (o.police) {
      for (const s of [1, -1]) {
        m.box(0, 0.5, s * 0.905, 3.6, 0.2, 0.012, '#3d8fe0');
        for (let i = 0; i < 9; i++) m.box(-1.6 + i * 0.4, 0.5, s * 0.912, 0.2, 0.2, 0.012, '#f7f7f2', { sx: 0.12 });
      }
      for (let i = 0; i < 6; i++) m.box(2.035, 0.46, -0.7 + i * 0.28, 0.02, 0.12, 0.14, i % 2 ? '#f7f7f2' : '#3d8fe0');
      m.box(0.4, 1.68, 0, 0.3, 0.07, 1.2, tr);
    }
    const group = new T.Group(),
      b = m.done();
    group.add(b);
    group.body = b;
    if (o.police) {
      const a = new MeshBuilder().box(0.4, 1.75, 0.33, 0.28, 0.15, 0.52, '#4fa0ff', { e: 1 }).done(),
        c = new MeshBuilder().box(0.4, 1.75, -0.33, 0.28, 0.15, 0.52, '#cfe6ff', { e: 1 }).done(),
        l = new T.PointLight('#3b8bff', 0, 9, 1.5);
      l.position.set(0.4, 2.6, 0);
      group.add(a, c, l);
      group.beacons = [a, c, l];
      for (const s of [1, -1]) {
        const p = plate([words.police], '#ffffff', '#2c4a94', 1.05, { pad: 1 });
        p.position.set(0.42, 0.78, s * 0.915);
        p.rotation.y = s > 0 ? 0 : Math.PI;
        group.add(p);
      }
    }
    scene.add(group);
    return group;
  }
  /* a pickup: tall, long and very clean */
  function pickup(col, dk) {
    const m = new MeshBuilder(),
      gl = '#34404f',
      tr = '#23252c',
      steel = '#c9ced4';
    m.box(0, 0.5, 0, 6.1, 0.55, 1.96, col, { tx: 0.985, tz: 0.97 }).box(0, 0.36, 0, 5.8, 0.24, 1.8, tr);
    m.box(-2.2, 1.05, 0, 1.6, 0.26, 1.86, col, { tx: 0.86, tz: 0.94, sx: 0.08 });
    m.box(-0.25, 1.05, 0, 2.5, 0.2, 1.88, col);
    m.box(-0.25, 1.25, 0, 2.4, 0.58, 1.74, gl, { tx: 0.76, tz: 0.86, sx: 0.12 });
    m.box(-0.13, 1.82, 0, 1.86, 0.1, 1.5, col, { tx: 0.94, tz: 0.94 });
    /* the bed. Nothing has ever been in it */
    for (const s of [1, -1]) {
      m.box(2.02, 1.05, s * 0.9, 2.05, 0.34, 0.12, col).box(2.02, 1.39, s * 0.9, 2.05, 0.05, 0.16, tr);
      m.box(-1.02, 1.25, s * 0.84, 0.1, 0.59, 0.07, col, { sx: 0.3, rx: -s * 0.15 });
      m.box(-0.2, 1.25, s * 0.84, 0.1, 0.59, 0.07, tr, { rx: -s * 0.15 });
      m.box(0.82, 1.25, s * 0.83, 0.2, 0.59, 0.07, col, { rx: -s * 0.15 });
      m.box(-1.1, 1.24, s * 1.06, 0.24, 0.26, 0.22, tr);
      m.box(-0.45, 0.98, s * 0.97, 0.2, 0.05, 0.03, steel).box(0.55, 0.98, s * 0.97, 0.2, 0.05, 0.03, steel);
      m.box(0, 0.34, s * 0.98, 2.4, 0.07, 0.16, steel);
      for (const x of [-2, 1.9]) {
        m.box(x, 0.46, s * 0.94, 1.16, 0.56, 0.14, tr, { tx: 0.74 });
        m.cyl(x, 0.44, s * 0.86, 0.45, 0.28, '#1b1c22', { rx: Math.PI / 2, n: 16 })
          .cyl(x, 0.44, s * 1.01, 0.27, 0.04, steel, { rx: Math.PI / 2, n: 8 })
          .cyl(x, 0.44, s * 1.03, 0.09, 0.05, '#4a4f57', { rx: Math.PI / 2, n: 6 });
      }
      m.box(-3.02, 0.92, s * 0.72, 0.12, 0.2, 0.42, '#fdf6df', { e: 1 });
      m.box(3.03, 0.86, s * 0.84, 0.08, 0.44, 0.2, '#e23b3b', { e: 1 });
    }
    m.box(3, 0.95, 0, 0.12, 0.44, 1.7, col).box(3.07, 1.18, 0, 0.03, 0.06, 0.34, tr);
    m.box(2.02, 1.03, 0, 1.95, 0.05, 1.7, dk);
    m.box(-3.05, 0.76, 0, 0.08, 0.36, 1.02, tr).box(-3.09, 0.9, 0, 0.03, 0.05, 0.98, steel).box(-3.09, 0.8, 0, 0.03, 0.04, 0.98, steel);
    m.box(-3.08, 0.4, 0, 0.14, 0.2, 1.8, steel).box(3.08, 0.42, 0, 0.14, 0.18, 1.8, steel);
    m.box(3.16, 0.46, 0, 0.02, 0.13, 0.54, '#f7f7f2').box(3.165, 0.46, 0.24, 0.02, 0.13, 0.06, '#3a6fc4');
    m.box(-3.16, 0.44, 0, 0.02, 0.13, 0.54, '#f7f7f2').box(-3.165, 0.44, 0.24, 0.02, 0.13, 0.06, '#3a6fc4');
    const group = new T.Group();
    group.body = m.done();
    group.add(group.body);
    scene.add(group);
    return group;
  }
  const CURB = 0.15;
  const hazard = () =>
    new MeshBuilder()
      .box(-1.98, 0.6, 0.83, 0.16, 0.14, 0.14, '#ffb02e', { e: 1 })
      .box(1.95, 0.66, 0.84, 0.14, 0.14, 0.12, '#ffb02e', { e: 1 })
      .box(-1.98, 0.6, -0.83, 0.16, 0.14, 0.14, '#ffb02e', { e: 1 })
      .box(1.95, 0.66, -0.84, 0.14, 0.14, 0.12, '#ffb02e', { e: 1 })
      .done();
  const crownMesh = () => {
    const m = new MeshBuilder();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283,
        x = Math.cos(a) * 0.52,
        z = Math.sin(a) * 0.52;
      m.box(x, 0, z, 0.3, 0.34, 0.09, '#ffd23f', { ry: -a + Math.PI / 2 });
      if (i % 2 === 0) m.box(x, 0.3, z, 0.27, 0.42, 0.09, '#ffd23f', { ry: -a + Math.PI / 2, tx: 0.08 });
      m.box(x * 1.09, 0.1, z * 1.09, 0.11, 0.11, 0.05, i % 2 ? '#23252c' : '#d8433c', { ry: -a + Math.PI / 2, rz: 0.78 });
    }
    return m.done();
  };
  const cars = {};
  function carMesh(c) {
    let m = cars[c.id];
    if (m) return m;
    const p = PAINT[c.style % 8];
    m = c.kind === 'police' ? car('#35529c', '#26396e', { police: 1 }) : c.kind === 'big' ? pickup(p[0], p[1]) : car(p[0], p[1]);
    const roof = c.kind === 'big' ? [-0.15, 1.92] : [0.5, 1.69]; /* where a crown goes */
    if (c.turn) {
      const o = new T.Group();
      scene.remove(m);
      o.add(m);
      m.rotation.y = (c.turn * Math.PI) / 2;
      o.inner = m;
      o.cz = c.kind === 'big' ? c.turn * 0.15 : c.turn * -0.42;
      scene.add(o);
      m = o;
    }
    m.roof = roof;
    if (c.hazards) {
      m.hazardLights = hazard();
      m.add(m.hazardLights);
    }
    m.position.set(c.x, c.tilt ? 0.075 : CURB, c.z);
    if (c.tilt) {
      m.rotation.x = 0.085;
      if (!m.hazardLights) {
        m.hazardLights = hazard();
        m.add(m.hazardLights);
      }
    }
    if (c.crowned) {
      m.crown = crownMesh();
      m.crown.position.set(roof[0], roof[1], 0);
      m.add(m.crown);
    }
    m.on = !!(c.kind === 'police');
    cars[c.id] = m;
    return m;
  }
  for (const c of street.cars) carMesh(c);
  /* parked cars across the road */
  const boards = farBoards(street);
  for (let x = X0 + 6, i = 0; x < X1; x += 9 + random() * 13, i++) {
    if (street.bays.some((b) => Math.abs(b.x - x) < 5.4) || boards.some((b) => Math.abs(b.x - x) < 6)) continue;
    const p = pick(PAINT),
      m = car(p[0], p[1]),
      h = random() < 0.55;
    m.position.set(x, h ? 0.075 : CURB, h ? 9.8 : 11.3);
    if (h) m.rotation.x = -0.085;
    farSide.add(m);
  }
  return { car, cars, carMesh, crownMesh, PAINT, CURB };
}
