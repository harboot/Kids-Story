import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { createDroneView } from '../core/drone-view.js';

test('drone map reports surface coordinates, then rotates 360° from above the chosen spot', () => {
  const canvas = {
    clientWidth: 400, clientHeight: 200,
    getBoundingClientRect() { return { left: 20, top: 40, width: 400, height: 200 }; },
  };
  const controls = {}, coordinates = {}, startButton = {}, mapButton = {};
  const marker = { style: {} };
  const drone = createDroneView(THREE, { canvas, controls, coordinates, startButton, mapButton, marker });
  const scene = new THREE.Scene();
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 2), new THREE.MeshBasicMaterial());
  roof.position.set(0, 2.5, 0);
  scene.add(roof);
  const sky = new THREE.Mesh(new THREE.BoxGeometry(150, 1, 150), new THREE.MeshBasicMaterial({ depthWrite: false }));
  sky.position.y = 40;
  scene.add(sky);
  const entry = { scene, position: [0, 4, 10], target: [0, 1, 0] };
  drone.open(entry);
  assert.equal(drone.camera.position.x, 0);
  assert.equal(drone.camera.position.z, 0);
  assert.equal(drone.start(), null);
  drone.choose(220, 140);
  assert.equal(coordinates.textContent, 'X 0.00 · Y 3.00 · Z 0.00');
  assert.equal(startButton.hidden, false);
  assert.ok(Math.abs(parseFloat(marker.style.left) - 50) < 1e-8);
  const pose = drone.start();
  assert.equal(mapButton.hidden, false);
  assert.equal(drone.mapping, false);
  assert.equal(pose.position[1], 4.7);
  const orbit = createSceneOrbit(pose);
  for (let i = 0; i < 4; i++) {
    orbit.nudge(Math.PI / 2);
    assert.ok(new THREE.Vector3(...orbit.pose().position).distanceTo(new THREE.Vector3(...pose.position)) < 1e-8);
  }
  assert.deepEqual(orbit.pose().target, createSceneOrbit(pose).pose().target);
  drone.open(entry);
  assert.equal(drone.mapping, true);
  assert.equal(startButton.hidden, true);
  assert.equal(marker.hidden, true);
  drone.choose(23, 43);
  assert.equal(drone.start(), null);
});
