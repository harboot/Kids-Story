// What the AR models of this story share: a finger ray against a ball round a model, and
// taking out the story's invisible tap target (it must not affect the AR size).
export function createFinger(THREE, figure, { x = 0, y = 0, z = 0, radius }) {
  const ball = new THREE.Sphere(), grow = new THREE.Vector3();
  /** True when the ray meets the ball of `radius` at (x, y, z), in the figure's units. */
  return (raycaster, at = null) => {
    figure.updateWorldMatrix(true, true);
    ball.center.set(x, y, z);
    if (at) ball.center.add(at);
    ball.center.applyMatrix4(figure.matrixWorld);
    ball.radius = radius * figure.getWorldScale(grow).x;
    return raycaster.ray.intersectsSphere(ball);
  };
}
export function dropHit(hit) {
  hit.removeFromParent();
  hit.geometry.dispose();
  hit.material.dispose();
}
