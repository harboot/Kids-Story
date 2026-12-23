import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createMermaid, MERMAIDS } from '../stories/little-mermaid/mermaids.js';
import { createPrinceCharacter } from '../stories/little-mermaid/ship.js';
import { createKindGirl } from '../stories/little-mermaid/shore-people.js';
import { createFigure } from '../stories/little-mermaid/figure.js';
import { GARDEN_LAYOUT } from '../stories/little-mermaid/garden-scene.js';
import { PARTY_LAYOUT } from '../stories/little-mermaid/party-scene.js';
import { SEA_WITCH } from '../stories/little-mermaid/witch-scene.js';

// The people of the story (figure.js): sound shapes, few draws, eyes that can be seen and blink.
const mermaid = (look, options) => {
  const made = createMermaid({ THREE, scene: new THREE.Scene(), bubbles: { emit() {} } }, { ...look, x: 0, y: 0, z: 0, yaw: 0 }, options);
  made.update(0, 0);
  made.hit.removeFromParent();
  return { root: made.root, character: made.character };
};
const person = character => ({ root: character.root, character });
const PEOPLE = {
  ...Object.fromEntries([...MERMAIDS, SEA_WITCH].map(look => [look.id, () => mermaid(look)])),
  prince: () => person(createPrinceCharacter()), girl: () => person(createKindGirl()),
  ...Object.fromEntries([['garden', GARDEN_LAYOUT], ['party', PARTY_LAYOUT]].flatMap(([scene, layout]) => layout.visitors.map(({ id, look, costume }) => [`${scene} ${id}`, () => person(createFigure({ version: 1, id, ...look }, costume))]))),
};
const measure = root => {
  let meshes = 0, triangles = 0;
  root.traverse(node => {
    if (!node.isMesh) return;
    meshes++; triangles += node.geometry.index.count / 3;
    assert.ok(node.geometry.attributes.position.array.every(Number.isFinite), `${node.name} has sound points`);
    assert.ok(node.geometry.attributes.normal.array.every(Number.isFinite), `${node.name} has sound normals`);
  });
  return { meshes, triangles };
};

for (const [name, build] of Object.entries(PEOPLE)) test(`${name}: a sound, light figure whose eyes show and blink`, () => {
  const { root, character } = build(), { meshes, triangles } = measure(root);
  assert.ok(meshes <= 24, `${meshes} meshes`);
  assert.ok(triangles < 24000, `${triangles} triangles`);
  // Nothing (hair, hat, glasses) covers the eyes from the front.
  const head = character.joints.get('head'), eyes = head.children.find(node => node.name === 'eyes');
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(eyes, true), ray = new THREE.Raycaster();
  let seen = 0;
  for (let i = 0; i < 24; i++) {
    ray.set(new THREE.Vector3(box.min.x + (box.max.x - box.min.x) * (i + .5) / 24, (box.min.y + box.max.y) / 2, 5), new THREE.Vector3(0, 0, -1));
    if (ray.intersectObject(root, true)[0]?.object === eyes) seen++;
  }
  assert.ok(seen >= 8, `eyes seen on ${seen} of 24 rays`);
  // (Each figure starts at a random moment, perhaps in the middle of a blink.)
  let open = eyes.scale.y, least = open;
  for (let i = 0; i < 300; i++) { character.life(1 / 60); open = Math.max(open, eyes.scale.y); least = Math.min(least, eyes.scale.y); }
  assert.ok(least < open * .3, 'blinks');
  for (let i = 0; i < 120; i++) character.life(1 / 60, true);
  assert.ok(eyes.scale.y < open * .2, 'closed when asleep');
});

test('the AR model is the same mermaid built much finer, in no more draws', () => {
  const scene = measure(mermaid(MERMAIDS[0]).root), fine = measure(mermaid(MERMAIDS[0], { fine: true }).root);
  assert.equal(fine.meshes, scene.meshes);
  assert.ok(fine.triangles > scene.triangles * 6 && fine.triangles < 260000, `${fine.triangles} triangles`);
});
