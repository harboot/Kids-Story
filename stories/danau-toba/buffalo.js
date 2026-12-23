import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, hold } from '../../core/story-timeline.js';

// A water buffalo with wide, swept-back horns and a white egret riding on its back
// (Scenes 3 and 10). It chews and swishes its tail; a tap makes it lift its head and
// moo while the egret flutters up and lands again.
const DURATION = 2.6;

export function createBuffalo(THREE, scene, kit, { x, y = 0, z, yaw = 0, onMoo = () => {} }) {
  const { mesh, round, facet, box, matte } = kit;
  const hide = matte(0x5d5a5e), dark = matte(0x474449), pale = matte(0x8d8583), horn = matte(0xd8cbb0), eye = matte(0x201d20);
  const object = addGroup(THREE, scene, 'Water buffalo', x, y, z, yaw);
  // The body: a deep barrel, high shoulders, a rounded rump and a lighter chest.
  mesh(round, hide, 0, .92, -.05, .47, .45, .86, object);
  mesh(round, hide, 0, 1.05, .42, .40, .40, .43, object);
  mesh(round, hide, 0, .97, -.62, .43, .41, .40, object);
  mesh(round, pale, 0, .78, .60, .29, .26, .24, object);
  mesh(box, dark, 0, 1.40, .10, .07, .07, .95, object);
  for (const side of [-1, 1]) for (const lz of [.48, -.62]) {
    mesh(new THREE.CylinderGeometry(.14, .10, .66, 7), hide, side * .26, .42, lz, 1, 1, 1, object);
    mesh(new THREE.CylinderGeometry(.115, .13, .13, 7), dark, side * .26, .065, lz, 1, 1, 1, object);
  }
  const neck = addGroup(THREE, object, 'Buffalo neck', 0, 1.10, .72);
  mesh(round, hide, 0, -.02, .16, .24, .27, .36, neck);
  const head = addGroup(THREE, neck, 'Buffalo head', 0, 0, .42);
  mesh(round, hide, 0, .03, .08, .22, .22, .28, head);
  mesh(round, pale, 0, -.09, .34, .16, .13, .16, head);
  for (const side of [-1, 1]) {
    mesh(round, eye, side * .185, .09, .19, .035, .04, .035, head);
    mesh(round, dark, side * .065, -.05, .485, .028, .022, .018, head);
    // Each horn sweeps out, back and up in four tapering pieces.
    let from = new THREE.Vector3(side * .13, .20, .02);
    for (const [i, step] of [[.24, .03, -.10], [.20, .11, -.13], [.09, .17, -.10], [-.03, .15, -.03]].entries()) {
      const way = new THREE.Vector3(side * step[0], step[1], step[2]), length = way.length();
      const piece = mesh(new THREE.CylinderGeometry(.052 - i * .012, .064 - i * .012, length * 1.12, 6), i > 2 ? dark : horn, from.x + way.x / 2, from.y + way.y / 2, from.z + way.z / 2, 1, 1, 1, head);
      piece.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize());
      from = from.clone().add(way);
    }
  }
  const ears = [-1, 1].map(side => {
    const ear = addGroup(THREE, head, 'Buffalo ear', side * .2, .06, -.02);
    mesh(facet, hide, side * .13, -.02, 0, .16, .055, .09, ear);
    return ear;
  });
  const jaw = addGroup(THREE, head, 'Buffalo jaw', 0, -.16, .18);
  mesh(round, dark, 0, -.01, .12, .11, .05, .15, jaw);
  const tail = addGroup(THREE, object, 'Buffalo tail', 0, 1.12, -.98);
  mesh(box, hide, 0, -.30, -.03, .045, .6, .045, tail);
  mesh(facet, dark, 0, -.64, -.03, .07, .14, .07, tail);

  // The egret on its back.
  const egret = addGroup(THREE, object, 'Egret on the buffalo', 0, 1.42, -.32);
  const white = matte(0xfaf6ea), leg = matte(0x4e4a42), bill = matte(0xf0b23e);
  for (const side of [-1, 1]) mesh(box, leg, side * .035, .09, 0, .014, .2, .014, egret);
  mesh(round, white, 0, .25, -.02, .085, .09, .16, egret);
  mesh(box, white, 0, .39, .12, .045, .24, .05, egret).rotation.x = .18;
  mesh(round, white, 0, .52, .16, .055, .052, .07, egret);
  mesh(facet, bill, 0, .51, .27, .018, .018, .09, egret);
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, egret, 'Egret wing', side * .07, .29, -.02);
    mesh(facet, white, side * .13, -.01, -.03, .16, .025, .12, wing);
    return wing;
  });

  const moo = createActionClock(DURATION);
  let time = 0, flap = 0;
  return {
    id: 'buffalo', object, hit: createHitBox(THREE, object, { radius: 1, y: .95 }),
    get mooing() { return moo.t; },
    onTap() { if (!moo.active) { moo.start(); onMoo(); } },
    update(dt) {
      time += dt;
      const t = moo.update(dt), call = t < 0 ? 0 : hold(t, [.05, 1.6], .5), fly = t < 0 ? 0 : hold(t, [.35, 1.7], .6);
      neck.rotation.x = .26 + .05 * Math.sin(time * .8) - .52 * call;
      head.rotation.y = .12 * Math.sin(time * .5);
      jaw.rotation.x = .05 + .05 * Math.sin(time * 2.6) + .30 * call;
      tail.rotation.z = (.24 + .25 * call) * Math.sin(time * 1.7);
      tail.rotation.x = -.12;
      ears.forEach((ear, i) => { ear.rotation.z = (i ? 1 : -1) * (.10 * Math.sin(time * 1.3 + i) + .25 * call); });
      flap += dt * 11;
      egret.position.y = 1.42 + .62 * fly;
      egret.rotation.y = .5 * Math.sin(time * .35);
      wings.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * (-1.25 * (1 - fly) + .55 * fly * Math.sin(flap)); });
    },
    reset() { time = 0; flap = 0; moo.reset(); },
  };
}
