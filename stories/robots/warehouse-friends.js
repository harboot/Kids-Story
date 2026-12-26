import { createPropSet, TAU } from './props.js';

// The tappable things of the warehouse.
export const CORNERS = Object.freeze({ scanner: [-6.6, 2.9], cart: [-5.2, 4.6], parcels: [7.2, .6], fan: [-7.6, -3.4], screen: [7.3, -3.4] });

export function createWarehouseFriends(THREE, scene, kit, { sound }) {
  const set = createPropSet(THREE, scene, sound), shapes = kit.shapes;
  set.prop('scanner', 'Scanner post', CORNERS.scanner, .5, { y: 1.4, radius: .8 }, 'beep', object => {
    const o = shapes(object); o.pipe(0x333b49, 0, .7, 0, .09, .12, 1.4, 10); o.pipe(0x333b49, 0, .06, 0, .42, .46, .12, 16); o.box(0x6fb0f0, 0, 1.6, 0, .8, .6, .34); o.box(0x1d222b, 0, 1.62, .18, .62, .4, .02);
    const beam = kit.group(object, 'Scan beam', 0, 1.62, .2); shapes(beam).box(0xff4a3a, 0, 0, 0, .56, .045, .012);
    return (k, t, phase) => { beam.position.y = 1.62 + .15 * Math.sin(t * 1.4 + k * Math.sin(phase * .5) * 2); beam.scale.x = 1 + .1 * k; };
  });
  set.prop('cart', 'Hand truck', CORNERS.cart, .7, { y: .9, radius: .85 }, 'clunk', object => {
    const truck = kit.group(object, 'Truck body'), o = shapes(truck); for (const x of [-.35, .35]) { o.pipe(0xe8493f, x, .9, -.2, .045, .045, 1.7, 8); o.pipe(0x1d222b, x * 1.35, .2, -.2, .2, .2, .12, 16).rotation.z = Math.PI / 2; } o.box(0xc4cedc, 0, .09, .15, .9, .07, .6); o.box(0xd9a566, 0, .4, .1, .68, .55, .5); o.box(0xc8904e, 0, .9, .08, .55, .42, .44);
    return (k, t, phase) => { truck.rotation.x = -.25 * k * Math.sin(phase * .4) ** 2; };
  });
  set.prop('parcels', 'Parcel pile', CORNERS.parcels, -.5, { y: .9, radius: .95 }, 'tumble', object => {
    const made = [[-.35, .35, 0, .7], [.4, .3, .1, .6], [-.02, .95, .02, .5]].map(([x, y, z, w], i) => { const box = kit.group(object, 'Parcel', x, y, z), o = shapes(box); o.box([0xd9a566, 0xc8904e, 0xe6bb80][i], 0, 0, 0, w, w, w); o.box(0xfff0c8, 0, w / 2 + .006, 0, .14, .012, w); return { box, y }; });
    return (k, t, phase) => made.forEach(({ box, y }, i) => { box.position.y = y + .45 * k * Math.sin(phase * .5 + i) ** 2; box.rotation.y = i * .25 + k * Math.sin(phase * .3 + i); });
  });
  set.prop('fan', 'Big fan', CORNERS.fan, .9, { y: 2.2, radius: 1 }, 'servo', object => {
    const o = shapes(object); o.pipe(0x333b49, 0, .9, 0, .08, .12, 1.8, 10); o.pipe(0x333b49, 0, .06, 0, .5, .55, .12, 16); o.ring(0xc4cedc, 0, 2.3, .1, .8, .06, 28);
    const rotor = kit.group(object, 'Fan rotor', 0, 2.3, .05), r = shapes(rotor); r.pipe(0xff8a1f, 0, 0, 0, .17, .17, .18, 14).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; r.box(0x6fb0f0, Math.sin(a) * .42, Math.cos(a) * .42, 0, .28, .55, .04).rotation.z = -a; }
    return (k, t, phase) => { rotor.rotation.z = t * .8 + 2.5 * k * Math.sin(phase * .35); };
  });
  set.prop('screen', 'Map screen', CORNERS.screen, -.9, { y: 2.2, radius: 1.1 }, 'sparkle', object => {
    const o = shapes(object); o.pipe(0x333b49, 0, .8, 0, .09, .12, 1.6, 10); o.pipe(0x333b49, 0, .06, 0, .5, .55, .12, 16); o.box(0x333b49, 0, 2.2, 0, 1.8, 1.2, .14); o.box(0x10304a, 0, 2.2, .08, 1.62, 1.02, .02); for (let i = 0; i < 12; i++) o.box(0x3fb0a8, -.6 + (i % 4) * .4, 1.92 + Math.floor(i / 4) * .28, .095, .16, .11, .01);
    const dots = [0, 1, 2].map(i => { const dot = kit.group(object, 'Map dot', 0, 0, .11); shapes(dot).ball([0xff8a1f, 0xffd23a, 0x66f0ff][i], 0, 0, 0, .06, .06, .02); return dot; });
    return (k, t) => dots.forEach((dot, i) => { dot.position.set(.6 * Math.sin(t * (.5 + i * .2) + i * 2), 2.2 + .3 * Math.sin(t * (.7 - i * .1) + i), .11); dot.scale.setScalar(1 + k); });
  });
  return set;
}
