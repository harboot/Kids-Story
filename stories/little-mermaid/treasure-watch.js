// Watch mode's own film of scene 2 (core/story-watch.js): still cameras with soft cuts,
// and the Little Mermaid acting out the text, unhurried. The opening and the taps of the
// scene stay as they are (user, 2026-12-27: no time limit, calm camera).
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
/** 0 → 1 over [a, a + edge], back to 0 over [b - edge, b]. */
const hold = (t, a, b, edge = 1) => smooth((t - a) / edge) * (1 - smooth((t - b + edge) / edge));

/** When each part starts (seconds): the wreck, the spoon, the mirror, the music box, her face, the world above. */
export const TREASURE_FILM = Object.freeze({ wreck: 0, spoon: 8, mirror: 23, box: 37, wonder: 54, above: 64, end: 72 });
const F = TREASURE_FILM;

export function createTreasureFilm({ THREE, hero, spoon, mirror, musicBox, sparkles, sound, spots, passersby = [] }) {
  const travel = hero.travel;
  const { spoon: s, mirror: m, musicBox: b } = spots;
  const out = (p, d) => { const r = Math.hypot(p.x, p.z); return [p.x * (1 + d / r), p.z * (1 + d / r)]; };
  const [sx, sz] = out(s, -.95), [mx, mz] = out(m, 1.25), [bx, bz] = out(b, -1.05);
  const facing = (x, z, p) => Math.atan2(p.x - x, p.z - z);
  // She starts each shot a little way off and glides in slowly.
  const WRECK = [0, 2.5, -3.6], ARRIVE = [.3, 2.2, -.9];
  const SPOON = [sx, 1.55, sz], MIRROR = [mx, 1.45, mz], BOX = [bx, 1.65, bz], HOME = [0, 2, .2];

  const shots = Object.freeze([
    { at: F.wreck, look: [.2, 1.7, -2.6], angle: .25, distance: 7.4, height: 1.7, push: .1 },
    { at: F.spoon, look: [(s.x + sx) / 2, 1.3, (s.z + sz) / 2], angle: .35, distance: 4.2, height: 1.2, push: .12 },
    { at: F.mirror, look: [(m.x + mx) / 2, 1.5, (m.z + mz) / 2], angle: -.35, distance: 4.4, height: .7, push: .1 },
    { at: F.box, look: [(b.x + bx) / 2, 1.35, (b.z + bz) / 2], angle: -1.15, distance: 4.2, height: 1.1, push: .14 },
    { at: F.wonder, look: [HOME[0], 2.55, HOME[2]], angle: .2, distance: 2.7, height: .25, push: .08 },
    { at: F.above, look: [0, 3.3, 0], angle: 0, distance: 7.6, height: -.4, push: 0 },
  ]);

  const glide = (t, t0, t1, from, to, yaw) => {
    const u = smooth((t - t0) / (t1 - t0));
    travel.position.set(from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u);
    travel.yaw = yaw;
    travel.swim = Math.sin(Math.PI * u) * .45;
  };
  const near = (spot, dx, dy, dz) => [spot[0] + dx, spot[1] + dy, spot[2] + dz];

  // The spoon leaves the sand for her hands and goes back.
  const home = spoon.root.position.clone(), homeYaw = spoon.root.rotation.y;
  const hands = new THREE.Vector3(), other = new THREE.Vector3();
  const left = hero.character.root.getObjectByName('leftHand'), right = hero.character.root.getObjectByName('rightHand');
  function carrySpoon(k, t) {
    spoon.root.position.copy(home);
    spoon.root.rotation.y = homeYaw;
    if (!k) return;
    left.getWorldPosition(hands).add(right.getWorldPosition(other)).multiplyScalar(.5);
    hands.y -= .45; // the big spoon rests at her chest, below her face
    spoon.root.position.lerp(hands, k);
    spoon.root.rotation.y = homeYaw + (travel.yaw + Math.PI / 2 + Math.sin((t - F.spoon) * .7) * .5 - homeYaw) * k;
  }

  let time = 0, playing = false;
  function act(t, before) {
    const passed = at => before < at && t >= at;
    travel.weight = 1;
    travel.hold = travel.reach = travel.think = travel.nod = travel.tilt = travel.lean = travel.shut = 0;
    let carried = 0;
    musicBox.hold(0);
    if (t < F.spoon) { // out of the old wreck, looking about
      glide(t, .8, 7.4, WRECK, ARRIVE, 0);
      travel.tilt = .6 * Math.sin(t * .9) * hold(t, 2, 7.6);
      travel.nod = .5 * hold(t, 4.5, 8);
    } else if (t < F.mirror) { // the spoon: reach down, lift it, turn it over, put it back
      const u = t - F.spoon, yaw = facing(sx, sz, s);
      glide(u, 0, 3.2, near(SPOON, -.7, .5, .4), SPOON, yaw);
      travel.reach = hold(u, 2.6, 5.4) + hold(u, 11.4, 14.4);
      travel.lean = hold(u, 2.6, 5.2) + hold(u, 11.6, 14.2);
      carried = hold(u, 4, 13.4, 1.4);
      travel.hold = hold(u, 4.4, 12.6, 1.4) * .75;
      travel.nod = .7 * hold(u, 2.6, 12.8);
      travel.tilt = .7 * Math.sin((u - 6) * 1.1) * hold(u, 6, 11.4);
    } else if (t < F.box) { // the mirror: she sees herself, tries one side, then the other
      const u = t - F.mirror, yaw = facing(mx, mz, m);
      glide(u, 0, 3.4, near(MIRROR, .5, .4, .7), MIRROR, yaw);
      travel.nod = .35 * hold(u, 2.5, 13.6);
      travel.lean = .6 * hold(u, 4, 9.5, 1.4);
      travel.tilt = -.9 * hold(u, 4.5, 7.8) + .9 * hold(u, 8, 11.3);
      travel.think = hold(u, 10.6, 14, 1.2);
    } else if (t < F.wonder) { // the music box: she opens it and listens with closed eyes
      const u = t - F.box, yaw = facing(bx, bz, b);
      glide(u, 0, 3.4, near(BOX, -.7, .45, -.6), BOX, yaw);
      travel.reach = hold(u, 3.2, 6.4);
      travel.lean = .8 * hold(u, 3.2, 6.6);
      musicBox.hold(hold(u, 4.4, 16.4, 1.6));
      travel.nod = .5 * hold(u, 3, 8);
      travel.shut = hold(u, 8.4, 14.4, .6);
      travel.tilt = .8 * Math.sin((u - 7.5) * 1.3) * hold(u, 7.5, 15.5, 1.6);
    } else { // "Who made these?", then she looks up toward the world above
      glide(1, 0, 1, HOME, HOME, t < F.above ? 0 : .15);
      travel.swim = 0;
      travel.think = hold(t, F.wonder + 1, F.above - .5, 1.2);
      travel.tilt = .8 * hold(t, F.wonder + 2, F.above, 1.4);
      travel.nod = -1 * smooth((t - F.above - 1) / 1.8);
      travel.point = .7 * smooth((t - F.above - 2.5) / 2);
    }
    carrySpoon(carried, t);
    if (passed(.8)) sound('swimOn');
    if (passed(F.spoon + 4)) spoon.onTap();
    if (passed(F.mirror + 4.5) || passed(F.mirror + 8.6)) mirror.onTap();
    if (passed(F.box + 4.4) || passed(F.box + 10.4)) musicBox.onTap();
    if (passed(F.wonder + 2)) hero.onTap(); // the "?" bubble
    if (passed(F.above + 3)) sparkles.emit({ x: 0, y: 4.6, z: .2 }, { amount: 8, spread: 1.4, tint: 0xfff6c8 });
  }

  return {
    duration: F.end,
    shots,
    captionTimes: Object.freeze([0, F.wonder]),
    get playing() { return playing; },
    start() {
      time = 0; playing = true;
      for (const one of passersby) one.visible = false; // no fish across a still camera
      act(0, 0);
    },
    update(dt) {
      if (!playing) return;
      const before = time;
      time += dt;
      act(time, before);
    },
    reset() {
      playing = false;
      time = 0;
      for (const one of passersby) one.visible = true;
      musicBox.hold(0);
      spoon.root.position.copy(home);
      spoon.root.rotation.y = homeYaw;
    },
  };
}
