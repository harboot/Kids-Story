import { createPropSet, TAU } from './props.js';

// The tappable things of the factory.
export const PLACES = Object.freeze({ button: [-4.6, 1.5], toolbox: [-5.6, 3], crate: [6.4, 1.9], beacon: [-7.6, -9.8], gears: [1.3, -10.85], clock: [-1.6, -10.95] });

export function createFactoryFriends(THREE, scene, kit, { sound, onButton = () => {} }) {
  const set = createPropSet(THREE, scene, sound), shapes = kit.shapes;
  set.prop('button', 'Big button', PLACES.button, 0, { y: 1.2, radius: .8 }, 'click', object => {
    const o = shapes(object); o.pipe(0x333b49, 0, .5, 0, .16, .2, 1, 12); o.box(0xffd23a, 0, 1.08, 0, .9, .22, .7);
    const cap = kit.group(object, 'Button cap', 0, 1.3, 0), c = shapes(cap); c.pipe(0xe8493f, 0, 0, 0, .28, .3, .2, 20); c.ball(0xff7a6a, 0, .1, 0, .25, .09, .25);
    let pressed = false;
    return k => { cap.position.y = 1.3 - .09 * k; if (k > .5 && !pressed) onButton(); pressed = k > .5; };
  });
  set.prop('toolbox', 'Tool box', PLACES.toolbox, .5, { y: .7, radius: .85 }, 'clunk', object => {
    const o = shapes(object); o.box(0xe8493f, 0, .36, 0, 1.3, .7, .7); o.box(0x333b49, 0, .5, .36, 1.3, .05, .03); for (const x of [-.35, .35]) o.box(0xc4cedc, x, .6, .37, .16, .12, .04);
    const lid = kit.group(object, 'Box lid', 0, .72, -.35), l = shapes(lid); l.box(0xd23a32, 0, .07, .35, 1.34, .14, .74); l.ring(0xc4cedc, 0, .14, .35, .22, .035, 14, Math.PI);
    const tool = kit.group(object, 'Spanner', 0, .5, 0), s = shapes(tool); s.box(0xc4cedc, 0, 0, 0, .1, .6, .06); s.ring(0xc4cedc, 0, .38, 0, .11, .045, 14, TAU * .75).rotation.z = Math.PI * .75;
    return (k, t, phase) => { lid.rotation.x = -1.2 * k; tool.position.y = .35 + .9 * k; tool.rotation.z = .5 * k * Math.sin(phase * .5); };
  });
  set.prop('crate', 'Bolt crate', PLACES.crate, -.3, { y: .8, radius: .85 }, 'tumble', object => {
    const o = shapes(object); o.box(0xc08a58, 0, .4, 0, 1.1, .8, 1.1); for (const y of [.14, .66]) o.box(0x9a6a40, 0, y, 0, 1.16, .1, 1.16);
    const bolts = [[-.25, 0, .1], [.22, .05, -.18], [.1, 0, .25]].map(([x, y, z], i) => { const bolt = kit.group(object, 'Crate bolt', x, .9 + y, z), b = shapes(bolt); b.pipe(0xc4cedc, 0, 0, 0, .08, .08, .4, 10); b.pipe(0x97a6ba, 0, .22, 0, .17, .17, .12, 6); return { bolt, i, y: .9 + y }; });
    return (k, t, phase) => bolts.forEach(({ bolt, i, y }) => { bolt.position.y = y + .7 * k * Math.sin(phase * .45 + i * 1.3) ** 2; bolt.rotation.z = (i - 1) * .4 + k * Math.sin(phase * .3 + i); });
  });
  set.prop('beacon', 'Warning light', PLACES.beacon, 0, { y: 2.6, radius: .8 }, 'beep', object => {
    const o = shapes(object); o.pipe(0x333b49, 0, 1.2, 0, .07, .1, 2.4, 10); o.pipe(0x333b49, 0, .06, 0, .4, .45, .12, 16); o.pipe(0xc4cedc, 0, 2.45, 0, .28, .28, .12, 16);
    const glow = new THREE.MeshBasicMaterial({ color: 0x9a6a20 }); glow.userData.recolors = true; kit.mesh(kit.round, glow, 0, 2.72, 0, .24, .3, .24, object).name = 'Beacon bulb';
    const beam = kit.group(object, 'Beacon mirror', 0, 2.72, 0); shapes(beam).box(0xfff2c0, 0, 0, .25, .08, .32, .03);
    return (k, t) => { glow.color.set(0x9a6a20).lerp(new THREE.Color(0xffc22e), k); beam.rotation.y = t * 1.5; beam.scale.setScalar(1 + .5 * k); };
  });
  set.prop('gears', 'Wall gears', PLACES.gears, 0, { y: 4.2, radius: 1.1 }, 'servo', object => {
    const wheels = [[-.55, 4, .72, 0xffc22e, 1], [.62, 4.45, .52, 0x35b5a8, -1.4]].map(([x, y, r, tint, speed]) => {
      const gear = kit.group(object, 'Gear', x, y, .06), g = shapes(gear); g.pipe(tint, 0, 0, 0, r * .82, r * .82, .12, 24).rotation.x = Math.PI / 2; g.pipe(0x333b49, 0, 0, .08, r * .22, r * .22, .08, 12).rotation.x = Math.PI / 2;
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.box(tint, Math.sin(a) * r * .9, Math.cos(a) * r * .9, 0, r * .22, r * .24, .12).rotation.z = -a; }
      return { gear, speed };
    });
    return (k, t) => wheels.forEach(({ gear, speed }) => { gear.rotation.z = speed * (t * .25 + 1.5 * k * Math.sin(t * 2.2)); });
  });
  set.prop('clock', 'Factory clock', PLACES.clock, 0, { y: 5.2, radius: .8 }, 'chime', object => {
    const face = kit.group(object, 'Clock face', 0, 5.2, .05), o = shapes(face); o.pipe(0x333b49, 0, 0, 0, .68, .68, .14, 24).rotation.x = Math.PI / 2; o.pipe(0xfffaf0, 0, 0, .08, .56, .56, .04, 24).rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; o.ball(0x333b49, Math.sin(a) * .45, Math.cos(a) * .45, .11, .028); }
    const hands = [[.28, .06], [.4, .04]].map(([long, wide]) => { const hand = kit.group(face, 'Clock hand', 0, 0, .13); shapes(hand).box(0x333b49, 0, long / 2, 0, wide, long, .02); return hand; });
    return (k, t, phase) => { hands[0].rotation.z = -t * .05 - 2 - k * Math.sin(phase * .4); hands[1].rotation.z = -t * .4 - 1.4 * k * Math.sin(phase * .5); face.scale.setScalar(1 + .15 * k); };
  });
  return set;
}
