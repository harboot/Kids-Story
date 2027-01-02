import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createCandelabra, createChandelier, createFlames, createRoom, keepRoom, palaceGround } from './palace.js';
import { stage, wonderPlan } from './stage.js';
import { createBrassFlower, createSkyShip, createTeaTable } from './wonders.js';

// Scene 5, "The Enchanted Castle": Belle explores the great hall. Candles light themselves, a teapot
// pours, a little ship sails through the air, a brass flower opens; and the shy Beast watches from
// behind a column until she asks him to tea. A tap on the Beast: the ship sails round them both.
export const roomGround = palaceGround;
export const HALL_LAYOUT = Object.freeze({ belle: Object.freeze({ x: -.85, z: .7, yaw: .25 }), beast: Object.freeze({ x: 1.1, z: .1, yaw: -.4 }) });
export const HALL_POSE = Object.freeze({ position: [.3, 3.2, 7.4], target: [0, 1.5, 0] });
export const HALL_FILM = Object.freeze({ candles: 0, hello: 7, tea: 14, thanks: 22, ship: 29, bow: 36, flower: 43, watcher: 50, shy: 57, invite: 64, smile: 71, end: 78 });
const F = HALL_FILM, L = HALL_LAYOUT, SHIP = [-4.1, -2.6], FLOWER = [4, -2.4], TABLE = [2.1, 1.75];
export const HALL_REPLAY = wonderPlan(8, { t: 1.6, look: [0, 1.8, .2], angle: -.1, distance: 5.4, height: .9 }, { t: 4.6, look: [.1, 2, .3], angle: .15, distance: 5.9, height: .7 }, { t: 6.8, look: [.1, 1.7, .3], angle: 0, distance: 5.3, height: .9 });

function createHall(ctx) {
  const { THREE, scene, sound } = ctx, hall = createRoom(ctx, {}), furniture = addGroup(THREE, scene, 'Hall furniture'), lamps = [[-5.6, -4.4], [5.6, -4.4], [-5.5, -1.2], [5.5, -1.2], [-5.5, 2.2], [5.5, 2.2]];
  const flames = createFlames(THREE, furniture, createCandelabra(THREE, furniture, lamps)), chandelier = createChandelier(THREE, scene, [0, 7, -.6]), ship = createSkyShip(THREE, scene, SHIP, sound), flower = createBrassFlower(THREE, scene, FLOWER, sound), table = createTeaTable(THREE, scene, TABLE, sound);
  // A gallery across the back wall with two curling stairs' worth of railings, urns of ferns and two portraits of the sea and the moon.
  const paint = createPainter(THREE), cube = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 1), pipe = new THREE.CylinderGeometry(1, 1, 1, 10);
  for (const [x, z] of [[-6.9, .9], [6.9, .9], [-6.9, 5], [6.9, 5]]) { paint.add(new THREE.CylinderGeometry(.3, .2, .7, 12), 0x4f8c8a, { at: [x, .35, z] }); paint.add(pipe, 0xddb063, { at: [x, .72, z], scale: [.33, .07, .33] }); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .12 + .03 * i; paint.add(ball, [0x5f9a5c, 0x7fb468, 0x4f8a58][i % 3], { at: [x + Math.sin(a) * r, 1 + .07 * (i % 4), z + Math.cos(a) * r], turn: [.8, a, 0], scale: [.07, .36, .05] }); } }
  for (const s of [-1, 1]) { const x = s * 7.66, z = -2.5; paint.add(cube, 0xddb063, { at: [x, 4.1, z], scale: [.09, 2.3, 1.7] }); paint.add(cube, s < 0 ? 0x8ec4dc : 0x34487c, { at: [x - s * .05, 4.1, z], scale: [.05, 2, 1.4] }); if (s < 0) for (let i = 0; i < 3; i++) paint.add(ball, 0xfff6e2, { at: [x - s * .08, 3.7 + .1 * i, z - .3 + .3 * i], scale: [.02, .12, .25] }); else { paint.add(ball, 0xfff0c0, { at: [x - s * .08, 4.5, z + .2], scale: [.02, .26, .26] }); paint.add(ball, 0x5a6ea4, { at: [x - s * .08, 3.5, z], scale: [.02, .3, .6] }); } }
  paint.mesh('Urns and pictures', furniture, { flatShading: true });
  return { hall, ship, flower, table, lit: 1, targets: [table.target, ship.target, flower.target],
    update(dt, { t, w, time }) {
      if (w >= 0) { const k = hold(w, [.4, 6.2], 1.3), a = w * 1.25 - 1.4; ship.sail = k; ship.way = [Math.sin(a) * 2.1, 2.9 + .25 * Math.sin(a * 2), .3 + Math.cos(a) * 1.5, a + Math.PI / 2]; flower.open = hold(w, [2, 6.4], 1.4); } else if (t < 0) { ship.sail = flower.open = 0; }
      hall.update(dt); for (const one of [ship, flower, table]) one.update(dt); const lit = t >= 0 ? i => smooth(t * 1.1 - .7 - i * .17) : () => 1; flames.show(time, lit); chandelier.show(time, t >= 0 ? i => smooth(t * 1.1 - 4.8 - i * .09) : undefined); chandelier.object.rotation.y = .05 * time;
    },
    reset() { for (const one of [hall, ship, flower, table]) one.reset(); } };
}

