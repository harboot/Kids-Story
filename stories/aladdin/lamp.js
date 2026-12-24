import { addGroup } from '../../core/geometry.js';

/** The old brass lamp, about .9 long, standing on y = 0 with its spout toward +x. */
export function createLamp(THREE, parent, kit, { name = 'Old lamp' } = {}) {
  const { mesh, round, matte } = kit, lamp = addGroup(THREE, parent, name), brass = new THREE.MeshLambertMaterial({ color: 0xe0a83a, flatShading: true, side: THREE.DoubleSide, emissive: 0x2a1a00 }), dark = matte(0xa8742a);
  mesh(new THREE.LatheGeometry([[0, 0], [.17, 0], [.15, .04], [.07, .08], [.1, .11], [.27, .19], [.3, .26], [.24, .34], [.12, .4], [.1, .42]].map(([r, y]) => new THREE.Vector2(r, y)), 18), brass, 0, 0, 0, 1, 1, 1, lamp);
  const spout = new THREE.CatmullRomCurve3([[.2, .22, 0], [.36, .22, 0], [.46, .3, 0], [.56, .4, 0]].map(p => new THREE.Vector3(...p)));
  mesh(new THREE.TubeGeometry(spout, 10, .055, 8), brass, 0, 0, 0, 1, 1, 1, lamp); mesh(new THREE.TorusGeometry(.06, .02, 6, 14).rotateY(Math.PI / 2), dark, .555, .395, 0, 1, 1, 1, lamp).rotation.z = .9;
  mesh(new THREE.TorusGeometry(.12, .024, 6, 18), dark, -.33, .29, 0, 1, 1.1, 1, lamp); mesh(new THREE.TorusGeometry(.297, .016, 6, 20).rotateX(Math.PI / 2), dark, 0, .26, 0, 1, 1, 1, lamp);
  mesh(new THREE.SphereGeometry(.12, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), dark, 0, .42, 0, 1, .7, 1, lamp); mesh(round, brass, 0, .53, 0, .04, .05, .04, lamp);
  return lamp;
}
