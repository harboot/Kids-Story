// The Ugly Duckling in AR, opened from the last scene (The Complete Story): the grey
// duckling waddles, hops and flaps, looks down sadly and then up, wishing. A swirl of
// feathers closes round him into a glowing egg, turning from grey to white, and it bursts:
// he is a swan, who flies a round and beats his great wings. Later the feathers close
// again (white to grey) and the duckling hops out. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createBird } from './birds.js';
import { featherGeometry } from './bird-shapes.js';

export const AR_SWAN_HEIGHT = .9; // meters, from the swan's feet to the top of his head
export const AR_DUCKLING_CYCLE = 45; // seconds until the program starts again
// The program: who is there from when to when, and the two changes between them.
export const AR_DUCKLING_STEPS = Object.freeze({ duckling: [0, 18], toSwan: [18, 22.5], swan: [22.5, 40.5], toDuckling: [40.5, 45] });
export const AR_CHANGE_SWAP = 2.1; // seconds into a change: hidden in the egg, one becomes the other
const S = AR_DUCKLING_STEPS, SWAP = AR_CHANGE_SWAP;
// Seconds since the duckling is himself, and since the swan is.
const DUCKLING = { waddle: [1.6, 7.6], hops: [8.6, 11], peck: [12, 13.6], sad: [14.2, 16], wish: [16, 18.4] };
const SWAN = { proud: [0, 2.4], bow: [3.2, 5.2], fly: [6, 13.6], wings: [14.6, 17] };

const TAU = Math.PI * 2, UP = { x: 0, y: 1, z: 0 };
const mix = (a, b, k) => a + (b - a) * k;
const clamp = v => Math.max(0, Math.min(1, v));
/** Grows from 0 to 1, a little past it, and settles. */
const spring = k => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.3 * (k - 1) ** 3 + 1.3 * (k - 1) ** 2);
// Story units (one is about 30 cm).
const WADDLE_R = .75, FLY_R = 1.35, FLY_HEIGHT = 1.15;
const EGG = { r: .92, h: 1.2, y: 1.16 };

