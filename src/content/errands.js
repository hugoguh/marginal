/* Reasons to leave the house. The words for each one are in words/en.js and words/pt.js, under `goals` and `world`.
   opens: the clock at the start, in minutes. door: what stands at the door itself (x). building: what waits at the end. */
export const ERRANDS = {
  bakery: {
    opens: 12 * 60 + 57,
    /* half on the sidewalk, right at the door: somebody else came for bread */
    door(b, x) {
      b.car(x - 1.2, -0.55, { tilt: true, kind: 'bread' });
      b.prop('baskets', x - 5.7, -2.35);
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
      /* loaves in the window, seen from the street: the baskets outside are solid, so props.js draws them */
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
      const p = plate([words.shopSign.bakery], '#fff3dc', '#8a3a24', 3, { glow: 1, pad: 2, border: '#ffffff' });
      p.position.set(x, 3.32, -2.2);
      scene.add(p);
      const l = new T.PointLight('#ffd9a0', 0.55, 8, 1.6);
      l.position.set(x, 1.9, -0.9);
      scene.add(l);
    },
  },
};
