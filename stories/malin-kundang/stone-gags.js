import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, hold, smooth } from '../../core/story-timeline.js';

export function createStoneGags(THREE, scene, kit, sound) {
  const { mesh, matte, box, round, facet } = kit;
  const copper = matte(0xab7552), dark = matte(0x533e42), coral = matte(0xc77664);
  const teapot = addGroup(THREE, scene, 'Hermit crab teapot', -4.65, 0, .59);
  const crab = addGroup(THREE, teapot, 'Walking teapot');
  mesh(round, copper, 0, .23, 0, .27, .196, .239, crab);
  mesh(round, copper, 0, .414, 0, .15, .038, .14, crab);
  mesh(round, dark, 0, .461, 0, .041, .036, .041, crab);
  mesh(round, copper, .251, .259, 0, .135, .066, .066, crab).rotation.z = .54;
  mesh(new THREE.TorusGeometry(.108, .025, 5, 12), copper, -.236, .252, 0, 1, 1, 1, crab);
  const legs = [-1, 1].flatMap(side => [0, 1, 2].map(i => {
    const pivot = addGroup(THREE, crab, 'Teapot crab leg', side * .15, .093, -.095 + i * .095);
    mesh(box, coral, side * .092, 0, 0, .19, .038, .047, pivot);
    return pivot;
  }));
  for (const side of [-1, 1]) {
    mesh(round, coral, .16 * side, .092, .24, .071, .057, .068, crab);
    mesh(round, dark, .066 * side, .185, .234, .026, .029, .025, crab);
  }

  const star = addGroup(THREE, scene, 'Cartwheeling starfish', -1.84, 0, .14);
  const wheel = addGroup(THREE, star, 'Starfish cartwheel', 0, .235, 0);
  const orange = matte(0xe99e53);
  mesh(round, orange, 0, 0, 0, .141, .136, .067, wheel);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    mesh(facet, orange, -.15 * Math.sin(a), .15 * Math.cos(a), 0, .074, .119, .055, wheel).rotation.z = a;
  }
  for (const x of [-.053, .053]) mesh(round, dark, x, .015, .059, .023, .026, .011, wheel);

  const chest = addGroup(THREE, scene, 'Sneezing cargo chest', 1.88, 0, .44);
  const wood = matte(0x946648), trim = matte(0xd1aa65);
  mesh(box, wood, 0, .212, 0, .688, .42, .51, chest);
  mesh(box, dark, 0, .428, 0, .603, .025, .435, chest);
  const lid = addGroup(THREE, chest, 'Sneezing chest lid', 0, .443, -.25);
  mesh(box, wood, 0, .018, .256, .719, .088, .524, lid);
  for (const x of [-.235, .235]) {
    mesh(box, trim, x, .066, .255, .048, .022, .529, lid);
    mesh(box, trim, x, .218, .263, .048, .425, .022, chest);
  }
  mesh(box, trim, 0, .39, .277, .109, .088, .036, chest);
  const socks = [-1, 1].map(side => {
    const sock = addGroup(THREE, chest, 'Flying striped sock', side * .14, .46, .02);
    const cloth = matte(side < 0 ? 0x65988d : 0xb76f8c);
    mesh(box, cloth, 0, .086, 0, .086, .18, .07, sock);
    mesh(round, cloth, .043, .007, 0, .084, .045, .042, sock);
    mesh(box, trim, 0, .13, .039, .085, .025, .012, sock);
    return sock;
  });

  const actions = [
    ['hermit-teapot', teapot, .25, 'teapotScuttle', (t, w) => {
      crab.position.x = .55 * w * Math.sin(t * 5);
      crab.rotation.y = .49 * w * Math.sin(t * 5);
      legs.forEach((leg, i) => { leg.rotation.y = .53 * w * Math.sin(t * 10 + i * 1.15); });
    }],
    ['starfish-wheel', star, .26, 'starCartwheel', (t, w) => {
      wheel.position.x = .61 * w * Math.sin(t * 3.3);
      wheel.position.y = .235 + .54 * w * Math.sin(t * 4.1) ** 2;
      wheel.rotation.z = -Math.PI * 2 * smooth((t - .25) / 1.83);
    }],
    ['sneezing-chest', chest, .28, 'chestSneeze', (t, w) => {
      lid.rotation.x = -1.19 * w;
      socks.forEach((sock, i) => {
        const toss = w * Math.sin(t * 3.2 + i * .61) ** 2;
        sock.visible = toss > .07;
        sock.position.set((i ? 1 : -1) * (.14 + .34 * toss), .46 + .89 * toss, .02 + .26 * toss);
        sock.rotation.z = (i ? 1 : -1) * 1.05 * toss;
      });
    }],
  ].map(([id, object, y, cue, pose]) => ({
    id, object, cue, pose, clock: createActionClock(2.55), hit: createHitBox(THREE, object, { y, radius: .44 }),
  }));
  return {
    targets: actions.map(({ id, object, cue, clock, hit }) => ({
      id, object, hit, onTap() { if (object.visible && !clock.active) { clock.start(); sound(cue); } },
    })),
    update(dt, ready) {
      for (const { clock, object, pose } of actions) {
        object.visible = ready;
        const t = clock.update(dt);
        pose(t, hold(t, [0, 1.98], .44));
      }
    },
    reset() {
      for (const { clock, pose } of actions) { clock.reset(); pose(0, 0); }
    },
  };
}
