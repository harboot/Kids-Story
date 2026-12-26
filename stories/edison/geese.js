import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { TAU, createReaction } from './props.js';

// The mother goose on her straw nest, her eggs and the goslings that hatch from them.

/** A round straw nest with `eggs` in it (offsets [x, z]); returns the group and its eggs. */
export function createNest(THREE, parent, kit, name, [x, z], eggs, radius = .62) {
  const { mesh, round, matte } = kit, group = addGroup(THREE, parent, name, x, 0, z), straw = matte(0xd8b04a), dry = matte(0xc4983c), shell = matte(0xfaf2e0);
  mesh(new THREE.CylinderGeometry(radius, radius + .1, .16, 18), dry, 0, .08, 0, 1, 1, 1, group);
  mesh(new THREE.TorusGeometry(radius, .11, 6, 22).rotateX(Math.PI / 2), straw, 0, .18, 0, 1, 1, 1, group);
  for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, stalk = mesh(kit.box, i % 2 ? straw : dry, Math.sin(a) * (radius + .03), .24 + .03 * (i % 3), Math.cos(a) * (radius + .03), .34, .022, .022, group); stalk.rotation.set(0, a + .5 * (i % 3 - 1), .3 * (i % 2 ? 1 : -1)); }
  const laid = eggs.map(([ex, ez], i) => { const egg = addGroup(THREE, group, `${name} egg ${i + 1}`, ex, .28, ez); mesh(round, shell, 0, 0, 0, .12, .155, .12, egg); egg.rotation.z = .3 * (i % 3 - 1); return egg; });
  return { group, eggs: laid };
}

/** `up` 0..1 lifts her off the nest, `look` turns her head; a tap makes her honk and flap. */
export function createGoose(THREE, parent, kit, { x, z, yaw, sound = () => {} }) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, parent, 'Mother goose', x, 0, z, yaw), body = addGroup(THREE, object, 'Goose body', 0, .56, 0);
  const white = matte(0xfaf8f0), grey = matte(0xd8d8d4), orange = matte(0xf0942c), black = matte(0x241c20);
  mesh(round, white, 0, 0, 0, .46, .4, .66, body); mesh(new THREE.ConeGeometry(.24, .48, 8), white, 0, .16, -.7, 1, 1, .7, body).rotation.x = -1.15;
  const neck = addGroup(THREE, body, 'Goose neck', 0, .12, .44);
  mesh(new THREE.CylinderGeometry(.11, .19, .74, 10), white, 0, .34, .1, 1, 1, 1, neck).rotation.x = .28;
  const head = addGroup(THREE, neck, 'Goose head', 0, .72, .21);
  mesh(round, white, 0, .03, .02, .17, .16, .2, head); mesh(new THREE.ConeGeometry(.095, .28, 8), orange, 0, -.01, .3, 1, 1, .7, head).rotation.x = Math.PI / 2; for (const s of [-1, 1]) mesh(round, black, s * .15, .07, .08, .03, .038, .03, head);
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, body, 'Goose wing', s * .4, .14, .12); mesh(round, grey, s * .06, -.06, -.22, .1, .24, .44, wing); for (let i = 0; i < 3; i++) mesh(round, white, s * .08, -.1 - i * .07, -.5 - i * .04, .05, .06, .2, wing); return { wing, s }; });
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.04, .045, .36, 7), orange, s * .18, -.4, .06, 1, 1, 1, body); mesh(round, orange, s * .18, -.55, .16, .11, .035, .17, body); }
  const react = createReaction(() => sound('honk'), { variations: 2 });
  let phase = 0, time = 0;
  const goose = {
    id: 'goose', object, hit: createHitBox(THREE, object, { radius: .8, y: .9, name: 'Goose hit area' }), onTap: react.onTap,
    up: 0, look: 0,
    get busy() { return false; },
    update(dt) {
      const amount = react.step(dt); phase += dt * 6; time += dt;
      const flap = Math.max(amount, .25 * goose.up);
      body.position.y = .56 + .36 * goose.up + .08 * amount;
      neck.rotation.x = .06 * Math.sin(time * 1.4) - .22 * amount;
      head.rotation.y = .75 * goose.look + .18 * Math.sin(time * .8); head.rotation.x = .2 * goose.look;
      for (const { wing, s } of wings) wing.rotation.z = s * flap * (.75 + .4 * Math.sin(phase * 1.5));
    },
    reset() { react.reset(); phase = time = 0; goose.up = goose.look = 0; goose.update(0); },
  };
  goose.update(0);
  return goose;
}

/** Yellow goslings; `out` 0..1 brings them out from under their mother to their spots. */
export function createGoslings(THREE, parent, kit, from, spots, sound = () => {}) {
  const { mesh, round, matte } = kit, group = addGroup(THREE, parent, 'Goslings', 0, 0, 0), yellow = matte(0xf8d850), orange = matte(0xf0942c), black = matte(0x241c20);
  const chicks = spots.map(([x, z], i) => {
    const one = addGroup(THREE, group, `Gosling ${i + 1}`, x, .2, z, Math.atan2(x - from[0], z - from[1]));
    mesh(round, yellow, 0, .13, 0, .15, .14, .2, one); mesh(round, yellow, 0, .33, .13, .11, .11, .11, one); mesh(new THREE.ConeGeometry(.045, .1, 6), orange, 0, .31, .27, 1, 1, .7, one).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { mesh(round, black, s * .075, .37, .21, .02, .024, .02, one); mesh(round, yellow, s * .15, .15, -.02, .035, .07, .11, one); }
    return { one, x, z, i };
  });
  const react = createReaction(() => sound('peep'));
  const hit = createHitBox(THREE, group, { radius: .5, y: .35, name: 'Goslings hit area' });
  const middle = spots.reduce(([a, b], [x, z]) => [a + x / spots.length, b + z / spots.length], [0, 0]);
  hit.position.set(middle[0], .4, middle[1]);
  let phase = 0;
  const goslings = {
    id: 'goslings', object: group, hit, onTap: react.onTap, out: 0,
    update(dt) {
      const amount = react.step(dt); phase += dt * 6;
      const out = goslings.out; group.visible = out > .01;
      for (const { one, x, z, i } of chicks) {
        one.position.set(from[0] + (x - from[0]) * out, .2 + (amount * .18 + .02) * Math.abs(Math.sin(phase * .8 + i * 1.9)), from[1] + (z - from[1]) * out);
        one.scale.setScalar(.4 + .6 * hold(out, [0, 2], .9));
      }
    },
    reset() { react.reset(); phase = 0; goslings.out = 0; goslings.update(0); },
  };
  goslings.update(0);
  return goslings;
}
