// Rapunzel in AR, opened from the last scene (The Complete Story): Rapunzel up close on
// a round patch of grass, with her very long braid lying round her, flowers woven in.
// She sings, spins so that the braid flies out round her, waves, and a songbird lands
// on her hand. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { smooth } from '../../core/story-timeline.js';
import { braidMaterials, createPerson } from './characters.js';
import { addFlowerClump, addSongbird } from './critters.js';

export const AR_RAPUNZEL_HEIGHT = 1; // meters, from her feet to the top of her head
export const AR_RAPUNZEL_CYCLE = 31; // seconds until the program starts again
// The program: from-to in seconds. `turn` is the spin itself, inside `spin`.
export const AR_RAPUNZEL_STEPS = Object.freeze({ sing: [1, 8], spin: [9, 16], turn: [9.7, 15], wave: [17.4, 20.6], bird: [21.6, 29.6] });
const S = AR_RAPUNZEL_STEPS;

const TAU = Math.PI * 2;
const during = (t, [a, b], edge = .8) => smooth((t - a) / edge) * smooth((b - t) / edge);
const mix = (a, b, k) => a + (b - a) * k;

// Story units (one is about 57 cm).
const GRASS = { radius: 1.3, height: .08 };
const LINKS = 84, STEP = .084; // the braid: how many plaits, and how far apart
const SAMPLES = 180;
const TURNS = 2;

function buildGrass(THREE, kit, parent) {
  const { mesh, matte } = kit, grass = addGroup(THREE, parent, 'AR grass', 0, 0, 0), { radius, height } = GRASS;
  mesh(new THREE.CylinderGeometry(radius * .97, radius, height * .6, 32), matte(0x8a6a48), 0, height * .3, 0, 1, 1, 1, grass);
  mesh(new THREE.CylinderGeometry(radius * .95, radius * .985, height * .5, 32), matte(0x7fae5a), 0, height * .75, 0, 1, 1, 1, grass);
  const rim = addGroup(THREE, grass, 'AR flowers', 0, height, 0);
  const colors = [[0xf28ab2, 0xffffff], [0xffd75e, 0xffffff], [0xb58ae0, 0xf28ab2]];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU + .35;
    addFlowerClump(kit, rim, Math.cos(a) * radius * .87, Math.sin(a) * radius * .87, colors[i % 3], { count: 4, spread: .09, h: .13 + .04 * (i % 2) });
  }
}

/**
 * The braid: a chain of plaits laid along a path each frame (instanced: a few draws).
 * At rest it falls down her back and lies in a spiral round her on the grass; `fly`
 * (0..1) lifts it into a wide spiral in the air. `angleAt(s)` is how far the braid has
 * turned round her at s (0 at her neck, 1 at the tip), so that the tip trails behind.
 */
