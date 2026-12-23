import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';

// The palace gamelan of scene 1: a carved red and gold saron with bronze bars, a row of
// bonang pots and a hanging gong. The player sits behind it (the scene places them).
export function createGamelan(THREE, scene, kit, { x, z, yaw }) {
  const { mesh, matte, box, round } = kit;
  const root = addGroup(THREE, scene, 'Palace gamelan', x, 0, z, yaw);
  const red = matte(0x9c3d34), gold = matte(0xd9ab52), bronze = matte(0xc7964e), wood = matte(0x6a4332), mat = matte(0xb98f5e);
  mesh(box, mat, 0, .012, -.35, 3.3, .025, 2.1, root);
  // The saron: a low carved trough with seven bars.
  mesh(box, red, 0, .2, .12, 1.3, .3, .36, root);
  for (const side of [-1, 1]) {
    mesh(box, gold, side * .67, .23, .12, .07, .4, .42, root);
    mesh(box, gold, 0, .34, .12 + side * .18, 1.3, .04, .03, root);
  }
  for (let i = -2; i <= 2; i++) mesh(box, gold, i * .24, .19, .305, .1, .1, .02, root).rotation.z = Math.PI / 4;
  const bars = Array.from({ length: 7 }, (_, i) => {
    const bar = mesh(box, bronze, -.51 + i * .17, .39, .12, .13, .035, .32 - i * .015, root);
    bar.name = 'Saron bar';
    return bar;
  });
  // Bonang pots on a low frame beside it.
  mesh(box, wood, -1.15, .2, -.3, .5, .12, 1.3, root);
  for (const px of [-1.35, -.95]) for (const pz of [-.86, .26]) mesh(box, wood, px, .1, pz, .07, .2, .07, root);
  for (let i = 0; i < 4; i++) {
    mesh(new THREE.CylinderGeometry(.13, .15, .16, 10), bronze, -1.15, .34, -.75 + i * .3, 1, 1, 1, root);
    mesh(round, gold, -1.15, .43, -.75 + i * .3, .045, .04, .045, root);
  }
  // The gong in its frame.
  for (const side of [-1, 1]) {
    mesh(box, red, 1.2 + side * .5, .75, -.6, .09, 1.5, .1, root);
    mesh(box, gold, 1.2 + side * .5, .06, -.6, .2, .12, .46, root);
  }
  mesh(box, red, 1.2, 1.5, -.6, 1.24, .11, .12, root);
  mesh(round, gold, 1.2, 1.62, -.6, .1, .12, .07, root);
  const gong = addGroup(THREE, root, 'Gamelan gong', 1.2, 1.44, -.6);
  mesh(round, bronze, 0, -.48, 0, .38, .38, .06, gong);
  mesh(round, gold, 0, -.48, .055, .11, .11, .06, gong);
  for (const gx of [-.13, .13]) mesh(box, wood, gx, -.08, 0, .02, .18, .02, gong);
  let phase = 0;
  return {
    root, hit: createHitBox(THREE, root, { radius: .75, y: .5 }),
    /** `amount` 0..1: the bars dip one after another and the gong swings gently. */
    update(dt, amount) {
      phase += dt * 6.5;
      bars.forEach((bar, i) => { bar.position.y = .39 - .022 * amount * Math.max(0, Math.sin(phase - i * 1.9)); });
      gong.rotation.x = .12 * amount * Math.sin(phase * .5);
    },
    reset() { phase = 0; },
  };
}
