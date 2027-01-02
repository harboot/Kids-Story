import { hold, smooth, span } from '../../core/story-timeline.js';
import { createFireflies } from './fireflies.js';
import { GARDEN, createRoseGarden, gardenGround } from './garden.js';
import { createSky } from './sky.js';
import { stage, wonderPlan } from './stage.js';

// Scene 9, "The Last Petal": Belle keeps her promise and hurries back through the evening garden. The
// Beast is weak beside the enchanted rose; the last petal falls, she says that she loves him, and one
// golden light after another begins to shine. A tap on the Beast: the lights draw a rose above them.
export const PETAL_LAYOUT = Object.freeze({ belle: Object.freeze({ x: -.55, z: .25, yaw: 1 }), beast: Object.freeze({ x: .8, z: -.1, yaw: -.6 }) });
export const PETAL_POSE = Object.freeze({ position: [.4, 3.1, 7.2], target: [0, 1.5, -.1] });
export const PETAL_FILM = Object.freeze({ back: 0, promise: 7, call: 14, found: 21, whisper: 28, friend: 35, fall: 42, love: 50, still: 57, light: 64, glow: 71, end: 79 });
const F = PETAL_FILM, L = PETAL_LAYOUT, [RX, RZ] = GARDEN.rose, WEAK = { x: 1.45, z: -1.75 }, CARE = { x: .62, z: -1.35 };
export const PETAL_REPLAY = wonderPlan(8.6, { t: 1.8, look: [.1, 1.8, 0], angle: -.1, distance: 5.2, height: .8 }, { t: 5, look: [.1, 2.3, 0], angle: .12, distance: 6.2, height: .6 }, { t: 7.2, look: [.1, 1.8, 0], angle: 0, distance: 5.3, height: .8 });

function createEvening(ctx) {
  const { THREE, scene, sun } = ctx, sky = createSky(THREE, scene, { top: 0x4a5f9c, horizon: 0xf6b392, below: 0x8a88a8, cloud: 0xe9b0ae, sun: { direction: [-.6, .16, -.66], color: 0xffd9a0, glow: 0xff9a6a, size: 6 } });
  const garden = createRoseGarden(ctx, { season: 'evening', petals: 1 }), lights = createFireflies(THREE, scene, { count: 90, reach: 12 }), all = lights.object.count, bright = sun.intensity; lights.object.name = 'Golden glimmer';
  return { garden, lights, shown: 0, gather: 0, draw: 0, targets: garden.targets,
    update(dt, { t, w }) {
      if (t < 0) { garden.rose.fall = garden.rose.wilt = 0; garden.rose.glow = w >= 0 ? hold(w, [.6, 6.6], 1) : 0; garden.open = 0; garden.shine = .5; this.shown = w >= 0 ? hold(w, [.3, 7], 1.2) : 0; this.gather = 1; this.draw = w >= 0 ? hold(w, [2, 6.4], 1.5) : 0; sun.intensity = bright; }
      const count = Math.round(all * this.shown); lights.object.visible = count > 0; lights.object.count = Math.max(1, count); const film = t >= 0;
      lights.show(dt, { at: [film ? 1.05 : .12, 1.5, film ? -1.5 : 0], gather: this.gather, rose: this.draw, spot: [film ? 1.05 : .12, 3.5, film ? -1.6 : -.3] }); garden.update(dt); sky.update(dt);
    },
    reset() { this.shown = this.gather = this.draw = 0; garden.reset(); sky.reset(); sun.intensity = bright; } };
}

