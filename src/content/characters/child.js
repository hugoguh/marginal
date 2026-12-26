/* Small enough for almost any gap. Asks why. */
export default {
  id: 'child',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.2, hz: 0.19, ox: 0, v: 3.3, height: 1.15 },
  /* seconds the power holds you still */
  powerTime: 3.4,
  words: {
    en: {
      name: 'Pip',
      kind: 'Child, 8',
      power: 'Asks why',
      joke: 'Nobody survives the third one.',
      after: 'He could not explain it. Nobody ever can.',
      say: { why: ['WHY?', 'BUT WHY?', 'WHY THOUGH?'], fine: 'FINE! I AM GOING!' },
    },
    pt: {
      name: 'Pipo',
      kind: 'Criança, 8 anos',
      power: 'Pergunta porquê',
      joke: 'Ninguém sobrevive ao terceiro.',
      after: 'Não conseguiu explicar. Nunca ninguém consegue.',
      say: { why: ['PORQUÊ?', 'MAS PORQUÊ?', 'E PORQUÊ?'], fine: 'PRONTO! EU SAIO!' },
    },
  },
  draw(kit) {
    const { SKIN, person } = kit;
    const g = person({
      k: 0.74,
      hd: 0.42,
      th: 0.46,
      leg: 0.62,
      tw: 0.42,
      top: '#e8553f',
      stripe: '#ffd8a0',
      pants: '#2f4a86',
      shoe: '#ffffff',
      sock: '#ffffff',
      skin: SKIN[1],
      hair: '#3a2230',
      pack: '#3aa09a',
    });
    g.stride = 4.2;
    return g;
  },
  /* c is the car, x and z0 its place, say the shouts above in the right language */
  async power(kit, c, x, z0, say) {
    const { me, tween, wait, off, bubble, myPlace, leave } = kit;
    for (const w of say.why) {
      bubble(w, myPlace().x + 0.3, 2.3, myPlace().z, 0.62, me);
      await tween(0.62, (k) => {
        off.y = Math.abs(Math.sin(k * 6.3)) * 0.16;
        c.rotation.z = Math.sin(k * 30) * 0.015;
      });
    }
    off.y = 0;
    bubble(say.fine, x, 3.1, z0, 1, c);
    await wait(0.6);
    await leave(c);
  },
};
