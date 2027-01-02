import { hold, smooth, span } from '../../core/story-timeline.js';
import { ballroom } from './ballroom.js';
import { HOLD } from './characters.js';
import { keepRoom, palaceGround } from './palace.js';
import { stage, wonderPlan } from './stage.js';

// Scene 8, "The Royal Dance": the Beast asks Belle to dance, the stars come down from the ceiling to
// dance with them, and at the window she says that she misses her father. He lets her go. A tap on the
// Beast: one round of the waltz under the stars.
export const DANCE_LAYOUT = Object.freeze({ belle: Object.freeze({ x: -.85, z: .3, yaw: .7 }), beast: Object.freeze({ x: .85, z: .1, yaw: -.7 }) });
export const DANCE_POSE = Object.freeze({ position: [.2, 3.2, 7.6], target: [0, 1.6, 0] });
export const DANCE_FILM = Object.freeze({ coat: 0, gown: 7, ask: 14, yes: 21, round: 28, toes: 36, stars: 43, moon: 50, miss: 57, go: 64, leave: 73, end: 80 });
const F = DANCE_FILM, L = DANCE_LAYOUT, TAU = Math.PI * 2;
export const DANCE_REPLAY = wonderPlan(11, { t: 1.8, look: [0, 1.7, 0], angle: -.12, distance: 5.4, height: .8 }, { t: 5.4, look: [0, 2, 0], angle: .18, distance: 6.3, height: .9 }, { t: 9.4, look: [0, 1.7, .1], angle: 0, distance: 5.5, height: .8 });

/** Puts the pair in each other's arms round [x, z]; `a` is where he stands seen from the middle. */
function waltz({ belle, beast }, x, z, a) { const r = HOLD / 2, c = Math.cos(a) * r, s = Math.sin(a) * r; Object.assign(beast.travel, { x: x + c, z: z + s, yaw: Math.atan2(-c, -s) }); Object.assign(belle.travel, { x: x - c, z: z - s, yaw: Math.atan2(c, s) }); }
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;

const FILM = {
  end: F.end, hidden: { belle: [[0, F.gown]] },
  shots: [
    [F.coat, [.1, 2.9, -.4], .15, 7.8, .2], [F.gown, [-.6, 1.8, -.6], -.3, 5.2, .5], [F.ask, [0, 1.7, .2], .25, 4.6, .5], [F.yes, [0, 1.7, .1], -.2, 4.3, .5], [F.round, [0, 2, -.5], .1, 7.2, 1], [F.toes, [0, 1.6, -.5], -.3, 6, .4], [F.stars, [0, 2.4, -.5], .2, 7.3, .6],
    [F.moon, [0, 2.3, -4], .28, 5.4, .1], [F.miss, [0, 1.7, -2.6], -.2, 4.2, .4], [F.go, [0, 1.7, -2.5], .25, 4.1, .4], [F.leave, [-.5, 1.9, 0], -.1, 6.3, .5],
  ],
  marks: {
    belle: [{ at: 0, x: -5.3, z: .6, yaw: 1.5 }, { at: F.gown, x: -3.6, z: -2, yaw: 1.2 }, { at: F.gown + .2, to: F.gown + 5, x: -1.2, z: -.2, yaw: 1 }, { at: F.ask, x: -1, z: .25, yaw: 1.3 }, { at: F.yes, x: -1, z: 0, yaw: 1.57 }, { at: F.yes + 3, to: F.yes + 5, x: -HOLD / 2, z: 0, yaw: 1.57 }, { at: F.moon, x: -.62, z: -3.9, yaw: -2.9 }, { at: F.miss, x: -.6, z: -2.9, yaw: .5 }, { at: F.go, x: -.6, z: -2.7, yaw: 1.3 }, { at: F.leave, x: -.7, z: -.4, yaw: .7 }, { at: F.leave + 2.6, to: F.leave + 7, x: -4.3, z: 2.4, yaw: -.9 }],
    beast: [{ at: 0, x: 1.6, z: -3.4, yaw: -.3 }, { at: .8, to: 6, x: .5, z: -.2, yaw: 0 }, { at: F.gown, x: .8, z: -.5, yaw: -1.2 }, { at: F.ask, x: .85, z: .1, yaw: -1.45 }, { at: F.yes, x: HOLD / 2, z: 0, yaw: -1.57 }, { at: F.moon, x: .75, z: -3.8, yaw: -2.6 }, { at: F.moon + 3, yaw: -1.9 }, { at: F.miss, x: .7, z: -2.8, yaw: -1.1 }, { at: F.go, x: .65, z: -2.7, yaw: -1.3 }, { at: F.leave, x: .7, z: -.3, yaw: -.9 }, { at: F.leave + 3.4, yaw: -1.1 }],
  },
  poses: {
    belle: { curtsy: [[F.gown + 5, F.gown + 6.8, .7], [F.yes + .6, F.yes + 2.8, .8]], gaze: [[F.gown, F.ask, .8, .3], [F.ask, F.round + 22, .8, .35], [F.moon + .4, F.miss, 1, .8], [F.go, F.end, .9, .35]], wow: [[F.stars + 1, F.stars + 5]], joy: [[F.gown, F.moon]], talk: [[F.yes + .6, F.yes + 2.4, .4], [F.miss + 1, F.miss + 5.6, .5]], follow: [[F.yes + 4.6, F.moon, .9]], sad: [[F.moon + 3, F.leave]], droop: [[F.miss + .4, F.miss + 6, 1.2, .35]], plead: [[F.go + 4.6, F.leave, .9, .8]], wave: [[F.leave + 4, F.end + 1, .7]], nod: [[F.leave + .6, F.leave + 2.2, .5]] },
    beast: { look: [[2, 5, .9, .4]], joy: [[F.gown + 2, F.moon]], wow: [[F.gown + .6, F.gown + 3.4], [F.stars + 1.4, F.stars + 5]], bow: [[F.ask + .8, F.ask + 3.2, .8], [F.gown + 4.8, F.gown + 6.6, .7, .6], [F.toes + .4, F.toes + 6.4, 1, .8]], talk: [[F.ask + 2.8, F.ask + 5.4, .5], [F.go + .6, F.go + 7, .5]], offer: [[F.ask + 2.6, F.yes + 3.4, 1]], lead: [[F.yes + 4.6, F.moon, .9]], sad: [[F.miss + 4, F.end + 1]], lean: [[F.miss + 1.4, F.go + 6, 1, .4]], show: [[F.go + 1, F.go + 4.4, .9, .7]], nod: [[F.go + 5, F.go + 7, .7]], wave: [[F.leave + 3, F.leave + 5.8, .8]], droop: [[F.leave + 5.6, F.end + 1, .9, .5]] },
  },
  cues: [[1, 'steps'], [2, 'dream'], [F.gown + .8, 'glimmer'], [F.gown + 5, 'curtsy'], [F.ask + 1, 'beast'], [F.yes + .8, 'hello'], [F.yes + 4.4, 'hug'], [F.round + .6, 'dream'], [F.round + 3, 'swirl'], [F.toes + 1, 'steps'], [F.toes + 3, 'dream'], [F.stars + .8, 'glimmer'], [F.stars + 2.2, 'swirl'], [F.stars + 4.4, 'dream'], [F.moon + 1, 'owl'], [F.miss + .8, 'sigh'], [F.go + .8, 'beast'], [F.go + 4.4, 'hug'], [F.leave + 2.8, 'steps'], [F.leave + 4.4, 'sigh']],
  act(t, dt, { set, actors }) {
    set.music.play = hold(t, [F.yes + 3, F.moon], 1.6); set.come = hold(t, [F.stars + .2, F.moon - .1], 2.6);
    if (t < F.round || t >= F.moon) { set.at = [0, 0]; return; }
    const u = smooth(span(t, [F.round, F.moon + .6])), v = TAU * u, x = 1.25 * Math.sin(v), z = -.7 + .7 * Math.cos(v); waltz(actors, x, z, 3 * TAU * u); set.at = [x, z];
  },
};

