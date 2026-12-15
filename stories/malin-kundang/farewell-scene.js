import { SOUNDS } from './audio.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createCueSound } from '../../core/story-sound.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createVillager } from './characters.js';
import { metadata } from './metadata.js';
import { createBoat, createGadang } from './village.js';

const settle = 13.4;
const path = createPathMover([[.05, .08, .48], [.42, .18, 1.46], [.72, .22, 3.52], [1.12, .21, 4.4]]);
const shore = x => 1.51 + .38 * Math.sin(x * .34);

export const FAREWELL_POSE = { position: [6.1, 5.7, 10.8], target: [-.52, 1.45, -.27] };
export const FAREWELL_INTRO = {
  duration: settle, absolute: true,
  keys: [
    { t: 0, look: [-3.05, 2.49, -2.43], angle: .36, distance: 8.3, height: 4.28 },
    { t: 2.34, look: [-.37, 1.13, .19], angle: .39, distance: 5.62, height: 1.36 },
    { t: 4.47, look: [.41, 1.18, 1.79], angle: .54, distance: 6.7, height: 1.69 },
    { t: 7.15, look: [1.45, 1.19, 3.4], angle: .42, distance: 8, height: 2.22 },
    { t: 10.69, look: [3.7, 1.3, 5.14], angle: .38, distance: 10.25, height: 2.78 },
  ],
};
export function farewellGround(x, z) {
  if (Math.abs(x + 3.4) < 3.6 && Math.abs(z + 3.5) < 2.1) return 4.9;
  if (Math.abs(x + 6.75) < 1.05 && Math.abs(z + .57) < 1) return 3.1;
  return .22;
}

