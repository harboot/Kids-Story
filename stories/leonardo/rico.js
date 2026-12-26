import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction, shapesOf } from './props.js';

/**
 * Rico, a little green lizard with an orange scarf (made up for this story; he is in every
 * scene). He faces +z. `look` 0..1 turns his head up, `hop` 0..1 makes him bounce and
 * `copy` 0..1 lifts his front legs like wings, the way Leonardo does.
 */
export function createRico(THREE, parent, kit, { x = 0, y = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const object = addGroup(THREE, parent, 'Rico', x, y, z, yaw), body = addGroup(THREE, object, 'Rico body');
  const own = shapesOf(THREE, kit), b = own(body), GREEN = 0x5aba4a, LIGHT = 0xc8e87a, DARK = 0x2f8a3a, INK = 0x2a1f22;
  b.ball(GREEN, 0, .24, 0, .24, .2, .44); b.ball(LIGHT, 0, .17, .04, .19, .13, .36);
  for (let i = 0; i < 5; i++) b.cone(DARK, 0, .46 - Math.abs(i - 2) * .02, -.26 + i * .13, .05, .12, 5);
  b.ball(0xff8a3a, 0, .3, .33, .19, .1, .08);
  const head = addGroup(THREE, body, 'Rico head', 0, .38, .42), h = own(head);
  h.ball(GREEN, 0, .05, .08, .2, .17, .24); h.ball(LIGHT, 0, -.02, .16, .15, .09, .18);
  for (const s of [-1, 1]) { h.ball(0xffffff, s * .13, .17, .12, .085); h.ball(INK, s * .15, .18, .19, .045); h.ball(INK, s * .05, .07, .31, .018); }
  const tongue = addGroup(THREE, head, 'Rico tongue', 0, -.02, .32); own(tongue).box(0xff6a7a, 0, 0, .09, .04, .015, .2);
  const legs = [[-1, .24], [1, .24], [-1, -.22], [1, -.22]].map(([s, at]) => {
    const leg = addGroup(THREE, body, 'Rico leg', s * .18, .2, at), l = own(leg);
    l.ball(GREEN, s * .1, -.05, 0, .13, .06, .07); l.ball(DARK, s * .2, -.15, .05, .08, .035, .1);
    return { leg, s, front: at > 0 };
  });
  const tail = [];
  let joint = addGroup(THREE, body, 'Rico tail', 0, .22, -.38);
  for (let i = 0; i < 4; i++) {
    own(joint).ball(i % 2 ? DARK : GREEN, 0, 0, -.1, .13 - i * .025, .11 - i * .02, .15);
    tail.push(joint);
    if (i < 3) joint = addGroup(THREE, joint, 'Rico tail part', 0, 0, -.2);
  }
  const react = createReaction(() => sound('lizard'));
  const hit = createHitBox(THREE, object, { y: .4, radius: .8, name: 'Rico hit area' });
  let time = 0, phase = 0;
  const rico = {
    id: 'rico', object, hit, onTap: react.onTap, look: 0, hop: 0, copy: 0,
    update(dt) {
      time += dt; phase += dt * 6;
      const k = react.step(dt), hop = Math.max(rico.hop, k);
      body.position.y = .32 * hop * Math.sin(phase * .9) ** 2;
      body.rotation.x = -.5 * rico.copy;
      head.rotation.set(-.6 * rico.look - .15 * k, .35 * Math.sin(time * .8) * (1 - rico.look), .1 * Math.sin(time * 1.3));
      tongue.scale.z = .1 + Math.max(k, Math.max(0, Math.sin(time * 2.3) - .8) * 5);
      for (const { leg, s, front } of legs) leg.rotation.z = front ? s * rico.copy * (1.1 + .25 * Math.sin(phase * 1.2)) : 0;
      tail.forEach((part, i) => { part.rotation.y = .22 * Math.sin(time * 1.8 - i * .8) + .35 * k * Math.sin(phase - i); });
    },
    reset() { react.reset(); time = phase = 0; rico.look = rico.hop = rico.copy = 0; rico.update(0); },
  };
  rico.update(0);
  return rico;
}
