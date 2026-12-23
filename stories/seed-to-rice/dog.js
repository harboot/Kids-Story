import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';

/** The dog that guards the rice: builds it in `object`, returns its `draw` (see createPropSet in props.js). */
export const buildDog = (THREE, kit) => object => {
  const { mesh, round, matte } = kit, red = 0xe8604a, sun = 0xffd24a;
  const put = (parent, tint, x, y, z, a, b = a, c = a) => mesh(round, matte(tint), x, y, z, a, b, c, parent), tan = 0xc88a4a, cream = 0xfff0d8, dog = addGroup(THREE, object, 'Dog'); dog.scale.setScalar(1.25);
  put(dog, tan, 0, .34, -.06, .19, .28, .2); put(dog, tan, 0, .16, -.16, .22, .17, .22); put(dog, cream, 0, .36, .08, .12, .2, .1); for (const s of [-1, 1]) { put(dog, tan, s * .1, .17, .14, .055, .18, .06); put(dog, cream, s * .1, .03, .19, .065, .04, .09); put(dog, tan, s * .2, .06, .02, .07, .06, .16); } mesh(new THREE.TorusGeometry(.13, .025, 6, 16).rotateX(Math.PI / 2), matte(red), 0, .56, .02, 1, 1, 1, dog); put(dog, sun, 0, .52, .16, .035);
  const head = addGroup(THREE, dog, 'Dog head', 0, .66, .06); put(head, tan, 0, .06, 0, .17, .16, .16); put(head, cream, 0, .01, .15, .085, .07, .1); put(head, 0x2a2228, 0, .045, .245, .032, .026, .02); for (const s of [-1, 1]) { put(head, 0x2a2228, s * .07, .1, .14, .022, .028, .014); put(head, 0xffffff, s * .064, .11, .152, .007); } const tongue = put(head, 0xff8a9a, 0, -.05, .2, .035, .05, .015); tongue.name = 'Dog tongue';
  const ears = [-1, 1].map(s => { const ear = addGroup(THREE, head, 'Dog ear', s * .13, .16, -.01); put(ear, 0x9a6230, s * .02, -.07, 0, .05, .11, .07); return { ear, s }; }), tail = addGroup(THREE, dog, 'Dog tail', 0, .16, -.34); put(tail, tan, 0, .1, -.05, .045, .15, .045); put(tail, cream, 0, .23, -.07, .04, .06, .04);
  return (k, t, phase) => { const up = smooth(k); dog.position.y = .22 * up * Math.max(0, Math.sin(phase * .9)) ** 2; head.rotation.set(.1 * Math.sin(t * .9) - .25 * up, .25 * Math.sin(t * .5) * (1 - up), .22 * up * Math.sin(phase * .5)); tail.rotation.z = .35 * Math.sin(t * 2.4) * (1 - up) + .5 * up * Math.sin(phase); for (const { ear, s } of ears) ear.rotation.z = s * (.1 + .5 * up * Math.max(0, Math.sin(phase * .9))); };
};
