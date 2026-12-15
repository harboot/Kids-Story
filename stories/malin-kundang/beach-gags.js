import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, smooth } from '../../core/story-timeline.js';

export function createBeachGags(THREE, scene, kit, sound) {
  const { mesh, matte, box, round, facet } = kit;
  const group = (label, x, z) => addGroup(THREE, scene, label, x, 0, z);
  const coconut = group('Coconut juggling basket', 3.67, .37);
  mesh(new THREE.CylinderGeometry(.42, .35, .26, 10), matte(0xab7950), 0, .13, 0, 1, 1, 1, coconut);
  const nuts = [-.24, 0, .24].map((x, i) => {
    const fruit = addGroup(THREE, coconut, 'Juggling coconut', x, .31 + .06 * (i % 2), 0);
    mesh(round, matte(0x88603d), 0, 0, 0, .14, .16, .136, fruit);
    mesh(round, matte(0xad8255), .03, .142, .01, .063, .039, .059, fruit);
    return fruit;
  });

  const shells = group('Singing shells', -3.91, .79);
  const singers = [0xd38b7a, 0xe3b071, 0xb39ac7].map((color, i) => {
    const base = addGroup(THREE, shells, 'Singing shell', (i - 1) * .35, .07, 0);
    mesh(round, matte(color), 0, 0, 0, .17, .071, .144, base);
    mesh(round, matte(0x60444a), 0, .055, .012, .144, .029, .119, base);
    const lid = addGroup(THREE, base, 'Clamshell lid', 0, .058, -.105);
    mesh(round, matte(color), 0, .02, .11, .174, .076, .147, lid);
    return lid;
  });

  const sandals = group('Dancing wooden sandals', -3.05, -1.05);
  const pair = [-1, 1].map(side => {
    const slipper = addGroup(THREE, sandals, 'Wooden sandal', side * .15, .071, 0);
    mesh(box, matte(0xbd9465), 0, 0, 0, .185, .104, .39, slipper);
    mesh(facet, matte(side < 0 ? 0x4d8578 : 0xaa5550), 0, .078, .054, .1, .078, .098, slipper);
    return slipper;
  });

  const reactions = [
    { id: 'juggling-coconuts', object: coconut, cue: 'coconutJuggle', pose(t, amount) {
      nuts.forEach((nut, i) => {
        const phase = t * 6.4 + i * 2.094;
        nut.position.y = .31 + .06 * (i % 2) + amount * (.19 + .65 * Math.sin(phase) ** 2);
        nut.position.x = (i - 1) * .24 + .18 * amount * Math.sin(phase);
        nut.rotation.z = .65 * amount * Math.sin(phase);
      });
    } },
    { id: 'singing-shells', object: shells, cue: 'shellSong', pose(t, amount) {
      singers.forEach((lid, i) => { lid.rotation.x = -.66 * amount * Math.max(0, Math.sin(t * 8.3 - i * 1.62)) ** 2; });
    } },
    { id: 'dancing-sandals', object: sandals, cue: 'sandalDance', pose(t, amount) {
      pair.forEach((slipper, i) => {
        const hop = Math.max(0, Math.sin(t * 8.4 + i * Math.PI)) ** 2;
        slipper.position.y = .071 + .29 * amount * hop;
        slipper.rotation.y = amount * .75 * Math.sin(t * 5 + i * Math.PI);
        slipper.rotation.z = (i ? -.19 : .19) * amount * hop;
      });
    } },
  ].map(entry => ({ ...entry, clock: createActionClock(2.5) }));
  return {
    targets: reactions.map(({ id, object, clock, cue }) => ({
      id, object, hit: createHitBox(THREE, object, { y: .22, radius: .57 }),
      onTap() { if (!clock.active) { clock.start(); sound(cue); } },
    })),
    update(dt) {
      for (const { clock, pose } of reactions) {
        const t = clock.update(dt);
        pose(Math.max(0, t), t < 0 ? 0 : smooth(t / .38) * (1 - smooth((t - 1.91) / .59)));
      }
    },
    reset() {
      for (const { clock, pose } of reactions) { clock.reset(); pose(0, 0); }
    },
  };
}
