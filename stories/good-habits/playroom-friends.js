import { addGroup } from '../../core/geometry.js';
import { PLAYROOM } from './playroom.js';
import { TAU, createPropSet, shapesOf } from './props.js';

// What can be tapped in the playroom. The toys and their homes stay inside x -4.6 to 4.6,
// so these stand further out or hang high; things on the floor stay behind z = 2.6.
export const PLAY_PLACES = Object.freeze({
  rainwindow: Object.freeze([-1.6, -5.2]), cuckoo: Object.freeze([2.6, -5.35]), mobile: Object.freeze([-4.6, -2.2]), tent: Object.freeze([-5.7, -2.6]), piano: Object.freeze([5.4, -4.1]), easel: Object.freeze([-2.9, -3.9]),
  rocket: Object.freeze([4.7, -2.4]), robot: Object.freeze([6.2, -.6]), jackbox: Object.freeze([-5.8, .2]), drum: Object.freeze([5.4, 1.7]), globe: Object.freeze([-4.9, 2]), umbrella: Object.freeze([6.5, -2.7]),
});
const BULK = [['tent', 1.4, 2.6], ['piano', 1.1, 2], ['easel', .8, 2.6], ['rocket', .7, 2.4], ['robot', .7, 2], ['jackbox', .7, 1.8], ['drum', .7, 1.1], ['globe', .6, 1.6], ['umbrella', .5, 1.9]];
export const playroomGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - PLAY_PLACES[id][0], z - PLAY_PLACES[id][1]) < r ? Math.max(top, height) : top), Math.abs(x) > PLAYROOM.half - .5 || z < PLAYROOM.back + .8 ? PLAYROOM.height : 0);
const INK = 0x33211c, WHITE = 0xfffaf0, WOOD = 0xc08a58, DARK = 0x8a5a38, RED = 0xf2705a, GOLD = 0xffd24a, BLUE = 0x58b4d8, PINK = 0xff8fb4, GREEN = 0x8ccf6a;

