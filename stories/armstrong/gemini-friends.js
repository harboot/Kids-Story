import { addGroup } from '../../core/geometry.js';
import { createMoonFace } from './moon.js';
import { TAU, createPropSet, lambert, shapesOf } from './props.js';

// What can be tapped in orbit. The floating things of the cabin belong to the capsule (`craft`), so
// they spin with it; the rest float round it.
export const ORBIT_PLACES = Object.freeze({ moon: Object.freeze([-22, -74]) });
const INK = 0x2a1f22, WHITE = 0xffffff, GOLD = 0xffd23a, RED = 0xd8452e, TIN = 0xd4dce4, DARK = 0x3a4048;

export function createOrbitFriends(THREE, scene, craft, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), outside = createPropSet(THREE, scene, sound), inside = createPropSet(THREE, craft, sound), state = { moon: 0, loose: 0 };
  /** A thing that drifts about its home [x, y, z] with its own turn; `state.loose` 0..1 sets the cabin things free. */
  const drifting = (set, id, name, [x, y, z], radius, cue, build, spin = .4, wander = .1) => set.prop(id, name, [x, z], 0, { y: 0, radius }, cue, object => {
    const body = addGroup(THREE, object, `${name} body`), extra = build(body), phaseAt = x * 2.3 + z;
    return (k, t, phase, dt) => {
      const loose = set === inside ? state.loose : 0;
      object.position.set(x + .6 * loose * Math.sin(t * .9 + phaseAt), y + wander * Math.sin(t * .8 + phaseAt) + .7 * loose * (1 + .4 * Math.sin(t * 1.3 + phaseAt)), z + .3 * loose * Math.cos(t + phaseAt));
      body.rotation.set((spin * (.3 * loose)) * Math.sin(t + phaseAt), spin * (.5 * Math.sin(t * .4 + phaseAt)) + k * Math.sin(phase * .3) * 1.6, spin * .6 * loose * Math.sin(t * .7 + phaseAt) + k * Math.sin(phase * .45) * .7);
      body.scale.setScalar(1 + .2 * k * Math.sin(phase * .5) ** 2);
      extra?.(k, t, phase, dt);
    };
  });
  drifting(inside, 'snack', 'Snack tube', [-1.3, 2.35, .35], .5, 'pop', body => { const o = own(body); o.pipe(0xf4f4f8, 0, 0, 0, .1, .12, .46, 10).rotation.z = 1.2; o.pipe(0x6ac4ff, 0, 0, 0, .125, .125, .12, 10).rotation.z = 1.2; o.ball(0xf08a24, .3, .11, 0, .05); for (let i = 0; i < 3; i++) o.box(0xe0b070, -.4 - i * .03, -.2 + i * .17, i * .1, .14, .14, .14); }, 1);
  drifting(inside, 'pencil', 'Pencil', [.9, 2.75, .2], .5, 'toys', body => { const o = own(body); o.pipe(GOLD, 0, 0, 0, .05, .05, .7, 8).rotation.z = 1; o.cone(0xf0d8a8, -.32, .2, 0, .05, .14, 8).rotation.z = 1; o.pipe(RED, .3, -.2, 0, .052, .052, .08, 8).rotation.z = 1; }, 1.2);
  drifting(inside, 'photocam', 'Space camera', [2.05, 2.05, .5], .55, 'buttons', body => { const o = own(body); o.box(DARK, 0, 0, 0, .5, .34, .28); o.pipe(TIN, 0, 0, .22, .13, .15, .18, 14).rotation.x = Math.PI / 2; o.pipe(0x6ac4ff, 0, 0, .32, .09, .09, .02, 14).rotation.x = Math.PI / 2; const flash = addGroup(THREE, body, 'Camera flash', -.14, .23, 0); own(flash).ball(0xfff4b8, 0, 0, 0, .07); return k => flash.scale.setScalar(1 + 3 * k); }, .7);
  drifting(inside, 'checklist', 'Flight checklist', [-.75, 2.85, -.4], .55, 'rustle', body => { const o = own(body); o.box(0xfff4dc, 0, 0, 0, .46, .58, .05); for (let i = 0; i < 5; i++) o.box(0x8a96a2, .03, .18 - i * .09, .035, .3, .02, .01); o.box(RED, -.17, .18, .04, .05, .05, .01); }, 1);
  drifting(outside, 'satellite', 'Satellite', [-7.6, 4.6, -5], 1.1, 'beep', body => { const o = own(body); o.box(0xd8a030, 0, 0, 0, .7, .7, .7); for (const s of [-1, 1]) { o.box(TIN, s * .55, 0, 0, .5, .06, .06); o.box(0x2f6ac4, s * 1.45, 0, 0, 1.4, .06, .8); for (let i = 0; i < 4; i++) o.box(TIN, s * (.9 + i * .38), .04, 0, .03, .02, .8); } o.pipe(TIN, 0, .6, 0, .02, .02, .5, 6); o.cone(WHITE, 0, .95, 0, .28, .22, 12).rotation.x = Math.PI; }, 1, .3);
  drifting(outside, 'weather', 'Weather satellite', [8.2, 4.9, -8], 1.1, 'beep', body => { const o = own(body); o.pipe(TIN, 0, 0, 0, .62, .62, .5, 18); o.pipe(0x2a2e38, 0, .27, 0, .63, .63, .06, 18); o.pipe(0x2a2e38, 0, -.27, 0, .63, .63, .06, 18); for (let i = 0; i < 8; i++) o.box(0x2f6ac4, Math.sin(i * TAU / 8) * .63, 0, Math.cos(i * TAU / 8) * .63, .26, .34, .03).rotation.y = i * TAU / 8; o.pipe(TIN, 0, .6, 0, .02, .02, .6, 6); o.ball(RED, 0, .92, 0, .08); }, 1.6, .25);
  drifting(outside, 'glove', 'Lost glove', [-4.6, 3.6, -2.5], .8, 'wobble', body => { const o = own(body); o.ball(0xf2f4f8, 0, 0, 0, .28, .34, .16); for (let i = 0; i < 4; i++) o.ball(0xf2f4f8, -.21 + i * .14, .42, 0, .07, .2, .08); o.ball(0xf2f4f8, .34, .08, 0, .08, .18, .08).rotation.z = -.8; o.pipe(0x8a96a2, 0, -.38, 0, .24, .24, .18, 14); }, 1.6, .35);
  outside.prop('sun', 'Sun', [24, -52], 0, { y: 0, radius: 6 }, 'stars', object => {
    object.position.y = 22; const core = addGroup(THREE, object, 'Sun body'); mesh(new THREE.IcosahedronGeometry(3.4, 2), new THREE.MeshBasicMaterial({ color: 0xffe070 }), 0, 0, 0, 1, 1, 1, core); const rays = addGroup(THREE, object, 'Sun rays'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, ray = mesh(new THREE.ConeGeometry(.55, 2.4, 5), new THREE.MeshBasicMaterial({ color: 0xffd040 }), Math.cos(a) * 5, Math.sin(a) * 5, 0, 1, 1, 1, rays); ray.rotation.z = a - Math.PI / 2; }
    return (k, t, phase) => { rays.rotation.z = (t * .12) % TAU; core.scale.setScalar(1 + .04 * Math.sin(t * 2) + .18 * k * Math.sin(phase * .6) ** 2); };
  });
  outside.prop('comet', 'Comet', [14, -30], 0, { y: 0, radius: 2.6 }, 'comet', object => {
    object.position.y = 11; const flight = addGroup(THREE, object, 'Comet body'); mesh(new THREE.IcosahedronGeometry(.55, 1), new THREE.MeshBasicMaterial({ color: 0xe0f8ff }), 0, 0, 0, 1, 1, 1, flight); for (let i = 1; i < 12; i++) mesh(new THREE.OctahedronGeometry(.5 - i * .035, 0), new THREE.MeshBasicMaterial({ color: i < 5 ? 0xbfe8ff : 0x6ab0ff }), i * .6, i * .24, 0, 1, 1, 1, flight);
    return (k, t, phase) => { const u = (t * .08) % 1; flight.position.set(8 - 16 * u + 4 * k * Math.sin(phase * .25), 3 - 4 * u, 0); flight.scale.setScalar(.2 + Math.sin(u * Math.PI)); };
  });
  outside.prop('moon', 'Moon', ORBIT_PLACES.moon, 0, { y: 0, radius: 7 }, 'moon', object => {
    object.position.y = 22; object.lookAt(0, 1, 0); object.scale.setScalar(1.5);
    const face = createMoonFace(THREE, kit, object, { glow: 0x6a7ab4 });
    return (k, t, phase) => face(Math.max(k, state.moon), t, phase);
  });
  return { state, targets: [...inside.targets, ...outside.targets], update(dt) { inside.update(dt); outside.update(dt); }, reset() { Object.assign(state, { moon: 0, loose: 0 }); inside.reset(); outside.reset(); } };
}
