import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { validateTapTargets, createScenePointPicker, createSceneHitPicker, createTapPicker, createTapInteractions, DOUBLE_TAP } from '../core/tap-interactions.js';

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
  assert.equal(createSceneHitPicker(THREE, camera)(scene, bounds, 60, 70).object, tree, 'the hit picker names the mesh');
  tree.visible = false;
  assert.equal(pickPoint(scene, bounds, 60, 70), null, 'the far sky dome does not count');
  assert.equal(pickPoint(scene, bounds, 5, 5), null, 'outside the canvas');
});

// User (2026-12-14): a double tap zooms further instead of counting as a second tap.
test('a quick second tap close by is a double tap; a third tap is a single tap again', () => {
  const { camera, target, bounds } = fixture();
  const canvas = new EventTarget();
  canvas.getBoundingClientRect = () => bounds;
  let actions = 0, doubles = 0, take = true;
  const tap = createTapInteractions(THREE, { canvas, camera, enabled: () => true, runAction: () => actions++, onMiss: () => actions++,
    onDoubleTap: () => { doubles++; return take; } });
  let clock = 1000;
  const click = (x = 60, y = 70, wait = 100) => {
    clock += wait;
    for (const type of ['pointerdown', 'pointerup']) {
      const e = new Event(type, { cancelable: true });
      Object.assign(e, { pointerId: 1, clientX: x, clientY: y, button: 0, isPrimary: true, pointerType: 'touch' });
      Object.defineProperty(e, 'timeStamp', { value: clock });
      canvas.dispatchEvent(e);
    }
  };
  tap.setScene('one', [target]);
  click(); click(); click();
  assert.deepEqual([actions, doubles], [2, 1], 'tap, double, tap');
  click(60, 70, 1000); click(60, 70, DOUBLE_TAP.time + 1);
  assert.deepEqual([actions, doubles], [4, 1], 'too slow');
  click(60, 70, 1000); click(60 + DOUBLE_TAP.distance + 1, 70); // a tap, then a miss
  assert.deepEqual([actions, doubles], [6, 1], 'too far apart');
  take = false;
  click(60, 70, 1000); click();
  assert.deepEqual([actions, doubles], [8, 2], 'a double tap not taken is a plain tap');
  click(60, 70, 1000); tap.setScene('one', [target]); click();
  assert.deepEqual([actions, doubles], [10, 2], 'a scene change forgets the first tap');
  tap.dispose();
});

test('touch near-misses include diagonals; exact rays, bounds and disabled foreground retain authority', () => {
  const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, .1, 100);
  camera.position.z = 10;
  const bounds = { left: 40, top: 30, width: 100, height: 100 };
  const make = (id, x, y, z) => {
    const object = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, .3), new THREE.MeshBasicMaterial());
    object.position.set(x, y, z);
    return { id, sceneId: 'one', object, onTap() {} };
  };
  const diagonal = make('diagonal', .5657, -.5657, 0);
  const direct = make('direct', 0, 0, -2);
  const front = make('front', 0, 0, 2);
  const pick = createTapPicker(THREE, camera);
  assert.equal(pick([diagonal], bounds, 90, 80), null);
  assert.equal(pick([diagonal], bounds, 90, 80, 8)?.target, diagonal);
  assert.equal(pick([diagonal, direct], bounds, 90, 80, 8)?.target, direct);
  front.active = false;
  assert.equal(pick([diagonal, direct, front], bounds, 90, 80, 8), null);
  const leftEdge = make('edge', -4.5, 0, 0);
  assert.equal(pick([leftEdge], bounds, 37, 80, 8), null, 'an outside tap may not reach inside');
  assert.equal(pick([direct], { ...bounds, width: 0 }, 90, 80, 8), null);
  assert.equal(pick([direct], bounds, NaN, 80, 8), null);
  const right = make('right', .8, 0, -3), left = make('left', -.8, 0, 3);
  assert.equal(pick([right, left], bounds, 90, 80, 8)?.target, left, 'same screen distance prefers nearer object');
});

