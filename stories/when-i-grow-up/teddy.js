import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

/** A five-pointed star (or a heart), a flat extruded shape about `size` across, facing +z. */
export function starGeometry(THREE, size = .2, depth = .03) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = size / 2 * (i % 2 ? .5 : 1); shape[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
}
export function heartGeometry(THREE, size = .6, depth = .16) {
  const shape = new THREE.Shape(), s = size / 2;
  shape.moveTo(0, -s);
  shape.bezierCurveTo(-s * .5, -s * .55, -s * 1.1, -s * .05, -s, s * .42);
  shape.bezierCurveTo(-s * .9, s * .95, -s * .2, s * 1, 0, s * .45);
  shape.bezierCurveTo(s * .2, s * 1, s * .9, s * .95, s, s * .42);
  shape.bezierCurveTo(s * 1.1, -s * .05, s * .5, -s * .55, 0, -s);
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 1, curveSegments: 5 }).translate(0, 0, -depth / 2);
}

/**
 * Teddy, the patient: a big plush bear sitting down (origin under his seat, +z forward)
 * with his arms spread for a hug. `poorly` 0..1 lets head and arms droop, `bandage` 0..1
 * is the star plaster on his tummy. Tap: he waves, then wiggles.
 */
export function createTeddy(THREE, scene, kit, { x = 0, y = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, round, matte } = kit, fur = matte(0xc08a52), light = matte(0xecd0a0), dark = matte(0x33241c), blue = matte(0x4a90d8);
  const object = addGroup(THREE, scene, 'Teddy', x, y, z, yaw), body = addGroup(THREE, object, 'Teddy body');
  mesh(round, fur, 0, .4, 0, .36, .42, .32, body); mesh(round, light, 0, .38, .12, .25, .3, .23, body);
  const legs = [-1, 1].map(s => { const leg = addGroup(THREE, body, s < 0 ? 'Teddy knee' : 'Teddy leg', s * .24, .14, .1); mesh(round, fur, 0, 0, .24, .15, .14, .3, leg); mesh(round, light, s * .01, .01, .5, .12, .13, .06, leg); return leg; });
  mesh(new THREE.TorusGeometry(.2, .035, 5, 14).rotateX(Math.PI / 2), blue, 0, .72, .03, 1, 1, 1, body);
  for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.08, .16, 5).rotateZ(s * Math.PI / 2), blue, s * .1, .7, .25, 1, 1, .6, body);
  const head = addGroup(THREE, body, 'Teddy head', 0, .76, .02);
  mesh(round, fur, 0, .2, 0, .3, .27, .27, head); mesh(round, light, 0, .13, .23, .14, .11, .1, head); mesh(round, dark, 0, .18, .32, .05, .035, .03, head);
  for (const s of [-1, 1]) { mesh(round, fur, s * .23, .42, 0, .1, .1, .06, head); mesh(round, light, s * .23, .42, .04, .06, .06, .035, head); mesh(round, dark, s * .11, .26, .24, .032, .04, .025, head); }
  const mouth = addGroup(THREE, head, 'Teddy mouth', 0, .08, .315); mesh(round, matte(0x7a2a30), 0, 0, 0, .06, .055, .02, mouth); mesh(round, matte(0xff8a9a), 0, -.02, .012, .036, .026, .014, mouth);
  const arms = [-1, 1].map(s => {
    const arm = addGroup(THREE, body, 'Teddy arm', s * .28, .6, .04);
    mesh(round, fur, s * .22, 0, .03, .25, .12, .12, arm); mesh(round, light, s * .42, 0, .05, .07, .09, .09, arm);
    return { arm, s };
  });
  const star = mesh(starGeometry(THREE, .3), matte(0xffd23a), 0, .44, .345, 1, 1, 1, body);
  star.name = 'Star bandage'; star.rotation.x = -.12;
  const armStar = mesh(starGeometry(THREE, .19), matte(0xff8ab8), -.2, 0, .145, 1, 1, 1, arms[0].arm); armStar.name = 'Arm bandage';
  const hit = createHitBox(THREE, object, { radius: .8, y: .6, name: 'Teddy hit area' });
  let time = 0, wanted = [0, 0], shown = [0, 0], swing = 0;
  const tap = createTapReaction({ duration: 2.4, variations: 2, apply(t, v) { wanted = [0, 0]; wanted[v] = hold(t * 2.4, [.05, 1.6], .5); }, rest() { wanted = [0, 0]; } });
  const teddy = {
    id: 'teddy', object, hit, poorly: 0, glad: 0, bandage: 1,
    /** For the check-ups, 0..1: `open` mouth, `kick` of the right leg, `sticker` on the arm. */
    open: 0, kick: 0, sticker: 0,
    onTap() { sound(tap.trigger() ? 'giggle' : 'teddy'); },
    update(dt) {
      time += dt; swing += dt * 6; tap.update(dt);
      shown = shown.map((v, i) => v + Math.max(-dt * 2.4, Math.min(dt * 2.4, wanted[i] - v)));
      const wave = shown[0], joy = Math.max(shown[1], teddy.glad), low = teddy.poorly;
      body.rotation.z = .07 * joy * Math.sin(swing); body.position.y = .06 * joy * Math.sin(swing) ** 2;
      head.rotation.set(-.14 * teddy.open + .32 * low + .03 * Math.sin(time * 1.4), .12 * Math.sin(time * .7) * (1 - low) * (1 - teddy.open), .16 * low + .1 * wave);
      for (const { arm, s } of arms) arm.rotation.z = s * (-.85 * low + .75 * joy + (s > 0 ? 1.05 * wave : 0) + .22 * Math.sin(swing) * Math.max(joy, s > 0 ? wave : 0));
      mouth.visible = teddy.open > .02; mouth.scale.set(.6 + .4 * teddy.open, Math.max(.01, teddy.open), 1);
      legs[0].rotation.x = -.6 * teddy.kick;
      armStar.visible = teddy.sticker > .01; armStar.scale.setScalar(Math.max(.01, teddy.sticker));
      star.visible = teddy.bandage > .01; star.scale.setScalar(Math.max(.01, teddy.bandage));
    },
    reset() { tap.reset(); time = swing = 0; shown = [0, 0]; Object.assign(teddy, { poorly: 0, glad: 0, bandage: 1, open: 0, kick: 0, sticker: 0 }); object.position.set(x, y, z); object.rotation.set(0, yaw, 0); teddy.update(0); },
  };
  teddy.update(0);
  return teddy;
}