/** The feathers, the glowing egg, sparkles and rings of light: show(u, toSwan), hidden outside a change. */
function createChange(THREE, kit, parent, calm) {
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

  const GREY = [0x86807d, 0xb4ada5, 0x9a938e].map(c => new THREE.Color(c)), WHITE = [0xffffff, 0xeef3fa, 0xfff4dc].map(c => new THREE.Color(c));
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

export function createUglyDucklingAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Ugly Duckling';
  const kit = createSceneKit(THREE, object, { flatShading: true });
  const make = options => {
    const bird = createBird(THREE, object, kit, 'ugly', 0, 0, 0, () => {}, options);
    bird.object.rotation.order = 'YXZ';
    // The invisible story tap target must not affect the AR size.
    bird.hit.removeFromParent();
    bird.hit.geometry.dispose();
    bird.hit.material.dispose();
    return bird;
  };
  const duckling = make({ name: 'Duckling' }), swan = make({ name: 'New swan', growth: 1 });
  const change = createChange(THREE, kit, object, reducedMotion() ? 0 : 1);
  mergeRigidParts(THREE, object);

  // One meter-scale for both, measured on the swan standing at rest.
  swan.pose(0);
  object.updateMatrixWorld(true);
  const scale = AR_SWAN_HEIGHT / new THREE.Box3().setFromObject(swan.object, true).max.y;
  object.scale.setScalar(scale);
  const ground = addGroup(THREE, object, 'AR ground');
  const shadow = createSoftShadow(THREE, ground, { radius: [1.15, 1.3], opacity: .55, y: .004 / scale });

  let clock = 0, time = 0;
  function poseDuckling(dt, t, u) {
    const moving = !reducedMotion(), D = DUCKLING;
    // Round in a small circle, back to where he began.
    const a = moving ? TAU * smooth(span(t, D.waddle)) : 0, walk = moving ? hold(t, [D.waddle[0], D.waddle[1] - .5], .5) : 0;
    const hops = hold(t, D.hops, .35), sad = hold(t, D.sad, .5), wish = hold(t, D.wish, .6), out = u >= SWAP ? 1 - smooth((u - 3.6) / .8) : 0;
    const hop = moving ? hops * Math.abs(Math.sin((t - D.hops[0]) * 4.2)) + out * Math.max(0, Math.sin(Math.PI * clamp((u - 2.6) / .7))) : 0;
    duckling.object.position.set(WADDLE_R * (1 - Math.cos(a)), 0, WADDLE_R * Math.sin(a));
    duckling.object.rotation.set(0, a, 0);
    duckling.pose(dt, {
      walk, hop: 1.4 * hop, flap: Math.max(hops, .8 * out), peck: hold(t, D.peck, .45) * (.75 + .25 * Math.sin(t * 9)),
      bow: .8 * sad, lookUp: .8 * wish, stretch: .5 * wish, curl: u >= 0 && u < SWAP ? .5 * smooth((u - .7) / .8) : 0,
      look: .35 * Math.sin(time * .9) * (1 - walk) * (1 - sad) * (1 - wish), tilt: .35 * Math.sin(time * .7) * (1 - walk) + .2 * hops,
      quack: Math.max(hops, .7 * out), expression: sad > .4 ? 'sad' : out > .3 || u >= 0 ? 'surprised' : 'happy',
    });
    return { height: .25 * hop, x: duckling.object.position.x, z: duckling.object.position.z };
  }
  function poseSwan(dt, t, u) {
    const moving = !reducedMotion(), W = SWAN;
    // A round in the air: up, a wide circle leaning into the turn, and down again.
    const k = moving ? clamp(span(t, W.fly)) : 0, a = TAU * smooth(k), aloft = smooth(k / .2) * smooth((1 - k) / .2);
    const proud = u >= SWAP ? smooth((u - 2.5) / .6) : t < W.proud[1] ? 1 - smooth((t - W.proud[1] + .7) / .7) : 0;
    const wings = Math.max(proud, hold(t, W.wings, .6)), leaving = u >= 0 && u < SWAP ? smooth((u - .3) / .9) : 0;
    swan.object.position.set(FLY_R * (1 - Math.cos(a)), FLY_HEIGHT * aloft + .06 * aloft * Math.sin(time * 3), FLY_R * Math.sin(a));
    swan.object.rotation.set(-.12 * Math.sin(TAU * k) * aloft, a, -.28 * Math.sin(Math.PI * k) * aloft);
    swan.pose(dt, {
      fly: aloft, spread: Math.max(wings, moving ? hold(t, [W.fly[0] - .7, W.fly[1]], .5) : 0), flap: .7 * wings,
      proud: Math.max(.6 * (1 - aloft), wings) * (1 - leaving), bow: .6 * hold(t, W.bow, .7), stretch: .4 * hold(t, W.wings, .6), huddle: leaving,
      look: .4 * Math.sin(time * .6) * (1 - aloft) * (1 - wings), tilt: .15 * Math.sin(time * .8),
      quack: hold(t, W.wings, .5), expression: u >= SWAP ? 'surprised' : 'happy',
    });
    return { height: aloft, x: swan.object.position.x, z: swan.object.position.z };
  }

  function update(dt) {
    clock = (clock + dt) % AR_DUCKLING_CYCLE;
    time += dt;
    const toSwan = clock >= S.toSwan[0] && clock < S.toSwan[1], toDuckling = clock >= S.toDuckling[0];
    const u = toSwan ? clock - S.toSwan[0] : toDuckling ? clock - S.toDuckling[0] : -1;
    const isSwan = toSwan ? u >= SWAP : toDuckling ? u < SWAP : clock >= S.swan[0];
    // Within a change the one going in shrinks into the egg; the other springs out of it.
    const size = u < 0 ? 1 : u < SWAP ? mix(1, isSwan ? .45 : .7, smooth((u - .8) / 1.1)) : mix(.4, 1, spring((u - SWAP) / 1.1));
    const whirl = u < 0 || reducedMotion() ? 0 : TAU * smooth((u - .7) / 2.6) * (toSwan ? 1 : -1);
    duckling.object.visible = !isSwan;
    swan.object.visible = isSwan;
    const bird = isSwan ? swan : duckling;
    // During a change each bird's own time stands before its program (or after it, going in).
    const own = isSwan ? (toSwan ? -1 : clock - S.swan[0]) : toDuckling ? -1 : clock;
    const { height, x, z } = isSwan ? poseSwan(dt, own, u) : poseDuckling(dt, own, u);
    bird.object.scale.setScalar(size);
    bird.object.rotation.y += whirl;
    change.show(u, toSwan);
    ground.position.set(x, 0, z);
    const spread = isSwan ? size : .62 * size;
    const wide = u < 0 ? spread : Math.max(spread, .85 * hold(u, [.8, 2.4], .5));
    ground.scale.set(wide, 1, wide);
    shadow.setHeight(height);
  }
  update(0);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: Math.PI / 6, update };
}
