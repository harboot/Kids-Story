import { addGroup } from '../../core/geometry.js';

export function createLead(THREE, scene, kit) {
  const rope = addGroup(THREE, scene, 'Cow lead rope');
  const cylinder = new THREE.CylinderGeometry(.025, .025, 1, 6);
  const hemp = kit.matte(0x80532c);
  const links = Array.from({ length: 10 }, () => {
    const link = kit.mesh(cylinder, hemp, 0, 0, 0, 1, 1, 1, rope);
    link.name = 'Moving rope segment';
    return link;
  });
  const up = new THREE.Vector3(0, 1, 0), direction = new THREE.Vector3();
  const from = new THREE.Vector3(), to = new THREE.Vector3(), before = new THREE.Vector3(), next = new THREE.Vector3();
  return {
    update(beforeHand, afterHand, collar, transfer) {
      beforeHand.getWorldPosition(from).lerp(afterHand.getWorldPosition(next), transfer);
      collar.getWorldPosition(to);
      const sag = Math.min(.27, from.distanceTo(to) * .12);
      before.copy(from);
      for (const [i, segment] of links.entries()) {
        const t = (i + 1) / links.length;
        next.copy(from).lerp(to, t);
        next.y -= sag * 4 * t * (1 - t);
        direction.subVectors(next, before);
        segment.position.copy(before).lerp(next, .5);
        segment.scale.y = direction.length() + .008;
        segment.quaternion.setFromUnitVectors(up, direction.normalize());
        before.copy(next);
      }
    },
  };
}

export function createCastShadows(THREE, scene, cast) {
  const geometry = new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2);
  const count = geometry.attributes.position.count;
  const colors = new Float32Array(count * 4).fill(1);
  for (let i = 1; i < count; i++) colors[i * 4 + 3] = 0;
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 4));
  const material = new THREE.MeshBasicMaterial({
    color: 0x423425, opacity: .34, vertexColors: true, transparent: true, depthWrite: false,
  });
  const shadows = cast.map(([actor, width, length]) => {
    const shadow = new THREE.Mesh(geometry, material);
    shadow.name = 'Ground shadow';
    shadow.scale.set(width, 1, length);
    scene.add(shadow);
    return { actor, shadow };
  });
  return () => {
    for (const { actor: { object }, shadow } of shadows) {
      shadow.position.set(object.position.x + .04, .016, object.position.z - .05);
      shadow.rotation.y = object.rotation.y;
    }
  };
}
