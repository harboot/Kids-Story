import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { buildersTint, createSetGround } from './ground.js';
import { createPalacePerson } from './characters.js';
import { addTropicalFlanks } from './landscape.js';
import { metadata } from './metadata.js';
import { createTemple } from './temple.js';
import { addForest } from './village.js';

// Scene 5: the building field under the full moon. The spirits are already at work:
// stones fly through the air and stack, and the main temple rises (about 4 s). The
// side temples and the far rows only rise faintly behind; the camera stays low.
export const MIDNIGHT_STEPS = Object.freeze({ fly: [.6, 7.5], grow: [3.4, 7.3], rows: [7.2, 10], settle: 10.6 });
const settle = MIDNIGHT_STEPS.settle;
export const TEMPLE_SITES = [[4.55,-4.45,1,3.4],[-3.6,-5.48,.77,6.1],[10.7,-8.15,.69,6.5]];
export const MIDNIGHT_POSE = { position: [1.5, 3.3, 9.9], target: [2.6, 2.2, -1.2] };
export const MIDNIGHT_INTRO = {
  duration: settle, absolute: true,
  keys: [
    // Spirits lift stones from the pile.
    { t: 0, look: [-1.4,1.25,1.6], angle: -.45, distance: 5.2, height: .6 },
    // The stones fly toward the main temple.
    { t: 2.6, look: [2.2,1.9,-1.2], angle: -.35, distance: 6.6, height: .7 },
    // The main temple rises, seen from low down.
    { t: 4.8, look: [4.55,2.5,-4.45], angle: -.2, distance: 8.6, height: .9 },
    { t: 7.3, look: [4.4,2.8,-4.3], angle: -.12, distance: 8.9, height: 1.2 },
    { t: 9.4, look: [3.4,2.4,-3.2], angle: -.05, distance: 9.4, height: 1.9 },
  ],
};
// Bandung's story tap: the stones fly again, from the pile to the main temple.
export const STONES_REPLAY = Object.freeze({
  duration: 5.4, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [-1.4,1.25,1.6], angle: -.45, distance: 5.2, height: .6 },
    { t: 3.6, look: [3.2,2,-2.4], angle: -.3, distance: 7.4, height: .9 },
  ],
});
export function midnightGround(x, z) {
  for (const [cx, cz, scale] of TEMPLE_SITES) {
    if (Math.abs(x - cx) < 2.7 * scale && Math.abs(z - cz) < 2.7 * scale) return 8.15 * scale;
  }
  return .11;
}

export function createBuilders(THREE, scene, kit, stations = [[1.98,.58],[-2.02,.68],[6.95,-.69]]) {
  const { mesh, matte, round, facet } = kit;
  const wash = matte(0x689c9b), bright = matte(0x83c4bc), dark = matte(0x415867);
  const eyeWhite = matte(0xf6e6b2), pupil = matte(0x243344);
  return stations.map(([x,z], index) => {
    const actor = addGroup(THREE, scene, 'Night builder', x, .54, z, -.21 + .32 * index);
    actor.scale.setScalar(1.08);
    mesh(round,wash,0,.57,0,.35,.5,.26,actor);
    mesh(facet,bright,-.11,.18,-.19,.23,.17,.35,actor).rotation.y = -.33;
    mesh(round,bright,0,1.02,.01,.32,.3,.269,actor);
    mesh(round,dark,0,1.22,-.045,.303,.115,.25,actor);
    const arms = [-1,1].map(side => {
      const arm = addGroup(THREE, actor, 'Builder arm', side*.285,.69,.02);
      mesh(round,wash,side*.151,-.059,0,.216,.073,.075,arm).rotation.z = side * -.26;
      mesh(round,bright,side*.3,-.095,.03,.104,.077,.075,arm);
      mesh(round,eyeWhite,side*.114,1.052,.237,.077,.087,.039,actor);
      mesh(round,pupil,side*.111,1.05,.273,.032,.045,.019,actor);
      return arm;
    });
    return { actor, arms };
  });
}

