import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// The monkeys of Flower Fruit Mountain (scenes 1 and 2, later the cave court): small,
// cheap figures of their own (no humanoid rig), with the same heart-shaped cream face
// as Sun Wukong so they read as his people. Each monkey acts an everyday activity from
// its own phase clock; a scene groups two or three into one tap target (a group is
// larger than 1.4, AGENTS.md), and taps make the whole group jump and cheer.
const TAU = Math.PI * 2;
export const FURS = Object.freeze([0xa86a32, 0x8f5a2c, 0xb97c3e, 0x7a4e2a, 0xc08a4a]);
export const ACTIVITIES = Object.freeze(['eat', 'groom', 'hop', 'clap', 'wave', 'drum', 'sweep', 'juggle', 'scratch', 'sit']);

/**
 * One monkey at (x, z) facing `yaw`, `size` tall when standing (about .8). Activities:
 * eat (a peach to the mouth), groom, hop, clap, wave, drum, sweep (with a broom),
 * juggle (two fruits), scratch, sit. `update(dt, { walk, cheer, look })` plays the
 * activity and blends a walk (legs swing; the scene moves the root), a cheer (arms up,
 * a hop) or a look (head turn) on top.
 */
export function createMonkey(THREE, kit, parent, { x = 0, z = 0, yaw = 0, size = .8, fur = FURS[0], activity = 'sit', name = 'Monkey', phase = 0 } = {}) {
  const { mesh, matte, round, box, facet } = kit;
  const furMat = matte(fur), face = matte(0xf3d7ae), dark = matte(0x2a1a12), pink = matte(0xe8a08a);
  const object = addGroup(THREE, parent, name, x, 0, z, yaw);
  const k = size / .8;
  const root = addGroup(THREE, object, 'Monkey figure');
  root.scale.setScalar(k);
  const hips = addGroup(THREE, root, 'Monkey hips', 0, .3, 0);
  const torso = addGroup(THREE, hips, 'Monkey torso', 0, .02, 0);
  mesh(round, furMat, 0, .14, 0, .15, .2, .13, torso);
  mesh(round, face, 0, .1, .08, .09, .13, .06, torso);
  const head = addGroup(THREE, torso, 'Monkey head', 0, .38, .02);
  mesh(round, furMat, 0, 0, 0, .15, .14, .14, head);
  for (const s of [-1, 1]) mesh(round, face, s * .045, .02, .09, .055, .055, .05, head);
  mesh(round, face, 0, -.04, .1, .075, .055, .055, head);
  const eyes = addGroup(THREE, head, 'Monkey eyes', 0, .025, .135);
  for (const s of [-1, 1]) mesh(round, dark, s * .045, 0, 0, .02, .025, .012, eyes);
  mesh(round, pink, 0, -.06, .14, .035, .015, .01, head);
  for (const s of [-1, 1]) {
    mesh(round, furMat, s * .15, .01, 0, .045, .055, .025, head);
    mesh(round, face, s * .155, .01, .012, .028, .035, .015, head);
  }
  mesh(facet, furMat, 0, .14, -.01, .04, .05, .03, head);
  const limb = (side, upper, lower, at, name) => {
    const top = addGroup(THREE, torso, name, side * at[0], at[1], at[2]);
    mesh(round, furMat, 0, -upper / 2, 0, .04, upper / 2, .04, top);
    const end = addGroup(THREE, top, `${name} lower`, 0, -upper, 0);
    mesh(round, furMat, 0, -lower / 2, 0, .035, lower / 2, .035, end);
    mesh(round, dark, 0, -lower, .01, .035, .03, .04, end);
    return { top, end };
  };
  const arms = [-1, 1].map(s => limb(s, .14, .14, [.14, .26, 0], 'Monkey arm'));
  const legs = [-1, 1].map(s => {
    const top = addGroup(THREE, hips, 'Monkey leg', s * .08, 0, 0);
    mesh(round, furMat, 0, -.08, .02, .05, .09, .05, top);
    const end = addGroup(THREE, top, 'Monkey leg lower', 0, -.16, .02);
    mesh(round, furMat, 0, -.06, 0, .04, .07, .04, end);
    mesh(round, dark, 0, -.13, .03, .04, .025, .06, end);
    return { top, end };
  });
  const tail = [];
  let link = addGroup(THREE, hips, 'Monkey tail', 0, .02, -.1);
  for (let i = 0; i < 4; i++) {
    const next = addGroup(THREE, link, 'Monkey tail link', 0, 0, i ? -.1 : 0);
    mesh(round, furMat, 0, 0, -.05, .022, .022, .065, next);
    tail.push(next);
    link = next;
  }
  // Props for some activities.
  const peach = matte(0xf6a46a);
  let prop = null;
  if (activity === 'eat') { prop = addGroup(THREE, arms[1].end, 'Monkey peach', 0, -.16, .03); mesh(round, peach, 0, 0, 0, .06, .06, .06, prop); }
  if (activity === 'juggle') {
    prop = addGroup(THREE, torso, 'Juggled fruit');
    for (let i = 0; i < 2; i++) { const f = addGroup(THREE, prop, 'Juggled fruit ball'); mesh(round, i ? matte(0xe8d04a) : peach, 0, 0, 0, .05, .05, .05, f); }
  }
  if (activity === 'sweep') {
    prop = addGroup(THREE, arms[1].end, 'Broom', 0, -.14, .04);
    mesh(box, matte(0x8a6a3a), 0, -.15, 0, .02, .5, .02, prop);
    mesh(facet, matte(0xd8b46a), 0, -.42, 0, .09, .1, .04, prop);
    prop.rotation.x = .4;
  }
  const sitting = ['eat', 'groom', 'sit', 'drum', 'scratch'].includes(activity);
  let clock = phase, blink = phase;
  const turn = (group, xr = 0, yr = 0, zr = 0) => group.rotation.set(xr, yr, zr);
  const monkey = {
    object, root, head, activity, size,
    reset() { clock = phase; blink = phase; monkey.update(0); },
    update(dt, { walk = 0, cheer = 0, look = 0, still = false } = {}) {
      const step = dt > 0 ? dt : 0;
      if (!still) clock += step;
      blink += step;
      const t = clock, sit = sitting ? 1 - Math.max(walk, cheer) : 0;
      // Body: sitting lowers the hips and folds the legs forward.
      hips.position.y = .3 - .12 * sit;
      legs.forEach(({ top, end }, i) => {
        const swing = Math.sin(t * 7 + i * Math.PI) * walk * .6;
        turn(top, -1.3 * sit + swing, 0, (i ? -1 : 1) * .25 * sit);
        turn(end, 1.1 * sit + Math.max(0, -swing));
      });
      let hopY = 0, armL = [0, 0, 0], armR = [0, 0, 0], elbowL = 0, elbowR = 0, headX = 0, headY = .5 * look, torsoX = .08 * sit;
      const a = activity;
      if (a === 'eat') { const bite = .5 + .5 * Math.sin(t * 2.2); armR = [-1.6 - .8 * bite, 0, -.2]; elbowR = -1.4 * bite; headX = .1 * bite; }
      else if (a === 'groom') { armL = [-1.1, .3, .4]; elbowL = -1.2 + .3 * Math.sin(t * 5); headX = .3; headY += .3 * Math.sin(t * .7); }
      else if (a === 'hop') { hopY = .14 * Math.abs(Math.sin(t * 3.4)); armL = [-.6, 0, .5]; armR = [-.6, 0, -.5]; }
      else if (a === 'clap') { const c = Math.sin(t * 6); armL = [-1.3, -.5 - .25 * c, 0]; armR = [-1.3, .5 + .25 * c, 0]; elbowL = elbowR = -.5; }
      else if (a === 'wave') { armL = [-2.6, 0, .4]; elbowL = -.4 - .35 * Math.sin(t * 5); }
      else if (a === 'drum') { const d = Math.max(0, Math.sin(t * 6)), e = Math.max(0, -Math.sin(t * 6)); armL = [-.9 - .5 * d, 0, .2]; armR = [-.9 - .5 * e, 0, -.2]; elbowL = elbowR = -.9; }
      else if (a === 'sweep') { const s = Math.sin(t * 2.5); armR = [-.7, .3 * s, 0]; armL = [-.7, .3 * s, 0]; elbowR = elbowL = -.5; torsoX = .25; root.rotation.y = .2 * s; }
      else if (a === 'juggle') {
        armL = [-1.2 + .2 * Math.sin(t * 5), 0, .3]; armR = [-1.2 + .2 * Math.sin(t * 5 + Math.PI), 0, -.3]; elbowL = elbowR = -.6; headX = -.35;
        prop.children.forEach((ball, i) => { const p = (t * .8 + i * .5) % 1; ball.position.set(.12 * Math.cos(p * TAU), .62 + .3 * Math.sin(p * Math.PI), .16); });
      }
      else if (a === 'scratch') { armR = [-2.5, 0, -.6]; elbowR = -1.6 + .2 * Math.sin(t * 8); headY += .2; }
      else { headY += .4 * Math.sin(t * .5); }
      // A walk swings the arms; a cheer throws them up with a hop.
      const free = 1 - Math.max(cheer, walk * .6);
      armL = armL.map(v => v * free); armR = armR.map(v => v * free); elbowL *= free; elbowR *= free;
      armL[0] += -2.6 * cheer + Math.sin(t * 7) * .5 * walk; armR[0] += -2.6 * cheer - Math.sin(t * 7) * .5 * walk;
      armL[2] += .4 * cheer; armR[2] -= .4 * cheer;
      hopY += cheer * .22 * Math.abs(Math.sin(t * 4.2));
      turn(arms[0].top, ...armL); turn(arms[1].top, ...armR);
      turn(arms[0].end, elbowL); turn(arms[1].end, elbowR);
      turn(torso, torsoX + .1 * walk, 0, 0);
      turn(head, headX - .2 * cheer, headY, .08 * Math.sin(t * .9));
      root.position.y = hopY;
      tail.forEach((part, i) => turn(part, i ? .35 : -.5 + .3 * sit, .3 * Math.sin(t * 1.4 + i * .7), 0));
      eyes.scale.y = (blink % 3.1) < .12 ? .15 : 1;
    },
  };
  monkey.update(0);
  return monkey;
}

