/* Patience, and the streak of things done right. Needs from the rules kit: G, W, say. */
import { TUNE } from './tune.js';

export function createMood({ G, W, say }) {
  const feel = (n) => {
    /* while a sign comes down, nothing costs patience */
    if (n < 0 && G.show > 0) return;
    G.patience = Math.max(0, Math.min(100, G.patience + n));
  };
  /* keep doing things right and each one is worth more */
  let streakEnds = 0;
  const streak = () => {
    G.streak = G.t < streakEnds ? G.streak + 1 : 1;
    streakEnds = G.t + TUNE.streak.within;
    G.bestStreak = Math.max(G.bestStreak, G.streak);
    if (G.streak < 2) return;
    G.bonus += TUNE.streak.points * G.streak;
    say('streak', { n: G.streak });
  };
  const soothe = (n) => feel(n * (W.soothe || 1));
  /* an accident ends the streak */
  const endStreak = () => {
    streakEnds = 0;
  };
  return { feel, soothe, streak, endStreak };
}
