import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { validateTapTargets, createScenePointPicker, createTapPicker, createTapInteractions } from '../core/tap-interactions.js';

function fixture() {
  const camera = new THREE.PerspectiveCamera(60, 1, .1, 100);
  camera.position.z = 5;
  camera.updateMatrixWorld();
  const parent = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(1,1,1), new THREE.MeshBasicMaterial());
  parent.add(box);
  const target = { id: 'box', sceneId: 'one', object: parent, onTap() {} };
  const bounds = {left: 10, top: 20, width: 100, height: 100};
  return { camera, parent, box, target, bounds };
}

test('raycasting resolves nested mesh to target, ignores invisible objects and respects layers', () => {
  const { camera, parent, box, target, bounds } = fixture();
  const pick = createTapPicker(THREE, camera);
  assert.equal(pick([target], bounds, 60,70).target, target);
  assert.equal(pick([target], bounds, 12,22), null);
  parent.visible = false;
  assert.equal(pick([target], bounds, 60,70), null);
  parent.visible = true;
  box.layers.set(2);
  assert.equal(pick([target], bounds, 60,70), null);
  box.layers.set(0);
  target.enabled = () => false;
  assert.equal(pick([target], bounds, 60,70), null);
  assert.throws(() => validateTapTargets([target,target], [{id:'one'}]), TypeError);
  assert.throws(() => validateTapTargets([target], [{id:'two'}]), TypeError);
});

test('one pointer release, drag rejection, fade and scene cleanup', () => {
  const { camera, target, bounds } = fixture();
  const canvas = new EventTarget();
  canvas.getBoundingClientRect = () => bounds;
  let enabled = true, actions = 0;
  const tap = createTapInteractions(THREE, { canvas, camera, enabled: () => enabled, runAction: () => actions++ });
  function event(type, x = 60, y = 70, pointerId = 1) {
    const e = new Event(type, {cancelable:true});
    Object.assign(e, {pointerId, clientX:x, clientY:y, button:0, isPrimary:true, pointerType:'touch'});
    canvas.dispatchEvent(e);
  }
  tap.setScene('one',[target]);
  event('pointerdown'); event('pointerup'); event('pointerup');
  assert.equal(actions,1);
  event('pointerdown'); event('pointermove',90,70); event('pointerup');
  assert.equal(actions,1);
  event('pointerdown'); enabled=false; event('pointerup'); enabled=true;
  event('pointerdown'); tap.setScene('two',[target]); event('pointerup');
  event('pointerdown'); event('pointerup');
  assert.equal(actions,1);
  tap.setScene('one',[target]); event('pointerdown'); event('pointercancel'); event('pointerup');
  assert.equal(actions,1);
  event('pointerdown'); tap.clear(); event('pointerup');
  assert.equal(actions,1);
  tap.dispose();
});

test('repeated taps act immediately; camera mode pans without gameplay interaction', () => {
  const {camera,target,bounds}=fixture();
  const canvas=new EventTarget();canvas.getBoundingClientRect=()=>bounds;
  let actions=0,pans=0,prepares=0,finishes=0,observation=false;
  const tap=createTapInteractions(THREE,{canvas,camera,enabled:()=>true,runAction:()=>actions++,
    observationMode:()=>observation,onPan:()=>pans++,
    dragDrop:{prepare(){prepares++;},move(){return true;},finish(){finishes++;},cancel(){}}});
  const event=(type,x=60,y=70)=>{
    const e=new Event(type,{cancelable:true});
    Object.assign(e,{pointerId:1,clientX:x,clientY:y,button:0,isPrimary:true,pointerType:'touch'});
    canvas.dispatchEvent(e);
  };
  const click=()=>{event('pointerdown');event('pointerup');};
  tap.setScene('one',[target]);click();click();assert.equal(actions,2);
  observation=true;click();click();
  event('pointerdown');event('pointermove',90,70);event('pointerup');
  assert.equal(actions,2);assert.equal(pans,1);assert.equal(prepares,2);assert.equal(finishes,0);
  observation=false;click();assert.equal(actions,3);
  tap.dispose();
});

// User (2026-12-13): a tap on anything in the scene, even without a reaction of its
// own, still moves the camera closer. The shell gets the tap's place on a miss and
// picks the nearest solid point of the scene there.
test('a miss reports where it was tapped, and the scene point picker finds solid things only', () => {
  const { camera, target, bounds } = fixture();
  const canvas = new EventTarget();
  canvas.getBoundingClientRect = () => bounds;
  const misses = [];
  const tap = createTapInteractions(THREE, { canvas, camera, enabled: () => true, runAction() {}, onMiss: miss => misses.push(miss) });
  tap.setScene('one', [target]);
  for (const type of ['pointerdown', 'pointerup']) {
    const e = new Event(type, { cancelable: true });
    Object.assign(e, { pointerId: 1, clientX: 15, clientY: 25, button: 0, isPrimary: true, pointerType: 'mouse' });
    canvas.dispatchEvent(e);
  }
  assert.deepEqual(misses, [{ bounds, x: 15, y: 25 }]);
  tap.dispose();

  const scene = new THREE.Scene();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 8, 6), new THREE.MeshBasicMaterial({ side: THREE.BackSide }));
  const tree = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
  const mist = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: .1 }));
  mist.position.z = 2;
  const sparks = new THREE.Points(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 3)]), new THREE.PointsMaterial({ size: 1 }));
  scene.add(sky, tree, mist, sparks);
  const pickPoint = createScenePointPicker(THREE, camera);
  const point = pickPoint(scene, bounds, 60, 70);
  assert.ok(point && Math.abs(point[2] - .5) < 1e-6, 'the tree front, through the mist and the sparkles');
  tree.visible = false;
  assert.equal(pickPoint(scene, bounds, 60, 70), null, 'the far sky dome does not count');
  assert.equal(pickPoint(scene, bounds, 5, 5), null, 'outside the canvas');
});
