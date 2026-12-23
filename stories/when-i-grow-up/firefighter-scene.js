import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { childrenView, createChild, createWorker } from './cast.js';
import { createFlames, createPuffs, createRainbow, createWaterJet } from './fire-effects.js';
import { STOWED, TRUCK, aimLadder, createFireTruck } from './fire-truck.js';
import { metadata } from './metadata.js';
import { createPet } from './pets.js';
import { addSky } from './sky.js';
import { createStreetLife } from './street-life.js';
import { FLOWER_TUBS, TOWN, createTown, townGround } from './town.js';

// Scene 1, "The Firefighter": late afternoon in a little town. The alarm bell rings; she
// slides down the pole, jumps into the truck and off it rolls. She puts out a small fire
// in a litter bin, rides the rescue basket up to the plane tree, and brings the little
// cat down in her arms. Story tap (the firefighter): the bin smoulders again, she sprays
// it and a rainbow stands in the water. The children wear toy helmets and copy her.
export const FIRE_LAYOUT = Object.freeze({
  eyes: Object.freeze({ eye: Object.freeze([3.1, 1.35, 2.6]), look: Object.freeze([-.4, 1.4, 1.9]) }), // what the children see
  hero: Object.freeze({ x: .3, z: 2.2, yaw: .1 }), aim: -Math.PI / 2, // facing the bin
  truck: Object.freeze([[3.2, -8.4], [3.2, -5.6], [3.2, -1.7], [.6, -1.6]]), // in the bay, out in the drive, the corner, on the street
  basket: Object.freeze([1.95, .06, 1.5]), rescue: Object.freeze([-2.35, 3.4, -4.15]),
  run: Object.freeze([[6.9, -6.25], [6.8, -4.6], [4.95, -3.85]]),
  cat: Object.freeze({ x: 1.5, z: 3.3, yaw: .5 }), dog: Object.freeze({ x: -1.35, z: 3.5, yaw: .5 }),
  girl: Object.freeze({ x: 3.0, z: 2.1, yaw: -.55 }), boy: Object.freeze({ x: 4.0, z: 3.0, yaw: -.75 }),
  baker: Object.freeze({ x: -7.9, z: -6.7, yaw: .7 }), grandma: Object.freeze({ x: -6.3, z: 2.9, yaw: 1.3 }),
});
const L = FIRE_LAYOUT;
export const FIRE_STEPS = Object.freeze({ bell: .1, grab: [.35, .95], slide: [1, 2.2], rollOut: [1, 2.5], run: [2.3, 3.3], board: [3.3, 3.75],
  drive: [3.9, 5.8], leave: [5.8, 6.25], toSpot: [6.2, 7.1], spray: [7.1, 9], out: [7.7, 8.9], toBasket: [9.05, 9.6], up: [9.6, 11.2],
  catch: [10.95, 11.45], down: [11.45, 13.05], back: [13.05, 13.6], free: [13.4, 13.85], settle: 14 });
const S = FIRE_STEPS;

