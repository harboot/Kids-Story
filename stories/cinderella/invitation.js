import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, lambert, lerp } from './props.js';

/** The invitation: a cream envelope with a golden seal that can unfold into a paper bird (`bird` 0..1). */
export function createInvitation(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Invitation'), cream = matte(0xfff4d8), gold = lambert(THREE, 0xf0c444, { emissive: 0x3a2600 }), blue = matte(0x4f74c4);
  const letter = addGroup(THREE, object, 'Envelope'); mesh(box, cream, 0, 0, 0, .46, .31, .025, letter); for (const s of [-1, 1]) mesh(box, matte(0xe6d2a4), s * .11, .05, .016, .27, .012, .008, letter).rotation.z = s * .58; for (const s of [-1, 1]) mesh(box, blue, 0, s * .15, .002, .46, .016, .03, letter); mesh(round, gold, 0, -.01, .02, .055, .055, .02, letter);
  const bird = addGroup(THREE, object, 'Paper bird'), paper = lambert(THREE, 0xfff4d8, { side: THREE.DoubleSide });
  const sheet = points => { const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.computeVertexNormals(); return geometry; };
  mesh(new THREE.ConeGeometry(.07, .42, 4).rotateX(Math.PI / 2), cream, 0, 0, .02, 1, 1, 1, bird); mesh(new THREE.ConeGeometry(.035, .24, 4), cream, 0, .1, .2, 1, 1, 1, bird).rotation.x = .5; mesh(new THREE.ConeGeometry(.025, .1, 4).rotateX(Math.PI / 2), gold, 0, .2, .29, 1, 1, 1, bird); mesh(new THREE.ConeGeometry(.05, .24, 4), cream, 0, .08, -.22, 1, 1, .5, bird).rotation.x = -.8;
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Paper wing', s * .03, .03, 0); mesh(sheet([0, 0, .14, 0, 0, -.14, s * .42, .02, -.1]), paper, 0, 0, 0, 1, 1, 1, wing); return { wing, s }; });
  let phase = 0;
  return {
    object, bird: 0,
    update(dt) { phase += dt * 9; const k = smooth(this.bird); letter.visible = k < .98; bird.visible = k > .02; letter.scale.setScalar(Math.max(.02, 1 - k)); bird.scale.setScalar(Math.max(.02, k)); for (const { wing, s } of wings) wing.rotation.z = s * (.25 + .55 * Math.sin(phase)); },
    reset() { phase = 0; this.bird = 0; this.update(0); },
  };
}

/**
 * Her pretend ball gown: a sheet from the washing line that two doves carry. `show(fly, wear)`:
 * fly 0..1 is the way from the line to her, wear 0..1 makes it a train round her waist with
 * a crown of flowers. `person` wears it.
 */
export function createPretendGown(THREE, scene, kit, person, from) {
  const { mesh, box, round, matte } = kit, white = matte(0xffffff), k = person.height / 1.82, blooms = [matte(0xf07aa0), matte(0xf6d04a), white];
  const flying = addGroup(THREE, scene, 'Flying sheet'); mesh(box, matte(0xfaf0dc), 0, -.5, 0, 1.1, 1, .035, flying);
  const doves = [-1, 1].map(s => {
    const dove = addGroup(THREE, flying, 'Sheet dove', s * .55, .06, 0); mesh(round, white, 0, .1, 0, .1, .1, .17, dove); mesh(round, white, 0, .22, .12, .07, .07, .07, dove); mesh(new THREE.ConeGeometry(.02, .07, 5).rotateX(Math.PI / 2), matte(0xe8a04a), 0, .21, .21, 1, 1, 1, dove); mesh(box, white, 0, .1, -.22, .12, .02, .18, dove);
    return [-1, 1].map(side => { const wing = addGroup(THREE, dove, 'Sheet dove wing', side * .07, .14, 0); mesh(round, matte(0xe8eef6), side * .14, 0, -.02, .17, .02, .1, wing); return { wing, side }; });
  }).flat();
  const train = addGroup(THREE, person.joint('hips'), 'Pretend gown', 0, .06 * k, 0), cloth = new THREE.CylinderGeometry(.2 * k, .62 * k, .78 * k, 40, 4, true, .85, TAU - 1.7), at = cloth.attributes.position;
  for (let i = 0; i < at.count; i++) { const x = at.getX(i), z = at.getZ(i), fold = 1 + .07 * Math.cos(Math.atan2(x, z) * 11) * (.6 - at.getY(i) / (.78 * k)); at.setXYZ(i, x * fold, at.getY(i) - .39 * k, z * fold); } cloth.computeVertexNormals();
  mesh(cloth, lambert(THREE, 0xfaf0dc, { side: THREE.DoubleSide, emissive: 0x2a2418 }), 0, 0, 0, 1, 1, 1, train); for (let i = 0; i < 14; i++) { const a = .95 + i / 13 * (TAU - 1.9); mesh(round, blooms[i % 3], Math.sin(a) * .6 * k, -.74 * k, Math.cos(a) * .6 * k, .05, .045, .05, train); }
  const crown = addGroup(THREE, person.joint('head'), 'Flower crown', 0, .13 * k, -.01); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(round, blooms[i % 3], Math.sin(a) * .165 * k, 0, Math.cos(a) * .16 * k, .045, .045, .045, crown); }
  let phase = 0;
  const gown = {
    show(fly, wear, home) {
      const u = smooth(fly), worn = smooth(wear); flying.visible = fly > 0 && wear < 1; train.visible = crown.visible = wear > 0;
      flying.position.set(lerp(from[0], home[0], u), lerp(from[1], 2.35, u) + 1.3 * Math.sin(Math.PI * u), lerp(from[2], home[1] - .3, u)); flying.rotation.set(-.3 * Math.sin(Math.PI * u), 2.35 * (1 - u), .1 * Math.sin(phase * .3)); flying.scale.setScalar(Math.max(.02, 1 - worn));
      train.scale.set(Math.max(.02, worn), Math.max(.02, worn), Math.max(.02, worn)); crown.scale.setScalar(Math.max(.02, worn));
    },
    update(dt) { phase += dt * 11; for (const { wing, side } of doves) wing.rotation.z = side * .7 * Math.sin(phase); },
    reset() { phase = 0; gown.show(0, 0, [0, 0]); gown.update(0); },
  };
  return gown;
}
