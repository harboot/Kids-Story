// Scene 2 in AR: five Saman dancers kneeling in a tight row on a woven mat, the leader in the
// middle. They pat and clap, send a wave along the row, go up and down by turns, dance faster
// and faster and stop all at once, then begin again (user, 2026-12-26). The clapping and the
// voices are the only music, as in the dance itself.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createStorySound } from './audio.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';
import { createFollower, samanAt, samanCues } from './saman.js';

export const AR_SAMAN_SCALE = .22; // meters for one unit of the story: a dancer kneels about 35 cm high
export const AR_SAMAN_CYCLE = 18; // seconds
export const AR_SAMAN_DANCE = Object.freeze([[.6, 3.6, 'slow'], [3.6, 6, 'claps'], [6, 9.8, 'wave'], [9.8, 12.6, 'cross'], [12.6, 15.4, 'fast'], [15.4, 16.6, 'stop']]);
const COUNT = 5, GAP = 1.04, LEADER = 2;

export function createSamanAR({ THREE, reducedMotion = () => false, audio } = {}) {
  const object = new THREE.Group();
  object.name = 'AR Saman dancers';
  const figure = addGroup(THREE, object, 'AR Saman row');
  figure.scale.setScalar(AR_SAMAN_SCALE);
  const kit = createKit(THREE, figure), { mesh, box, matte } = kit, sound = createStorySound(audio);

  const mat = addGroup(THREE, figure, 'AR Saman mat'), width = COUNT * GAP + .3;
  mesh(box, matte(0xb8342e), 0, .04, .05, width, .05, 1.5, mat);
  for (const z of [-.58, .68]) mesh(box, matte(0xf2c03a), 0, .068, z, width - .1, .012, .09, mat);
  for (let i = 0; i < 15; i++) mesh(box, matte(i % 2 ? 0x3f9a50 : 0xfff0d8), (i - 7) * width / 16, .07, .68, .1, .012, .1, mat).rotation.y = Math.PI / 4;

  const dancers = Array.from({ length: COUNT }, (_, i) => {
    const leader = i === LEADER;
    const who = createPerson(THREE, figure, kit, 'dancer', { x: (i - LEADER) * GAP, y: .065, id: leader ? 'leader' : `dancer-${i + 1}`, kneeling: true,
      vary: { name: leader ? 'AR Saman leader' : `AR Saman dancer ${i + 1}`, height: leader ? 2.36 : [2.2, 2.28, 2.24][i % 3], sash: leader ? 0xf2c03a : 0xd8302e, skin: ['#b87a50', '#c98d62', '#a86a44', '#c08458'][i % 4], hairStyle: ['short', 'buzz_cut', 'side_parted'][i % 3] } });
    // The invisible story tap target must not affect the AR size.
    who.hit.removeFromParent();
    who.hit.geometry.dispose();
    who.hit.material.dispose();
    return { who, follower: createFollower() };
  });
  createSoftShadow(THREE, figure, { radius: [width * .62, 1.25], opacity: .55, y: .003 / AR_SAMAN_SCALE, z: .05, name: 'AR Saman shadow' });

  const cues = samanCues(AR_SAMAN_DANCE);
  let clock = 0;
  function update(dt) {
    const step = dt > 0 ? dt : 0, before = clock;
    clock = (clock + step) % AR_SAMAN_CYCLE;
    for (const [time, cue] of cues) if (before < time && clock >= time) sound(cue);
    const amount = reducedMotion() ? .6 : 1;
    dancers.forEach(({ who, follower }, i) => {
      follower.follow(who.travel, samanAt(AR_SAMAN_DANCE, clock, i, COUNT), step, amount);
      who.update(step);
    });
  }
  update(0);
  for (const { who } of dancers) mergeColoredParts(THREE, who.object);
  mergeColoredParts(THREE, mat);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update }; // the row faces the viewer
}
