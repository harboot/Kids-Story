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
