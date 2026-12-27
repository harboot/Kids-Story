import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { wavePose,walkPose,createWalkCycle } from '../../core/story-travel.js';
import { createHitBox } from '../../core/story-scene.js';

// Niko, an original young explorer. Lumi is a fictional battery-powered companion.
export function createNiko(THREE, scene, { x, z }) {
  const object = addGroup(THREE, scene, 'Niko', x, 0, z);
  const rig = createHumanoidCharacter({
    version: 1, id: 'niko', body: { height: 2.05, preset: 'normal', headSize: 1.45 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyeSize: 1.2 },
    skin: { color: '#ba825c' }, hair: { style: 'short', color: '#2b2528' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#eea335' },
      bottom: { style: 'shorts', color: '#245e76' }, footwear: { style: 'shoes', color: '#faf1d8' } },
  });
  object.add(rig.root);
  const turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: 1 });
  const hit = createHitBox(THREE, object, { radius: .7, y: 1.08 });
  let time = 0, wave = 0, point = 0;
  const stride=createWalkCycle();
  return { id: 'niko', object, hit,
    update(dt, { hello = 0, look = 0, walk = 0 } = {}) {
      time += dt;
      wave += Math.max(-dt * 2, Math.min(dt * 2, hello-wave));
      point += Math.max(-dt * 2, Math.min(dt * 2, look-point));
      rig.reset();
      walkPose(turn,stride.update(dt,walk),walk,{armFree:1-Math.max(wave,point)});
      turn('head', .05 * Math.sin(time * 1.5), .18 * point, .04 * Math.sin(time));
      wavePose(turn, wave, time * 5, { side: 'right' });
      turn('leftShoulder', -1.1 * point, 0, .25 * point);
      turn('leftElbow', -.55 * point);
      face.update(dt, { expression: 'smile', closed: false, talking: false });
    },
    reset() { time = wave = point = 0; stride.reset(); rig.reset(); face.reset(); },
  };
}

export { createLumi } from './lumi.js';
