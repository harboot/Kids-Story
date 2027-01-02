// Plays a mini game's short films, without DOM or audio. Every film is a list of camera keys,
// captions and cues on one clock; the page shows the captions and plays the cues, the scene
// poses its actors from the same time.
export const FOV = 30;
export const HALF = Math.tan(FOV / 2 * Math.PI / 180);
export const ease = k => k * k * (3 - 2 * k);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const span = (t, a, b) => clamp((t - a) / (b - a));

/** A pose is a target (x, y, z), downward pitch, sideways turn and distance. */
export function applyPose(camera, p) {
  const flat = Math.cos(p.pitch) * p.far;
  camera.position.set(p.x + Math.sin(p.yaw) * flat, p.y + Math.sin(p.pitch) * p.far, p.z + Math.cos(p.yaw) * flat);
  camera.lookAt(p.x, p.y, p.z);
  camera.updateMatrixWorld();
}
const mix = (a, b, k) => Object.fromEntries(Object.keys(a).map(key => [key, a[key] + (b[key] - a[key]) * k]));

/**
 * `films`: name to { length, camera, captions, cues }; a key named 'from' is where the camera was.
 * `poses(aspect)`: the named poses, with at least `play` and `wide`.
 * onCue(name), onCaption(key or null), onEnd(kind). `calm()` keeps the camera on
 * the playing pose (reduced motion); the actions still show how to play.
 */
export function createCinema(camera, { films: FILMS, poses, onCue = () => {}, onCaption = () => {}, onEnd = () => {}, calm = () => false } = {}) {
  let kind = null, time = 0, from = null, shown = null, still = false, table = poses(1);
  let pose = table.wide;
  const keyPose = name => still ? table.play : name === 'from' ? from : table[name];
  function aim() {
    if (kind) {
      const keys = FILMS[kind].camera;
      let i = 0;
      while (i < keys.length - 1 && time >= keys[i + 1][0]) i++;
      const [at, name] = keys[i], next = keys[i + 1];
      pose = next ? mix(keyPose(name), keyPose(next[1]), ease(clamp((time - at) / (next[0] - at)))) : keyPose(name);
    }
    applyPose(camera, pose);
  }
  function caption() {
    const key = kind ? FILMS[kind].captions.filter(([at]) => time >= at).at(-1)?.[1] ?? null : null;
    if (key !== shown) onCaption(shown = key);
  }
  function play(name) { kind = name; time = 0; from = { ...pose }; still = calm(); fire(-1); caption(); aim(); }
  function fire(before) { for (const [at, cue] of FILMS[kind].cues) if (at > before && at <= time) onCue(cue); }
  function end() {
    const done = kind;
    time = FILMS[done].length; aim(); kind = null; caption(); onEnd(done);
  }
  return {
    play,
    update(dt) {
      if (!kind || !(dt > 0)) return;
      const before = time;
      time = Math.min(FILMS[kind].length, time + dt);
      fire(before); caption(); aim();
      if (time >= FILMS[kind].length) end();
    },
    /** The Skip button: straight to the end. */
    skip() { if (kind) end(); },
    /** After a resize; `name` also stands the camera still on that pose. */
    frame(aspect, name) {
      const old = table, held = kind ? null : name ?? Object.keys(old).find(key => pose === old[key]);
      table = poses(aspect);
      if (held) pose = table[held];
      aim();
    },
    get kind() { return kind; }, get time() { return time; },
  };
}

/**
 * A tap moves the camera closer to what was tapped, by `amount` of the way (0.2 is 20%), holds, and eases
 * back. The camera does not turn, so the tapped thing stays under the finger. Taps in a row
 * keep it close instead of shaking it. Add `offset` to the camera's own position every frame.
 */
export function createPush({ amount = .2, hold = .45, near = 14, back = 4.5, calm = () => false } = {}) {
  const offset = { x: 0, y: 0, z: 0 }, goal = { x: 0, y: 0, z: 0 };
  let left = 0;
  return {
    offset,
    /** `point` is what was tapped, `from` the camera's own position without the push. */
    to(point, from) {
      if (calm()) return;
      for (const axis of ['x', 'y', 'z']) goal[axis] = (point[axis] - from[axis]) * amount;
      left = hold;
    },
    /** True while the camera is away from its own position, and once more when it is back. */
    update(dt) {
      const away = offset.x || offset.y || offset.z;
      if (!away && left <= 0) return false;
      left -= dt;
      const k = 1 - Math.exp(-dt * (left > 0 ? near : back));
      for (const axis of ['x', 'y', 'z']) offset[axis] += ((left > 0 ? goal[axis] : 0) - offset[axis]) * k;
      if (left <= 0 && Math.hypot(offset.x, offset.y, offset.z) < .004) offset.x = offset.y = offset.z = 0;
      return true;
    },
    release() { left = 0; },
    reset() { left = offset.x = offset.y = offset.z = 0; },
  };
}
