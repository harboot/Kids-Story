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
import { createRaven } from './animals.js';
import { createStorySound } from './audio.js';
import { createDisguisedQueen } from './disguised-queen.js';
import { metadata } from './metadata.js';
import { GARDEN_MUSIC } from './music.js';
import { createQueen } from './queen.js';
import { createSecretWorkshopFilm, WORKSHOP_FILM as F, WORKSHOP_STEPS as S } from './secret-workshop-watch.js';
import { createWonders } from './wonders.js';
import { BASKET, createHandMirror, createWorkshopApple, createWorkshopCauldron, createWorkshopRoom, POT, workshopGround } from './workshop.js';

// Scene 7, "The Queen's Secret Workshop". The child finds her already in disguise. A tap on her:
// for a moment she is the Queen again. A tap on the cauldron: the apple is made once more.
export { workshopGround };
export const WORKSHOP_POSE = { position: [.1, 3, 6.35], target: [.3, 1.24, -.29] };
const HOME = Object.freeze({ x: -.95, z: -.35, yaw: .25 }), FLOOR = .045, AT_POT = 1.35;
const view = (duration, ...keys) => Object.freeze({ duration, absolute: true, fromPose: true, keys });
export const WORKSHOP_WONDERS = Object.freeze({
  disguise: view(7.6, { t: 1.3, look: [-.9, 1.4, -.35], angle: .15, distance: 4.3, height: .7 }, { t: 5.8, look: [-.9, 1.4, -.35], angle: -.1, distance: 4.1, height: .6 }),
  apple: view(8.6, { t: 1.3, look: [.1, 1.45, -.2], angle: .1, distance: 4.3, height: .9 }, { t: 4.6, look: [.3, 1.6, -.2], angle: -.1, distance: 4.1, height: .8 }, { t: 6.8, look: [1.7, 1.4, .2], angle: -.2, distance: 4.5, height: 1 }),
});
const near = (look, angle, distance, height) => closeUpPlan({ look, angle, distance, height, from: WORKSHOP_POSE });
export const WORKSHOP_CLOSE_UPS = Object.freeze({ 'hand-mirror': near([-2.75, 1.55, .95], .55, 3, .4), 'enchanted-apple': near([2.75, 1.5, .5], -.2, 3, .7), 'workshop-book': near([-3.3, 1.1, -1.1], .35, 3.2, 1), raven: near([3.55, 1.45, -1.5], -.35, 3.2, .5) });

