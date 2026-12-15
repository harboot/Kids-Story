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
const buildings = [
  [-3.65, -4.8, 1.48], [-9.15, -.83, .94, true],
  [5.6, -5.1, 1.12], [-11.7, -6.2, 1.12],
  [12.7, -7.75, 1.06], [.25, -12.9, 1.12],
  [-8.65, -14.9, 1.06], [10.5, -15.7, 1.18],
];
const backdrop = [
  [-43, -44, 12, 10], [-25, -42, 15, 14], [-5, -48, 16, 16], [15, -46, 15, 13], [38, -48, 20, 17],
  [-36, -30, 11, 6.7], [-19, -32, 12, 8.6], [3, -34, 16, 8], [25, -32, 14, 9.4], [42, -33, 12, 7.7],
];

export const FAREWELL_POSE = { position: [4.65, 7.4, 19.2], target: [2.7, 1.65, 2.05] };
export const FAREWELL_INTRO = {
  duration: settle, absolute: true,
  keys: [
    { t: 0, look: [-3.3, 3.8, -4.0], angle: .34, distance: 10.3, height: 5.1 },
    { t: 2.34, look: [-.37, 1.13, .19], angle: .39, distance: 5.62, height: 1.36 },
    { t: 4.47, look: [.41, 1.18, 1.79], angle: .54, distance: 6.7, height: 1.69 },
    { t: 7.15, look: [1.45, 1.19, 3.4], angle: .42, distance: 8, height: 2.22 },
    { t: 10.69, look: [3.7, 1.3, 5.14], angle: .38, distance: 10.25, height: 2.78 },
  ],
};
export function farewellGround(x, z) {
  for (const [cx, cz, scale, granary] of buildings) {
    if (Math.abs(x - cx) < (granary ? 1.45 : 3.6) * scale && Math.abs(z - cz) < 2.1 * scale) {
      return (granary ? 4.27 : 5.32) * scale;
    }
  }
  return .22;
}

export function createFarewellScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[0], renderScene: scene, ...FAREWELL_POSE, intro: FAREWELL_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, box, round, facet } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xb8dfed, fog: [23, 76], fogColor: 0xc6e3e7,
    hemisphere: [0xfff1d2, 0xa4ac83, 1.73],
    sun: { color: 0xffe2b4, intensity: 1.9, position: [5, 10, 6] },
  });
  const sound = createCueSound(audio, SOUNDS);
  const land = new THREE.Shape().moveTo(-58, -56).lineTo(58, -56);
  for (let x = 58; x >= -58; x--) land.lineTo(x, shore(x));
  land.closePath();
  const landGeo = new THREE.ShapeGeometry(land).rotateX(Math.PI / 2);
  // ShapeGeometry lies in XY. Put the positive shape Y toward the sea (+Z).
  const sand = new THREE.MeshLambertMaterial({ color: 0xdcc290, side: THREE.DoubleSide });
  mesh(landGeo, sand, 0, 0, 0, 1, 1, 1);
  mesh(box, matte(0x4b9eab), 0, -.23, 9, 120, .2, 100);
  const mountains = addGroup(THREE, scene, 'Distant coastal mountains');
  for (const [x, z, width, height] of backdrop) {
    mesh(round, matte(z < -38 ? 0x819ba5 : 0x78979a), x, -.45, z, width, height, width * .67, mountains);
    mesh(facet, matte(z < -38 ? 0x8ba0a9 : 0x819da0), x - width * .24, -.5, z + 2, width * .72, height * .77, width * .45, mountains);
  }
  const foam = addGroup(THREE, scene, 'Shore foam');
  for (let i = -12; i <= 12; i++) {
    const x = .92 * i;
    mesh(box, matte(i % 2 ? 0xd4f0e2 : 0x9dcfc6), x, -.106, shore(x) + .35, .7, .012, .108, foam);
  }

  for (const building of buildings) createGadang(THREE, scene, kit, ...building);
  const wood = [0x97674a, 0xb18358, 0x895943].map(matte);
  const dock = addGroup(THREE, scene, 'Timber jetty');
  for (let i = 0; i < 13; i++) mesh(box, wood[i % 3], .68, .144, 1.47 + i * .198, 1.4, .15, .189, dock);
  for (const x of [.08, 1.27]) for (const z of [1.5, 2.66, 3.83]) {
    mesh(box, wood[2], x, .10, z, .13, .54, .13, dock);
  }

  for (const [x, z, h] of [[-12.1, -1.8, 4.6], [-9.45, -4.3, 4.8], [-7.7, -9.7, 5.7], [1.64, -3.6, 4.9],
    [7.5, -1.05, 4.5], [10.25, -.48, 4.25], [14.8, -5.15, 5.4], [-17.2, -9.3, 5.3],
    [-4.7, -17, 5.8], [4.2, -17.1, 5.2], [15.9, -13.4, 5.8], [19.8, -9.3, 4.75]]) {
    const palm = addGroup(THREE, scene, 'Coconut palm', x, 0, z);
    mesh(new THREE.CylinderGeometry(.11, .18, h, 8), wood[0], 0, h * .49, 0, 1, 1, 1, palm).rotation.z = -.085;
    for (let i = 0; i < 7; i++) {
      const frond = addGroup(THREE, palm, 'Palm frond', .15, h, 0, i * .897);
      mesh(facet, matte(i % 2 ? 0x678e48 : 0x7b9f4e), .72, -.04, 0, .94, .103, .215, frond).rotation.z = -.22;
    }
    mesh(round, matte(0x77613d), .15, h - .2, 0, .23, .21, .22, palm);
  }
  const grove = addGroup(THREE, scene, 'Village shade trees');
  const foliage = [0x507754, 0x658949, 0x799650].map(matte);
  for (const [x, z, h] of [[-15,-8,3.7],[-11,-11,4.2],[-5.8,-10.2,3.4],[-.7,-8.6,4.1],
    [4.7,-10,3.8],[8.4,-10.9,4.4],[17.2,-8.8,4.3],[-14.2,-16,4.1],[2.9,-21,4.7],[13.8,-19.3,4.8]]) {
    mesh(new THREE.CylinderGeometry(.12, .25, h, 7), wood[2], x, h * .49, z, 1, 1, 1, grove);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      mesh(round, foliage[i % 3], x + .77 * Math.cos(a), h - .25 + i * .22, z + .78 * Math.sin(a),
        1.21, 1.11 + .06 * i, 1.18, grove);
    }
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
    boat.position.set(2.65 + 3.65 * departure, -.10 + .028 * Math.sin(time * 1.9) + .034 * sailPulse, 4.4 + 2.5 * departure);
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
