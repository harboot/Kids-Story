import { addGroup } from '../../core/geometry.js';
import { TAU } from './props.js';

/**
 * The friendly Moon of the whole story: a disc of radius 5 with a face, looking along +z of
 * `object`. Returns `draw(amount, time, phase)`: with amount 0..1 it swells a little and winks.
 */
export function createMoonFace(THREE, { mesh }, object, { glow = 0xd4ecfa } = {}) {
  const flat = color => new THREE.MeshBasicMaterial({ color, fog: false }), disc = (parent, name, tint, r, x, y, z, from = 0, sweep = TAU) => { const one = mesh(new THREE.CircleGeometry(r, 32, from, sweep), flat(tint), x, y, z, 1, 1, 1, parent); one.name = name; return one; };
  disc(object, 'Moon glow', glow, 6, 0, 0, -.2); disc(object, 'Moon disc', 0xfffaea, 5, 0, 0, 0);
  for (const [x, y, r] of [[-3, 2.4, .75], [2.9, 2.7, .95], [3.7, -1, .55], [-2.5, -3.2, .7], [.5, 3.9, .42], [1.6, -3.8, .4]]) disc(object, 'Moon crater', 0xe6e2d2, r, x, y, .1);
  const lids = [-1, 1].map(s => { const eye = addGroup(THREE, object, 'Moon eye', s * 1.6, .7, .3); disc(eye, 'Moon pupil', 0x4a5a7a, .58, 0, 0, 0); disc(eye, 'Moon gleam', 0xffffff, .2, -.16, .2, .1); disc(object, 'Moon cheek', 0xffc8b8, .72, s * 2.7, -.75, .2); return { eye, s }; });
  disc(object, 'Moon smile', 0x4a5a7a, 1.15, 0, -.7, .25, Math.PI, Math.PI); disc(object, 'Moon tongue', 0xf08a8a, .55, 0, -1.2, .3, Math.PI, Math.PI);
  const size = object.scale.x;
  return (go, t, phase) => {
    const blink = Math.sin(t * .9) > .985 ? .2 : 1;
    object.scale.setScalar(size * (1 + .025 * Math.sin(t * 1.2) + .1 * go * Math.sin(phase * .4) ** 2));
    for (const { eye, s } of lids) eye.scale.y = s > 0 ? Math.max(.12, blink - .9 * go) : blink; // a wink
  };
}
