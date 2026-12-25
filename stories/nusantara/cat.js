import { addGroup } from '../../core/geometry.js';

// Mochi, an orange cat 1 long, standing along z round its middle. `long` 0..1 shortens it
// while one end is already inside a magic door.
export function createCat(THREE, scene, kit, name) {
  const { mesh, round, matte } = kit, fur = matte(0xf0a040), stripe = matte(0xc87428), white = matte(0xfff4e2), dark = matte(0x2e2028), pink = matte(0xf09aa0);
  const leg = (r, h) => new THREE.CylinderGeometry(r, r * .9, h, 7);
  const object = addGroup(THREE, scene, name), body = addGroup(THREE, object, 'Cat body', 0, .42, 0);
  mesh(round, fur, 0, 0, 0, .18, .18, .34, body); mesh(round, white, 0, -.05, .16, .13, .13, .16, body); for (const z of [-.18, -.04, .1]) mesh(round, stripe, 0, .1, z, .14, .09, .035, body);
  const head = addGroup(THREE, body, 'Cat head', 0, .2, .34); mesh(round, fur, 0, 0, 0, .19, .17, .17, head); mesh(round, white, 0, -.05, .12, .09, .065, .07, head); mesh(round, pink, 0, -.015, .185, .025, .018, .016, head); mesh(round, stripe, 0, .13, .06, .05, .04, .08, head);
  for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.07, .15, 4), fur, s * .11, .17, -.02, 1, 1, 1, head).rotation.z = -s * .25; mesh(round, dark, s * .075, .035, .145, .03, .038, .02, head); mesh(round, white, s * .068, .05, .162, .01, .012, .008, head); for (const y of [-.03, -.07]) mesh(kit.box, white, s * .17, y, .12, .12, .008, .008, head).rotation.z = s * (y + .05) * 4; }
  const legs = [[-.09, .2], [.09, .2], [-.09, -.22], [.09, -.22]].map(([x, z], i) => { const one = addGroup(THREE, body, 'Cat leg', x, -.1, z); mesh(leg(.05, .32), fur, 0, -.15, 0, 1, 1, 1, one); mesh(round, white, 0, -.29, .02, .055, .035, .07, one); return one; });
  const tail = addGroup(THREE, body, 'Cat tail', 0, .08, -.32), tip = addGroup(THREE, tail, 'Cat tail tip', 0, .24, -.06); mesh(leg(.035, .3), fur, 0, .12, -.03, 1, 1, 1, tail).rotation.x = -.25; mesh(leg(.035, .26), stripe, 0, .11, 0, 1, 1, 1, tip); mesh(round, white, 0, .24, 0, .042, .05, .042, tip);
  let time = 0, stride = 0;
  return {
    object, long: 1, walk: 0, look: 0, happy: 0,
    update(dt) {
      const step = Math.max(0, dt); time += step; stride += step * 8 * this.walk;
      object.scale.z = Math.max(.05, this.long); body.position.y = .42 + .02 * Math.abs(Math.sin(stride)) * this.walk;
      legs.forEach((one, i) => { one.rotation.x = .5 * Math.sin(stride + (i === 1 || i === 2 ? Math.PI : 0)) * this.walk; });
      head.rotation.y = .3 * Math.sin(time * .8) + .5 * this.look * Math.sin(time * 2.4); head.rotation.z = .12 * Math.sin(time * 1.1); head.position.y = .2 + .012 * Math.sin(time * 2);
      tail.rotation.z = (.3 + .25 * this.happy) * Math.sin(time * 2.6); tip.rotation.z = .4 * Math.sin(time * 2.6 - .8);
    },
    reset() { time = stride = 0; this.long = 1; this.walk = this.look = this.happy = 0; this.update(0); },
  };
}
