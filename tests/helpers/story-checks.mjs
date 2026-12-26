// Shared checks for every story (see AGENTS.md and docs/NEW-STORY.md). A story's
// test files call these instead of copying them:
//   checkScaleAndTempo(story, { main, scenery })   size and tempo rules per scene
//   checkCameraClearance(label, entries)           opening and tap cinematics stay clear
//   checkMergeSafety(story)                        merged parts (core/merge-parts.js) never change by themselves
//   checkBandMusic(story, MUSIC, { beatsPerBar })  one varied score per scene (core/score.js); a list allows several metres;
//                                       `instruments`: fewer for a story with a small band
// Helpers live in tests/helpers/, which `node --test` does not run on its own.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../../vendor/three.module.min.js';
import { scoreNotes, scoreSeconds } from '../../core/score.js';
import { createSceneLoader } from '../../core/scene-loader.js';
import { createStoryIntro } from '../../core/story-intro.js';
import { createSceneOrbit } from '../../core/scene-orbit.js';
import { coloredMergeCandidates, keepsMaterial, mergeCandidates, mergeParts } from '../../core/merge-parts.js';

export const MIN_SIZE = 1.4; // no tappable character or animal is smaller (AGENTS.md)
export const MAX_JOINT_STEP = .13; // radians a joint may turn in one frame at 60 fps
export const MAX_CAMERA_STEP = .45; // units the camera may move in one frame at 60 fps
export const CAMERA_CLEARANCE = 1.2; // the camera stays this far above the ground it passes over
export const PORTRAIT_SCALE = 1.45; // portrait steps the camera back (core/story-framing.js)
const STORY_POSE = { position: [0, 4.2, 10.5], target: [0, 1, 0] };

/** Builds scene `index` of a story with a silent audio service. */
export function buildScene(factories, index, { playCue = () => true } = {}) {
  const loader = createSceneLoader(THREE, { services: { audio: { playCue } } });
  return { loader, scene: loader.load(factories[index], index) };
}

/**
 * The largest dimension of an object's visible meshes. A part hidden below the object
 * does not count; with `wholeHidden` a figure hidden as a whole (for example inside a
 * house) is measured as it looks when shown, otherwise it measures nothing.
 */
export function visibleSize(object, { wholeHidden = true } = {}) {
  object.updateWorldMatrix(true, true);
  const box = new THREE.Box3(), stop = wholeHidden ? object : object.parent;
  object.traverse(node => {
    let hidden = false;
    for (let n = node; n && n !== stop; n = n.parent) if (!n.visible) hidden = true;
    if (!node.isMesh || node.isInstancedMesh || node.material.visible === false || hidden) return;
    node.geometry.computeBoundingBox();
    box.union(node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld));
  });
  const size = box.getSize(new THREE.Vector3());
  return Math.max(size.x, size.y, size.z);
}

/** The worst joint turn in one frame while every target is tapped (and, with `retap`, tapped again mid-reaction). */
export function worstJointStep(scene, { warmup = 120, retap = false } = {}) {
  for (let i = 0; i < 60 * warmup; i++) scene.update(1 / 60); // minutes in: large clock values
  const nodes = [];
  scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
  // Compare orientations as quaternions (Euler angles can flip between equal poses).
  const previous = nodes.map(node => ({ q: node.quaternion.clone(), shown: shown(node) }));
  let worst = 0, name = '';
  const watch = frames => {
    for (let frame = 0; frame < frames; frame++) {
      scene.update(1 / 60);
      nodes.forEach((node, i) => {
        const now = shown(node);
        if (now && previous[i].shown) { const step = node.quaternion.angleTo(previous[i].q); if (step > worst) { worst = step; name = node.name; } }
        previous[i].q.copy(node.quaternion); previous[i].shown = now;
      });
    }
  };
  if (retap) for (const seconds of [3, .7]) for (const target of scene.tapTargets) { target.onTap({}); watch(60 * seconds); } // the second round taps again mid-reaction
  else { for (const target of scene.tapTargets) target.onTap({}); watch(60 * 3); }
  return { worst, name };
}

