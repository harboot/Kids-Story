// Kimci: a small fantasy child with a large head, long white hair, blue eyes, a white dress with
// fur trim and two long rabbit ears (user, 2027-01-01: always ears, never feathers or antennae;
// the reference's wings are left out). Her own rig: the humanoid builder has no chibi proportions.
// She stands on y 0 and faces +z; her own right hand is at -x.
import * as THREE from '../../vendor/three.module.min.js';
import { smooth } from '../../core/story-timeline.js';
import { createParasol } from './parasol.js';
import { createMold, sheet, strand } from '../mold.js';

const { Group, Mesh, Vector3, Quaternion, Matrix4 } = THREE;
export const WAIST = .86, HEAD = { y: .72, size: [.4, .36, .37] }, EAR = { length: .8, x: .17, y: .3 };
const SHOULDER = [.17, .29, 0], ARM = [.25, .25], HIP = [.1, .72], LEG = [.335, .325], ANKLE = .1, FINGERS = [-.036, -.012, .012, .036];
const INK = { skin: 0xffeadd, blush: 0xf7a8a0, hair: 0xf7f3f5, shade: 0xe3dbe8, cream: 0xf3dfb4, fur: 0xfffaf3, dress: 0xf4eee8, fold: 0xe6dcd8, belt: 0x352a2c, gold: 0xd9a748,
  tights: 0xf1e6e2, shoe: 0x241f24, lash: 0x3b2b36, iris: 0x3f8fe0, deep: 0x1d3f86, light: 0x9fdcff, mouth: 0x9c3442, tongue: 0xf08a8a, ear: 0xfaf5f3, inner: 0xf3b0ae };

/** A place on the front of the face at (x, y) from the head's middle, `lift` above the skin, and the turn that lays a flat thing on it. */
function onFace(x, y, lift = 0) {
  const [a, b, c] = HEAD.size, z = c * Math.sqrt(Math.max(.02, 1 - (x / a) ** 2 - (y / b) ** 2));
  const out = new Vector3(x / a ** 2, y / b ** 2, z / c ** 2).normalize();
  return { p: [x + out.x * lift, y + out.y * lift, z + out.z * lift], q: new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), out) };
}

