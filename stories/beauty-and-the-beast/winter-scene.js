import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { castle } from './castle.js';
import { scatter, treeGeometry } from './greenery.js';
import { createSky } from './sky.js';
import { createRobins, createRowan, createSnowball, createSnowfall, createSnowman } from './snow-play.js';
import { stage, wonderPlan } from './stage.js';
import { createWoods } from './woods.js';

// Scene 7, "A Day Together": the first snow. They feed the robins, one lands on the Beast's paw, they
// build a snowman with horns, and the snowball fight ends on the Beast's own head. A tap on the
// Beast: the robin comes to his paw while he throws up snow for Belle.
export const WINTER_LAYOUT = Object.freeze({ belle: Object.freeze({ x: -1.05, z: .8, yaw: .3 }), beast: Object.freeze({ x: 1.15, z: .25, yaw: -.5 }) });
export const WINTER_POSE = Object.freeze({ position: [.3, 3.3, 7.8], target: [0, 1.5, 0] });
export const WINTER_FILM = Object.freeze({ snow: 0, play: 7, robin: 14, seeds: 21, birds: 28, paw: 35, roll: 43, man: 50, throw: 57, oops: 64, happy: 71, end: 78 });
const F = WINTER_FILM, L = WINTER_LAYOUT, ROWAN = [-4.1, -2.4], TRAY = [.1, 1.34, -1.9], MAN = [3.7, -1.3, -.45], CASTLE = -25, FOUNTAIN = [0, -9.5];
export const WINTER_REPLAY = wonderPlan(8.4, { t: 1.7, look: [.1, 1.8, .2], angle: -.1, distance: 5.4, height: .8 }, { t: 4.8, look: [.1, 1.9, .2], angle: .15, distance: 5.9, height: .7 }, { t: 7, look: [0, 1.7, .3], angle: 0, distance: 5.4, height: .8 });
export function winterGround(x, z) {
  if (Math.hypot(x - ROWAN[0], z - ROWAN[1]) < 1.9) return 4.4;
  if (Math.hypot(x - MAN[0], z - MAN[1]) < .9) return 2.8;
  if (Math.hypot(x - FOUNTAIN[0], z - FOUNTAIN[1]) < 2.4) return 3.4;
  if (z < CASTLE + 3 && Math.abs(x) < 10) return 16;
  return Math.hypot(x, z) > 13 && !(Math.abs(x) < 4 && z < 0) ? 8 : 0;
}
const road = (x, z) => Math.abs(x) < 1.9 + .3 * Math.sin(z) && z > CASTLE && z < 30, clear = (x, z) => Math.hypot(x, z) < 10.5 || (Math.abs(x) < 6 && z < 0 && z > CASTLE - 2) || (Math.abs(x) < 12 && z < CASTLE + 5 && z > CASTLE - 12);

