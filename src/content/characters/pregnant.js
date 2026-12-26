/* Tight gaps, short patience for nonsense, double comfort from pastries. */
export default {
  id: 'pregnant',
  /* hx, hz: half length and half width in meters. ox: how far the shape reaches ahead. v: meters a second */
  body: { hx: 0.28, hz: 0.28, ox: 0.04, v: 2.7, height: 1.7 },
  traits: { soothe: 1.4 },
  /* seconds the power holds you still */
  powerTime: 2.7,
  words: {
    en: {
      name: 'Marta',
      kind: '8 months pregnant',
      power: '“It is coming!”',
      joke: 'It is not coming.',
      after: 'The street cleared in four seconds. So it was always possible.',
      say: { coming: 'IT IS COMING!', falsealarm: 'FALSE ALARM' },
    },
    pt: {
      name: 'Marta',
      kind: 'Grávida de 8 meses',
      power: '“Vai nascer!”',
      joke: 'Não vai nascer.',
      after: 'A rua ficou livre em quatro segundos. Afinal era possível.',
      say: { coming: 'VAI NASCER!', falsealarm: 'FALSO ALARME' },
    },
  },
  draw(kit) {
    const { SKIN, person } = kit;
    const g = person({
      top: '#2fa08e',
      skirt: '#2fa08e',
      belly: 1,
      pants: '#5a3a5e',
      shoe: '#e8e4f2',
      skin: SKIN[0],
      hair: '#7a3324',
      long: 1,
      scarf: '#ffd05a',
    });
    g.parts.armR.rotation.x = -0.75;
    g.parts.armR.fix = 1;
    return g;
  },
  /* c is the car, x and z0 its place, say the shouts above in the right language */
  async power(kit, c, x, z0, say) {
    const { me, tween, off, bubble, myPlace, leave } = kit;
    bubble(say.coming, myPlace().x + 0.4, 2.7, myPlace().z, 1.1, me);
    await tween(0.9, (k) => {
      off.rz = Math.sin(k * 25) * 0.06;
      c.rotation.z = Math.sin(k * 40) * 0.03;
    });
    off.rz = 0;
    await leave(c);
    bubble(say.falsealarm, myPlace().x + 0.4, 2.7, myPlace().z, 1.3, me);
  },
};
