import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { loftGeometry } from './bird-shapes.js';
import { createTapper } from './tapper.js';

// The farm's furry ones: the pigs of the farmyard (scene 3) and the cat of the cottage
// (scene 5). They face +z and stand on y = 0. The chickens and the turkey are in poultry.js.

// A pig's table: [z, half width, half height, centre height], rump to cheeks.
const PIG = [[-1, .12, .14, .3], [-.86, .6, .62, .1], [-.5, .95, .96, .02], [0, 1, 1, 0], [.45, .92, .92, .04], [.78, .74, .76, .1], [1, .4, .44, .1]];
const PIG_HEAD = [[-.9, .4, .44, 0], [-.55, .88, .9, .02], [0, 1, 1, 0], [.45, .72, .74, -.06], [.78, .46, .44, -.14], [.98, .4, .38, -.16]];

/**
 * A pink pig. pose(dt, { roll (over on his back and up again, 0 to 1), sniff, glad }).
 * `adult` makes a big sleepy sow lying on her side of straw (she only breathes).
 */
export function createPig(THREE, parent, kit, x, z, yaw, { name = 'Piglet', size = 1, adult = false } = {}) {
  const { mesh, matte, round } = kit, skin = kit.birdSkin ??= new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const object = addGroup(THREE, parent, name, x, 0, z, yaw), body = addGroup(THREE, object, `${name} body`, 0, .55 * size, 0);
  const shade = (k, up, speck) => [0xe99f9b, 0xf0aeaa, 0xf6bdb6, 0xfac9c0][Math.min(3, Math.floor((up + 1) * 1.5 + speck))];
  const shapes = kit.pigShapes ??= { body: loftGeometry(THREE, PIG, 12, shade), head: loftGeometry(THREE, PIG_HEAD, 12, shade), hoof: new THREE.CylinderGeometry(.8, 1, 1, 7), ear: new THREE.ConeGeometry(1, 1, 4) };
  const s = size, pink = matte(0xf4b8b1), rose = matte(0xe58a88), dark = matte(0x6e4a48);
  mesh(shapes.body, skin, 0, 0, 0, .4 * s, .36 * s, .58 * s, body);
  const head = addGroup(THREE, body, `${name} head`, 0, .1 * s, .55 * s);
  mesh(shapes.head, skin, 0, 0, 0, .3 * s, .28 * s, .32 * s, head);
  const snout = addGroup(THREE, head, `${name} snout`, 0, -.045 * s, .31 * s);
  mesh(shapes.hoof, rose, 0, 0, 0, .135 * s, .09 * s, .11 * s, snout).rotation.x = Math.PI / 2;
  const ears = [-1, 1].map(side => {
    for (const [px, py] of [[.045, .005]]) mesh(round, dark, side * px * s, py * s, .047 * s, .024 * s, .034 * s, .01 * s, snout);
    const eye = mesh(round, matte(0x1f1b20), side * .15 * s, .09 * s, .215 * s, .036 * s, (adult ? .008 : .042) * s, .024 * s, head);
    eye.name = 'Pig eye';
    if (!adult) mesh(round, kit.birdShine ??= new THREE.MeshBasicMaterial({ color: 0xffffff }), side * .143 * s, .106 * s, .236 * s, .012 * s, .012 * s, .007 * s, head);
    mesh(round, matte(0xf39c98), side * .19 * s, -.01 * s, .18 * s, .05 * s, .035 * s, .03 * s, head);
    const ear = addGroup(THREE, head, `${name} ear`, side * .17 * s, .2 * s, .02 * s);
    mesh(shapes.ear, pink, side * .03 * s, .05 * s, .03 * s, .1 * s, .2 * s, .04 * s, ear).rotation.set(.75, 0, side * -.5);
    return { ear, eye, side };
  });
  // A curly tail.
  const curl = kit.pigTail ??= new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => new THREE.Vector3(Math.sin(i * .95) * .05, .02 + Math.cos(i * .95) * .05, -i * .014))), 20, .014, 5);
  const tail = addGroup(THREE, body, `${name} tail`, 0, .13 * s, -.57 * s);
  mesh(curl, rose, 0, 0, 0, 1.5 * s, 1.5 * s, 1.5 * s, tail);
  const legs = adult ? [] : [[-.2, .3], [.2, .3], [-.2, -.3], [.2, -.3]].map(([lx, lz]) => {
    const leg = addGroup(THREE, body, `${name} leg`, lx * s, -.22 * s, lz * s);
    mesh(shapes.hoof, pink, 0, -.13 * s, 0, .075 * s, .28 * s, .08 * s, leg);
    mesh(shapes.hoof, dark, 0, -.295 * s, .006 * s, .068 * s, .07 * s, .076 * s, leg);
    return leg;
  });
  if (adult) { body.rotation.z = 1.2; body.position.y = .36 * s; }
  let time = 0, nose = 0;
  return { object, body, head,
    reset() { time = nose = 0; },
    pose(dt, { roll = 0, sniff = 0, glad = 0 } = {}) {
      time += dt;
      nose += (sniff - nose) * Math.min(1, dt * 5);
      const breath = 1 + .025 * Math.sin(time * (adult ? 1.3 : 2.4));
      body.scale.set(breath, breath, 1);
      if (!adult) {
        body.rotation.z = 2.3 * roll;
        body.position.y = s * (.55 - .2 * Math.sin(Math.PI * .5 * Math.min(1, roll * 1.4)) + .1 * glad * Math.abs(Math.sin(time * 6)));
        head.rotation.set(.3 * nose + .05 * Math.sin(time * 1.1), .28 * Math.sin(time * .55) * (1 - roll), 0);
        legs.forEach((leg, i) => { leg.rotation.x = .55 * roll * Math.sin(time * 8 + i * 1.6); });
      }
      snout.position.z = s * (.31 + .012 * Math.sin(time * 9) * (.3 + nose));
      tail.rotation.z = (.25 + .9 * Math.max(glad, roll)) * Math.sin(time * (adult ? 1 : 5));
      for (const { ear, eye, side } of ears) {
        ear.rotation.z = side * .12 * Math.max(0, Math.sin(time * 1.7 + side)) ** 4;
        if (!adult) eye.scale.y = .042 * s * ((time % 3.3) < .13 ? .12 : 1);
      }
    } };
}