/** The red wagon Teddy arrives in; `roll` (metres) turns the wheels. Its load sits at `bed` height. */
export function createWagon(THREE, scene, kit, { x = 0, z = 0 } = {}) {
  const { mesh, box, matte } = kit, red = matte(0xe8503c), dark = matte(0x34404e), white = matte(0xffffff);
  const object = addGroup(THREE, scene, 'Red wagon', x, 0, z, Math.PI / 2); // forward is +x in the room
  mesh(box, red, 0, .36, 0, .94, .07, 1.4, object); mesh(box, matte(0x8ac8f0), 0, .42, 0, .8, .06, 1.24, object);
  for (const s of [-1, 1]) { mesh(box, red, s * .46, .47, 0, .05, .2, 1.4, object); mesh(box, red, 0, .47, s * .69, .94, .2, .05, object); }
  for (const s of [-1, 1]) mesh(box, dark, s * .3, .8, -.82, .04, .75, .04, object); mesh(box, dark, 0, 1.16, -.82, .64, .05, .05, object); // push bar
  const wheels = [-1, 1].flatMap(sx => [-1, 1].map(sz => {
    const wheel = addGroup(THREE, object, 'Wagon wheel', sx * .5, .2, sz * .45);
    mesh(new THREE.CylinderGeometry(.2, .2, .08, 12).rotateZ(Math.PI / 2), dark, 0, 0, 0, 1, 1, 1, wheel); mesh(box, white, sx * .045, 0, 0, .02, .24, .06, wheel); mesh(box, white, sx * .045, 0, 0, .02, .06, .24, wheel);
    return wheel;
  }));
  return { object, bed: .45, roll(distance) { for (const wheel of wheels) wheel.rotation.x = distance / .2; } };
}
