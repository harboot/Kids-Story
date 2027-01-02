import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { GARDEN, createRoseGarden, gardenGround } from './garden.js';
import { createPetalWhirl } from './roses.js';
import { createSky } from './sky.js';
import { createSecondForm, createSpellLight, crownPrince } from './spell.js';
import { stage, wonderPlan } from './stage.js';
import { waltz } from './waltz.js';

// Scene 10, "The Broken Spell": the light lifts the Beast up and a prince stands there. The roses open,
// the castle wakes, Father comes through the gate, and the whole village is invited to the feast. A
// tap on the prince: for a moment he is the Beast again, and he bows.
export const FINALE_LAYOUT = Object.freeze({ belle: Object.freeze({ x: -.8, z: .45, yaw: .5 }), beast: Object.freeze({ x: .75, z: .1, yaw: -.5 }), father: Object.freeze({ x: -1.7, z: -1.55, yaw: .8 }), bookseller: Object.freeze({ x: 2.35, z: -1.1, yaw: -.9 }), baker: Object.freeze({ x: 2.8, z: .7, yaw: -1.3 }), florist: Object.freeze({ x: -2.7, z: 1.5, yaw: 1.5 }), walker: Object.freeze({ x: 1.35, z: -2.3, yaw: -.5 }) });
export const FINALE_POSE = Object.freeze({ position: [.4, 3.4, 7.9], target: [0, 1.5, 0] });
export const FINALE_FILM = Object.freeze({ sparks: 0, rise: 7, prince: 14, eyes: 21, always: 28, roses: 35, castle: 42, father: 49, feast: 57, dance: 65, after: 73, end: 81 });
const F = FINALE_FILM, L = FINALE_LAYOUT, TAU = Math.PI * 2, CAKE = [3.35, -2.1], WEAK = { x: 1.45, z: -1.75 }, CHANGE = F.rise + 5.2;
export const FINALE_REPLAY = wonderPlan(7.6, { t: 1.5, look: [.2, 1.8, .1], angle: -.08, distance: 5.2, height: .8 }, { t: 4.2, look: [.3, 1.9, .1], angle: .12, distance: 4.9, height: .6 }, { t: 6.4, look: [.1, 1.7, .2], angle: 0, distance: 5.6, height: .9 });
export const finaleGround = (x, z) => Math.max(gardenGround(x, z), Math.hypot(x - CAKE[0], z - CAKE[1]) < 1.1 ? 2.6 : 0);

/** The feast: a table with a tall cake, and garlands of flags and lanterns round the middle. */
function createFeast(THREE, scene, sound) {
  const feast = addGroup(THREE, scene, 'Garden feast'), table = addGroup(THREE, feast, 'Feast table', CAKE[0], 0, CAKE[1]), paint = createPainter(THREE), disk = new THREE.CylinderGeometry(1, 1, 1, 26), ball = new THREE.IcosahedronGeometry(1, 0), cone = new THREE.ConeGeometry(1, 1, 3), pole = new THREE.CylinderGeometry(.05, .07, 1, 8);
  paint.add(new THREE.CylinderGeometry(.96, 1.06, .86, 26, 1, true), (x, y, z) => (Math.round(Math.atan2(x, z) * 8) % 2 ? 0xfff4e6 : 0xf3e0cf), { at: [0, .44, 0] }); paint.add(disk, 0xfff4e6, { at: [0, .88, 0], scale: [.97, .05, .97] });
  for (const [y, r, h, c] of [[1.06, .5, .3, 0xfff6ea], [1.35, .36, .28, 0xf6b9bf], [1.61, .23, .26, 0xfff6ea]]) { paint.add(disk, c, { at: [0, y, 0], scale: [r, h, r] }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; paint.add(ball, i % 2 ? 0xe07a8c : 0xfff0d0, { at: [Math.sin(a) * r, y + h / 2, Math.cos(a) * r], scale: [.045, .035, .045] }); } } for (let i = 0; i < 7; i++) { const a = i * 2.4; paint.add(ball, [0xd93459, 0xf08a9c][i % 2], { at: [Math.sin(a) * .07, 1.79 + .02 * (i % 3), Math.cos(a) * .07], scale: [.06, .055, .06] }); }
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3, x = Math.sin(a) * .75, z = Math.cos(a) * .75; paint.add(disk, 0xffffff, { at: [x, .915, z], scale: [.13, .015, .13] }); paint.add(ball, [0xe7a65a, 0xc8485c, 0xf2d07a][i % 3], { at: [x, .96, z], scale: [.075, .05, .075] }); } paint.mesh('Cake and table', table, { flatShading: true });
  const posts = Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * TAU; return [Math.sin(a) * 4.75, Math.cos(a) * 4.75]; }), air = createPainter(THREE), cloth = [0xe4687c, 0xf7d069, 0x6fb0a8, 0xfaf0dc]; posts.forEach(([x, z], i) => { air.add(pole, 0xf1e6d4, { at: [x, 1.75, z], scale: [1, 3.5, 1] }); air.add(ball, GOLD, { at: [x, 3.58, z], scale: [.12, .12, .12] }); if (i === 3 || i === 7) return; const [nx, nz] = posts[(i + 1) % 8], yaw = Math.atan2(-(nz - z), nx - x), long = Math.hypot(nx - x, nz - z); for (let k = 0; k < 12; k++) { const u = (k + .5) / 12, y = 3.42 - .62 * Math.sin(Math.PI * u), slope = -.62 * Math.PI * Math.cos(Math.PI * u) / long, at = [x + (nx - x) * u, y, z + (nz - z) * u]; air.add(new THREE.BoxGeometry(1, 1, 1), 0xf1e6d4, { at, turn: [0, yaw, Math.atan(slope)], scale: [long / 11.5, .018, .018] }); if (k % 4 === 2) { air.add(ball, 0xffe0a0, { at: [at[0], y - .22, at[2]], scale: [.13, .16, .13] }); air.add(ball, 0xe0925a, { at: [at[0], y - .07, at[2]], scale: [.07, .03, .07] }); } else air.add(cone, cloth[(k + i) % 4], { at: [at[0], y - .15, at[2]], turn: [Math.PI, yaw, 0], scale: [.13, .28, .025] }); } });
  air.mesh('Garlands', feast, { flatShading: true });
  let age = 9; return { object: feast, table, target: { id: 'cake', object: table, hit: createHitBox(THREE, table, { radius: 1, y: 1.1 }), onTap() { if (age > 3) age = 0; sound('cups'); } }, update(dt) { age += dt; const k = hold(age, [0, 1.8], .5); table.rotation.y = .12 * k * Math.sin(age * 5); table.scale.y = 1 + .05 * k * Math.abs(Math.sin(age * 6)); }, reset() { age = 9; } };
}
const GOLD = 0xe3b45f;

