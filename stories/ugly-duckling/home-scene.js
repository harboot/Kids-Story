import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { softLayer } from '../../core/sky-dome.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBird } from './birds.js';
import { createSplinePath, heroPose } from './camera-track.js';
import { addAppleTree } from './flora.js';
import { createHomeFilm, HOME_FILM as F, HOME_STEPS as S } from './home-watch.js';
import { restless } from './idle.js';
import { createFireflies } from './marsh-life.js';
import { metadata } from './metadata.js';
import { addSwallows, scatter } from './nature.js';
import { createNightfall } from './nightfall.js';
import { createPark, PARK, parkGround } from './park.js';
import { createCrumbs, createPerson } from './people.js';
import { addSkyDome } from './sky.js';
import { createPetals } from './spring-life.js';
import { createRipples, createSplash } from './water-effects.js';

// Scene 10: the park lake again, in the golden light of the evening, under blossoming
// apple trees. Watch: the three swans swim round him in a circle; one bows, "Come with us".
// They run over the water and fly together, he in front with a swan at either wing; the
// children wave, and Mother Duck looks up and knows her little one. Then they land side by
// side as the lamps and the first stars come out: he is home.
const WATER = .014, VIEW = 2.55; // VIEW: the side the end pose looks from (north, a little east)
export const HOME_LAYOUT = Object.freeze({
  home: [0, 0, -3.4],
  // The swans' places round him: angles from the camera's side, so none hides him.
  places: [1.3, 2.85, -1.3], radius: 2.6,
  // Where each flies beside him: [side, ahead, up].
  wings: [[2.7, -.9, -.1], [-.6, -3.4, .15], [-2.7, -.2, -.1]],
  flight: [[0, 0, -3.4], [2.6, .8, -4.2], [5, 2.3, -3.4], [5.2, 3.3, -.8], [2.6, 3.9, .8], [-.9, 3.8, 1], [-4, 3.2, .2], [-5.4, 2.2, -1.8], [-4.4, 1.1, -3.5], [-2.3, .3, -3.6], [0, 0, -3.4]],
  girl: [-3, 0, 3.1], boy: [-1.5, 0, 3.4],
  trees: [[3.2, 5.4, 4.4], [-5, 6.8, 4.8], [8.6, 4.6, 4.6]], // the first shakes on a tap
  boat: [1.8, .4], mother: [7.9, 0, -1.6], fireflies: [-5.2, 4.9],
});
const L = HOME_LAYOUT, H = L.home;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const flightPath = createSplinePath(L.flight);
/** How far round the loop they are at film time t: one leg for each shot, so the pace stays calm. */
const along = t => {
  const leg = (from, to, a, b) => a + (b - a) * Math.max(0, Math.min(1, span(t, [from, to])));
  if (t < S.fly[0]) return 0;
  if (t < F.fly) return .34 * span(t, [S.fly[0], F.fly]) ** 1.6;
  if (t < F.children) return leg(F.fly, F.children, .33, .6);
  if (t < F.land) return leg(F.children, F.land, .6, .68);
  return t < S.fly[1] ? .76 + .24 * (1 - (1 - span(t, [F.land, S.fly[1]])) ** 1.6) : 1;
};
const placeOf = (i, turn = 0, far = 1) => { const a = VIEW + L.places[i] + turn, r = L.radius * far; return [H[0] + Math.sin(a) * r, 0, H[2] + Math.cos(a) * r]; };

/** The height the camera must clear: the park's, with the apple trees. */
export function homeGround(x, z) {
  for (const [tx, tz, h] of L.trees) if (Math.hypot(x - tx, z - tz) < 2) return h;
  return parkGround(x, z);
}

