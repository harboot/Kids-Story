import { hold, smooth } from '../../core/story-timeline.js';
import { stage, wonderPlan } from './stage.js';
import { createVillage, villageGround } from './village.js';

// Scene 1, "Belle's Village": Belle walks through the village with her nose in a book, gets a new
// book and a warm bun, tells everyone the story, and says goodbye to her father: she asks him for
// only a rose, which starts the whole tale. A tap on her: paper birds fly out of her book.
export { villageGround };
export const VILLAGE_LAYOUT = Object.freeze({
  belle: Object.freeze({ x: 0, z: .25, yaw: .12 }), father: Object.freeze({ x: 1.72, z: -.25, yaw: -.3 }),
  bookseller: Object.freeze({ x: -3.55, z: -3.22, yaw: .35 }), baker: Object.freeze({ x: 3.6, z: -3.22, yaw: -.35 }), florist: Object.freeze({ x: -4.2, z: 1.5, yaw: .6 }), walker: Object.freeze({ x: 5.45, z: -.3, yaw: .2 }),
});
const L = VILLAGE_LAYOUT;
export const VILLAGE_POSE = Object.freeze({ position: [.8, 3.4, 7], target: [0, 1.25, .05] });
/** The film's chapters, in seconds. */
export const VILLAGE_FILM = Object.freeze({ home: 0, pigeons: 7, books: 14, reading: 21, bread: 28, story: 35, father: 43, journey: 50, rose: 57, hug: 64, goodbye: 70, end: 78 });
const F = VILLAGE_FILM;
export const VILLAGE_REPLAY = wonderPlan(7.2, { t: 1.5, look: [0, 1.5, .25], angle: .1, distance: 4, height: 1 }, { t: 4.2, look: [.05, 1.85, .3], angle: -.15, distance: 4.5, height: .7 }, { t: 5.9, look: [0, 1.5, .25], angle: .1, distance: 4.2, height: .9 });

/** Five paper birds that fly up out of her book, round her head and back between the pages. */
function createPaperBirds({ THREE, scene }) {
  const shape = new THREE.BufferGeometry(); shape.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .16, 0, 0, -.14, .2, .1, -.05, 0, 0, .16, -.2, .1, -.05, 0, 0, -.14, 0, 0, .16, 0, -.06, 0, 0, .05, -.24], 3)); shape.computeVertexNormals();
  const birds = new THREE.InstancedMesh(shape, new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide, flatShading: true }), 7), dummy = new THREE.Object3D(), tone = new THREE.Color(), from = new THREE.Vector3(); birds.name = 'Paper birds'; birds.frustumCulled = false; scene.add(birds);
  for (let i = 0; i < 7; i++) birds.setColorAt(i, tone.set([0xfffaf0, 0xf6b9bd, 0xf7dc8c, 0xa9d6c8][i % 4]));
  return { show(w, book, time) {
    birds.visible = w > 0; if (!birds.visible) return; book.getWorldPosition(from);
    for (let i = 0; i < 7; i++) {
      const out = hold(w, [1.3 + i * .16, 4.2 + i * .1], 1.1), a = i * .9 + w * 1.5, r = .95 + .12 * (i % 3);
      dummy.position.set(from.x + (Math.sin(a) * r - from.x) * out, from.y + .06 + (2.25 + .16 * Math.sin(a * 2 + i) - from.y) * out, from.z + (.25 + Math.cos(a) * r - from.z) * out);
      dummy.rotation.set(-.2, a + Math.PI / 2, .3 * Math.sin(time * 9 + i)); dummy.scale.set(Math.max(.001, out) * (1 + .25 * Math.sin(time * 14 + i * 2)), Math.max(.001, out) * (1 + .7 * Math.sin(time * 14 + i * 2)), Math.max(.001, out)); dummy.updateMatrix(); birds.setMatrixAt(i, dummy.matrix);
    }
    birds.instanceMatrix.needsUpdate = true;
  } };
}

