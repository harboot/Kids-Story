import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createAtlas, createBookcases, createGlobe, createHearth, createLadder } from './bookroom.js';
import { createChandelier, createRoom, keepRoom, palaceGround } from './palace.js';
import { stage, wonderPlan } from './stage.js';

// Scene 6, "A Growing Friendship": the Beast gives Belle his library. They spin the globe, open the
// great atlas, and she reads of a sailor whose hat is worn home by a whale; the whale swims out of the
// book while they laugh. A tap on the Beast: Belle reads and the whale swims round them both.
export const LIBRARY_LAYOUT = Object.freeze({ belle: Object.freeze({ x: -.85, z: .55, yaw: .3 }), beast: Object.freeze({ x: .8, z: .15, yaw: -.45 }) });
export const LIBRARY_POSE = Object.freeze({ position: [.2, 3.1, 7.5], target: [0, 1.5, 0] });
export const LIBRARY_FILM = Object.freeze({ shut: 0, open: 7, books: 14, yours: 21, globe: 28, atlas: 35, sailor: 43, whale: 50, laugh: 57, ask: 64, daily: 71, end: 78 });
const F = LIBRARY_FILM, L = LIBRARY_LAYOUT, GLOBE = [-3.1, -1.5], ATLAS = [2.9, -1.3], HEARTH = [7.5, 1.4];
export const LIBRARY_REPLAY = wonderPlan(9, { t: 1.8, look: [0, 1.6, .3], angle: -.1, distance: 5, height: .7 }, { t: 5, look: [0, 2.1, .2], angle: .15, distance: 6, height: .6 }, { t: 7.6, look: [0, 1.7, .3], angle: 0, distance: 5.3, height: .8 });

function library(ctx) {
  const { THREE, scene, sound } = ctx, hall = createRoom(ctx, { wall: [0x8a9a72, 0x778a62], wood: 0x6b4038, floor: [0xd9a878, 0xc28c62, 0x8f5f47], drapes: 0xb5573f, rug: [0x3f6672, 0x5a8a92, 0xe8c98e], columns: false, side: false, windows: [0] });
  const racks = [[-6.05, -5.55, 0, 2.5, 8.9], [-3.3, -5.55, 0, 2.5, 8.9], [3.3, -5.55, 0, 2.5, 8.9], [6.05, -5.55, 0, 2.5, 8.9]]; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -3.6 + i * 2.75; if (s > 0 && i === 2) racks.push([7.5, z, -Math.PI / 2, 2.5, 8.9, 5.2]); else racks.push([s * 7.5, z, -s * Math.PI / 2, 2.5, 8.9]); } createBookcases(THREE, scene, racks);
  const ladder = createLadder(THREE, scene, [-4.6, -4.55]), hearth = createHearth(THREE, scene, [HEARTH[0], 1.9]), globe = createGlobe(THREE, scene, GLOBE, sound), atlas = createAtlas(THREE, scene, ATLAS, sound), lamp = createChandelier(THREE, scene, [0, 7.3, -1], { rings: [[1.35, 0, 10]], name: 'Reading lamp' });
  // A window seat with cushions, and piles of books that found no shelf.
  const more = addGroup(THREE, scene, 'Window seat'), paint = createPainter(THREE), cube = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 1); paint.add(cube, 0x7c4a36, { at: [0, .3, -5.2], scale: [3.2, .6, .9] }); paint.add(cube, 0xd98a78, { at: [0, .66, -5.15], scale: [3.1, .14, .9] }); for (const [x, c, r] of [[-1.15, 0x5a8a92, .2], [1.1, 0xe8c27e, -.2], [.75, 0xb5573f, .3]]) paint.add(ball, c, { at: [x, .92, -5.3], turn: [-.3, 0, r], scale: [.32, .26, .13] });
  for (const [x, z, n, y0] of [[-5.9, 2.5, 6, 0], [-6.2, 3.3, 4, 0], [5.2, -4.2, 7, 0], [2.3, -1.45, 3, 1.06], [-1.9, -4.9, 5, 0]]) for (let i = 0; i < n; i++) { paint.add(cube, [0xa5485a, 0x3f7486, 0x7f9a58, 0xc9873e, 0x76608c][(i + n) % 5], { at: [x, y0 + .06 + i * .12, z], turn: [0, i * .7 + x, 0], scale: [.44, .1, .33] }); paint.add(cube, 0xfaf0d8, { at: [x, y0 + .06 + i * .12, z], turn: [0, i * .7 + x, 0], scale: [.4, .07, .345] }); } paint.mesh('Seat and piles', more, { flatShading: true });
  return { ladder, globe, atlas, targets: [globe.target, atlas.target, ladder.target],
    update(dt, { t, w, time }) {
      if (t < 0) { const k = w >= 0 ? hold(w, [1.6, 6], 1.6) : 0, a = w * .85 - .6; atlas.open = w >= 0 ? hold(w, [.3, 7.75], 1.2) : 0; atlas.rise = w >= 0 ? hold(w, [1.1, 7.2], .8) : 0; atlas.swim = atlas.blow = k; if (w >= 0) atlas.way = [Math.sin(a) * 2.2, 2.9 + .2 * Math.sin(a * 2), .1 + Math.cos(a) * 1.5, a + Math.PI / 2]; }
      hall.update(dt); for (const one of [ladder, globe, atlas, hearth]) one.update(dt); lamp.show(time); lamp.object.rotation.y = .04 * time;
    },
    reset() { for (const one of [hall, ladder, globe, atlas, hearth]) one.reset(); } };
}