/** The height the camera must clear: the town, and the truck where it parks. */
export const fireGround = (x, z) => Math.max(townGround(x, z), x > -2.4 && x < 3.8 && z > -3 && z < -.2 ? 2.9 : 0);
// After the opening the camera turns round the firefighter.
export const FIRE_POSE = Object.freeze({ position: [1.3, 2.9, 8.6], target: [.3, 1.4, 2.1], orbitGround: fireGround, lookUpLimit: 55 });
export const FIRE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [6.9, 7.2, -6.8], angle: -.25, distance: 6.6, height: .4 }, // ding, ding, ding
    { t: 1, look: [6.9, 4.4, -6.4], angle: -.18, distance: 6.2, height: .6 },
    { t: 2.3, look: [6.6, 1.7, -5.9], angle: -.12, distance: 6.2, height: .9 }, // down the pole
    { t: 3.6, look: [4.2, 1.6, -4.6], angle: .35, distance: 7, height: 1.2 }, // into the truck
    { t: 5.8, look: [-.2, 1.5, -1.2], angle: .3, distance: 7.6, height: 1.5 },
    { t: 7.2, look: [-1.1, 1.3, 2.1], angle: .5, distance: 6.2, height: 1 }, // the fire
    { t: 8.8, look: [-1.3, 1.3, 2.1], angle: .2, distance: 6, height: 1 },
    { t: 9.9, look: [.8, 1.9, .6], angle: .1, distance: 7.6, height: 1.2 },
    { t: 11.1, look: [-2.5, 4.4, -4.3], angle: .3, distance: 5.6, height: .3 }, // the cat
    { t: 12.3, look: [-.6, 2.7, -1.1], angle: .28, distance: 6.6, height: .9 }, // down together
    { t: 13, look: [1.2, 1.6, 1.7], angle: .2, distance: 6, height: .9 },
  ],
});
export const HOSE = Object.freeze({ smoulder: [.1, 2.6], spray: [.8, 4.1], rainbow: [2.3, 5], end: 5.8 });
export const HOSE_CINEMATIC = Object.freeze({ duration: 6, fromPose: true, absolute: true,
  keys: [{ t: 1, look: [-1.2, 1.4, 2.2], angle: .35, distance: 6.6, height: 1.2 }, { t: 4.2, look: [-1.4, 1.5, 2.1], angle: .05, distance: 6.6, height: 1.1 }] });

