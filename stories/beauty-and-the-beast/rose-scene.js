import { hold, smooth, span } from '../../core/story-timeline.js';
import { GARDEN, createRoseGarden, gardenGround } from './garden.js';
import { morningWildlife } from './morning-wildlife.js';
import { createCutRose, createPetalWhirl } from './roses.js';
import { createSky } from './sky.js';
import { stage, wonderPlan } from './stage.js';

// Scene 3, "The Forbidden Rose": Father finds the rose garden in the morning and picks one rose for
// Belle. Heavy steps, the gate opens, and there is the Beast. He is cross, then thoughtful: a gift for
// a daughter. A tap on the Beast: he bows and the enchanted rose sends its petals round him.
export { gardenGround };
export const ROSE_POSE = Object.freeze({ position: [.4, 3.3, 7.3], target: [0, 1.3, 0] });
export const ROSE_LAYOUT = Object.freeze({ father: Object.freeze({ x: -.95, z: .75, yaw: .75 }), beast: Object.freeze({ x: 1.05, z: .1, yaw: -.55 }) });
export const ROSE_FILM = Object.freeze({ morning: 0, birds: 7, idea: 14, pick: 21, steps: 28, roar: 36, sorry: 43, think: 50, home: 57, leave: 64, alone: 70, end: 77 });
const F = ROSE_FILM, L = ROSE_LAYOUT, BLOOM = [-1.72, 1.36, .5];
export const ROSE_REPLAY = wonderPlan(7.4, { t: 1.5, look: [.9, 1.65, .1], angle: .05, distance: 4.4, height: .8 }, { t: 4.4, look: [.9, 1.55, .1], angle: -.25, distance: 4.9, height: .9 }, { t: 6.1, look: [.8, 1.6, .1], angle: 0, distance: 4.6, height: .9 });

function createMorning(ctx) {
  const { THREE, scene, kit, sound, actors } = ctx, sky = createSky(THREE, scene, { top: 0x66aee0, horizon: 0xfbe8cf, sun: { direction: [-.7, .34, -.5], color: 0xfff3cc, glow: 0xffdf9c, size: 5 } });
  const garden = createRoseGarden(ctx, { season: 'morning' }), life = morningWildlife(THREE, scene, kit, sound), gift = createCutRose(THREE, scene), whirl = createPetalWhirl(THREE, scene);
  const grown = new THREE.Vector3(...BLOOM), hand = new THREE.Vector3(), still = new THREE.Quaternion().setFromEuler(new THREE.Euler(.35, 0, -.3)), held = new THREE.Quaternion();
  return { garden, gift, picked: 0, targets: [...garden.targets, ...life.targets],
    update(dt, { t, w, time }) {
      garden.rose.glow = w >= 0 ? hold(w, [.6, 5.6], 1.1) : t >= 0 ? .8 * hold(t, [F.think, F.home + 5], 1.5) : 0;
      garden.update(dt); life.update(dt, t >= 0 ? t : time, t >= 0); sky.update(dt); whirl.show(w >= 0 ? hold(w, [1.2, 5.2], 1.2) : 0, L.beast.x, L.beast.z, time);
      const k = t >= 0 ? this.picked : 0; gift.position.copy(grown); gift.quaternion.copy(still);
      if (k > 0) { const socket = actors.father.rig.sockets.get('leftHand'); socket.updateWorldMatrix(true, false); socket.getWorldPosition(hand); gift.position.lerp(hand, k); gift.quaternion.slerp(held.setFromEuler(new THREE.Euler(.25, actors.father.object.rotation.y, 0)), k); }
      gift.visible = actors.father.object.visible || k === 0;
    },
    reset() { this.picked = 0; garden.reset(); life.reset(); sky.reset(); } };
}

