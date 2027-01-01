import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBird } from './birds.js';
import { heroPose } from './camera-track.js';
import { cottageGround, createCottageRoom, ROOM } from './cottage.js';
import { createCuckoo, createDream, createFire, createKnitting, createNest, createRain, createRockingChair, createWool } from './cottage-things.js';
import { COTTAGE_FILM as F, COTTAGE_STEPS as S, createCottageFilm } from './cottage-watch.js';
import { createCat } from './farm-animals.js';
import { restless } from './idle.js';
import { metadata } from './metadata.js';
import { createPerson } from './people.js';
import { createChicken } from './poultry.js';

// Scene 5: inside the old woman's cottage on a rainy autumn night. Watch: he peeps in, shakes
// off the rain, is beckoned to the fire, tries to lay an egg and to purr, dreams of the pond
// at the window and sets off. Play starts by the open door, with the evening going on round him.
const C = ROOM.chair, N = ROOM.basket;
export const COTTAGE_LAYOUT = Object.freeze({
  come: [[-9, 0, 1.75], [-7.4, 0, 1.5], [-6.15, 0, 1.5]],
  enter: [[-6.15, 0, 1.5], [-4.8, 0, 1.4], [-3.1, 0, 1.1]],
  woman: [[-3.1, 0, 1.1], [-1.9, 0, .2], [-1.2, 0, -.85]],
  hen: [1.9, 0, 1.5],
  cat: [-.4, -2.2],
  listen: [.9, 0, -1.3],
  sill: [[3.1, 0, -2.3], [3.55, 0, -3.35]],
  window: [3.65, ROOM.chest.h + .03, -4.3],
  leave: [[1.2, 0, -.3], [-.6, 0, .45], [-2.5, 0, .6]],
  out: [[-2.5, 0, .6], [-3.1, 0, 1.2], [-3.7, 0, 1.45]],
  door: [-3.7, 0, 1.45],
});
const L = COTTAGE_LAYOUT;
const path = points => createPathMover(points);
const come = path(L.come), enter = path(L.enter), toWoman = path(L.woman), toSill = path(L.sill), leave = path(L.leave), out = path(L.out);
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const turnPart = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;

// The camera orbits freely through 360° around the main character.
export const COTTAGE_POSE = heroPose([L.door[0], .75, L.door[2]], [0, 1.8, 2], { distance: 3.6, height: 1.2, orbitGround: cottageGround });
const AT_DOOR = turnPart(yawTo(L.door, [-8, 0, 1.45]), yawTo(L.door, COTTAGE_POSE.position), .75);
// The grey duckling's story tap: he dreams of the water by the entrance again.
export const DREAM_REPLAY = Object.freeze({
  duration: 4.8, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [L.door[0], 1, L.door[2]], angle: 1.2, distance: 2.4, height: .4 },
    { t: 3.6, look: [L.door[0], 1, L.door[2]], angle: 1.3, distance: 2.4, height: .45 },
  ],
});
// Close-ups of what is small or across the room (core/close-ups.js).
const near = plan => closeUpPlan({ from: COTTAGE_POSE, arrive: 1.3, ...plan });
export const COTTAGE_CLOSE_UPS = Object.freeze({
  fire: near({ look: [-.4, .75, -4], angle: .15, distance: 2.6, height: .9 }),
  'cuckoo-clock': near({ look: [ROOM.clock.x, ROOM.clock.y - .05, ROOM.clock.z], angle: .25, distance: 2.1, height: .1, stay: 3 }),
  'ball-of-wool': near({ look: [-1.25, .35, -3.1], angle: 1.25, distance: 1.9, height: 1.25 }),
  hen: near({ look: [N.x - .1, .85, N.z], angle: -2.1, distance: 2.1, height: .8 }),
});
export const cottageSceneGround = cottageGround;