/**
 * Size and tempo rules for every scene of a story (AGENTS.md):
 * - no tappable figure (targets whose id does not match `scenery`) is smaller than MIN_SIZE;
 * - when supplied, the main character (`main`: an id, or a map from scene id to target id) is the largest by 10%;
 * - tap reactions never make a joint jump between frames, even late in a long session.
 */
export function checkScaleAndTempo(story, { main, scenery = /^$/, wholeHidden = true, retap = false, mainLabel } = {}) {
  const factories = story.load().sceneFactories;
  factories.forEach((entry, index) => {
    if (story.scenes[index]?.kind === 'reading') return;
    const mainId = typeof main === 'string' ? main : main?.[entry.id];
    const sizeLabel = mainId ? `, and ${mainLabel ?? 'the main character'} is the largest` : '';
    test(`${entry.id}: no tappable character is too small${sizeLabel}`, () => {
      const { loader, scene } = buildScene(factories, index);
      const sizes = Object.fromEntries(scene.tapTargets.filter(t => !scenery.test(t.id)).map(t => [t.id, visibleSize(t.object, { wholeHidden })]));
      for (const [id, size] of Object.entries(sizes)) assert.ok(size >= MIN_SIZE, `${id} is ${size.toFixed(2)}, below ${MIN_SIZE}`);
      if (mainId) {
        const { [mainId]: largest, ...others } = sizes;
        assert.ok(largest, `${mainId} is in the scene`);
        for (const [id, size] of Object.entries(others)) assert.ok(largest > size * 1.1, `${mainId} (${largest.toFixed(2)}) is larger than ${id} (${size.toFixed(2)})`);
      }
      loader.unload();
    });
    test(`${entry.id}: tap reactions are smooth: no joint jumps between frames, even late in a long session`, () => {
      const { loader, scene } = buildScene(factories, index);
      const { worst, name } = worstJointStep(scene, { retap });
      assert.ok(worst < MAX_JOINT_STEP, `${name} turns ${worst.toFixed(3)} rad in one frame`);
      loader.unload();
    });
  });
}

/**
 * Camera clearance for cinematics, in landscape and portrait. Each entry is
 * { name, plan, ground(x, z), reach, pose }: from the scene's `pose` (the standard story
 * pose when left out) the camera stays within `reach` of the centre,
 * CAMERA_CLEARANCE above `ground` (the floor, water, roofs and props it may pass),
 * and moves less than MAX_CAMERA_STEP per frame. Export the ground function from the
 * scene (next to its layout) so the test never copies the layout by hand.
 */
export function checkCameraClearance(label, entries) {
  for (const { name, plan, ground, reach = 30, pose } of entries) for (const scale of [1, PORTRAIT_SCALE]) {
    test(`${label}: ${name} keeps the camera clear and smooth (${scale === 1 ? 'landscape' : 'portrait'})`, () => {
      assertCameraClear(plan, ground, reach, scale, pose);
    });
  }
}

export function assertCameraClear(plan, ground, reach, scale, pose = STORY_POSE) {
  const orbit = createSceneOrbit(pose);
  orbit.setDistanceScale(scale);
  const intro = createStoryIntro(plan);
  intro.play();
  let last = intro.apply(orbit.pose(), scale).position, fastest = 0;
  for (let frame = 0; frame <= plan.duration * 60; frame++) {
    const { position } = intro.apply(orbit.pose(), scale);
    const [x, y, z] = position;
    assert.ok(Math.hypot(x, z) < reach, `inside the scene at frame ${frame}`);
    assert.ok(y > ground(x, z) + CAMERA_CLEARANCE, `above the floor or water at frame ${frame} (y ${y.toFixed(2)}, ground ${ground(x, z).toFixed(2)})`);
    fastest = Math.max(fastest, Math.hypot(...position.map((n, i) => n - last[i])));
    last = position;
    intro.update(1 / 60);
  }
  assert.ok(fastest < MAX_CAMERA_STEP, `camera moves ${fastest.toFixed(2)} per frame`);
}

