// Resolve a Play tap before acting: camera focus can wait until it arrives, and a
// double tap can deepen that focus without triggering a second reaction.
export function pickStageTap(raycaster, targets, otherwise) {
  let best = null;
  for (const target of targets) {
    const [hit] = raycaster.intersectObject(target.hitArea, true);
    if (hit && (!best || hit.distance < best.hit.distance)) best = { target, hit };
  }
  if (!best) return { id: null, point: null, react: otherwise };
  const { target, hit } = best, object = hit.object;
  // Centre of the actual hit area (as in the story shell), rather than the near
  // surface, so the camera looks toward the chosen character.
  if (object.geometry && !object.geometry.boundingSphere) object.geometry.computeBoundingSphere();
  const center = object.geometry?.boundingSphere?.center;
  const point = center ? center.clone().applyMatrix4(object.matrixWorld).toArray() : hit.point.toArray();
  return { id: target.id, point, react: () => target.onTap(hit) };
}

// Direct taps remain available for story tests and callers without a camera.
export function tapNearest(raycaster, targets, otherwise) {
  const picked = pickStageTap(raycaster, targets, otherwise);
  picked.react();
  return picked.id;
}
