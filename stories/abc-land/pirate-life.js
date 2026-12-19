import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth, span } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { place } from './layout.js';
import { PIRATE_SPOTS, SEA_Y, addBarrel, addCannon } from './pirate-set.js';

// The crew and the other things that answer a tap in scene 7, and the friendly battle
// that goes on all the time: cannons on every ship pop foam and paint balls that land
// in the sea and burst into colour and confetti. Nothing ever hits a ship or a person,
// nobody falls or gets hurt (user, 2026-12-19). Crew figures are at least 1.4 units in
// their largest size (AGENTS.md) and smaller than the kid.
const BALL_COLORS = [0xff4a6a, 0xffd23a, 0x5ab8ff, 0x6ae06a, 0xb07af0, 0xff9a3a];
const win = (t, w) => Math.max(0, Math.min(1, span(t, w)));

/**
 * A cartoon sailor about 1.45 tall: boots, wide trousers, a striped shirt, a round head
 * with a smile and a bandana or captain's hat; arms in their own groups. With `sword`
 * the right hand holds a soft foam sword.
 */
export function createSailor(THREE, kit, parent, { name = 'Sailor', shirt = 0xe84a4a, pants = 0x3a4a8a, hat = 'bandana', hatColor = 0xe84a4a, skin = 0xd8a07a, sword = null, beard = false } = {}) {
  const { mesh, matte, round, box } = kit;
  const root = addGroup(THREE, parent, name);
  const body = addGroup(THREE, root, `${name} body`);
  const legs = [-1, 1].map(side => {
    const leg = addGroup(THREE, body, `${name} ${side < 0 ? 'left' : 'right'} leg`, side * .12, .58, 0);
    mesh(new THREE.CylinderGeometry(.1, .12, .42, 6), matte(pants), 0, -.22, 0, 1, 1, 1, leg);
    mesh(box, matte(0x2a1e18), 0, -.5, .05, .17, .14, .26, leg);
    return leg;
  });
  mesh(new THREE.CylinderGeometry(.24, .26, .5, 10), matte(0xfaf6ec), 0, .82, 0, 1, 1, 1, body);
  for (const y of [.68, .82, .96]) mesh(new THREE.CylinderGeometry(.255, .255, .05, 10), matte(shirt), 0, y, 0, 1, 1, 1, body);
  mesh(new THREE.CylinderGeometry(.27, .27, .07, 10), matte(0x5a3420), 0, .6, 0, 1, 1, 1, body);
  const head = addGroup(THREE, body, `${name} head`, 0, 1.22, 0);
  mesh(round, matte(skin), 0, 0, 0, .19, .19, .18, head);
  mesh(round, matte(skin), 0, -.01, .18, .04, .04, .04, head);
  for (const side of [-1, 1]) mesh(round, matte(0x1c2030), side * .07, .04, .16, .025, .03, .015, head);
  mesh(new THREE.TorusGeometry(.06, .012, 3, 8, Math.PI), matte(0x6a2a2a), 0, -.06, .165, 1, 1, 1, head).rotation.z = Math.PI;
  if (beard) mesh(round, matte(0x6a3a1e), 0, -.13, .08, .15, .08, .12, head);
  if (hat === 'bandana') {
    mesh(new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2.3), matte(hatColor), 0, .03, 0, .2, .17, .19, head);
    mesh(new THREE.ConeGeometry(.05, .14, 4), matte(hatColor), 0, .02, -.2, 1, 1, 1, head).rotation.x = -1.9;
  } else {
    const black = matte(0x22222e);
    mesh(new THREE.CylinderGeometry(.15, .18, .12, 10), black, 0, .17, 0, 1, 1, 1, head);
    mesh(new THREE.CylinderGeometry(.3, .3, .03, 10), black, 0, .12, 0, 1, 1, .7, head);
    mesh(new THREE.TorusGeometry(.18, .012, 3, 10), matte(0xe8b83a), 0, .13, 0, 1, 1, 1, head).rotation.x = Math.PI / 2;
  }
  const arms = [-1, 1].map(side => {
    const arm = addGroup(THREE, body, `${name} ${side < 0 ? 'left' : 'right'} arm`, side * .3, 1, 0);
    mesh(new THREE.CylinderGeometry(.065, .06, .38, 6), matte(0xfaf6ec), 0, -.18, 0, 1, 1, 1, arm);
    mesh(round, matte(skin), 0, -.4, 0, .07, .07, .07, arm);
    return arm;
  });
  if (sword) {
    const blade = addGroup(THREE, arms[1], `${name} foam sword`, 0, -.42, .02);
    mesh(box, matte(0x3a3a48), 0, 0, 0, .05, .05, .2, blade);
    mesh(new THREE.CylinderGeometry(.045, .045, .5, 6), matte(sword), 0, 0, .34, 1, 1, 1, blade).rotation.x = Math.PI / 2;
    mesh(round, matte(sword), 0, 0, .6, .055, .055, .055, blade);
  }
  return { root, body, head, arms, legs };
}