const FILM = {
  end: F.end, hidden: { beast: [[0, F.found]] },
  shots: [
    [F.back, [0, 2.2, -8.8], .42, 7.2, 1.2], [F.promise, [RX, 1.5, RZ], .35, 3.1, .5], [F.call, [-.4, 1.7, .6], -.25, 4.9, .7], [F.found, [1, 1.5, -2], -.3, 4.3, .8], [F.whisper, [1.25, 1.35, -1.7], .3, 3.5, .5], [F.friend, [1, 1.35, -1.5], -.15, 3.7, .6],
    [F.fall, [RX + .15, 1.4, RZ], -.85, 2.4, .5], [F.love, [1, 1.4, -1.5], .2, 3.9, .5], [F.still, [.7, 1.8, -1.8], -.1, 6, 1.1], [F.light, [1.05, 1.7, -1.6], .2, 4.6, .6], [F.glow, [.9, 2.3, -1.7], -.05, 6.4, .7],
  ],
  marks: {
    belle: [{ at: 0, x: 0, z: -14.6, yaw: 0 }, { at: .8, to: 6.9, x: .2, z: -6.3, yaw: 0 }, { at: F.promise, x: -1.5, z: -3.1, yaw: 1.4 }, { at: F.call, x: -1.5, z: -.6, yaw: .3 }, { at: F.call + .2, to: F.call + 2.6, x: -.5, z: .8, yaw: 0 }, { at: F.call + 3, yaw: -.9 }, { at: F.call + 5, yaw: 1.2 }, { at: F.found, x: -1.1, z: .2, yaw: 2.1 }, { at: F.found + 3.2, to: F.found + 6, x: .2, z: -1, yaw: 1.9 }, { at: F.whisper, ...CARE, yaw: 2 }, { at: F.friend, ...CARE, yaw: 2 }, { at: F.love, ...CARE, yaw: 2 }, { at: F.glow + 1, yaw: 1.2 }],
    beast: [{ at: 0, ...WEAK, yaw: -.9 }, { at: F.found, ...WEAK, yaw: -.5 }, { at: F.whisper, ...WEAK, yaw: -.9 }, { at: F.glow + 1, yaw: -.7 }],
  },
  poses: {
    belle: { plead: [[F.promise, F.call], [F.love + .4, F.love + 6, 1, .8]], wow: [[F.found + .8, F.found + 4], [F.fall, F.love], [F.light + 1, F.end + 1]], gasp: [[F.found + .6, F.found + 3, .6]], wave: [[F.call + 2.8, F.call + 5, .7]], talk: [[F.call + 2.6, F.call + 5.4, .4], [F.friend + .6, F.friend + 5.6, .5], [F.love + .8, F.love + 5.6, .5]], look: [[F.call + 3, F.call + 4.6, .7, .5], [F.call + 4.8, F.call + 6.6, .7, -.5]], kneel: [[F.whisper - 2, F.end + 2, 1.2]], offer: [[F.whisper + 1, F.friend + 5.6, 1, .8]], lean: [[F.whisper, F.light, 1, .3]], sad: [[F.found + 3, F.light]], droop: [[F.love + 6, F.light + .6, .9, .7]], gaze: [[F.light + 1.4, F.end + 2, 1, .6]], joy: [[F.glow + 1, F.end + 1]] },
    beast: { kneel: [[F.found - 2, F.end + 2, 1, .9]], weak: [[F.found - 2, F.light + 3, 1.6]], sad: [[F.found, F.whisper + 4]], talk: [[F.whisper + 1.4, F.whisper + 4.6, .4]], look: [[F.whisper + .6, F.whisper + 5, 1, .3]], joy: [[F.whisper + 4, F.fall]], nod: [[F.friend + 4, F.friend + 6, .7, .6]], droop: [[F.fall, F.light + 2, 1.5, .8]], gaze: [[F.glow + 1, F.end + 2, 1.4, .5]], wow: [[F.glow + 1.4, F.end + 1]] },
  },
  cues: [[.6, 'door'], [1.6, 'steps'], [3.6, 'steps'], [F.promise + 1, 'glimmer'], [F.call + .4, 'steps'], [F.call + 2.8, 'hello'], [F.call + 5, 'wind'], [F.found + .8, 'sigh'], [F.found + 3.4, 'steps'], [F.whisper + 1.4, 'beast'], [F.friend + .8, 'hello'], [F.friend + 3, 'hug'], [F.fall + 1.4, 'dew'], [F.fall + 5.2, 'sigh'], [F.love + .8, 'hello'], [F.love + 2.6, 'hug'], [F.still + 1, 'wind'], [F.light + .8, 'dew'], [F.light + 2.6, 'glimmer'], [F.light + 4.4, 'glimmer'], [F.glow + .8, 'dream'], [F.glow + 3.4, 'swirl']],
  act(t, dt, { set, sun }) {
    const { garden } = set, gone = smooth(span(t, [F.fall + 1, F.fall + 5.4]));
    garden.open = t < F.promise ? smooth(span(t, [0, 2])) : 0; garden.shine = .5 * (1 - gone) + .5 * smooth(span(t, [F.glow, F.glow + 4])); garden.rose.fall = gone; garden.rose.wilt = .6 * smooth(span(t, [F.fall + 3, F.love])); garden.rose.glow = .8 * hold(t, [F.promise, F.fall + .6], 1);
    sun.intensity = 1.9 - .8 * hold(t, [F.fall + 3, F.light + 1], 2.5);
    set.shown = .12 * smooth(span(t, [F.light + .4, F.light + 3])) + .88 * smooth(span(t, [F.light + 3, F.glow + 4])); set.gather = 1; set.draw = smooth(span(t, [F.glow + 1, F.glow + 5]));
  },
};

export const createPetalScene = tools => stage(tools, {
  id: 'the-last-petal', hero: 'beast', pose: PETAL_POSE, ground: gardenGround, homes: L, actors: { belle: { costume: 'travel' } },
  lighting: { sky: 0xb9a6bc, fog: [36, 108], fogColor: 0xe0b0a8, hemisphere: [0xffe6dc, 0x8a86a8, 1.85], sun: { color: 0xffc49a, intensity: 1.9, position: [-8, 9, 7] } },
  shadow: { center: [0, -.8], half: 8.5 }, build: createEvening, film: FILM,
  wonder: { end: 8.6, plan: PETAL_REPLAY, poses: { beast: { weak: [[0, 1.6, 1, .5]], bow: [[.2, 1.6, .7]], gaze: [[2.2, 7, 1.1, .6]], wow: [[2, 4.4]], joy: [[4.4, 8.6]] }, belle: { clap: [[4.4, 7, .7]], gaze: [[1.8, 7, 1, .7]], wow: [[1.6, 4.2]], joy: [[4, 8.6]] } }, cues: [[.3, 'beast'], [.8, 'glimmer'], [2.4, 'dream'], [5, 'hug']] },
  closeUps: { belle: [[-.55, 1.6, .25], .1, 3.5, .5], rose: [[RX, 1.45, RZ], .25, 2.7, .5], castle: [[-5, 7, -18], .1, 14, -2.2], 'estate-gate': [[0, 2.6, -10], .1, 7.5, -.2] },
});