export const HOME_POSE = heroPose([H[0], .85, H[2]], [H[0] + Math.sin(VIEW), 2.1, H[2] + Math.cos(VIEW)], { distance: 6, height: 1.3, orbitGround: homeGround });
const REST_YAW = VIEW - .5; // three-quarters to the camera
// His story tap: the others make room and he opens his great white wings.
export const WINGS_REPLAY = Object.freeze({
  duration: 5.2, fromPose: true, absolute: true,
  keys: [
    { t: 1.4, look: [H[0], 1.2, H[2]], angle: REST_YAW + .25, distance: 4.6, height: .6 },
    { t: 3.8, look: [H[0], 1.25, H[2]], angle: REST_YAW + .1, distance: 4.4, height: .4 },
  ],
});

// Close-ups of what is small or far (core/close-ups.js).
const near = plan => closeUpPlan({ from: HOME_POSE, arrive: 1.6, ...plan });
export const HOME_CLOSE_UPS = Object.freeze({
  children: near({ look: [-2.2, 1.15, 3.2], angle: 2.7, distance: 3.5, height: .5, stay: 2.8, lift: .6 }),
  'mother-duck': near({ look: [L.mother[0], .7, L.mother[2]], angle: -1, distance: 2.7, height: .7, stay: 2.6 }),
  'paper-boat': near({ look: [L.boat[0], .5, L.boat[1]], angle: 2.5, distance: 2.5, height: 1, stay: 3.2 }),
  fireflies: near({ look: [L.fireflies[0], .8, L.fireflies[1]], angle: 2.95, distance: 2.9, height: .6, stay: 3, lift: .8 }),
});

/** A little boat folded from paper, its keel at y = 0, bow toward +z. */
function makeBoat(THREE, kit, parent) {
  const boat = addGroup(THREE, parent, 'Paper boat', L.boat[0], WATER, L.boat[1]);
  const float = addGroup(THREE, boat, 'Boat hull');
  const paper = (color, triangles) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(triangles.flat(2), 3));
    geometry.computeVertexNormals();
    const material = kit.matte(color).clone();
    material.side = THREE.DoubleSide;
    kit.mesh(geometry, material, 0, 0, 0, 1, 1, 1, float);
  };
  const bow = [0, .42, .72], stern = [0, .42, -.72], top = [0, .84, 0];
  for (const s of [-1, 1]) {
    const f = [s * .13, -.04, .34], b = [s * .13, -.04, -.34], rim = [s * .34, .3, 0];
    paper(0xfdfaf0, [[bow, f, rim], [f, b, rim], [b, stern, rim]]);
    paper(s < 0 ? 0xf0ece0 : 0xfaf6ea, [[top, [0, .1, .36], [s * .1, .1, 0]], [top, [s * .1, .1, 0], [0, .1, -.36]]]);
  }
  paper(0xe8604e, [[top, [0, 1.12, 0], [0, .98, -.3]]]); // a red pennant
  kit.mesh(kit.box, kit.matte(0x9a7a56), 0, .97, 0, .02, .32, .02, float);
  return { boat, float };
}

