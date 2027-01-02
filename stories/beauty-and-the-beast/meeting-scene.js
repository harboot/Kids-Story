import { hold, smooth, span } from '../../core/story-timeline.js';
import { createEstateGate, gateGround } from './estate-gate.js';
import { createCutRose } from './roses.js';
import { createSky } from './sky.js';
import { stage, wonderPlan } from './stage.js';
import { createSwallows } from './swallows.js';

// Scene 4, "Belle Meets the Beast": Belle comes back with her father to the outer gate. She is not
// afraid to look at the Beast, and chooses to stay so that her father may go home. A tap on the
// Beast: he bows and gives her a rose; the swallows wheel round them.
export { gateGround };
export const MEETING_LAYOUT = Object.freeze({ father: Object.freeze({ x: -1.75, z: 1.3, yaw: 1.9 }), belle: Object.freeze({ x: -.5, z: .6, yaw: 1.35 }), beast: Object.freeze({ x: 1.2, z: 0, yaw: -.85 }) });
export const MEETING_POSE = Object.freeze({ position: [.5, 3.4, 7.4], target: [0, 1.4, 0] });
export const MEETING_FILM = Object.freeze({ road: 0, gate: 7, beast: 14, promise: 21, look: 28, eyes: 35, offer: 42, softly: 50, goodbye: 57, home: 64, walk: 71, end: 79 });
const F = MEETING_FILM, L = MEETING_LAYOUT;
export const MEETING_REPLAY = wonderPlan(7.6, { t: 1.5, look: [.4, 1.7, .3], angle: .1, distance: 4.9, height: .7 }, { t: 4.4, look: [.35, 1.6, .35], angle: -.12, distance: 4.2, height: .6 }, { t: 6.3, look: [.3, 1.7, .3], angle: .1, distance: 4.9, height: .8 });

function createMeeting(ctx) {
  const { THREE, scene, sound, actors } = ctx, sky = createSky(THREE, scene, { top: 0x5fa8dc, horizon: 0xf4ede0, sun: { direction: [-.62, .5, -.55], color: 0xfff6d8, glow: 0xffe6ae, size: 5 } });
  const estate = createEstateGate(ctx), swallows = createSwallows(THREE, scene, sound, { center: [0, 6.2, -3.4] }), rose = createCutRose(THREE, scene, 'Beast’s rose'), at = new THREE.Vector3(), turn = new THREE.Euler();
  return { estate, swallows, targets: [...estate.targets, swallows.target],
    update(dt, { w }) {
      estate.update(dt); sky.update(dt); swallows.low = w >= 0 ? hold(w, [2, 6], 1.2) : 0; swallows.update(dt);
      const k = w >= 0 ? hold(w, [1.9, 7], .5) : 0, given = smooth(span(w, [3.8, 4.8])); rose.visible = k > .01; if (!rose.visible) return;
      const from = actors.beast.rig.sockets.get('leftHand'), to = actors.belle.rig.sockets.get('leftHand'); for (const hand of [from, to]) hand.updateWorldMatrix(true, false); from.getWorldPosition(rose.position); rose.position.lerp(to.getWorldPosition(at), given); rose.scale.setScalar(k * 1.15); rose.quaternion.setFromEuler(turn.set(.2, .4, .15));
    },
    reset() { estate.reset(); swallows.reset(); sky.reset(); } };
}

