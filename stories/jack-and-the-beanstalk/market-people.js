import { drape } from '../../core/cloth.js';
import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// The people of the market (scene 2): sellers behind their stalls and shoppers with baskets.
// Each is a few painted meshes: body, head, two arms, and two legs when they walk.
const TOPS = [0xb85e52, 0x43867a, 0xaf8f4b, 0x6f739e, 0x447b9a, 0xad6380, 0x7d9a55, 0xc98244], SKINS = [0xe6ad82, 0x865642, 0xca945f, 0xa67453, 0xf0c39c];
const HAIRS = [0x523d2b, 0xa87246, 0x2f2623, 0xc9a04e, 0x8f8a86], CREAM = 0xf7ead0, BOOT = 0x4c3833;
const SMOOTH = v => v * v * (3 - 2 * v), clamp = v => Math.min(1, Math.max(0, v));

/** Shapes shared by everyone at one market. */
function tools(THREE) {
  return {
    ball: new THREE.SphereGeometry(1, 10, 8), small: new THREE.IcosahedronGeometry(1, 1), box: new THREE.BoxGeometry(1, 1, 1), limb: new THREE.CylinderGeometry(1, .82, 1, 8),
    coat: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }),
  };
}

function paintBody(THREE, { box, small }, look) {
  const body = createPainter(THREE), { woman, top, under, apron } = look, ring = (rows, options) => drape(THREE, rows, { segments: 18, ...options });
  body.add(ring([[.8, .165, .125], [.92, .158, .118], [1.1, .19, .132], [1.26, .215, .125], [1.33, .16, .098], [1.375, .075, .066], [1.43, .06, .056]]), top);
  if (woman) {
    body.add(ring([[.06, .33, .29], [.3, .285, .245], [.6, .225, .185], [.84, .17, .13], [.88, .165, .125]], { folds: 9, amp: .05 }), under);
    body.add(ring([[.06, .335, .295], [.12, .325, .285]], { folds: 9, amp: .05, taper: false }), 0xe2b98a);
  } else body.add(ring([[.66, .205, .165], [.8, .178, .135], [.9, .168, .128]], { folds: 7, amp: .04 }), top);
  if (apron) body.add(ring(woman ? [[.2, .316, .278], [.6, .24, .2], [.86, .185, .145], [1.1, .2, .142]] : [[.56, .22, .182], [.8, .19, .148], [1.14, .205, .144]], { from: -.85, to: .85, segments: 9 }), CREAM);
  else if (!woman) body.add(ring([[.68, .212, .172], [.9, .178, .138], [1.1, .202, .144], [1.26, .226, .136]], { from: .5, to: Math.PI * 2 - .5 }), under); // a waistcoat
  body.add(ring([[.855, .18, .138], [.905, .176, .134]]), BOOT).add(box, 0xe0b04c, { at: [0, .88, .14], scale: [.05, .045, .016] });
  body.add(ring([[1.32, .13, .1], [1.37, .098, .084], [1.41, .07, .064]], { folds: 5, amp: .05, taper: false }), look.scarf);
  if (look.basket) { // a basket on the resting arm, with something in it
    body.add(ring([[0, .11, .09], [.13, .15, .12]], { segments: 12 }).translate(.34, .8, .17), 0xb68751).add(new THREE.TorusGeometry(.12, .012, 5, 12, Math.PI), 0x8f6a3c, { at: [.34, .92, .17] });
    for (let k = 0; k < 5; k++) body.add(small, [0xd85e48, 0xe7b04a, 0x8fae55][k % 3], { at: [.34 + .07 * Math.cos(k * 1.9), .93, .17 + .055 * Math.sin(k * 1.9)], scale: [.05, .045, .05] });
  }
  return body;
}