/**
 * What a scene asks of the GPU: visible meshes (about one draw call each before frustum
 * culling; an instanced mesh is one), triangles (instances counted) and lights that cost
 * every lit material (directional, point and spot; ambient and hemisphere are cheap).
 */
export function measureScene(root) {
  let meshes = 0, triangles = 0, lights = 0;
  root.traverseVisible(node => {
    if (node.isDirectionalLight || node.isPointLight || node.isSpotLight) lights++;
    if (!node.isMesh || node.material?.visible === false) return;
    meshes++;
    const { index, attributes } = node.geometry;
    triangles += ((index ? index.count : attributes.position.count) / 3) * (node.isInstancedMesh ? node.count : 1);
  });
  return { meshes, triangles: Math.round(triangles), lights };
}

// What a part looks like when it is baked; `colored` parts must also keep their colour.
function partState(mesh, colored) {
  mesh.updateMatrix();
  const { matrix, visible, parent, material: m, geometry } = mesh;
  return { matrix: Float64Array.from(matrix.elements), visible, parent, material: m, geometry, version: geometry.attributes.position.version,
    ...(colored && { look: [m.opacity, Number(m.visible), ...(keepsMaterial(m) ? [] : [...m.color.toArray(), ...m.emissive.toArray()])] }) };
}
// Compares numbers, not text: this runs millions of times.
const near = (a, b) => { for (let i = 0; i < b.length; i++) if (!(Math.abs(a[i] - b[i]) <= 1e-5)) return false; return true; };
function sameState(mesh, start) {
  mesh.updateMatrix();
  const { material: m, geometry } = mesh, { look } = start;
  if (mesh.visible !== start.visible || mesh.parent !== start.parent || m !== start.material || geometry !== start.geometry ||
    geometry.attributes.position.version !== start.version || !near(mesh.matrix.elements, start.matrix)) return false;
  if (!look) return true;
  const { color: c, emissive: e } = m;
  return m.opacity === look[0] && Number(m.visible) === look[1] && (look.length === 2 || near([c.r, c.g, c.b, e.r, e.g, e.b], look.slice(2)));
}

const coloredScenes = new Map(), checkedByColor = new Set(); // `story/scene` → the options of checkColorMerge

/**
 * Runs a scene without the merge: its opening and every tap, twice. No part that a merge
 * may bake may change. With `colored` this covers the parts of both merges in one run.
 */
function runMergeCheck(factories, index, colored) {
  mergeParts.enabled = false;
  try {
    const { loader, scene } = buildScene(factories, index);
    const shown = list => list.filter(mesh => mesh.visible), byColor = new Set(colored ? shown(coloredMergeCandidates(scene.scene, colored)) : []);
    const parts = [...new Set([...byColor, ...shown(mergeCandidates(scene.scene))])], start = parts.map(mesh => partState(mesh, byColor.has(mesh)));
    const check = when => parts.forEach((mesh, i) => { if (!sameState(mesh, start[i])) assert.fail(`${mesh.parent?.name} › ${mesh.name || 'a part'} changes ${when}`); });
    for (let frame = 0; frame < 60 * 14; frame++) { scene.update(1 / 60); if (frame % 10 === 0) check(`in the opening (frame ${frame})`); }
    for (const seconds of [4.5, colored ? 4.5 : 1]) for (const target of scene.tapTargets) {
      target.onTap({});
      for (let frame = 0; frame < 60 * seconds; frame++) { scene.update(1 / 60); if (frame % 6 === 0) check(`after a tap on ${target.id}`); }
    }
    if (colored) { scene.reset(); check('on a replay'); }
    loader.unload();
  } finally { mergeParts.enabled = true; }
}