const lerp = (a, b, k) => a + (b - a) * k;
const lerpAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export function createFirefighterScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'firefighter'), ...FIRE_POSE, renderScene: scene, intro: FIRE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xffd2a0, fog: [34, 95], fogColor: 0xffe6c8, hemisphere: [0xffeedd, 0x9a9078, 2.1], sun: { color: 0xffdca8, intensity: 2.3, position: [-7, 9, 9] } });
  const sky = addSky(THREE, scene, { top: 0x3f9ae8, mid: 0xa8dcf8, horizon: 0xffe2bc, sun: { direction: [-.75, .28, -.6], color: 0xffeab0, size: 5 } });
  const sound = createStorySound(audio);
  const town = createTown(THREE, scene, kit, { sound }), truck = createFireTruck(THREE, scene, kit, { sound });
  const hero = createWorker(THREE, scene, kit, 'firefighter', { ...L.hero, sound });
  const driver = createWorker(THREE, truck.object, kit, 'driver', { x: TRUCK.driver[0], z: TRUCK.driver[2], sound });
  const girl = createChild(THREE, scene, kit, 'girl', { ...L.girl, hat: 'fire', copies: 'hose', sound });
  const boy = createChild(THREE, scene, kit, 'boy', { ...L.boy, hat: 'fire', copies: 'salute', sound });
  const baker = createWorker(THREE, scene, kit, 'baker', { ...L.baker, sound }), grandma = createWorker(THREE, scene, kit, 'grandma', { ...L.grandma, sound });
  const cat = createPet(THREE, scene, kit, 'cat', { ...L.cat, sound }), dog = createPet(THREE, scene, kit, 'dog', { ...L.dog, sound });
  const life = createStreetLife(THREE, scene, kit, { tree: TOWN.tree, flowers: FLOWER_TUBS, sound });
  const crowd = [girl, boy, baker, grandma], [binX, binZ] = TOWN.bin;
  const flames = createFlames(THREE, scene, { x: binX, y: .92, z: binZ });
  const smoke = createPuffs(THREE, scene, { count: 14, color: 0x8a8690, name: 'Smoke' }), steam = createPuffs(THREE, scene, { count: 18, color: 0xffffff, name: 'Steam' });
  const jet = createWaterJet(THREE, scene), splash = createSplash(THREE, scene, { count: 60 }), sparkles = createSparkles(THREE, scene, { count: 40 });
  const rainbow = createRainbow(THREE, scene, { x: binX + .5, z: binZ - .7, yaw: .1, radius: 2.1 });
  jet.to.set(binX, 1.05, binZ);
  // The hose: from the truck's reel along the pavement to her hands, there while she sprays.
  const hoseLine = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[1.75, 1.16, -.55], [1.85, .3, -.1], [1.6, .1, .8], [1.3, .09, 2.5], [.9, .1, 2.9], [.62, .55, 2.55], [.42, 1.1, 2.36]].map(p => new THREE.Vector3(...p))), 36, .055, 6), kit.matte(0xffd23a));
  hoseLine.name = 'Fire hose';
  scene.add(hoseLine);

  // The truck where it parks, for the ladder's aim and her seat.
  const parked = { x: L.truck[3][0], z: L.truck[3][1], yaw: -Math.PI / 2 };
  const placeTruck = (x, z, yaw) => { truck.object.position.set(x, 0, z); truck.object.rotation.y = yaw; };
  placeTruck(parked.x, parked.z, parked.yaw);
  const ladderAt = { ground: aimLadder(truck.toLocal(L.basket)), tree: aimLadder(truck.toLocal(L.rescue)) };
  const seat = new THREE.Vector3(), floor = new THREE.Vector3(), tip = new THREE.Vector3(), curl = { x: 0, y: 0, z: 0 };
  const along = (points, k) => { const at = Math.max(0, Math.min(1, k)) * (points.length - 1), i = Math.min(points.length - 2, Math.floor(at)), f = at - i;
    return [lerp(points[i][0], points[i + 1][0], f), lerp(points[i][1], points[i + 1][1], f), Math.atan2(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1])]; };
  const ladderPose = (a, b, k, rise = 0) => {
    truck.ladder.yaw = lerp(a.yaw, b.yaw, k); truck.ladder.length = lerp(a.length, b.length, k);
    truck.ladder.pitch = lerp(a.pitch, b.pitch, k) + rise * Math.sin(Math.PI * k);
  };

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy || reducedMotion(),
    onSettle() { resetTravel(hero.travel); hero.object.position.y = 0; for (const one of crowd) resetTravel(one.travel); rest = reducedMotion() ? 1 : 0; } });
  const hose = createActionClock(HOSE.end, { onEnd() { jet.flow = 0; flames.level = 0; rainbow.level = 0; hero.travel.hose = 0; hero.travel.weight = 0; } });
  const story = createStoryTap({ plan: HOSE_CINEMATIC, ready: () => clock.settled && !hose.active && !hero.busy, playing: () => hose.active,
    start() { hose.start(); sound('hello'); }, react() { if (!hose.active) hero.onTap(); else sound('hello'); } });
  let heading = 0, lastX = 0, lastZ = 0, puffing = 0, steaming = 0, rest = 1, lift = 0, lifting = -1, dogYaw = L.dog.yaw;

  /** The cat's place: on its branch, hopping into her arms, in her arms, hopping down to its spot. */
  function placeCat(t) {
    const [bx, by, bz] = TOWN.branch, yaw = hero.object.rotation.y;
    const arms = [hero.object.position.x + Math.sin(yaw) * .5, hero.object.position.y + 1.02, hero.object.position.z + Math.cos(yaw) * .5];
    const armsYaw = yaw + Math.PI / 2, inArms = smooth(span(t, S.catch)), away = smooth(span(t, S.free)), p = cat.object.position;
    if (t < S.free[0]) {
      p.set(lerp(bx, arms[0], inArms), lerp(by, arms[1], inArms) + .35 * Math.sin(Math.PI * inArms), lerp(bz, arms[2], inArms));
      cat.object.rotation.y = lerpAngle(.55, armsYaw, inArms);
    } else {
      p.set(lerp(arms[0], L.cat.x, away), lerp(arms[1], 0, away) + .4 * Math.sin(Math.PI * away), lerp(arms[2], L.cat.z, away));
      cat.object.rotation.y = lerpAngle(armsYaw, L.cat.yaw, away);
    }
    cat.cuddle = inArms * (1 - away); cat.leap = Math.sin(Math.PI * inArms) + Math.sin(Math.PI * away); cat.happy = inArms;
  }

  function opening(t, step) {
    const T = hero.travel;
    if (clock.passed(S.bell)) { town.bell.ring(); sound('alarm'); }
    // The truck: out of the bay, round the corner, along the street.
    const [bay, drive, corner, park] = L.truck, out = smooth(span(t, S.rollOut)), go = smooth(span(t, S.drive)), u = 1 - go;
    const x = go > 0 ? u * u * drive[0] + 2 * u * go * corner[0] + go * go * park[0] : bay[0];
    const z = go > 0 ? u * u * drive[1] + 2 * u * go * corner[1] + go * go * park[1] : lerp(bay[1], drive[1], out);
    const dx = 2 * u * (corner[0] - drive[0]) + 2 * go * (park[0] - corner[0]), dz = 2 * u * (corner[1] - drive[1]) + 2 * go * (park[1] - corner[1]);
    placeTruck(x, z, go > 0 ? Math.atan2(dx, dz) : 0);
    truck.speed = step > 0 ? Math.min(6, Math.hypot(x - lastX, z - lastZ) / step) : 0; lastX = x; lastZ = z;
    truck.alarm = hold(t, [S.rollOut[0], S.spray[1]], .5);
    truck.door = Math.max(hold(t, [S.run[1] - .4, S.board[1] - .1], .3), hold(t, [S.leave[0] - .3, S.leave[1] + .1], .3));
    if (clock.passed(S.rollOut[0])) sound('engine');
    if (clock.passed(S.drive[0])) { sound('siren'); sound('engine'); }
    if (clock.passed(S.slide[0])) sound('slide');
    if (clock.passed(S.board[0]) || clock.passed(S.leave[0])) sound('hop');
    // The ladder: over to her while she sprays, up to the cat, and down again.
    if (t < S.up[0]) ladderPose(STOWED, ladderAt.ground, smooth(span(t, [S.spray[0], S.toBasket[0]])), .3);
    else if (t < S.down[0]) ladderPose(ladderAt.ground, ladderAt.tree, smooth(span(t, S.up)), .12);
    else ladderPose(ladderAt.tree, ladderAt.ground, smooth(span(t, S.down)), .12);
    if (clock.passed(S.spray[0]) || clock.passed(S.up[0]) || clock.passed(S.down[0])) sound('ladder');

    // The firefighter.
    T.weight = 1; T.walk = T.slide = T.sit = T.hose = T.carry = 0;
    truck.toWorld(TRUCK.seat, seat); truck.basketFloor(floor);
    const doorway = truck.toWorld(TRUCK.door, tip), [px, pz] = TOWN.pole;
    let [hx, hy, hz] = [px, 0, pz], want = heading;
    if (t < S.run[0]) { // upstairs, then down the pole
      const reach = smooth(span(t, S.grab)), slide = smooth(span(t, S.slide));
      hy = lerp(TOWN.tower.floor, 0, slide); hz = lerp(pz - .95, pz - .3, reach) + .3 * smooth(span(t, [S.slide[1] - .2, S.run[0]])); want = 0;
      T.walk = hold(t, [S.grab[0], S.grab[1] - .2], .2); T.slide = smooth(span(t, [S.grab[1] - .25, S.slide[0] + .1])) * (1 - smooth(span(t, [S.slide[1] - .15, S.slide[1] + .15])));
    } else if (t < S.board[0]) { [hx, hz, want] = along(L.run, smooth(span(t, S.run))); T.walk = 1; }
    else if (t < S.toSpot[0]) { // up into her seat, along for the ride, and out again
      const inside = smooth(span(t, S.board)) * (1 - smooth(span(t, S.leave))), ride = truck.object.rotation.y;
      const from = t < S.board[1] ? L.run[2] : [doorway.x, doorway.z];
      hx = lerp(from[0], seat.x, inside); hz = lerp(from[1], seat.z, inside); hy = TRUCK.seat[1] * inside + .25 * Math.sin(Math.PI * inside); T.sit = inside;
      want = inside > .1 ? ride : t < S.board[1] ? -Math.PI / 2 : 0;
    } else if (t < S.toBasket[0]) {
      const k = smooth(span(t, S.toSpot)); hx = lerp(doorway.x, L.hero.x, k); hz = lerp(doorway.z, L.hero.z, k); T.walk = hold(t, [S.toSpot[0], S.toSpot[1] - .2], .15);
      want = t < S.toSpot[1] - .25 ? Math.atan2(L.hero.x - doorway.x, L.hero.z - doorway.z) : t < S.spray[1] + .1 ? L.aim : Math.PI / 2;
      T.hose = hold(t, [S.toSpot[1] - .2, S.spray[1]], .35);
    } else if (t < S.back[0]) {
      const k = smooth(span(t, S.toBasket)); hx = lerp(L.hero.x, floor.x, k); hz = lerp(L.hero.z, floor.z, k); hy = floor.y * smooth(span(t, [S.toBasket[1] - .3, S.toBasket[1]]));
      T.walk = hold(t, [S.toBasket[0], S.toBasket[1] - .2], .15); want = t < S.toBasket[1] ? Math.PI / 2 : t < S.down[0] + .3 ? Math.atan2(TOWN.branch[0] - hx, TOWN.branch[2] - hz) : .1;
    } else {
      const k = smooth(span(t, S.back)); hx = lerp(L.basket[0], L.hero.x, k); hz = lerp(L.basket[2], L.hero.z, k); hy = floor.y * (1 - smooth(span(t, [S.back[0], S.back[0] + .3])));
      T.walk = hold(t, [S.back[0], S.back[1] - .2], .15); want = t < S.back[1] - .1 ? -1.2 : L.hero.yaw;
    }
    T.carry = smooth(span(t, [S.catch[0] - .5, S.catch[1]])) * (1 - smooth(span(t, [S.free[0], S.settle - .05])));
    heading = t < S.run[0] ? 0 : turnToward(heading, want, step, t > S.catch[0] && t < S.back[0] ? 2.6 : 7);
    Object.assign(T, { x: hx, z: hz, yaw: heading }); hero.object.position.y = hy;
    hero.object.position.x = hx; hero.object.position.z = hz; hero.object.rotation.y = heading;

    // Fire and water.
    flames.level = smooth(span(t, [0, .5])) * (1 - smooth(span(t, S.out))); jet.flow = hold(t, [S.spray[0], S.spray[1] - .3], .2);
    if (clock.passed(S.spray[0])) sound('spray');
    if (clock.passed(S.out[0])) sound('sizzle');
    if (clock.passed(S.out[1])) { cheerAt(binX, 1.5, binZ); sound('cheer'); }
    if (clock.passed(1.5) || clock.passed(10.4)) sound('meow');
    if (clock.passed(S.catch[1])) { cheerAt(TOWN.branch[0] + .4, 5, TOWN.branch[2] + .5, 0xff9ab8); sound('purr'); }
    if (clock.passed(S.back[0])) sound('cheer');
    placeCat(t);
    const glad = Math.max(hold(t, [S.out[1], S.out[1] + .9], .7), hold(t, [S.down[0] + .4, S.settle - .8], .7));
    girl.travel.cheer = boy.travel.cheer = glad; baker.travel.clap = grandma.travel.clap = glad;
    dog.happy = glad; watchFire(step);
  }
  /** While the bin burns the dog turns to it and barks; afterwards he turns back. */
  function watchFire(step) {
    const burning = flames.level > .12, [dogX, dogZ] = [L.dog.x, L.dog.z];
    dogYaw = turnToward(dogYaw, burning ? Math.atan2(binX - dogX, binZ - dogZ) : L.dog.yaw, step, 3);
    dog.object.rotation.y = dogYaw;
    dog.bark += Math.max(-step * 4, Math.min(step * 4, (burning ? 1 : 0) - dog.bark));
  }
  function cheerAt(x, y, z, tint = 0xffe07a) { curl.x = x; curl.y = y; curl.z = z; sparkles.emit(curl, { amount: 10, spread: .9, tint }); }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else {
      life.go = true;
      truck.speed = truck.alarm = truck.door = 0; placeTruck(parked.x, parked.z, parked.yaw);
      // The ladder folds away; a tap lifts the basket high and brings it back.
      rest = Math.min(1, rest + step / 2.6);
      if (lifting >= 0) { lifting += step; if (lifting > 2.6) lifting = -1; }
      lift = lifting >= 0 ? hold(lifting, [0, 1.6], .95) : 0;
      ladderPose(ladderAt.ground, STOWED, smooth(rest), .3);
      truck.ladder.pitch += .62 * lift; truck.ladder.length += 1.5 * lift;
      cat.object.position.set(L.cat.x, 0, L.cat.z); cat.object.rotation.y = L.cat.yaw;
      cat.cuddle = cat.leap = 0; cat.happy = 0; dog.happy = 0; watchFire(step);
      const n = hose.update(step);
      if (n >= 0 && hose.active) {
        const turnIn = smooth(span(n, [.1, .8])) * (1 - smooth(span(n, [4.6, 5.5])));
        Object.assign(hero.travel, { weight: 1, x: L.hero.x, z: L.hero.z, yaw: lerpAngle(L.hero.yaw, L.aim, turnIn), hose: hold(n, [HOSE.spray[0] - .5, HOSE.spray[1]], .6) });
        flames.level = .75 * smooth(span(n, [HOSE.smoulder[0], .7])) * (1 - smooth(span(n, [1.6, HOSE.smoulder[1]])));
        jet.flow = hold(n, HOSE.spray, .2); rainbow.level = hold(n, HOSE.rainbow, .7);
        if (hose.passed(HOSE.spray[0])) sound('spray');
        if (hose.passed(1.6)) sound('sizzle');
        if (hose.passed(HOSE.rainbow[0])) { sound('rainbow'); cheerAt(binX + .5, 2.4, binZ - .4); }
        const glad = hold(n, [2.8, 4.4], .7); girl.travel.cheer = boy.travel.cheer = glad; grandma.travel.clap = baker.travel.clap = glad;
      }
    }
    for (const thing of [truck, hero, driver, ...crowd, cat, dog, sky, life, ...Object.values(town)]) thing.update(step);
    // Water leaves the nozzle, splashes and turns to steam in the bin.
    hero.gear.tip.getWorldPosition(jet.from);
    jet.update(step); flames.update(step); rainbow.update();
    hoseLine.visible = hero.pose('hose') > .25 && (hose.active || !clock.settled);
    puffing += step * (flames.level > .1 ? 4.5 : 0); if (puffing > 1) { puffing = 0; smoke.emit(binX, 1.9, binZ, { size: .34, spread: .4 }); }
    steaming += step * (jet.open > .8 ? 7 : 0); if (steaming > 1) { steaming = 0; steam.emit(binX, 1.2, binZ, { size: .3, spread: .7 }); curl.x = binX; curl.y = 1; curl.z = binZ; splash.emit(curl, { amount: 5, speed: 1.6, spread: .7, size: .06 }); }
    smoke.update(step); steam.update(step); splash.update(step); sparkles.update(step);
  }

  function reset() {
    for (const thing of [clock, hose, story, truck, hero, driver, ...crowd, cat, dog, sky, life, ...Object.values(town), jet, flames, rainbow]) thing.reset();
    driver.travel.sit = 1; driver.object.position.y = TRUCK.driver[1] - .1; driver.update(0);
    for (const effect of [smoke, steam, splash, sparkles]) effect.clear();
    heading = puffing = steaming = lift = 0; lifting = -1; rest = 1; dogYaw = Math.atan2(binX - L.dog.x, binZ - L.dog.z); [lastX, lastZ] = L.truck[0];
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);

  const spill = () => { const [x, z] = TOWN.hydrant; curl.x = x; curl.y = .75; curl.z = z + .3; splash.emit(curl, { amount: 22, speed: 3, spread: .8, size: .08 }); };
  return { humanView: childrenView([girl, boy], L.eyes), ...template.complete({ update, reset, music: MUSIC.firefighter, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap },
    targetOf(driver), targetOf(girl), targetOf(boy), targetOf(baker), targetOf(grandma), targetOf(cat), targetOf(dog), targetOf(truck),
    { id: 'ladder', object: truck.boom, hit: truck.ladderHit, onTap() { sound('ladder'); if (clock.settled && lifting < 0) lifting = 0; } },
    targetOf(town.bell), targetOf(town.tree), { ...targetOf(town.bin), onTap() { town.bin.onTap(); steam.emit(binX, 1.2, binZ, { size: .34 }); } },
    { ...targetOf(town.hydrant), onTap() { town.hydrant.onTap(); spill(); } },
    ...life.targets,
  ].map(toTapTarget) }) };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
