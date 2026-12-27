// The duckling and the swan change into each other inside a glowing egg of feathers: shared by
// AR (ar-adapter.js) and the coloring page's Play (coloring.js). `u` is seconds into a change.
import { addGroup } from '../../core/geometry.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { featherGeometry } from './bird-shapes.js';

export const CHANGE_TIME = 4.5; // seconds
export const CHANGE_SWAP = 2.1; // hidden in the egg, one becomes the other
const TAU = Math.PI * 2, UP = { x: 0, y: 1, z: 0 };
const EGG = { r: .92, h: 1.2, y: 1.16 }; // story units
const mix = (a, b, k) => a + (b - a) * k;
const clamp = v => Math.max(0, Math.min(1, v));
/** Grows from 0 to 1, a little past it, and settles. */
const spring = k => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.3 * (k - 1) ** 3 + 1.3 * (k - 1) ** 2);
/** Within a change the one going in shrinks into the egg; the other springs out of it. */
export const changeSize = (u, isSwan) => (u < 0 ? 1 : u < CHANGE_SWAP ? mix(1, isSwan ? .45 : .7, smooth((u - .8) / 1.1)) : mix(.4, 1, spring((u - CHANGE_SWAP) / 1.1)));
/** How far (radians) the one in the egg has whirled round. */
export const changeWhirl = (u, toSwan) => (u < 0 ? 0 : TAU * smooth((u - .7) / 2.6) * (toSwan ? 1 : -1));

/**
 * The feathers, the glowing egg, sparkles and rings of light: show(u, toSwan), hidden outside a
 * change (u < 0). The feathers turn from three `duckling` colors to three `swan` colors.
 */