function createWinter(ctx) {
  const { THREE, scene, kit, sound, actors } = ctx, sky = createSky(THREE, scene, { top: 0x86b8dc, horizon: 0xfbeee6, sun: { direction: [-.5, .42, -.6], color: 0xfff4da, glow: 0xffe8c4, size: 5 } }), { land } = createWoods(THREE, scene, { season: 'snow', road, clear, from: 10.5, tufts: 700, reach: 15 });
  const keep = castle(THREE, scene, kit, CASTLE, { snow: true }); let castleAge = 9;
  // Snowy yews along the way, drifts, and a frozen fountain in the middle.
  const yews = []; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) yews.push([s * 4.6, 0, -6.4 - i * 2.8, 2.5, 3.4, 2.5, i, 0xffffff]); scatter(THREE, land, treeGeometry(THREE, 'poplar', { greens: [0x8fb0a4, 0xd6e4ea, 0xffffff] }), 'Snowy yews', yews, { painted: true });
  const drifts = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 6.5 + 4.5 * ((i * 7) % 10) / 10, x = Math.sin(a) * r, z = Math.cos(a) * r; if (Math.abs(x) > 2.6) drifts.push([x, 0, z, 1 + .1 * (i % 5), .22 + .04 * (i % 4), .7, a, [0xffffff, 0xf0f5fc][i % 2]]); } scatter(THREE, land, new THREE.SphereGeometry(1, 12, 6), 'Snow drifts', drifts);
  const paint = createPainter(THREE), disk = new THREE.CylinderGeometry(1, 1.06, 1, 20), ball = new THREE.SphereGeometry(1, 12, 8), cone = new THREE.ConeGeometry(1, 1, 6), [fx, fz] = FOUNTAIN; for (const [y, r, h, c] of [[.25, 2, .5, 0xc4c2d2], [.53, 2.08, .1, 0xfafcff], [.52, 1.78, .12, 0xbfe0f0], [1.1, .28, 1.2, 0xc4c2d2], [1.72, 1.05, .16, 0xc4c2d2], [1.82, .98, .06, 0xd4ecf8], [2.15, .16, .6, 0xc4c2d2], [2.5, .5, .12, 0xc4c2d2]]) paint.add(disk, c, { at: [fx, y, fz], scale: [r, h, r] }); paint.add(ball, 0xfafcff, { at: [fx, 2.62, fz], scale: [.46, .2, .46] }); for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, r = i % 2 ? 1.05 : .5, l = .24 + .2 * ((i * 5) % 4) / 4; paint.add(cone, 0xc4e6f6, { at: [fx + Math.sin(a) * r, (i % 2 ? 1.66 : 2.46) - l / 2, fz + Math.cos(a) * r], turn: [Math.PI, 0, 0], scale: [.06, l, .06] }); } paint.mesh('Frozen fountain', land, { flatShading: true });
  const stand = addGroup(THREE, scene, 'Seed tray', TRAY[0], 0, TRAY[2]), wood = createPainter(THREE), cube = new THREE.BoxGeometry(1, 1, 1), dot = new THREE.IcosahedronGeometry(1, 0); wood.add(new THREE.CylinderGeometry(.06, .09, 1.25, 8), 0x8a6048, { at: [0, .62, 0] }); wood.add(cube, 0xa87a58, { at: [0, 1.27, 0], scale: [1.7, .07, .62] }); for (const s of [-1, 1]) { wood.add(cube, 0x8a6048, { at: [0, 1.32, s * .31], scale: [1.76, .11, .05] }); wood.add(cube, 0x8a6048, { at: [s * .86, 1.32, 0], scale: [.05, .11, .66] }); wood.add(cube, 0x8a6048, { at: [s * .78, 1.85, -.2], scale: [.06, 1.1, .06] }); wood.add(cube, 0xb5573f, { at: [0, 2.48, -.2 + s * .2], turn: [s * .62, 0, 0], scale: [2, .06, .5] }); } wood.add(ball, 0xfafcff, { at: [0, 2.58, -.2], scale: [1.02, .13, .42] }); for (let i = 0; i < 34; i++) wood.add(dot, [0xe7b968, 0x8a5f42, 0xf2d79a][i % 3], { at: [.74 * Math.sin(i * 1.7), 1.32, .22 * Math.cos(1.37 * i)], scale: [.03, .022, .03] }); wood.mesh('Tray wood', stand, { flatShading: true });
  const robins = createRobins(THREE, scene, createRowan(THREE, scene, ROWAN), TRAY, sound), snowman = createSnowman(THREE, scene, MAN, sound), big = createSnowball(THREE, scene, 'Rolling snowball'), small = createSnowball(THREE, scene, 'Thrown snowball'), fall = createSnowfall(THREE, scene), hat = createSnowball(THREE, scene, 'Snow on his head'), hand = new THREE.Vector3();
  return { robins, snowman, big, small, hat,
    targets: [robins.target, { id: 'seeds', object: stand, hit: createHitBox(THREE, stand, { radius: .85, y: 1.1 }), onTap: robins.target.onTap }, snowman.target, { id: 'castle', object: keep.object, hit: createHitBox(THREE, keep.object, { radius: 6, y: 5 }), onTap() { castleAge = 0; sound('glimmer'); } }],
    update(dt, { t, w, time }) {
      castleAge += dt; keep.light(hold(castleAge, [0, 2.4], .9)); sky.update(dt); fall.update(time);
      if (t < 0) { robins.down = 1; robins.paw = w >= 0 ? hold(w, [1.2, 6], 1.5) : 0; snowman.build = 1; big.place(0, 0, 0, 0); hat.place(0, 0, 0, 0); small.place(0, 0, 0, 0); }
      const socket = actors.beast.rig.sockets.get('leftHand'); socket.updateWorldMatrix(true, false); socket.getWorldPosition(hand); hand.y += .1; robins.hand.copy(hand); robins.update(dt); snowman.update(dt);
      if (t >= F.oops + 3.4) { const head = actors.beast.joint('head'); head.updateWorldMatrix(true, false); head.getWorldPosition(hand); const k = Math.min(1, (t - F.oops - 3.4) * 3); hat.place(hand.x, hand.y + .36, hand.z + .02, .27 * k); hat.object.scale.y *= .6; } else hat.place(0, 0, 0, 0);
    },
    reset() { castleAge = 9; sky.reset(); robins.reset(); snowman.reset(); } };
}

