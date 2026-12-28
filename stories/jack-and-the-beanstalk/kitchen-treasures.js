import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { reactiveProp } from './farm-activities.js';

export function createGoldenHen(THREE, scene, kit, sound, position) {
  const { mesh, matte, round, facet, box } = kit;
  const group = (name, x, y, z, parent = scene) => addGroup(THREE, parent, name, x, y, z);
  const gold = matte(0xe7ac38), dark = matte(0x543c43);
  const cream = matte(0xf8e2b7), feathers = matte(0xe5b876), coral = matte(0xc87560);
  const hen = group('Golden hen', position.x, position.y, position.z);
  const henBody = group('Hen bounce', 0, 0, 0, hen);
  mesh(round, cream, 0, .44, 0, .41, .32, .47, henBody);
  mesh(round, cream, 0, .76, .29, .25, .26, .24, henBody);
  mesh(facet, gold, 0, .73, .523, .121, .076, .129, henBody);
  for (let i = 0; i < 3; i++) {
    mesh(round, coral, 0, .996 - i * .022, .28 - i * .074, .061, .104, .069, henBody);
    mesh(facet, feathers, (i - 1) * .13, .595 + .064 * i, -.477, .164, .29, .167, henBody).rotation.x = -.44;
  }
  for (const side of [-1, 1]) mesh(round, dark, side * .17, .804, .455, .037, .039, .03, henBody);
  // Each leg swings from its hip, so she can walk.
  const legs = [-1, 1].map(side => {
    const leg = group('Golden hen leg', side * .126, .26, .06, henBody);
    mesh(box, gold, 0, -.13, 0, .051, .259, .048, leg);
    mesh(box, gold, 0, -.234, .06, .13, .043, .174, leg);
    return leg;
  });
  /** `amount` 0..1 of a walk at `phase` radians; the legs step in turn. */
  const step = (phase, amount) => legs.forEach((leg, i) => {
    const swing = Math.sin(phase) * (i ? -1 : 1);
    leg.rotation.x = .6 * swing * amount;
    leg.position.y = .26 + .07 * Math.max(0, -Math.cos(phase) * (i ? -1 : 1)) * amount;
  });
  const wings = [-1, 1].map(side => {
    const wing = group('Golden hen wing', side * .29, .48, 0, henBody);
    mesh(round, feathers, side * .07, -.02, -.018, .155, .196, .32, wing);
    return wing;
  });
  const henTap = reactiveProp('golden-hen', hen, createHitBox(THREE, hen, { y: .53, radius: .61 }),
    () => sound('goldHen'), (weight, t) => {
      henBody.position.y = weight * .17 * Math.sin(t * 11) ** 2;
      wings.forEach((wing, i) => { wing.rotation.z = (i ? -1 : 1) * weight * .43 * Math.sin(t * 14); });
    }, () => { henBody.position.y = 0; wings.forEach(wing => { wing.rotation.z = 0; }); });

  return { hen, henBody, henTap, step };
}

/** The golden egg itself; its centre is .242 above whatever it lies on. */
export function addGoldenEggShape({ mesh, matte, round }, parent) {
  mesh(round, matte(0xffdc75), 0, 0, 0, .18, .242, .179, parent);
  mesh(round, matte(0xffedaa), -.082, .065, .123, .057, .105, .034, parent);
}

export function createKitchenTreasures(THREE, scene, kit, sound, layout) {
  const { mesh, matte, round, box } = kit;
  const group = (name, x, y, z, parent = scene) => addGroup(THREE, parent, name, x, y, z);
  const gold = matte(0xe7ac38), bright = matte(0xffdc75);
  const { hen, henBody, henTap, step } = createGoldenHen(THREE, scene, kit, sound, layout.hen);
  const egg = group('Golden egg', layout.hen.x - .46, layout.hen.y + .225, layout.hen.z + .46);
  const eggBody = group('Golden egg wobble', 0, 0, 0, egg);
  addGoldenEggShape(kit, eggBody);
  const eggTap = reactiveProp('golden-egg', egg, createHitBox(THREE, egg, { radius: .29 }),
    () => sound('goldEgg'), (weight, t) => { eggBody.rotation.z = .41 * weight * Math.sin(t * 12); eggBody.position.y = .24 * weight; },
    () => { eggBody.rotation.z = eggBody.position.y = 0; });

  const harp = group('Golden harp', layout.harp.x, layout.harp.y, layout.harp.z);
  const frame = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-.45, .13, 0), new THREE.Vector3(-.56, 1.72, 0),
    new THREE.Vector3(-.02, 1.47, 0), new THREE.Vector3(.36, 1.32, 0),
    new THREE.Vector3(.57, 1.47, 0), new THREE.Vector3(.64, 1.17, 0),
    new THREE.Vector3(.42, .64, 0), new THREE.Vector3(-.45, .13, 0),
  ]);
  mesh(new THREE.TubeGeometry(frame, 48, .078, 8, false), gold, 0, 0, 0, 1, 1, 1, harp);
  mesh(box, gold, 0, .069, 0, 1.25, .139, .5, harp);
  const strings = [];
  for (let i = 0; i < 8; i++) {
    const x = -.43 + i * .122, low = .19 + i * .059, high = 1.68 - i * .05;
    const string = group('Harp string', x, (low + high) / 2, .013, harp);
    mesh(box, bright, 0, 0, 0, .022, high - low, .023, string);
    strings.push(string);
  }
  const notes = [0, 1, 2, 3].map(i => {
    const note = group('Golden music note', 0, 0, .15, harp);
    mesh(round, bright, 0, 0, 0, .085, .062, .034, note);
    mesh(box, bright, .053, .105, 0, .031, .24, .028, note);
    mesh(box, bright, .099, .213, 0, .107, .035, .028, note).rotation.z = -.29 * (1 + i % 2);
    return note;
  });
  const musicPose = (phase, amount) => {
    strings.forEach((string, i) => { string.rotation.x = amount * .081 * Math.sin(phase * 12 - i * .72); });
    notes.forEach((note, i) => {
      const rise = (phase * .61 + i * .255) % 1;
      note.visible = amount > .04;
      note.position.set(.12 + rise * .71, 1.45 + rise * .71, .17 + i * .12);
      note.scale.setScalar(Math.max(.01, Math.sin(rise * Math.PI) * amount));
    });
  };
  let tapTime = 0, pluck = 0;
  const harpTap = reactiveProp('golden-harp', harp, createHitBox(THREE, harp, { y: .89, radius: .74 }),
    () => sound('goldHarp'), (weight, t) => { pluck = weight; tapTime = t * 3; }, () => { pluck = tapTime = 0; });

  return {
    hen, egg, harp, step, props: [henTap, eggTap, harpTap],
    update(dt, time, orchestra, laying) {
      for (const prop of this.props) prop.update(dt);
      henBody.rotation.x = -.2 * hold(laying, [.16, .4], .21);
      musicPose(orchestra > pluck ? time : tapTime, Math.max(orchestra, pluck));
    },
  };
}