function createSunrise(ctx) {
  const { THREE, scene, sound, actors, sun } = ctx, sky = createSky(THREE, scene, { top: 0x62b0e4, horizon: 0xffe9cf, sun: { direction: [-.6, .4, -.55], color: 0xfff3cc, glow: 0xffdf9c, size: 5.5 } });
  const garden = createRoseGarden(ctx, { season: 'morning', petals: 9 }), prince = createSecondForm(ctx, actors.beast, 'prince', undefined, 'Prince'), gown = createSecondForm(ctx, actors.belle, 'belle', 'garden', 'Belle in her garden gown'), light = createSpellLight(THREE, scene), feast = createFeast(THREE, scene, sound), rain = createPetalWhirl(THREE, scene, { count: 90, name: 'Rain of petals' }), bright = sun.intensity; crownPrince(ctx, prince.person);
  return { garden, prince, gown, light, feast, rain, targets: [feast.target, ...garden.targets],
    update(dt, { t, w, time }) {
      const film = t >= 0, changed = film ? t >= CHANGE : w < .9 || w >= 5.4, power = film ? Math.max(.75 * smooth(span(t, [.5, 6])), hold(t, [F.rise, F.prince - .4], 4.6)) * (t < F.prince + 4 ? 1 : 0) : w < 0 ? 0 : Math.max(hold(w, [.05, 1], .8), hold(w, [4.5, 5.5], .8));
      prince.update(dt, changed); gown.update(dt, !film || t >= F.feast); light.show(power, actors.beast.object.position, time); feast.object.visible = !film || t >= F.feast;
      const opened = film ? .3 + .7 * smooth(span(t, [F.roses + .6, F.roses + 5.5])) : 1; if (opened !== this.opened) garden.bloom(this.opened = opened);
      garden.open = film ? smooth(span(t, [F.father - 1, F.father + 1.4])) : 0; garden.shine = film ? .5 * smooth(span(t, [F.castle + .6, F.castle + 2.4])) : 0; garden.rose.glow = film ? .7 * hold(t, [F.roses, F.castle], 1) : 0; sun.intensity = film ? bright * (.62 + .38 * smooth(span(t, [F.prince, F.roses + 4]))) : bright;
      garden.update(dt); if (film && t >= F.castle) garden.keep.door(smooth(span(t, [F.castle + 1.4, F.castle + 4]))); feast.update(dt); sky.update(dt); rain.show(film ? .9 * hold(t, [F.dance, F.end + 9], 2) : 0, 0, -.5, time * .6, { wide: 3.4, tall: 5.5 });
    },
    reset() { this.opened = undefined; prince.reset(); gown.reset(); garden.reset(); feast.reset(); sky.reset(); sun.intensity = bright; light.show(0, actors.beast.object.position, 0); } };
}