/** A fat ginger cat that sits; pose(dt, { arch (back up, tail high), purr, look }). */
export function createCat(THREE, scene, kit, x, z, yaw, sound, { parent = scene } = {}) {
  const { mesh, matte, round } = kit;
  const object = addGroup(THREE, parent, 'Cat', x, 0, z, yaw);
  const model = addGroup(THREE, object, 'Cat model');
  model.scale.setScalar(1.6);
  const fur = matte(0xd9893f), light = matte(0xffe1b9), stripe = matte(0x9f532a);
  const nose = matte(0xba635d), innerEar = matte(0xe5a092);
  const green = matte(0x93b953), pupil = matte(0x212124), glint = matte(0xfff7de);
  const body = addGroup(THREE, model, 'Cat body', 0, .3, 0);
  mesh(round, fur, 0, -.025, -.11, .31, .26, .36, body);
  mesh(round, fur, 0, .11, .13, .24, .33, .25, body);
  mesh(round, light, 0, .07, .29, .165, .225, .105, body);
  for (const side of [-1, 1]) {
    mesh(round, fur, side * .21, .18, -.18, .16, .175, .20, model);
    mesh(round, fur, side * .20, .068, -.07, .10, .063, .13, model);
    const foreleg = new THREE.CylinderGeometry(.063, .083, .30, 8);
    mesh(foreleg, fur, side * .11, .22, .245, 1, 1, 1, model).rotation.x = .1;
    mesh(round, light, side * .11, .061, .29, .084, .062, .115, model);
  }
  const head = addGroup(THREE, body, 'Cat head', 0, .395, .24);
  mesh(round, fur, 0, 0, 0, .242, .205, .197, head);
  const earProfile = new THREE.Shape();
  earProfile.moveTo(-.09, 0);
  earProfile.lineTo(-.038, .143);
  earProfile.quadraticCurveTo(-.024, .17, -.008, .145);
  earProfile.lineTo(.088, 0);
  earProfile.closePath();
  const ear = new THREE.ExtrudeGeometry(earProfile, {
    depth: .055, bevelEnabled: true, bevelSize: .012, bevelThickness: .01,
    bevelSegments: 1, curveSegments: 3,
  });
  const earInset = new THREE.ShapeGeometry(earProfile, 3);
  const whisker = new THREE.CylinderGeometry(.002, .005, 1, 5);
  for (const side of [-1, 1]) {
    const upright = addGroup(THREE, head, 'Cat ear', side * .152, .135, .008);
    upright.rotation.z = side * -.29;
    upright.scale.x = -side;
    mesh(ear, fur, 0, 0, 0, 1, 1, 1, upright);
    mesh(earInset, innerEar, 0, .015, .066, .60, .68, 1, upright);
    const eye = addGroup(THREE, head, 'Cat eye', side * .106, .028, .163, side * .26);
    mesh(round, pupil, 0, 0, 0, .062, .049, .025, eye);
    mesh(round, green, 0, 0, .017, .050, .039, .019, eye);
    mesh(round, pupil, 0, 0, .033, .014, .035, .007, eye);
    mesh(round, glint, -.012, .015, .038, .012, .011, .004, eye);
    mesh(round, light, side * .057, -.059, .181, .085, .061, .061, head);
    for (let row = 0; row < 3; row++) {
      const root = new THREE.Vector3(side * .098, -.057 - row * .013, .221);
      const tip = new THREE.Vector3(side * (.285 - row * .018), -.025 - row * .048, .200);
      const direction = tip.clone().sub(root);
      const center = root.addScaledVector(direction, .5);
      const strand = mesh(whisker, glint, center.x, center.y, center.z, 1, direction.length(), 1, head);
      strand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    }
  }
  mesh(round, light, 0, -.103, .171, .071, .043, .049, head);
  mesh(round, nose, 0, -.032, .229, .038, .025, .019, head);
  for (const offset of [-.071, 0, .071]) {
    const mark = mesh(round, stripe, offset, .151, .126, .021, .066, .017, head);
    mark.rotation.set(-.55, 0, offset * -4);
  }
  const tail = addGroup(THREE, body, 'Cat tail', 0, -.055, -.375);
  const curl = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(.05, .12, -.12),
    new THREE.Vector3(.13, .35, -.21), new THREE.Vector3(.17, .57, -.17),
    new THREE.Vector3(.13, .68, -.07),
  ]);
  const tailShape = new THREE.TubeGeometry(curl, 20, .052, 7, false);
  const tailMaterial = matte(0xffffff).clone();
  tailMaterial.vertexColors = true;
  const tailColors = [];
  for (let ring = 0; ring <= 20; ring++) {
    const color = [9, 10, 14, 15, 19, 20].includes(ring) ? stripe.color : fur.color;
    for (let vertex = 0; vertex < 8; vertex++) tailColors.push(color.r, color.g, color.b);
  }
  tailShape.setAttribute('color', new THREE.Float32BufferAttribute(tailColors, 3));
  mesh(tailShape, tailMaterial, 0, 0, 0, 1, 1, 1, tail);
  mesh(round, stripe, .13, .68, -.07, .052, .055, .052, tail);
  const react = createTapper(2.2);
  let wag = 0;
  return {
    object, model, head,
    hit: createHitBox(THREE, object, { y: .55, radius: .7 }),
    get busy() { return react.tap.active; },
    onTap() { react.tap.trigger(); sound('purr'); },
    reset() { wag = 0; react.reset(); },
    pose(dt, { arch = 0, purr = 0, look = 0, talk = 0 } = {}) {
      react.update(dt);
      wag += dt * 2.5;
      const happy = Math.max(purr, react.value);
      body.position.y = .3 + .1 * arch;
      body.rotation.x = -.1 * arch;
      body.scale.set(1, 1 + .12 * arch, 1);
      head.rotation.set(-.25 * happy + .1 * arch + .05 * talk * Math.sin(wag * 5), .6 * look, .2 * happy * Math.sin(wag));
      tail.rotation.set(-.4 - .9 * arch + .2 * Math.sin(wag), .3 * Math.sin(wag * .7), 0);
    },
  };
}
