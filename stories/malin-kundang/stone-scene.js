import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStoneGags } from './stone-gags.js';
import { createRain } from './storm.js';
import { SOUNDS } from './audio.js';
import { createVillager } from './characters.js';
import { coastGround, createCoast } from './coast.js';
import { metadata } from './metadata.js';
import { createTradingShip } from './trading-ship.js';

// Scene 8: Pantai Air Manis, a rocky beach away from the village (no houses, no
// jetty) with a small island offshore. The storm drives the ship aground, Malin kneels
// and slowly turns to stone, and the sky clears with a rainbow.
const settle = 13.85, grounding = 3.24;
const ISLAND = [12, 0, 22];
export const STONE_STEPS = Object.freeze({ stone: [7.66, 11.5], clear: [9.5, 12.5] });
const finalSpot = [-.75, 0, .72];
const escape = createPathMover([[.94, .97, 2.97], [.58, .08, 1.7], [-.06, 0, 1.15], finalSpot]);
export const STONE_POSE = {
  position: [-2.89, 1.76, 1.18],
  target: [finalSpot[0], .76, finalSpot[2]],
};
export const STONE_INTRO = {
  duration: settle, absolute: true,
  keys: [
    { t: 0, look: [5.28, 4.4, 6.72], angle: -.52, distance: 16.4, height: 4.55 },
    { t: 3.11, look: [2.43, 2.63, 3.58], angle: -.72, distance: 9.45, height: 2.83 },
    { t: 5.52, look: [.16, 1.19, 1.05], angle: -.71, distance: 6.54, height: 1.81 },
    { t: 8.54, look: [-.57, .8, .69], angle: -.66, distance: 3.9, height: 1.36 },
    { t: 10.67, look: [-.64, .69, .74], angle: -.36, distance: 3.93, height: 1.13 },
    { t: 12.18, look: [-.25, .94, 1.04], angle: -.45, distance: 7.9, height: 2.23 },
  ],
};

export function stoneGround(x, z) {
  if (x > .7 && x < 9.8 && z > 2.38 && z < 11.2) return 8.6;
  if (Math.hypot(x - ISLAND[0], z - ISLAND[2]) < 6) return 6;
  return coastGround(x, z);
}

function createIsland(THREE, scene, kit) {
  const { mesh, matte, facet, round } = kit;
  const island = addGroup(THREE, scene, 'Small island offshore', ...ISLAND);
  mesh(round, matte(0x6f8f4d), 0, -.6, 0, 4.4, 2.8, 3.4, island);
  mesh(facet, matte(0x7c766c), 0, -.3, 0, 4.9, .9, 3.9, island);
  for (const [x, z, h] of [[-1.2, .4, 3.2], [.6, -.5, 3.6], [1.6, .8, 2.9]]) {
    mesh(new THREE.CylinderGeometry(.08, .13, h, 6), matte(0x7a5a43), x, 1.4 + h / 2, z, 1, 1, 1, island);
    mesh(facet, matte(0x5f8343), x + .2, 1.4 + h, z, .9, .25, .9, island);
  }
  return island;
}

function createRainbow(THREE, scene) {
  const rainbow = addGroup(THREE, scene, 'Rainbow after the storm', 4, -3, 42);
  [0xe46b5f, 0xf0b454, 0xf4e27a, 0x7cc47a, 0x6fa6dc, 0x9a7cc9].forEach((color, i) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(24 - i * .7, .36, 4, 48, Math.PI),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    band.name = 'Rainbow band';
    rainbow.add(band);
  });
  return rainbow;
}

function createStoneColors(THREE, actor) {
  const surfaces = new Map(), at = new THREE.Vector3();
  actor.updateWorldMatrix(true, true);
  actor.traverse(part => {
    if (!part.isMesh || !part.material?.color || !part.material.visible) return;
    part.getWorldPosition(at);
    const layer = Math.max(0, Math.min(4, Math.floor(at.y * 2.58)));
    const key = part.material.uuid + ':' + layer;
    if (!surfaces.has(key)) {
      const material = part.material.clone(), original = material.color.clone();
      const brightness = .87 + original.getHSL({ h: 0, s: 0, l: 0 }).l * .22;
      const stone = new THREE.Color(0x81817e).multiplyScalar(brightness);
      surfaces.set(key, { material, original, stone, layer });
    }
    part.material = surfaces.get(key).material;
  });
  return t => {
    for (const { material, original, stone, layer } of surfaces.values()) {
      material.color.copy(original).lerp(stone, smooth(span(t, [7.66 + .55 * layer, 9.26 + .55 * layer])));
    }
  };
}

