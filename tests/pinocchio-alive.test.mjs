import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/pinocchio/index.js';
import { SOUNDS } from '../stories/pinocchio/audio.js';
import { ALIVE_CLOSE_UPS, ALIVE_LAYOUT as A, DANCE_CINEMATIC, MAGIC, MAGIC_CINEMATIC } from '../stories/pinocchio/alive-scene.js';
import { ALIVE_FILM, ALIVE_STEPS as S, HUG_GAP } from '../stories/pinocchio/alive-watch.js';

// Scene 2, v2 storytelling (stories/pinocchio/SCENES.md): Stella brings Pinocchio to life,
// Geppetto wakes, comes over to his dancing boy and wipes happy tears; Stella's story tap.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'alive');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  const scene = loader.load(FACTORIES[index], index);
  let now = 0;
  const until = t => { for (let i = 0; i < Math.round((t - now) * 60); i++) scene.update(1 / 60); now = t; };
  const find = name => { let found; scene.scene.traverse(n => { if (!found && n.name === name) found = n; }); return found; };
  return { loader, scene, played, until, find };
};

test('alive film: the wand reaches the puppet, and Geppetto kneels and holds his boy', () => {
  const { loader, scene, played, find } = build();
  const geppetto = find('Geppetto'), pinocchio = find('Pinocchio'), at = new THREE.Vector3(), other = new THREE.Vector3();
  const joint = (root, name) => { let found; root.traverse(n => { if (!found && n.name.endsWith(name)) found = n; }); return found; };
  const place = (node, into = at) => { scene.scene.updateMatrixWorld(true); return node.getWorldPosition(into); };
  scene.watch.start();
  let now = 0;
  const until = t => { for (; now < t - 1e-9; now += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(S.touch + .05);
  const gap = place(find('Wand star')).distanceTo(place(joint(pinocchio, 'head'), other));
  assert.ok(gap < .34, `the star of her wand touches him (${gap.toFixed(2)})`);
  assert.ok(played.includes(SOUNDS.awaken));
  until(S.hug[0] + 2.5);
  assert.ok(Math.abs(Math.hypot(geppetto.position.x - pinocchio.position.x, geppetto.position.z - pinocchio.position.z) - HUG_GAP) < .02, 'close to his boy');
  const knee = place(joint(geppetto, 'leftKnee')).y, foot = place(joint(geppetto, 'leftAnkle')).y;
  assert.ok(knee > .04 && knee < .12 && foot > .02 && foot < .16, `on his knees on the floor (${knee.toFixed(2)}, ${foot.toFixed(2)})`);
  const back = place(joint(pinocchio, 'chest'), other);
  for (const side of ['left', 'right']) assert.ok(place(joint(geppetto, `${side}Wrist`)).distanceTo(back) < .34, `${side} hand on his boy's back`);
  assert.ok(Math.cos(pinocchio.rotation.y - geppetto.rotation.y - Math.PI) > .95, 'face to face');
  until(ALIVE_FILM.end - .3);
  assert.ok(place(joint(geppetto, 'leftKnee')).y > .4, 'up again');
  scene.reset();
  scene.update(1 / 60);
  assert.ok(Math.abs(pinocchio.rotation.y - A.pinocchio.yaw) < 1e-6 && Math.hypot(geppetto.position.x - A.geppetto.x, geppetto.position.z - A.geppetto.z) < .01, 'everyone back in place');
  loader.unload();
});

test('alive: Chirp\'s close-up has a clear view', () => {
  const { loader, scene } = build();
  scene.update(1 / 60); scene.scene.updateMatrixWorld(true);
  const plan = scene.tapTargets.find(t => t.id === 'chirp').cinematic(), at = new THREE.Vector3(...ALIVE_CLOSE_UPS.chirp.look), eye = new THREE.Vector3(), ray = new THREE.Raycaster();
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
  for (const scale of [1, 1.45]) for (const { angle, distance, height } of plan.keys) {
    eye.set(at.x + Math.sin(angle) * distance * scale, at.y + height * scale, at.z + Math.cos(angle) * distance * scale);
    ray.set(eye, at.clone().sub(eye).normalize()); ray.far = eye.distanceTo(at) - .35;
    const hit = ray.intersectObjects(scene.scene.children, true).find(h => h.object.isMesh && shown(h.object) && h.object.material.visible !== false && !h.object.material.transparent);
    assert.equal(hit, undefined, `${hit?.object.name || hit?.object.parent?.name} is in the way`);
  }
  loader.unload();
});

test('alive: every other tap on Stella flies her round Pinocchio and her wand touches him again; his dance close-up stays', () => {
  const { loader, scene, played, until, find } = build();
  const stella = scene.tapTargets.find(t => t.id === 'stella'), pinocchio = scene.tapTargets.find(t => t.id === 'pinocchio');
  until(1.5);
  assert.equal(stella.cinematic(), MAGIC_CINEMATIC);
  assert.equal(pinocchio.cinematic(), DANCE_CINEMATIC, 'the dance close-up is still there');
  const body = find('Stella');
  stella.onTap({});
  until(1.5 + MAGIC.touch - .4);
  const near = Math.hypot(body.position.x - A.pinocchio.x, body.position.z - A.pinocchio.z);
  assert.ok(near < 1.3, `she flies round Pinocchio (${near.toFixed(2)})`);
  assert.equal(stella.cinematic(), null, 'not twice at once');
  played.length = 0;
  until(1.5 + MAGIC.touch + .1);
  assert.ok(played.includes(SOUNDS.awaken), 'the wand touches him again');
  until(1.5 + MAGIC.end + .2);
  assert.ok(Math.hypot(body.position.x - A.stella.x, body.position.z - A.stella.z) < 1e-6, 'back at her spot');
  assert.equal(stella.cinematic(), null, 'the next tap is her usual twirl');
  stella.onTap({});
  until(1.5 + MAGIC.end + 3);
  assert.equal(stella.cinematic(), MAGIC_CINEMATIC, 'and then the magic again');
  loader.unload();
});