test('visible child layers and invisible pick proxies work, but scene focus ignores a hidden hit face', () => {
  const { camera, target, parent, box, bounds } = fixture();
  camera.layers.set(2);
  box.layers.set(2);
  const pick = createTapPicker(THREE, camera);
  assert.equal(pick([target], bounds, 60, 70)?.target, target, 'a group layer does not mask child layers');
  box.material.visible = false;
  assert.equal(pick([target], bounds, 60, 70)?.target, target, 'invisible proxy material is intentionally pickable');

  camera.layers.set(0);
  const scene = new THREE.Scene();
  const back = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
  const materials = Array.from({length: 6}, () => new THREE.MeshBasicMaterial());
  materials[4].visible = false; // +Z face, facing the camera
  const front = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), materials);
  front.position.z = 2;
  scene.add(back, front);
  assert.equal(createSceneHitPicker(THREE, camera)(scene, bounds, 60, 70)?.object, back);
});

test('drag, multitouch, blur, cancellation, capture failure and outside release cannot seed a double tap', () => {
  const { camera, target, bounds } = fixture();
  const canvas = new EventTarget(), window = new EventTarget();
  canvas.ownerDocument = { defaultView: window };
  canvas.getBoundingClientRect = () => bounds;
  let capture = null, failCapture = false, observation = false, actions = 0, doubles = 0, misses = 0, pans = 0, clock = 1000;
  canvas.setPointerCapture = id => { if (failCapture) throw new Error('pointer ended'); capture = id; };
  canvas.hasPointerCapture = id => capture === id;
  canvas.releasePointerCapture = () => { capture = null; };
  const tap = createTapInteractions(THREE, { canvas, camera, enabled: () => true, observationMode: () => observation,
    runAction: () => actions++, onDoubleTap: () => { doubles++; return true; }, onMiss: () => misses++, onPan: () => pans++ });
  const event = (type, x = 60, y = 70, opts = {}) => {
    const e = new Event(type, { cancelable: true });
    Object.assign(e, { pointerId: 1, clientX: x, clientY: y, button: 0, isPrimary: true, pointerType: 'touch', ...opts });
    Object.defineProperty(e, 'timeStamp', { value: clock += 10 });
    canvas.dispatchEvent(e);
  };
  const click = (opts = {}) => { event('pointerdown', 60, 70, opts); event('pointerup', 60, 70, opts); };
  tap.setScene('one', [target]);
  const interruptions = [
    () => { event('pointerdown'); event('pointermove', 90, 70); event('pointerup', 90, 70); },
    () => { event('pointerdown'); event('pointercancel'); event('pointerup'); },
    () => { event('pointerdown'); event('lostpointercapture'); event('pointerup'); },
    () => { event('pointerdown'); event('pointerdown', 65, 75, {pointerId: 2, isPrimary: false}); event('pointerup'); },
    () => { event('pointerdown'); window.dispatchEvent(new Event('blur')); event('pointerup'); },
    () => { failCapture = true; event('pointerdown'); failCapture = false; event('pointerup'); },
    () => { event('pointerdown'); observation = true; event('pointerup'); observation = false; },
    () => { event('pointerdown', 60, 70); event('pointermove', 60, 70, { getCoalescedEvents: () => [{clientX: 90, clientY: 70}] }); event('pointerup'); },
  ];
  for (const interrupt of interruptions) {
    tap.cancel(); click(); const previous = actions;
    interrupt();
    assert.equal(capture, null);
    assert.equal(tap.pressing, false);
    assert.equal(actions, previous);
    click();
    assert.equal(actions, previous + 1);
    assert.equal(doubles, 0);
  }
  assert.ok(pans >= 1);
  tap.cancel(); click();
  click({ pointerType: 'mouse' });
  assert.equal(doubles, 0, 'mouse and touch do not pair');
  tap.cancel(); event('pointerdown', 11, 70); event('pointerup', 9, 70);
  assert.equal(misses, 0, 'no ground focus on release just outside canvas');
  tap.dispose(); click();
  assert.equal(capture, null);
});