function createLongBraid(THREE, kit, parent) {
  const braid = addGroup(THREE, parent, 'AR long braid', 0, 0, 0);
  const { gold, light } = braidMaterials(THREE), ball = new THREE.IcosahedronGeometry(1, 1);
  const instanced = (material, count, name) => {
    const mesh = new THREE.InstancedMesh(ball, material, count);
    mesh.name = name;
    mesh.frustumCulled = false;
    braid.add(mesh);
    return mesh;
  };
  const strands = [instanced(gold, LINKS, 'Braid gold'), instanced(light, LINKS, 'Braid light')];
  const blooms = [];
  for (let i = 7; i < LINKS - 3; i += 7) blooms.push(i);
  const petals = instanced(new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), blooms.length * 5, 'Braid petals');
  const hearts = instanced(kit.matte(0xffd75e), blooms.length, 'Braid flower hearts');
  const pinks = [0xffffff, 0xf59ac0, 0xc79af0].map(c => new THREE.Color(c));
  blooms.forEach((_, b) => { for (let p = 0; p < 5; p++) petals.setColorAt(b * 5 + p, pinks[b % 3]); });
  const tip = addGroup(THREE, braid, 'AR braid tip', 0, 0, 0);
  kit.mesh(kit.round, kit.matte(0x6f9a58), 0, 0, 0, .1, .045, .1, tip);
  kit.mesh(kit.round, light, 0, .12, 0, .075, .12, .075, tip);

  const path = Array.from({ length: SAMPLES + 1 }, () => new THREE.Vector3()), far = new Float32Array(SAMPLES + 1);
  const at = Array.from({ length: LINKS }, () => new THREE.Vector3());
  const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), out = new THREE.Vector3(), point = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const basis = new THREE.Matrix4(), matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), tilt = new THREE.Quaternion(), tilted = new THREE.Quaternion(), size = new THREE.Vector3(), z = new THREE.Vector3(0, 0, 1);

  function lay(anchor, angleAt, fly, time) {
    for (let i = 0; i <= SAMPLES; i++) {
      const s = i / SAMPLES;
      const drop = Math.min(1, s / .2), round = Math.max(0, (s - .15) / .85);
      // On the grass: down her back, clear of her skirt, then round her in a spiral.
      const restY = GRASS.height + .07 + 1.3 * (1 - drop) ** 1.35, restR = .16 + .3 * smooth(drop) + .5 * round, restA = 2.6 * Math.PI * round;
      // In the air: out from her neck in a wide, gently waving spiral.
      const airY = 1.42 - .62 * s ** 1.1 + .07 * Math.sin(s * 9 - time * 5) * s, airR = .16 + 1.02 * s ** .62, airA = 1.5 * Math.PI * s;
      const r = mix(restR, airR, fly), a = Math.PI + angleAt(s) - mix(restA, airA, fly);
      path[i].set(Math.sin(a) * r, mix(restY, airY, fly) + Math.sin(Math.PI * fly) * .12 * round, Math.cos(a) * r);
    }
    // The first part follows her head.
    out.copy(anchor).sub(path[0]);
    for (let i = 0; i < SAMPLES * .15; i++) path[i].addScaledVector(out, (1 - i / (SAMPLES * .15)) ** 2);
    for (let i = 1; i <= SAMPLES; i++) far[i] = far[i - 1] + path[i].distanceTo(path[i - 1]);
    // Plaits at even distances along the path, never farther apart than STEP (no gaps).
    const step = Math.min(STEP, far[SAMPLES] / (LINKS - 1));
    let k = 1;
    for (let i = 0; i < LINKS; i++) {
      while (k < SAMPLES && far[k] < i * step) k++;
      at[i].lerpVectors(path[k - 1], path[k], Math.min(1, (i * step - far[k - 1]) / Math.max(1e-6, far[k] - far[k - 1])));
    }
    let bloom = 0;
    for (let i = 0; i < LINKS; i++) {
      T.subVectors(at[Math.min(LINKS - 1, i + 1)], at[Math.max(0, i - 1)]).normalize();
      // N points away from the braid's middle: outward where it hangs, up where it lies.
      N.copy(at[i]).setY(0).normalize().multiplyScalar(Math.abs(T.y)).addScaledVector(up, 1.001 - Math.abs(T.y));
      N.addScaledVector(T, -N.dot(T)).normalize();
      B.crossVectors(T, N);
      q.setFromRotationMatrix(basis.makeBasis(B, T, N));
      const taper = i < 4 ? .8 + .05 * i : 1 - .3 * Math.max(0, (i - LINKS * .7) / (LINKS * .3)), side = i % 2 ? 1 : -1;
      strands.forEach((mesh, n) => { // two strands crossing at each plait
        const s = n ? -side : side;
        tilted.copy(q).multiply(tilt.setFromAxisAngle(z, s * .5));
        point.copy(at[i]).addScaledVector(B, s * .036 * taper);
        mesh.setMatrixAt(i, matrix.compose(point, tilted, size.set(.056 * taper, .078, .064 * taper)));
      });
      if (blooms[bloom] === i) {
        const lift = .07 * taper;
        for (let p = 0; p < 5; p++) {
          const a = p / 5 * TAU;
          point.copy(at[i]).addScaledVector(N, lift).addScaledVector(B, Math.cos(a) * .042).addScaledVector(T, Math.sin(a) * .042);
          petals.setMatrixAt(bloom * 5 + p, matrix.compose(point, q, size.set(.032, .032, .014)));
        }
        point.copy(at[i]).addScaledVector(N, lift + .012);
        hearts.setMatrixAt(bloom, matrix.compose(point, q, size.set(.02, .02, .016)));
        bloom++;
      }
    }
    tip.position.copy(at[LINKS - 1]);
    tip.quaternion.copy(q);
    for (const mesh of [...strands, petals, hearts]) mesh.instanceMatrix.needsUpdate = true;
  }
  return { braid, at, lay };
}

function createBird(THREE, kit, parent) {
  const bird = addGroup(THREE, parent, 'AR bird', 0, 0, 0);
  bird.scale.setScalar(1.7);
  addSongbird(THREE, kit, bird, 0, 0, 0, 0);
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, bird, 'AR bird wing', side * .035, .085, 0);
    kit.mesh(kit.round, kit.matte(0x3f6fae), side * .055, 0, -.01, .06, .01, .04, wing);
    return wing;
  });
  return { bird, wings };
}

function createNotes(THREE, kit, parent) {
  return [0xf2b63a, 0xf28ab2, 0x7fb6f0, 0xb58ae0].map((color, i) => {
    const note = addGroup(THREE, parent, 'AR song note', 0, 0, 0), ink = kit.matte(color);
    kit.mesh(kit.round, ink, 0, 0, 0, .045, .035, .025, note).rotation.z = .4;
    kit.mesh(kit.box, ink, .036, .085, 0, .013, .16, .013, note);
    kit.mesh(kit.box, ink, .066, .15, 0, .07, .022, .013, note).rotation.z = -.45;
    note.visible = false;
    return { note, i };
  });
}