function paintHead(THREE, { ball, small, box }, { skin, hair, woman, hat, old }) {
  const head = createPainter(THREE);
  head.add(ball, skin, { scale: [.15, .175, .15] }).add(ball, skin, { at: [0, -.075, .03], scale: [.118, .1, .112] }).add(small, skin, { at: [0, -.022, .158], scale: [.027, .03, .032] });
  for (const side of [-1, 1]) {
    head.add(small, skin, { at: [side * .15, -.01, 0], scale: [.025, .042, .03] }).add(small, 0xffffff, { at: [side * .055, .022, .132], scale: [.027, .025, .014] }).add(small, 0x34261f, { at: [side * .053, .02, .143], scale: [.014, .018, .009] })
      .add(box, old ? 0xb9b2aa : hair, { at: [side * .056, .07, .138], turn: [0, 0, side * -.12], scale: [.05, .012, .012] }).add(small, 0xe08f7c, { at: [side * .085, -.045, .112], scale: [.028, .02, .014] });
  }
  for (let k = -2; k <= 2; k++) head.add(small, 0xa44c42, { at: [k * .016, -.092 + .004 * k * k, .136 - .0016 * k * k], scale: [.011, .008, .008] });
  const locks = old ? 0xc8c2ba : hair;
  head.add(ball, locks, { at: [0, .045, -.03], scale: [.162, .158, .15] });
  if (woman) head.add(small, locks, { at: [0, .09, -.19], scale: [.075, .075, .065] });
  else if (old || hat === 'cap') for (let k = -2; k <= 2; k++) head.add(small, locks, { at: [k * .04, -.145 - .012 * (2 - Math.abs(k)), .095 - .008 * k * k], scale: [.036, .05, .034] });
  if (hat === 'straw') head.add(new THREE.CylinderGeometry(.26, .28, .022, 16), 0xe3c070, { at: [0, .115, -.01], turn: [-.08, 0, 0] }).add(new THREE.CylinderGeometry(.12, .16, .12, 14), 0xedcd82, { at: [0, .18, -.015] }).add(new THREE.CylinderGeometry(.153, .164, .04, 14), 0xb4503f, { at: [0, .145, -.012] });
  if (hat === 'cap') head.add(ball, 0x5b6a7a, { at: [0, .1, -.02], scale: [.18, .09, .17] }).add(ball, 0x4b5968, { at: [0, .085, .13], scale: [.11, .018, .07] });
  if (hat === 'scarf') head.add(ball, 0xe7ded0, { at: [0, .05, -.035], scale: [.172, .17, .158] }).add(small, 0xd8cdbb, { at: [0, -.03, -.19], turn: [.5, 0, 0], scale: [.05, .1, .03] }).add(new THREE.TorusGeometry(.155, .016, 5, 16), 0xb4503f, { at: [0, .09, .005], turn: [-1.25, 0, 0] });
  return head;
}