export const createDanceScene = tools => stage(tools, {
  id: 'the-royal-dance', hero: 'beast', pose: DANCE_POSE, ground: palaceGround, homes: L, view: { turnLimit: .55 }, actors: { belle: { costume: 'ball' }, beast: { costume: 'ceremonial' } },
  lighting: { sky: 0x3a4778, fog: null, hemisphere: [0xffeedd, 0x8c88b8, 1.9], sun: { color: 0xffe2b0, intensity: 1.6, position: [4, 13, 8] } },
  shadow: { center: [0, 0], half: 7.5, keep: keepRoom }, build: ({ THREE, scene, kit, sound }) => ballroom(THREE, scene, kit, sound), film: FILM,
  idle({ set }) { set.come = 0; set.at = [0, 0]; set.music.play = 0; },
  wonder: { end: 11, plan: DANCE_REPLAY, poses: { beast: { bow: [[.1, 1.2, .5]], lead: [[1.4, 9.2, .8]], joy: [[0, 11]] }, belle: { curtsy: [[.1, 1.2, .5]], follow: [[1.4, 9.2, .8]], gaze: [[1.6, 9.2, .8, .35]], joy: [[0, 11]] } },
    act(w, dt, { set, actors }) {
      const near = smooth((w - 1) / 1.1) * (1 - smooth((w - 9.3) / 1.3)), a = TAU * smooth((w - 2) / 7), from = [actors.belle, actors.beast].map(({ travel: { x, z, yaw } }) => ({ x, z, yaw })); waltz(actors, 0, .2, a);
      [actors.belle, actors.beast].forEach(({ travel }, i) => { travel.x = from[i].x + (travel.x - from[i].x) * near; travel.z = from[i].z + (travel.z - from[i].z) * near; travel.yaw = turnTo(from[i].yaw, travel.yaw, near); });
      set.come = hold(w, [2.2, 7.4], 2); set.at = [0, .2]; set.music.play = hold(w, [1, 9], 1);
    },
    cues: [[.3, 'curtsy'], [1.6, 'dream'], [3, 'glimmer'], [5, 'dream'], [7.4, 'swirl'], [9.4, 'curtsy']] },
  closeUps: { belle: [[-.85, 1.6, .3], .1, 3.5, .5], wheel: [[0, 6.2, -.6], 0, 6, -1.6], musicians: [[-4.2, 1.6, -3.3], .5, 4, .6] },
});