const FILM = {
  end: F.end, hidden: { beast: [[0, F.gate + 5]], father: [[F.walk, F.end + 9]] },
  shots: [
    [F.road, [-.3, 1.4, 4.4], 2.95, 5.8, .8], [F.gate, [0, 2.6, -3.6], .14, 10.5, .2], [F.beast, [.15, 2, -4.6], .22, 6.8, .3], [F.promise, [-.15, 1.6, .3], .1, 5.9, .7], [F.look, [-.35, 1.85, .75], .75, 3.3, .2], [F.eyes, [1.2, 2.3, .05], -.35, 3.1, -.15],
    [F.offer, [.42, 1.65, .3], .22, 4.9, .6], [F.softly, [.8, 1.9, .2], -.42, 4.2, .4], [F.goodbye, [-1, 1.5, 1.1], .2, 3.9, .6], [F.home, [-.45, 1.45, 3.2], 2.75, 5.2, .7], [F.walk, [0, 2.3, -2.6], .1, 8.6, .5],
  ],
  marks: {
    belle: [{ at: 0, x: .25, z: 10.4, yaw: Math.PI }, { at: .1, to: 7.1, x: .2, z: 4, yaw: Math.PI }, { at: F.gate, x: .15, z: 4.4, yaw: Math.PI }, { at: F.gate + .1, to: F.gate + 4.6, x: .2, z: .3, yaw: 3 }, { at: F.promise, x: -1.65, z: 1.25, yaw: 1.95 }, { at: F.look, x: -.45, z: .7, yaw: 1.75 }, { at: F.offer, ...L.belle, yaw: 1.85 }, { at: F.softly, ...L.belle, yaw: 1.85 }, { at: F.goodbye, x: -.5, z: .95, yaw: .6 }, { at: F.goodbye + 2.2, to: F.goodbye + 3.6, x: -.78, z: 1.12, yaw: -1.35 }, { at: F.home, x: -.7, z: 1.1, yaw: -.1 }, { at: F.walk, x: -.45, z: .8, yaw: 2 }, { at: F.walk + 1.9, to: F.end + .8, x: -.55, z: -6.4, yaw: Math.PI }],
    father: [{ at: 0, x: -.95, z: 10.6, yaw: Math.PI }, { at: .1, to: 7.1, x: -1, z: 4.2, yaw: Math.PI }, { at: F.gate, x: -1.05, z: 4.6, yaw: Math.PI }, { at: F.gate + .1, to: F.gate + 4.6, x: -.9, z: .5, yaw: 3 }, { at: F.promise, x: -1.2, z: 1, yaw: 1.9 }, { at: F.promise + .3, to: F.promise + 1.8, x: -.45, z: .65, yaw: 1.9 }, { at: F.look, ...L.father }, { at: F.goodbye, x: -1.5, z: 1.25, yaw: 1.75 }, { at: F.home, x: -1.1, z: 2.3, yaw: 0 }, { at: F.home + .1, to: F.home + 4, x: -.4, z: 6, yaw: -2.9 }],
    beast: [{ at: 0, x: .1, z: -13, yaw: 0 }, { at: F.gate + 5.1, to: F.beast + 6.3, x: .7, z: -4.6, yaw: -.1 }, { at: F.promise, ...L.beast, yaw: -1.15 }, { at: F.eyes, ...L.beast, yaw: -.75 }, { at: F.eyes + 3, yaw: -.1 }, { at: F.eyes + 5.4, yaw: -.8 }, { at: F.offer, ...L.beast, yaw: -1.2 }, { at: F.goodbye, ...L.beast, yaw: -.9 }, { at: F.home, x: 2.9, z: .3, yaw: -.5 }, { at: F.walk, x: .75, z: .6, yaw: -1.6 }, { at: F.walk + 1.9, to: F.end + .8, x: .65, z: -6.6, yaw: Math.PI }],
  },
  poses: {
    belle: { look: [[.8, 5, 1, .55], [F.walk + 3, F.end, .9, -.4]], talk: [[1, 3.6, .5], [F.offer + .5, F.offer + 6.4, .5], [F.goodbye + .3, F.goodbye + 2, .4]], gaze: [[F.gate + 2, F.beast + 6, 1, .4], [F.look + .8, F.offer, 1, .45], [F.offer, F.goodbye, .8, .3]], wow: [[F.beast + 2, F.beast + 5]], gasp: [[F.beast + 2, F.beast + 4.6, .8]], plead: [[F.look + 3, F.look + 6.6, .9], [F.offer + 4, F.offer + 7.4, .8]], curtsy: [[F.offer + .5, F.offer + 2.5, .8, .9]], offer: [[F.offer + 2.6, F.offer + 4.6, .8, .6]], nod: [[F.softly + 4.6, F.softly + 6.6, .7]], hug: [[F.goodbye + 2.9, F.goodbye + 6.8, .8]], wave: [[F.home + 1, F.walk, .8]], joy: [[F.look + 3, F.end + 1]] },
    father: { look: [[.8, 5, 1, -.5]], sad: [[0, F.end]], talk: [[3.6, 6.4, .5], [F.promise + 1.9, F.promise + 6, .5], [F.home + 4.4, F.home + 6.6, .5]], bow: [[F.promise + 2, F.promise + 5, .9]], offer: [[F.promise + 2.2, F.promise + 5.6, .9, .7]], gasp: [[F.beast + 1.6, F.beast + 5, .8], [F.offer + 4, F.offer + 7, .8]], plead: [[F.softly + 1, F.goodbye, .8]], hug: [[F.goodbye + 2.9, F.goodbye + 6.8, .8]], wave: [[F.home + 4, F.walk, .8]] },
    beast: { sad: [[F.eyes, F.offer], [F.softly, F.goodbye]], cross: [[F.beast, F.look]], look: [[F.eyes + 1, F.eyes + 4, 1, .4], [F.walk + 3, F.end, .9, .35]], droop: [[F.eyes + 2, F.eyes + 5.4, 1.2, .35]], wow: [[F.offer + 4, F.offer + 7]], talk: [[F.softly + .5, F.softly + 5, .5]], plead: [[F.softly + 1, F.softly + 5.4, .9, .8]], bow: [[F.promise + 4, F.promise + 6.4, .9, .5], [F.softly + 1, F.softly + 5, 1, .5]], bend: [[F.walk + .2, F.walk + 2, .7, .7]], offer: [[F.walk + 1.4, F.walk + 3.4, .7, .7]], joy: [[F.walk, F.end + 1]] },
  },
  cues: [[.5, 'steps'], [1.2, 'hello'], [3.8, 'father'], [F.gate + .6, 'bird'], [F.gate + 4.4, 'door'], [F.beast + .5, 'thump'], [F.beast + 2.6, 'thump'], [F.beast + 4.6, 'thump'], [F.promise + 2, 'father'], [F.look + 1, 'dream'], [F.eyes + 2, 'sigh'], [F.offer + .6, 'hello'], [F.softly + .6, 'beast'], [F.goodbye + .4, 'hello'], [F.goodbye + 3.2, 'hug'], [F.home + 4.2, 'father'], [F.home + 1.2, 'hello'], [F.walk + .3, 'beast'], [F.walk + 2.4, 'steps'], [F.walk + 3, ({ set }) => set.swallows.target.onTap()]],
  act(t, dt, { set }) { set.estate.open = Math.max(smooth(span(t, [F.gate + 4, F.beast + 1])) * .98, 0); set.estate.keep.light(0); },
};

