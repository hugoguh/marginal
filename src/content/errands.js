/* Reasons to leave the house. The words for each one are in words/en.js and words/pt.js, under `goals` and `world`.
   opens: the clock at the start, in minutes. finale: extra obstacles before the end. door: what stands at the door itself (x). building: what waits at the end. */
export const ERRANDS = {
  bakery: {
    opens: 12 * 60 + 57,
    /* half on the sidewalk, right at the door: somebody else came for bread */
    door(b, x) {
      b.car(x - 1.2, -0.55, { tilt: true, kind: 'bread' });
    },
    building(kit, m, s, x, w) {
      const { T, scene, words, house, shop, plate } = kit;
      house(m, x, w - 0.1, 6.5, '#eeebe3', {
        trim: '#5a5c62',
        plinth: '#35b3c4',
        shop: 1,
        shutters: '#2a6b52',
        corners: '#35b3c4',
        mailbox: 1,
        z: -2.8,
      });
      shop(m, x, 6.8, '#c8553a', '#fff3dc', { frame: '#2b4a4c', in: '#fff0c0', door: '#2a6b52', aw: 1 });
      /* loaves in the window, and baskets of long ones outside */
      const crust = ['#c98a3a', '#b9772e', '#d9a052'];
      for (let row = 0; row < 2; row++)
        for (let i = 0; i < 7; i++)
          m.box(x - 2.4 + i * 0.56, 0.95 + row * 0.62, -2.52, 0.42, 0.24, 0.24, crust[(i + row) % 3], { tx: 0.7, tz: 0.7, e: 1 }).box(
            x - 2.4 + i * 0.56,
            1.12 + row * 0.62,
            -2.42,
            0.06,
            0.06,
            0.12,
            '#f0d29a',
            { e: 1 },
          );
      for (let i = 0; i < 3; i++) {
        const X = s.x0 + 0.5 + i * 0.5;
        m.cyl(X, 0.4, -2.35, 0.2, 0.5, '#a8743c', { n: 10, r2: 0.24 });
        for (let k = 0; k < 4; k++)
          m.box(X - 0.12 + k * 0.08, 0.45, -2.4 + (k % 2) * 0.12, 0.07, 0.62 + (k % 3) * 0.08, 0.07, crust[k % 3], { rz: (k - 1.5) * 0.1 });
      }
      const p = plate([words.shopSign.bakery], '#fff3dc', '#8a3a24', 3, { glow: 1, pad: 2, border: '#ffffff' });
      p.position.set(x, 3.32, -2.2);
      scene.add(p);
      const l = new T.PointLight('#ffd9a0', 0.55, 8, 1.6);
      l.position.set(x, 1.9, -0.9);
      scene.add(l);
    },
  },
  /* the school run: everyone drives the children to school, because walking there is dangerous */
  school: {
    opens: 8 * 60 + 27,
    room: 16,
    finale(b) {
      const a = b.x + 2;
      b.seg('wall', 9);
      b.seg('hedge', 9.5);
      for (const [dx, z, tilt] of [
        [2.6, -1.36, false],
        [7.4, -0.5, true],
        [12.6, -1.3, false],
      ])
        b.car(a + dx, z, { tilt, kind: 'school', hazards: true });
      b.ramp(a - 0.9);
      b.ramp(a + 15.8);
    },
    building(kit, m, s, x, w) {
      const { T, scene, words, house, plate, pick } = kit;
      house(m, x, w - 0.1, 4.1, '#f4dfa6', {
        trim: '#3f6f9a',
        plinth: '#3f6f9a',
        cornice: '#ffffff',
        corners: '#ffffff',
        stains: '#e6cf90',
        doorColor: '#c8453a',
        doorPanels: '#a23830',
        doorIndex: Math.round((w - 0.1) / 2.3) - 1,
        z: -2.8,
      });
      const p = plate([words.shopSign.school], '#ffffff', '#c8453a', 3.4, { glow: 1, pad: 2, border: '#ffffff' });
      p.position.set(x - 0.6, 3.32, -2.55);
      scene.add(p);
      for (let i = 0; i < 7; i++)
        m.box(s.x0 + 0.5 + i * 0.42, 0.14, -2.42, 0.17, 0.75 + (i % 2) * 0.12, 0.1, pick(['#e8553f', '#ffd05a', '#3aa09a', '#7a5ad0']));
      m.box(x - 0.6, 5.6, -3.4, 0.7, 0.9, 0.6, '#ffffff')
        .box(x - 0.6, 5.75, -3.08, 0.4, 0.42, 0.05, '#23252c')
        .cyl(x - 0.6, 5.95, -3.06, 0.13, 0.2, '#ffd23f', { n: 8 })
        .box(x - 0.6, 6.5, -3.4, 0.9, 0.14, 0.8, '#c4694a');
      const l = new T.PointLight('#ffe9b0', 0.4, 8, 1.6);
      l.position.set(x, 1.9, -0.9);
      scene.add(l);
    },
  },
};
