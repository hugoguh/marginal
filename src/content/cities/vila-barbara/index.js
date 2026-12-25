/* Vila Bárbara, a town that does not exist, on an island that might. Everything that makes the game look like one place and
   not another is in this folder. To move the game to another town, see docs/CHANGE_THE_CITY.md */
import words from './words.js';

export default {
  words,
  /* on the council's signs, in pixel letters: capitals, about 15 letters */
  name: 'VILA BÁRBARA',
  /* the coat of arms: a traffic cone in a castle. One letter for each pixel, a dot for nothing */
  crest: {
    rows: [
      'sss..sss..sss',
      'sss..sss..sss',
      'sssssssssssss',
      'sssssssssssss',
      'ssbbbbobbbbss',
      'ssbbbbobbbbss',
      'ssbbbooobbbss',
      'ssbbbooobbbss',
      'ssbbwwwwwbbss',
      'ssbbooooobbss',
      'ssbooooooobss',
      'ssbbbbbbbbbss',
      'sssssssssssss',
      '..sssssssss..',
      '..sssssssss..',
    ],
    colors: { s: '#e9ecef', b: '#2b4fb0', o: '#ff8a2a', w: '#ffffff' },
  },
  /* the billboards: the strip at the top, and the slogan under the photo */
  poster: { head: '#ffffff', headPaper: '#23808c', slogan: '#23404a', paper: '#f7f5ee' },
  sky: {
    /* from the top of the sky to the horizon */
    gradient: [
      [0, '#5f8fc4'],
      [0.2, '#8db4d8'],
      [0.36, '#bcd0de'],
      [0.46, '#efe3cf'],
      [0.54, '#ffe9bd'],
      [1, '#ffeec9'],
    ],
    fog: '#c4cfd6',
    sun: '#ffe2b4',
    light: '#dfe9f6',
    bounce: '#7d8478',
  },
  /* the houses, in the order they line up. Options: see house() in view/buildings.js */
  houses: [
    {
      wall: '#e3c277',
      height: 3.95,
      trim: '#666972',
      plinth: '#777a80',
      cornice: '#666972',
      frames: '#f3f1ea',
      closed: 1,
      doorColor: '#f1eee6',
      doorPanels: '#dcd8cc',
      stains: '#cfa65e',
      chimney: 1,
    },
    {
      wall: '#a9dba0',
      height: 3.9,
      trim: '#f3f1ea',
      plinth: '#55585f',
      cornice: '#f3f1ea',
      corners: '#f3f1ea',
      doorColor: '#8d9a62',
      doorPanels: '#76834f',
      stains: '#98c98f',
    },
    { wall: '#eeebe3', height: 6.4, trim: '#5a5c62', shutters: '#2a6b52', oldTiles: 1, balcony: 1 },
    { wall: '#e8a89a', height: 4, trim: '#f3f1ea', corners: '#f3f1ea', stains: '#d18f82' },
    { wall: '#eeebe3', height: 6.2, trim: '#3f4148', plinth: '#35b3c4', corners: '#35b3c4', lintels: 1 },
    { wall: '#b9cbe0', height: 4, trim: '#f3f1ea', plinth: '#6f7278', doorColor: '#2f5f8a', doorPanels: '#234a6c', stains: '#a5b8cf' },
  ],
  /* walls of volcanic stone: the mortar, the stones, and what grows on top */
  stone: {
    mortar: '#34343a',
    stones: ['#3b3b42', '#4a4944', '#57544c', '#676259', '#2f3037', '#45464e', '#736d60'],
    top: ['#7d7a62', '#6f7450', '#8a8670', '#77804e'],
  },
  /* hydrangeas, on the sidewalk and across the road. In the window boxes too, with some leaves */
  flowers: {
    leaf: '#4a8a58',
    petals: ['#6f8fe0', '#8fa6f0', '#8a7ad8', '#a9b8f4', '#c0b4f0'],
    boxes: ['#6f8fe0', '#8fa6f0', '#8a7ad8', '#5f9a62', '#a9b8f4'],
  },
  /* what is at the end of the street: water, and hills in small fields with hedges between them */
  horizon: {
    water: '#5f86b4',
    glints: ['#ffd9a4', '#8fb0d0', '#7a9cc6'],
    fields: ['#7fae62', '#8dba68', '#6f9f5a', '#a0c46e', '#76a864', '#94b45c'],
    hedges: '#4f7a50',
    walls: '#fbf6ee',
    roofs: '#c4694a',
    /* the hills. Each one: how high, where its top is (x, z), and how far it spreads each way */
    hills: [
      { high: 19, x: 112, z: 6, dx: 420, dz: 330 },
      { high: 16, x: 104, z: -40, dx: 520, dz: 380 },
      { high: 10, x: 122, z: -8, dx: 300, dz: 120 },
      { high: 9, x: 112, z: 74, dx: 600, dz: 300 },
    ],
  },
};
