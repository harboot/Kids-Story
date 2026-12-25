import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { turnToward } from '../../core/story-timeline.js';
import { approach, createReaction } from './props.js';

// The farm animals. A scene places each one with `set(x, z, yaw, walking, dt)`: it turns
// calmly, trots while `walking` 0..1 and grazes when it stands.

function createBeast(THREE, scene, kit, { name, id, sound, cue, build, radius, y }) {
  const object = addGroup(THREE, scene, name), body = addGroup(THREE, object, `${name} body`);
  const { legs, head, tail } = build(body);
  const hit = createHitBox(THREE, object, { y, radius, name: `${name} hit area` });
  const react = createReaction(() => sound(cue));
  let time = 0, stride = 0, walk = 0, goal = 0, heading = 0, seed = 0;
  return {
    id, object, hit, onTap: react.onTap,
    set(x, z, yaw, walking = 0) { object.position.x = x; object.position.z = z; heading = yaw; goal = walking; },
    /** Puts it at rest facing `yaw`. */
    face(yaw) { heading = object.rotation.y = yaw; seed = yaw * 3.7; },
    update(dt) {
      const step = dt > 0 ? dt : 0, tapped = react.step(step);
      time += step; walk = approach(walk, goal, 4 * step); stride += step * 11 * walk;
      object.rotation.y = turnToward(object.rotation.y, heading, step, 4);
      legs.forEach((leg, i) => { leg.rotation.z = .55 * walk * Math.sin(stride + (i === 0 || i === 3 ? 0 : Math.PI)); });
      body.position.y = .06 * walk * Math.abs(Math.sin(stride)) + .28 * tapped * Math.sin(time * 6) ** 2;
      const graze = (1 - walk) * (1 - tapped) * Math.max(0, Math.sin(time * .5 + seed));
      head.rotation.z = -.75 * graze + .3 * tapped;
      tail.rotation.x = .4 * Math.sin(time * 3 + seed) * (.4 + tapped);
    },
    reset() { react.reset(); time = stride = walk = goal = 0; this.update(0); },
  };
}
export function createSheep(THREE, scene, kit, { index = 0, sound = () => {} } = {}) {
  const { mesh, round, matte } = kit, wool = matte([0xf6f0e4, 0xece4d6, 0xfaf6ee, 0xe6dccc][index % 4]), face = matte(index % 2 ? 0x4a4048 : 0xd9b9a0), black = matte(0x2a2024), white = matte(0xffffff);
  return createBeast(THREE, scene, kit, { name: `Sheep ${index + 1}`, id: `sheep-${index + 1}`, sound, cue: 'lamb', radius: .85, y: .7,
    build(body) {
      for (const [x, y, z, r] of [[0, .72, 0, .46], [-.36, .74, 0, .38], [.3, .74, 0, .37], [-.1, .95, .06, .32], [-.5, .86, -.03, .24]]) mesh(round, wool, x, y, z, r, r * .86, r, body);
      const legs = [[.3, .17], [.3, -.17], [-.32, .17], [-.32, -.17]].map(([x, z]) => { const leg = addGroup(THREE, body, 'Sheep leg', x, .48, z); mesh(new THREE.CylinderGeometry(.06, .055, .44, 7), face, 0, -.22, 0, 1, 1, 1, leg); mesh(round, black, .02, -.45, 0, .085, .05, .07, leg); return leg; });
      const head = addGroup(THREE, body, 'Sheep head', .55, .9, 0);
      mesh(round, face, .18, .06, 0, .26, .21, .2, head); mesh(round, wool, .06, .26, 0, .2, .13, .19, head); mesh(round, black, .43, .03, 0, .04, .04, .07, head);
      for (const s of [-1, 1]) { mesh(round, face, .05, .13, s * .23, .07, .05, .13, head); mesh(round, white, .32, .12, s * .13, .055, .065, .045, head); mesh(round, black, .355, .12, s * .15, .03, .038, .025, head); }
      const tail = addGroup(THREE, body, 'Sheep tail', -.72, .8, 0); mesh(round, wool, -.04, 0, 0, .13, .13, .11, tail);
      return { legs, head, tail };
    } });
}

export function createCow(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, round, box, matte } = kit, hide = matte(0xb4683c), patch = matte(0xf4ead8), muzzle = matte(0xeaa898), black = matte(0x2a2024), horn = matte(0xe8d8b0);
  return createBeast(THREE, scene, kit, { name: 'Cow', id: 'cow', sound, cue: 'moo', radius: 1.15, y: 1,
    build(body) {
      mesh(round, hide, 0, 1.02, 0, .9, .55, .5, body); mesh(round, patch, -.2, 1.2, .26, .34, .3, .27, body); mesh(round, patch, .35, .9, -.3, .3, .26, .24, body); mesh(round, muzzle, -.35, .55, 0, .26, .16, .22, body);
      const legs = [[.52, .26], [.52, -.26], [-.55, .26], [-.55, -.26]].map(([x, z]) => { const leg = addGroup(THREE, body, 'Cow leg', x, .78, z); mesh(new THREE.CylinderGeometry(.12, .09, .72, 8), hide, 0, -.36, 0, 1, 1, 1, leg); mesh(round, black, .02, -.73, 0, .12, .07, .11, leg); return leg; });
      const head = addGroup(THREE, body, 'Cow head', .82, 1.3, 0);
      mesh(round, hide, .22, .08, 0, .34, .3, .29, head); mesh(round, muzzle, .48, -.06, 0, .2, .17, .22, head); mesh(round, patch, .43, .22, 0, .12, .16, .1, head);
      for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.055, .24, 6), horn, .12, .42, s * .17, 1, 1, 1, head).rotation.x = s * .5; mesh(round, hide, .05, .2, s * .34, .08, .06, .15, head); mesh(round, black, .45, .16, s * .18, .045, .055, .035, head); mesh(round, black, .66, -.04, s * .08, .025, .035, .025, head); }
      const tail = addGroup(THREE, body, 'Cow tail', -.86, 1.2, 0); mesh(box, hide, -.06, -.35, 0, .05, .7, .05, tail).rotation.z = -.16; mesh(round, black, -.12, -.72, 0, .08, .14, .08, tail);
      return { legs, head, tail };
    } });
}