const FILM = {
  end: F.end, hidden: { beast: [[0, F.watcher]] },
  shots: [
    [F.candles, [0, 2.3, 0], .1, 8.2, 1], [F.hello, [-.3, 1.7, .6], -.35, 4.6, .5], [F.tea, [1.5, 1.35, 1.9], .2, 3.5, .7], [F.thanks, [.8, 1.6, 1.8], -.15, 3.9, .5], [F.ship, [-1.9, 2.2, -.9], .2, 5.9, .2], [F.bow, [-.7, 2, .2], -.3, 4.9, .3],
    [F.flower, [3.2, 1.7, -1.7], .1, 4.4, .5], [F.watcher, [4.9, 2, -1.1], -.55, 4.6, .3], [F.shy, [1, 1.8, .1], .15, 5, .5], [F.invite, [.5, 1.7, .4], .35, 4.6, .6], [F.smile, [1.3, 1.7, 1], -.1, 4.9, .7],
  ],
  marks: {
    belle: [{ at: 0, x: .2, z: -4.3, yaw: 0 }, { at: .6, to: 7, x: 0, z: .1, yaw: 0 }, { at: F.hello, x: -.3, z: .6, yaw: -.3 }, { at: F.hello + 2.4, yaw: .7 }, { at: F.hello + 4.4, yaw: -.1 }, { at: F.tea, x: .55, z: 1.75, yaw: 1.3 }, { at: F.thanks, x: .55, z: 1.75, yaw: 1 }, { at: F.thanks + 3, yaw: .1 }, { at: F.ship, x: -1.7, z: .2, yaw: -2.2 }, { at: F.ship + 3, yaw: -1 }, { at: F.bow, x: -1.5, z: .5, yaw: .9 }, { at: F.flower, x: 1.6, z: -1, yaw: 2.2 }, { at: F.flower + .1, to: F.flower + 2, x: 2.5, z: -1.5, yaw: 1.9 }, { at: F.watcher, x: 2.5, z: -1.3, yaw: 1.5 }, { at: F.shy, x: -.35, z: .55, yaw: 1.6 }, { at: F.smile, x: .7, z: 1.25, yaw: 1.5 }],
    beast: [{ at: 0, x: 6.95, z: -2.5, yaw: -1.2 }, { at: F.watcher, x: 7, z: -2.6, yaw: -1.1 }, { at: F.watcher + 1, to: F.watcher + 3.4, x: 5.6, z: -2.1, yaw: -1.25 }, { at: F.shy, x: 2.6, z: -.9, yaw: -1 }, { at: F.shy + .1, to: F.shy + 2.4, x: 1.5, z: .2, yaw: -1.35 }, { at: F.smile, x: 3.15, z: 1.05, yaw: -1.2 }],
  },
  poses: {
    belle: { gaze: [[1.5, 6.6, 1.2, .6], [F.hello + 2, F.hello + 4, .8, .3], [F.ship + 2.4, F.bow, .9, .7], [F.bow, F.flower, .8, .5], [F.watcher + 4, F.shy, .8, .4], [F.shy, F.smile, .9, .35]], look: [[2, 4, .9, .5], [4.2, 6.4, .9, -.5]], wow: [[1, 5], [F.tea + 1, F.tea + 4], [F.ship + 1, F.ship + 4.4], [F.flower + 2, F.flower + 4.6], [F.watcher + 2.6, F.watcher + 5]], joy: [[4, F.end + 1]], wave: [[F.hello + .8, F.hello + 3.2, .7]], talk: [[F.hello + .8, F.hello + 3, .4], [F.thanks + .5, F.thanks + 5.6, .5], [F.invite + .5, F.invite + 5, .5]], gasp: [[F.tea + .8, F.tea + 3.4, .8], [F.ship + .8, F.ship + 3.4, .8]], clap: [[F.thanks + 3.4, F.thanks + 6.4, .7], [F.flower + 4.4, F.flower + 6.8, .7]], offer: [[F.tea + 4, F.thanks - .2, .9, .6], [F.invite + 1.4, F.invite + 5.6, .9]], curtsy: [[F.bow + 2.6, F.bow + 5.6, .9]], reach: [[F.flower + 2.2, F.flower + 4.2, .9, .4]], nod: [[F.shy + 5, F.shy + 6.8, .7]] },
    beast: { lean: [[F.watcher + 2.8, F.shy, .9, .5]], sad: [[F.watcher, F.shy + 2]], wave: [[F.watcher + 4, F.watcher + 6.6, .9, .35]], talk: [[F.shy + 2.6, F.shy + 6, .5]], plead: [[F.shy + 2, F.shy + 6.4, 1, .8]], droop: [[F.shy + 1, F.shy + 5, 1.2, .3]], wow: [[F.invite + 2, F.invite + 4.6]], joy: [[F.invite + 4, F.end + 1]], nod: [[F.invite + 4.4, F.invite + 6.6, .7], [F.smile + 2, F.smile + 4, .7]], bow: [[F.smile + .6, F.smile + 2.6, .8, .6]], offer: [[F.smile + 3.2, F.end + .6, .9, .5]] },
  },
  cues: [[.8, 'glimmer'], [3.6, 'glimmer'], [5.4, 'dream'], [F.hello + .8, 'hello'], [F.tea + .9, 'cups'], [F.tea + 3.4, 'water'], [F.thanks + .6, 'hello'], [F.ship + .8, 'breeze'], [F.ship + 3.2, 'dream'], [F.bow + 1.4, 'swirl'], [F.bow + 2.8, 'curtsy'], [F.flower + 1.4, 'dream'], [F.flower + 3.8, 'glimmer'], [F.watcher + 1.2, 'steps'], [F.shy + 2.6, 'beast'], [F.invite + .6, 'hello'], [F.smile + 1, 'cups'], [F.smile + 3, 'hug'], [F.smile + 3.2, ({ sparkle }) => sparkle(2, 2.4, 1.2, { amount: 16, spread: 1.4, tint: 0xffe3a0 })]],
  act(t, dt, { set: { ship, flower, table } }) {
    table.lift = Math.max(hold(t, [F.tea + .6, F.tea + 6.6], 1), hold(t, [F.smile + .8, F.smile + 5.6], 1)); table.pour = Math.max(hold(t, [F.tea + 2.6, F.tea + 5.6], .9), hold(t, [F.smile + 2, F.smile + 4.8], .9));
    ship.sail = hold(t, [F.ship + .6, F.flower - .6], 2.2); const u = smooth(span(t, [F.ship + 1, F.bow - .2])), a = -2.3 + 2.4 * u; ship.way = [-1.6 + 1.9 * Math.sin(a), 2.9, -.5 + 1.5 * Math.cos(a), a + Math.PI / 2 - .9 * smooth(span(t, [F.bow - .8, F.bow + .8]))]; ship.bow = hold(t, [F.bow + 1.2, F.bow + 3], .8);
    flower.open = hold(t, [F.flower + .8, F.end - 4], 3.4);
  },
};

