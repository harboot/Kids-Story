import { addGroup } from '../../core/geometry.js';

// The faces of the cast: big shiny eyes that look about, brows of their own, rosy cheeks and
// a mouth that opens in a laugh, in surprise and while talking. All sizes are shares of the
// head (`s`); people.js says what a face feels through `show`.
const HIDDEN = ['eye', 'iris', 'cream', 'eyebrow'];

/** A half-moon mouth, one wide each way, with its corners up. */
function moon(THREE) {
  const shape = new THREE.Shape();
  shape.moveTo(-1, .3);
  shape.quadraticCurveTo(0, -.12, 1, .3);
  shape.bezierCurveTo(.82, -1.35, -.82, -1.35, -1, .3);
  return new THREE.ShapeGeometry(shape, 9);
}

export function createFace({ THREE, kit, joint, head: s, look }, { iris = 0x5a3420, lashes = false, cheeks = 0xe08468 } = {}) {
  const { mesh, round, matte } = kit, head = joint('head'), face = addGroup(THREE, head, 'Bright face'), ball = new THREE.SphereGeometry(1, 14, 10);
  face.scale.setScalar(s);
  const line = head.children.filter(part => part.isMesh && /^mouth/.test(part.name));
  for (const part of head.children) if (part.isMesh && HIDDEN.includes(part.name)) part.visible = false;
  const dark = matte(0x2a1c1a), brow = matte(look.face?.eyebrowColor ?? look.hair?.color ?? '#2c1c1a');
  const eyes = [-1, 1].map(side => {
    const eye = addGroup(THREE, face, 'Bright eye', side * .051, .112, .1, side * .3);
    mesh(ball, matte(0xfffdf8), 0, 0, 0, .0285, .0295, .012, eye);
    const gaze = addGroup(THREE, eye, 'Gaze', -side * .002, -.001, 0);
    mesh(ball, matte(iris), 0, 0, .006, .0205, .024, .011, gaze);
    mesh(ball, dark, 0, .001, .0115, .013, .0168, .0085, gaze);
    mesh(round, matte(0xffffff), .0065, .0095, .0195, .0062, .0072, .003, gaze);
    mesh(round, matte(0xffffff), -.006, -.008, .019, .0028, .0032, .002, gaze);
    const lid = mesh(new THREE.TorusGeometry(.0285, .0036, 5, 14, Math.PI * .84), dark, 0, .001, .007, 1, 1.04, 1, eye);
    lid.rotation.z = Math.PI * .08;
    if (lashes) for (const turn of [.45, .8, 1.15]) mesh(round, dark, side * .031 * Math.cos(turn * .7), .029 * Math.sin(turn), .006, .009, .0026, .0026, eye).rotation.z = side * turn;
    const arch = addGroup(THREE, face, 'Brow', side * .053, .155, .104, side * .32);
    for (const [x, y, size] of [[-.02, -.002, .95], [0, .003, 1], [.019, -.003, .78]]) mesh(round, brow, x * side, y, 0, .0155 * size, .0062 * size, .006, arch).rotation.z = -side * x * 12;
    return { eye, gaze, arch, side };
  });
  for (const side of [-1, 1]) mesh(round, matte(cheeks), side * .082, .068, .077, .019, .012, .008, face).rotation.y = side * .75;
  // The open mouth lies just in front of the closed one and grows out of it.
  const mouth = addGroup(THREE, face, 'Open mouth', 0, .044, .112);
  mesh(moon(THREE), matte(0x7c2433), 0, 0, 0, .034, .026, 1, mouth);
  mesh(new THREE.SphereGeometry(1, 10, 6), matte(0xfffaf0), 0, .0012, -.0012, .0255, .0055, .0032, mouth);
  mesh(new THREE.SphereGeometry(1, 10, 6), matte(0xe8707a), 0, -.0195, -.001, .0165, .0065, .0028, mouth);
  const oh = mesh(new THREE.SphereGeometry(1, 14, 8), matte(0x7c2433), 0, .036, .105, .0165, .0165, .006, face);
  oh.name = 'Round mouth'; oh.visible = false;

  return {
    /** `mood`: { joy, gasp, sad, angry, asleep, talk (0..1 now), x, y (gaze -1..1), blink }, all eased by the caller. */
    show({ joy = 0, gasp = 0, sad = 0, angry = 0, asleep = 0, talk = 0, x = 0, y = 0, blink = 0 }) {
      const shut = Math.max(blink, asleep), squint = .24 * joy + .16 * angry;
      for (const { eye, gaze, arch, side } of eyes) {
        eye.scale.set(1 + .1 * gasp, Math.max(.07, (1 + .2 * gasp - squint) * (1 - .93 * shut)), 1);
        gaze.position.set(-side * .002 + .0075 * x, -.001 + .006 * y, 0);
        arch.position.y = .155 + .012 * gasp + .005 * joy - .007 * angry + .003 * sad;
        arch.rotation.z = side * (.34 * angry - .36 * sad - .08 * gasp);
      }
      const open = Math.max(0, Math.min(1, Math.max(.95 * joy, .75 * talk) - 1.4 * gasp - .9 * asleep));
      mouth.visible = open > .1;
      mouth.scale.set(.78 + .24 * Math.max(joy, open * .4), Math.max(.05, open), 1);
      oh.visible = !mouth.visible && gasp > .12;
      oh.scale.set(.0165 * (.55 + .45 * gasp), .021 * gasp, .006);
      for (const part of line) part.visible = !mouth.visible && !oh.visible;
    },
  };
}
