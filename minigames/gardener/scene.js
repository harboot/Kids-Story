import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createSplash } from '../../core/effects/splash.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createShadowClock } from '../../core/shadow-clock.js';
import { bunnySpot, DEMO, RAIN, rainedOn, spot } from './films.js';
import { createFlowers, SOIL } from './flowers.js';
import { buildGarden, createBunny, createButterflies, createCans, createCloud } from './garden.js';
import { createMaker } from '../shared/maker.js';
import { ease, span } from '../shared/cinema.js';
import { tapsNeeded } from './game.js';

const DROPS = 140, CAN_TIME = 1.05, NONE = Array(9).fill(0);

// Falling water: each drop knows where it starts and lands; nothing is allocated per frame.
function createWater(THREE, scene, onLand) {
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0x7fd3fb, emissive: 0x1d5f8c }), DROPS);
  mesh.name = 'Water'; mesh.frustumCulled = false; scene.add(mesh);
  const pool = Array.from({ length: DROPS }, () => ({ age: 1, life: 0, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, size: 0 })), m = new THREE.Matrix4(), hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  let cursor = 0;
  function clear() { pool.forEach((d, i) => { d.life = 0; mesh.setMatrixAt(i, hidden); }); mesh.instanceMatrix.needsUpdate = true; }
  clear();
  return {
    clear,
    fall(x, y, z, tx, ty, tz, life, size) { Object.assign(pool[cursor], { age: 0, life, x, y, z, tx, ty, tz, size }); cursor = (cursor + 1) % DROPS; },
    update(dt) {
      if (!(dt > 0)) return;
      pool.forEach((d, i) => {
        if (!d.life) return;
        d.age += dt;
        const k = d.age / d.life;
        if (k >= 1) { d.life = 0; mesh.setMatrixAt(i, hidden); onLand(d); return; }
        mesh.setMatrixAt(i, m.makeScale(d.size, d.size * 1.9, d.size).setPosition(d.x + (d.tx - d.x) * k, d.y + (d.ty - d.y) * k * (.35 + .65 * k), d.z + (d.tz - d.z) * k));
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export function buildGardenScene(THREE) {
  const scene = new THREE.Scene(), kit = createSceneKit(THREE, scene), make = createMaker(THREE, kit);
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xc4eafc, fog: [80, 200], hemisphere: [0xffffff, 0x9db86a, 2.1],
    sun: { color: 0xfff1cf, intensity: 2.6, position: [-9, 19, 12] } });
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 1.5;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -12, near: .1, far: 60 });
  const still = new THREE.Group(); still.name = 'Garden'; scene.add(still);
  buildGarden(THREE, make, scene, still);
  const garden = createFlowers(THREE, make, scene), { flowers } = garden;
  const bunny = createBunny(THREE, make, scene), cans = createCans(THREE, make, scene), butterflies = createButterflies(THREE, make, scene), cloud = createCloud(THREE, make, scene);
  for (const root of [still, scene.getObjectByName('Clouds'), bunny.root, cloud, ...flowers.map(f => f.head), ...cans.map(c => c.root), ...butterflies.map(b => b.root)]) mergeColoredParts(THREE, root);
  const splash = createSplash(THREE, scene, { count: 90, gravity: 8, color: 0xc9f0ff }), sparkles = createSparkles(THREE, scene, { count: 90, fog: false });
  const water = createWater(THREE, scene, d => { if (d.size > .05) splash.emit({ x: d.tx, y: d.ty, z: d.tz }, { amount: 1, speed: 1.3, spread: .5, size: .05 }); });
  const shadows = createShadowClock(scene, sun), dry = Array(9).fill(0), needs = Array(9).fill(0), at = new THREE.Vector3();
  let clock = 0, rain = 0, smile = 0, hop = 1;

  /** Where the finger goes: the middle of the flower in bloom. */
  const anchors = NONE.map((_, i) => { const { x, z } = spot(i); return new THREE.Vector3(x, SOIL + 1.55, z); });

  function place(aspect) { const { x, z, yaw } = bunnySpot(aspect); bunny.root.position.set(x, 0, z); bunny.root.userData.yaw = yaw; }
  /** A can comes over the flower and pours. */
  function pour(i) {
    const can = cans.find(c => c.flower === i && c.age < CAN_TIME) ?? (cans[0].age >= cans[1].age ? cans[0] : cans[1]);
    const again = can.flower === i && can.age < CAN_TIME, { x, z } = spot(i);
    can.age = again ? Math.min(can.age, .18) : 0; can.flower = i; can.side = i % 3 === 2 ? -1 : 1; can.spray = 0;
    can.root.position.set(x + can.side * 1.45, SOIL + 3.35, z + .1); can.root.rotation.y = can.side > 0 ? 0 : Math.PI;
  }
  /** What a tap did: 'water', 'bloom' or 'happy'. */
  function react(i, what) {
    const f = flowers[i];
    if (what === 'happy') { f.shiver = 0; return; }
    pour(i);
    if (what === 'bloom') { f.pop = 0; smile = 1; hop = 0; const { x, z } = spot(i); sparkles.emit({ x, y: SOIL + 2.1, z: z + .3 }, { amount: 16, sphere: 2, size: .15, life: 1, tint: 0xffe36b }); }
  }
  function moveCans(dt) {
    for (const can of cans) {
      can.age += dt; can.root.visible = can.age < CAN_TIME;
      if (!can.root.visible) continue;
      const shown = ease(span(can.age, 0, .14)) * (1 - ease(span(can.age, CAN_TIME - .2, CAN_TIME))), tip = ease(span(can.age, .05, .25)) * (1 - ease(span(can.age, .75, CAN_TIME)));
      can.root.scale.setScalar(Math.max(.001, .86 * shown)); can.body.rotation.z = .75 * tip;
      if (can.age > .16 && can.age < .8) for (can.spray += dt * 42; can.spray >= 1; can.spray--) {
        const { x, z } = spot(can.flower), a = Math.random() * 6.283, r = .75 * Math.sqrt(Math.random()), p = can.root.position;
        water.fall(p.x - can.side * 1.2 + .25 * (Math.random() - .5), p.y - .55, p.z + .3 * (Math.random() - .5), x + r * Math.cos(a), SOIL, z + .25 + r * Math.sin(a), .38 + .08 * Math.random(), .055);
      }
    }
  }
  function flutter(dt, joy) {
    for (const b of butterflies) {
      b.phase += dt * (.34 + .3 * joy);
      const p = b.phase, y = 3.9 + .6 * Math.sin(p * 2.3);
      at.set(7.4 * Math.sin(p), y, 4.6 * Math.cos(p * 1.31) - 1); b.root.position.copy(at);
      b.root.rotation.y = Math.atan2(7.4 * Math.cos(p), -6.03 * Math.sin(p * 1.31));
      b.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (.25 + .75 * Math.abs(Math.sin(p * 26))); });
    }
  }
  function film(kind, t, dt) {
    if (kind === 'won') {
      const k = ease(span(t, .3, 1)) * (1 - .6 * ease(span(t, 5, 6))), beat = Math.max(0, t - .5) * Math.PI / .62;
      bunny.pose({ hop: k * Math.abs(Math.sin(beat)), cheer: k, turn: Math.PI * 2 * ease(span(t, 2.6, 3.9)), t: clock });
      return k;
    }
    const sad = ease(span(t, .1, .9)) * (1 - ease(span(t, 4, 5.4)));
    bunny.pose({ sad, t: clock });
    cloud.visible = t > .6;
    cloud.position.set(-19 * (1 - ease(span(t, .6, 2.9))) + 25 * ease(span(t, RAIN[1], 8.2)) ** 2, 7.1 + .15 * Math.sin(t * 2), -1.6);
    if (t > RAIN[0] && t < RAIN[1]) for (rain += dt * 46; rain >= 1; rain--) {
      const x = 9.4 * (Math.random() - .5), z = 9 * (Math.random() - .5);
      water.fall(cloud.position.x + x * .55, 6.3, -1.6 + z * .25, x, SOIL, z, .8, .07);
    }
    return .35 * ease(span(t, 5, 6.5));
  }
  function reset() {
    garden.reset(); splash.clear(); sparkles.clear(); water.clear(); shadows.reset(); cloud.visible = false; rain = smile = 0; hop = 1;
    for (const can of cans) { can.age = 9; can.flower = -1; can.root.visible = false; }
    bunny.pose({ t: clock });
  }
  /** view: nine dryness values. ending: null, or { kind, time } of the won or lost film. */
  function update(view, dt, ending = null) {
    clock += dt;
    let joy = 0;
    if (ending) joy = film(ending.kind, ending.time, dt);
    else { smile = Math.max(0, smile - dt / 1.1); hop = Math.min(1, hop + dt / .5); const k = ease(Math.min(1, smile * 2)); bunny.pose({ hop: .45 * Math.sin(Math.PI * hop), cheer: k * .8, t: clock }); }
    for (let i = 0; i < 9; i++) { dry[i] = ending ? ending.kind === 'lost' ? rainedOn(view[i], ending.time) : 0 : view[i]; needs[i] = ending ? 0 : tapsNeeded(view[i]); }
    garden.update(dry, needs, dt, joy);
    moveCans(dt); flutter(dt, joy); water.update(dt); splash.update(dt); sparkles.update(dt); shadows.update(dt);
  }
  /** Moments of the films. */
  function effect(name) {
    if (/^pour/.test(name)) react(DEMO, 'water');
    if (name === 'bloom') react(DEMO, 'bloom');
    if (name === 'sparkle') for (const i of [0, 2, 4, 6, 8]) { const { x, z } = spot(i); sparkles.emit({ x, y: SOIL + 2.5, z }, { amount: 6, sphere: 1.8, size: .15, life: 1.1, tint: flowers[i].color.getHex() }); }
  }
  place(1.5); reset(); flutter(0, 0);
  return { scene, flowers, anchors, bunny, cans, cloud, butterflies, place, react, reset, update, effect };
}
