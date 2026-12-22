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

Phase 3 replaces the probe in Dinosaur World with the existing Triceratops.
The adapter creates a separate instance on placement, normalizes its maximum
horizontal dimension to one meter and centers its base on the surface. It
plays the existing idle and auto-cycles nod, stomp and eat (first after 3.5s,
then every 5.5s), silently and without walking away or responding to taps.
The model has basic lighting, but no real-world light estimation or occlusion.
Story definitions register scene factories via `arModels`, and the CORE owns
placement, per-frame updates and cleanup. Normal Story Mode taps are unchanged.

Phase 4 adds Move (scan a new surface, then tap to reposition or cancel),
smaller/bigger (25–300% of original size), and 45-degree rotation. Moving
preserves the same character, animation and transform settings. Photo Mode
hides the editing controls. On explicit Capture, optional WebXR raw camera
access composites the current camera frame and dinosaur into a local JPEG
(up to 1280 pixels on the longer side). Preview, retake or save; nothing is
uploaded. Camera access is optional: on unsupported devices use Screenshot
view, wait for the hint to disappear, then use Android Power + Volume Down.
Tap the clean view to return. Native screenshot behavior varies by device.
The raw camera capture path must still be verified on actual Android hardware.

Placement reliability update: the model is prepared before scanning. Once a
horizontal hit stays within 20 cm for 500 ms, the initial dinosaur appears
automatically at the latest reticle pose. Tap anywhere or use Place Dino to
confirm sooner; a brief tracking gap keeps the visible last pose valid for
manual placement for up to 650 ms. Auto placement only runs with a fresh hit.
Move remains manual (Move here or tap anywhere), with Cancel move available.
Add `?arDebug=1` (or `&arDebug=1` if a query already exists) to the page URL
to show status, hit count/age, stability, model readiness, placement method
and errors. No debug data is uploaded. Reopen the app after the new service
worker updates. Real Android validation is still required.

Next phase: register other dinosaur species and test on Android.

Manual Phase 1 check: open Dinosaur World/Triceratops over HTTPS on a supported
Android phone, tap AR, grant any camera permission, verify live passthrough,
exit using X or Android back, and verify the same scene resumes. Repeat.
On unsupported devices the button explains the prerequisites.

Manual Phase 2 check: aim at a floor or table, move slowly until the green
ring appears, allow automatic placement or press Place Dino, and walk/view around the model. A wall must not produce
a placement reticle. A tap without a recent valid hit must not place a model. Exit and
reopen to verify a fresh scan. The probe was used in Phase 2; in Phase 3 verify the Triceratops appears instead.


Manual Phase 4 check: place Triceratops, change its scale and orientation,
move to another flat surface and confirm those settings persist. Cancel a
second move. Open Photo, capture and confirm the preview includes both the
room and the dinosaur, then save or retake. If unavailable, verify Screenshot
view hides all controls and tapping returns. Exit/reopen to verify cleanup.