/**
 * Foam and paint balls flying between the ships and bursting on the sea. `launch`
 * throws one on an arc; where it lands, rings of colour and confetti pop up and fade.
 */
function createVolleys(THREE, kit, scene) {
  const { mesh, matte, box, round } = kit;
  const colors = BALL_COLORS.map(color => new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(.3), flatShading: true }));
  const shots = Array.from({ length: 8 }, (_, i) => {
    const ball = mesh(round, colors[0], 0, 0, 0, .3, .3, .3, scene);
    ball.name = `Foam ball ${i + 1}`;
    ball.visible = false;
    const burst = addGroup(THREE, scene, `Paint burst ${i + 1}`);
    burst.visible = false;
    const ring = mesh(new THREE.TorusGeometry(1, .18, 4, 14), colors[0], 0, 0, 0, 1, 1, 1, burst);
    ring.name = 'Paint ring';
    ring.rotation.x = Math.PI / 2;
    const bits = Array.from({ length: 8 }, (_, k) => {
      const bit = mesh(box, colors[k % colors.length], 0, 0, 0, .28, .28, .08, burst);
      bit.name = `Confetti ${k + 1}`;
      return bit;
    });
    return { ball, burst, ring, bits, from: new THREE.Vector3(), to: new THREE.Vector3(), t: -1, duration: 1.6, height: 5, size: 1 };
  });
  let next = 0;
  return {
    launch(from, to, { color = Math.floor(Math.random() * colors.length), height = 5, duration = 1.6, size = 1 } = {}) {
      const shot = shots[next++ % shots.length];
      shot.from.copy(from); shot.to.copy(to);
      Object.assign(shot, { t: 0, duration, height, size });
      shot.ball.material = colors[color % colors.length];
      shot.ring.material = shot.ball.material;
    },
    update(dt) {
      for (const shot of shots) {
        if (shot.t < 0) continue;
        shot.t += dt;
        const k = shot.t / shot.duration;
        shot.ball.visible = k < 1;
        if (k < 1) {
          shot.ball.position.lerpVectors(shot.from, shot.to, k);
          shot.ball.position.y += shot.height * 4 * k * (1 - k);
          shot.ball.scale.setScalar(.3 * shot.size);
        }
        const b = (shot.t - shot.duration) / 1.1;
        shot.burst.visible = b >= 0 && b < 1;
        if (b >= 0 && b < 1) {
          shot.burst.position.copy(shot.to);
          shot.ring.scale.setScalar(shot.size * (.4 + 2.2 * smooth(b)) * (1 - b * .3));
          shot.ring.position.y = .1;
          shot.bits.forEach((bit, i) => {
            const a = i / shot.bits.length * Math.PI * 2;
            const r = shot.size * 2.4 * smooth(b);
            bit.position.set(Math.cos(a) * r, shot.size * (3.2 * b - 3.4 * b * b) + .2, Math.sin(a) * r);
            bit.rotation.set(b * 6 + i, b * 4, 0);
            bit.scale.setScalar(shot.size * (1 - b));
          });
        }
        if (b >= 1) { shot.t = -1; shot.burst.visible = false; }
      }
    },
    reset() { for (const shot of shots) { shot.t = -1; shot.ball.visible = false; shot.burst.visible = false; } next = 0; },
  };
}