export function createDistantTemples(THREE, scene, kit, courtyard = [], ringLayouts) {
  const distant = addGroup(THREE, scene, 'Rows of distant temple spires');
  const { box, matte } = kit;
  const roof = new THREE.ConeGeometry(.72, 1, 4).rotateY(Math.PI / 4);
  const rows = [11, 13, 13, 15, 15, 17, 17, 19];
  const layouts = ringLayouts ?? [[], [], []];
  if (!ringLayouts) rows.forEach((count, row) => {
    const tier = row < 2 ? 0 : row < 5 ? 1 : 2;
    for (let column = 0; column < count; column++) {
      const x = (column - (count - 1) / 2) * 3.6 + (row % 2 ? .59 : -.34);
      const z = -11.6 - row * 4.1;
      const h = 1.38 + .22 * ((column + 3 * row) % 5) + .055 * row;
      layouts[tier].push([x, z, h]);
    }
  });
  if (!ringLayouts) layouts[0].push(...courtyard);
  const stone = [matte(0x73717a), matte(0x94919a), matte(0xa6a2a4)];
  const matrix = new THREE.Matrix4();
  const point = new THREE.Vector3();
  const size = new THREE.Vector3();
  const upright = new THREE.Quaternion();

  layouts.forEach((layout, tier) => {
    const layer = addGroup(THREE, distant, ['Outer courtyards', 'Far courtyards', 'Fogside silhouettes'][tier]);
    const pieces = [
      ['Temple bases', box, 1.51, .26, .13, 1.53, stone[tier]],
      ['Temple bodies', box, 1.02, .56, .50, 1.035, stone[tier]],
      ['Temple roofs', roof, 1.13, .48, .91, 1.13, stone[tier]],
    ];
    if (tier < 2) pieces.push(['Temple cornices', box, 1.22, .11, .746, 1.24, stone[2]]);
    if (tier === 0) {
      pieces.push(['Temple upper roofs', roof, .69, .38, 1.15, .69, stone[1]],
        ['Temple doorways', box, .25, .29, .47, .014, matte(0x53535b)]);
    }
    const architecture = ringLayouts ? [
      ['Temple bases', box, 3.1, .14, .07, 3.1, stone[tier]],
      ['Temple plinths', box, 2.7, .09, .185, 2.7, stone[2]],
      ['Temple bodies', box, 2.12, .36, .41, 2.12, stone[tier]],
      ['Temple doorways', box, .62, .31, .385, .05, matte(0x45414a), 1.075],
      ['Temple lintels', box, .96, .07, .566, .19, stone[2], 1.06],
      ['Temple lower steps', box, 1.28, .07, .035, .33, stone[1], 2.01],
      ['Temple middle steps', box, 1.28, .14, .07, .33, stone[1], 1.69],
      ['Temple upper steps', box, 1.28, .22, .11, .33, stone[2], 1.37],
      ['Temple cornices', box, 2.48, .065, .601, 2.48, stone[2]],
      ['Temple lower roof tiers', box, 1.92, .125, .677, 1.92, stone[tier]],
      ['Temple upper roof tiers', box, 1.38, .12, .784, 1.38, stone[1]],
      ['Temple spires', roof, 1.43, .22, .935, 1.43, stone[tier]],
    ] : pieces;
    const footprint = ringLayouts ? 2.325 : 1;
    for (const [name, geometry, width, height, y, depth, material, offsetZ] of architecture) {
      const batch = new THREE.InstancedMesh(geometry, material, layout.length);
      batch.name = name;
      layout.forEach(([x, z, h], i) => {
        point.set(x, y * h, z + footprint * (offsetZ ?? (name === 'Temple doorways' ? .524 : 0)));
        size.set(width * footprint, height * h, depth * footprint);
        batch.setMatrixAt(i, matrix.compose(point, upright, size));
      });
      batch.instanceMatrix.needsUpdate = true;
      batch.computeBoundingSphere();
      layer.add(batch);
    }
  });
  return distant;
}