const FILM = {
  end: F.end, captions: [F.home, F.pigeons, F.books, F.reading, F.bread, F.story, F.father, F.journey, F.rose, F.hug, F.goodbye],
  shots: [
    [F.home, [.5, 1.3, -3.9], .3, 5.6, 1.1], [F.pigeons, [1.35, 1.25, 2.7], -.35, 5.2, 1.3], [F.books, [-3.35, 1.45, -1.3], .32, 4.3, .8],
    [F.reading, [-2.5, 1.65, -.9], .55, 3.5, .7], [F.bread, [3.4, 1.45, -1.3], -.45, 4.3, .8], [F.story, [0, 1.25, .1], .15, 6.1, 1.5], [F.father, [.5, 1.35, -1.6], .3, 6.3, 1],
    [F.journey, [.85, 1.45, .2], .1, 4.3, .8], [F.rose, [.45, 1.65, .25], .5, 3.6, .55], [F.hug, [.6, 1.45, .25], -.3, 4, .8], [F.goodbye, [.15, 1.3, 2], .45, 7, 1.3],
  ],
  marks: {
    belle: [{ at: 0, x: .4, z: -7.3, yaw: 0 }, { at: .2, to: 7.1, x: .6, z: -2.3, yaw: 0 }, { at: F.pigeons, x: .6, z: -.9, yaw: .15 }, { at: F.pigeons + .1, to: F.pigeons + 3.7, x: 1.1, z: 2.3, yaw: .3 },
      { at: F.books, x: -1.5, z: .3, yaw: -2.3 }, { at: F.books + .1, to: F.books + 2.8, x: -2.75, z: -1.05, yaw: -1.05 }, { at: F.reading, x: -2.55, z: -.9, yaw: .45 },
      { at: F.bread, x: 1.6, z: .4, yaw: 2.3 }, { at: F.bread + .1, to: F.bread + 2.7, x: 2.8, z: -1.05, yaw: 1.05 }, { at: F.story, x: 0, z: -.25, yaw: .1 }, { at: F.story + 3, yaw: -.35 }, { at: F.story + 5.5, yaw: .4 },
      { at: F.father, x: .1, z: -.1, yaw: .5 }, { at: F.father + 1.6, yaw: 2.55 }, { at: F.journey, x: .18, z: .25, yaw: 1.25 }, { at: F.hug, to: F.hug + 1.5, x: .47, z: .25, yaw: 1.5 }, { at: F.goodbye, x: .2, z: .3, yaw: .05 }],
    father: [{ at: 0, x: 1.1, z: -7.4, yaw: 0 }, { at: F.father + .2, to: F.father + 6.4, x: 1.35, z: -1.4, yaw: -.6 }, { at: F.journey, x: 1.5, z: .25, yaw: -1.25 }, { at: F.hug, to: F.hug + 1.5, x: 1.2, z: .25, yaw: -1.5 }, { at: F.goodbye, x: .75, z: 1.3, yaw: .05 }, { at: F.goodbye + .1, to: F.end + 1, x: .7, z: 4.9, yaw: 0 }],
    florist: [{ at: 0, ...L.florist }, { at: F.story, x: -1.75, z: .75, yaw: 1.95 }, { at: F.father, ...L.florist }],
    walker: [{ at: 0, ...L.walker }, { at: F.story, x: 1.7, z: .8, yaw: -2 }, { at: F.father, ...L.walker }],
    bookseller: [{ at: 0, ...L.bookseller }, { at: F.books, x: -4.1, z: -1.2, yaw: 1.05 }, { at: F.reading, ...L.bookseller }, { at: F.story, x: -2.1, z: -1, yaw: 1.3 }, { at: F.father, ...L.bookseller }],
    baker: [{ at: 0, ...L.baker }, { at: F.bread, x: 4.1, z: -1.2, yaw: -1.05 }, { at: F.story, x: 2.1, z: -1, yaw: -1.3 }, { at: F.father, ...L.baker }],
  },
  poses: {
    belle: { read: [[-2, F.pigeons, .7], [F.pigeons - 1, F.pigeons + 3.6, .8], [F.reading + .2, F.bread - 1.2, .9], [F.story - 1, F.story + 3, .8]], wow: [[F.pigeons + 3.3, F.pigeons + 5]], gasp: [[F.pigeons + 3.2, F.pigeons + 5]], wave: [[F.pigeons + 4.8, F.books, .8], [F.father + 2.4, F.father + 5.4, .8], [F.goodbye + .6, F.end + 1, .9]],
      joy: [[F.pigeons + 4.6, F.father], [F.rose + 3, F.end + 1]], reach: [[F.books + 3.4, F.books + 6, .7, .45]], nod: [[F.books + 3, F.books + 5, .7, .7]], gaze: [[F.reading + 4.4, F.reading + 6.3, .8, .4]], talk: [[F.reading + 1.4, F.reading + 6, .5], [F.story + 3.2, F.story + 7.6, .6], [F.rose + .6, F.rose + 6, .5]],
      offer: [[F.bread + 3.1, F.bread + 6.6, .8]], curtsy: [[F.bread + 5, F.bread + 6.8, .7, .6]], cheer: [[F.story + 5.3, F.story + 7.4, .7, .8]], point: [[F.story + 3.1, F.story + 5.2, .7, .8]], look: [[F.journey + .5, F.rose, 1, .1]], plead: [[F.rose + 1, F.rose + 5.6, .8]], hug: [[F.hug + .9, F.hug + 5, .8]], sad: [[F.journey + 1, F.rose + 2]] },
    father: { wave: [[F.father + 2.8, F.father + 5.8, .8], [F.goodbye + 3.4, F.end + 1, 1]], talk: [[F.journey + .4, F.journey + 6, .5]], offer: [[F.journey + 3.4, F.journey + 6.3, .8, .7]], nod: [[F.rose + 3, F.rose + 6, .7]], plead: [[F.rose + 3.6, F.hug, .8]], hug: [[F.hug + .9, F.hug + 5, .8]], joy: [[F.rose, F.end + 1]] },
    bookseller: { show: [[F.books + 2, F.books + 6.4, .8]], talk: [[F.books + 2.4, F.books + 6.2, .5]], lean: [[F.books + 2.4, F.books + 6, .8, .5]], clap: [[F.story + 5.4, F.father, .6]], wow: [[F.story + 2.6, F.story + 5]] },
    baker: { offer: [[F.bread + 2, F.bread + 6.6, .8]], talk: [[F.bread + 2.6, F.bread + 6, .5]], lean: [[F.bread + 2.4, F.bread + 6, .8, .5]], clap: [[F.story + 5.2, F.father, .6]] },
    florist: { clap: [[F.story + 4.8, F.father, .6]], gasp: [[F.story + 2.2, F.story + 4.6, .8]], wave: [[F.pigeons + 4, F.books, .8]] },
    walker: { cheer: [[F.story + 5.4, F.father, .7]], lean: [[F.story + 1, F.story + 4.8, .8, .6]] },
  },
  cues: [[.6, 'book'], [F.pigeons + 2.7, 'pigeons'], [F.pigeons + 4.6, 'hello'], [F.books + 2.4, 'greet'], [F.reading + .5, 'book'], [F.reading + 2, 'dream'], [F.bread + 2.6, 'market'], [F.bread + 5, 'curtsy'], [F.story + .5, 'book'], [F.story + 5.3, 'clap'], [F.father + 1, 'father'], [F.journey + .5, 'father'], [F.rose + .7, 'hello'], [F.hug + 1.2, 'hug'], [F.goodbye + .8, 'hello'], [F.goodbye + 4, 'father'],
    [F.reading + 2.2, ({ sparkle }) => sparkle(-2.4, 1.9, -.5, { amount: 12, spread: .7, tint: 0xffe3a0 })], [F.hug + 1.8, ({ sparkle }) => sparkle(.85, 2.1, .25, { amount: 10, spread: .6, tint: 0xf8b4c8 })]],
  act(t, dt, { set }) { set.flock.up = hold(t, [F.pigeons + 2.5, F.books - .4], 1.2); },
};