export function createChange(THREE, kit, parent, calm, { duckling = [0x86807d, 0xb4ada5, 0x9a938e], swan = [0xffffff, 0xeef3fa, 0xfff4dc] } = {}) {
  const group = addGroup(THREE, parent, 'AR change');
  const instanced = (geometry, material, count, name) => {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.name = name;
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  };
  const COUNT = 120, SPARKS = 36;
  const feathers = instanced(featherGeometry(THREE), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true, side: THREE.DoubleSide }), COUNT, 'AR change feathers');
  const sparks = instanced(new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0xffd97a }), SPARKS, 'AR change sparkles');
  const glow = new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0 });
  const egg = kit.mesh(new THREE.SphereGeometry(1, 24, 18), glow, 0, EGG.y, 0, EGG.r, EGG.h, EGG.r, group);
  egg.name = 'AR glowing egg';
  const rings = [0, 1].map(i => {
    const light = new THREE.MeshBasicMaterial({ color: i ? 0xffffff : 0xffd97a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const ring = kit.mesh(new THREE.RingGeometry(.86, 1, 48).rotateX(-Math.PI / 2), light, 0, .03 + .01 * i, 0, 1, 1, 1, group);
    ring.name = 'AR light ring';
    return { ring, light };
  });

  const GREY = duckling.map(c => new THREE.Color(c)), WHITE = swan.map(c => new THREE.Color(c));
  const matrix = new THREE.Matrix4(), basis = new THREE.Matrix4(), q = new THREE.Quaternion(), tumble = new THREE.Quaternion(), axis = new THREE.Vector3();
  const at = new THREE.Vector3(), out = new THREE.Vector3(), down = new THREE.Vector3(), side = new THREE.Vector3(), size = new THREE.Vector3(), color = new THREE.Color();
  return {
    group,
    show(u, toSwan) {
      group.visible = u >= 0;
      if (!group.visible) return;
      const turn = toSwan ? 1 : -1;
      // The egg is as big as the one who goes in, then as the one who comes out needs.
      const big = mix(toSwan ? 1 : 1.35, toSwan ? 1.2 : 1, smooth((u - 1.2) / 1)) * (1 + .035 * Math.sin(u * 14) * smooth((u - 1.5) / .4) * calm);
      const spin = turn * calm * (5.5 * smooth(u / 3.4)), white = smooth((u - .9) / 1.1);
      for (let i = 0; i < COUNT; i++) {
        const s = (i + .5) / COUNT, speck = (i * .618) % 1; // s: from the foot of the egg to its top
        // Up from the ground in a spiral, the lowest ones settling first…
        const near = smooth((u - .55 * s) / 1.25), rise = 1 - near;
        // …and flung out at the burst, drifting down like down.
        const b = clamp((u - 2.3 - .12 * speck) / 2), flung = 1 - (1 - b) ** 3;
        const lat = Math.asin(clamp(s) * 2 - 1), ring = Math.cos(lat), a = i * 2.39996 + spin + turn * calm * 3 * rise + turn * .7 * flung;
        const r = big * EGG.r * ring * 1.02 + 1.5 * rise * (.6 + .4 * speck) + (1 + .8 * speck) * flung;
        const y = mix(EGG.y * big + big * EGG.h * Math.sin(lat) * 1.02 + .7 * Math.sin(Math.PI * rise), .08, rise ** 2);
        const fall = mix(y + .9 * Math.sin(Math.PI * Math.min(1, b * 1.1)) * (.5 + speck), .1, smooth((b - .15) / .85));
        at.set(Math.sin(a) * r, Math.max(.06, fall), Math.cos(a) * r);
        // On the egg a feather lies flat, its tip up, like the leaves of a bud.
        out.set(Math.sin(a) * ring / EGG.r, Math.sin(lat) / EGG.h, Math.cos(a) * ring / EGG.r).normalize();
        down.set(0, -1, 0).addScaledVector(out, out.y);
        if (down.lengthSq() < 1e-6) down.set(0, 0, 1);
        down.normalize();
        side.crossVectors(out, down);
        q.setFromRotationMatrix(basis.makeBasis(side, out, down));
        axis.set(Math.sin(i), .4, Math.cos(i * 1.7)).normalize();
        tumble.setFromAxisAngle(axis, calm * (2.2 * rise + 2.6 * flung * (.5 + speck)));
        q.multiply(tumble);
        const k = smooth(near * 2.5) * (1 - smooth((b - .7) / .3)) * (1 - .35 * flung) * big;
        feathers.setMatrixAt(i, matrix.compose(at, q, size.set(.42 * k, .3 * k, .62 * k)));
        color.copy(GREY[i % 3]).lerp(WHITE[i % 3], toSwan ? white : 1 - white);
        feathers.setColorAt(i, color);
      }
      feathers.instanceMatrix.needsUpdate = true;
      feathers.instanceColor.needsUpdate = true;
      // Sparkles climb round him in a helix all the while, and fly off at the burst.
      const spray = smooth((u - 2.2) / 1.6);
      for (let i = 0; i < SPARKS; i++) {
        const f = (u * .42 + i / SPARKS) % 1, a = i * 2.39996 + turn * calm * u * 2.2, r = 1.25 * big + .15 * Math.sin(i) + 1.1 * spray;
        const k = Math.sin(Math.PI * f) * hold(u, [.2, 3.3], .7) * (.6 + .4 * Math.sin(u * 9 + i * 2));
        at.set(Math.sin(a) * r, .1 + 2.7 * f * big, Math.cos(a) * r);
        sparks.setMatrixAt(i, matrix.compose(at, q.setFromAxisAngle(UP, u * 3 + i), size.set(.035 * k, .06 * k, .035 * k)));
      }
      sparks.instanceMatrix.needsUpdate = true;
      // The light: a warm egg that hides the change, fades as it bursts, and rings on the floor.
      const burst = smooth((u - 2.3) / .55);
      glow.opacity = smooth((u - .95) / .8) * (1 - burst);
      egg.visible = glow.opacity > .01;
      egg.position.y = EGG.y * big;
      egg.scale.set(EGG.r, EGG.h, EGG.r).multiplyScalar(big * .97 * (1 + .45 * burst));
      rings.forEach(({ ring, light }, i) => {
        const k = clamp((u - 2.25 - .25 * i) / 1.3), gather = i ? 0 : hold(u, [.1, 2], .5);
        ring.scale.setScalar(k > 0 ? 1 + 1.7 * (1 - (1 - k) ** 2) : 1.5 - .4 * smooth(u / 2));
        light.opacity = k > 0 ? .8 * (1 - k) : .55 * gather;
        ring.visible = light.opacity > .01;
      });
    },
  };
}
