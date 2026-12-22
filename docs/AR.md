# Markerless AR — Android first

Phase 1 is a camera-only foundation: Triceratops has an AR button, capability
detection, immersive WebXR session (HTTPS, compatible Chrome/ARCore with Google
Play Services for AR), DOM overlay and exit. No marker or camera upload.
The story is suspended, not reset, and resumes on exit. Other scenes are unchanged.

Next phases:
1. Phase 2: horizontal hit test, reticle, tap to place a test object.
2. Phase 3: instantiate the existing dinosaur model in the AR scene, with
   continuous idle and automatically scheduled actions. **No dinosaur taps**;
   taps are only for placement. Normal Story Mode retains its existing taps.
3. Phase 4: reposition, scale and rotation, then Photo Mode. Photo Mode should
   hide unnecessary controls and capture the real-world camera plus dinosaur
   only when a supported camera-compositing path is available. Ordinary WebGL
   canvas capture alone does not include the XR camera background. If capture is
   unsupported, clearly offer system screenshot instructions instead; never
   silently save a transparent/model-only image as an AR photo. No upload.
4. Phase 5: register other dinosaur species. Test on actual Android hardware.

Manual Phase 1 check: open Dinosaur World/Triceratops over HTTPS on a supported
Android phone, tap AR, grant any camera permission, verify live passthrough,
exit using X or Android back, and verify the same scene resumes. Repeat.
On unsupported devices the button explains the prerequisites.