export function createHomeScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'home'),
    renderScene: scene, ...HOME_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xf6dcc0, fog: [32, 92], fogColor: 0xf8e0c4,
    hemisphere: [0xfff0dc, 0x98a878, 1.75],
    sun: { color: 0xffd9a0, intensity: 2.3, position: [-7, 7, -8] }, // on the side we look from: the swans glow
  });
  // Early evening: soft blue overhead, peach and gold low in the west where the sun goes down.
  const sky = addSkyDome(THREE, scene, { top: 0x78a4e0, horizon: 0xffd6a4, below: 0xf8e0c4,
    sun: { direction: [-.95, .2, .5], color: 0xfff6dc, glow: 0xffc070, size: 5 } });
  const sound = createStorySound(audio);
  // Dusk comes while they fly: the lamps on the path begin to glow.
  const night = createNightfall(THREE, scene, { sky, lights, moon: [.2, .42, .9], top: 0x28306c, low: 0xa8688c, glow: 0xb0a0e0, dim: .45, sink: 7, moonSize: 2.6 });
  const set = createPark(THREE, scene, kit, { tint: { cloud: 0xffe0c8, glow: 0x86604c, ridge: [0xb49cb4, 0xd0b4b8] } });
  const halo = softLayer(THREE, 0xffd88a, 0), lampLights = PARK.lamps.flatMap(([x, z]) => [0, 1].map(k => {
    const light = new THREE.Mesh(kit.lampHalo ??= new THREE.PlaneGeometry(1.5, 1.5), halo);
    light.name = 'Lamp light';
    light.position.set(x, 2.52, z);
    light.rotation.y = k * Math.PI / 2;
    scene.add(light);
    return light;
  }));

  const hero = createBird(THREE, scene, kit, 'ugly', H[0], H[2], 0, sound, { growth: 1, name: 'New swan', tapSound: 'trumpet' });
  const flock = addGroup(THREE, scene, 'Three swans');
  const swans = L.places.map(() => createBird(THREE, scene, kit, 'swan', 0, 0, 0, sound, { tapSound: 'trumpet', parent: flock }));
  for (const bird of [hero, ...swans]) bird.object.rotation.order = 'YXZ';
  const kids = addGroup(THREE, scene, 'Children');
  const girl = createPerson(THREE, scene, kit, 'girl', L.girl[0], L.girl[2], Math.PI - .35, sound, { tapSound: 'giggle', parent: kids });
  const boy = createPerson(THREE, scene, kit, 'boy', L.boy[0], L.boy[2], Math.PI - .15, sound, { tapSound: 'giggle', parent: kids });
  const mother = createBird(THREE, scene, kit, 'mother', L.mother[0], L.mother[2], 0, sound);
  const crumbs = createCrumbs(THREE, kit, scene, L.boy);

  // Blossoming apple trees on the bank, petals drifting down and lying on the water.
  const shaker = addGroup(THREE, scene, 'Shaking apple tree', L.trees[0][0], 0, L.trees[0][1]);
  addAppleTree(THREE, kit, shaker, 0, 0, L.trees[0][2], { yaw: .7 });
  L.trees.slice(1).forEach(([x, z, h], i) => addAppleTree(THREE, kit, scene, x, z, h, { yaw: i * 2 }));
  const petals = createPetals(THREE, scene, kit, [[...L.trees[0].slice(0, 2), 2.8, 3.9], [...L.trees[1].slice(0, 2), 2.8, 4.2], [0, -3.4, 4.6, 4.6]], 22);
  scatter(THREE, scene, kit.round, 'Petals on the lake', Array.from({ length: 34 }, (_, i) => { const a = i * 2.39996, far = 1.4 + (i % 7) * .75; return [Math.sin(a) * far * 1.3, .03, -3.6 + Math.cos(a) * far * .8, .08, .012, .06, a, [0xfff6fa, 0xf6c6d6, 0xffffff][i % 3]]; }));
  const fireflies = createFireflies(THREE, scene, kit, { x: L.fireflies[0], z: L.fireflies[1] }), swallows = addSwallows(THREE, scene, kit, { center: [2, 7.6, -9], reach: [11, 7] });
  const life = [fireflies, swallows, petals];

  const { boat, float } = makeBoat(THREE, kit, scene);
  const boatRipples = createRipples(THREE, kit, scene, { name: 'Boat ripples', count: 2, size: .7 });
  const ripples = [hero, ...swans].map((_, i) => createRipples(THREE, kit, scene, { name: `Swan ripples ${i + 1}`, count: 2, size: 1.3 }));
  const motherRipples = createRipples(THREE, kit, scene, { name: 'Mother’s ripples', count: 2, size: .9 });
  const splashes = [hero, ...swans].map(() => createSplash(THREE, kit, scene, { size: 1.2, drops: 8 }));

  let time = 0, shadows = null;
  const film = createHomeFilm({ setTime: value => { time = value; }, resetPose, sound });
  const closeUps = createCloseUps();
  const wingsWide = createActionClock(WINGS_REPLAY.duration), again = createActionClock(5.2);
  const storyTap = createStoryTap({
    plan: WINGS_REPLAY,
    ready: () => !film.playing && !wingsWide.active && !again.active && !closeUps.active,
    playing: () => wingsWide.active,
    start() { wingsWide.start(); closeUps.block(WINGS_REPLAY.duration); sound('takeoff'); },
    react() { hero.onTap(); },
  });
  const toss = createActionClock(2.6), shake = createActionClock(2.6), sail = createActionClock(3.4);
  let idle = 0, heading = 0, motherYaw = 0, shot = 0;
  const headings = swans.map(() => 0);

  function update(dt) {
    idle += dt;
    closeUps.update(dt);
    set.air.update(dt);
    const settled = !film.playing, t = settled ? S.settle : time;
    const act = (window, edge = .5) => (settled ? 0 : hold(t, window, edge));
    const now = F.cuts.filter(cut => t >= cut).length, fresh = now !== shot || t === 0 || dt === 0;
    shot = now;
    const w = wingsWide.update(dt), wide = w < 0 ? 0 : hold(w, [.7, 3.7], .7);
    const r = again.update(dt), round = r < 0 ? 0 : smooth(span(r, [.2, 5]));

    // The loop over the lake: he follows the path, the swans keep their places beside him.
    const u = settled ? 1 : along(t), flying = u > 0 && u < 1, q = flightPath.progress(u);
    const aloft = flying ? smooth(Math.min(u / .13, (1 - u) / .1)) : 0; // wings beating
    const apart = flying ? smooth(Math.min(u, 1 - u) / .2) : 0; // spread out into formation
    const pitch = flying ? -Math.max(-.4, Math.min(.4, q.pitch)) * .6 * aloft : 0;
    const nod = act(S.nod, .5), circling = act(S.circle, .6), ready = act(S.ready, .4), happy = act([S.nod[0] + .6, F.takeoff], .5);
    const cuddle = settled ? 1 : smooth(span(t, S.cuddle)), glide = flying ? Math.max(smooth((u - .84) / .1), .8 * hold(t, [F.fly + 3, F.fly + 6.5], .9)) : 0;
    const bobbing = i => (1 - aloft) * .018 * Math.sin(idle * 1.2 + i * 1.6);

    hero.object.position.set(q.position[0], q.position[1] + WATER + bobbing(0), q.position[2]);
    const facing = flying ? q.yaw : REST_YAW + (!settled && t > S.invite[0] && t < S.fly[0] ? -.6 : 0); // turns to the swan that asks
    heading = fresh ? facing : turnToward(heading, facing, dt, 3);
    hero.object.rotation.set(pitch, heading, 0);
    const still = settled && w < 0 && r < 0 ? restless(idle, 1, { peck: 0, strength: .7 }) : {};
    hero.pose(dt, {
      ...still,
      swim: 1 - aloft, fly: aloft * (1 - .6 * glide), spread: Math.max(wide, .9 * aloft, .5 * ready), flap: Math.max(.55 * wide, .6 * ready),
      look: (still.look ?? 0) + .55 * circling * Math.sin((t - S.circle[0]) * 1.1) + (r < 0 ? 0 : .5 * hold(r, [.2, 4.4], .5) * Math.sin(r * 1.4)),
      bow: .35 * nod * Math.max(0, Math.sin((t - S.nod[0]) * 2.6)) + .15 * act([S.cuddle[1], S.cuddle[1] + 5], .8), proud: Math.max(.75 * cuddle * (1 - wide), .5 * happy), stretch: .8 * wide, lookUp: .15 * wide + .2 * happy,
      closed: act([82.2, 84], .3) > .5, quack: Math.max(.6 * wide, .5 * act([F.takeoff + 3, F.takeoff + 4.4], .2), .6 * act([S.nod[1] - .8, S.nod[1]], .2)),
      expression: !settled && t > 2 && t < S.circle[0] + 1.5 ? 'surprised' : 'happy',
    });

    const coming = settled ? 1 : 1.55 - .55 * smooth(span(t, S.gather));
    swans.forEach((swan, i) => {
      // On the water: they swim in to their places round him, then once round him (and on a tap).
      const turning = settled ? (r < 0 ? 0 : Math.PI * 2 * round) : Math.PI * 2 * (smooth(span(t, S.circle)) - 1);
      const place = placeOf(i, turning, coming * (1 + .5 * wide)), [side, ahead, up] = L.wings[i];
      const sin = Math.sin(q.yaw), cos = Math.cos(q.yaw);
      const rest = [place[0] - H[0], place[2] - H[2]], wing = [cos * side + sin * ahead, -sin * side + cos * ahead];
      swan.object.position.set(q.position[0] + rest[0] + (wing[0] - rest[0]) * apart, q.position[1] + WATER + up * apart + bobbing(i + 1), q.position[2] + rest[1] + (wing[1] - rest[1]) * apart);
      const moving = settled ? r >= .2 && r < 4.8 : t > S.circle[0] - .4 && t < S.circle[1] - .3;
      const want = flying ? q.yaw : moving ? VIEW + L.places[i] + turning + Math.PI / 2 : yawTo(place, H) + [.35, 0, -.35][i];
      headings[i] = fresh ? want : turnToward(headings[i], want, dt, 2.4);
      swan.object.rotation.set(pitch, headings[i], 0);
      const asks = i === 2 ? act(S.invite, .7) : 0, own = restless(idle, i + 4, { peck: 0, strength: .5 * (1 - aloft) * (1 - asks) });
      swan.pose(dt, { ...own, swim: 1 - aloft, fly: aloft * (1 - .6 * glide), spread: Math.max(.9 * aloft, .45 * ready), flap: .5 * ready, bow: .4 * asks + .28 * cuddle * (1 - wide), proud: .4 * (1 - asks) * (1 - aloft),
        quack: Math.max(asks * (.5 + .5 * Math.sin(t * 4)), .8 * wide, i ? 0 : .5 * act([F.fly + 2, F.fly + 3.4], .2)), expression: 'happy' });
      ripples[i + 1].show(idle + i * .5, 1 - aloft, swan.object.position.x, swan.object.position.z);
    });
    ripples[0].show(idle, 1 - aloft, q.position[0], q.position[2]);
    // They kick up the water as they take off and as they land.
    [hero, ...swans].forEach((bird, i) => {
      const k = settled ? 1 : t < F.fly ? span(t, [S.fly[0] + .6, S.fly[0] + 2.2]) : span(t, [S.touch - .2, S.touch + 1.4]);
      splashes[i].show(k, bird.object.position.x, bird.object.position.z);
    });

    // Mother Duck on the far side of the lake looks up, and knows him at once.
    const spot = act(S.spot, .8), call = act(S.call, .25), mYaw = !settled && t > F.mother ? -1 : -.9 + .5 * Math.sin(idle * .13);
    motherYaw = fresh ? mYaw : turnToward(motherYaw, mYaw, dt, 1.2);
    mother.object.position.y = WATER + .015 * Math.sin(idle * 1.4);
    mother.object.rotation.y = motherYaw;
    mother.pose(dt, { ...(spot ? {} : restless(idle, 7, { peck: .4 })), swim: 1, lookUp: .75 * spot, stretch: .4 * spot, tilt: .3 * act([62.6, 64], .5), quack: call, flap: .7 * act([S.call[1] + .2, S.spot[1] - .6], .5), proud: .4 * act([S.call[1], S.spot[1]], .6), expression: spot > .4 && t < S.call[1] ? 'surprised' : 'happy' });
    motherRipples.show(idle, .7, L.mother[0], L.mother[2]);

    // The children cheer and wave as the swans fly over; a tap: the boy tosses bread.
    const cheer = act(S.cheer, .6), waving = act(S.wave, .6), tt = toss.update(dt), throwing = tt < 0 ? 0 : hold(tt, [0, 1.4], .3);
    girl.pose(dt, { point: .9 * cheer * (1 - waving), wave: waving, clap: tt < 0 ? 0 : hold(tt, [.4, 2], .4), look: .12 * Math.sin(idle * .7) + .25 * waving * Math.sin(t * .8), lookUp: .6 * cheer, expression: cheer > .3 && waving < .3 ? 'surprised' : 'smile', talking: waving > .5 && t < 56.5 });
    boy.pose(dt, { clap: cheer * (1 - act([55.6, 59.8], .6)), wave: act([55.6, 59.8], .6), throw: throwing, look: .12 * Math.sin(idle * .6 + 2), lookUp: .6 * cheer, expression: 'smile', talking: cheer > .3 && t > 56.5 });
    crumbs.show(tt < 0 ? -1 : span(tt, [.5, 1.6]));

    // The apple tree, the petals, the paper boat that bobs and sails a little ring, the dusk.
    const s = shake.update(dt), sK = s < 0 ? 0 : hold(s, [0, 2.1], .4);
    shaker.rotation.set(.05 * sK * Math.sin(Math.max(0, s) * 5) + .008 * Math.sin(idle * .9), 0, .06 * sK * Math.cos(Math.max(0, s) * 5) + .01 * Math.sin(idle * .7));
    const b = sail.update(dt), a = b < 0 ? 0 : Math.PI * 2 * smooth(span(b, [0, 3.2])), bK = b < 0 ? 0 : hold(b, [0, 2.7], .4);
    boat.position.set(L.boat[0] + .7 * (1 - Math.cos(a)), WATER, L.boat[1] + .7 * Math.sin(a));
    boat.rotation.y = .5 + a;
    float.position.y = .02 * Math.sin(idle * 1.7) + .05 * bK * Math.sin(b * 6);
    float.rotation.set(.05 * Math.sin(idle * 1.3) + .1 * bK * Math.sin(Math.max(0, b) * 6), 0, .06 * Math.sin(idle * 1.1));
    boatRipples.show(idle, .5 + .5 * bK, boat.position.x, boat.position.z);
    const dusk = settled ? .6 : .6 * smooth(span(t, S.dusk));
    night.set(dusk);
    halo.opacity = .95 * dusk;
    for (const light of lampLights) light.visible = dusk > .05;
    petals.update(dt, Math.max(sK, .6 * act([F.fly, F.children], .8)));
    fireflies.update(dt, Math.min(1, dusk * 1.8));
    swallows.update(dt);
    shadows?.update(dt);
  }

  function resetPose() {
    time = idle = shot = 0;
    for (const action of [wingsWide, again, storyTap, toss, shake, sail, closeUps, set.air, ...life]) action.reset();
    shadows?.reset();
    for (const actor of [hero, ...swans, mother, girl, boy]) actor.reset();
    update(0);
  }
  function reset() {
    film.reset();
    resetPose();
  }
  reset();
  mergeRigidParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, lights.sun, { center: [0, 0], half: 12, intensity: .36, keep: node => !/Lawn|Lake|lake|Swallow|Splash|Ripple|petals|Firefl|Lamp light/i.test(node.name) });
  const prop = (id, object, hit, action, cue) => {
    const react = () => { if (!action.active) action.start?.(); sound(cue); };
    return { id, object, hit, ...(HOME_CLOSE_UPS[id] ? closeUps.target(HOME_CLOSE_UPS[id], react) : { onTap: react }) };
  };
  return Object.assign(template.complete({
    update, reset, music: MUSIC.home,
    tapTargets: [
      { ...hero, id: 'new-swan', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { id: 'swans', object: flock, hit: swans[0].hit, onTap() { if (!film.playing && !closeUps.active && !again.active && !wingsWide.active) again.start(); else swans.forEach(swan => swan.react()); sound('trumpet'); } },
      prop('children', kids, boy.hit, toss, 'giggle'),
      prop('apple-tree', shaker, createHitBox(THREE, shaker, { radius: 1.7, y: 3 }), shake, 'rustle'),
      { ...mother, id: 'mother-duck', ...closeUps.target(HOME_CLOSE_UPS['mother-duck'], () => mother.onTap()) },
      prop('fireflies', fireflies.object, createHitBox(THREE, fireflies.object, { radius: .9, y: .7 }), fireflies, 'bloom'),
      prop('paper-boat', boat, createHitBox(THREE, boat, { radius: .8, y: .4 }), sail, 'bob'),
    ].map(toTapTarget),
  }), { watch: film });
}