const FILM = {
  end: F.end, hidden: { beast: [[0, F.steps + .3]], father: [[F.alone, F.end + 9]] },
  shots: [
    [F.morning, [-.5, 1.4, .4], .28, 7.4, 1.7], [F.birds, [-2.7, 1.55, -.3], .32, 4.9, .6], [F.idea, [-1.3, 1.45, .6], .25, 3.8, .6], [F.pick, [-1.45, 1.35, .55], .5, 2.9, .55],
    [F.steps, [0, 1.9, -4.8], .1, 9, .7], [F.roar, [1, 1.95, 0], -.5, 4.1, .2], [F.sorry, [-.7, 1.35, .6], .55, 3.9, .5], [F.think, [1.05, 1.95, -.4], -.22, 4, .5], [F.home, [.15, 1.6, .3], .12, 5, .8], [F.leave, [-.1, 1.5, 1.3], .3, 6.4, 1.2], [F.alone, [.85, 1.9, .1], .2, 4.1, .4],
  ],
  marks: {
    father: [{ at: 0, x: -3.6, z: 4.6, yaw: 2.4 }, { at: .1, to: 6.6, x: -.9, z: 1.3, yaw: 2.9 }, { at: F.birds, x: -1.3, z: .9, yaw: -2.6 }, { at: F.birds + 3, yaw: -1.2 }, { at: F.idea, x: -1, z: .85, yaw: -.9 }, { at: F.idea + 3.4, yaw: .3 }, { at: F.pick, x: -.95, z: .75, yaw: -1.5 }, { at: F.pick + 3.6, yaw: -.4 }, { at: F.steps, x: -1, z: .8, yaw: -.3 }, { at: F.steps + 1.2, yaw: 2.6 }, { at: F.roar, ...L.father, yaw: 1.9 }, { at: F.sorry, ...L.father, yaw: 1.75 }, { at: F.home, ...L.father, yaw: 1.75 }, { at: F.leave + 1.6, to: F.alone + 2, x: -.3, z: 5.6, yaw: 0 }],
    beast: [{ at: 0, x: 0, z: -13.4, yaw: 0 }, { at: F.steps + .3, to: F.steps + 7.9, x: 1.25, z: -2, yaw: -.4, via: [[0, -7], [1.35, -4.2]] }, { at: F.roar, ...L.beast, yaw: -1.05 }, { at: F.think, ...L.beast, yaw: -1 }, { at: F.think + 2, yaw: -2.5 }, { at: F.home - 1, yaw: -1.3 }, { at: F.home, ...L.beast, yaw: -1.1 }, { at: F.leave + 2.5, yaw: -.2 }, { at: F.alone, ...L.beast, yaw: .1 }, { at: F.alone + 3.6, to: F.end + 2, x: .9, z: -2.1, yaw: -2.2 }],
  },
  poses: {
    father: { gaze: [[1.5, 6, 1, .35], [F.birds + 1, F.birds + 6, .9, .4]], look: [[2, 4.4, .9, .5], [4.4, 6.8, .9, -.4]], joy: [[0, F.steps + 1]], wow: [[F.birds + .8, F.birds + 3], [F.steps + 1, F.roar + 4]], lean: [[F.idea + .6, F.idea + 3.4, .8, .7], [F.pick + .2, F.pick + 3.2, .8, .6]], talk: [[F.idea + 3.6, F.idea + 6.4, .5], [F.sorry + .5, F.sorry + 6, .5], [F.leave + .2, F.leave + 1.6, .4]], offer: [[F.pick + .5, F.steps - .2, .9], [F.sorry + 3.4, F.home, .9, .8], [F.leave + 1.8, F.alone + 2, .8, .7]],
      gasp: [[F.steps + .8, F.steps + 4.6, .7]], plead: [[F.sorry + .4, F.sorry + 3.4, .8]], kneel: [[F.sorry + .4, F.sorry + 5.4, 1, .5]], bow: [[F.sorry + 1, F.sorry + 5, .8]], sad: [[F.sorry, F.home + 3]], nod: [[F.home + 4, F.leave + .8, .7]], bend: [[F.leave + .1, F.leave + 1.9, .7]] },
    beast: { cross: [[F.steps, F.sorry + 2], [F.sorry + 2, F.think, .5]], point: [[F.roar + 1, F.roar + 3.6, .8, .8]], talk: [[F.roar + .8, F.roar + 5, .5], [F.home + .6, F.home + 6, .5]], cheer: [[F.roar + 3.4, F.roar + 5.8, .8, .5]], bow: [[F.think + .6, F.think + 3, 1, .7]], plead: [[F.think + 3, F.home - .4, 1, .8]], sad: [[F.think, F.home], [F.leave, F.end + 1]], offer: [[F.home + .8, F.home + 4, .9, .8]], nod: [[F.home + 4.4, F.home + 6.4, .7]], droop: [[F.alone + .8, F.end + 1, 1.2, .7]] },
  },
  cues: [[.5, 'steps'], [2.5, 'bird'], [F.birds + .4, 'bird'], [F.birds + 3.6, 'dew'], [F.idea + 3.6, 'father'], [F.pick + 1.7, 'pick'], [F.pick + 1.9, ({ sparkle }) => sparkle(-1.7, 1.6, .5, { amount: 12, spread: .4, tint: 0xffc0c8 })], [F.steps + .5, 'thump'], [F.steps + 1.1, 'door'], [F.steps + 2.4, 'thump'], [F.steps + 4.4, 'thump'], [F.steps + 6.2, 'thump'], [F.roar + .7, 'roar'], [F.sorry + .5, 'father'], [F.think + 1, 'glimmer'], [F.home + .6, 'beast'], [F.leave + .3, 'father'], [F.leave + 2, 'steps'], [F.alone + 1, 'sigh']],
  act(t, dt, { set }) { set.garden.open = hold(t, [F.steps + .8, F.sorry], 1.6); set.picked = smooth(span(t, [F.pick + 1.5, F.pick + 2.8])); },
};

