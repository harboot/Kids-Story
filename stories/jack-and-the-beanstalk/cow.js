import { cloth, drape } from '../../core/cloth.js';
import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel } from '../../core/story-travel.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// The family's cow: a deep barrel body with a patched coat, a long soft face, ears that
// flick, and legs with a knee and a hoof. Scenes 1, 2 and 10.
const CREAM = 0xfaecd6, BROWN = 0xa9653f, DARK = 0x46302c, PINK = 0xe9aaa0, GOLD = 0xe8ae40;
//   centre of a brown patch and its size, in the body's own space
const PATCHES = [[.34, .98, -.42, .36], [-.38, .8, -.16, .27], [-.2, 1.24, -.5, .24], [.4, .74, .26, .2], [-.3, 1.05, .34, .24], [.1, 1.3, .1, .2]];
const coat = (x, y, z) => (PATCHES.some(([a, b, c, r]) => Math.hypot(x - a, y - b, (z - c) * .85) < r * (1 + .16 * Math.sin(x * 21 + z * 17))) ? BROWN : CREAM);

/** A rounded body along z through `rings` of [z, half width, half height, middle height]. */
const along = (THREE, rings, segments = 26) => drape(THREE, rings.map(([z, rx, ry, y = 0]) => [z, rx, ry, -y]), { segments }).rotateX(Math.PI / 2);