const FILM = {
  end: F.end,
  shots: [
    [F.shut, [-.6, 1.8, 1.6], .25, 5.4, .5], [F.open, [-.2, 1.9, .9], -.15, 3.8, .2], [F.books, [-.2, 4, -2.5], .1, 8.4, .2], [F.yours, [.1, 1.7, .5], .3, 4.5, .5], [F.globe, [-3.05, 1.7, -1.1], .15, 5.2, .6], [F.atlas, [2.75, 1.5, -1.2], .05, 4.9, 1],
    [F.sailor, [3.25, 1.4, -1.2], .05, 3.5, .9], [F.whale, [1.9, 2.1, -.8], -.25, 5.5, .5], [F.laugh, [1.2, 1.9, .3], .15, 5.6, .6], [F.ask, [.1, 1.7, .9], -.3, 4.4, .5], [F.daily, [0, 1.9, .5], .1, 5.6, .7],
  ],
  marks: {
    belle: [{ at: 0, x: -3.4, z: 2.1, yaw: 1.4 }, { at: .5, to: 5.4, x: -.5, z: 1.5, yaw: 1.2 }, { at: F.open, x: -.5, z: 1.1, yaw: .1 }, { at: F.books, x: -.9, z: -.2, yaw: 2.9 }, { at: F.books + 2, yaw: 3.5 }, { at: F.yours, x: -.6, z: .6, yaw: .9 }, { at: F.globe, x: -2.05, z: -.8, yaw: -2.1 }, { at: F.globe + 4, yaw: -.1 }, { at: F.atlas, x: 1.5, z: -.45, yaw: 2 }, { at: F.sailor, x: 2.5, z: -2.3, yaw: .7 }, { at: F.whale, x: 1.3, z: -.3, yaw: .9 }, { at: F.laugh, x: .5, z: .6, yaw: .7 }, { at: F.ask, x: -.65, z: .9, yaw: 1.1 }, { at: F.daily, x: -.75, z: .7, yaw: .7 }],
    beast: [{ at: 0, x: -1.8, z: 1.9, yaw: -1.5 }, { at: .5, to: 5.4, x: 1, z: 1.3, yaw: -1.4 }, { at: F.open, x: .9, z: .5, yaw: -.7 }, { at: F.books, x: .8, z: -.3, yaw: -2.7 }, { at: F.yours, x: .95, z: .3, yaw: -.9 }, { at: F.globe, x: -4.15, z: -1.5, yaw: 1.2 }, { at: F.atlas, x: 3.75, z: -2.4, yaw: -.5 }, { at: F.sailor, x: 4.05, z: -2.4, yaw: -.7 }, { at: F.whale, x: 3.2, z: .1, yaw: -.9 }, { at: F.laugh, x: 2, z: .3, yaw: -.7 }, { at: F.ask, x: .9, z: .7, yaw: -1.1 }, { at: F.daily, x: .8, z: .4, yaw: -.7 }],
  },
  poses: {
    belle: { shut: [[0, F.open + 1.6, .2]], look: [[F.books + 1, F.books + 3.4, 1, .4], [F.books + 3.6, F.books + 6.4, 1, -.4]], gaze: [[F.open + 2.6, F.books, .9, .6], [F.books + .4, F.yours, 1, 1], [F.whale + 1.4, F.laugh, 1, .8], [F.laugh, F.ask, .9, .5], [F.ask, F.end + 1, .9, .3]], gasp: [[F.open + 2, F.open + 5, .8]], wow: [[F.open + 1.8, F.yours + 2], [F.whale + 1, F.whale + 4]], joy: [[F.yours + 2, F.end + 1]], clap: [[F.yours + 3, F.yours + 6, .7], [F.laugh + .6, F.laugh + 3.4, .7]], reach: [[F.globe + .6, F.globe + 2.6, .8, .5]], talk: [[F.globe + 3.4, F.globe + 6.4, .5], [F.sailor + .6, F.sailor + 6.4, .5], [F.whale + .4, F.whale + 2.4, .4], [F.ask + .6, F.ask + 5.4, .5]], lean: [[F.sailor, F.whale - .4, .9, .5], [F.laugh + 3, F.laugh + 6, .8, .3]], point: [[F.whale + .8, F.whale + 4, .9, .7]], plead: [[F.ask + 1, F.ask + 5.6, .9, .7]], read: [[F.daily + .6, F.end + 1, 1]] },
    beast: { talk: [[1, 5, .5], [F.open + .3, F.open + 1.6, .4], [F.yours + .5, F.yours + 4, .5], [F.atlas + .5, F.atlas + 4, .5], [F.daily + .6, F.daily + 3.4, .5]], offer: [[1, 6, 1, .8], [F.open + .4, F.open + 5, .9], [F.yours + .8, F.yours + 4.6, .9, .7]], joy: [[F.yours + 4, F.end + 1]], gaze: [[F.books + 1, F.books + 5, 1, .5], [F.whale + 1.8, F.laugh, 1, .5]], lean: [[F.atlas + 1, F.atlas + 4, 1, .5], [F.sailor, F.whale - .4, .9, .6], [F.laugh + 2, F.laugh + 5, .8, .4]], reach: [[F.atlas + 1, F.atlas + 2.8, .8, .4]], wow: [[F.sailor + 2, F.sailor + 5], [F.whale + 1, F.whale + 4]], clap: [[F.laugh + 1, F.laugh + 4, .7]], bow: [[F.daily + 3, F.daily + 5.4, .8]], nod: [[F.daily + .6, F.daily + 3, .7]] },
  },
  cues: [[.8, 'steps'], [1.2, 'beast'], [3.4, 'steps'], [F.open + .4, 'beast'], [F.open + 2, 'dream'], [F.books + .6, 'glimmer'], [F.yours + .6, 'beast'], [F.yours + 3, 'clap'], [F.globe + 1, 'swirl'], [F.globe + 3.6, 'hello'], [F.atlas + .8, 'beast'], [F.atlas + 1.6, 'book'], [F.atlas + 3.4, 'dream'], [F.sailor + .8, 'hello'], [F.sailor + 4, 'breeze'], [F.whale + .6, 'water'], [F.whale + 2, 'dream'], [F.laugh + .6, 'hello'], [F.laugh + 1.2, 'beast'], [F.laugh + 1.6, 'clap'], [F.ask + .8, 'hello'], [F.daily + .8, 'beast'], [F.daily + 1.4, 'book'], [F.daily + 2.6, 'hug'], [F.whale + 1.2, ({ sparkle }) => sparkle(3.4, 1.7, -1.1, { amount: 16, spread: 1.2, tint: 0xa8e0f0 })]],
  act(t, dt, { set: { ladder, globe, atlas } }) {
    ladder.along = 1.1 * smooth(span(t, [F.books + 1, F.books + 6])); globe.spin = 6.4 * (1 - Math.max(0, 1 - span(t, [F.globe + 1, F.globe + 5.6])) ** 2.2);
    atlas.open = smooth(span(t, [F.atlas + 1.2, F.atlas + 3.4])) * (1 - smooth(span(t, [F.ask, F.ask + 2]))); atlas.rise = smooth(span(t, [F.atlas + 3, F.atlas + 4.8])) * (1 - smooth(span(t, [F.ask - 1.2, F.ask]))); atlas.blow = smooth(span(t, [F.sailor + 3.4, F.sailor + 5.4]));
    const a = 1.9 - 2.6 * smooth(span(t, [F.whale + 2, F.ask - .6])); atlas.swim = hold(t, [F.whale + .8, F.ask - .2], 2.2); atlas.way = [1.3 + 2.1 * Math.sin(a), 3.05, -.9 + 1.3 * Math.cos(a), a - Math.PI / 2];
  },
};

