/* The opening screen takes turns between these, one each time you come back to it. The first is for first visits.
     walker, sign: where they are, in meters from the front car. face: which way she looks, in radians
     poster: the billboard behind the wall. cliff: is the road an abyss?
     wide, tall: the camera for a wide and for an upright window, also from the car. {p: place, t: looks at, f: lens} */
export const OPENINGS = [
  /* stuck between the council's sign and a car, under the billboard that says it all */
  {
    walker: { x: -3.3, z: -0.8 },
    face: 2.2,
    sign: -4.4,
    poster: { wide: { x: -2.1, y: 2.85, z: -3.6, w: 4.6 }, tall: { x: -1.4, y: 3, z: -3.6, w: 6.9 } },
    wide: { p: [-3.2, 1.7, 8.6], t: [-0.4, 2, -2], f: 47 },
    tall: { p: [-1.5, 2, 11], t: [-1.5, 2.2, -2], f: 50 },
  },
  /* along the edge */
  {
    cliff: true,
    walker: { x: -3.6, z: -0.5 },
    face: 0.9,
    wide: { p: [-9.6, 2.7, 2.6], t: [0.6, 0.1, 0.2], f: 46 },
    tall: { p: [-9.4, 3, 2], t: [0.4, 0.6, -0.3], f: 48 },
  },
  /* from the abyss, looking up */
  {
    cliff: true,
    walker: { x: -3.3, z: -0.8 },
    face: 2.2,
    sign: -4.4,
    wide: { p: [-3.4, -3.6, 8.8], t: [-1.6, 1.3, -1], f: 50 },
    tall: { p: [-2.6, -4, 9.6], t: [-1.5, 0.9, -1], f: 50 },
  },
];