export const createRoseScene = tools => stage(tools, {
  id: 'the-forbidden-rose', hero: 'beast', pose: ROSE_POSE, ground: gardenGround, homes: L,
  lighting: { sky: 0xcfe6ea, fog: [40, 112], fogColor: 0xf3e9d8, hemisphere: [0xfff4e0, 0x9ab486, 1.95], sun: { color: 0xffe0ac, intensity: 2.1, position: [-8, 10, 6] } },
  shadow: { center: [0, -.6], half: 8.5 },
  build: createMorning, film: FILM,
  wonder: { end: 7.4, plan: ROSE_REPLAY, poses: { beast: { bend: [[.3, 2.4, .8]], joy: [[0, 7.4]], gaze: [[2.6, 5.6, .9, .6]], offer: [[2.8, 5.6, .9]], wave: [[5.5, 7.3, .7]] }, father: { wow: [[1.4, 4]], clap: [[2.4, 5.4, .7]] } }, cues: [[.3, 'beast'], [1.2, 'swirl'], [3.4, 'glimmer'], [3, ({ sparkle }) => sparkle(1.05, 2, .1, { amount: 14, ring: 1, tint: 0xffc0c8 })]] },
  closeUps: { father: [[-.9, 1.45, .75], .3, 3.4, .6], rose: [[GARDEN.rose[0], 1.45, GARDEN.rose[1]], .25, 2.7, .5], castle: [[-5, 7, -18], .1, 14, -2.2], 'estate-gate': [[0, 2.6, -10], .1, 7.5, -.2], 'morning-birds': [[-3.2, 1.7, -1.6], .35, 3, .4], 'morning-dew': [[-3, .3, 2.1], .2, 2.4, 1.1], cricket: [[2.9, .35, 1.9], -.25, 2.3, .95], squirrel: [[5.1, 2.9, -4.2], -.4, 3, .2] },
});