const guests = { bookseller: 1, baker: 2, florist: 1.4, walker: 2.4 }, cheer = Object.fromEntries(Object.entries(guests).map(([who, d]) => [who, { joy: [[0, F.end + 1]], wave: [[F.feast + d, F.feast + d + 2.6, .7]], clap: [[F.dance + d, F.after - .6 + d, .7]], cheer: [[F.after + d, F.after + d + 3, .8]] }]));
const FILM = {
  end: F.end, hidden: { father: [[0, F.father]], ...Object.fromEntries(Object.keys(guests).map(who => [who, [[0, F.feast]]])) },
  shots: [
    [F.sparks, [1.1, 1.6, -1.6], .2, 4.6, .6], [F.rise, [1.3, 2.3, -1.6], -.2, 6, .1], [F.prince, [1.1, 1.8, -1.5], .15, 4.9, .4], [F.eyes, [1, 1.75, -1.4], -.35, 3.5, .3], [F.always, [1.05, 1.8, -1.4], .35, 3.7, .3],
    [F.roses, [-1, 1.5, 0], .25, 5.7, .7], [F.castle, [-4.5, 6.4, -18], .25, 15, -1.2], [F.father, [-.1, 1.7, -5.6], -.95, 5.4, .8], [F.feast, [0, 1.8, -.6], -.1, 8, 1], [F.dance, [0, 1.8, -.1], .2, 6.6, .8], [F.after, [0, 2.1, -.6], 0, 8.2, 1.2],
  ],
  marks: {
    belle: [{ at: 0, x: .62, z: -1.35, yaw: 2 }, { at: F.rise, x: .3, z: -1, yaw: 2.1 }, { at: F.prince, x: .35, z: -1.1, yaw: 2 }, { at: F.eyes, x: .5, z: -1.2, yaw: 2 }, { at: F.roses, x: -1.3, z: .3, yaw: -.6 }, { at: F.roses + 3, yaw: .6 }, { at: F.castle, x: -.6, z: -4.4, yaw: 3 }, { at: F.father + .2, to: F.father + 3.6, x: -.25, z: -5.3, yaw: 3.1 }, { at: F.feast, x: -.8, z: .3, yaw: .5 }, { at: F.dance, x: -.59, z: 0, yaw: 1.57 }, { at: F.after, x: -.75, z: .6, yaw: .35 }],
    beast: [{ at: 0, ...WEAK, yaw: -.9 }, { at: F.prince, ...WEAK, yaw: -.75 }, { at: F.eyes, ...WEAK, yaw: -1 }, { at: F.roses, x: .2, z: -.4, yaw: -.9 }, { at: F.castle, x: 1.4, z: -4.3, yaw: -2.7 }, { at: F.feast, x: .75, z: 0, yaw: -.4 }, { at: F.dance, x: .59, z: 0, yaw: -1.57 }, { at: F.after, x: .6, z: .4, yaw: -.3 }],
    father: [{ at: 0, x: -.1, z: -13.6, yaw: 0 }, { at: F.father + .1, to: F.father + 3.6, x: -.15, z: -5.95, yaw: 0 }, { at: F.feast, ...L.father }],
  },
  poses: {
    belle: { kneel: [[-3, F.rise - .8, 1]], wow: [[0, F.eyes]], gaze: [[1, 6, 1, .4], [F.rise + .5, F.prince, 1, 1], [F.prince, F.roses, .9, .35], [F.after, F.end + 1, .9, .3]], gasp: [[F.rise + 1, F.prince - .6, .8], [F.prince + .8, F.prince + 4, .7]], lean: [[F.eyes, F.eyes + 4, .9, .3]], talk: [[F.eyes + 2, F.eyes + 4.4, .4]], joy: [[F.eyes + 1, F.end + 1]], offer: [[F.eyes + 2.4, F.roses - .3, .9, .8]], look: [[F.roses + .4, F.roses + 2.6, .8, .5]], point: [[F.roses + 2.8, F.roses + 5.6, .8, .7]], hug: [[F.father + 3, F.feast - .2, .7]], wave: [[F.father + .2, F.father + 2.4, .5], [F.after + 1.5, F.end + 1, .7]], curtsy: [[F.feast + 4, F.feast + 6.4, .8]], follow: [[F.dance - 1, F.after, .8]] },
    beast: { kneel: [[-3, 4.5, 1.6, .9]], weak: [[-3, 3.6, 1.8]], gaze: [[3, F.rise + 4.4, 1.2, .8]], cheer: [[F.rise + 1.4, F.prince - 1.4, 1.6, .5]], joy: [[F.prince, F.end + 1]], look: [[F.prince + 1, F.prince + 3, .8, .6]], show: [[F.prince + 1, F.prince + 4.6, .9, .8]], talk: [[F.always + .5, F.always + 5, .5]], offer: [[F.eyes + 2.6, F.roses - .3, .9, .9]], bow: [[F.always + 4.4, F.always + 6.4, .8, .7], [F.feast + 4, F.feast + 6.4, .8]], wow: [[F.roses + 1, F.roses + 4]], wave: [[F.father + 1, F.father + 4, .8], [F.after + 1.2, F.end + 1, .7]], lead: [[F.dance - 1, F.after, .8]] },
    father: { joy: [[0, F.end + 1]], wave: [[F.father + .2, F.father + 2.2, .5], [F.after + 1, F.after + 4, .7]], hug: [[F.father + 3, F.feast - .2, .7]], clap: [[F.feast + 1, F.feast + 5, .7], [F.dance + .6, F.after - 1, .7]] },
    ...cheer,
  },
  cues: [[.6, 'glimmer'], [2.6, 'swirl'], [4.6, 'glimmer'], [F.rise + .5, 'dream'], [F.rise + 2.6, 'swirl'], [F.rise + 5, 'dream'], [CHANGE, ({ sparkle }) => sparkle(1.45, 2.4, -1.75, { amount: 40, sphere: 1.6, tint: 0xffe08a })], [F.prince + 1, 'hug'], [F.eyes + 2, 'hello'], [F.always + .6, 'father'], [F.roses + .8, 'pick'], [F.roses + 2, 'dew'], [F.roses + 3.2, 'dream'], [F.castle + 1, 'door'], [F.castle + 2.6, 'glimmer'], [F.father + .4, 'door'], [F.father + 1, 'steps'], [F.father + 3.4, 'hug'], [F.feast + .8, 'market'], [F.feast + 2.4, 'hello'], [F.feast + 4, 'curtsy'], [F.dance + .8, 'dream'], [F.dance + 3, 'clap'], [F.dance + 5.4, 'swirl'], [F.after + .6, 'hug'], [F.after + 2, 'clap'], [F.after + 4, 'dream']],
  act(t, dt, { actors }) { if (t >= F.dance && t < F.after) { const u = smooth(span(t, [F.dance, F.after + .5])), v = TAU * u; waltz(actors, .9 * Math.sin(v), .25 * (1 - Math.cos(v)), 1.5 * TAU * u); } },
};

