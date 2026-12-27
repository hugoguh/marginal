/* Too wide for the narrow part, so he uses houses and chimneys. */
export default {
  id: 'santa',
  /* first in the list in December */
  season: 12,
  /* Christmas is over after the 25th */
  seasonEnds: 25,
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.36, hz: 0.36, ox: 0, v: 2.6, height: 1.8 },
  /* seconds the power holds you still */
  powerTime: 3.9,
  words: {
    en: {
      name: 'Santa',
      kind: 'Here for one night',
      power: 'No present for you',
      joke: 'The car goes in the sack.',
      after: 'One car, slightly used. Somebody will be very surprised tomorrow.',
      say: { nogift: 'NO PRESENT FOR YOU!', hoho: 'HO HO HO!', inside: 'I KNOW THE WAY' },
      leave: 'Up the chimney, for once in the right direction.',
    },
    pt: {
      name: 'Pai Natal',
      kind: 'Só trabalha hoje',
      power: 'Ficas sem prenda',
      joke: 'O carro vai para o saco.',
      after: 'Um carro, com pouco uso. Amanhã alguém vai ter uma surpresa.',
      say: { nogift: 'FICAS SEM PRENDA!', hoho: 'HO HO HO!', inside: 'EU SEI O CAMINHO' },
      leave: 'Pela chaminé acima. Hoje foi ao contrário.',
    },
  },
  draw(kit) {
    const { MeshBuilder, SKIN, person } = kit;
    const g = person({
      k: 1.04,
      tw: 0.62,
      th: 0.6,
      leg: 0.66,
      hd: 0.34,
      top: '#c8352f',
      stripe: '#ffffff',
      pants: '#a92b27',
      shoe: '#1d1d22',
      skin: SKIN[0],
      hair: '#f4f1ea',
    });
    const m = new MeshBuilder();
    m.box(0, -0.04, 0.17, 0.56, 0.46, 0.26, '#c8352f')
      .box(0, 0.0, 0.3, 0.44, 0.36, 0.12, '#c8352f')
      .box(0, 0.1, 0.16, 0.66, 0.09, 0.5, '#23252c')
      .box(0, 0.09, 0.42, 0.15, 0.12, 0.03, '#ffd23f')
      .box(0, 0.5, 0.12, 0.4, 0.1, 0.1, '#ffffff');
    m.box(0, 0.55, 0.2, 0.34, 0.24, 0.1, '#ffffff')
      .box(0, 0.44, 0.21, 0.22, 0.14, 0.09, '#ffffff')
      .box(0, 0.79, 0.21, 0.24, 0.05, 0.05, '#ffffff')
      .box(0, 1, 0, 0.42, 0.11, 0.42, '#ffffff')
      .box(0, 1.1, -0.01, 0.36, 0.16, 0.36, '#c8352f')
      .box(0.05, 1.25, -0.05, 0.24, 0.14, 0.24, '#c8352f')
      .box(0.17, 1.26, -0.12, 0.13, 0.13, 0.13, '#ffffff');
    g.parts.body.add(m.done());
    const b = new MeshBuilder();
    b.box(0, -0.36, 0, 0.62, 0.72, 0.46, '#8a5f3a', { tx: 0.8, tz: 0.8 })
      .box(0, 0.34, 0, 0.24, 0.14, 0.2, '#7a5232')
      .box(0, 0.32, 0, 0.3, 0.05, 0.26, '#e2c25a')
      .box(0.1, -0.12, -0.24, 0.2, 0.2, 0.02, '#a87a4c');
    g.sack = b.done();
    g.sack.position.set(-0.26, 0.42, -0.42);
    g.parts.body.add(g.sack);
    g.parts.armL.rotation.x = -0.5;
    g.parts.armL.fix = 1;
    return g;
  },
  /* c is the car, x and z0 its place, say the shouts above in the right language */
  async power(kit, c, x, z0, say) {
    const { me, tween, off, puff, bubble, myPlace } = kit;
    const p = myPlace();
    bubble(say.nogift, p.x + 0.3, 2.7, p.z, 1.3, me);
    await tween(0.9, (k) => {
      c.rotation.z = Math.sin(k * 40) * 0.03;
      off.y = Math.abs(Math.sin(k * 9)) * 0.06;
    });
    off.y = 0;
    const y0 = c.position.y;
    me.parts.armL.rotation.x = -2.2;
    await tween(
      1.15,
      (k) => {
        c.position.set(x + (myPlace().x - 0.3 - x) * k, y0 + Math.sin(k * 3.14) * 3.1 + 1.2 * k, z0 + (myPlace().z - z0) * k);
        c.scale.setScalar(Math.max(0.04, 1 - 0.96 * k));
        c.rotation.set(k * 5, k * 7, k * 3);
      },
      (q) => q * q,
    );
    c.visible = false;
    me.parts.armL.rotation.x = -0.5;
    puff(myPlace().x - 0.3, 1.4, myPlace().z, 9, 2.4);
    bubble(say.hoho, myPlace().x + 0.3, 2.7, myPlace().z, 1.6, me);
    await tween(0.6, (k) => me.sack.scale.setScalar(1 + 0.75 * k + Math.sin(k * 9.4) * 0.16 * (1 - k)));
  },
  /* out by the chimney */
  leaveHouse(kit, half, say) {
    const { me, tween, off, puff, bubble, myPlace, jolt } = kit;
    const h = half + 1;
    puff(myPlace().x - h, 6.6, -1.9, 12, 3);
    tween(
      0.95,
      (k) => {
        off.x = -h * (1 - k);
        off.y = 5.4 * (1 - k) + Math.sin(k * 3.14) * 1.8;
        off.z = -0.6 * (1 - k);
        off.rz = (1 - k) * -6.28;
      },
      (q) => q,
    ).then(() => {
      off.x = off.y = off.z = off.rz = 0;
      puff(myPlace().x, 0.3, myPlace().z, 8, 2.4);
      jolt(0.2);
      bubble(say.hoho, myPlace().x + 0.3, 2.8, myPlace().z, 1.4, me);
    });
  },
};
