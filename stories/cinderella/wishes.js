import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, createInstances, lerp } from './props.js';

/** Hand shadows on the wall at [x, y, z] (facing +z): a flying bird that turns into a rabbit. `show(bird, rabbit)`, each 0..1. */
export function createShadowPlay(THREE, scene, [x, y, z]) {
  const object = addGroup(THREE, scene, 'Shadow play', x, y, z), dark = new THREE.MeshBasicMaterial({ color: 0x5a3a2a, transparent: true, opacity: .62, side: THREE.DoubleSide, depthWrite: false });
  const flat = (parent, points) => { const shape = new THREE.Shape(points.map(([px, py]) => new THREE.Vector2(px, py))), mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), dark); parent.add(mesh); return mesh; }, oval = (cx, cy, rx, ry, turn = 0) => Array.from({ length: 18 }, (_, i) => { const a = i / 18 * TAU, px = Math.cos(a) * rx, py = Math.sin(a) * ry; return [cx + px * Math.cos(turn) - py * Math.sin(turn), cy + px * Math.sin(turn) + py * Math.cos(turn)]; });
  const bird = addGroup(THREE, object, 'Shadow bird'); flat(bird, [[-.5, -.05], [-.75, .12], [-.72, -.16], [-.4, -.16], [.1, -.2], [.4, -.05], [.62, .08], [.8, .02], [.64, .2], [.45, .24], [.28, .1]]);
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Shadow wing', -.05, .03, 0); flat(wing, [[-.22, 0], [.22, 0], [.1 + s * .06, .5], [-.25 + s * .1, .95], [-.3, .5]]); return { wing, s }; });
  const rabbit = addGroup(THREE, object, 'Shadow rabbit'); flat(rabbit, [...oval(0, 0, .42, .34)]); flat(rabbit, oval(-.1, -.62, .56, .42)); const ears = [-1, 1].map(s => { const ear = addGroup(THREE, rabbit, 'Shadow ear', s * .16, .26, 0); flat(ear, oval(0, .36, .11, .4)); return { ear, s }; });
  let phase = 0;
  const play = {
    object,
    show(flying, hopping) { const a = smooth(flying), b = smooth(hopping); bird.visible = a > .01; rabbit.visible = b > .01; bird.scale.setScalar(Math.max(.01, a)); rabbit.scale.setScalar(Math.max(.01, b)); },
    update(dt) { phase += dt * 6; for (const { wing, s } of wings) wing.rotation.z = .25 * s + .45 * Math.sin(phase * .9 + s * .3); bird.position.set(.35 * Math.sin(phase * .2), .15 * Math.sin(phase * .33), 0); for (const { ear, s } of ears) ear.rotation.z = -s * (.16 + .2 * Math.sin(phase * .7 + s)); rabbit.position.y = .2 * Math.abs(Math.sin(phase * .5)); },
    reset() { phase = 0; play.show(0, 0); play.update(0); },
  };
  return play;
}

const SLIPPER = [[-1.05, -.5], [-.35, -.52], [.05, -.3], [.45, .02], [.52, -.52], [.68, -.52], [.74, .1], [.72, .5], [.42, .4], [.05, .02], [-.4, -.16], [-.85, -.2], [-1.05, -.5]], COUNT = 72;
/** Stars that come in at `from`, whirl round [cx, cz] and draw a glass slipper at `at`. `show(out, draw, gone, time)`, each 0..1. */
export function createStarSlipper(THREE, scene, from, [cx, cz], at, size = 1.05) {
  const stars = createInstances(THREE, scene, 'Wish stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff2b8, fog: false }), COUNT); stars.mesh.visible = false;
  const outline = i => { const k = i / COUNT * (SLIPPER.length - 1), j = Math.floor(k), a = SLIPPER[j], b = SLIPPER[j + 1]; return [at[0] + lerp(a[0], b[0], k - j) * size, at[1] + lerp(a[1], b[1], k - j) * size, at[2]]; };
  return {
    show(out, draw, gone, time) {
      stars.mesh.visible = out > 0 && gone < 1; if (!stars.mesh.visible) return;
      for (let i = 0; i < COUNT; i++) {
        const u = i / COUNT, come = smooth(out * 1.6 - u * .6), form = smooth(draw * 1.5 - u * .5), leave = smooth(gone * 1.4 - u * .4), a = i * 2.39996 + time * 1.5, r = 1.25 + .3 * Math.sin(i), whirl = [cx + Math.sin(a) * r, .5 + 2.2 * ((u * 7) % 1), cz + Math.cos(a) * r], end = outline(i);
        const p = whirl.map((v, k) => lerp(lerp(from[k], v, come), end[k], form)); p[1] += 1.2 * leave;
        stars.put(i, p, (.035 + .018 * Math.sin(time * 5 + i * 1.9)) * Math.min(1, come * 4) * (1 - leave) + .0005, [0, time + i, 0]);
      }
    },
  };
}
