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

export function createLumi(THREE, scene, kit, { x, z }) {
  const object = addGroup(THREE, scene, 'Lumi', x, 0, z);
  const body = addGroup(THREE, object, 'Lumi body');
  const s = kit.shapes(body);
  s.ball(0x42b5ba, 0,.48,0,.48,.43,.35);
  s.box(0x244657,0,.49,.31,.55,.31,.09);
  s.box(0xf5d05c,0,.5,.38,.25,.15,.04);
  for (const side of [-1,1]) {
    s.ball(0x244657, side*.29,.13,0,.21,.13,.21);
    s.ball(0xf3faf0, side*.46,.54,0,.15,.15,.15);
  }
  const head = addGroup(THREE, body, 'Lumi head',0,1.01,0);
  const h = kit.shapes(head);
  h.ball(0xd7f6ea,0,0,0,.45,.33,.35);
  h.box(0x183b4a,0,0,.29,.63,.29,.13);
  const eye = new THREE.MeshBasicMaterial({ color: 0x9bfff1 });
  for (const side of [-1,1]) kit.mesh(kit.round,eye,side*.15,.025,.37,.073,.093,.04,head);
  h.box(0x65d3c9,0,-.095,.37,.15,.036,.025);
  h.pipe(0x244657,0,.38,0,.028,.03,.23);
  kit.mesh(kit.round,new THREE.MeshBasicMaterial({color:0xffdd6e}),0,.53,0,.093,.093,.093,head);
  const hit = createHitBox(THREE, object, { radius: .65, y: .8 });
  let t=0, amount=0;
  return { id:'lumi', object, hit,
    update(dt, react=0) {
      t+=dt; amount += Math.max(-dt*2, Math.min(dt*2,react-amount));
      body.position.y=.025*(1+Math.sin(t*2))+.12*amount;
      head.rotation.y=.18*Math.sin(t*1.2)+.24*amount*Math.sin(t*5);
      head.rotation.z=.05*Math.sin(t*1.7);
    },
    reset(){t=amount=0;body.position.y=0;head.rotation.set(0,0,0);},
  };
}