const FILM = {
  end: F.end,
  shots: [
    [F.snow, [0, 3.1, -3], .12, 9.4, .5], [F.play, [0, 1.8, 1.2], -.2, 5.6, .6], [F.robin, [-2.7, 2.2, -1.2], .3, 5.2, .1], [F.seeds, [.1, 1.6, -.7], -.25, 5.1, .7], [F.birds, [.05, 1.75, -1.5], .05, 4.7, .8], [F.paw, [.75, 1.9, -.2], -.25, 4.1, .4],
    [F.roll, [.7, 1.5, .5], .05, 6.5, .8], [F.man, [3.1, 1.8, -.7], -.3, 5.6, .5], [F.throw, [.2, 1.8, .6], .15, 6.2, .6], [F.oops, [.6, 2.1, .3], -.1, 5.6, .4], [F.happy, [.2, 2, .4], .1, 6.2, .6],
  ],
  marks: {
    belle: [{ at: 0, x: -.5, z: -5.4, yaw: 0 }, { at: 1, to: 6.8, x: -.6, z: -.9, yaw: 0 }, { at: F.play, x: -1.2, z: .6, yaw: 0 }, { at: F.play + .2, to: F.play + 2.4, x: -.8, z: 2.1, yaw: .1 }, { at: F.play + 2.6, yaw: 1.3 }, { at: F.robin, x: -2.5, z: .4, yaw: -2.6 }, { at: F.seeds, x: -1, z: -.9, yaw: 2.2 }, { at: F.birds, x: -1.5, z: -1.1, yaw: 1.9 }, { at: F.paw, x: -.3, z: .1, yaw: 1.4 }, { at: F.roll, x: -2, z: 1.1, yaw: 1.6 }, { at: F.roll + .3, to: F.roll + 6.4, x: -.5, z: 1.1, yaw: 1.6 }, { at: F.man, x: 2.2, z: -.5, yaw: 1.9 }, { at: F.man + 4, yaw: 1 }, { at: F.throw, x: -1.5, z: .9, yaw: 1.7 }, { at: F.oops, x: -.8, z: .7, yaw: 1.7 }, { at: F.happy, x: -.6, z: .8, yaw: .9 }],
    beast: [{ at: 0, x: 1, z: -6.6, yaw: 0 }, { at: 1, to: 6.8, x: 1, z: -1.8, yaw: 0 }, { at: F.play, x: 1.4, z: -1, yaw: 0 }, { at: F.play + 1, to: F.play + 4, x: 1.1, z: 1.5, yaw: -.5 }, { at: F.robin, x: -1.55, z: -.9, yaw: -2.1 }, { at: F.seeds, x: 1.35, z: -.9, yaw: -2.3 }, { at: F.birds, x: 1.3, z: -1, yaw: -2 }, { at: F.paw, x: 1.35, z: -.2, yaw: -.5 }, { at: F.roll, x: -.5, z: .1, yaw: 1.57 }, { at: F.roll + .3, to: F.roll + 6.4, x: 1.5, z: .1, yaw: 1.57 }, { at: F.man, x: 4.4, z: -.25, yaw: -2.2 }, { at: F.man + 4, yaw: -1 }, { at: F.throw, x: 1.6, z: .4, yaw: -1.3 }, { at: F.oops, x: 1.6, z: .2, yaw: -.9 }, { at: F.happy, x: 1.05, z: .4, yaw: -.8 }],
  },
  poses: {
    belle: { gaze: [[1, 6, 1, .6], [F.robin + .6, F.seeds, 1, .6], [F.birds, F.birds + 3, .9, .5], [F.paw, F.roll, .8, .2], [F.oops + .6, F.happy, .9, .6], [F.happy, F.end + 1, .9, .3]], wow: [[1, 5], [F.birds + 1, F.birds + 5], [F.paw + 1, F.paw + 5]], joy: [[5, F.robin], [F.seeds, F.birds], [F.paw + 5, F.end + 1]], cheer: [[F.play + 2.8, F.play + 5.4, .7]], wave: [[F.play + .4, F.play + 2, .6]], talk: [[F.play + .4, F.play + 4, .4], [F.robin + .6, F.robin + 5.4, .5]], point: [[F.robin + 1, F.robin + 5, .8, .9]], bend: [[F.seeds + .8, F.seeds + 3, .9, .5], [F.throw + .5, F.throw + 2, .6]], lean: [[F.birds, F.paw, .8, .3], [F.roll, F.man, .8, .6]], clap: [[F.man + 4, F.man + 6.6, .7], [F.oops + 4.2, F.oops + 6.6, .7]], gasp: [[F.paw + .8, F.paw + 3.6, .8], [F.oops + .6, F.oops + 3.4, .7]], carry: [[F.roll, F.man, .8, .9]], reach: [[F.throw + 2, F.throw + 3.4, .5]], hop: [[F.throw + 4, F.throw + 6.4, .6]], nod: [[F.happy + 2, F.happy + 4, .6]] },
    beast: { gaze: [[F.robin + 1, F.seeds, 1, .5], [F.oops + .8, F.oops + 3, .7, .8]], wow: [[F.play, F.play + 2], [F.paw + 2, F.paw + 5], [F.throw + 3.6, F.throw + 5.6], [F.oops + 3.3, F.oops + 4.6]], joy: [[F.play + 2, F.robin], [F.paw + 5, F.throw + 3], [F.throw + 5.6, F.oops + 3.2], [F.oops + 4.8, F.end + 1]], lean: [[F.robin + 1, F.robin + 5, 1, .4], [F.seeds + .6, F.birds + 7, 1, .3], [F.roll, F.man, .8, .9]], carry: [[F.roll, F.man, .8, 1]], offer: [[F.seeds + 1, F.seeds + 4, .9, .8], [F.paw - 6, F.roll - .2, 1, 1], [F.man + 1, F.man + 3.4, .8]], cheer: [[F.man + 4, F.man + 6.4, .8], [F.oops + .2, F.oops + 3.2, .7]], talk: [[F.oops + .4, F.oops + 2.6, .4]], droop: [[F.oops + 3.3, F.oops + 4.8, .4, .6]], bow: [[F.happy + 2, F.happy + 4.4, .8, .7]] },
  },
  cues: [[.8, 'wind'], [2, 'dream'], [F.play + .4, 'hello'], [F.play + 1.4, 'steps'], [F.robin + .8, 'bird'], [F.robin + 3.4, 'bird'], [F.seeds + 1.4, 'hay'], [F.seeds + 4, 'breeze'], [F.birds + .8, 'pigeons'], [F.birds + 3.6, 'bird'], [F.paw + 1.2, 'bird'], [F.paw + 3, 'hug'], [F.roll + .8, 'steps'], [F.roll + 3.2, 'steps'], [F.man + .8, 'thump'], [F.man + 2.8, 'swirl'], [F.man + 4.2, 'clap'], [F.throw + .8, 'hello'], [F.throw + 2.8, 'breeze'], [F.throw + 3.6, ctx => { ctx.sound('hay'); ctx.sparkle(1.5, 1.6, .55, { amount: 22, spread: .5, speed: 1.1, tint: 0xffffff }); }], [F.oops + .5, 'beast'], [F.oops + 3.4, ctx => { ctx.sound('hay'); ctx.sparkle(1.6, 2.9, .3, { amount: 30, spread: .7, speed: 1.2, tint: 0xffffff }); }], [F.oops + 4.4, 'hello'], [F.happy + 1, 'dream'], [F.happy + 3, 'hug']],
  act(t, dt, { set: { robins, snowman, big, small }, actors: { belle, beast } }) {
    robins.down = smooth(span(t, [F.birds - .6, F.birds + 3.2])) * (1 - smooth(span(t, [F.roll + .2, F.roll + 3]))); robins.paw = hold(t, [F.paw + .2, F.roll - 1.4], 1.3);
    snowman.object.visible = t >= F.man; snowman.build = t < F.man ? 0 : Math.max(0, Math.min(1, span(t, [F.man + .4, F.man + 4])));
    if (t >= F.roll && t < F.man) { const u = smooth(span(t, [F.roll + .3, F.roll + 6.4])), r = .3 + .36 * u; big.place(beast.object.position.x + .55 + r, r * .96, .6, r, -4.2 * u); } else if (t >= F.oops && t < F.oops + 3.5) { const k = Math.min(1, (t - F.oops) / .8), drop = smooth(span(t, [F.oops + 2.9, F.oops + 3.5])); big.place(1.6, 1.9 + 1.35 * smooth(k) - .55 * drop, .3, .42); } else big.place(0, 0, 0, 0);
    const fly = span(t, [F.throw + 2.7, F.throw + 3.6]); if (t >= F.throw + .9 && fly < 1) { const hand = belle.rig.sockets.get('rightHand'); hand.updateWorldMatrix(true, false); hand.getWorldPosition(small.object.position); const p = small.object.position, k = Math.max(0, fly); small.place(p.x + (1.45 - p.x) * k, p.y + .05 + (1.55 - p.y) * k + .45 * Math.sin(Math.PI * k), p.z + (.6 - p.z) * k, .11); } else small.place(0, 0, 0, 0);
  },
};