export function createPlayroomFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = PLAY_PLACES, set = createPropSet(THREE, scene, sound);
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(0xffffff, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };

  // A frog with a leaf umbrella on the sill outside the window.
  set.prop('rainwindow', 'Frog at the window', P.rainwindow, 0, { y: 2.7, radius: .85 }, 'ribbit', object => {
    const frog = addGroup(THREE, object, 'Window frog', -.9, 2.35, .05), { ball, pipe } = own(frog); ball(GREEN, 0, .2, 0, .3, .24, .2); ball(0xe4f8c0, 0, .16, .13, .2, .15, .09); for (const s of [-1, 1]) { ball(GREEN, s * .16, .44, .04, .11); ball(GREEN, s * .27, .06, .08, .13, .07, .12); } eyes(ball, .16, .46, .13, .045); ball(INK, 0, .27, .2, .09, .012, .012);
    const leaf = addGroup(THREE, frog, 'Leaf umbrella', .3, .25, 0), l = own(leaf); l.pipe(0x5a9a3c, 0, .28, 0, .02, .02, .7, 6); l.ball(0x6cbc5c, -.08, .66, 0, .5, .07, .36);
    return (k, t, phase) => { frog.position.y = 2.35 + .6 * k * Math.sin(phase * .6) ** 2; leaf.rotation.z = .06 * Math.sin(t * 1.5) + .5 * k * Math.sin(phase * .7); };
  });
  set.prop('cuckoo', 'Cuckoo clock', P.cuckoo, 0, { y: 3.9, radius: .85 }, 'cuckoo', object => {
    const { box, cone, ball, pipe } = own(object); box(DARK, 0, 3.8, 0, .95, 1, .4); const roof = cone(RED, 0, 4.6, 0, .82, .6, 4); roof.rotation.y = Math.PI / 4; pipe(WHITE, 0, 3.65, .22, .3, .3, .04, 20).rotation.x = Math.PI / 2; box(INK, 0, 3.73, .26, .035, .18, .01); box(INK, .07, 3.65, .26, .16, .035, .01); box(INK, 0, 4.16, .2, .36, .28, .02);
    const pendulum = addGroup(THREE, object, 'Pendulum', 0, 3.3, .1); own(pendulum).pipe(GOLD, 0, -.35, 0, .02, .02, .7, 6); own(pendulum).ball(GOLD, 0, -.72, 0, .13, .13, .05);
    const bird = addGroup(THREE, object, 'Cuckoo bird', 0, 4.14, .1), b = own(bird); b.ball(BLUE, 0, 0, 0, .13, .12, .13); b.cone(GOLD, 0, -.01, .16, .04, .11, 6).rotation.x = Math.PI / 2; eyes(b.ball, .05, .04, .11, .022);
    return (k, t, phase) => { pendulum.rotation.z = (.28 + .25 * k) * Math.sin(t * 2.6); bird.visible = k > .04; bird.position.z = .1 + .5 * k; bird.position.y = 4.14 + .06 * k * Math.sin(phase * 1.2); };
  });
  set.prop('mobile', 'Star mobile', P.mobile, 0, { y: 4.3, radius: .95 }, 'shine', object => {
    own(object).pipe(WHITE, 0, 5.6, 0, .012, .012, 1.5, 4); const wheel = addGroup(THREE, object, 'Mobile wheel', 0, 4.85, 0), w = own(wheel); w.pipe(WOOD, 0, 0, 0, .03, .03, 1.6, 6).rotation.z = Math.PI / 2; w.pipe(WOOD, 0, 0, 0, .03, .03, 1.6, 6).rotation.x = Math.PI / 2;
    const hung = [[.8, 0, GOLD, .7], [-.8, 0, PINK, .9], [0, .8, BLUE, .5], [0, -.8, GREEN, 1.05]].map(([x, z, tint, long], i) => { const hang = addGroup(THREE, wheel, 'Mobile thread', x, 0, z), h = own(hang); h.pipe(WHITE, 0, -long / 2, 0, .008, .008, long, 4); h.ball(tint, 0, -long - .12, 0, .17); for (let n = 0; n < 5; n++) { const a = n / 5 * TAU; h.cone(tint, Math.sin(a) * .2, -long - .12 + Math.cos(a) * .2, 0, .07, .18, 5).rotation.z = -a; } return { hang, i }; });
    let turn = 0; return (k, t, phase, dt) => { turn += dt * (.25 + 2.2 * k); wheel.rotation.y = turn; for (const { hang, i } of hung) hang.rotation.z = .06 * Math.sin(t + i) + .35 * k * Math.sin(phase * .5 + i); };
  });
  set.prop('tent', 'Play tent', P.tent, .5, { y: 1.2, radius: 1.2 }, 'rustle', object => {
    const tent = addGroup(THREE, object, 'Tent cloth'), { cone, ball, pipe, box } = own(tent); cone(0x7ac4e8, 0, 1.2, 0, 1.3, 2.4, 6); cone(INK, 0, .62, .72, .55, 1.25, 3).scale.z = .5; pipe(WOOD, 0, 2.55, 0, .03, .03, .5, 6); box(RED, .2, 2.68, 0, .36, .22, .03); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ball(GOLD, Math.sin(a) * .9, .75, Math.cos(a) * .9, .09); }
    const peek = addGroup(THREE, object, 'Tent mouse', 0, .25, 1.05), p = own(peek); p.ball(0xc8c0d0, 0, 0, 0, .17, .15, .15); for (const s of [-1, 1]) p.ball(PINK, s * .13, .16, 0, .09, .09, .03); p.ball(PINK, 0, -.01, .16, .03); eyes(p.ball, .06, .05, .13, .025);
    return (k, t, phase) => { tent.rotation.z = .07 * k * Math.sin(phase * .7); peek.visible = k > .05; peek.position.y = .1 + .25 * k + .05 * k * Math.sin(phase); peek.scale.setScalar(Math.max(.05, k)); };
  });
  set.prop('piano', 'Toy piano', P.piano, -.45, { y: 1, radius: 1.05 }, 'piano', object => {
    const { box } = own(object); box(PINK, 0, .95, -.15, 1.6, 1.2, .45); box(PINK, 0, .78, .2, 1.6, .14, .45); for (const s of [-1, 1]) box(DARK, s * .7, .35, .25, .12, .72, .12); box(GOLD, 0, 1.58, -.15, 1.7, .1, .55);
    const keys = Array.from({ length: 9 }, (_, i) => { const key = addGroup(THREE, object, 'Piano key', -.68 + i * .17, .87, .24); own(key).box(WHITE, 0, 0, 0, .15, .07, .36); return key; }); for (let i = 0; i < 8; i++) if (i % 7 !== 2 && i % 7 !== 6) box(INK, -.6 + i * .17, .93, .14, .08, .06, .18);
    const note = addGroup(THREE, object, 'Music note', 0, 1.9, 0), n = own(note); n.ball(BLUE, -.06, 0, 0, .11, .08, .06); n.box(BLUE, .03, .2, 0, .035, .42, .035); n.box(BLUE, .12, .39, 0, .18, .07, .035);
    return (k, t, phase) => { keys.forEach((key, i) => { key.position.y = .87 - .05 * k * Math.max(0, Math.sin(phase * .9 - i * .9)); }); note.visible = k > .04; note.scale.setScalar(Math.max(.04, k)); note.position.set(.4 * Math.sin(phase * .3), 1.75 + .6 * k + .1 * Math.sin(phase * .7), 0); };
  });
  set.prop('easel', 'Drawing easel', P.easel, .15, { y: 1.6, radius: 1 }, 'page', object => {
    const { box, ball } = own(object); for (const s of [-1, 1]) box(WOOD, s * .6, 1.05, 0, .09, 2.2, .09).rotation.z = s * .1; box(WOOD, 0, 1, .08, 1.4, .1, .2); box(WHITE, 0, 1.72, .06, 1.3, 1.25, .06);
    box(RED, -.25, 1.45, .11, .42, .36, .02); own(object).cone(DARK, -.25, 1.76, .11, .34, .26, 4).scale.z = .1; box(GREEN, 0, 1.18, .11, 1.2, .12, .02);
    const sun = addGroup(THREE, object, 'Drawn sun', .34, 2.02, .11), s = own(sun); s.ball(GOLD, 0, 0, 0, .17, .17, .02); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; s.box(GOLD, Math.sin(a) * .26, Math.cos(a) * .26, 0, .04, .1, .02).rotation.z = -a; } ball(BLUE, .35, 1.5, .1, .12, .2, .02); ball(PINK, .35, 1.75, .1, .12, .12, .02);
    let turn = 0; return (k, t, phase, dt) => { turn += dt * 3 * k; sun.rotation.z = turn; sun.scale.setScalar(1 + .3 * k * Math.sin(phase * .6) ** 2); };
  });
  set.prop('rocket', 'Toy rocket', P.rocket, -.3, { y: 1.3, radius: .85 }, 'whoosh', object => {
    own(object).pipe(DARK, 0, .08, 0, .55, .6, .16, 16); const rocket = addGroup(THREE, object, 'Rocket body', 0, .2, 0), { pipe, cone, ball, box } = own(rocket); pipe(WHITE, 0, .95, 0, .36, .42, 1.3, 16); cone(RED, 0, 1.92, 0, .36, .65, 16); ball(BLUE, 0, 1.15, .36, .17, .17, .08); eyes(ball, .08, .75, .39, .03); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; box(RED, Math.sin(a) * .48, .42, Math.cos(a) * .48, .1, .55, .32).rotation.y = a; }
    const flame = addGroup(THREE, rocket, 'Rocket flame', 0, .28, 0); own(flame).cone(GOLD, 0, -.22, 0, .24, .5, 8).rotation.x = Math.PI; own(flame).cone(RED, 0, -.1, 0, .3, .28, 8).rotation.x = Math.PI;
    return (k, t, phase) => { rocket.position.y = .2 + 1.6 * k + .03 * Math.sin(t * 2) * k; rocket.rotation.y = .5 * k * Math.sin(phase * .4); flame.visible = k > .05; flame.scale.setScalar(Math.max(.05, k * (1 + .15 * Math.sin(phase * 2)))); };
  });
  set.prop('robot', 'Robot', P.robot, -.8, { y: 1.1, radius: .85 }, 'beep', object => {
    const robot = addGroup(THREE, object, 'Robot body'), { box, pipe, ball } = own(robot); for (const s of [-1, 1]) box(0x8a96a8, s * .2, .25, 0, .22, .5, .26); box(BLUE, 0, .9, 0, .8, .8, .5); for (const [x, tint] of [[-.18, RED], [0, GOLD], [.18, GREEN]]) ball(tint, x, .82, .27, .07, .07, .04);
    const head = addGroup(THREE, robot, 'Robot head', 0, 1.58, 0), h = own(head); h.box(0xc8d4e0, 0, 0, 0, .62, .48, .45); eyes(h.ball, .14, .05, .24, .075); h.box(INK, 0, -.13, .235, .26, .04, .01); h.pipe(INK, 0, .34, 0, .02, .02, .2, 6); h.ball(RED, 0, .47, 0, .08);
    const arms = [-1, 1].map(s => { const arm = addGroup(THREE, robot, 'Robot arm', s * .5, 1.18, 0); own(arm).box(0xc8d4e0, 0, -.3, 0, .16, .62, .2); own(arm).ball(RED, 0, -.66, 0, .12); return { arm, s }; });
    return (k, t, phase) => { head.rotation.y = .35 * Math.sin(t * .6) + .5 * k * Math.sin(phase * .5); for (const { arm, s } of arms) arm.rotation.z = s * (.1 + k * (1.3 + .5 * Math.sin(phase * .8 + s))); robot.position.y = .18 * k * Math.sin(phase * .6) ** 2; };
  });
  set.prop('jackbox', 'Jack in the box', P.jackbox, .7, { y: .9, radius: .8 }, 'boing', object => {
    const { box, ball } = own(object); box(0xa98af0, 0, .36, 0, .75, .72, .75); ball(GOLD, 0, .36, .39, .16, .16, .03); const lid = addGroup(THREE, object, 'Box lid', 0, .73, -.37); own(lid).box(GOLD, 0, .04, .37, .8, .08, .8);
    const jack = addGroup(THREE, object, 'Jack', 0, .5, 0), j = own(jack); for (let i = 0; i < 4; i++) j.pipe(i % 2 ? RED : WHITE, 0, i * .15, 0, .16, .16, .1, 12); j.ball(0xf4d0a0, 0, .8, 0, .25); j.cone(BLUE, 0, 1.14, 0, .2, .34, 10); j.ball(WHITE, 0, 1.33, 0, .07); j.ball(RED, 0, .77, .25, .06); eyes(j.ball, .09, .86, .22, .032);
    return (k, t, phase) => { lid.rotation.x = -1.6 * Math.min(1, k * 1.7); jack.visible = k > .08; jack.position.y = .1 + .75 * k + .08 * k * Math.sin(phase * 1.2); jack.rotation.z = .25 * k * Math.sin(phase * .8); };
  });
  set.prop('drum', 'Drum', P.drum, -.3, { y: .6, radius: .75 }, 'drum', object => {
    const drum = addGroup(THREE, object, 'Drum body'), { pipe, box } = own(drum); pipe(RED, 0, .42, 0, .55, .55, .7, 20); for (const y of [.1, .76]) pipe(GOLD, 0, y, 0, .58, .58, .1, 20); pipe(WHITE, 0, .82, 0, .52, .52, .04, 20); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; box(WHITE, Math.sin(a) * .57, .43, Math.cos(a) * .57, .03, .62, .03).rotation.z = (i % 2 - .5) * .6; }
    const sticks = [-1, 1].map(s => { const stick = addGroup(THREE, object, 'Drum stick', s * .42, 1, .2), o = own(stick); o.pipe(WOOD, -s * .2, 0, 0, .025, .025, .55, 6).rotation.z = Math.PI / 2; o.ball(WHITE, -s * .46, 0, 0, .07); return { stick, s }; });
    return (k, t, phase) => { for (const { stick, s } of sticks) stick.rotation.z = -s * (.25 + .5 * k * Math.sin(phase * 1.1 + (s > 0 ? Math.PI : 0))); drum.scale.y = 1 - .08 * k * Math.abs(Math.sin(phase * 1.1)); };
  });
  set.prop('globe', 'Globe', P.globe, 0, { y: .95, radius: .7 }, 'spin', object => {
    const { pipe, box } = own(object); box(WOOD, 0, .24, 0, .8, .48, .8); pipe(GOLD, 0, .56, 0, .06, .2, .18, 10); const globe = addGroup(THREE, object, 'Globe ball', 0, 1.05, 0), g = own(globe); g.ball(BLUE, 0, 0, 0, .45); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 1 - 2 * (i + .5) / 9, r = Math.sqrt(1 - y * y); g.ball(GREEN, Math.sin(a) * r * .4, y * .4, Math.cos(a) * r * .4, .16, .12, .16); }
    let turn = 0; return (k, t, phase, dt) => { turn += dt * (.3 + 5 * k); globe.rotation.y = turn; };
  });
  set.prop('umbrella', 'Umbrella', P.umbrella, -.6, { y: 1.4, radius: .75 }, 'drip', object => {
    own(object).pipe(BLUE, 0, .3, 0, .28, .22, .6, 14); const umbrella = addGroup(THREE, object, 'Open umbrella', 0, .4, 0), { pipe, ball } = own(umbrella); pipe(WOOD, 0, .65, 0, .03, .03, 1.3, 6); const top = addGroup(THREE, umbrella, 'Umbrella top', 0, 1.35, 0); for (let i = 0; i < 8; i++) kit.mesh(new THREE.ConeGeometry(.78, .42, 2, 1, true, i * TAU / 8, TAU / 8), new THREE.MeshLambertMaterial({ color: i % 2 ? GOLD : RED, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, top); ball(RED, 0, 1.6, 0, .06);
    let turn = 0; return (k, t, phase, dt) => { turn += dt * 3 * k; top.rotation.y = turn; top.scale.set(.45 + .55 * k, 1.5 - .5 * k, .45 + .55 * k); umbrella.position.y = .4 + .4 * k * Math.sin(phase * .4) ** 2; };
  });
  return { targets: set.targets, update: set.update, reset: set.reset };
}