export function createFarewellScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[0], renderScene: scene, ...FAREWELL_POSE, intro: FAREWELL_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, box, round, facet } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xb8dfed, fog: [22, 64], fogColor: 0xc6e3e7,
    hemisphere: [0xfff1d2, 0xa4ac83, 1.73],
    sun: { color: 0xffe2b4, intensity: 1.9, position: [5, 10, 6] },
  });
  const sound = createCueSound(audio, SOUNDS);
  const land = new THREE.Shape().moveTo(-31, -28).lineTo(31, -28);
  for (let x = 31; x >= -31; x--) land.lineTo(x, shore(x));
  land.closePath();
  const landGeo = new THREE.ShapeGeometry(land).rotateX(Math.PI / 2);
  // ShapeGeometry lies in XY. Put the positive shape Y toward the sea (+Z).
  const sand = new THREE.MeshLambertMaterial({ color: 0xdcc290, side: THREE.DoubleSide });
  mesh(landGeo, sand, 0, 0, 0, 1, 1, 1);
  mesh(box, matte(0x4b9eab), 0, -.23, 9, 68, .2, 57);
  for (let i = 0; i < 11; i++) {
    const x = -22 + i * 4.3;
    mesh(round, matte(i % 2 ? 0x719b75 : 0x85a682), x, .3, -12.5 - 2.2 * Math.sin(i), 4.8, 2.1 + (i % 4), 4.7);
  }
  const foam = addGroup(THREE, scene, 'Shore foam');
  for (let i = -12; i <= 12; i++) {
    const x = .92 * i;
    mesh(box, matte(i % 2 ? 0xd4f0e2 : 0x9dcfc6), x, -.106, shore(x) + .35, .7, .012, .108, foam);
  }

  createGadang(THREE, scene, kit, -3.4, -3.5);
  createGadang(THREE, scene, kit, -6.75, -.57, .72, true);
  createGadang(THREE, scene, kit, 3.69, -4.8, .63);
  const wood = [0x97674a, 0xb18358, 0x895943].map(matte);
  const dock = addGroup(THREE, scene, 'Timber jetty');
  for (let i = 0; i < 13; i++) mesh(box, wood[i % 3], .68, .144, 1.47 + i * .198, 1.4, .15, .189, dock);
  for (const x of [.08, 1.27]) for (const z of [1.5, 2.66, 3.83]) {
    mesh(box, wood[2], x, .10, z, .13, .54, .13, dock);
  }

  for (const [x, z, h] of [[-8.4, -1.5, 3.65], [-7.7, -5.6, 4.45], [1.4, -5.3, 4.3], [6.5, -2, 3.7], [8, -.2, 3.34]]) {
    const palm = addGroup(THREE, scene, 'Coconut palm', x, 0, z);
    mesh(new THREE.CylinderGeometry(.11, .18, h, 8), wood[0], 0, h * .49, 0, 1, 1, 1, palm).rotation.z = -.085;
    for (let i = 0; i < 7; i++) {
      const frond = addGroup(THREE, palm, 'Palm frond', .15, h, 0, i * .897);
      mesh(facet, matte(i % 2 ? 0x678e48 : 0x7b9f4e), .72, -.04, 0, .94, .103, .215, frond).rotation.z = -.22;
    }
    mesh(round, matte(0x77613d), .15, h - .2, 0, .23, .21, .22, palm);
  }
  const rack = addGroup(THREE, scene, 'Fish drying rack', -1.8, 0, -.38);
  for (const x of [-.62, .62]) for (const z of [-.32, .32]) mesh(box, wood[0], x, .35, z, .09, .7, .09, rack);
  for (let i = -4; i <= 4; i++) mesh(box, wood[1], i * .146, .71, 0, .10, .05, .75, rack);
  const fishMat = matte(0x94a8a3), fin = matte(0x6b8c87);
  for (let i = 0; i < 8; i++) {
    const fish = addGroup(THREE, rack, 'Drying fish', -.48 + (i % 4) * .31, .763, i < 4 ? -.15 : .17, i % 2 ? .2 : -.2);
    mesh(facet, fishMat, 0, 0, 0, .114, .031, .052, fish);
    mesh(facet, fin, -.12, 0, 0, .049, .018, .055, fish);
  }
  const basket = addGroup(THREE, scene, 'Woven fish basket', -1.24, 0, .52);
  const weave = matte(0xaa7945);
  mesh(new THREE.CylinderGeometry(.27, .202, .28, 10), weave, 0, .14, 0, 1, 1, 1, basket);
  mesh(new THREE.TorusGeometry(.256, .026, 5, 12), matte(0xe0ac69), 0, .283, 0, 1, 1, 1, basket).rotation.x = Math.PI / 2;
  const fish = addGroup(THREE, basket, 'Jumping fish', 0, .27, 0);
  mesh(facet, fishMat, 0, 0, 0, .167, .081, .075, fish);
  mesh(facet, fin, -.179, 0, 0, .063, .085, .032, fish);
  mesh(round, matte(0x3f4542), .088, .021, .054, .018, .018, .013, fish);
  const cat = addGroup(THREE, scene, 'Jetty cat', -.81, 0, .97, -1.3);
  const fur = matte(0xbf875b);
  mesh(round, fur, 0, .19, 0, .125, .135, .211, cat);
  mesh(round, fur, 0, .31, .145, .115, .112, .105, cat);
  for (const side of [-1, 1]) {
    mesh(facet, fur, side * .066, .419, .145, .052, .068, .042, cat);
    for (const z of [-.095, .098]) mesh(box, fur, side * .077, .085, z, .07, .17, .069, cat);
  }
  const tail = mesh(round, fur, 0, .26, -.193, .042, .041, .16, cat);
  tail.name = 'Cat tail';
  tail.rotation.x = .5;
  const fishTap = createActionClock(1.85), sailTap = createActionClock(2.05);

  const { boat, sail } = createBoat(THREE, scene, kit);
  const malin = createVillager(THREE, scene, kit, 'malin', -.05, .48, -1.55, sound);
  const mother = createVillager(THREE, scene, kit, 'mother', -.78, .52, 1.48, sound);
  const fisher = createVillager(THREE, scene, kit, 'fisher', 2.78, -.1, -.37, sound);
  const vendor = createVillager(THREE, scene, kit, 'vendor', -2.57, -.22, .73, sound);
  const crew = createVillager(THREE, boat, kit, 'sailor', 1.05, .035, -1.5, sound);
  crew.object.position.y = .31;
  const clock = createStoryClock({ settle, reducedMotion });
  let time = 0;

  function update(dt) {
    time += dt;
    const t = clock.update(dt), aboard = t >= 6.31;
    const departure = smooth(span(t, [7.12, 12.2]));
    const waving = hold(t, [6.65, 10.68], .76);
    const greeting = hold(t, [.68, 1.85], .7);
    const step = path.progress(smooth(span(t, [2.67, 6.31])));
    const sailTime = sailTap.update(dt), fishTime = fishTap.update(dt);
    const sailPulse = sailTime < 0 ? 0 : Math.sin(Math.PI * sailTime / 2.05) ** 2;
    const leap = fishTime < 0 ? 0 : Math.sin(Math.PI * fishTime / 1.85) ** 2;
    fish.position.y = .27 + .78 * leap;
    cat.position.y = .23 * leap;
    cat.rotation.x = -.26 * leap;
    tail.rotation.y = .37 * Math.sin(time * 2.4);
    fish.rotation.z = .62 * leap * Math.sin(fishTime * 6);
    foam.position.z = .11 * Math.sin(time * 1.64);
    boat.position.set(2.65 + 4.25 * departure, -.10 + .028 * Math.sin(time * 1.9) + .034 * sailPulse, 4.4 + 5.3 * departure);
    boat.rotation.x = (.026 + .047 * sailPulse) * Math.sin(time * 2.7);
    boat.rotation.y = -.54 * departure;
    sail.scale.y = .23 + .77 * Math.max(smooth(span(t, [5.97, 7.43])), sailPulse);
    sail.rotation.y = .11 * Math.sin(time * 1.9);
    const yaw = -1.55 + 1.78 * smooth(span(t, [2.08, 3.31]));
    if (aboard) {
      if (malin.object.parent !== boat) boat.add(malin.object);
      malin.object.position.set(-1.53, .31, 0);
      malin.object.rotation.y = -2.64;
    } else {
      if (malin.object.parent !== scene) scene.add(malin.object);
      malin.object.position.set(step.position[0] - .2 * greeting, step.position[1], step.position[2]);
      malin.object.rotation.y = yaw + .28 * smooth(span(t, [5.31, 6.31]));
    }
    malin.pose(dt, { walk: hold(t, [2.67, 5.99], .34), farewell: greeting, wave: waving * .85 });
    mother.object.rotation.y = 1.48 - .83 * smooth(span(t, [3.32, 6.73]));
    mother.pose(dt, { farewell: .28 * greeting, wave: waving });
    crew.pose(dt, { wave: .42 * waving });
    fisher.pose(dt, { wave: .54 * hold(t, [6.4, 8.61], .84) });
    vendor.pose(dt);
    if (clock.active && clock.passed(6.7)) sound('sail');
  }

  function reset() {
    time = 0;
    clock.reset();
    fishTap.reset();
    sailTap.reset();
    for (const actor of [malin, mother, crew, fisher, vendor]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    tapTargets: [malin, mother, fisher, vendor, crew,
      { id: 'fish-basket', object: basket, hit: createHitBox(THREE, basket, { radius: .42, y: .23 }), onTap() { fishTap.start(); sound('fish'); } },
      { id: 'sailboat', object: boat, onTap() { sailTap.start(); sound('sail'); } },
    ].map(toTapTarget),
    update, reset,
  });
}