export function createPirateLife(THREE, scene, kit, set, sound) {
  const { mesh, matte, round, box } = kit;
  const volleys = createVolleys(THREE, kit, scene);
  const items = [];
  const add = (id, object, hit, duration, key, apply, onStart = () => {}) => {
    let progress = 0;
    const reaction = createTapReaction({ duration, apply(t) { progress = t; }, rest() { progress = 0; } });
    items.push({ id, object, hit, reaction, onTap() { reaction.trigger(); sound(key); onStart(); }, apply: time => apply(progress, time) });
  };
  const at = (x, y, z) => new THREE.Vector3(x, y, z);
  const shipPoint = (entry, x, y, z) => entry.holder.localToWorld(at(x, y, z));
  // A point on the sea a little short of `target`, seen from `from` (balls never hit).
  const shortOf = (from, target, by) => {
    const p = target.clone().sub(from);
    p.y = 0;
    const d = p.length();
    return from.clone().add(p.multiplyScalar((d - by) / d)).setY(SEA_Y + .1);
  };

  // The gunner and the cannon at the starboard rail: it fires a big foam ball at the first
  // enemy ship; the ball splashes in the sea short of its hull.
  const gun = addCannon(THREE, kit, scene, PIRATE_SPOTS.cannon.x, 0, PIRATE_SPOTS.cannon.z, Math.PI / 2, 'Gunner cannon');
  const smokeMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  const smoke = [0, 1, 2, 3].map(i => {
    const puff = mesh(round, smokeMaterial, 0, 0, 0, .3, .3, .3, scene);
    puff.name = `Cannon smoke ${i + 1}`;
    puff.visible = false;
    return puff;
  });
  const gunner = createSailor(THREE, kit, scene, { name: 'Gunner', shirt: 0x3a8ee8, hatColor: 0x3a8ee8, beard: true });
  place(gunner.root, { ...PIRATE_SPOTS.gunner, yaw: Math.PI / 2 - .35 });
  const muzzle = () => gun.cannon.localToWorld(at(0, .58, 1.2));
  add('gunner', gunner.root, createHitBox(THREE, gunner.root, { y: .8, radius: .6 }), 2.4, 'cannonPop', (t, time) => {
    gunner.arms[1].rotation.x = -1.2 * pulse(win(t, [0, .35])) + .05 * Math.sin(time * 1.3);
    gunner.arms[0].rotation.z = -1.6 * pulse(win(t, [.45, 1])) - .05;
    gunner.body.position.y = .12 * pulse(win(t, [.5, .8]));
    const kick = pulse(win(t, [.2, .45]));
    gun.barrel.position.z = -.25 * kick;
    gun.barrel.rotation.x = -.06 * kick;
    const m = muzzle(), s = win(t, [.2, .75]);
    smoke.forEach((puff, i) => {
      puff.visible = s > 0 && s < 1;
      puff.position.set(m.x + (.4 + i * .35) * s, m.y + i * .15 * s + .4 * s, m.z + (i - 1.5) * .25 * s);
      puff.scale.setScalar((.2 + .35 * s) * (1 - s * .6) * (1 + i * .15));
    });
  }, () => { volleys.launch(muzzle(), shortOf(muzzle(), set.ships.enemy1.holder.position, 5), { height: 7, duration: 1.8, size: 1.3 }); });

  // Two sailors fencing with foam swords on the foredeck: three clashes, a laugh and a high five.
  const duelSpot = place(addGroup(THREE, scene, 'Duel'), PIRATE_SPOTS.duel);
  const fencers = [[-1, 0xe84a4a, 0xff6ab0], [1, 0x3ac85a, 0x5ab8ff]].map(([side, shirt, sword], i) => {
    const sailor = createSailor(THREE, kit, duelSpot, { name: `Fencer ${i + 1}`, shirt, hatColor: shirt, sword, hat: i ? 'bandana' : 'captain' });
    sailor.root.position.x = side * .58;
    sailor.root.rotation.y = -side * (Math.PI / 2 - .55);
    return sailor;
  });
  add('duel', fencers[0].root, createHitBox(THREE, duelSpot, { y: .8, radius: 1.1 }), 2.6, 'swordClash', (t, time) => {
    const fight = win(t, [.05, .62]), clash = Math.sin(Math.PI * 6 * fight) * pulse(fight);
    const five = pulse(win(t, [.6, 1]));
    fencers.forEach((f, i) => {
      f.arms[1].rotation.x = -1.15 * pulse(win(t, [0, .66])) - .4 * clash * (i ? -1 : 1) + .04 * Math.sin(time * 1.2 + i);
      f.arms[0].rotation.x = -.3 * pulse(fight);
      f.arms[0].rotation.z = -(.1 + 1.7 * five);
      f.root.position.x = (i ? 1 : -1) * (.58 - .14 * five) + (i ? -1 : 1) * .06 * clash;
      f.body.position.y = .08 * five;
      f.head.rotation.z = .2 * pulse(win(t, [.62, .85])) * Math.sin(Math.PI * 4 * win(t, [.62, .85]));
    });
  });

  // A sailor on the starboard rail holding a rope from the main yard: he swings out over
  // the sea and back, twirling once, and lands on the rail again.
  const pivot = at(PIRATE_SPOTS.swinger.x + .55, 7.1, PIRATE_SPOTS.swinger.z);
  const swingRope = addGroup(THREE, scene, 'Swing rope', pivot.x, pivot.y, pivot.z);
  const ropeMat = matte(0xd8b47a);
  const ropeLength = pivot.y - (PIRATE_SPOTS.swinger.y + 1.32);
  mesh(new THREE.CylinderGeometry(.03, .03, ropeLength, 4), ropeMat, 0, -ropeLength / 2, 0, 1, 1, 1, swingRope);
  const swinger = createSailor(THREE, kit, scene, { name: 'Rope sailor', shirt: 0xffc83a, hatColor: 0x8a3ac8 });
  const restAngle = Math.asin(-.55 / ropeLength);
  const hang = angle => at(pivot.x + Math.sin(angle) * ropeLength, pivot.y - Math.cos(angle) * ropeLength - 1.32, pivot.z);
  add('swinger', swinger.root, createHitBox(THREE, swinger.root, { y: .8, radius: .6 }), 2.6, 'ropeSwing', (t, time) => {
    const out = Math.sin(Math.PI * smooth(win(t, [.05, .95])));
    const angle = restAngle + .85 * out + .015 * Math.sin(time * 1.1);
    swingRope.rotation.z = angle;
    swinger.root.position.copy(hang(angle));
    swinger.root.position.y = Math.max(swinger.root.position.y, PIRATE_SPOTS.swinger.y - .02);
    swinger.root.rotation.y = -Math.PI / 2 - .5 + Math.PI * 2 * smooth(win(t, [.25, .8]));
    swinger.arms[1].rotation.z = 2.9;
    swinger.arms[0].rotation.z = -(.2 + 2.2 * pulse(win(t, [.3, .75])));
    swinger.legs.forEach((leg, i) => { leg.rotation.x = (i ? 1 : -1) * .5 * pulse(win(t, [.15, .85])); });
  });

  // The lookout in the crow's nest waves a spyglass and points at the enemy.
  const lookout = createSailor(THREE, kit, scene, { name: 'Lookout', shirt: 0x5ae0d0, hatColor: 0xffc83a });
  place(lookout.root, { ...PIRATE_SPOTS.nest, y: PIRATE_SPOTS.nest.y + .05, yaw: 0 });
  const glass = addGroup(THREE, lookout.arms[1], 'Lookout spyglass', 0, -.42, .05);
  mesh(new THREE.CylinderGeometry(.04, .055, .42, 8), matte(0xc89a5a), 0, -.1, .08, 1, 1, 1, glass).rotation.x = -.4;
  add('lookout', lookout.root, createHitBox(THREE, lookout.root, { y: 1, radius: .8 }), 2.4, 'lookoutCall', (t, time) => {
    const wave = pulse(win(t, [0, .6]));
    lookout.arms[1].rotation.z = 2.3 * wave * (1 + .08 * Math.sin(Math.PI * 4 * win(t, [0, .6]))) + .05;
    lookout.arms[0].rotation.x = -1.5 * pulse(win(t, [.5, 1]));
    lookout.body.rotation.y = .5 * pulse(win(t, [.5, 1])) + .2 * Math.sin(time * .5);
  });

  // The helmsman on the poop turns the ship's wheel.
  const helm = PIRATE_SPOTS.helm;
  const wheelPost = addGroup(THREE, scene, 'Wheel post', helm.x, helm.y, helm.z - .7);
  mesh(box, matte(0x5a3420), 0, .5, 0, .2, 1, .2, wheelPost);
  const wheel = addGroup(THREE, wheelPost, 'Ship wheel', 0, 1.05, -.15);
  mesh(new THREE.TorusGeometry(.45, .05, 4, 16), matte(0x8a5230), 0, 0, 0, 1, 1, 1, wheel);
  for (let k = 0; k < 8; k++) {
    const spoke = mesh(new THREE.CylinderGeometry(.03, .03, 1.2, 4), matte(0x6a4226), 0, 0, 0, 1, 1, 1, wheel);
    spoke.rotation.z = k * Math.PI / 4;
  }
  mesh(round, matte(0xe8b83a), 0, 0, 0, .1, .1, .08, wheel);
  const helmsman = createSailor(THREE, kit, scene, { name: 'Helmsman', shirt: 0x8a3ac8, hat: 'captain', beard: true });
  place(helmsman.root, { ...helm, yaw: Math.PI });
  helmsman.arms.forEach(arm => { arm.rotation.x = -1; });
  add('helmsman', helmsman.root, createHitBox(THREE, helmsman.root, { y: .8, radius: .6 }), 2.4, 'wheelSpin', (t, time) => {
    wheel.rotation.z = Math.PI * 2 * smooth(win(t, [.05, .85])) + .15 * Math.sin(time * .4);
    helmsman.arms.forEach((arm, i) => { arm.rotation.x = -1 + .25 * Math.sin(Math.PI * 4 * win(t, [.05, .85]) + i * Math.PI); });
    helmsman.body.rotation.z = .08 * pulse(win(t, [.05, .85]));
  });

  // The enemy ships answer with a paint ball that lands in the sea near our ship; their
  // crew waves and the octopus flag flutters.
  ['enemy1', 'enemy2'].forEach((key, i) => {
    const entry = set.ships[key];
    const land = i ? at(-8.5, SEA_Y + .1, 6) : at(9, SEA_Y + .1, -6);
    add(`enemy-${i + 1}`, entry.ship, createHitBox(THREE, entry.holder, { y: 4, radius: entry.length * .45 }), 2.4, 'enemyFire', t => {
      entry.sailors.forEach((arm, k) => { arm.rotation.z = Math.PI - 2.5 * pulse(win(t, [.1 + k * .08, .9])); });
      entry.flag.scale.setScalar(1 + .25 * pulse(t));
    }, () => volleys.launch(shipPoint(entry, entry.length * .1, 1, entry.width / 2 + .5), land, { height: 8, duration: 1.9, size: 1.4 }));
  });
  // The friendly ships blow a horn and wave their flags.
  ['ally1', 'ally2'].forEach((key, i) => {
    const entry = set.ships[key];
    add(`ally-${i + 1}`, entry.ship, createHitBox(THREE, entry.holder, { y: 4, radius: entry.length * .45 }), 2.4, 'allyHorn', t => {
      entry.sailors.forEach((arm, k) => { arm.rotation.z = Math.PI - 2.6 * pulse(win(t, [k * .1, .85])); });
      entry.flag.scale.setScalar(1 + .35 * pulse(t));
      entry.ship.position.y = .4 * pulse(win(t, [0, .6]));
    });
  });

  // Two dolphins leap out of the sea one after the other.
  const pod = place(addGroup(THREE, scene, 'Dolphins'), PIRATE_SPOTS.dolphins);
  pod.position.y = SEA_Y;
  const dolphins = [-1, 1].map((side, i) => {
    const spot = addGroup(THREE, pod, `Dolphin spot ${i + 1}`, side * 1.6, 0, 0);
    const dolphin = addGroup(THREE, spot, `Dolphin ${i + 1}`);
    const grey = matte(0x6a8ab8);
    mesh(round, grey, 0, 0, 0, .8, .32, .3, dolphin);
    mesh(round, matte(0xe8f0f8), .1, -.12, 0, .55, .16, .2, dolphin);
    mesh(new THREE.ConeGeometry(.22, .5, 4), grey, .95, .02, 0, 1, 1, 1, dolphin).rotation.z = -Math.PI / 2;
    mesh(new THREE.ConeGeometry(.15, .4, 3), grey, -.05, .38, 0, 1, 1, .4, dolphin).rotation.z = .4;
    mesh(box, grey, -.9, 0, 0, .25, .1, .6, dolphin);
    for (const z of [-.24, .24]) mesh(round, matte(0x1c2030), .55, .08, z, .04, .04, .02, dolphin);
    return dolphin;
  });
  add('dolphins', pod, createHitBox(THREE, pod, { y: 1, radius: 2.6 }), 2.4, 'dolphinSplash', (t, time) => {
    dolphins.forEach((dolphin, i) => {
      const k = win(t, [i * .25, .7 + i * .25]);
      const idle = .1 * Math.sin(time * 1.3 + i * 2);
      dolphin.position.set(0, -.25 + idle + 2.6 * Math.sin(Math.PI * k), 0);
      dolphin.rotation.z = .8 * Math.sin(Math.PI * 2 * k) + .05 * Math.sin(time + i);
      dolphin.rotation.y = i ? Math.PI : 0;
    });
  });

  // Gulls circling in the sky swoop down and up again.
  const flock = addGroup(THREE, scene, 'Gulls', PIRATE_SPOTS.gulls.x, PIRATE_SPOTS.gulls.y, PIRATE_SPOTS.gulls.z);
  const gulls = [0, 1, 2].map(i => {
    const holder = addGroup(THREE, flock, `Gull spot ${i + 1}`);
    holder.rotation.y = i * Math.PI * 2 / 3;
    const gull = addGroup(THREE, holder, `Gull ${i + 1}`, 2.4, 0, 0);
    mesh(round, matte(0xffffff), 0, 0, 0, .14, .12, .38, gull);
    mesh(new THREE.ConeGeometry(.04, .14, 4), matte(0xffb01e), 0, 0, .44, 1, 1, 1, gull).rotation.x = Math.PI / 2;
    const wings = [-1, 1].map(side => {
      const wing = addGroup(THREE, gull, `Gull wing ${i + 1}${side < 0 ? 'l' : 'r'}`, side * .1, .04, 0);
      mesh(box, matte(0xe8ecf2), side * .45, 0, 0, .9, .04, .26, wing);
      return wing;
    });
    return { holder, gull, wings };
  });
  let flap = 0;
  add('gulls', flock, createHitBox(THREE, flock, { radius: 3.4 }), 2.4, 'gullCry', (t, time) => {
    const dip = pulse(win(t, [.05, .95]));
    gulls.forEach(({ holder, gull, wings }, i) => {
      holder.rotation.y = i * Math.PI * 2 / 3 + time * .45;
      gull.position.y = -2.5 * dip * Math.sin(Math.PI * win(t, [i * .1, .8 + i * .1])) + .3 * Math.sin(time * .9 + i);
      gull.rotation.z = .25;
      wings.forEach((wing, w) => { wing.rotation.z = (w ? -1 : 1) * .35 * Math.sin(flap + i); });
    });
  });

  // A treasure chest by the mainmast: the lid opens and gold chocolate coins hop out.
  const chest = place(addGroup(THREE, scene, 'Treasure chest'), PIRATE_SPOTS.chest);
  mesh(box, matte(0x8a5230), 0, .25, 0, .9, .5, .55, chest);
  for (const x of [-.35, .35]) mesh(box, matte(0xe8b83a), x, .25, 0, .08, .52, .57, chest);
  const lid = addGroup(THREE, chest, 'Chest lid', 0, .5, -.27);
  mesh(new THREE.CylinderGeometry(.28, .28, .9, 8, 1, false, 0, Math.PI), matte(0x9a6238), 0, 0, .27, 1, 1, 1, lid).rotation.set(0, 0, Math.PI / 2);
  mesh(round, matte(0xe8b83a), 0, .05, .56, .07, .07, .03, lid);
  const coins = [0, 1, 2, 3, 4].map(i => {
    const coin = mesh(new THREE.CylinderGeometry(.11, .11, .03, 10), new THREE.MeshLambertMaterial({ color: 0xffd23a, emissive: 0x5a4008, flatShading: true }), (i - 2) * .14, .45, 0, 1, 1, 1, chest);
    coin.name = `Chocolate coin ${i + 1}`;
    coin.rotation.x = Math.PI / 2;
    return coin;
  });
  add('chest', chest, createHitBox(THREE, chest, { y: .35, radius: .7 }), 2.2, 'chestOpen', t => {
    lid.rotation.x = -1.6 * pulse(win(t, [0, .95]));
    coins.forEach((coin, i) => {
      const k = win(t, [.15 + i * .06, .7 + i * .06]);
      coin.position.y = .45 + 1.1 * Math.sin(Math.PI * k);
      coin.rotation.z = Math.PI * 2 * k;
    });
  });

  // The alien's barrel (the alien itself is created by the scene).
  addBarrel(THREE, kit, scene, PIRATE_SPOTS.alien.x, 0, PIRATE_SPOTS.alien.z, 1.15, true);

  // The battle in the background: every few seconds somebody fires, always into the sea.
  const enemy = set.ships;
  const volley = [
    () => volleys.launch(shipPoint(enemy.enemy1, -2, 1, enemy.enemy1.width / 2 + .5), at(10, SEA_Y + .1, -9), { height: 7, duration: 2 }),
    () => volleys.launch(at(-3.9, .6, -5.5), shortOf(at(-3.9, .6, -5.5), enemy.enemy2.holder.position, 7), { height: 6, duration: 1.9 }),
    () => volleys.launch(shipPoint(enemy.enemy2, 3, 1, enemy.enemy2.width / 2 + .5), at(-10, SEA_Y + .1, 9), { height: 8, duration: 2.1 }),
    () => volleys.launch(at(3.9, .6, -9.5), shortOf(at(3.9, .6, -9.5), enemy.enemy1.holder.position, 6), { height: 6, duration: 1.8 }),
    () => volleys.launch(shipPoint(enemy.ally1, 0, 1, enemy.ally1.width / 2 + .5), shortOf(enemy.ally1.holder.position, enemy.enemy1.holder.position, 9), { height: 9, duration: 2.4 }),
  ];
  let time = 0, timer = 0, turn = 0;
  return {
    targets: items.map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
    swing: { rope: swingRope, pivot, length: ropeLength },
    update(dt) {
      time += dt;
      flap += dt * 7;
      timer += dt;
      if (timer > 3.2) { timer = 0; volley[turn++ % volley.length](); }
      for (const item of items) { item.reaction.update(dt); item.apply(time); }
      volleys.update(dt);
    },
    reset() { time = 0; timer = 2; turn = 0; flap = 0; volleys.reset(); for (const item of items) item.reaction.reset(); for (const item of items) item.apply(0); },
  };
}

