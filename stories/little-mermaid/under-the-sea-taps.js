// Every tap in scene 1 is a small cinematic (user, 2026-12-30): what was tapped reacts at
// once, the Little Mermaid swims over to play with it, it reacts again with her beside it,
// and she swims home. A tapped fish is chased, a tapped sister turns to us. The camera
// glides to a close shot of the two and back. The shot is chosen for each tap (`choose`):
// from the side the child is looking from where it can be, with nothing in the way.
// A tap during a cinematic starts the next one from where she and the camera are.
import { createStoryIntro } from '../../core/story-intro.js';
import { smooth, span, turnToward } from '../../core/story-timeline.js';
import { MERMAIDS } from './mermaids.js';

/** Seconds into a tap: she sets off, arrives, they play together, she leaves, she is home; `camera`: the camera is back. */
export const TAP_STEPS = Object.freeze({ go: .2, there: 2.2, again: 2.8, leave: 4.9, home: 6.9, camera: 6.7 });
const S = TAP_STEPS;
const SHOT = [1.7, 2.5, 3.3, 4.1, 4.9]; // the close shot, drifting slowly
const DRIFT = .14; // radians it glides to each side
const REACTION = 2.7; // no reaction of this scene is longer
const ANGLES = 16; // directions tried for a shot
const LIVE = ['greet', 'lean', 'nod', 'tilt', 'reach', 'think']; // her acting
const TURN = 3.6; // radians a second

const HOME = [MERMAIDS[0].x, MERMAIDS[0].y, MERMAIDS[0].z];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const mix = (a, b, k) => a.map((n, i) => n + (b[i] - n) * k);
const flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const beside = ([x, y, z], angle, far) => [x + Math.cos(angle) * far, y, z - Math.sin(angle) * far]; // to the right, seen from `angle`

// How she plays with each kind: `gap` beside it, `up` her height over the sand (or over
// `mid`, for what floats), the shot (look height, distance, camera height) and her acting.
const SAND = { gap: 1.25, up: 1.5, look: 1.25, distance: 3.8, height: 1.15 };
const WAYS = [
  [/^octopus$/, { ...SAND, gap: 1.45, distance: 4.1, acting: { greet: 1, tilt: .5 }, turns: true }],
  [/^crab-/, { ...SAND, acting: { lean: .8, nod: .6, greet: 1 }, faces: .8 }],
  [/^starfish-/, { ...SAND, acting: { lean: .8, nod: .7, reach: 1 } }],
  [/^clam$/, { ...SAND, gap: 1.4, acting: { think: 1, lean: .6, nod: .6 }, faces: 1.5 }],
  [/^jellyfish-/, { gap: 1.25, floats: true, look: -.1, distance: 4, height: .5, acting: { reach: 1, nod: -.4 } }],
  [/^coral-/, { ...SAND, gap: 1.7, distance: 4.3, acting: { reach: 1, lean: .6, nod: .5 } }],
  [/^kelp-/, { ...SAND, gap: 1.05, up: 1.7, look: 1.6, distance: 4.2, height: .9, acting: { greet: 1, tilt: .8 } }],
  [/^sister-/, { gap: 1.3, floats: true, look: .3, distance: 3.9, height: .6, acting: { greet: 1, tilt: .5 } }],
  [/fish$|tang$/, { chase: 1.25, look: .1, distance: 4.6, height: 1, acting: {} }],
  [/^little-mermaid$/, { self: true, look: .25, distance: 3.7, height: .6, acting: { tilt: .4 } }],
];

/**
 * `target` wraps a tap target of the scene; `swim` is her big swim round the garden
 * ({ plan, at(t), end }), the story tap on herself every other time.
 */
