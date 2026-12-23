// Things a figure holds in its hands (scenes 3 and 7).

/** Reads the hands of a villager in the space of `space` (a ship, or the scene). */
export function createHands(THREE, villager, space) {
  const wrists = ['leftWrist', 'rightWrist'].map(name => villager.object.getObjectByName(name));
  const points = wrists.map(() => new THREE.Vector3()), middle = new THREE.Vector3();
  return {
    left: points[0], right: points[1], middle,
    /** Call after the figure is posed; the points stay valid until the next read. */
    read() {
      space.updateWorldMatrix(true, true);
      wrists.forEach((wrist, i) => space.worldToLocal(wrist.getWorldPosition(points[i])));
      middle.copy(points[0]).add(points[1]).multiplyScalar(.5);
    },
  };
}

/** Stands a long prop (built along +y from its foot) on `foot`, leaning toward `tip`. */
export function createLean(THREE, prop) {
  const up = new THREE.Vector3(0, 1, 0), along = new THREE.Vector3();
  return (foot, tip) => {
    prop.position.copy(foot);
    prop.quaternion.setFromUnitVectors(up, along.copy(tip).sub(foot).normalize());
  };
}