export const createFinaleScene = tools => stage(tools, {
  id: 'the-broken-spell', hero: 'beast', pose: FINALE_POSE, ground: finaleGround, homes: L, actors: { belle: { costume: 'travel' } },
  lighting: { sky: 0xcfe8f0, fog: [42, 116], fogColor: 0xf6ead8, hemisphere: [0xfff6e4, 0xa0ba8c, 2], sun: { color: 0xffe6b8, intensity: 2.2, position: [-8, 11, 7] } },
  shadow: { center: [0, -.6], half: 8.5 }, build: createSunrise, film: FILM, sparkles: 70,
  // He floats while the light changes him.
  after(actor, { t }) { if (actor.id === 'beast' && t >= F.rise && t < F.prince + 2.4) actor.object.position.y += .75 * hold(t, [F.rise, F.prince + .4], 2); },
  wonder: { end: 7.6, plan: FINALE_REPLAY, poses: { beast: { bow: [[2, 4, .8]], joy: [[0, 7.6]], wave: [[5.8, 7.3, .6]] }, belle: { gasp: [[.8, 2.4, .6]], wow: [[.8, 2.6]], curtsy: [[2.4, 4.4, .8]], joy: [[2.6, 7.6]], clap: [[5.4, 7.2, .7]] }, father: { clap: [[5.4, 7.2, .7]] } }, cues: [[.1, 'hello'], [.5, 'swirl'], [2, 'beast'], [4.8, 'swirl'], [5.6, 'dream']] },
  closeUps: { belle: [[-.8, 1.6, .45], .1, 3.5, .5], father: [[-1.7, 1.5, -1.55], .2, 3.6, .7], cake: [[CAKE[0], 1.3, CAKE[1]], -.3, 3, .8], rose: [[GARDEN.rose[0], 1.45, GARDEN.rose[1]], .25, 2.7, .5], castle: [[-5, 7, -18], .1, 14, -2.2], 'estate-gate': [[0, 2.6, -10], .1, 7.5, -.2] },
});