export function createVillageScene(tools) {
  return stage(tools, {
    id: 'belles-village', hero: 'belle', pose: VILLAGE_POSE, ground: villageGround, homes: L, lift: .05, view: { lookUpLimit: 60 }, profile: 'daylight',
    actors: { belle: { carryBook: true } },
    lighting: { sky: 0xcfe8ef, fog: [48, 126], fogColor: 0xe2efe8, hemisphere: [0xfff6e6, 0x8ba272, 2], sun: { color: 0xffe6bc, intensity: 2.1, position: [-8, 13, 9] } },
    shadow: { center: [0, -.4], half: 9 },
    build(ctx) { const village = createVillage(ctx.THREE, ctx.scene, ctx.kit, ctx.sound), birds = createPaperBirds(ctx); return { ...village, update(dt, now) { if (now.t < 0) village.flock.up = 0; village.update(dt); birds.show(now.w, ctx.actors.belle.book, now.time); } }; },
    idle({ actors: { walker }, time, reducedMotion }) { if (reducedMotion()) return; const phase = time * .4; Object.assign(walker.travel, { x: L.walker.x + .38 * Math.sin(phase), z: L.walker.z + .5 * Math.sin(phase), yaw: .2 + .3 * Math.sin(phase), walk: .5 * smooth(Math.abs(Math.cos(phase)) * 2) }); },
    film: FILM,
    wonder: { end: 7.2, plan: VILLAGE_REPLAY, poses: { belle: { read: [[.1, 5.9, 1.2]], gaze: [[1.9, 4.9, .9, .75]], joy: [[1.2, 7]], wave: [[5.8, 7.2, .7, .8]] }, father: { wow: [[1.6, 4]], clap: [[2, 5, .7]] } }, cues: [[.2, 'book'], [1.3, 'paper'], [1.7, 'dream'], [2, ({ sparkle }) => sparkle(0, 2, .3, { amount: 14, spread: .9, tint: 0xffe3a0 })], [4.8, 'paper']] },
    closeUps: {
      father: [[1.72, 1.35, -.25], .1, 3.6, .6], bookseller: [[-3.55, 1.5, -2.9], .45, 3.6, .8], baker: [[3.6, 1.5, -2.9], -.45, 3.6, .8], florist: [[-4.1, 1.35, 1.7], .5, 3.6, .7], walker: [[5.45, 1.3, -.2], -.4, 3.8, .7],
      'book-stall': [[-3.65, 1.3, -2.2], .5, 3.3, .9], 'bread-stall': [[3.6, 1.3, -2.15], -.5, 3.3, .9], 'flower-stall': [[-3.85, 1.3, 2.5], .5, 3.3, 1.1], fountain: [[3.5, 1, 2.7], -.2, 4, 1.3],
      'hay-cart': [[6.5, .9, 5.1], -.7, 3.8, 1.2], cat: [[-5.3, 1, -3.7], .7, 2.8, .7], windmill: [[-17, 7.6, -33], .45, 17, 1.2],
    },
  });
}
