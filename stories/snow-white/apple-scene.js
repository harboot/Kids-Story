import { createPart, playCues, withCloseUps } from '../../core/blocking.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createButterflies, createFawn, createRabbit, createSongbird } from './animals.js';
import { createStorySound } from './audio.js';
import { createSnowWhite } from './characters.js';
import { cottageGardenGround, createCottageGarden } from './cottage-garden.js';
import { createDisguisedQueen, createMagicApple } from './disguised-queen.js';
import { createDwarf, DWARFS } from './dwarfs.js';
import { APPLE_FILM as F, APPLE_STEPS as S, createEnchantedAppleFilm } from './enchanted-apple-watch.js';
import { metadata } from './metadata.js';
import { GARDEN_MUSIC } from './music.js';
import { createWonders } from './wonders.js';

// Scene 8, "The Enchanted Apple". The child finds Snow White asleep on the quilt, her animals
// beside her. A tap on the apple shows the spell again; a tap on her, and the animals comfort her.
// She never wakes here: that belongs to scene 10.
export { cottageGardenGround };
export const APPLE_POSE = { position: [.2, 3.3, 7.3], target: [-.65, .95, .25] };
const HERO = Object.freeze({ x: -1.3, z: .22, yaw: .12 }), MEET = Object.freeze({ x: .68, z: .84, yaw: -1.78 }), AWAY = Object.freeze({ x: 1.75, z: -3.9, yaw: -.55 }), GRASS = [-.72, .23, .95];
const FAWN = Object.freeze({ x: -1.85, z: -1.4, yaw: -.25 }), RABBIT = Object.freeze({ x: -.38, z: .12, yaw: -1.3 });
const view = (duration, ...keys) => Object.freeze({ duration, absolute: true, fromPose: true, keys });
export const APPLE_WONDERS = Object.freeze({
  spell: view(7.6, { t: 1.3, look: [-.72, .7, .95], angle: .25, distance: 3.3, height: 1 }, { t: 3.5, look: [-.8, .85, .8], angle: .05, distance: 3.3, height: .95 }, { t: 5.8, look: [-2.2, .75, .3], angle: .05, distance: 4.2, height: 1.5 }),
  comfort: view(7.4, { t: 1.4, look: [-2.3, .75, .1], angle: .2, distance: 4, height: 1.6 }, { t: 5.8, look: [-2.3, .75, .1], angle: -.1, distance: 3.8, height: 1.5 }),
});
const near = (look, angle, distance, height) => closeUpPlan({ look, angle, distance, height, from: APPLE_POSE });
export const APPLE_CLOSE_UPS = Object.freeze({ 'disguised-queen': near([1.75, 1.3, -3.9], -.1, 4, .7), 'garden-rabbit': near([RABBIT.x, .55, RABBIT.z], .1, 3.3, .9), 'garden-songbird': near([2.8, 1.25, -.75], -.15, 3.3, .7), fawn: near([FAWN.x, .95, FAWN.z], .3, 4, 1.2), 'garden-watering-can': near([-4.12, .5, 1.35], .1, 3.2, .9), 'garden-beehive': near([4.6, .95, .55], -.3, 3.4, .7) });