export function createMidnightScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, box, round, matte } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0x28334f, fogColor: 0x394460, fog: [16, 65],
    hemisphere: [0xc4d2f1, 0x687998, 1.64],
    sun: { color: 0xffd193, intensity: 1.19, position: [-8, 9, 3] },
  });
  const sound = createCueSound(audio, SOUNDS);
  const land = addGroup(THREE, scene, 'Wooded construction field');
  // One patterned floor: the trodden work site with stone chips in the wooded field.
  createSetGround(THREE, land, { size: 110, tint: buildersTint() });
  addForest(THREE, scene, kit).position.z = -28;
  addTropicalFlanks(THREE, scene, kit, { river: true });
  mesh(round, new THREE.MeshBasicMaterial({color:0xffdfab, fog:false}), -15,15,-43,1.6,1.6,1.6, land);
  const towers = TEMPLE_SITES.map(([x,z,scale,start]) => ({
    model: createTemple(THREE, scene, kit, x,z,scale), scale, start,
  }));
  const wings = [-15.9,-12.9,-9.9,13.3,16.3,19.3].flatMap((x,i) =>
    [-3.65,-7.7].map((z,j) => [x,z,1.3 + .12*((i+j)%4)]));
  const distant = createDistantTemples(THREE, scene, kit, wings);
  const blocks = [0x70717e,0x9996a0,0x83838e].map(matte);
  const bandung = createPalacePerson(THREE, scene, kit, 'bandung', -.34, 2.04, 1.18, sound);
  const stations = [[1.98,.58],[-2.02,.68],[6.95,-.69],[8.85,-3.95], [7.9,-7.12],
    [4.25,-8.8],[.54,-6.51],[-.28,-3.51],[3.75,.94],[-4.83,-1.28]];
  const builders = createBuilders(THREE, scene, kit, stations);
  const reversed = addGroup(THREE, builders[0].actor, 'Oops stone', 0,1.48,.27);
  mesh(box,blocks[2],0,0,0,.38,.26,.31,reversed);
  mesh(box,blocks[1],0,.148,.02,.28,.057,.267,reversed);
  const pile = addGroup(THREE, scene, 'Loose building blocks', -2.9,0,3.32);
  const stones = Array.from({length:5}, (_,i) => {
    const stone = addGroup(THREE,pile,'Stackable block', (i-2)*.33,.145, i%2*.21);
    mesh(box,blocks[i%3],0,0,0,.3,.275,.37,stone);
    return stone;
  });
  const flight = addGroup(THREE, scene, 'Flying stones');
  const flying = Array.from({length:11}, (_,i) => {
    const stone = addGroup(THREE,flight,'Airborne block');
    mesh(box,blocks[i%3],0,0,0,.35,.33,.45,stone);
    return stone;
  });
  const clock = createStoryClock({settle,reducedMotion});
  const joke = createActionClock(2.55), stack = createActionClock(2.65), again = createActionClock(STONES_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: STONES_REPLAY,
    ready: () => clock.settled && !again.active,
    playing: () => again.active,
    start() { again.start(); sound('stoneLift'); },
    react() { bandung.onTap(); },
  });
  let time = 0;
  function update(dt) {
    time += dt;
    const t = clock.update(dt), surprise = joke.update(dt), restack = stack.update(dt), replay = again.update(dt);
    const oops = hold(surprise,[0,1.79],.42), height = hold(restack,[0,1.99],.5);
    const working = .7 + .3 * (clock.settled ? (replay < 0 ? 0 : hold(replay, [0, 4.4], .6)) : hold(t, [.3, settle - 1], .8));
    for (const { model, scale, start } of towers) {
      const growth = smooth(span(t,[start,start+3.9]));
      model.visible = growth > .003;
      model.scale.y = Math.max(.003,growth)*scale;
    }
    const many = smooth(span(t,MIDNIGHT_STEPS.rows));
    distant.visible = many > .01;
    distant.scale.y = Math.max(.01,.75*many);
    bandung.pose(dt,{gesture:.62*Math.max(hold(t,[.6,3.6],.65), replay < 0 ? 0 : hold(replay,[.2,2.4],.65)), field:.66*hold(t,[7.4,9.6],.67)});
    builders.forEach(({actor,arms},i) => {
      const [x,z] = stations[i];
      const appear = -2;
      actor.visible = t >= appear;
      const rise = smooth(span(t,[appear,appear+1.16]));
      const motion = reducedMotion() ? 0 : time;
      const travel = reducedMotion() ? 0 : (.34 + .4*working)*Math.sin(motion*1.62+i*.81)*rise;
      actor.position.set(x + travel, -.52 + 1.02*rise + .23*Math.sin(motion*2.4+i)*rise,
        z + travel*.51*Math.cos(i));
      actor.rotation.y = Math.atan2(TEMPLE_SITES[0][0]-actor.position.x,TEMPLE_SITES[0][1]-actor.position.z);
      arms.forEach((arm,j) => { arm.rotation.z = (j ? 1 : -1) * (.64*working+.26*working*Math.sin(time*5+i+j)+ (i===0 ? .62*oops : 0)); });
    });
    reversed.visible = oops > .04;
    reversed.rotation.x = Math.PI * smooth(span(surprise,[.52,1.74]));
    reversed.position.y = 1.48 + .34*oops*Math.sin(surprise*4.1)**2;
    const flightTime = replay >= 0 ? replay - .3 : clock.settled ? -1 : t - MIDNIGHT_STEPS.fly[0];
    for (let i=0;i<flying.length;i++) {
      const path = span(flightTime,[i*.42,2.4+i*.42]);
      flying[i].visible = path > 0 && path < 1;
      if (!flying[i].visible) continue;
      const v = smooth(path), offset = i%3 === 0 ? -1.48 : .31;
      flying[i].position.set(-2.62+(7.27+offset)*v, .2+(2.22+i%4*.24)*Math.sin(Math.PI*path)+1.84*v, 2.34-(5.98+offset)*v);
      flying[i].rotation.set(path*2.2+i*.6,path*1.8,path*3.4);
    }
    stones.forEach((stone,i) => {
      const amount = height * smooth(span(restack,[.11+i*.09,.57+i*.11]));
      stone.position.set((i-2)*.33*(1-amount), .145 + i*.26*amount, i%2*.21*(1-amount));
      stone.rotation.y = .43 * amount * (i%2 ? -1 : 1);
    });
    if (clock.active && clock.passed(1.6)) sound('stoneLift');
    if (clock.active && clock.passed(9.6)) sound('lastStone');
  }
  function reset() {
    time = 0; clock.reset(); joke.reset(); stack.reset(); again.reset(); storyTap.reset(); bandung.reset(); update(0);
  }
  reset();
  mergeRigidParts(THREE,scene);
  return createStoryScene({...metadata.scenes.find(entry => entry.id === 'builders'), ...MIDNIGHT_POSE, renderScene:scene, intro:MIDNIGHT_INTRO}).complete({
    update, reset, music: MUSIC.builders,
    tapTargets: [{ ...bandung, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      {id:'night-builder',object:builders[0].actor,hit:createHitBox(THREE,builders[0].actor,{y:.78,radius:.56}),
        onTap(){ if (!joke.active) { joke.start(); sound('builderOops'); } }},
      {id:'stone-pile',object:pile,hit:createHitBox(THREE,pile,{y:.24,radius:.84}),
        onTap(){ if (!stack.active) { stack.start(); sound('stoneLift'); } }},
    ].map(toTapTarget),
  });
}
