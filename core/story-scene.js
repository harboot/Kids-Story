import { validateTapTargets } from './tap-interactions.js';
import { validateIntro } from './story-intro.js';

// Standard story diorama: a round scene seen from slightly above. +Z faces the
// starting camera; the child turns the camera all the way around the target.
export const STORY_SCENE = Object.freeze({
  position: Object.freeze([0, 4.2, 10.5]),
  target: Object.freeze([0, 1, 0]),
  framing: Object.freeze({ referenceAspect: 16/9, verticalFov: 52, minVerticalFov: 42 }),
});

export function createStoryScene({ id, title, text, renderScene, position = STORY_SCENE.position,
  target = STORY_SCENE.target, framing = {}, intro, turnLimit, turnRange, lookUpLimit, lookDownLimit, orbitGround, rotateInPlace = false, freeOrbit, tiltUp } = {}) {
  const vector = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
  const words = v => typeof v === 'string' && v.trim().length > 0;
  if (!words(id) || !words(title) || !words(text) || !renderScene?.isScene || !vector(position) || !vector(target) ||
      Math.hypot(position[0] - target[0], position[2] - target[2]) < 1e-6) throw new TypeError('Invalid story scene');
  const frame = { ...STORY_SCENE.framing, ...framing };
  if (frame.far !== undefined && !(Number.isFinite(frame.far) && frame.far > 0)) throw new RangeError('Invalid story scene view distance');
  if (![frame.referenceAspect, frame.verticalFov, frame.minVerticalFov].every(Number.isFinite) ||
      frame.referenceAspect <= 0 || frame.minVerticalFov <= 0 || frame.verticalFov >= 180 || frame.minVerticalFov > frame.verticalFov)
    throw new RangeError('Invalid story scene framing');
  if (turnLimit !== undefined && !(Number.isFinite(turnLimit) && turnLimit > 0 && turnLimit < Math.PI)) throw new RangeError('Invalid story scene turn limit');
  if (turnRange !== undefined && !(Array.isArray(turnRange) && turnRange.length === 2 &&
      turnRange.every(Number.isFinite) && turnRange[0] > -Math.PI && turnRange[0] < 0 &&
      turnRange[1] > 0 && turnRange[1] < Math.PI)) throw new RangeError('Invalid story scene turn range');
  if (lookUpLimit !== undefined && !(Number.isFinite(lookUpLimit) && lookUpLimit > 0 && lookUpLimit < 90)) throw new RangeError('Invalid camera look-up limit');
  if (lookDownLimit !== undefined && !(Number.isFinite(lookDownLimit) && lookDownLimit > 0 && lookDownLimit < 90)) throw new RangeError('Invalid camera look-down limit');
  if (orbitGround !== undefined && typeof orbitGround !== 'function') throw new TypeError('Invalid orbit ground');
  if (freeOrbit !== undefined && !(vector(freeOrbit) && freeOrbit.every(n => n > 0))) throw new RangeError('Invalid free orbit shape');
  if (typeof rotateInPlace !== 'boolean') throw new TypeError('Invalid camera rotation mode');
  if (intro !== undefined) validateIntro(intro); // The opening cinematic (core/story-intro.js); a default one otherwise.
  // `turnLimit` (radians): the child may turn only this far either way from the start (an interior seen through its open front).
  // `freeOrbit` ([x, y, z], the shape of the path): the camera turns freely every way, also over the top (core/free-orbit.js).
  const config = Object.freeze({ id, title, text, position: [...position], target: [...target], framing: frame, renderScene, intro, turnLimit, turnRange: turnRange && Object.freeze([...turnRange]), rotateInPlace, lookUpLimit, lookDownLimit, orbitGround, freeOrbit: freeOrbit && Object.freeze([...freeOrbit]), tiltUp });

  function complete({ tapTargets = [], update, reset, unload, music, reading } = {}) {
    if ([update, reset, unload].some(fn => fn !== undefined && typeof fn !== 'function')) throw new TypeError('Invalid story scene lifecycle');
    if (music !== undefined && (!Number.isFinite(music?.beat) || !(music.bars ?? music.sections)?.length))
      throw new TypeError('Invalid story scene music');
    const targets = tapTargets.map(target => ({ ...target, sceneId: target.sceneId ?? id }));
    validateTapTargets(targets, [{ id }]);
    return { id, scene: renderScene, config, position: config.position, target: config.target, tapTargets: targets, update, reset, unload, music, reading };
  }
  return { config, complete };
}

/**
 * An invisible, larger pick volume for small objects. The renderer skips it (an
 * invisible material costs no draw call), but raycasts still hit it because the
 * object itself stays visible.
 */
export function createHitBox(THREE, parent, { radius = .6, y = 0, name = 'Hit area' } = {}) {
  const material = new THREE.MeshBasicMaterial({ visible: false, depthWrite: false, colorWrite: false });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 6), material);
  mesh.name = name;
  mesh.position.y = y;
  parent.add(mesh);
  return mesh;
}

/**
 * A tap target for `complete({ tapTargets })` from a figure or prop of a story
 * ({ id, object, hit, onTap, cinematic? }): the object is also what a tap picks, and
 * `hit` its larger invisible hit area.
 */
export function toTapTarget({ id, object, hit, onTap, cinematic }) {
  return { id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) };
}