export function createRapunzelAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Rapunzel';
  const kit = createSceneKit(THREE, object, { flatShading: true });
  buildGrass(THREE, kit, object);
  const rapunzel = createPerson(THREE, object, kit, 'rapunzel', 0, 0, 0, () => {});
  rapunzel.object.position.y = GRASS.height;
  // The invisible story tap target must not affect the AR size.
  rapunzel.hit.removeFromParent();
  rapunzel.hit.geometry.dispose();
  rapunzel.hit.material.dispose();
  const braid = createLongBraid(THREE, kit, object), notes = createNotes(THREE, kit, object);
  const { bird, wings } = createBird(THREE, kit, object);
  const anchor = new THREE.Vector3(), perch = new THREE.Vector3(), round = new THREE.Vector3();

  let clock = 0, time = 0, flap = 0;
  // The spin, as an angle at a time of the program; the braid reads it a little late.
  const spunAt = t => reducedMotion() ? 0 : TURNS * TAU * smooth((t - S.turn[0]) / (S.turn[1] - S.turn[0]));

  function update(dt) {
    clock = (clock + dt) % AR_RAPUNZEL_CYCLE;
    time += dt;
    const calm = reducedMotion() ? .4 : 1;
    const sing = during(clock, S.sing), spin = during(clock, S.spin), wave = during(clock, S.wave), friend = during(clock, S.bird, 1.4);
    const perched = smooth((friend - .8) / .2);
    rapunzel.object.rotation.y = spunAt(clock);
    rapunzel.pose(dt, {
      open: .62 * spin + sing * (.34 + .12 * Math.sin(time * 1.3)), wave, hold: friend,
      look: (.16 * Math.sin(time * .6) * calm) * (1 - friend) - .3 * friend, lookUp: .3 * sing + .12 * spin,
      cheek: 0, expression: 'smile', talking: sing > .5 || (perched > .5 && Math.sin(time * 1.4) > 0),
    });
    object.updateWorldMatrix(true, true);

    object.worldToLocal(rapunzel.head.localToWorld(anchor.set(0, -.01, -.13)));
    const fly = during(clock, [S.spin[0] + .3, S.spin[1]], 1.5) * (reducedMotion() ? 0 : 1);
    braid.lay(anchor, s => spunAt(clock - .28 * s), fly, time);

    // The songbird circles over her head, then sits on her hand for a while.
    const a = time * .9;
    round.set(Math.sin(a) * .95, 2.12 + .07 * Math.sin(time * 2.1), Math.cos(a) * .95);
    object.worldToLocal(rapunzel.grip.getWorldPosition(perch));
    perch.y += .1;
    bird.position.lerpVectors(round, perch, friend);
    bird.position.y += .22 * Math.sin(Math.PI * friend);
    const facing = Math.atan2(-perch.x, -perch.z) * .5; // on her hand: half toward her, half toward the viewer
    bird.rotation.y = Math.atan2(mix(Math.cos(a), Math.sin(facing), perched), mix(-Math.sin(a), Math.cos(facing), perched));
    bird.rotation.x = .2 * Math.sin(time * 7) * perched * calm; // pecking and singing along
    flap += dt * mix(17, 3, perched);
    for (const [n, wing] of wings.entries()) wing.rotation.z = (n ? 1 : -1) * mix(.7 * Math.sin(flap), -.9, perched);

    // Her song: notes rise in a curl from beside her face.
    for (const { note, i } of notes) {
      const u = (time * .34 + i / notes.length) % 1, size = Math.sin(Math.PI * u) * sing;
      note.visible = size > .03;
      note.position.set(.2 + .5 * u + .08 * Math.sin(u * 9 + i), 1.62 + .75 * u, .3 + .12 * Math.cos(u * 7 + i));
      note.rotation.z = .25 * Math.sin(time * 2 + i);
      note.scale.setScalar(Math.max(.01, size) * 1.25);
    }
  }
  update(0);
  mergeRigidParts(THREE, object);

  object.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  rapunzel.object.traverseVisible(node => { if (node.isMesh) bounds.expandByObject(node, true); });
  const scale = AR_RAPUNZEL_HEIGHT / (bounds.max.y - GRASS.height);
  object.scale.setScalar(scale);
  createSoftShadow(THREE, object, { radius: 1.95, opacity: .6, y: .004 / scale });
  // Her own shadow on the grass.
  createSoftShadow(THREE, object, { radius: .55, opacity: .4, y: GRASS.height + .012, name: 'Rapunzel’s shadow' });
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: Math.PI / 12, update };
}
