import { addGroup } from '../../core/geometry.js';
import { createActionClock, hold } from '../../core/story-timeline.js';
import { featherGeometry, loftGeometry, skinPoint } from './bird-shapes.js';

// The small life of the marsh (scene 4): a heron, a snail and fireflies. Like the creatures
// of moat-life.js each looks after its own idle movement and tap: { object, start, active, update(dt), reset }.

const HERON = [[-.62, .03, .04, -.1], [-.46, .1, .1, -.05], [-.2, .2, .2, 0], [.08, .23, .24, .02], [.3, .17, .2, .08], [.44, .07, .1, .14]];

/** A grey heron standing in the shallows; a tap makes it dip for a fish and look up again. */
export function createHeron(THREE, scene, kit, { x, z, yaw = 0, size = 1.35 }) {
  const { mesh, matte, round } = kit;
  const object = addGroup(THREE, scene, 'Heron', x, 0, z, yaw), model = addGroup(THREE, object, 'Heron model');
  model.scale.setScalar(size);
  const skin = kit.birdSkin ??= new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), feather = kit.feather ??= featherGeometry(THREE);
  const body = addGroup(THREE, model, 'Heron body', 0, 1.02, 0);
  body.rotation.x = -.35;
  const grey = [0x8f9db0, 0x7c8ba0, 0x9dabbd].map(matte), dark = matte(0x3d4656), ochre = matte(0xe2a844);
  mesh(loftGeometry(THREE, HERON, 12, (k, up) => (up < -.35 ? 0xe8ecf1 : up > .3 ? 0x8492a6 : 0xa9b5c4)), skin, 0, 0, 0, 1, 1, 1, body);
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    const [px, py, pz] = skinPoint(HERON, .2 - i * .06, Math.PI / 2 - side * (1.3 - .12 * i), 1);
    mesh(feather, i === 5 ? dark : grey[i % 3], px, py, pz, .17, .18, .5 - .02 * i, body).rotation.set(-.02 - .02 * i, 0, -side * (1.15 - .1 * i), 'ZYX');
  }
  for (let i = 0; i < 3; i++) mesh(feather, grey[i], (i - 1) * .03, -.06, -.5, .1, .12, .3, body).rotation.set(-.1, (i - 1) * .2, 0);
  // The neck in an S: three joints, each a slim tapered piece, white in front with dark streaks.
  const joints = [];
  let link = addGroup(THREE, body, 'Heron neck', 0, .12, .38);
  const piece = new THREE.CylinderGeometry(.72, 1, 1, 8);
  [[.38, .085], [.34, .066], [.3, .054]].forEach(([length, r], i) => {
    joints.push(link);
    mesh(piece, matte(0xd6dde6), 0, length / 2, 0, r, length, r, link);
    mesh(round, matte(0xd6dde6), 0, length, 0, r * .78, r * .78, r * .78, link);
    mesh(round, dark, 0, length * .5, r * .78, r * .22, length * .3, r * .3, link);
    if (i < 2) link = addGroup(THREE, link, 'Heron neck', 0, length, 0);
  });
  const head = addGroup(THREE, link, 'Heron head', 0, .32, .03);
  mesh(round, matte(0xeef2f6), 0, 0, .01, .066, .07, .12, head);
  const bill = new THREE.ConeGeometry(1, 1, 6).rotateX(Math.PI / 2).translate(0, 0, .5);
  mesh(bill, ochre, 0, -.012, .09, .032, .034, .4, head);
  for (const side of [-1, 1]) {
    mesh(feather, dark, side * .035, .045, .06, .07, .06, .42, head).rotation.set(.18, side * .16, side * -.5);
    mesh(round, matte(0xf2c648), side * .056, .012, .07, .018, .02, .02, head);
    mesh(round, matte(0x1f1b20), side * .066, .013, .077, .01, .012, .012, head);
    const leg = addGroup(THREE, model, 'Heron leg', side * .08, .9, .02);
    mesh(piece, ochre, 0, -.22, .01, .02, .44, .02, leg);
    mesh(round, ochre, 0, -.44, .01, .026, .03, .026, leg);
    mesh(piece, ochre, 0, -.68, .03, .016, .5, .016, leg).rotation.x = .08;
  }
  const fish = addGroup(THREE, head, 'Small fish', 0, -.02, .46, Math.PI / 2);
  mesh(round, matte(0xd8e4ea), 0, 0, 0, .025, .035, .09, fish);
  mesh(kit.facet, matte(0xb4c8d4), 0, 0, -.1, .01, .035, .03, fish);
  const dip = createActionClock(3.4);
  let time = 0;
  const show = d => {
    const down = d < 0 ? 0 : hold(d, [.1, 1], .6), proud = d < 0 ? 0 : hold(d, [1.8, 2.7], .5), look = Math.sin(time * .35) * .5 * (1 - down);
    // Resting angles of the three joints, then the dip and the tall, proud stretch.
    const bend = [[1.15, .55, -.5], [-1.35, .85, .75], [.95, .35, .1]];
    joints.forEach((joint, i) => { const [rest, dipTo, up] = bend[i]; joint.rotation.set(rest + (dipTo + .35 - rest) * down + (up - rest) * .55 * proud + .03 * Math.sin(time * .9 + i), i === 2 ? look : 0, 0); });
    head.rotation.x = -.4 + .75 * down - .35 * proud;
    fish.visible = d > 1 && d < 2.5;
    body.position.y = 1.02 + .01 * Math.sin(time * 1.4);
  };
  show(-1);
  return { object, start: dip.start, get active() { return dip.active; },
    reset() { time = 0; dip.reset(); show(-1); },
    update(dt) { time += dt; show(dip.update(dt)); } };
}