export function createTapStage({ hero, sisters, creatures, plants, ground, sound, reducedMotion = () => false, swim, pose }) {
  const travel = hero.travel, octopus = creatures.find(c => c.id === 'octopus'), octopusYaw = octopus.root.rotation.y;
  const schools = creatures.filter(c => c.ahead);
  const reactions = new Map(); // id -> what its own tap does
  const tapped = new Map(); // id -> when it last reacted
  let clock = 0, act = null, t = 0, live = false, swimNext = true, prepared = null, octopusTurned = false;

  // What stands in the way: upright posts { id, x, z, r, low, high }.
  const standing = [
    ...plants.map(({ id, object: { position: p } }) => (id.startsWith('kelp') ? { id, x: p.x, z: p.z, r: .4, low: 0, high: 2.8 } : { id, x: p.x, z: p.z, r: 1, low: 0, high: 1.1 })),
    ...sisters.map(({ id, root: { position: p } }) => ({ id, x: p.x, z: p.z, r: .5, low: p.y - 1, high: p.y + 1 })),
    ...creatures.filter(c => /^(octopus|clam|jellyfish-.*)$/.test(c.id)).map(({ id, root: { position: p } }) => ({ id, x: p.x, z: p.z, r: id === 'clam' ? .7 : .6,
      low: id.startsWith('jelly') ? p.y - 1.2 : 0, high: id.startsWith('jelly') ? p.y + .9 : id === 'clam' ? 1 : 1.9 })),
  ];
  const inside = ([x, y, z], post, pad) => y > post.low - pad && y < post.high + pad && Math.hypot(x - post.x, z - post.z) < post.r + pad;

  /** One way to play a tap: where everyone is at each moment, for the camera at `angle` and her on its `side` (1: right). */
  function stageFor(id, object, way, angle, side) {
    const from = travel.weight > 0 ? travel.position.toArray() : HOME;
    const p = object.position, own = way.self ? HOME : [p.x, way.floats ? p.y : ground(p.x, p.z), p.z];
    const school = way.chase && schools.find(one => one.id === id);
    const fish = school && (at => { const f = school.ahead(at, [0, S.again]); return { ...f, point: [f.x, f.y, f.z] }; });
    const subject = fish ? at => fish(at).point : () => own;
    const spot = way.self ? () => HOME
      : fish ? at => { const f = fish(at - .25), k = 1 + side * way.chase / Math.hypot(f.x, f.z); return [f.x * k, f.y - .1, f.z * k]; }
        : () => { const s = beside(own, angle, side * way.gap); return [s[0], way.floats ? own[1] + .05 : ground(s[0], s[2]) + way.up, s[2]]; };
    const look = at => { const s = subject(at), h = spot(at); return [(s[0] + h[0]) / 2, (way.floats || fish || way.self ? s[1] : 0) + way.look, (s[2] + h[2]) / 2]; };
    // Over her sisters' heads, never through them.
    const lift = (a, b) => {
      const length = flat(a, b);
      const near = sisters.some(({ id: other, root: { position: q } }) => {
        const k = Math.max(0, Math.min(1, ((q.x - a[0]) * (b[0] - a[0]) + (q.z - a[2]) * (b[2] - a[2])) / (length * length || 1)));
        return other !== id && Math.hypot(a[0] + (b[0] - a[0]) * k - q.x, a[2] + (b[2] - a[2]) * k - q.z) < 1;
      });
      return Math.min(1, length / 2) * (near ? 1.9 : .3);
    };
    const up = lift(from, spot(S.there)), down = lift(spot(S.leave), HOME);
    const at = now => {
      const into = smooth(span(now, [S.go, S.there])), back = smooth(span(now, [S.leave, S.home]));
      const place = mix(mix(from, spot(Math.min(now, S.leave)), into), HOME, back);
      place[1] += up * Math.sin(Math.PI * into) + down * Math.sin(Math.PI * back);
      return place;
    };
    const keys = SHOT.map((key, i) => ({ t: key, look: look(key), angle: angle + DRIFT * (i / 2 - 1), distance: way.distance * (1 - .02 * i), height: way.height }));
    const facing = now => (now > S.leave + .1 ? 0 : fish ? fish(now).yaw : way.self ? angle : angle - side * .75);
    return { id, way, angle, side, subject, at, facing, end: S.home, plan: { duration: S.camera, fromPose: true, absolute: true, keys } };
  }

  /** How bad a staging is: something in the camera's way or before its eyes, a long turn, a hidden face. */
  function cost(stage, object, view) {
    const camera = createStoryIntro(stage.plan), { id, way, angle } = stage;
    camera.play(view.from);
    const eye = (view.from ?? view.orbit), facing = Math.atan2(eye.position[0] - eye.target[0], eye.position[2] - eye.target[2]);
    const normal = Math.atan2(view.orbit.position[0] - view.orbit.target[0], view.orbit.position[2] - view.orbit.target[2]);
    let sum = Math.abs(wrap(angle - facing)) * .9 + Math.abs(wrap(angle - normal)) * .9;
    if (way.faces) sum += way.faces * (1 - Math.cos(angle - object.rotation.y));
    if (way.chase) sum += .8 * (1 + Math.cos(angle - stage.facing(3.3))); // not from behind
    for (let now = 0; now < S.camera; now += .2) {
      const { position } = camera.apply(view.orbit, view.scale), her = stage.at(now);
      for (const post of standing) if (inside(position, post, .45)) sum += post.id.startsWith('kelp') ? 1.5 : 4;
      if (now > .6 && Math.hypot(...position.map((n, i) => n - her[i])) < 1.3) sum += 4;
      if (position[1] < ground(position[0], position[2]) + 1.25) sum += 6;
      if (now >= SHOT[0] && now <= S.leave) {
        const seen = stage.subject(now), other = way.self ? null : { x: her[0], z: her[2], r: .35, low: her[1] - .9, high: her[1] + 1 };
        for (const post of standing) {
          if (post.id === id) continue;
          if (inside(her, post, .3)) sum += .8;
          for (let k = .1; k < .95; k += .12) {
            if (inside(mix(seen, position, k), post, .1)) { sum += 1; break; }
            if (!way.self && inside(mix(her, position, k), post, .1)) { sum += .7; break; }
          }
        }
        if (other) for (let k = .15; k < .9; k += .12) if (inside(mix(seen, position, k), other, 0)) { sum += 1; break; }
      }
      camera.update(.2);
    }
    return sum;
  }

  const normalView = { from: null, orbit: pose, scale: 1 };
  function choose(id, object, way, view) {
    let best = null, least = Infinity;
    for (let i = 0; i < ANGLES; i++) for (const side of way.self ? [1] : [1, -1]) {
      const stage = stageFor(id, object, way, wrap(i / ANGLES * Math.PI * 2), side), c = cost(stage, object, view);
      if (c < least) { least = c; best = stage; }
    }
    return best;
  }
  const bigSwim = () => ({ id: hero.id, swim: true, plan: swim.plan, end: swim.end, at: (from => now => mix(from, swim.at(now).position, smooth(now / 1.2)))(travel.weight > 0 ? travel.position.toArray() : HOME),
    facing: now => swim.at(now).yaw, way: { acting: {} } });

  function react(id) { tapped.set(id, clock); reactions.get(id)(); }
  const resting = id => clock - (tapped.get(id) ?? -Infinity) >= REACTION;

  function start(next) {
    act = next; t = 0;
    if (!live) { travel.position.set(...HOME); travel.yaw = MERMAIDS[0].yaw; for (const sister of sisters) { sister.travel.position.copy(sister.root.position); sister.travel.yaw = sister.root.rotation.y; } }
    live = true;
  }

  for (const one of [hero, ...sisters]) reactions.set(one.id, () => one.onTap());

  function update(dt) {
    clock += dt;
    if (!live) return;
    const before = t;
    if (act) t += dt;
    const passed = step => act && before < step && t >= step;
    if (passed(S.again) && !act.swim && !act.way.self) react(act.id);
    if (passed(.9) && act.way.self) for (const sister of sisters) if (resting(sister.id)) react(sister.id); // they join in
    // Her place, heading and acting. Everything eases, so the next tap may come at any time.
    const was = travel.position.toArray(), playing = act && !act.swim && t > S.there - .7 && t < S.leave - .2;
    if (act) travel.position.set(...act.at(Math.min(t, act.end)));
    const now = travel.position.toArray(), speed = dt > 0 ? flat(now, was) / dt : 0;
    const way = speed > 1.3 && !act?.swim && !playing ? Math.atan2(now[0] - was[0], now[2] - was[2]) : act ? act.facing(t) : 0;
    travel.yaw = turnToward(travel.yaw, way, dt, TURN);
    const ease = 1 - Math.exp(-3 * dt), toward = (v, goal) => (Math.abs(goal - v) < .003 ? goal : v + (goal - v) * ease);
    travel.swim = toward(travel.swim, act ? Math.min(1, speed / 2.6) : 0);
    for (const key of LIVE) travel[key] = toward(travel[key], playing ? act.way.acting[key] ?? 0 : 0);
    travel.weight = Math.max(0, Math.min(1, travel.weight + (act ? dt : -dt) * 2));
    let calm = travel.weight === 0 && travel.swim === 0 && LIVE.every(key => travel[key] === 0);
    // A tapped sister turns to the camera; the octopus looks round too.
    for (const sister of sisters) {
      const mine = act?.id === sister.id && t < S.leave, own = sister.travel, home = MERMAIDS.find(m => m.id === sister.id).yaw;
      own.yaw = turnToward(own.yaw, mine ? act.angle + act.side * .35 : home, dt, 2);
      own.weight = Math.max(0, Math.min(1, own.weight + (mine ? dt : Math.abs(wrap(own.yaw - home)) < .01 ? -dt : 0) * 2));
      if (own.weight) calm = false;
    }
    const seen = act?.way.turns && t < S.leave;
    if (seen) octopusTurned = true;
    if (octopusTurned) {
      const goal = seen ? act.angle + act.side * .3 : octopusYaw;
      octopus.root.rotation.y = turnToward(octopus.root.rotation.y, goal, dt, 1.8);
      if (!seen && octopus.root.rotation.y === goal) { octopus.root.rotation.y = octopusYaw; octopusTurned = false; }
      calm = calm && !octopusTurned;
    }
    if (act && t >= act.end + .05) act = null;
    if (!act && calm) live = false; // leaves everyone to a film
  }

  return {
    update,
    reset() {
      act = prepared = null; live = false; swimNext = true; clock = 0; tapped.clear();
      if (octopusTurned) { octopus.root.rotation.y = octopusYaw; octopusTurned = false; }
    },
    /** A scene's tap target whose tap is a cinematic. */
    target(one) {
      const { id, object } = one, way = WAYS.find(([pattern]) => pattern.test(id))[1];
      if (one.onTap) reactions.set(id, one.onTap);
      const mid = () => id === hero.id && act?.swim; // during her big swim a tap is her usual spin or cheer
      const prepare = view => (id === hero.id && swimNext ? bigSwim() : choose(id, object, way, view));
      return { ...one,
        cinematic(view) {
          prepared = mid() ? null : prepare(view?.orbit ? view : normalView);
          return prepared?.plan ?? null;
        },
        onTap() {
          const next = prepared?.id === id ? prepared : null;
          prepared = null;
          if (reducedMotion()) { react(id); return; }
          if (mid()) { swimNext = true; react(id); return; }
          const stage = next ?? prepare(normalView);
          if (id === hero.id) swimNext = !stage.swim;
          start(stage);
          if (stage.swim) { sound('swimOn'); for (const school of schools) react(school.id); } else react(id);
        } };
    },
  };
}
