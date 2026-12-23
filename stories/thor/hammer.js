import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';

// Mjolnir, Thor's hammer: a short handle and a wide head that ends in a point, after the
// Viking-age hammer pendants (an original model, not a film's square block).
//   createMjolnir       { held, flying, glow(amount) }: the hammer in his hand and its twin
//                       that flies (they share geometry and materials; one shows at a time)
//   createHammerFlight  throws it round a path and brings it back into the hand
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });
/** The tip of the head, from the grip (local +y). */
export const HAMMER_TIP = .5;

/** The hammer lies along local +y, its grip at the origin; it strikes along ±z. */
export function createMjolnir(THREE, hand, scene) {
  const steel = lambert(THREE, 0xb4c0cc, { emissive: 0x000000 }), gold = lambert(THREE, 0xe8b23c, { emissive: 0x000000 });
  const leather = lambert(THREE, 0x7a4526), dark = lambert(THREE, 0x4e2a18);
  const outline = [[-.16, .17], [.16, .17], [.25, .2], [.25, .36], [.16, .385], [0, .47], [-.16, .385], [-.25, .36], [-.25, .2]];
  const head = new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(([u, v]) => new THREE.Vector2(u, v))),
    { depth: .15, bevelEnabled: true, bevelSize: .022, bevelThickness: .025, bevelSegments: 1 }).translate(0, 0, -.075).rotateY(Math.PI / 2);
  const ring = new THREE.TorusGeometry(.062, .011, 5, 14).rotateY(Math.PI / 2), loop = new THREE.TorusGeometry(.032, .009, 4, 10).rotateY(Math.PI / 2);
  const handle = new THREE.CylinderGeometry(.027, .032, .4, 8), wrap = new THREE.TorusGeometry(.032, .009, 4, 10).rotateX(Math.PI / 2);
  const strap = new THREE.TorusGeometry(.05, .009, 4, 12).rotateY(Math.PI / 2), band = new THREE.BoxGeometry(.212, .222, .026), knob = new THREE.IcosahedronGeometry(1, 1);
  function build(parent, name) {
    const object = addGroup(THREE, parent, name);
    const put = (geometry, material, x, y, z, sx = 1, sy = sx, sz = sx) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.scale.set(sx, sy, sz); object.add(m); return m; };
    put(head, steel, 0, 0, 0);
    for (const s of [-1, 1]) {
      put(band, gold, 0, .28, s * .205);
      // A knot of five rings on either face.
      put(ring, gold, s * .102, .3, 0);
      for (const [y, z] of [[.36, 0], [.24, 0], [.3, .066], [.3, -.066]]) put(loop, gold, s * .102, y, z);
    }
    put(handle, leather, 0, 0, 0);
    for (let i = 0; i < 6; i++) put(wrap, i % 2 ? leather : dark, 0, -.13 + i * .05, 0);
    put(wrap, gold, 0, .155, 0, 1.35);
    put(knob, gold, 0, -.205, 0, .042, .034, .042);
    put(strap, dark, 0, -.265, 0);
    return object;
  }
  const held = build(hand, 'Mjolnir'), flying = build(scene, 'Flying Mjolnir');
  flying.visible = false;
  const spark = new THREE.Color(0x9fd4ff);
  return {
    held, flying,
    /** Blue-white light in the metal, 0..1. */
    glow(amount) { steel.emissive.copy(spark).multiplyScalar(.75 * amount); gold.emissive.copy(spark).multiplyScalar(.5 * amount); },
  };
}

/**
 * The magic flight. `points` ([x, y, z]…) run from about where he lets go to about where he
 * catches; both ends bend to where his hand really is. `start()` takes the hammer out of
 * his hand, `update(dt)` flies it, `onCatch` runs when it is back. `passed(i)` is true on
 * the one frame it reaches point `i`. The points are in the space of the hammer's parent
 * (the scene, or a scaled AR model).
 */
export function createHammerFlight(THREE, hammer, points, { duration = 3.7, turns = 3, onCatch = () => {} } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'centripetal');
  const lengths = curve.getLengths(400), total = lengths[lengths.length - 1];
  // The share of the way at which each point lies (the curve's own points are evenly spread in t).
  const shares = points.map((_, i) => lengths[Math.round(i / (points.length - 1) * 400)] / total);
  const { held, flying } = hammer;
  const from = new THREE.Vector3(), hand = new THREE.Vector3(), at = new THREE.Vector3(), ahead = new THREE.Vector3();
  const parentTurn = new THREE.Quaternion(), space = flying.parent;
  const handAt = point => space.worldToLocal(held.getWorldPosition(point));
  const handTurn = turn => { held.getWorldQuaternion(turn); return turn.premultiply(space.getWorldQuaternion(parentTurn).invert()); };
  const want = new THREE.Quaternion(), roll = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
  const first = new THREE.Vector3(...points[0]), last = new THREE.Vector3(...points[points.length - 1]);
  let t = -1, before = 0, now = 0;
  const put = visible => { flying.visible = visible; held.visible = !visible; };
  const flight = {
    duration, shares,
    get active() { return t >= 0; },
    get position() { return flying.position; },
    passed: i => t >= 0 && before < shares[i] && now >= shares[i],
    start() {
      t = before = now = 0;
      handAt(from); handTurn(flying.quaternion);
      flying.position.copy(from);
      put(true);
    },
    update(dt) {
      if (t < 0 || !(dt > 0)) return;
      t = Math.min(duration, t + dt);
      before = now; now = t / duration;
      handAt(hand);
      curve.getPointAt(now, at); curve.getPointAt(Math.min(1, now + .01), ahead);
      const heading = now < .985 ? Math.atan2(ahead.x - at.x, ahead.z - at.z) : flight.heading ?? 0;
      flight.heading = heading;
      const leave = 1 - smooth(now / .22), home = smooth((now - .76) / .24);
      at.addScaledVector(from, leave).addScaledVector(first, -leave).addScaledVector(hand, home).addScaledVector(last, -home);
      flying.position.copy(at);
      // It tumbles head over handle, and turns the way his hand holds it before he catches it.
      if (duration - t > .75) want.setFromAxisAngle(Y, heading).multiply(roll.setFromAxisAngle(X, now * turns * Math.PI * 2));
      else handTurn(want);
      flying.quaternion.rotateTowards(want, 6.6 * dt);
      if (t >= duration) { t = -1; put(false); onCatch(); }
    },
    reset() { t = -1; before = now = 0; put(false); },
  };
  return flight;
}