/** A snail with a spiral shell; a tap sends it into its house and out again. */
export function createSnail(THREE, scene, kit, { x, y, z, yaw = 0, size = 1.15 }) {
  const { mesh, matte, round } = kit, object = addGroup(THREE, scene, 'Snail', x, y, z, yaw), model = addGroup(THREE, object, 'Snail model');
  model.scale.setScalar(size);
  const flesh = matte(0xc4b08a), turns = 2.4, points = [], coil = new THREE.Group();
  for (let i = 0; i <= 30; i++) { const k = i / 30, a = k * turns * Math.PI * 2, r = .125 * (1 - k) ** 1.15 + .008; points.push(new THREE.Vector3(.055 * k, Math.sin(a) * r, Math.cos(a) * r)); }
  coil.name = 'Snail shell';
  coil.position.set(0, .165, -.03);
  coil.rotation.z = .12;
  model.add(coil);
  // Four pieces of one spiral, thinner toward its heart, in bands of colour.
  for (let part = 0; part < 4; part++) for (const side of [-1, 1]) {
    const line = new THREE.CatmullRomCurve3(points.slice(part * 7, part * 7 + 9)), tube = new THREE.TubeGeometry(line, 12, .062 - part * .013, 6);
    mesh(tube, matte([0xb0713e, 0xc98d50, 0xe0ab68, 0xf0c98c][part]), 0, 0, 0, side * 1.25, 1, 1, coil);
  }
  const foot = mesh(round, flesh, 0, .035, .02, .065, .04, .24, model), head = addGroup(THREE, model, 'Snail head', 0, .05, .17);
  foot.name = 'Snail foot';
  mesh(round, flesh, 0, .03, .03, .055, .062, .08, head);
  for (const side of [-1, 1]) {
    const stalk = addGroup(THREE, head, 'Snail stalk', side * .026, .07, .055);
    stalk.rotation.set(.35, 0, side * -.3);
    mesh(kit.trunk, flesh, 0, .06, 0, .01, .13, .01, stalk);
    mesh(round, matte(0x2a2422), 0, .132, 0, .019, .02, .019, stalk);
    mesh(round, flesh, side * .025, .005, .095, .01, .01, .028, head);
  }
  const hide = createActionClock(3);
  let time = 0;
  const show = h => {
    const k = h < 0 ? 0 : hold(h, [0, 2], .5), creep = .5 + .5 * Math.sin(time * 1.6);
    head.scale.setScalar(1 - .85 * k);
    head.position.z = .17 - .13 * k + .012 * creep * (1 - k);
    head.rotation.y = .35 * Math.sin(time * .7) * (1 - k);
    foot.scale.z = (.24 + .014 * creep) * (1 - .45 * k);
    coil.rotation.x = .05 * Math.sin(time * 1.6) * (1 - k);
  };
  show(-1);
  return { object, start: hide.start, get active() { return hide.active; }, reset() { time = 0; hide.reset(); show(-1); }, update(dt) { time += dt; show(hide.update(dt)); } };
}

/** Fireflies round (x, z): `glow` (0 to 1) lights them; a tap gathers them into a turning ring. */
export function createFireflies(THREE, scene, kit, { x, z, count = 16, reach = 1.7 }) {
  const object = addGroup(THREE, scene, 'Fireflies', x, 0, z), at = new THREE.Matrix4();
  const layer = (name, color, opacity) => {
    const mesh = new THREE.InstancedMesh(kit.round, new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity === 1 }), count);
    mesh.name = name;
    mesh.frustumCulled = false;
    object.add(mesh);
    return mesh;
  };
  const sparks = layer('Firefly lights', 0xfffbb0, 1), halos = layer('Firefly halos', 0xf6e85a, .28), gather = createActionClock(3);
  let time = 0;
  return { object, start: gather.start, get active() { return gather.active; }, reset() { time = 0; gather.reset(); },
    update(dt, glow = 1) {
      time += dt;
      const g = gather.update(dt), k = g < 0 ? 0 : hold(g, [0, 2.1], .7);
      for (let i = 0; i < count; i++) {
        const a = time * (.22 + .02 * (i % 5)) * (i % 2 ? 1 : -1) + i * 2.4, r = reach * (.35 + .65 * ((i * .618) % 1)), ring = time * 1.1 + i / count * Math.PI * 2;
        const px = Math.cos(a) * r + .15 * Math.sin(time * 1.3 + i), pz = Math.sin(a) * r, py = .55 + .45 * Math.sin(time * .7 + i * 1.9) + .25 * (i % 3);
        const light = glow * (.35 + .65 * Math.max(k, Math.sin(time * 1.7 + i * 1.3) ** 2));
        const spot = [px + (Math.cos(ring) * .55 - px) * k, py + (1.05 + .1 * Math.sin(ring * 3) - py) * k, pz + (Math.sin(ring) * .55 - pz) * k];
        sparks.setMatrixAt(i, at.makeScale(.026 * light, .026 * light, .026 * light).setPosition(...spot));
        halos.setMatrixAt(i, at.makeScale(.085 * light, .085 * light, .085 * light).setPosition(...spot));
      }
      sparks.instanceMatrix.needsUpdate = halos.instanceMatrix.needsUpdate = true;
    } };
}
