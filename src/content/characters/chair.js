/* Wheels: only ramps, never curbs. Pushes the car into a real parking space. */
export default {
  id: 'chair',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.5, hz: 0.33, ox: 0.05, v: 3.3, height: 1.3 },
  traits: { scratches: 0.45, wheels: true, police: [0.6, 0.35, 0.45] },
  /* seconds the power holds you still */
  powerTime: 2.5,
  words: {
    en: {
      name: 'Ines',
      kind: 'Wheelchair user',
      power: 'Turbo push',
      joke: 'Needs ramps. So will the car.',
      after: 'You did not go back to the ramp. The car did.',
      /* the answer to the garage question */
      garage: 'I have wheels too.',
      say: { turbo: 'TURBO', parked: 'PARKED IT FOR YOU' },
    },
    pt: {
      name: 'Inês',
      kind: 'Anda em cadeira de rodas',
      power: 'Empurrão turbo',
      joke: 'Precisa de rampas. O carro também vai precisar.',
      after: 'Não foi a Inês que voltou à rampa. Foi o carro.',
      /* the answer to the garage question */
      garage: 'Eu também tenho rodas.',
      say: { turbo: 'TURBO', parked: 'JÁ ESTÁ ESTACIONADO' },
    },
  },
  draw(kit) {
    const { T, MeshBuilder, SKIN, person } = kit;
    const g = person({ leg: 0.55, top: '#e0a02a', stripe: '#7a3a86', pants: '#3a3560', shoe: '#e8553f', skin: SKIN[1], hair: '#5a2f3a', bun: 1 });
    const p = g.parts;
    p.legL.visible = p.legR.visible = false;
    p.armL.rotation.z = -0.16;
    p.armR.rotation.z = 0.16;
    p.armL.rotation.x = p.armR.rotation.x = -0.3;
    p.armL.fix = p.armR.fix = 1;
    const m = new MeshBuilder();
    for (const s of [-0.12, 0.12])
      m.box(s, 0.5, 0.2, 0.17, 0.18, 0.52, '#3a3560').box(s, 0.16, 0.42, 0.16, 0.42, 0.17, '#3a3560').box(s, 0.12, 0.49, 0.17, 0.1, 0.3, '#e8553f');
    m.box(0, 0.42, 0.04, 0.5, 0.08, 0.52, '#4a3a7a').box(0, 0.42, -0.24, 0.5, 0.62, 0.07, '#4a3a7a').box(0, 0.06, 0.5, 0.42, 0.05, 0.26, '#6d6888');
    for (const s of [-1, 1]) {
      m.box(s * 0.24, 0.28, 0.38, 0.05, 0.05, 0.3, '#cfcbe0').box(s * 0.24, 0.95, -0.34, 0.05, 0.05, 0.2, '#2a2540');
      m.cyl(s * 0.23, 0.1, 0.44, 0.1, 0.06, '#1d1930', { rz: Math.PI / 2, n: 8 });
    }
    g.add(m.done());
    g.wheels = [-1, 1].map((s) => {
      const w = new MeshBuilder();
      w.geo(new T.TorusGeometry(0.33, 0.045, 6, 18), 0, 0, 0, '#1d1930', { ry: Math.PI / 2 });
      w.geo(new T.TorusGeometry(0.27, 0.018, 5, 16), s * 0.04, 0, 0, '#ffd05a', { ry: Math.PI / 2 });
      for (let i = 0; i < 4; i++) w.box(0, -0.3, 0, 0.02, 0.6, 0.02, '#cfcbe0');
      const q = w.done();
      const h = new MeshBuilder();
      for (let i = 0; i < 4; i++) h.box(0, 0, 0, 0.02, 0.31, 0.02, '#cfcbe0');
      const group = new T.Group();
      group.add(q);
      for (let i = 1; i < 4; i++) {
        const b = new MeshBuilder().box(0, -0.3, 0, 0.02, 0.6, 0.02, '#cfcbe0').done();
        b.rotation.x = (i * Math.PI) / 4;
        group.add(b);
      }
      group.position.set(s * 0.34, 0.37, 0);
      g.add(group);
      return group;
    });
    g.seated = 1;
    return g;
  },
  /* called for every picture. swing: the legs, from -0.6 to 0.6 */
  animate(me, { moving, speed, dt }) {
    if (moving) for (const wheel of me.wheels) wheel.rotation.x += dt * speed * 2.6;
  },
  /* c is the car, x and z0 its place, say the shouts above in the right language */
  async power(kit, c, x, z0, say) {
    const { state, me, CURB, tween, off, puff, bubble, myPlace } = kit;
    const s = Math.sign(x - myPlace().x) || 1;
    bubble(say.turbo, myPlace().x, 2.5, myPlace().z, 1, me);
    await tween(0.45, (k) => {
      off.x = -s * 0.5 * k;
    });
    let n = 0;
    const gap = Math.max(0, Math.abs(x - myPlace().x) - 2.6);
    await tween(
      1.35,
      (k) => {
        off.x = s * (-0.5 + k * (gap + 0.5));
        me.wheels.forEach((w) => (w.rotation.x += 0.6));
        if (k * 20 > n) {
          n++;
          puff(myPlace().x - s * 0.6, 0.3, myPlace().z, 1, 2.6);
        }
        if (k > 0.5) {
          const q = (k - 0.5) / 0.5;
          c.position.z = z0 + (8.6 - z0) * q;
          c.position.y = state.cliff ? -22 * q * q : CURB * (1 - Math.min(1, q * 3));
          c.rotation.set(0, Math.sin(q * 3.14) * 0.6, 0);
        }
      },
      (q) => q * q,
    );
    if (state.cliff) c.visible = false;
    else puff(x, 0.4, 8, 10, 3);
    tween(0.4, (k) => {
      off.x *= 1 - k;
    });
    bubble(say.parked, x, 2.9, 1, 1.6);
  },
};