/**
 * Two or three monkeys as one tap target with id `id`: `members` are
 * { dx, dz, yaw, activity, fur, size } relative to (x, z). A tap makes them jump and
 * cheer together for about 2 s (a tap during it restarts the cheer from its peak,
 * smoothly). `update(dt, extra)` passes `extra` (walk, look) to every member.
 */
export function createMonkeyGroup(THREE, scene, kit, { id, x = 0, z = 0, yaw = 0, members, sound = () => {}, cue = 'chatter', name = 'Monkeys' }) {
  const object = addGroup(THREE, scene, name, x, 0, z, yaw);
  const monkeys = members.map((m, i) => createMonkey(THREE, kit, object, {
    x: m.dx, z: m.dz, yaw: m.yaw ?? 0, activity: m.activity, fur: m.fur ?? FURS[i % FURS.length], size: m.size ?? .9,
    phase: (x * 3 + z * 5 + i * 1.9) % 7, name: 'Monkey' }));
  // The cheer follows its target at a limited speed, so a tap mid-cheer never snaps the arms.
  let cheer = 0, want = 0;
  const tap = createTapReaction({ duration: 2.2, apply(p) { want = hold(p, [.05, .62], .3); }, rest() { want = 0; } });
  const spread = Math.max(...members.map(m => Math.hypot(m.dx, m.dz))) + .5;
  return {
    id, object, monkeys,
    hit: createHitBox(THREE, object, { y: .45, radius: spread, name: `${name} hit area` }),
    get busy() { return tap.active || cheer > .01; },
    onTap() { tap.trigger(); sound(cue); },
    update(dt, extra = {}) {
      tap.update(dt);
      if (dt > 0) cheer += Math.max(-dt * 2.2, Math.min(dt * 2.2, want - cheer));
      for (const monkey of monkeys) monkey.update(dt, { ...extra, cheer: Math.max(cheer, extra.cheer ?? 0) });
    },
    reset() { tap.reset(); cheer = want = 0; for (const monkey of monkeys) monkey.reset(); },
  };
}