export function createCow({ THREE, scene, kit, sound }, home) {
  const { mesh, matte, round, box } = kit, ball = new THREE.SphereGeometry(1, 14, 10);
  const object = addGroup(THREE, scene, 'Cow', home.x, 0, home.z, home.yaw);
  const body = addGroup(THREE, object, 'Cow body');
  const hide = createPainter(THREE);
  hide.add(along(THREE, [[-.76, .01, .01, .98], [-.74, .15, .17, .97], [-.66, .3, .32, .93], [-.5, .385, .4, .9], [-.26, .41, .43, .87], [0, .425, .44, .85],
    [.22, .395, .42, .86], [.4, .33, .37, .9], [.53, .24, .29, .95], [.62, .13, .17, .98], [.65, .01, .01, .98]]), coat);
  // Hip and shoulder bones, and the thick neck up to the head.
  for (const side of [-1, 1]) {
    hide.add(ball, coat, { at: [side * .24, .98, -.5], scale: [.2, .25, .24] });
    hide.add(ball, coat, { at: [side * .22, .9, .32], scale: [.18, .3, .2] });
  }
  hide.add(ball, coat, { at: [0, 1.08, .46], turn: [0, -.62, 0], scale: [.2, .25, .34] });
  hide.mesh('Cow hide', body);
  const udder = createPainter(THREE).add(ball, PINK, { at: [0, .48, -.34], scale: [.17, .11, .19] });
  for (const x of [-.07, .07]) for (const z of [-.41, -.27]) udder.add(round, 0xd98f88, { at: [x, .38, z], scale: [.026, .05, .026] });
  udder.mesh('Cow udder', body);

  const head = addGroup(THREE, body, 'Cow head', 0, 1.08, .43), face = createPainter(THREE);
  face.add(along(THREE, [[-.12, .01, .01, .2], [-.1, .1, .11, .2], [-.03, .19, .2, .2], [.08, .215, .225, .18], [.19, .19, .2, .13], [.31, .145, .155, .06],
    [.4, .15, .14, .015], [.48, .175, .14, -.005], [.55, .16, .12, -.01], [.59, .08, .07, -.01], [.6, .01, .01, -.01]], 22),
  (x, y, z) => (z > .42 ? PINK : Math.abs(x) < .062 + .05 * Math.max(0, z) ? CREAM : BROWN));
  for (const side of [-1, 1]) {
    face.add(ball, 0x8a4f4c, { at: [side * .075, .03, .578], turn: [side * .5, 0, 0], scale: [.03, .022, .014] });
    face.add(new THREE.TorusGeometry(.15, .035, 7, 9, 1.35), 0xf3e6c8, { at: [side * .15, .36, .03], turn: [0, 0, side > 0 ? -.35 : Math.PI - 1], scale: [.75, .75, .9] });
  }
  for (const [x, y, z, s] of [[0, .42, .1, .07], [-.05, .41, .13, .055], [.05, .4, .14, .055], [0, .38, .19, .05]]) face.add(round, CREAM, { at: [x, y, z], scale: [s, s * .7, s] });
  face.add(new THREE.TorusGeometry(.1, .007, 4, 12, 2), 0x8a4f4c, { at: [0, .025, .545], turn: [0, .2, Math.PI + .57], scale: [1, .6, 1] });
  face.mesh('Cow face', head);
  const dark = matte(DARK), white = matte(0xfffaf0), lid = cloth(THREE, kit, BROWN);
  const lids = [-1, 1].map(side => {
    mesh(ball, dark, side * .178, .215, .2, .034, .047, .045, head);
    mesh(round, white, side * .204, .235, .224, .011, .013, .012, head);
    const eyelid = addGroup(THREE, head, 'Cow eyelid', side * .182, .258, .2);
    mesh(ball, lid, 0, -.04, 0, .04, .05, .052, eyelid);
    for (const z of [-.03, 0, .03]) mesh(box, dark, side * .035, -.03, z, .03, .008, .008, eyelid).rotation.z = side * .4;
    return eyelid;
  });
  const ears = [-1, 1].map(side => {
    const ear = addGroup(THREE, head, 'Cow ear', side * .18, .29, .02);
    mesh(ball, matte(BROWN), side * .12, -.015, 0, .135, .062, .05, ear).rotation.z = side * -.2;
    mesh(ball, matte(PINK), side * .13, -.02, .022, .1, .04, .036, ear).rotation.z = side * -.2;
    return ear;
  });
  // A red collar with a round bell that swings.
  const collar = mesh(new THREE.TorusGeometry(.255, .035, 8, 22), matte(0xc23f37), 0, .98, .43, .86, 1.05, 1, body);
  collar.rotation.x = -.62;
  const bell = addGroup(THREE, body, 'Cow bell', 0, .76, .585), gold = matte(GOLD);
  mesh(drape(THREE, [[-.13, .066, .066], [-.11, .058, .058], [-.04, .046, .046], [-.01, .012, .012]], { segments: 12 }), cloth(THREE, kit, GOLD), 0, 0, 0, 1, 1, 1, bell);
  mesh(round, dark, 0, -.135, 0, .02, .02, .02, bell);
  mesh(box, gold, 0, .0, 0, .03, .04, .02, bell);
  const lead = addGroup(THREE, body, 'Collar loop', -.1, .82, .6);

  const tail = addGroup(THREE, body, 'Cow tail', 0, 1.06, -.72);
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0, -.05, -.07], [0, -.26, -.1], [0, -.46, -.08]].map(p => new THREE.Vector3(...p))), 10, .024, 6), matte(BROWN), 0, 0, 0, 1, 1, 1, tail);
  mesh(ball, dark, 0, -.53, -.08, .05, .11, .05, tail);

  const thigh = end => drape(THREE, [[-.33, .066, .075], [-.2, .085, .1], [-.02, .12, end < 0 ? .175 : .14], [.12, .1, .15], [.2, .02, .03]], { segments: 14 });
  const shank = drape(THREE, [[-.26, .058, .064], [-.2, .05, .054], [-.05, .055, .06], [.03, .067, .074], [.07, .02, .02]], { segments: 12 });
  const hoof = drape(THREE, [[-.345, .01, .01], [-.344, .082, .098, .014], [-.25, .064, .07]], { segments: 12 });
  const legs = [-1, 1].flatMap(side => [-1, 1].map(end => {
    const leg = addGroup(THREE, body, 'Cow leg', side * .23, .66, end * .4);
    createPainter(THREE).add(thigh(end), side * end > 0 ? BROWN : CREAM).mesh('Cow thigh', leg);
    const shin = addGroup(THREE, leg, 'Cow shin', 0, -.315, 0);
    createPainter(THREE).add(shank, CREAM).add(hoof, DARK).mesh('Cow hoof', shin);
    return { leg, shin, end };
  }));

  const hit = createHitBox(THREE, object, { radius: .79, y: .81 });
  const travel = createTravel(home, ['walk', 'pat', 'graze', 'look', 'sad', 'glad']);
  const mover = createTravelMover(object, home), gait = createWalkCycle({ rate: 7 });
  const at = new THREE.Vector3(NaN, 0, 0);
  let time = 0, moo = 0, flick = 0;
  const reaction = createTapReaction({
    duration: 2.2, variations: 2,
    apply(t, variation) { moo = variation === 0 ? pulse(t) ** 2 : 0; flick = variation === 1 ? pulse(t) ** 2 : 0; },
    rest() { moo = flick = 0; },
  });
  /** One wink of `length` seconds every `every` seconds, 0..1. */
  const wink = (every, offset, length = .2) => pulse(((time + offset) % every) / length);
  return {
    id: 'cow', object, hit, lead, travel, get busy() { return reaction.active; },
    onTap() { sound(reaction.trigger() === 0 ? 'moo' : 'leaves'); },
    update(dt) {
      time += dt;
      reaction.update(dt);
      const walking = mover.update(travel) * travel.walk;
      const moved = Math.hypot(object.position.x - at.x, object.position.z - at.z) / Math.max(dt, 1e-4);
      at.copy(object.position);
      // The steps keep pace with the ground, so no hoof slides.
      const phase = gait.update(dt, walking, moved < 4 ? Math.min(11, Math.max(3.5, moved * 5.8)) - 7 : 0), glad = travel.glad;
      legs.forEach(({ leg, shin, end }, i) => {
        const swing = Math.sin(phase + (i === 0 || i === 3 ? 0 : Math.PI) + (end < 0 ? -.35 : 0));
        leg.rotation.x = swing * .36 * walking;
        shin.rotation.x = .75 * walking * Math.max(0, Math.cos(phase + (i === 0 || i === 3 ? 0 : Math.PI) + (end < 0 ? -.35 : 0) + Math.PI)) ** 2;
      });
      body.position.y = .018 * walking * Math.abs(Math.sin(phase)) + .004 * Math.sin(time * 1.6);
      body.rotation.z = .018 * walking * Math.sin(phase);
      head.rotation.x = .035 * Math.sin(time * 1.3) + .05 * walking * Math.sin(phase * 2) - .3 * moo - .2 * travel.pat + .3 * travel.sad
        + travel.graze * (1.15 + .06 * Math.sin(time * 5)) - .14 * glad * Math.sin(time * 4);
      head.rotation.y = .5 * travel.look + .1 * Math.sin(time * .43) * (1 - travel.pat);
      head.rotation.z = .1 * travel.pat;
      head.position.y = 1.08 - .24 * travel.graze;
      tail.rotation.y = Math.sin(time * 2.3) * .16 + .65 * flick * Math.sin(time * 6);
      tail.rotation.z = .12 * Math.sin(time * 1.7) + .3 * glad * Math.sin(time * 5);
      ears.forEach((ear, i) => {
        const side = i ? 1 : -1;
        ear.rotation.z = side * (-.34 * travel.sad - .22 * travel.pat + .3 * moo);
        ear.rotation.y = side * (.4 * wink(4.7, i * 1.9, .34) + .5 * flick * Math.sin(time * 6.5) ** 2);
      });
      const shut = Math.max(wink(4.1, 0), .85 * travel.pat, .45 * travel.sad);
      for (const eyelid of lids) eyelid.scale.y = .25 + .8 * shut;
      bell.rotation.set(.22 * walking * Math.sin(phase * 2) + .3 * moo * Math.sin(time * 9), 0, .1 * walking * Math.sin(phase));
    },
    reset() {
      time = 0;
      at.x = NaN;
      reaction.reset();
      resetTravel(travel);
      mover.reset();
      gait.reset();
      body.position.y = body.rotation.z = tail.rotation.y = tail.rotation.z = 0;
      head.rotation.set(0, 0, 0);
      head.position.y = 1.08;
      for (const { leg, shin } of legs) leg.rotation.x = shin.rotation.x = 0;
    },
  };
}