export function createStoneScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, box, round, facet } = kit;
  const waves = createCoast(THREE, scene, kit, { jetty: false, village: false });
  createIsland(THREE, scene, kit);
  const rainbow = createRainbow(THREE, scene);
  const sound = createCueSound(audio, SOUNDS);
  const gags = createStoneGags(THREE, scene, kit, sound);
  const { ship, sails } = createTradingShip(THREE, scene, kit);
  const malin = createVillager(THREE, scene, kit, 'adult', .94, 2.97, -2, sound);
  const mother = createVillager(THREE, scene, kit, 'mother', -3.95, -1.85, .87, sound);
  const stoneColors = createStoneColors(THREE, malin.object);
  const rain = createRain(THREE, scene);
  const clouds = addGroup(THREE, scene, 'Storm clouds', 0, 10.1, -12.5);
  for (let i = 0; i < 8; i++) {
    mesh(round, matte(i % 2 ? 0x758394 : 0x68798e), -14.2 + i * 4.1, .68 * Math.sin(i), -1.49 * (i % 3),
      4.21, 1.05 + .22 * (i % 3), 2.58, clouds);
  }
  const day = scene.background.clone(), gray = new THREE.Color(0x788998);
  const dayFog = scene.fog.color.clone(), stormFog = new THREE.Color(0x899eab);
  const sun = scene.children.find(node => node.isDirectionalLight);
  const daylight = sun.intensity;
  const debris = addGroup(THREE, scene, 'Broken cargo near the shore');
  const wood = matte(0x886149);
  for (const [x, y, z, spin] of [[2.2,.025,1.08,.32],[2.91,-.08,2.01,-.21],[3.56,-.07,2.43,1.14]]) {
    mesh(box, wood, x, y, z, .81, .104, .15, debris).rotation.y = spin;
  }
  const boulders = addGroup(THREE, scene, 'Dark shore rocks', -.75, 0, 1.35);
  for (const [x, y, z, size] of [[-.94,.14,.42,.57],[.81,.19,.51,.67],[-1.38,.17,.77,.62],[1.29,.15,.64,.49],[-1.08,.12,-.57,.49]]) {
    mesh(facet, matte(0x686c6f), x, y, z, size, size * .49, size * .64, boulders);
  }
  const wash = addGroup(THREE, scene, 'Wave around the statue', -.75, .033, 1.47);
  const washMaterial = new THREE.MeshBasicMaterial({ color: 0xccf3e9, side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const ring = mesh(new THREE.RingGeometry(.82, 1, 32, 1, .18, Math.PI * 1.06).rotateX(-Math.PI / 2),
    washMaterial, 0, 0, 0, 1, 1, 1, wash);
  ring.name = 'Foam at the stone';
  const splash = addGroup(THREE, scene, 'Grounding sea spray');
  const drops = Array.from({ length: 16 }, (_, i) => {
    const drop = mesh(facet, matte(0xcee7e2), 0, 0, 0, .12, .2, .12, splash);
    drop.name = 'Spray droplet';
    return drop;
  });
  const pool = addGroup(THREE, scene, 'Tide pool', -2.82, .011, 1.04);
  mesh(new THREE.CircleGeometry(.62, 14).rotateX(-Math.PI / 2), matte(0x5faaa9), 0, 0, 0, 1.15, 1, .56, pool);
  const crab = addGroup(THREE, pool, 'Tide pool crab', -.23, .075, .06);
  const red = matte(0xb8543c);
  mesh(round, red, 0, 0, 0, .148, .071, .095, crab);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) mesh(box, red, side * .15, -.036, -.047 + .044 * i, .12, .023, .027, crab).rotation.z = side * .19;
    mesh(round, red, side * .17, .026, .086, .066, .047, .057, crab);
    mesh(round, matte(0x3c3434), side * .053, .055, .08, .019, .028, .02, crab);
  }
  mesh(facet, matte(0x777d78), .49, .12, .03, .28, .21, .23, pool);

  const clock = createStoryClock({ settle, reducedMotion });
  const ripple = createActionClock(2.3), hide = createActionClock(2.1);
  let time = 0;

  function update(dt) {
    time += dt;
    const t = clock.update(dt);
    const storm = 1 - smooth(span(t, STONE_STEPS.clear));
    rainbow.visible = storm < .99;
    for (const band of rainbow.children) band.material.opacity = .32 * (1 - storm);
    const drift = smooth(span(t, [0, grounding]));
    const swell = Math.sin(t * 4.66) * (1 - drift);
    ship.position.set(3.13 + 3.84 * (1 - drift), .14 * swell, 4.61 + 3.85 * (1 - drift));
    ship.rotation.set(.17 * swell - .14 * drift, .48 * drift, -.13 * drift);
    for (const sail of sails) sail.rotation.y = (.29 * storm + .029) * Math.sin(time * 3.8) - .11 * drift;
    const flash = .26 * hold(t, [1.38, 1.52], .135);
    scene.background.copy(day).lerp(gray, storm * (1 - flash));
    scene.fog.color.copy(dayFog).lerp(stormFog, storm * .87);
    sun.intensity = daylight * (1 - .54 * storm + flash);
    clouds.visible = storm > .01;
    clouds.position.x = .69 * t;
    clouds.scale.y = Math.max(.01, storm);
    rain(time, storm);
    waves(reducedMotion() ? 1.12 : time * 1.2);
    gags.update(dt, clock.settled);

    const walking = smooth(span(t, [3.62, 6.09]));
    const spot = escape.progress(walking);
    malin.object.position.set(spot.position[0] + 3.84 * (1 - drift), spot.position[1] + .14 * swell,
      spot.position[2] + 3.85 * (1 - drift));
    malin.object.rotation.y = -2.17 + .93 * smooth(span(t, [6, 7.04]));
    const kneeling = smooth(span(t, [6.08, 7.33]));
    malin.pose(dt, { walk: hold(t, [3.63, 5.65], .32), kneel: kneeling });
    stoneColors(t);
    mother.pose(dt, { lowered: .46 * hold(t, [6.1, settle], .68) });

    const splashProgress = span(t, [grounding - .07, grounding + .92]);
    splash.visible = splashProgress >= 0 && splashProgress < 1;
    if (splash.visible) drops.forEach((drop, i) => {
      const a = i * 2.4, driftOut = 1.25 + splashProgress * 1.35;
      drop.position.set(2.52 + Math.cos(a) * driftOut, .02 + (1.04 + .17 * (i % 5)) * Math.sin(Math.PI * splashProgress),
        3.18 + Math.sin(a) * driftOut * .71);
      drop.scale.setScalar(.14 * (1 - splashProgress));
    });
    const rippling = ripple.update(dt), hiding = hide.update(dt);
    const active = rippling < 0 ? 0 : rippling / 2.3;
    const peek = hiding < 0 ? 0 : hold(hiding, [0, 1.03], .6);
    wash.visible = rippling >= 0;
    wash.scale.set(.61 + 1.23 * active, 1, .42 + .6 * active);
    washMaterial.opacity = .79 * Math.sin(Math.PI * active);
    crab.position.x = -.23 + .8 * peek;
    crab.position.y = .075 - .089 * peek;
    crab.visible = peek < .94;
    if (clock.active && clock.passed(1.4)) sound('thunder');
    if (clock.active && clock.passed(grounding)) sound('surf');
    if (clock.active && clock.passed(7.67)) sound('stone');
  }

  function reset() {
    time = 0;
    clock.reset();
    gags.reset();
    ripple.reset();
    hide.reset();
    malin.reset();
    mother.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'stone'), renderScene: scene, ...STONE_POSE, intro: STONE_INTRO }).complete({
    update, reset,
    tapTargets: [
      { ...malin, onTap() { if (clock.settled) { ripple.start(); sound('surf'); } } },
      mother, ...gags.targets,
      { id: 'tide-pool', object: pool, hit: createHitBox(THREE, pool, { y: .12, radius: .56 }), onTap() { hide.start(); sound('fish'); } },
    ].map(toTapTarget),
  });
}