/**
 * How big and how rich a place is (AGENTS.md, "Wide and rich places"):
 * - `ground`: square units of level surface (land, water, paving) near height 0;
 * - `around`: triangles of scenery more than AROUND units from the middle (houses, trees,
 *   hills). Large flat faces and the high sky do not count; an instanced copy does.
 */
export const AROUND = 12;
export function measurePlace(scene) {
  let ground = 0, around = 0;
  const matrix = new THREE.Matrix4(), points = [0, 1, 2].map(() => new THREE.Vector3()), ab = new THREE.Vector3(), ac = new THREE.Vector3();
  scene.updateMatrixWorld(true);
  scene.traverseVisible(node => {
    if (!node.isMesh || node.material.visible === false || node.material.side === THREE.BackSide) return;
    const { index, attributes: { position } } = node.geometry, corners = index?.count ?? position.count;
    for (let copy = 0; copy < (node.isInstancedMesh ? node.count : 1); copy++) {
      if (node.isInstancedMesh) { node.getMatrixAt(copy, matrix); matrix.premultiply(node.matrixWorld); } else matrix.copy(node.matrixWorld);
      for (let i = 0; i + 2 < corners; i += 3) {
        points.forEach((point, k) => point.fromBufferAttribute(position, index ? index.getX(i + k) : i + k).applyMatrix4(matrix));
        const [a, b, c] = points, x = (a.x + b.x + c.x) / 3, y = (a.y + b.y + c.y) / 3, z = (a.z + b.z + c.z) / 3;
        ab.subVectors(b, a); ac.subVectors(c, a);
        const size = Math.max(ab.length(), ac.length()), up = ab.cross(ac).y / 2, area = ab.length() / 2;
        if (area < 1e-6) continue; // a hidden copy
        if (up > area * .8 && y > -12 && y < 6) ground += up;
        if (size < 8 && y < 15 && Math.hypot(x, z) > AROUND) around++;
      }
    }
  });
  return { ground: Math.round(ground), around };
}

/**
 * The draw-call merge (core/merge-parts.js) bakes plain parts that share a parent and a
 * material; that is only safe if no such part ever moves, turns, scales, hides or
 * reshapes by itself. Give a part that changes a name. A scene that also has
 * checkColorMerge is run once for both.
 */
export function checkMergeSafety(story) {
  const factories = story.load().sceneFactories;
  factories.forEach((entry, index) => {
    if (story.scenes[index]?.kind === 'reading') return;
    test(`${entry.id}: merged parts never change by themselves`, () => {
      const key = `${story.id}/${entry.id}`, colored = coloredScenes.get(key);
      runMergeCheck(factories, index, colored);
      if (colored) checkedByColor.add(key);
    });
  });
}

/**
 * The stronger merge by colour (mergeColoredParts in core/merge-parts.js) in one scene:
 * no part it bakes may move, hide, reshape or change its colour by itself (a part that
 * keeps its material may change that), and the picture stays the same with fewer meshes.
 */
