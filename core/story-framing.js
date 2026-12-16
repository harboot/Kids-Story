// Portrait support for landscape-composed dioramas. Landscape keeps the scene's
// framing. Portrait widens the vertical field of view up to a limit and then
// moves the camera back, so a good share of the landscape width stays visible.
const rad = deg => deg * Math.PI / 180, deg = r => r * 180 / Math.PI;

export function adaptStoryFraming(frame, aspect, { portraitWidth = .6, maxVerticalFov = 80, maxDistanceScale = frame.maxDistanceScale ?? 1.45 } = {}) {
  if (!Number.isFinite(aspect) || aspect <= 0 || aspect >= 1) return { framing: frame, distanceScale: 1 };
  const wanted = Math.tan(rad(frame.verticalFov) / 2) * frame.referenceAspect * portraitWidth;
  const verticalFov = Math.max(frame.verticalFov, Math.min(maxVerticalFov, deg(2 * Math.atan(wanted / aspect))));
  const reached = Math.tan(rad(verticalFov) / 2) * aspect;
  const distanceScale = Math.max(1, Math.min(maxDistanceScale, wanted / reached));
  return {
    framing: { ...frame, verticalFov, minVerticalFov: Math.min(frame.minVerticalFov, verticalFov) },
    distanceScale,
  };
}
