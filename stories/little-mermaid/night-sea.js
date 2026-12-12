import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { createBubbles } from '../../core/effects/bubbles.js';
import { seededRandom } from '../../core/random.js';

// The sea surface at night for scene 3: faceted waves, a starry sky dome, the moon
// and fireworks. The water is opaque, so anything below the waterline is hidden.
export const NIGHT = Object.freeze({ water: 0x1d4f8a, sky: 0x0b1d3a, horizon: 0x2a4a86, zenith: 0x040a1c, fog: 0x14305c });
const TAU = Math.PI * 2;

/** Height of the sea surface at (x, z) and time t: calm, rolling waves. */
export function surfaceHeight(x, z, t) {
  return .12 * Math.sin(.55 * x + t * .9) + .08 * Math.sin(.75 * z - t * 1.1) + .045 * Math.sin((x + z) * 1.25 + t * 1.6);
}

export function createNightSea({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }) {
  const random = seededRandom(15);
  // Water: one faceted plane whose vertices follow surfaceHeight. Flat shading comes
  // from the material, so no normals are recomputed per frame.
  const waterGeometry = new THREE.PlaneGeometry(90, 90, 60, 60).rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(waterGeometry, new THREE.MeshLambertMaterial({ color: NIGHT.water, emissive: 0x06142a, flatShading: true }));
  water.name = 'Sea surface';
  water.frustumCulled = false;
  scene.add(water);
  const positions = waterGeometry.attributes.position;

  // Sky dome with a gradient from the glowing horizon to the deep night above.
  const domeGeometry = new THREE.SphereGeometry(80, 24, 12);
  const low = new THREE.Color(NIGHT.horizon), high = new THREE.Color(NIGHT.zenith), c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, dp.getY(i) / 45))); colors.push(c.r, c.g, c.b); }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Night sky';
  dome.renderOrder = -1;
  scene.add(dome);

  // Stars: one Points draw call.
  const starPositions = [];
  for (let i = 0; i < 320; i++) {
    const a = random() * TAU, up = .12 + random() * .85, r = 70;
    starPositions.push(Math.cos(a) * Math.cos(up * Math.PI / 2) * r, Math.sin(up * Math.PI / 2) * r, Math.sin(a) * Math.cos(up * Math.PI / 2) * r);
  }
  const starGeometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
  const starMaterial = new THREE.PointsMaterial({ color: 0xfff8e0, size: 2.2, sizeAttenuation: false, fog: false });
  const stars = new THREE.Points(starGeometry, starMaterial);
  stars.name = 'Stars';
  scene.add(stars);

  // The moon with a soft halo; tapping it makes it glow, then the stars twinkle.
  const moon = addGroup(THREE, scene, 'Moon', -20, 22, -38);
  const moonMaterial = new THREE.MeshBasicMaterial({ color: 0xfff1c9, fog: false });
  moon.add(new THREE.Mesh(new THREE.IcosahedronGeometry(3, 1), moonMaterial));
  for (const [x, y, s] of [[-.9, .6, .7], [.8, -.4, .5], [.2, 1.2, .35]]) {
    const crater = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), new THREE.MeshBasicMaterial({ color: 0xe8d9ae, fog: false }));
    crater.position.set(x, y, 2.6);
    moon.add(crater);
  }
  const haloMaterial = new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: .14, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const halo = new THREE.Mesh(new THREE.IcosahedronGeometry(5.5, 1), haloMaterial);
  halo.name = 'Moon halo';
  moon.add(halo);
  const moonHit = createHitBox(THREE, moon, { radius: 4.5, name: 'moon hit area' });
  let glow = 0, twinkle = 0;
  const moonReaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) { glow = variation ? pulse(t) * .4 : pulse(t); twinkle = variation ? pulse(t) : 0; },
    rest() { glow = 0; twinkle = 0; } });

  // The sky: tapping anywhere in it sets off fireworks. Its pick area is the top
  // cap of a large sphere, seen from inside (so it never covers the water).
  const skyHit = new THREE.Mesh(new THREE.SphereGeometry(40, 16, 6, 0, TAU, 0, Math.PI * .42),
    new THREE.MeshBasicMaterial({ visible: false, side: THREE.BackSide }));
  skyHit.name = 'sky hit area';
  scene.add(skyHit);
  const fireworks = createSparkles(THREE, scene, { count: 200, name: 'Fireworks', fog: false });
  const sparkles = createSparkles(THREE, scene, { count: 48, name: 'Sparkles' });
  const splash = createSplash(THREE, scene);
  const bubbles = createBubbles(THREE, scene, { count: 24, ceiling: 0 });
  const tints = [0xff6b8a, 0xffd166, 0x7bdff2, 0xb69cff, 0x9be564, 0xff9f43];
  let tint = 0;
  const pending = [];
  function burst(point, { size = 1 } = {}) {
    const colour = tints[tint++ % tints.length];
    fireworks.emit(point, { amount: 36, sphere: 3.2 * size, size: .22 * size, life: 1.7, tint: colour });
    fireworks.emit(point, { amount: 12, sphere: 1.4 * size, size: .16 * size, life: 1.3, tint: 0xffffff });
    sound('firework');
  }
  const skyPoint = new THREE.Vector3();
  function skyBurst(hit) {
    // Burst where the child tapped, brought in to a comfortable distance.
    if (hit?.point) skyPoint.copy(hit.point).normalize().multiplyScalar(17);
    else skyPoint.set((random() - .5) * 12, 0, -10 - random() * 6);
    skyPoint.y = Math.max(9, skyPoint.y);
    burst(skyPoint);
    pending.push({ wait: .55, point: skyPoint.clone().add(new THREE.Vector3(3, 1.5, -1)), size: .8 });
  }

  let time = 0;
  return {
    sparkles, splash, bubbles, burst,
    height: (x, z) => surfaceHeight(x, z, time),
    get time() { return time; },
    update(dt) {
      time += dt;
      const t = reducedMotion() ? time * .4 : time;
      for (let i = 0; i < positions.count; i++) positions.setY(i, surfaceHeight(positions.getX(i), positions.getZ(i), t));
      positions.needsUpdate = true;
      moonReaction.update(dt);
      haloMaterial.opacity = .14 + glow * .3;
      halo.scale.setScalar(1 + glow * .35);
      moonMaterial.color.setRGB(1, .95 + glow * .05, .79 + glow * .2);
      starMaterial.size = 2.2 + twinkle * 1.6 + Math.sin(time * 2.3) * .25;
      for (let i = pending.length - 1; i >= 0; i--) {
        pending[i].wait -= dt;
        if (pending[i].wait <= 0) { burst(pending[i].point, { size: pending[i].size }); pending.splice(i, 1); }
      }
      fireworks.update(dt); sparkles.update(dt); splash.update(dt); bubbles.update(dt);
    },
    reset() { time = 0; moonReaction.reset(); pending.length = 0; fireworks.clear(); sparkles.clear(); splash.clear(); bubbles.clear(); },
    tapTargets: [
      { id: 'moon', object: moon, pickObject: moon, hitArea: moonHit, onTap() { sound(moonReaction.trigger() ? 'stars' : 'moon'); } },
      { id: 'sky', object: skyHit, pickObject: skyHit, hitArea: skyHit, onTap: skyBurst },
    ],
  };
}
