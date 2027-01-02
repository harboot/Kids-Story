import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createHumanoidCharacter } from '../core/humanoid/character-builder.js';
import { cleanFace, headdress } from '../core/wardrobe.js';
import { createSceneKit } from '../core/scene-kit.js';

test('a clean face hides the bead under the mouth and nothing else', () => {
  const kit = createSceneKit(THREE, new THREE.Scene());
  const rig = createHumanoidCharacter({ version: 1, id: 'clean', body: { height: 1.8, headSize: 1.2 }, face: { preset: 'round', facialHair: 'beard' }, skin: { color: '#efc3a0' }, hair: { style: 'side_parted', color: '#7a4526' } });
  const joint = name => rig.joints.get(name);
  cleanFace({ THREE, kit, joint, head: 1.2 }, headdress(THREE, joint, 1.2));
  assert.deepEqual(joint('head').children.filter(part => part.isMesh && !part.visible).map(part => part.name), ['warm']);
});
