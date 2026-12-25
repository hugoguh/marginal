/* Sky, fog and a low afternoon sun. */
import { CITY } from '../content/city.js';

const SKY = CITY.sky;

export function createLight(kit) {
  const { T } = kit;
  const scene = new T.Scene();
  {
    const c = document.createElement('canvas');
    c.width = 2;
    c.height = 128;
    const g = c.getContext('2d'),
      k = g.createLinearGradient(0, 0, 0, 128);
    SKY.gradient.forEach((q) => k.addColorStop(...q));
    g.fillStyle = k;
    g.fillRect(0, 0, 2, 128);
    scene.background = new T.CanvasTexture(c);
  }
  scene.fog = new T.Fog(SKY.fog, 34, 140);
  scene.add(new T.HemisphereLight(SKY.light, SKY.bounce, 0.74));
  const sun = new T.DirectionalLight(SKY.sun, 0.62);
  sun.position.set(16, 15, 13);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 20, bottom: -20, near: 1, far: 70 });
  sun.shadow.bias = -0.0012;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  return { scene, sun };
}