export const createEnchantedScene = tools => stage(tools, {
  id: 'the-enchanted-castle', hero: 'beast', pose: HALL_POSE, ground: roomGround, homes: L, view: { turnLimit: .61 }, actors: { belle: { costume: 'castle' } },
  lighting: { sky: 0xd8e6ea, fog: null, hemisphere: [0xfff2de, 0xb49a8c, 2], sun: { color: 0xffe6bc, intensity: 1.55, position: [-5, 12, 9] } },
  shadow: { center: [0, 0], half: 7.5, keep: keepRoom }, build: createHall, film: FILM,
  wonder: { end: 8, plan: HALL_REPLAY, poses: { beast: { bend: [[.2, 1.9, .7]], point: [[1.8, 4, .8, .8]], joy: [[0, 8]], gaze: [[2, 6, .9, .5]], clap: [[4.4, 6.8, .7]] }, belle: { wow: [[1, 3.4]], gaze: [[1.4, 6, .9, .7]], joy: [[3, 8]], clap: [[3, 5.6, .7]], curtsy: [[6, 7.8, .7]] } }, cues: [[.3, 'beast'], [.6, 'breeze'], [2.2, 'dream'], [3.4, ({ sparkle }) => sparkle(.1, 2.9, .3, { amount: 18, ring: 1.3, tint: 0xffe3a0 })], [6, 'curtsy']] },
  closeUps: { belle: [[-.85, 1.6, .7], .1, 3.4, .5], 'tea-table': [[TABLE[0], 1.2, TABLE[1]], .1, 2.7, .9], 'sky-ship': [[SHIP[0], 1.9, SHIP[1]], .35, 3.9, .5], 'brass-flower': [[FLOWER[0], 1.8, FLOWER[1]], -.35, 3.5, .7] },
});