export function createAppleScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true }), cast = createSceneKit(THREE, scene);
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xb8d9df, fog: [27, 95], fogColor: 0xc6dcce, hemisphere: [0xfff0dc, 0x86986e, 1.95], sun: { color: 0xffe2b8, intensity: 2.1, position: [-6, 11, 7] } });
  const sound = createStorySound(audio), garden = createCottageGarden(THREE, scene, kit, sound);
  const hero = createSnowWhite(THREE, scene, cast, { ...HERO, sound }), traveller = createDisguisedQueen(THREE, scene, cast, { ...AWAY, basket: true, basketApple: false, sound }), oak = createDwarf(THREE, scene, cast, DWARFS.find(one => one.id === 'oak'), { x: .6, z: -1.2, yaw: -1.9, sound });
  const rabbit = createRabbit(THREE, scene, cast, { id: 'garden-rabbit', ...RABBIT, sound }), fawn = createFawn(THREE, scene, cast, { ...FAWN, sound }), bird = createSongbird(THREE, scene, cast, { id: 'garden-songbird', x: 2.8, z: -.75, yaw: -.54, color: 0x6f9fc4, sound });
  const butterflies = createButterflies(THREE, scene, [[-4.4, 1.1, -2], [4.4, 1.2, -2.2], [3.6, 1, 1.2], [-5, 1.3, -4.6]]);
  const object = addGroup(THREE, scene, 'Enchanted apple journey'), fruit = createMagicApple(THREE, cast, object, { scale: .79 }), hit = createHitBox(THREE, object, { radius: .42, y: .02 });
  const bitten = cast.mesh(cast.round, cast.matte(0xfbeecb), -.13, .035, .085, .085, .105, .04, fruit); bitten.name = 'Apple bite mark';
  const stars = (name, color, size, count) => { const mesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(size, 0), new THREE.MeshBasicMaterial({ color }), count); mesh.name = name; mesh.frustumCulled = false; scene.add(mesh); return mesh; };
  const sparks = stars('Enchanted apple stars', 0xd9b4f0, .038, 24), dream = stars('Sleeping spell stars', 0xffe0a1, .04, 22), things = [hero, traveller, oak, rabbit, fawn, bird, butterflies, garden.watering, garden.beehive, garden.laundry];
  const template = createStoryScene({ ...metadata.scenes.find(one => one.id === 'enchanted-apple'), renderScene: scene, ...APPLE_POSE, lookUpLimit: 55, orbitGround: cottageGardenGround });
  mergeColoredParts(THREE, scene);
  const shadows = createSunShadows({ THREE, scene }, sun, { center: [-.4, -.4], half: 8.5, height: .05, intensity: .5, keep: node => { if (/stars|stems|leaves|hearts|grass|Clouds|hills|butterflies|bees|Carrot|Smoke|droplets/i.test(node.name)) return false; for (let n = node; n; n = n.parent) if (/^Seven Dwarfs cottage/.test(n.name)) return false; return true; } });
  const closeUps = createCloseUps(), at = new THREE.Vector3(), hers = new THREE.Vector3(), own = new THREE.Vector3(), grass = new THREE.Vector3(...GRASS), dummy = new THREE.Object3D(), pose = {}; let time = 0, clock = 0;
  // The fruit lies in the grass with one bite gone; `out`, `given` and `down` take it there.
  const rest = () => { Object.assign(pose, { sleep: 1, out: 1, given: 1, down: 1, lift: 0, bitten: true, magic: 0, spell: 0, visitor: true, oak: false }); clearHero(); Object.assign(hero.travel, { weight: 1, ...HERO, sleep: 1 }); still(traveller); Object.assign(traveller.travel, { weight: 1, ...AWAY }); fawn.nuzzle = 0; };
  const still = figure => { for (const key of Object.keys(figure.travel)) figure.travel[key] = 0; }, clearHero = () => still(hero);

  const ready = () => !film.playing && !closeUps.active && !reducedMotion();
  const spell = createWonders([{ duration: 7.4, plan: APPLE_WONDERS.spell, start() { sound('mirror'); }, end: rest, act(t, passed) {
    Object.assign(pose, { lift: hold(t, [.5, 5], 1), magic: hold(t, [.4, 5.2], .9), spell: hold(t, [3, 6.6], .9) });
    if (passed(2.2)) sound('gem'); if (passed(3.8)) sound('reveal'); if (passed(4.4)) fawn.onTap();
  } }], { ready: () => ready() && !comfort.active, react: () => sound('gem'), block: closeUps.block });
  const comfort = createWonders([{ duration: 7.2, plan: APPLE_WONDERS.comfort, start() { sound('relief'); }, end: rest, act(t, passed) {
    fawn.nuzzle = hold(t, [1, 5.8], .9); pose.spell = hold(t, [1.6, 6], .9);
    if (passed(1.8)) sound('fawn'); if (passed(3)) rabbit.onTap(); if (passed(4.4)) sound('fawn');
  } }], { ready: () => ready() && !spell.active, react: () => sound('relief'), block: closeUps.block });

  const she = createPart([{ at: 0, x: -.55, z: -1.5, yaw: 1.2 }, { at: F.play - .05, ...HERO, yaw: .75 }, { at: S.see[0], yaw: 1.05 }, { at: F.offer, yaw: 1.2 }, { at: F.doubt, yaw: .7 }, { at: F.gift - .5, yaw: 1.2 }, { at: F.bite, yaw: .85 }, { at: F.sleep - .4, yaw: HERO.yaw }]);
  const visitor = createPart([{ at: 0, x: 2.5, z: 6.6, yaw: -2.6 }, { at: S.come[0], to: S.come[1], x: MEET.x, z: MEET.z, yaw: MEET.yaw, via: [[1, 3.1]] }, { at: S.leave[0], to: S.leave[1], x: AWAY.x, z: AWAY.z, yaw: AWAY.yaw, via: [[1.75, -.9]] }]);
  const friend = createPart([{ at: 0, x: .6, z: -1.2, yaw: -1.85 }, { at: S.go[0], to: S.go[1], x: 1, z: 3.6, yaw: .1, via: [[.95, .6]] }]);
  const CUES = [[S.warn[0], () => sound('miner-call')], [S.warn[0] + 1.7, () => sound('miner-call')], [S.goodbye[0], () => sound('hello')], [S.go[0] + .6, () => sound('steps')], [F.play + .8, () => rabbit.onTap()], [F.play + 3, () => bird.onTap()], [S.come[0] + .4, () => sound('steps')], [S.come[0] + 2.6, () => sound('steps')], [S.greet[0], () => sound('hello')],
    [S.talk[0], () => sound('queen')], [S.take[1] - .2, () => sound('gem')], [S.think[0] + .4, () => sound('forest')], [S.coax[0], () => sound('queen')], [S.give[1] - .2, () => sound('relief')], [S.bite, () => sound('dishes')], [S.bite + .6, () => sound('mirror')], [S.drop[1] - .1, () => sound('door')], [S.lie[0], () => sound('reveal')], [S.lie[1], () => sound('relief')], [S.leave[0] + .2, () => sound('steps')], [S.leave[0] + 2.6, () => sound('steps')], [F.friends + 1.2, () => sound('fawn')], [S.bird[1], () => sound('bird')], [F.friends + 5, () => sound('fawn')]];
  function act(t, passed) {
    const dt = Math.max(0, t - clock); clock = t; const during = (a, b, edge = .8) => between(t, a, b, edge), on = (step, edge = .8) => hold(t, step, edge), go = step => smooth(span(t, step)), sleep = go(S.lie);
    Object.assign(hero.travel, { weight: 1, ...she.move(t, dt), nod: on(S.nod, .5), wave: on(S.goodbye, .8), joy: Math.max(during(S.goodbye[0], F.doubt - .4), during(F.doubt + 4.6, F.bite + 2.4)), kneel: Math.max(on(S.kneel, 1), on(S.sink, 1.5)), offer: .8 * on(S.stroke, .9), wow: on(S.see, .6), curtsy: on(S.greet, .8), think: on(S.think, .9), look: .7 * on([S.think[0] + .8, S.think[1] - .6], .9), receive: on(S.receive, 1), talk: during(...S.thanks, .3), taste: on(S.taste, .9), rest: on(S.drowsy, 1.1), sleep });
    Object.assign(traveller.travel, { weight: 1, ...visitor.move(t, dt), bow: .6 * on([S.come[1] + .1, F.offer + .9], .7), talk: Math.max(during(...S.talk, .3), during(...S.coax, .3)), offer: on(S.hold, 1), nod: on(S.coax, .6), joy: during(F.arrive, F.sleep + 2), look: 0, gaze: 0 });
    Object.assign(oak.travel, { weight: 1, ...friend.move(t, dt), talk: during(...S.warn, .3), shake: .8 * during(S.warn[0] + .8, S.warn[1], .6), point: on([S.warn[0] + .2, S.warn[1] - .4], .8), wave: on(S.goodbye, .8) });
    Object.assign(pose, { sleep, oak: t < F.arrive, visitor: t >= F.arrive - .05, out: go(S.take), given: go(S.give), down: go(S.drop), lift: 0, bitten: t >= S.bite, magic: Math.max(.6 * on([S.take[0], S.take[1] + 2], .8), on([F.bite + 1.6, F.sleep + 1], .9)), spell: on([F.bite + 3, F.off + 1], 1.2) });
    if (t < F.play) rabbit.go({ x: -2.2, z: 1.5, yaw: .9 }); else rabbit.go(t < F.arrive ? { x: -.6, z: 1.05, yaw: -2.3 } : RABBIT);
    rabbit.up = during(F.play + 2, F.arrive - .8, .9); rabbit.nibble = during(F.play + 2, F.doubt, 1); fawn.graze = during(F.arrive + 1, F.bite, 1.2); fawn.nuzzle = on(S.nuzzle, 1);
    bird.visit = go(S.bird); playCues(CUES, passed);
  }
  function update(dt) {
    time += dt; closeUps.update(dt); spell.update(dt); comfort.update(dt); garden.cottage.smoke.update(dt);
    traveller.object.visible = object.visible = pose.visitor; oak.object.visible = pose.oak; bird.spot.set(-3.75, .08, .78); bird.facing = 1.2;
    things.forEach(one => one.update(dt)); shadows.update(dt);
    // She settles on her back: the heels and the hem stay above the quilt all the way.
    hero.object.rotation.z = Math.PI / 2 * pose.sleep; hero.object.position.y = .056 + .61 * Math.sin(Math.PI / 2 * pose.sleep) + .09 * Math.sin(Math.PI * pose.sleep);
    // One real apple goes from hand to hand.
    traveller.basket.updateWorldMatrix(true, false); traveller.basket.localToWorld(at.set(.06, .49, .035));
    traveller.rightHand.getWorldPosition(hers); hers.y += .055; hero.rightHand.getWorldPosition(own); own.y += .065;
    at.lerp(hers, pose.out).lerp(own, pose.given).lerp(grass, pose.down); const arc = u => Math.sin(Math.PI * u);
    at.y += .13 * arc(pose.out) + .1 * arc(pose.given) + .2 * arc(pose.down) + .55 * pose.lift + .05 * pose.lift * Math.sin(time * 2);
    object.position.copy(at); fruit.rotation.set(-.35 * pose.down * (1 - pose.lift), .6 * pose.down + 1.5 * Math.sin(time * .9) * pose.lift, 0); bitten.visible = pose.bitten;
    sparks.visible = pose.magic > .04; dream.visible = pose.spell > .035;
    for (let i = 0; i < 24; i++) { const a = i * 2.4 + time * 1.65, r = .28 + .14 * Math.sin(i + time); dummy.position.set(at.x + r * Math.cos(a), at.y + .15 * Math.sin(a * 2 + i), at.z + r * Math.sin(a)); dummy.scale.setScalar(pose.magic * (.55 + .45 * Math.sin(time * 3 + i))); dummy.updateMatrix(); sparks.setMatrixAt(i, dummy.matrix); }
    for (let i = 0; i < 22; i++) { const v = (time * .3 + i / 22) % 1, a = i * 2.39996 + time * .6, lie = pose.sleep; dummy.position.set(HERO.x - 1.1 * lie + (.3 + .75 * lie) * Math.sin(a), .5 + v * (1.9 - .8 * lie), HERO.z + .42 * Math.cos(a)); dummy.scale.setScalar(pose.spell * Math.sin(Math.PI * v)); dummy.updateMatrix(); dream.setMatrixAt(i, dummy.matrix); }
    sparks.instanceMatrix.needsUpdate = dream.instanceMatrix.needsUpdate = true;
  }
  function restore() { closeUps.reset(); spell.reset(); comfort.reset(); time = clock = 0; [she, visitor, friend].forEach(one => one.reset()); things.forEach(one => one.reset()); rest(); shadows.reset(); update(0); }
  const film = createEnchantedAppleFilm({ act, reset: restore, start() { restore(); act(0, () => false); rabbit.place({ x: -2.2, z: 1.5, yaw: .9 }); update(0); } });
  const reset = () => film.reset();
  reset();
  const closer = withCloseUps(closeUps, APPLE_CLOSE_UPS, () => film.playing || spell.active || comfort.active);
  return Object.assign(template.complete({ music: GARDEN_MUSIC, update, reset, tapTargets: [{ ...hero, ...comfort.target }, { id: 'enchanted-apple', object, hit, ...spell.target }, ...[traveller, rabbit, fawn, bird, garden.watering, garden.beehive].map(closer)].map(toTapTarget) }), { watch: film });
}
