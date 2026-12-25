/* Tourism billboards, like the ones at the side of any road: steel legs, a frame, a printed poster.
   The sender on a strip at the top, a photo, and the slogan underneath.
   The photos are taken in the game itself, once, before the walk starts. */
import { RED } from '../content/looks.js';
import { CITY } from '../content/city.js';

const SHAPE = 1.7; /* a poster is this many times wider than high */
const STRIP = { head: 0.19, slogan: 0.25 }; /* the parts of the height that hold words. The photo gets the rest */
const PHOTO = SHAPE / (1 - STRIP.head - STRIP.slogan);
const DOTS = 288; /* the photo, in pixels across */
const INK = CITY.poster;

/* The big ones across the road: where they stand (x) and what is on them (ad: a number in words.ads).
   Four streets in five have the first slogan, once, early enough for everybody to see it.
   vehicles.js keeps these places free of parked cars */
export function farBoards({ seed, end, farBoards: wanted = true }, slogans = 5) {
  if (!wanted) return [];
  return [seed % 5 && { x: 28 + (seed % 4) * 5, ad: 0 }, { x: 88 + (seed % 3) * 4, ad: 1 + ((seed + 3) % (slogans - 1)) }].filter(
    (b) => b && b.x < end - 10,
  );
}

export function createBillboards(kit) {
  const { T, renderer, scene, sun, street, words, MeshBuilder, car, skyDome, plate, PAINT } = kit;
  const far = new T.Group(),
    near = new T.Group(),
    photos = {};
  scene.add(far, near);

  /* photo(0), photo(1)... look down this street from different cars */
  function photo(subject) {
    photos[subject] =
      photos[subject] || new T.WebGLRenderTarget(DOTS, Math.round(DOTS / PHOTO), { minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    return photos[subject].texture;
  }

  /* a strip of paper with words, as large as they fit. y: its middle */
  function strip(group, lines, ink, paper, w, h, y) {
    const sheet = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: paper })),
      text = plate(
        lines.map((line) => line.toUpperCase()),
        ink,
        paper,
        1,
        { pad: 1, glow: 1 },
      );
    text.scale.setScalar(Math.min(w * 0.92, h * 0.94 * text.material.map.asp));
    sheet.position.set(0, y, 0.03);
    text.position.set(0, y, 0.045);
    group.add(sheet, text);
  }

  /* w: width of the poster. legs: height of its lower edge above the ground. subject and lines: what is on it */
  function board(w, legs, subject, lines) {
    const group = new T.Group(),
      h = w / SHAPE,
      steel = '#7d858b',
      dark = '#565d63',
      m = new MeshBuilder();
    for (const side of [-1, 1]) {
      const x = side * w * 0.3;
      m.box(x, 0, -0.3, 0.09, legs + h * 0.92, 0.2, steel)
        .box(x, 0, -0.21, 0.2, legs + h * 0.92, 0.03, steel)
        .box(x, 0, -0.39, 0.2, legs + h * 0.92, 0.03, steel);
      m.box(x, 0, -0.3, 0.55, 0.16, 0.6, '#9c9a92');
    }
    for (const y of [0.15, 0.5, 0.85]) m.box(0, legs + h * y, -0.15, w * 0.96, 0.07, 0.08, dark);
    m.box(0, legs - 0.07, -0.05, w + 0.16, h + 0.14, 0.1, '#c9cdcf').box(0, legs, 0.005, w, h, 0.02, '#ffffff');
    /* two lamps on arms, and a stain or two from the rain */
    for (const side of [-1, 1])
      m.box(side * w * 0.25, legs + h + 0.05, 0.25, 0.05, 0.05, 0.6, dark).box(side * w * 0.25, legs + h + 0.02, 0.55, 0.3, 0.07, 0.12, dark);
    group.add(m.done());
    const wide = w - 0.06,
      high = h - 0.06,
      base = legs + 0.03,
      picture = photo(subject),
      print = new T.Mesh(
        new T.PlaneGeometry(wide, high * (1 - STRIP.head - STRIP.slogan)),
        new T.MeshLambertMaterial({ map: picture, emissive: '#ffffff', emissiveMap: picture, emissiveIntensity: 0.35 }),
      );
    print.position.set(0, base + (high * (1 - STRIP.head + STRIP.slogan)) / 2, 0.03);
    print.receiveShadow = true;
    group.add(print);
    strip(group, [words.adHead], INK.head, INK.headPaper, wide, high * STRIP.head, base + high * (1 - STRIP.head / 2));
    strip(group, lines, INK.slogan, INK.paper, wide, high * STRIP.slogan, base + (high * STRIP.slogan) / 2);
    return group;
  }

  farBoards(street, words.ads.length).forEach(({ x, ad }, i) => {
    const group = board(5.6, 1.5, ad === 0 ? 0 : i + 1, words.ads[ad]);
    group.position.set(x, 0.1, 11.9);
    group.rotation.y = -2.2;
    far.add(group);
  });
  /* a smaller one on this side, against a wall, with one of the other slogans */
  street.boards.forEach((b, i) => {
    const which = 1 + ((street.seed + i) % (words.ads.length - 1)),
      group = board(3.6, 0.75, 1 + (i % 2), words.ads[which]);
    group.position.set(b.x, 0.1, -2.3);
    group.rotation.y = 0.12;
    near.add(group);
  });

  /* the opening screen has the first slogan, standing behind the wall (main.js) */
  if (street.poster) {
    const { x, y, z, w } = street.poster,
      group = board(w, 0.75, 0, words.ads[0]);
    group.position.set(x, y, z);
    near.add(group);
  }

  /* cars and houses seen from the curb, as a tourist would */
  function streetShot(target, x) {
    const cam = new T.PerspectiveCamera(42, PHOTO, 0.2, 260);
    cam.position.set(x - 4.7, 1.6, 2.1);
    cam.lookAt(x + 3, 1.25, -1);
    skyDome.position.x = x + 20;
    sun.target.position.set(x + 3, 0, 0);
    sun.position.set(x + 19, 15, 13);
    sun.target.updateMatrixWorld();
    renderer.setRenderTarget(target);
    renderer.render(scene, cam);
  }

  /* the red car, star of the first poster, poses in the place of whichever car is parked there */
  function starShot(target, c) {
    const star = car(...PAINT[RED]),
      other = kit.cars[c.id];
    star.position.copy(other.position);
    star.rotation.copy(other.rotation);
    other.visible = false;
    streetShot(target, c.x);
    other.visible = true;
    scene.remove(star);
    star.traverse((o) => o.geometry && o.geometry.dispose());
  }

  function shoot() {
    const { me } = kit,
      shown = me.visible,
      subjects = street.cars.filter((c) => !c.legal && !c.turn);
    far.visible = near.visible = me.visible = false;
    for (const [subject, target] of Object.entries(photos))
      if (subject === '0' && subjects.length) starShot(target, subjects[0]);
      else streetShot(target, subjects.length ? subjects[(subject * 2) % subjects.length].x : 0);
    renderer.setRenderTarget(null);
    far.visible = near.visible = true;
    me.visible = shown;
  }

  return { billboards: { far, near, shoot, dispose: () => Object.values(photos).forEach((p) => p.dispose()) } };
}
