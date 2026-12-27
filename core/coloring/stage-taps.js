// What a tap in Play touches: the nearest tap area of `targets` ({ id, hitArea, onTap }) acts,
// and `otherwise` when there is none. Returns the id, or null.
export function tapNearest(raycaster, targets, otherwise) {
  let best = null;
  for (const target of targets) {
    const [hit] = raycaster.intersectObject(target.hitArea, true);
    if (hit && (!best || hit.distance < best.hit.distance)) best = { target, hit };
  }
  if (best) best.target.onTap(best.hit); else otherwise();
  return best?.target.id ?? null;
}
