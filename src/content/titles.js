/* What the game calls you at the end. The first one that fits wins; the words are under `titles`. */
export const TITLES = [
  ['parker', (G) => G.over === 'snap'],
  ['eel', (G) => G.narrow !== null && G.narrow <= G.W.hz * 200 + 6],
  ['unstoppable', (G) => G.bestStreak >= 6],
  ['royalist', (G) => G.crowns >= 6],
  ['bureaucrat', (G) => G.tickets >= 2],
  ['gourmet', (G) => G.pastries >= 5],
  ['car', (G) => G.roadTime > 20],
  ['saint', (G) => G.over === 'win' && G.crowns === 0],
  ['pedestrian', () => true],
];
export const titleFor = (G) => TITLES.find(([, fits]) => fits(G))[0];