export function createCottageScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'cottage'),
    renderScene: scene, ...COTTAGE_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round } = kit;
  // A warm room at night: soft light all round, the glow of the fire, and its long shadows.
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0x1c2740, hemisphere: [0xf0d4b0, 0x4a3a3a, 1.35],
    sun: { color: 0xffbe86, intensity: 1, position: [1.2, 5.2, -6] },
  });
  const sound = createStorySound(audio);
  createCottageRoom(THREE, scene, kit);
  const fireLight = new THREE.PointLight(0xffa050, 3, 15, 1.2);
  fireLight.name = 'Fire light';
  fireLight.position.set(ROOM.fire.x, 1.1, ROOM.fire.z + 1.4);
  const lampLight = new THREE.PointLight(0xffd090, 1, 6, 1.6);
  lampLight.position.set(ROOM.table.x + .6, 1.9, ROOM.table.z - .35);
  scene.add(fireLight, lampLight);
  const fire = createFire(THREE, scene, { x: ROOM.fire.x, y: .42, z: ROOM.fire.z + .62 });
  const rain = createRain(THREE, scene), dream = createDream(THREE, scene, kit), cuckoo = createCuckoo(THREE, scene, kit, ROOM.clock);

  // The old woman knits in her rocking chair, a basket of wool beside her.
  const { chair, rocker } = createRockingChair(THREE, scene, C);
  const woman = createPerson(THREE, scene, kit, 'oldWoman', 0, 0, 0, sound, { parent: rocker });
  woman.object.position.set(0, .05, -.05);
  const knitting = createKnitting(THREE, kit, woman.object), wool = createWool(THREE, scene, kit, -1.25, -3.1);

  // The hen in her nest (with the egg she lays), the cat on the rug, and the wet duckling.
  const basket = createNest(THREE, scene, kit, N);
  const hen = createChicken(THREE, scene, kit, 0, 0, yawTo([N.x, 0, N.z], L.hen), sound, { hen: true, parent: basket });
  hen.object.position.set(.08, .28, .05);
  const egg = mesh(round, matte(0xf8ecd8), -.42, .6, .3, .13, .17, .13, basket);
  egg.name = 'New egg';
  const cat = createCat(THREE, scene, kit, L.cat[0], L.cat[1], yawTo([L.cat[0], 0, L.cat[1]], L.listen), sound);
  const grey = createBird(THREE, scene, kit, 'ugly', L.come[0][0], L.come[0][2], Math.PI / 2, sound, { tapSound: 'cheep' });
  // Water that drips from him, and flies off in a ring when he shakes himself.
  const wet = new THREE.InstancedMesh(round, matte(0xb4d8ee), 18), at3 = new THREE.Matrix4();
  wet.name = 'Water drips';
  wet.frustumCulled = false;
  scene.add(wet);

  let time = 0, shadows = null;
  const film = createCottageFilm({ setTime: value => { time = value; }, resetPose, sound, cuckoo: () => call.start() });
  const closeUps = createCloseUps();
  const dreamAgain = createActionClock(DREAM_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: DREAM_REPLAY,
    ready: () => !film.playing && !dreamAgain.active && !closeUps.active,
    playing: () => dreamAgain.active,
    start() { dreamAgain.start(); closeUps.block(DREAM_REPLAY.duration); sound('longing'); },
    react() { grey.onTap(); },
  });
  const rock = createActionClock(2.6), roll = createActionClock(2.4), crackle = createActionClock(2.2), call = createActionClock(2.8);
  let heading = Math.PI / 2, idle = 0, rocking = 0, shot = 0;

  /** Where he is and which way he faces at film time t. */
  function place(t) {
    const along = (mover, window) => { const p = mover.progress(smooth(span(t, window))); return [p.position[0], 0, p.position[2], p.yaw]; };
    if (t < S.enter[0]) return t < S.come[1] ? along(come, S.come) : [...L.come.at(-1), Math.PI / 2];
    if (t < S.enter[1]) return along(enter, S.enter);
    if (t < S.toWoman[0]) return [...L.enter.at(-1), t < S.shake[1] ? 1.15 : yawTo(L.enter.at(-1), [C.x, 0, C.z])];
    if (t < S.toWoman[1]) return along(toWoman, S.toWoman);
    if (t < F.hen) return [...L.woman.at(-1), yawTo(L.woman.at(-1), [C.x, 0, C.z])];
    if (t < F.cat) return [...L.hen, turnPart(yawTo(L.hen, [N.x, 0, N.z]), -2.65, t < F.tryEgg ? .22 : .9)];
    if (t < F.window) return [...L.listen, turnPart(yawTo(L.listen, [L.cat[0], 0, L.cat[1]]), .5, t < F.tryPurr ? .2 : .8)];
    if (t < S.toSill[1]) return along(toSill, S.toSill);
    if (t < F.leave) {
      const k = smooth(span(t, S.hop)), from = L.sill.at(-1);
      return [from[0] + (L.window[0] - from[0]) * k, L.window[1] * k + .3 * Math.sin(Math.PI * k), from[2] + (L.window[2] - from[2]) * k, t < S.hop[1] ? Math.PI : -1.75];
    }
    if (t < S.leave[1]) return along(leave, S.leave);
    if (t < S.out[0]) return [...L.leave.at(-1), yawTo(L.leave.at(-1), [C.x, 0, C.z])];
    return t < S.out[1] ? along(out, S.out) : [...L.door, AT_DOOR];
  }

  function update(dt) {
    idle += dt;
    closeUps.update(dt);
    const settled = !film.playing, t = settled ? S.settle : time, again = dreamAgain.update(dt);
    const act = (window, edge = .5) => (settled ? 0 : hold(t, window, edge)), easy = (seed, options) => (settled ? restless(idle, seed, options) : {});
    const [x, y, z, facing] = settled ? [...L.door, AT_DOOR] : place(t);
    const now = F.cuts.filter(cut => t >= cut).length, fresh = now !== shot;
    shot = now;
    grey.object.position.set(x, y, z);
    heading = settled || fresh ? facing : turnToward(heading, facing, dt, 3.2);
    grey.object.rotation.y = heading;
    const replay = again < 0 ? 0 : hold(again, [.8, 4], .6);
    const dreaming = Math.max(settled ? 0 : between(t, S.dream[0], S.dream[1], 1.2), replay);
    const peep = act(S.peep, .6), trying = act(S.brood, .6), under = act(S.under, .5), no = act(S.no, .3), purring = act(S.purrTry, .4), quack = act(S.quack, .16), shy = act(S.shy, .5);
    const hum = trying * (.5 + .5 * Math.sin(t * 9)), mine = easy(0, { peck: 0, strength: .8 });
    grey.pose(dt, {
      walk: settled ? 0 : [S.come, S.enter, S.toWoman, S.toSill, S.leave, S.out].reduce((sum, [a, b]) => sum + between(t, a, b, .4), 0),
      huddle: settled ? 0 : .8 * between(t, -1, S.enter[1], .8) + .6 * purring, shake: settled ? mine.shake : act(S.shake, .3), flap: .7 * act([S.shake[0] + .5, S.shake[1] - .3], .3),
      hop: .5 * act([S.under[1] - .5, S.under[1] - .2], .2), sit: trying, lean: .35 * peep + .35 * under, bow: .2 * peep + .95 * under + .35 * shy,
      look: settled ? mine.look : .7 * peep * Math.sin((t - S.peep[0]) * 2.1) + .55 * no * Math.sin((t - S.no[0]) * 8) + .45 * act(S.around, .6) * Math.sin((t - S.around[0]) * 1.6) - .55 * smooth(span(t, [S.hop[1], S.hop[1] + 1])) * (t < F.leave ? 1 : 0),
      lookUp: .45 * replay + .25 * (settled ? 0 : between(t, S.dream[0], S.dream[1], 1)) + .45 * act([S.beckon[0] + 1, S.beckon[1]], .6),
      tilt: settled ? mine.tilt + .2 * replay : .35 * act(S.henAsk, .5) + .35 * act(S.arch, .5) + .15 * dreaming, proud: .35 * hum + .5 * purring, spread: .2 * trying,
      quack, wave: act(S.goodbye, .5),
      expression: dreaming > .3 || settled || t > S.leave[0] ? 'happy' : quack > .2 || (t > S.henAsk[0] && t < S.brood[0]) || (t > S.arch[0] && t < S.purrTry[0]) ? 'surprised' : t > S.around[0] && t < S.under[0] ? 'happy' : 'sad',
      closed: purring > .5 || hum > .4 && t < S.brood[1],
    });
    const shower = settled ? 0 : span(t, [S.shake[0] + .2, S.shake[1]]), dripping = !settled && t < S.shake[0] + .3;
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4, k = dripping ? (t * 1.3 + i / 18) % 1 : (shower * 2.4 + i / 18) % 1, s = dripping ? (i % 3 ? 0 : .032) : shower > 0 && shower < 1 ? .045 * Math.sin(Math.PI * k) : 0;
      const far = dripping ? .3 : .3 + 1.1 * k;
      at3.makeScale(s, s * 1.4, s).setPosition(x + Math.sin(a) * far, dripping ? .85 * (1 - k) : .6 + 1.7 * k * (.95 - k) * (1 + (i % 3) * .3), z + Math.cos(a) * far);
      wet.setMatrixAt(i, at3);
    }
    wet.instanceMatrix.needsUpdate = true;

    // The old woman rocks and knits, looks up, beckons him in, and waves goodbye.
    const r = rock.update(dt), rK = r < 0 ? 0 : hold(r, [0, 2.2], .5);
    rocking += dt * (1.5 + 1.2 * rK);
    rocker.rotation.x = (.035 + .06 * rK) * Math.sin(rocking);
    const beckon = act(S.beckon, .7), bye = act([S.goodbye[0] - 1.2, S.goodbye[1]], .7), busy = Math.max(beckon, bye, woman.busy ? .4 : 0);
    woman.pose(dt, {
      sit: 1, knit: 1 - Math.max(beckon, bye), beckon, wave: bye, look: .35 * beckon - .3 * bye, bow: .2 * beckon,
      expression: 'smile', talking: beckon > .5 && t < S.beckon[1] - .5,
    });
    knitting.group.position.set(0, .89 - .1 * Math.max(beckon, bye), .55);
    knitting.click(Math.sin(idle * 5) * (1 - busy));
    const b = roll.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.8], .5);
    wool.ball.position.set(.02 + .5 * bK, .41 - .24 * bK + .12 * Math.sin(Math.PI * bK), .12 + .34 * bK);
    wool.ball.rotation.z = b < 0 ? 0 : -Math.PI * 2 * smooth(b / 2.4); // one full roll: no jump when it ends

    // The hen asks, swells with pride and shows her egg; the cat arches her back and purrs.
    const asking = act(S.henAsk, .4), proud = act([S.egg - .9, S.egg + 2.6], .5), own = easy(3, { peck: .5 });
    hen.pose(dt, { proud: Math.max(.5 * asking, proud), laugh: .55 * asking + .35 * proud, flap: .6 * act([S.egg - .3, S.egg + .5], .3), look: own.look ?? .3 * asking * Math.sin(t * 2), tilt: own.tilt ?? .4 * act([F.tryEgg, S.no[1]], .6), peck: own.peck ?? 0 });
    egg.visible = settled || t >= S.egg;
    const born = settled ? 1 : smooth(span(t, [S.egg, S.egg + .5]));
    egg.scale.set(.13 * born + .001, .17 * born + .001, .13 * born + .001);
    const arching = Math.max(act(S.arch, .7), .8 * act([S.quack[0] + .15, S.quack[0] + 1], .3));
    cat.pose(dt, { arch: arching, purr: settled ? .3 + .2 * Math.sin(idle * .5) : act(S.purr, .6), talk: act([S.arch[0], S.arch[0] + 2.4], .4), look: settled ? .5 * mine.look : .25 * act([S.quack[0], S.quack[1] + 1], .4) });

    // The fire crackles up on a tap, the rain thins out at the end, the cuckoo calls.
    const c = crackle.update(dt), cK = c < 0 ? 0 : hold(c, [0, 1.8], .4);
    fire.update(idle, cK);
    fireLight.intensity = 3 + .22 * Math.sin(idle * 11) + .14 * Math.sin(idle * 17.3) + 1.2 * cK;
    rain.update(idle, settled ? .25 : 1 - .75 * smooth(span(t, [F.window + 4, F.leave + 2])));
    dream.show(dreaming, idle);
    const k = call.update(dt);
    cuckoo.update(idle, k < 0 ? 0 : hold(k, [.05, 2.05], .6), k < 0 ? 0 : Math.max(0, Math.sin((k - .4) * 5.2)) * hold(k, [.4, 2], .2));
    shadows?.update(dt);
  }

  function resetPose() {
    time = idle = rocking = shot = 0;
    heading = Math.PI / 2;
    for (const action of [dreamAgain, storyTap, rock, roll, crackle, call, closeUps]) action.reset();
    shadows?.reset();
    for (const actor of [grey, woman, hen, cat]) actor.reset();
    update(0);
  }
  function reset() {
    film.reset();
    resetPose();
  }
  reset();
  mergeRigidParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, lights.sun, { center: [-.2, -.2], half: 6, intensity: .5, keep: node => !/drips|Rain|Sparks|Curtains/.test(node.name) });
  // (a tap while the reaction still plays only sounds again)
  const prop = (id, object, radius, y, action, cue) => {
    const react = () => { if (!action.active) action.start(); sound(cue); };
    return { id, object, hit: createHitBox(THREE, object, { radius, y }), ...closeUps.target(COTTAGE_CLOSE_UPS[id], react) };
  };
  return Object.assign(template.complete({
    update, reset, music: MUSIC.cottage,
    tapTargets: [
      { ...grey, id: 'grey-duckling', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...woman, id: 'old-woman', object: chair, onTap() { woman.onTap(); rock.start(); } },
      { ...hen, id: 'hen', ...closeUps.target(COTTAGE_CLOSE_UPS.hen, () => hen.onTap()) },
      { ...cat, id: 'cat' },
      prop('fire', fire.object, .8, .35, crackle, 'crackle'),
      prop('ball-of-wool', wool.object, .55, .35, roll, 'boing'),
      prop('cuckoo-clock', cuckoo.object, .6, 0, call, 'cuckoo'),
    ].map(toTapTarget),
  }), { watch: film });
}
