// Camera poses and the three short films, without DOM or audio. Every film is a
// list of camera keys, captions and cues on one clock; the page shows the captions
// and plays the cues, the scene poses its actors from the same time.
export const FOV = 30;
const HALF = Math.tan(FOV / 2 * Math.PI / 180);
const ease = k => k * k * (3 - 2 * k);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const DEMO = 1; // The faucet that the opening turns off.
const DEMO_X = (DEMO - 1.5) * 2.36;

/** target, downward pitch, sideways turn and distance. Wide and tall screens both fit. */
export function poses(aspect) {
  const fit = half => half / (HALF * aspect), tall = clamp((1.1 - aspect) / .6);
  return {
    play: { x: 0, y: 1.15 + 2.3 * tall, z: 0, pitch: .54, yaw: 0, far: Math.max(16, 2.6 + fit(5.45)) },
    wide: { x: 0, y: 2.4 + tall, z: 0, pitch: .29, yaw: -.3, far: Math.max(28, fit(8)) },
    close: { x: DEMO_X, y: 2.35, z: -.8, pitch: .46, yaw: -.12, far: Math.max(9.5, fit(2.5)) },
    won: { x: 0, y: 2.5, z: 1, pitch: .36, yaw: .1, far: Math.max(11.5, 1.5 + fit(3.9)) },
    lost: { x: 0, y: -.7, z: 2, pitch: .42, yaw: .12, far: Math.max(21, 3 + fit(6)) },
  };
}
export function applyPose(camera, p) {
  const flat = Math.cos(p.pitch) * p.far;
  camera.position.set(p.x + Math.sin(p.yaw) * flat, p.y + Math.sin(p.pitch) * p.far, p.z + Math.cos(p.yaw) * flat);
  camera.lookAt(p.x, p.y, p.z);
  camera.updateMatrixWorld();
}
const mix = (a, b, k) => Object.fromEntries(Object.keys(a).map(key => [key, a[key] + (b[key] - a[key]) * k]));

export const TAPS = Object.freeze([3.7, 4.6, 5.5]);
export const FILMS = Object.freeze({
  intro: {
    length: 9.6,
    camera: [[0, 'wide'], [.5, 'wide'], [3, 'close'], [6.6, 'close'], [8.9, 'play']],
    captions: [[.2, 'faucet.intro.running'], [2.9, 'faucet.intro.tap'], [5.8, 'faucet.intro.off'], [7.2, 'faucet.intro.keep']],
    cues: [[1, 'open'], [TAPS[0], 'turn'], [TAPS[1], 'turn'], [TAPS[2], 'closed']],
  },
  won: {
    length: 5.6,
    camera: [[0, 'from'], [1.5, 'won']],
    captions: [[.2, 'faucet.won.off'], [2.7, 'faucet.won.duck']],
    cues: [[0, 'cheer'], [1.35, 'quack'], [1.35, 'sparkle'], [2.6, 'sparkle'], [3.8, 'sparkle']],
  },
  lost: {
    length: 6.6,
    camera: [[0, 'from'], [.25, 'from'], [2.3, 'lost']],
    captions: [[.1, 'faucet.lost.spill'], [3.7, 'faucet.lost.close']],
    cues: [[.1, 'ohno'], [1.95, 'quack'], [1.95, 'plop'], [4, 'shut']],
  },
  back: { length: .9, camera: [[0, 'from'], [.9, 'play']], captions: [], cues: [] },
});

/** The water and the demo faucet of the opening at time t. */
export function demoAt(t) {
  const level = t < 1 ? 0 : 3 - TAPS.filter(at => t >= at).length;
  const rise = clamp((t - 1.2) / 4.3), drain = clamp((t - 5.8) / 2.6);
  return { level, water: .08 + .37 * ease(rise) * (1 - ease(drain)) };
}
/** The pointing hand: how far it is pressed down (0 to 1) and how many taps are counted. */
export function handAt(t) {
  const press = Math.max(0, ...TAPS.map(at => 1 - Math.abs(t - at) / .2));
  return { visible: t >= 3 && t < 6.3, press: ease(clamp(press)), count: TAPS.filter(at => t >= at).length };
}

/**
 * onCue(name), onCaption(key or null), onEnd(kind). `calm()` keeps the camera on
 * the playing pose (reduced motion); the actions still show how to play.
 */
export function createCinema(camera, { onCue = () => {}, onCaption = () => {}, onEnd = () => {}, calm = () => false } = {}) {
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
    /** A tap hurries the film to its end, but not the same tap that started it. */
    skip() { if (kind && time > (kind === 'intro' ? .6 : 1.5)) end(); },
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
