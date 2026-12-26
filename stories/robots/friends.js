import { createPropSet, TAU } from './props.js';

// The tappable things of the living room.
export const SPOTS = Object.freeze({ jar: [4.5, .9], lamp: [-3.6, -4.9], plant: [4.4, -4.9], clock: [3.4, -6.05], chair: [2.1, -3.7], blocks: [-3.9, 2.9], ball: [3.8, 2.9] });

export function createRoomFriends(THREE, scene, kit, { sound }) {
  const set = createPropSet(THREE, scene, sound), shapes = kit.shapes;
  set.prop('jar', 'Biscuit jar', SPOTS.jar, -.3, { y: 1.4, radius: .7 }, 'pop', object => {
    const o = shapes(object); o.pipe(0xc08a58, 0, .9, 0, .75, .75, .12, 20); o.pipe(0xa87448, 0, .45, 0, .12, .16, .8, 8); o.pipe(0xa87448, 0, .06, 0, .45, .5, .1, 16);
    o.pipe(0x9fd8ec, 0, 1.3, 0, .36, .34, .66, 16); o.ring(0xffffff, 0, 1.63, 0, .34, .035, 20).rotation.x = Math.PI / 2; o.box(0xfff2d8, 0, 1.28, .34, .34, .24, .05); o.ball(0xc8823c, 0, 1.28, .37, .08, .08, .02);
    const lid = kit.group(object, 'Jar lid', 0, 1.69, 0), l = shapes(lid); l.pipe(0xf2705a, 0, .04, 0, .38, .38, .12, 18); l.ball(0xffd24a, 0, .15, 0, .1);
    const biscuit = kit.group(object, 'Jar biscuit', 0, 1.4, 0), b = shapes(biscuit); b.pipe(0xd89a52, 0, 0, 0, .23, .23, .08, 14).rotation.x = Math.PI / 2; for (const [x, y] of [[-.08, .06], [.07, .08], [.02, -.07]]) b.ball(0x5a3420, x, y, .045, .035);
    return (k, t, phase) => { lid.position.set(.45 * k, 1.69 + .2 * k, 0); lid.rotation.z = -.7 * k; biscuit.position.y = 1.35 + .75 * k; biscuit.rotation.y = 1.2 * k * Math.sin(phase * .4); };
  });
  set.prop('lamp', 'Floor lamp', SPOTS.lamp, 0, { y: 2.6, radius: .8 }, 'click', object => {
    const o = shapes(object); o.pipe(0x39414f, 0, .08, 0, .48, .55, .16, 16); o.pipe(0x8a94a8, 0, 1.45, 0, .05, .05, 2.6, 8); o.pipe(0xffd24a, 0, 2.95, 0, .4, .72, .7, 18); o.ring(0xf2a83a, 0, 2.6, 0, .72, .04, 24).rotation.x = Math.PI / 2;
    const bulb = new THREE.MeshBasicMaterial({ color: 0x8a7a50 }); bulb.userData.recolors = true; const lit = kit.mesh(kit.round, bulb, 0, 2.58, 0, .25, .25, .25, object); lit.name = 'Lamp bulb';
    return k => { bulb.color.set(0x8a7a50).lerp(new THREE.Color(0xfff2a0), k); lit.scale.setScalar(.25 + .08 * k); };
  });
  set.prop('plant', 'Pot plant', SPOTS.plant, 0, { y: 1.3, radius: .9 }, 'rustle', object => {
    const o = shapes(object); o.pipe(0xe8784c, 0, .4, 0, .5, .36, .8, 14); o.pipe(0xd0603a, 0, .83, 0, .56, .56, .12, 14);
    const leaves = kit.group(object, 'Leaves', 0, .85, 0), l = shapes(leaves);
    for (let i = 0; i < 11; i++) { const a = i * 2.4, up = .3 + (i % 4) * .28, leaf = l.ball(i % 2 ? 0x4a9a48 : 0x62b456, Math.sin(a) * .32, up, Math.cos(a) * .32, .16, .06, .42); leaf.rotation.set(-.55, a, 0, 'YXZ'); }
    return (k, t, phase) => { leaves.rotation.z = .02 * Math.sin(t * 1.4) + .1 * k * Math.sin(phase); leaves.scale.setScalar(1 + .12 * k); };
  });
  set.prop('clock', 'Wall clock', SPOTS.clock, 0, { y: 4.7, radius: .8 }, 'chime', object => {
    const face = kit.group(object, 'Clock face', 0, 4.7, .05), o = shapes(face); o.pipe(0x3fb0a8, 0, 0, 0, .66, .66, .14, 24).rotation.x = Math.PI / 2; o.pipe(0xfffaf0, 0, 0, .08, .54, .54, .04, 24).rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; o.ball(0x39414f, Math.sin(a) * .43, Math.cos(a) * .43, .11, .028); }
    const hands = [[.26, .06], [.38, .04]].map(([long, wide]) => { const hand = kit.group(face, 'Clock hand', 0, 0, .13); shapes(hand).box(0x39414f, 0, long / 2, 0, wide, long, .02); return hand; });
    return (k, t, phase) => { hands[0].rotation.z = -t * .05 - 2 - k * Math.sin(phase * .4); hands[1].rotation.z = -t * .4 - 1.4 * k * Math.sin(phase * .5); face.scale.setScalar(1 + .15 * k); };
  });
  set.prop('chair', 'Chair', SPOTS.chair, 0, { y: 1.2, radius: .9 }, 'creak', object => {
    const seat = kit.group(object, 'Chair body'), o = shapes(seat);
    for (const x of [-.65, .65]) for (const z of [-.6, .6]) o.pipe(0xa87448, x, .5, z, .08, .07, 1, 8);
    o.box(0xc08a58, 0, 1.06, 0, 1.55, .16, 1.45); o.box(0xf2705a, 0, 1.2, 0, 1.35, .12, 1.25); for (const x of [-.65, .65]) o.pipe(0xa87448, x, 1.75, -.62, .08, .08, 1.4, 8); for (const y of [1.75, 2.2]) o.box(0xc08a58, 0, y, -.62, 1.4, .24, .1);
    return (k, t, phase) => { seat.rotation.z = .08 * k * Math.sin(phase * .9); };
  });
  set.prop('blocks', 'Toy blocks', SPOTS.blocks, .4, { y: .6, radius: .85 }, 'pop', object => {
    const made = [[-.33, .3, 0, 0xf2705a], [.33, .3, .05, 0x58b4d8], [0, .9, 0, 0xffd24a]].map(([x, y, z, tint], i) => {
      const block = kit.group(object, 'Block', x, y, z), o = shapes(block); o.box(tint, 0, 0, 0, .58, .58, .58); o.pipe(0xfffaf0, 0, 0, .3, .17, .17, .02, i + 3).rotation.x = Math.PI / 2; return { block, y };
    });
    return (k, t, phase) => made.forEach(({ block, y }, i) => { block.position.y = y + .5 * k * Math.sin(phase * .5 + i) ** 2; block.rotation.y = i * .2 + 1.2 * k * Math.sin(phase * .3 + i); });
  });
  set.prop('ball', 'Ball', SPOTS.ball, 0, { y: .55, radius: .8 }, 'boing', object => {
    const ball = kit.group(object, 'Ball body', 0, .48, 0), o = shapes(ball); o.ball(0xff8fb4, 0, 0, 0, .48); o.ring(0xfffaf0, 0, 0, 0, .46, .05, 24); o.ring(0x58b4d8, 0, 0, 0, .46, .05, 24).rotation.y = Math.PI / 2;
    return (k, t, phase) => { ball.position.y = .48 + 1.1 * k * Math.abs(Math.sin(phase * .5)); ball.rotation.x = 1.5 * k * Math.sin(phase * .25); };
  });
  return set;
}
