/**
 * Points the bones of a person in AR: `point(joint, [x, y, z], amount)` turns an arm bone
 * from its present pose (0) toward that direction in the figure's own space (1), however
 * the model stands in the room. Go from shoulder to elbow to wrist; the figure's world
 * matrices must be up to date.
 */
export function createBonePointer(THREE, figure) {
  const down = new THREE.Vector3(0, -1, 0), aim = new THREE.Vector3(), turn = new THREE.Quaternion(), above = new THREE.Quaternion();
  return function point(joint, [x, y, z], amount = 1) {
    if (amount < .001) return;
    joint.parent.getWorldQuaternion(above).invert();
    figure.getWorldQuaternion(turn);
    aim.set(x, y, z).applyQuaternion(turn).applyQuaternion(above).normalize();
    joint.quaternion.slerp(turn.setFromUnitVectors(down, aim), amount);
    joint.updateWorldMatrix(false, true);
  };
}

/**
 * Brings a hand to a place: `reach(side, [x, y, z], amount)` bends shoulder and elbow so
 * that the wrist comes there (the figure's space), the elbow pointing down and outward. A
 * place out of reach straightens the arm toward it. The hand hangs along the forearm.
 */
export function createArmReach(THREE, figure, person) {
  const point = createBonePointer(THREE, figure), at = (joint, out) => figure.worldToLocal(joint.getWorldPosition(out));
  const from = new THREE.Vector3(), elbowAt = new THREE.Vector3(), wristAt = new THREE.Vector3(), way = new THREE.Vector3(), out = new THREE.Vector3(), target = new THREE.Vector3();
  return function reach(side, place, amount = 1) {
    if (amount < .001) return;
    const [shoulder, elbow, wrist] = ['Shoulder', 'Elbow', 'Wrist'].map(part => person.joint(side + part));
    at(shoulder, from); at(elbow, elbowAt); at(wrist, wristAt);
    const upper = from.distanceTo(elbowAt), fore = elbowAt.distanceTo(wristAt);
    way.set(...place).sub(from);
    const far = Math.max(Math.abs(upper - fore) + .02, Math.min(upper + fore - .004, way.length()));
    way.normalize();
    target.copy(from).addScaledVector(way, far);
    const along = (upper * upper + far * far - fore * fore) / (2 * far), aside = Math.sqrt(Math.max(0, upper * upper - along * along));
    out.set(side === 'left' ? .8 : -.8, -.6, -.35);
    out.addScaledVector(way, -out.dot(way)).normalize();
    elbowAt.copy(from).addScaledVector(way, along).addScaledVector(out, aside);
    point(shoulder, elbowAt.clone().sub(from).toArray(), amount);
    const bend = target.sub(elbowAt).toArray();
    point(elbow, bend, amount);
    point(wrist, bend, amount);
  };
}