/** `i` 0 to 5 are sellers. `walks` strolls to and fro along `yaw`; returns a tap target with `update(dt, time)`. */
export function createMarketPerson({ THREE, scene, sound }, shared, i, { x, z, yaw, vendor, walks }) {
  const object = addGroup(THREE, scene, vendor ? `Market seller ${i + 1}` : `Market shopper ${i - 5}`, x, 0, z, yaw), t = shared.tools ??= tools(THREE);
  const woman = i % 2 === (vendor ? 1 : i % 3 ? 0 : 1), old = i % 7 === 3, size = .9 + (i % 4) * .035;
  const look = { woman, old, top: TOPS[i % 8], under: woman ? TOPS[(i * 3 + 2) % 8] : TOPS[(i + 3) % 8], skin: SKINS[i % 5], hair: HAIRS[i % 4], scarf: [0xe7c066, 0xf1e3c4, 0x9fb7a0, 0xd98a6a][i % 4], apron: vendor || i % 4 === 1, basket: !vendor && i % 3 !== 0, hat: vendor ? (woman ? 'scarf' : 'straw') : [null, 'cap', 'scarf', 'straw', null][i % 5] };
  object.scale.setScalar(size);
  const torso = addGroup(THREE, object, 'Market body');
  torso.add(new THREE.Mesh(paintBody(THREE, t, look).geometry(), t.coat));
  const legs = [-1, 1].map(side => {
    const leg = addGroup(THREE, object, 'Market walking leg', side * .09, .74, 0), limb = createPainter(THREE);
    limb.add(t.limb, 0x55504c, { at: [0, -.3, 0], scale: [.078, .62, .078] }).add(t.small, BOOT, { at: [0, -.67, .045], scale: [.075, .07, .125] }).add(t.limb, BOOT, { at: [0, -.58, 0], scale: [.07, .16, .07] });
    leg.add(new THREE.Mesh(limb.geometry(), t.coat));
    return leg;
  });
  const head = addGroup(THREE, object, 'Market head', 0, 1.56, .01);
  head.add(new THREE.Mesh(paintHead(THREE, t, look).geometry(), t.coat));
  const arms = [-1, 1].map(side => {
    const arm = addGroup(THREE, object, side < 0 ? 'Market waving arm' : 'Market resting arm', side * .225, 1.24, 0), paint = createPainter(THREE), bend = side > 0 && look.basket ? 1.15 : .35;
    const elbow = [side * .035, -.25, 0], hand = [side * .03, elbow[1] - .24 * Math.cos(bend), .24 * Math.sin(bend)];
    paint.add(t.small, look.top, { at: [0, -.01, 0], scale: [.075, .075, .075] }).add(t.limb, look.top, { at: [side * .018, -.13, 0], turn: [0, 0, side * .14], scale: [.066, .26, .066] })
      .add(t.small, look.top, { at: elbow, scale: [.056, .056, .056] }).add(t.limb, look.top, { at: elbow.map((v, k) => (v + hand[k]) / 2), turn: [-bend, 0, 0], scale: [.056, .23, .056] })
      .add(t.small, CREAM, { at: hand, scale: [.054, .03, .054] }).add(t.small, look.skin, { at: [hand[0], hand[1] - .05 * Math.cos(bend), hand[2] + .05 * Math.sin(bend)], scale: [.045, .06, .05] });
    arm.add(new THREE.Mesh(paint.geometry(), t.coat));
    return arm;
  });
  let gesture = 0;
  const reaction = createTapReaction({ duration: 2.2, apply(u) { gesture = pulse(u) ** 2; }, rest() { gesture = 0; } });
  const offset = i * 1.7, CYCLE = 13 + i % 4;
  return {
    id: `market-person-${i}`, object, hit: createHitBox(THREE, object, { radius: .61, y: .97 }),
    onTap() { reaction.trigger(); sound('wave'); },
    update(dt, time) {
      reaction.update(dt);
      let stride = 0;
      if (walks) { // a few steps, a look at the wares, and back again
        const u = (time / CYCLE) % 1, out = SMOOTH(clamp(u / .28)) - SMOOTH(clamp((u - .5) / .28)), moving = between(u, 0, .28) + between(u, .5, .78);
        object.position.x = x + Math.sin(yaw) * .8 * (out - .5);
        object.position.z = z + Math.cos(yaw) * .8 * (out - .5);
        object.rotation.y = yaw + Math.PI * (SMOOTH(clamp((u - .38) / .12)) + SMOOTH(clamp((u - .88) / .12)));
        stride = moving * Math.sin(time * 6.4);
      }
      legs.forEach((leg, side) => { leg.rotation.x = (side ? 1 : -1) * .4 * stride; });
      torso.rotation.set(.012 * Math.sin(time * 1.6 + offset), .04 * Math.sin(time * .5 + offset), .015 * Math.sin(time * .8 + offset) + .02 * stride);
      torso.position.y = .012 * Math.abs(stride);
      head.rotation.set(.06 * Math.sin(time * .9 + offset), .34 * Math.sin(time * .47 + offset) * (1 - gesture), .04 * Math.sin(time * .7 + offset));
      const call = vendor ? Math.max(0, Math.sin(time * .55 + offset)) ** 3 : 0;
      arms[0].rotation.set(-.3 * stride - .55 * call - gesture * 2.3, 0, -.06 - .1 * call - gesture * (.35 + .22 * Math.sin(time * 9)));
      arms[1].rotation.set((look.basket ? .08 : .3) * stride - (vendor ? .35 : 0), 0, .05);
    },
    reset() { reaction.reset(); },
  };
}

/** 0 at a and b, 1 in between, with soft ends. */
const between = (u, a, b) => SMOOTH(clamp((u - a) / .06)) * SMOOTH(clamp((b - u) / .06));
