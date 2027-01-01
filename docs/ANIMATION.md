# Animation standard

Project adaptation of [threejs-animation](https://github.com/cesartevisual/threejs-skills/blob/main/skills/threejs-animation/SKILL.md), blob e332b1caef91035dd4fa57f8fc4779fbee32ae38 (r179). Keep existing procedural workflow; no new mixer/physics dependency required.

- Reuse core/story-timeline.js (smooth, span, hold, turnToward, story/action clocks), core/story-travel.js (travel/mover, phase-based walk, carry, wave), core/path-mover.js (even path movement/smooth heading), core/tap-reactions.js and the existing humanoid rig. Mermaid swimmers retain their existing travel contract; do not impose humanoid gait.
- Assign one owner per transform/channel: controller owns locomotion, pose owns limbs, face owns expressions. Ease transitions over time; use delta seconds or absolute story time, not frame counts. Integrate oscillation phase as speed changes. Use shortest-angle turns, stable scratch objects and no per-frame geometry allocation.
- Walk with grounded steps, swim with coordinated tail/upper-body motion, hold props at proper hand pivots, avoid foot sliding or elbows clipping. Use expressions, gaze, breathing and secondary motion to improve readability, not random shaking. Retaps restart smoothly; 1.6–2.6 s calm reactions; obey reduced motion.
- Reset must restore all channels, props, visibility and scene-owned effects. Inactive/hidden scenes stop work; preserve shared scheduler and Watch clock. Never slow all motion to fill video duration.
- **Recorded Watch timeline is locked.** Read [WATCH.md](WATCH.md#recorded-watch-timeline-lock) before touching films. Improve pose, interpolation and framing within the existing beats; never retime narration, cuts, action cues or script tempo without user approval.
- Check repeated playback, quick retaps, 30/60 FPS, background/resume, extremes of pose, held prop contacts, existing scale/tempo and Watch tests. Actual visual review still required.