export const createMeetingScene = tools => stage(tools, {
  id: 'belle-meets-the-beast', hero: 'beast', pose: MEETING_POSE, ground: gateGround, homes: L, actors: { belle: { costume: 'travel' } },
  lighting: { sky: 0xcfe6ee, fog: [46, 124], fogColor: 0xe6eee6, hemisphere: [0xfff2de, 0x8fa78a, 1.95], sun: { color: 0xffe2b6, intensity: 2, position: [-9, 12, 8] } },
  shadow: { center: [0, -.8], half: 8.5 },
  build: createMeeting, film: FILM,
  wonder: { end: 7.6, plan: MEETING_REPLAY, poses: { beast: { bend: [[.2, 2, .7]], show: [[1.5, 3.2, .7, .6]], offer: [[2.4, 5, .8]], joy: [[0, 7.6]], plead: [[5.4, 7.3, .7]] }, belle: { wow: [[1.9, 3.6]], offer: [[3.2, 7, .8, .9]], curtsy: [[4.8, 6.8, .8]], joy: [[2, 7.6]] }, father: { clap: [[4, 6.6, .7]], joy: [[3, 7.6]] } }, cues: [[.3, 'beast'], [1.9, 'swirl'], [2.2, 'bird'], [4.8, 'curtsy'], [4.6, ({ sparkle }) => sparkle(.1, 1.7, .6, { amount: 12, spread: .5, tint: 0xffc0c8 })]] },
  closeUps: { father: [[-1.75, 1.4, 1.3], .2, 3.3, .6], belle: [[-.5, 1.6, .6], .2, 3.4, .5], 'estate-gate': [[0, 3.2, -4], .1, 8.6, .2], 'road-lantern': [[-4.1, 2, 2.2], .5, 3.4, .5], castle: [[0, 8, -34], .05, 24, -3.4, { stay: 2.8 }], swallows: [[0, 5.8, -3.4], .15, 7.5, -1.6] },
});
