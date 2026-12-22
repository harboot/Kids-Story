# Markerless AR — Android first

Phase 1 is a camera-only foundation: Triceratops has an AR button, capability
detection, immersive WebXR session (HTTPS, compatible Chrome/ARCore with Google
Play Services for AR), DOM overlay and exit. No marker or camera upload.
The story is suspended, not reset, and resumes on exit. Other scenes are unchanged.

Phase 2 adds a viewer-space hit test against real-world planes, an upward-facing
horizontal surface filter (within 15 degrees), a green reticle and one 22 cm
test cube. Aim the center of the view and tap to place. The cube stays in local
XR coordinates; later taps do nothing. No placement without a current hit.
The source and visuals are cleaned up on exit, and reopening starts empty.

Next phases:
1. Phase 3: instantiate the existing dinosaur model in the AR scene, with
   continuous idle and automatically scheduled actions. **No dinosaur taps**;
   taps are only for placement. Normal Story Mode retains its existing taps.
2. Phase 4: reposition, scale and rotation, then Photo Mode. Photo Mode should
   hide unnecessary controls and capture the real-world camera plus dinosaur
   only when a supported camera-compositing path is available. Ordinary WebGL
   canvas capture alone does not include the XR camera background. If capture is
   unsupported, clearly offer system screenshot instructions instead; never
   silently save a transparent/model-only image as an AR photo. No upload.
3. Phase 5: register other dinosaur species. Test on actual Android hardware.

Manual Phase 1 check: open Dinosaur World/Triceratops over HTTPS on a supported
Android phone, tap AR, grant any camera permission, verify live passthrough,
exit using X or Android back, and verify the same scene resumes. Repeat.
On unsupported devices the button explains the prerequisites.

Manual Phase 2 check: aim at a floor or table, move slowly until the green
ring appears, tap once, and walk/view around the cube. A wall must not produce
a placement reticle. A tap without tracking must not place a cube. Exit and
reopen to verify a fresh scan. No photos or dinosaur model yet.