export const createLibraryScene = tools => stage(tools, {
  id: 'a-growing-friendship', hero: 'beast', pose: LIBRARY_POSE, ground: palaceGround, homes: L, view: { turnLimit: .6 }, actors: { belle: { costume: 'castle', carryBook: true } },
  lighting: { sky: 0xe6dcc4, fog: null, hemisphere: [0xfff0d6, 0xb0947c, 2], sun: { color: 0xffe0ae, intensity: 1.6, position: [-5, 12, 9] } },
  shadow: { center: [0, 0], half: 7.5, keep: keepRoom }, build: library, film: FILM,
  wonder: { end: 9, plan: LIBRARY_REPLAY, poses: { belle: { read: [[0, 2.6, 1]], gaze: [[3.4, 7.6, 1, .8]], wow: [[2.8, 5]], joy: [[5, 9]], point: [[3.8, 6, .9, .8]] }, beast: { lean: [[0, 1.8, .8, .5]], gaze: [[2.6, 7, 1, .5]], wow: [[2.2, 4.4]], joy: [[4.4, 9]], clap: [[4.8, 7.4, .7]] } }, cues: [[.3, 'book'], [1.6, 'dream'], [2.6, 'water'], [5, 'beast'], [7.4, 'glimmer'], [2, ({ sparkle }) => sparkle(ATLAS[0] + .4, 1.8, ATLAS[1], { amount: 16, spread: 1.2, tint: 0xa8e0f0 })]] },
  closeUps: { belle: [[-.85, 1.6, .55], .1, 3.4, .5], globe: [[GLOBE[0], 1.5, GLOBE[1]], .3, 3.2, .6], atlas: [[ATLAS[0] + .3, 1.3, ATLAS[1]], -.1, 2.9, 1.2], ladder: [[-4.3, 3, -4.6], .3, 5.5, .3] },
});