export function createKimci() {
  const body = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const soft = new THREE.MeshLambertMaterial({ vertexColors: true });
  const object = new Group(), torso = new Group(), chest = new Group(), skirt = new Group(), head = new Group();
  object.name = 'Kimci';
  const part = (parent, name, mold, material = body) => {
    const mesh = new Mesh(mold.finish(), material);
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const group = (parent, x, y, z) => { const g = new Group(); g.position.set(x, y, z); parent.add(g); return g; };
  object.add(torso);
  torso.add(chest, skirt);
  chest.position.y = skirt.position.y = WAIST;
  chest.add(head);
  head.position.y = .36;

  // The dress: bodice, belt, a short cape over the shoulders and a bell skirt, all edged with fur.
  part(chest, 'bodice', createMold()
    .loft(INK.dress, [[-.02, .185, .15], [.12, .19, .16], [.26, .185, .15], [.36, .1, .095]])
    .loft(INK.belt, [[-.03, .197, .163], [.028, .2, .167]], 14)
    .box(INK.gold, [0, 0, .168], [.085, .062, .016]).box(INK.belt, [0, 0, .174], [.055, .034, .014])
    .ball(INK.belt, [0, .09, .162], [.021, .021, .014])
    .loft(INK.dress, [[.15, .285, .222], [.17, .283, .22], [.27, .225, .178], [.35, .13, .12]], 14)
    .fur(INK.fur, .345, .165, .145, .07, 13)
    .loft(INK.skin, [[.3, .07, .07], [.45, .066, .066]], 8));
  const bell = [[-.275, .41, .36], [-.2, .365, .315], [-.09, .275, .232], [.01, .19, .155]];
  part(skirt, 'skirt', createMold()
    .loft((x, y, z) => (Math.sin(Math.atan2(x, z) * 9) > .55 ? INK.fold : INK.dress), bell, 36)
    .fur(INK.fur, -.272, .4, .35, .06, 24)
    .ball(INK.belt, [0, -.07, .218], [.021, .021, .014]).ball(INK.belt, [0, -.155, .287], [.022, .022, .015]));

  // Arms and legs: two straight parts each, placed by `limb` below.
  const arms = [-1, 1].map(side => {
    const upper = group(chest, 0, 0, 0), fore = group(chest, 0, 0, 0), hand = group(chest, 0, 0, 0), name = side < 0 ? 'right' : 'left';
    part(upper, `${name} sleeve`, createMold().loft(INK.dress, [[-.25, .1, .1], [-.2, .112, .11], [-.08, .085, .085], [.02, .055, .055]], 10));
    part(fore, `${name} cuff`, createMold().loft(INK.tights, [[-.24, .044, .042], [0, .058, .056]], 8).fur(INK.fur, -.215, .047, .045, .036, 8));
    part(hand, `${name} palm`, createMold().smooth(INK.skin, [0, -.045, 0], [.05, .056, .03]), soft);
    hand.scale.setScalar(1.3); // large enough to read on a phone
    const tip = (x, y, long, turn) => {
      const finger = group(hand, x, y, 0);
      finger.rotation.z = turn;
      part(finger, `${name} finger`, createMold().smooth(INK.skin, [0, -long / 2, 0], [.0145, long / 2 + .01, .0145]), soft);
      return finger;
    };
    const thumb = tip(side * -.044, -.035, .05, side * -.75);
    thumb.rotation.x = .1;
    FINGERS.forEach((x, i) => { tip(side * x, -.086, i === 1 ? .086 : i === 3 ? .066 : .08, side * x * 3).rotation.x = .12; });
    return { side, upper, fore, hand };
  });
  const legs = [-1, 1].map(side => {
    const thigh = group(object, 0, 0, 0), shin = group(object, 0, 0, 0), foot = group(object, 0, 0, 0), name = side < 0 ? 'right' : 'left';
    part(thigh, `${name} thigh`, createMold().loft(INK.tights, [[-.335, .062, .063], [-.15, .078, .08], [.02, .088, .09]], 10));
    part(shin, `${name} shin`, createMold().loft(INK.tights, [[-.325, .044, .045], [-.12, .064, .067], [0, .066, .067]], 10).smooth(INK.tights, [0, 0, 0], [.068, .068, .069]));
    part(foot, `${name} shoe`, createMold()
      .fur(INK.fur, .055, .06, .06, .05, 9)
      .loft(INK.shoe, [[-.1, .062, .118, .045], [-.07, .07, .125, .045], [-.035, .058, .085, .02], [-.01, .046, .05, 0]], 12)
      .box(INK.shoe, [0, -.012, .062], [.1, .018, .024], [.5, 0, 0]));
    return { side, thigh, shin, foot };
  });

  // The head: a smooth face, hair in broad strands, and the ears.
  const skull = group(head, 0, .36, 0);
  part(skull, 'face', createMold()
    .smooth((x, y, z) => { const near = Math.hypot(Math.abs(x) - .6, (y + .36) * 1.5); return z > 0 && near < .2 ? INK.blush : INK.skin; }, [0, 0, 0], HEAD.size)
    .smooth(0xf9cdbb, onFace(0, -.1, .002).p, [.014, .011, .012]), soft);
  const eyes = [-1, 1].map(side => {
    const name = side < 0 ? 'right' : 'left', { p, q } = onFace(side * .152, -.035, -.004);
    const eye = group(skull, ...p), open = new Group();
    eye.quaternion.copy(q);
    eye.add(open);
    part(open, `${name} eye`, createMold()
      .smooth(INK.lash, [0, .004, 0], [.083, .104, .013]).smooth(0xffffff, [0, -.006, .004], [.073, .09, .013])
      .smooth(INK.iris, [side * -.006, -.008, .008], [.061, .083, .0135]).smooth(INK.light, [side * -.006, -.05, .012], [.038, .032, .012])
      .smooth(INK.deep, [side * -.006, -.002, .0125], [.032, .046, .0125])
      .smooth(0xffffff, [-.026, .037, .018], [.021, .024, .011]).smooth(0xffffff, [.024, -.04, .019], [.01, .011, .009])
      .add(new THREE.TorusGeometry(.083, .0125, 5, 14, Math.PI * .86), INK.lash, { p: [0, .028, .008], r: [0, 0, Math.PI * .07], s: [1, .94, 1] })
      .box(INK.lash, [side * .09, .045, .006], [.035, .012, .01], [0, 0, side * .6]), soft);
    const closed = part(eye, `${name} closed eye`, createMold().add(new THREE.TorusGeometry(.066, .0115, 5, 14, Math.PI), INK.lash, { s: [1, .72, 1] }), soft);
    closed.position.z = .014;
    const brow = onFace(side * .15, .115, .006);
    part(skull, `${name} brow`, createMold().smooth(0xcfc3cc, brow.p, [.048, .009, .009], [0, side * .35, side * -.12]), soft);
    return { side, open, closed };
  });
  const lips = onFace(0, -.175, 0), mouth = group(skull, ...lips.p);
  mouth.quaternion.copy(lips.q);
  const smile = part(mouth, 'smile', createMold().add(new THREE.TorusGeometry(.042, .0075, 5, 12, Math.PI * .8), INK.mouth, { p: [0, .025, .006], r: [0, 0, Math.PI * 1.1] }), soft);
  const sing = part(mouth, 'open mouth', createMold().smooth(INK.mouth, [0, 0, .002], [.047, .05, .012]).smooth(INK.tongue, [0, -.02, .008], [.029, .02, .01]), soft);

  const cap = createMold().smooth((x, y, z) => (Math.sin(Math.atan2(x, z) * 11) > .5 ? INK.shade : INK.hair), [0, .065, -.06], [.425, .395, .415]);
  // The fringe: strands from the crown down to just above the eyes, longer at the temples.
  for (const [x, drop, w] of [[-.29, -.05, .085], [-.19, .045, .088], [-.085, .035, .08], [.02, .06, .078], [.12, .04, .085], [.22, .045, .085], [.3, -.05, .08]]) {
    const low = onFace(x, drop, .02).p, mid = onFace(x * .86, .17, .05).p;
    cap.add(strand([[x * .3, .33, -.12], [x * .6, .395, .1], mid, low], u => w * Math.min(1, .55 + u * 1.5) * (1 - .75 * u ** 2.2), u => .028 * (1 - .6 * u), [1, 0, -x * 1.5]), INK.hair);
  }
  // A lock in front of each shoulder.
  for (const side of [-1, 1])
    cap.add(strand([[side * .33, .17, .14], [side * .395, -.08, .15], [side * .385, -.3, .17], [side * .33, -.47, .2]], u => .07 * (1 - .8 * u ** 2), () => .034, [.5, 0, -side]), INK.hair);
  part(skull, 'hair', cap);
  // The long hair behind: loose strands down to the hem, bent in `update`.
  const mane = createMold();
  for (let i = -5; i <= 5; i++) {
    const a = Math.PI + i * .32, far = Math.abs(i) / 5, long = 1.02 - far * .2 + (i % 2 ? .07 : 0);
    const out = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r - .03];
    const line = [out(.32, .12), out(.42, -.2), out(.43, -long * .6), out(.38, -long * .88), out(.46, -long)];
    mane.add(strand(line, u => .125 * Math.min(1, .6 + u * 2) * (1 - .85 * u ** 4), u => .045 * (1 - .5 * u), [Math.cos(a), 0, -Math.sin(a)], { steps: 12 }), i % 2 ? INK.hair : INK.shade);
    if (i % 2) mane.add(strand(line.map(([x, y, z]) => [x * .87, y * .96, z * .87]), u => .11 * (1 - .8 * u ** 3), () => .03, [Math.cos(a), 0, -Math.sin(a)], { steps: 12 }), INK.cream);
  }
  const loose = bendable(part(skull, 'long hair', mane));
  const ears = [-1, 1].map(side => {
    const ear = group(skull, side * EAR.x, EAR.y, -.03), w = u => .085 * Math.sin(Math.PI * (.2 + .8 * u) ** .9) ** .75 + .008, up = [[0, 0, 0], [0, EAR.length * .5, 0], [0, EAR.length, 0]];
    ear.rotation.z = side * -.2;
    const mesh = part(ear, `${side < 0 ? 'right' : 'left'} ear`, createMold()
      .add(strand(up, u => w(u) * 1.12, u => .038 * (1 - .5 * u), [1, 0, 0], { steps: 14, sides: 8 }), INK.ear)
      .add(strand([[0, .07, .024], [0, .4, .026], [0, EAR.length * .9, .014]], u => w(.08 + u * .84) * .62, () => .02, [1, 0, 0], { steps: 14, sides: 8 }), INK.inner)
      .fur(INK.hair, .02, .06, .05, .05, 7));
    return { side, bend: bendable(mesh) };
  });

  const parasol = createParasol();
  parasol.rotation.order = 'ZXY';
  chest.add(parasol);
  const S = new Vector3(), H = new Vector3(), E = new Vector3(), dir = new Vector3(), hinge = new Vector3(), side = new Vector3(), y = new Vector3(), x = new Vector3(), z = new Vector3();
  const basis = new Matrix4();
  const aim = (q, from, to, ref) => {
    y.subVectors(from, to).normalize();
    x.copy(ref).addScaledVector(y, -y.dot(ref)).normalize();
    return q.setFromRotationMatrix(basis.makeBasis(x, y, z.crossVectors(x, y)));
  };
  const palm = new Vector3(), UP = new Vector3(0, 1, 0), ZERO = new Vector3(), up = new Vector3();
  /** Two straight parts from `from` to `to`, bent toward `hint`; the end stays within reach. */
  function limb(first, second, from, to, hint, [a, b], backward = false) {
    S.set(...from); H.set(...to);
    dir.subVectors(H, S);
    const reach = Math.min(dir.length(), (a + b) * .995);
    dir.normalize();
    H.copy(S).addScaledVector(dir, reach);
    const along = (a * a - b * b + reach * reach) / (2 * reach), off = Math.sqrt(Math.max(0, a * a - along * along));
    side.set(...hint).addScaledVector(dir, -dir.dot(side)).normalize();
    E.copy(S).addScaledVector(dir, along).addScaledVector(side, off);
    hinge.crossVectors(side, dir);
    if (backward) hinge.negate(); // elbows and knees bend opposite ways; the axis itself never flips
    first.position.copy(S); aim(first.quaternion, S, E, hinge);
    second.position.copy(E); aim(second.quaternion, E, H, hinge);
  }

  function update(pose) {
    object.position.set(pose.x, pose.y, pose.z);
    object.rotation.y = pose.yaw;
    torso.position.set(pose.hips, -pose.dip, 0);
    torso.rotation.z = pose.lean * .4;
    chest.rotation.set(pose.pitch * .5, 0, pose.lean);
    const [side1, rise] = pose.drag;
    skirt.rotation.set(0, 0, pose.lean * .5 + side1 * .5);
    skirt.scale.set(1 + Math.max(0, -rise) * .7, 1, 1 + Math.max(0, -rise) * .7);
    head.rotation.set(pose.headPitch, pose.headYaw, pose.headRoll - pose.lean * .7);
    for (const arm of arms) {
      const to = arm.side < 0 ? pose.right : pose.left;
      const raised = smooth((to[1] - .02) / .32); // a low hand has its elbow behind, a raised one below
      limb(arm.upper, arm.fore, [arm.side * SHOULDER[0], SHOULDER[1], SHOULDER[2]], to, [arm.side * .55, -.2 - .8 * raised, -1 + .75 * raised], ARM, true);
      arm.hand.position.copy(H);
      // Along the forearm, or (facing 1) fingers up and spread toward the viewer.
      up.subVectors(H, E).normalize().multiplyScalar(1 - pose.facing * .5).addScaledVector(UP, pose.facing);
      aim(arm.hand.quaternion, ZERO, up, hinge.normalize().lerp(palm.set(Math.cos(pose.palms * Math.PI / 2), 0, arm.side * Math.sin(pose.palms * Math.PI / 2)), pose.facing));
      if (arm.side > 0) parasol.position.copy(H);
    }
    // The flower stays over her head whatever her chest does.
    parasol.visible = pose.parasol > .01;
    parasol.scale.setScalar(Math.max(.01, pose.parasol));
    parasol.rotation.set(-.17 - chest.rotation.x, pose.time * .12, .18 - pose.lean * .6);
    for (const leg of legs) {
      const tuck = pose.air * .1, ankle = [leg.side * .105, ANKLE + tuck, -tuck * .5];
      let toes = pose.air * .5;
      // In the air her legs swing a little, one after the other.
      ankle[2] += pose.kick * .09 * Math.sin(pose.time * 2.1 + (leg.side < 0 ? 0 : 2.2));
      ankle[1] += pose.kick * .03 * (1 + leg.side * Math.sin(pose.time * 1.3));
      if (pose.steps !== null) {
        // One foot stands still on the ground while the body passes over it, the other swings forward.
        const half = ((pose.steps + (leg.side < 0 ? 1 : 0)) % 2 + 2) % 2, reach = pose.stride / 2;
        const swing = half - 1;
        ankle[0] *= .6;
        ankle[2] = half < 1 ? reach - half * pose.stride : -reach + swing * swing * (3 - 2 * swing) * pose.stride;
        if (half >= 1) { const lift = Math.sin(Math.PI * swing); ankle[1] += lift * .2; toes = lift * .8 * (1 - swing); }
      }
      limb(leg.thigh, leg.shin, [leg.side * HIP[0] + pose.hips, HIP[1] - pose.dip, 0], ankle, [leg.side * .12, 0, 1], LEG);
      leg.foot.position.copy(H);
      leg.foot.rotation.set(toes, leg.side * .18, 0);
    }
    for (const eye of eyes) {
      const shut = Math.max(pose.blink, pose.joy, eye.side > 0 ? pose.wink : 0), happy = Math.max(pose.joy, eye.side > 0 ? pose.wink : 0) >= pose.blink;
      eye.open.visible = shut < .8;
      eye.open.scale.y = Math.max(.05, 1 - shut);
      eye.closed.visible = shut >= .8;
      eye.closed.rotation.z = happy ? 0 : Math.PI;
    }
    const open = Math.max(pose.mouth, pose.joy);
    sing.visible = open > .12;
    smile.visible = !sing.visible;
    sing.scale.set(1 + pose.joy * .25, Math.max(.15, open), 1);
    loose((h, out) => { out.x = -side1 * h * h * .55 - pose.headRoll * h * .35; out.y = Math.max(0, -rise) * h * h * .9; out.z = (-Math.max(0, -rise) * .8 - .02 - pose.blow * .9) * h * h; }, -1);
    for (const { side: s, bend } of ears) bend((h, out) => {
      out.x = (-side1 * .5 - s * pose.earHeart * .3) * h * h + s * (pose.earHeart * .42 - Math.min(0, -rise) * .6) * Math.sin(Math.PI * Math.min(1, h)) * .5;
      out.y = -Math.max(0, rise) * .5 * h * h - pose.earHeart * .09 * h * h;
      out.z = (-Math.max(0, rise) * 1.1 - pose.blow * .8) * h * h;
    }, 1);
  }
  return { object, update };
}

/** Bends a mesh by how far each corner is from its root along y (`way` 1 up, -1 down). */
function bendable(mesh) {
  const at = mesh.geometry.attributes.position, rest = at.array.slice(), out = { x: 0, y: 0, z: 0 };
  at.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  return (shape, way) => {
    for (let i = 0; i < rest.length; i += 3) {
      shape(Math.max(0, rest[i + 1] * way), out);
      at.array[i] = rest[i] + out.x; at.array[i + 1] = rest[i + 1] + out.y; at.array[i + 2] = rest[i + 2] + out.z;
    }
    at.needsUpdate = true;
  };
}

/** A soft low-poly heart, one unit wide, facing +z. */
export function heartGeometry() {
  const shape = new THREE.Shape();
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2, px = Math.sin(a) ** 3 * .5, py = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 32;
    i ? shape.lineTo(px, py) : shape.moveTo(px, py);
  }
  return new THREE.ExtrudeGeometry(shape, { depth: .1, bevelEnabled: true, bevelThickness: .09, bevelSize: .07, bevelSegments: 2, steps: 1 }).translate(0, 0, -.05);
}
export const petalGeometry = () => sheet(1, .42, { droop: .3, fold: .3 });