export function checkColorMerge(story, id, { faces = false } = {}) {
  const factories = story.load().sceneFactories, index = factories.findIndex(entry => entry.id === id), key = `${story.id}/${id}`;
  coloredScenes.set(key, { faces });
  test(`${id}: parts merged by colour never change by themselves`, () => {
    if (!checkedByColor.has(key)) runMergeCheck(factories, index, { faces }); // else checkMergeSafety's run passed for these parts too
  });

  test(`${id}: merging by colour keeps every triangle and colour`, () => {
    const look = enabled => {
      mergeParts.enabled = enabled;
      const { loader, scene } = buildScene(factories, index);
      for (let i = 0; i < 60; i++) scene.update(1 / 60);
      scene.scene.updateMatrixWorld(true);
      let meshes = 0;
      const triangles = new Map(), a = new THREE.Vector3(), c = new THREE.Color();
      scene.scene.traverseVisible(node => {
        if (!node.isMesh || node.isInstancedMesh || Array.isArray(node.material) || node.material.visible === false || !node.material.color) return;
        meshes++;
        const { index, attributes: { position, color } } = node.geometry, count = index?.count ?? position.count;
        for (let i = 0; i < count; i += 3) { // where each triangle is and how it is coloured
          const spot = [0, 0, 0];
          for (let k = 0; k < 3; k++) { a.fromBufferAttribute(position, index ? index.getX(i + k) : i + k).applyMatrix4(node.matrixWorld).toArray().forEach((n, axis) => { spot[axis] += n; }); }
          c.copy(node.material.color);
          if (node.material.vertexColors && color) { const v = index ? index.getX(i) : i; c.r *= color.getX(v); c.g *= color.getY(v); c.b *= color.getZ(v); }
          const key = [...spot.map(n => Math.round(n * 20)), c.getHex()].join();
          triangles.set(key, (triangles.get(key) ?? 0) + 1);
        }
      });
      loader.unload();
      return { meshes, triangles };
    };
    try {
      const before = look(false), after = look(true), total = map => [...map.values()].reduce((n, v) => n + v, 0);
      assert.equal(total(after.triangles), total(before.triangles));
      let same = 0;
      for (const [key, n] of before.triangles) same += Math.min(n, after.triangles.get(key) ?? 0);
      assert.ok(same > total(before.triangles) * .995, `${same} of ${total(before.triangles)} triangles look the same`); // (a few sit on a rounding edge)
      assert.ok(after.meshes < before.meshes * .6, `${before.meshes} meshes -> ${after.meshes}`);
    } finally { mergeParts.enabled = true; }
  });
}

/**
 * Every scene of a story (its reading page aside) plays its own score of MUSIC, in story
 * order: at least five instruments, an A and a B part, changing leads, whole bars.
 */
export function checkBandMusic(story, MUSIC, { beatsPerBar, instruments = 5 }) {
  const loader = createSceneLoader(THREE, { services: { audio: { playCue: () => true } } });
  const factories = story.load().sceneFactories.filter((_, i) => story.scenes[i].kind !== 'reading');
  const scenes = factories.map((factory, i) => {
    const { music } = loader.load(factory, i);
    loader.unload();
    return music;
  });
  const scores = Object.values(MUSIC);
  assert.equal(scenes.length, scores.length, 'one score per scene');
  scenes.forEach((music, i) => assert.equal(music, scores[i], `scene ${i + 1} plays its own score`));
  for (const [name, score] of Object.entries(MUSIC)) {
    const seconds = scoreSeconds(score), notes = scoreNotes(score);
    assert.ok([beatsPerBar].flat().includes(score.beatsPerBar), `${name} beats per bar`);
    assert.ok(seconds > 35 && seconds < 62, `${name} lasts ${seconds} s before it repeats`);
    assert.ok(new Set(notes.map(note => note.instrument)).size >= instruments, `${name} has at least ${instruments} instruments`);
    assert.ok(new Set(score.sections.map(section => section.parts[0].instrument)).size >= 2, `${name} changes who leads`);
    assert.ok(new Set(score.sections.map(section => section.tunes?.song)).size >= 2, `${name} has an A and a B part`);
    for (const { chords, tunes = {} } of score.sections) for (const [tune, bars] of Object.entries(tunes)) {
      assert.equal(bars.length, chords.length, `${name} ${tune} has a line for every bar`);
      for (const bar of bars) for (const [at, , beats] of bar) assert.ok(at + beats <= score.beatsPerBar, `${name} ${tune} stays in its bar`);
    }
    for (const { at, pitch, seconds: length } of notes) {
      assert.ok(at >= 0 && at < seconds && length > 0, `${name} note time`);
      assert.ok(pitch >= 36 && pitch <= 108, `${name} pitch ${pitch}`);
    }
  }
}