export function createWorkshopScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true }), cast = createSceneKit(THREE, scene);
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0x657d9d, hemisphere: [0xe6e0ee, 0x7f7888, 1.9], sun: { color: 0xffdfb5, intensity: 1.75, position: [-4, 7, 5] } });
  const sound = createStorySound(audio), room = createWorkshopRoom(THREE, scene, kit, sound), stage = addGroup(THREE, scene, 'Queen disguise stage', 0, FLOOR, 0);
  const queen = createQueen(THREE, stage, cast, { ...HOME, sound }), traveller = createDisguisedQueen(THREE, stage, cast, { ...HOME, basket: true, sound });
  // One hit area and one cloud of magic follow whoever she is at the moment.
  for (const figure of [queen, traveller]) { figure.hit.removeFromParent(); figure.hit.geometry.dispose(); figure.hit.material.dispose(); }
  const round = addGroup(THREE, stage, 'Queen magic'), hit = createHitBox(THREE, round, { radius: .86, y: 1.15 });
  const mirror = createHandMirror(THREE, scene, cast, sound), cauldron = createWorkshopCauldron(THREE, scene, kit, sound), apple = createWorkshopApple(THREE, scene, cast, sound), raven = createRaven(THREE, scene, cast, { x: 3.55, z: -1.5, yaw: -.6, sound });
  const aura = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.085, 0), new THREE.MeshBasicMaterial({ color: 0xd6b7ef }), 64); aura.name = 'Disguise magical swirl'; aura.frustumCulled = false; round.add(aura);
  const veil = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xd9b9ef, transparent: true, opacity: 0, depthWrite: false })); veil.name = 'Disguise shimmer veil'; veil.position.set(0, 1.2, 0); veil.scale.set(.98, 1.4, .98); round.add(veil);
  const template = createStoryScene({ ...metadata.scenes.find(one => one.id === 'secret-workshop'), renderScene: scene, ...WORKSHOP_POSE, turnLimit: .45, lookUpLimit: 23, lookDownLimit: 30, orbitGround: workshopGround });
  mergeColoredParts(THREE, scene);
  const shadows = createSunShadows({ THREE, scene }, sun, { center: [0, .3], half: 6.2, height: .1, intensity: .5, keep: node => { if (/magic|swirl|veil|halo|sparks|bubbles|flame/i.test(node.name)) return false; for (let n = node; n; n = n.parent) { if (/^(Apple basket stand|Workshop study desk)/.test(n.name)) return true; if (/^Queen secret workshop/.test(n.name)) return false; } return true; } });
  const closeUps = createCloseUps(), dummy = new THREE.Object3D(), pose = { brew: 0, stir: 0, swirl: 0, raise: 1, advance: 1, show: 0, disguised: true, carried: false }; let time = 0, clock = 0;
  const who = { weight: 1, ...HOME, walk: 0 }, rest = () => { Object.assign(pose, { brew: 0, stir: 0, swirl: 0, raise: 1, advance: 1, show: 0, disguised: true, carried: false }); for (const key of Object.keys(who)) who[key] = 0; Object.assign(who, { weight: 1, ...HOME, joy: 1 }); };

  const change = createWonders([{ duration: 7.4, plan: WORKSHOP_WONDERS.disguise, start() { sound('mirror'); }, end: rest, act(t, passed) {
    Object.assign(pose, { swirl: Math.max(hold(t, [0, 1.3], .55), hold(t, [4.5, 5.9], .6)), disguised: t < .9 || t > 5.3 });
    Object.assign(who, { ...HOME, hips: hold(t, [1.3, 3], .9), cast: hold(t, [3.5, 4.5], .9), joy: 1, wave: hold(t, [5.5, 6.3], .9), talk: between(t, 1.6, 3.4, .3) });
    if (passed(1.3)) sound('queen'); if (passed(4.5)) sound('mirror'); if (passed(5.4)) sound('reveal');
  } }], { ready: () => !film.playing && !closeUps.active && !reducedMotion() && !brew.active, react: () => (pose.disguised ? traveller : queen).onTap(), block: closeUps.block });
  const brew = createWonders([{ duration: 8.4, plan: WORKSHOP_WONDERS.apple, start() { sound('mirror'); }, end: rest, act(t, passed) {
    const back = 1 - smooth(span(t, [.1, 1.5])), go = smooth(span(t, [5.7, 7.5]));
    Object.assign(pose, { advance: t < 2.5 ? back : go, raise: t < 2.5 ? back : smooth(span(t, [3.6, 5])), brew: hold(t, [.8, 5.6], .8), stir: hold(t, [1.6, 3.6], .6) });
    Object.assign(who, { ...HOME, yaw: HOME.yaw + (AT_POT - HOME.yaw) * hold(t, [.2, 7.4], .9), cast: hold(t, [1, 5.4], .8), offer: hold(t, [5.6, 7.2], .7), joy: 1 });
    if (passed(3.7)) sound('gem'); if (passed(5.2)) sound('reveal'); if (passed(7.4)) sound('dishes');
  } }], { ready: () => !film.playing && !closeUps.active && !reducedMotion() && !change.active, react: () => cauldron.onTap(), block: closeUps.block });

  const walk = createPart([{ at: 0, x: .2, z: 3.1, yaw: -2.2 }, { at: S.enter[0], to: S.enter[1], x: -1.55, z: .85, yaw: -1.45 }, { at: F.angry, yaw: .15 }, { at: F.stir, x: HOME.x, z: HOME.z, yaw: AT_POT }, { at: F.spell + .3, yaw: .6 }, { at: F.whirl, yaw: .25 }, { at: F.basket, x: 1.5, z: 1.15, yaw: 1.95 }, { at: F.off - .01, x: 1.5, z: 1.35, yaw: .2 }, { at: S.leave[0], to: S.leave[1], x: -.05, z: 4.7, yaw: 0, via: [[.9, 2.4], [.1, 3.5]] }], { turn: 2.4 });
  const CUES = [[.3, () => sound('steps')], [1.8, () => sound('steps')], [S.ask[0], () => sound('queen')], [S.tell[0], () => sound('oracle')], [S.tell[0] + 2.6, () => sound('oracle')], [S.cross[0], () => raven.onTap()], [S.vow[0], () => sound('queen')], [S.stir[0] + .4, () => sound('mirror')], [S.stir[0] + 3, () => sound('fire')], [S.rise[0], () => sound('gem')], [S.rise[1], () => sound('reveal')], [S.point[0], () => sound('queen')], [S.swirl[0], () => sound('mirror')], [S.change, () => sound('reveal')], [S.wave[0], () => sound('hello')], [S.fly[0], () => sound('gem')], [S.fly[1], () => sound('dishes')], [S.leave[0] + .2, () => sound('steps')], [S.leave[0] + 2, () => sound('steps')], [S.farewell[0], () => raven.onTap()], [S.leave[0] + 4, () => sound('steps')]];
  function act(t, passed) {
    const dt = Math.max(0, t - clock); clock = t; const during = (a, b, edge = .8) => between(t, a, b, edge), on = (step, edge = .8) => hold(t, step, edge), spot = walk.move(t, dt);
    Object.assign(pose, { brew: on(S.brew, 1.2), stir: on(S.stir, .8), swirl: hold(t, S.swirl, 1.2), raise: smooth(span(t, S.rise)), advance: smooth(span(t, S.fly)), show: on(S.tell, .7), disguised: t >= S.change, carried: t >= F.off });
    Object.assign(who, { weight: 1, ...spot, talk: Math.max(during(...S.ask, .3), during(...S.vow, .3), during(S.point[0], S.point[1], .3)), lean: Math.max(.7 * on([S.ask[0], F.angry - .4], 1), .6 * on(S.stir, .9)), wow: on(S.wow, .6), cross: on(S.cross, .8), hips: on(S.vow, .8), cast: Math.max(on(S.stir, .9), on(S.cast, .9), on([S.swirl[0] - .2, S.change + .6], .8)), offer: on(S.reach, .9), point: on(S.point, .9), nod: on([S.point[0] + 1.6, S.point[1]], .5), joy: during(F.rise + 2, F.end + 1, 1), bow: on(S.bow, .8), wave: Math.max(on(S.wave, .8), on(S.farewell, .8)) });
    playCues(CUES, passed);
  }
  function update(dt) {
    time += dt; closeUps.update(dt); change.update(dt); brew.update(dt);
    const { disguised, carried, raise, advance, swirl } = pose, figure = disguised ? traveller : queen;
    queen.object.visible = !disguised; traveller.object.visible = disguised; traveller.basket.visible = carried; room.basket.visible = apple.object.visible = !carried;
    for (const one of [queen, traveller]) { Object.assign(one.travel, who); one.update(dt); }
    round.position.set(figure.object.position.x, 0, figure.object.position.z);
    mirror.update(dt, pose.show); cauldron.update(dt, pose.brew, pose.stir); room.book.update(dt); raven.update(dt);
    const lift = .82 + 1.2 * raise, y = lift + (BASKET.y + .49 - lift) * advance + .44 * Math.sin(Math.PI * advance);
    apple.update(dt, { x: POT.x + (BASKET.x + .06 - POT.x) * advance, y, z: POT.z + (BASKET.z + .035 - POT.z) * advance, magic: Math.max(pose.brew * raise, Math.sin(advance * Math.PI)) });
    aura.visible = swirl > .025; veil.visible = swirl > .04; veil.material.opacity = swirl;
    for (let i = 0; i < 64; i++) { const v = (time * .59 + i / 64) % 1, a = i * 2.39996 + time * 2.1, r = .62 + .32 * Math.sin(Math.PI * v); dummy.position.set(r * Math.sin(a), .11 + v * 2.55, r * Math.cos(a)); dummy.scale.setScalar(swirl * (.48 + .52 * Math.sin(Math.PI * v))); dummy.updateMatrix(); aura.setMatrixAt(i, dummy.matrix); }
    aura.instanceMatrix.needsUpdate = true; shadows.update(dt);
  }
  function restore() { closeUps.reset(); change.reset(); brew.reset(); rest(); time = clock = 0; walk.reset(); [queen, traveller, mirror, cauldron, apple, raven, room.book].forEach(one => one.reset()); shadows.reset(); update(0); }
  const film = createSecretWorkshopFilm({ act, reset: restore, start() { restore(); act(0, () => false); update(0); } });
  const reset = () => film.reset();
  reset();
  const closer = withCloseUps(closeUps, WORKSHOP_CLOSE_UPS, () => film.playing || change.active || brew.active);
  return Object.assign(template.complete({ music: GARDEN_MUSIC, update, reset, tapTargets: [{ id: 'queen', object: stage, hit, ...change.target }, { ...cauldron, ...brew.target }, ...[apple, room.book, mirror, raven].map(closer)].map(toTapTarget) }), { watch: film });
}