export const createWinterScene = tools => stage(tools, {
  id: 'a-day-together', hero: 'beast', pose: WINTER_POSE, ground: winterGround, homes: L, actors: { belle: { costume: 'winter' }, beast: { costume: 'winter' } },
  lighting: { sky: 0xe6edf4, fog: [36, 115], hemisphere: [0xf4f8ff, 0xb8c4d6, 1.9], sun: { color: 0xfff0d6, intensity: 1.7, position: [-6, 11, 7] } },
  shadow: { center: [0, -.5], half: 9 }, build: createWinter, film: FILM,
  wonder: { end: 8.4, plan: WINTER_REPLAY, poses: { beast: { offer: [[.3, 7.2, 1]], wow: [[2.4, 4.2]], joy: [[4.2, 8.4]] }, belle: { gasp: [[2, 4.2, .8]], wow: [[2, 4.4]], clap: [[4.6, 7, .7]], joy: [[4.4, 8.4]], lean: [[3, 7, .9, .3]] } }, cues: [[.4, 'greet'], [1.4, 'pigeons'], [2.9, 'bird'], [4.8, 'hug'], [5.2, ({ sparkle }) => sparkle(0, 3, .3, { amount: 26, spread: 2, tint: 0xffffff })]] },
  closeUps: { belle: [[-1.05, 1.6, .8], .1, 3.5, .5], robins: [[TRAY[0], 1.6, TRAY[2]], .2, 3.1, .7], seeds: [[TRAY[0], 1.6, TRAY[2]], .2, 3.1, .7], snowman: [[MAN[0], 1.5, MAN[1]], -.3, 4, .5], castle: [[0, 6, -14], .1, 12, .2] },
});
