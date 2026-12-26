import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';

// The child in the hospital playroom (original design): star pyjamas and two buns, sitting
// on a round pouf. Comfortable, with nothing medical about them.
/** Where the pouf's top is, under the child. */
export const SEAT = .42;
const HEIGHT = 1.7, DOWN = -.33;
const REST = Object.freeze({ sad: 0, stroke: 0, pat: 0, smile: 0 });

export function createChild(THREE, parent, kit, { x = 0, z = 0 } = {}) {
  const { group, mesh, matte, round, shapes } = kit, k = HEIGHT / 1.82, s = k * 1.45, hair = '#33231c';
  const rig = createHumanoidCharacter({
    version: 1, id: 'child', body: { height: HEIGHT, preset: 'normal', headSize: 1.45 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', noseSize: .75, eyeSize: 1.25 },
    skin: { color: '#d9a074' }, hair: { style: 'short', color: hair },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#8f7ae0' }, bottom: { style: 'shorts', color: '#6c5cc4' }, footwear: { style: 'shoes', color: '#ff9db0' } },
  });
  const object = group(parent, 'Child', x, 0, z), pouf = shapes(group(object, 'Pouf'));
  pouf.pipe(0x3fb0a8, 0, SEAT / 2, 0, .46, .5, SEAT - .06, 24); pouf.ball(0x57c4bc, 0, SEAT - .05, 0, .46, .07, .46);
  const body = group(object, 'Child body', 0, DOWN, 0), joint = id => rig.joints.get(id);
  body.add(rig.root);
  const chest = joint('chest'), head = joint('head');
  for (const [dx, dy] of [[-.07, .08], [.08, .02], [0, -.05]]) mesh(round, matte(0xffe06a), dx * k, dy * k, .14 * k, .022 * k, .022 * k, .012 * k, chest);
  for (const side of [-1, 1]) { mesh(round, matte(hair), side * .1 * s, .27 * s, -.02 * s, .065 * s, .065 * s, .065 * s, head); mesh(round, matte(0xff8fb4), side * .088 * s, .235 * s, .005 * s, .028 * s, .028 * s, .028 * s, head); }
  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: 2 });
  const hit = createHitBox(THREE, object, { radius: .75, y: .85, name: 'Child hit area' });
  const pose = { ...REST }, shown = { ...REST };
  let time = 0, swing = 0;
  return {
    id: 'child', object, hit,
    set(channels) { Object.assign(pose, REST, channels); },
    update(dt) {
      time += dt; swing += dt * 6;
      for (const key in shown) shown[key] += Math.max(-dt * 1.8, Math.min(dt * 1.8, pose[key] - shown[key]));
      const { sad, stroke, pat, smile } = shown, move = Math.sin(swing);
      rig.reset();
      for (const side of ['left', 'right']) { turn(`${side}Hip`, -1.5); turn(`${side}Knee`, 1.5); }
      turn('chest', .025 * Math.sin(time * 2) + .14 * sad); turn('head', .34 * sad + .05 * Math.sin(time * 1.1), .5 * stroke - .5 * pat, .08 * smile * Math.sin(swing * .5));
      // The hands rest on the knees; one reaches out to stroke or pat.
      turn('leftShoulder', -.55 * (1 - stroke), 0, .1 * (1 - stroke) + (1.65 + .12 * move) * stroke); turn('leftElbow', -.5 * (1 - stroke));
      turn('rightShoulder', -.55 * (1 - pat), 0, -.1 * (1 - pat) - (1.95 + .14 * move) * pat); turn('rightElbow', -.5 * (1 - pat));
      face.update(dt, { expression: sad > .5 ? 'sad' : 'smile', closed: false, talking: false });
    },
    reset() { time = swing = 0; face.reset(); Object.assign(pose, REST); Object.assign(shown, REST); },
  };
}
