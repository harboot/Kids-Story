import { addGroup } from '../../core/geometry.js';
import { createPropSet, lambert, shapesOf } from './props.js';

// The things Neil and Buzz set out on the Sea of Tranquility. Everything here stays low, so the
// camera can turn round Neil.
export const SURFACE_PLACES = Object.freeze({ footprint: Object.freeze([2.6, 2.2]), flag: Object.freeze([3.6, -4.6]), rockbox: Object.freeze([-3.6, 1.6]), mirror: Object.freeze([5.6, 4.4]), tvcam: Object.freeze([-7, 7.4]), seismometer: Object.freeze([8, 1.4]) });
export const surfaceGround = (x, z) => [['flag', 1, 3.4], ['tvcam', 1, 1.9], ['rockbox', 1, 1.2], ['mirror', 1, 1.2], ['seismometer', 1.6, 1.3]].reduce((top, [id, r, h]) => (Math.hypot(x - SURFACE_PLACES[id][0], z - SURFACE_PLACES[id][1]) < r ? Math.max(top, h) : top), 0);

const WHITE = 0xffffff, GOLD = 0xffd23a, RED = 0xd8452e, TIN = 0xd4dce4, DARK = 0x3a4048, BLUE = 0x2f4a9a;

export function createSurfaceFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh } = kit, own = shapesOf(THREE, kit), P = SURFACE_PLACES, set = createPropSet(THREE, scene, sound), state = { print: 0 };
  set.prop('footprint', 'Big footprint', P.footprint, .5, { y: .3, radius: 1 }, 'pop', object => {
    const print = addGroup(THREE, object, 'Footprint body'), o = own(print);
    o.ball(0x7a7f8a, 0, .03, 0, .56, .05, .9); for (let i = 0; i < 7; i++) o.box(0x5f6470, 0, .085, -.55 + i * .18, .8 - .05 * Math.abs(i - 3), .03, .08); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; o.ball(0xbcc0ca, Math.sin(a) * .66, .03, Math.cos(a) * 1.02, .09, .07, .09); }
    const glint = addGroup(THREE, object, 'Footprint sparkle', 0, .6, 0); mesh(new THREE.OctahedronGeometry(.16, 0), new THREE.MeshBasicMaterial({ color: 0xfff4b8 }), 0, 0, 0, 1, 1.6, 1, glint);
    return (k, t, phase) => { const go = Math.max(k, state.print); glint.visible = go > .03; glint.scale.setScalar(go * (1 + .3 * Math.sin(t * 6))); glint.position.y = .6 + .5 * go + .1 * Math.sin(t * 3); print.scale.setScalar(1 + .15 * k * Math.sin(phase * .5) ** 2); };
  });
  set.prop('flag', 'Flag', P.flag, -.3, { y: 2, radius: 1.3 }, 'rustle', object => {
    const o = own(object); o.pipe(TIN, 0, 1.55, 0, .045, .05, 3.1, 8); o.pipe(TIN, .7, 3.05, 0, .03, .03, 1.4, 6).rotation.z = Math.PI / 2; o.ball(GOLD, 0, 3.16, 0, .08);
    const cloth = addGroup(THREE, object, 'Flag cloth', .06, 3, 0), c = own(cloth); for (let i = 0; i < 7; i++) c.box(i % 2 ? WHITE : RED, .66, -.07 - i * .13, 0, 1.3, .13, .03); c.box(BLUE, .3, -.27, .022, .58, .52, .02); for (let i = 0; i < 9; i++) c.ball(WHITE, .12 + (i % 3) * .18, -.11 - Math.floor(i / 3) * .15, .04, .025);
    return (k, t, phase) => { cloth.rotation.y = .03 * Math.sin(t * .7) + .45 * k * Math.sin(phase * .35); };
  });
  set.prop('rockbox', 'Rock box', P.rockbox, .4, { y: .6, radius: 1 }, 'toys', object => {
    const { box, ball } = own(object); box(TIN, 0, .3, 0, 1.3, .5, .85); box(DARK, 0, .56, 0, 1.18, .04, .73); const lid = addGroup(THREE, object, 'Box lid', 0, .57, -.43); own(lid).box(TIN, 0, .43, -.06, 1.3, .86, .07);
    const rocks = addGroup(THREE, object, 'Moon rocks', 0, .66, 0); for (let i = 0; i < 7; i++) mesh(new THREE.IcosahedronGeometry(1, 0), lambert(THREE, i % 2 ? 0x6a6f7a : 0x8a8f9a), -.45 + i * .15, .04 * (i % 3), .2 * Math.sin(i * 2), .16, .13, .15, rocks); ball(0xd8c8ff, .1, .82, 0, .09);
    return (k, t, phase) => { rocks.position.y = .66 + .35 * k * Math.sin(phase * .6) ** 2; lid.rotation.x = -.15 * k * Math.sin(phase * .3) ** 2; };
  });
  set.prop('mirror', 'Laser mirror', P.mirror, -.6, { y: .7, radius: 1 }, 'twinkle', object => {
    own(object).box(DARK, 0, .15, 0, 1.3, .12, 1.1); const tray = addGroup(THREE, object, 'Mirror tray', 0, .45, 0), o = own(tray); o.box(GOLD, 0, 0, 0, 1.2, .14, 1); for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) o.ball(0xbfe8ff, x * .22, .09, z * .18, .08, .04, .065); tray.rotation.x = .35;
    const beam = addGroup(THREE, object, 'Laser beam', 0, .6, 0); mesh(new THREE.CylinderGeometry(.04, .04, 5, 8), new THREE.MeshBasicMaterial({ color: 0x5fe06a, transparent: true, opacity: .8 }), 0, 2.5, 0, 1, 1, 1, beam);
    return (k, t) => { beam.visible = k > .03; beam.scale.set(1, Math.max(.001, k), 1); beam.rotation.set(-.3, 0, .15 * Math.sin(t * .8)); };
  });
  set.prop('tvcam', 'Television camera', P.tvcam, 2.6, { y: 1.2, radius: 1 }, 'click', object => {
    for (const [x, z] of [[-.35, .25], [.35, .25], [0, -.4]]) own(object).pipe(TIN, x / 2, .6, z / 2, .03, .04, 1.3, 6).rotation.set(-z * .5, 0, x * .5);
    const head = addGroup(THREE, object, 'Camera head', 0, 1.35, 0), o = own(head); o.box(0xf4f6fa, 0, 0, 0, .55, .42, .7); o.pipe(DARK, 0, 0, .46, .14, .17, .24, 14).rotation.x = Math.PI / 2; o.ball(0x6ac4ff, 0, 0, .59, .09, .09, .03);
    const lamp = addGroup(THREE, head, 'Camera lamp', .15, .28, -.1); own(lamp).ball(RED, 0, 0, 0, .09);
    return (k, t, phase) => { head.rotation.y = .25 * Math.sin(t * .4) + .9 * k * Math.sin(phase * .3); lamp.scale.setScalar(.8 + .25 * Math.sin(t * 4) + k); };
  });
  set.prop('seismometer', 'Moonquake listener', P.seismometer, -.5, { y: .9, radius: 1.3 }, 'beep', object => {
    const { pipe, box, ball } = own(object); pipe(GOLD, 0, .4, 0, .45, .55, .7, 16); for (const s of [-1, 1]) { box(BLUE, s * 1.05, .75, 0, 1.1, .06, .8); for (let i = 0; i < 3; i++) box(TIN, s * (.7 + i * .35), .79, 0, .03, .02, .8); box(TIN, s * .52, .75, 0, .2, .04, .04); }
    const aerial = addGroup(THREE, object, 'Aerial', 0, .75, 0), o = own(aerial); o.pipe(TIN, 0, .35, 0, .03, .03, .7, 6); o.ball(RED, 0, .74, 0, .09);
    return (k, t, phase) => { aerial.rotation.set(.3 * k * Math.sin(phase * .8), t * .3 % (Math.PI * 2), 0); };
  });
  return { state, targets: set.targets, update: set.update, reset() { state.print = 0; set.reset(); } };
}
