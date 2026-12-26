/* Saves the game on the device, so that it opens without a connection: see sw.js. */
export function keepForOffline() {
  /* not on 127.0.0.1: that is for working on the game, and every browser test there starts with nothing saved */
  if (!('serviceWorker' in navigator) || location.hostname === '127.0.0.1') return;
  /* without it the game is the same, only online */
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
