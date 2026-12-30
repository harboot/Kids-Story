import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/leonardo/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/leonardo/music.js';
import { HILLS_POSE, HILLS_STEPS as S, TRICKS, TRICK_CINEMATICS, hillsGround } from '../stories/leonardo/hills-scene.js';
import { SHIELD_POSE, SHIELD_STEPS as SS, TRICKS as SHIELD_TRICKS, TRICK_CINEMATICS as SHIELD_CINEMATICS, shieldGround } from '../stories/leonardo/shield-scene.js';
import { ANGEL_POSE, ANGEL_STEPS as AS, TRICKS as ANGEL_TRICKS, TRICK_CINEMATICS as ANGEL_CINEMATICS, angelGround } from '../stories/leonardo/angel-scene.js';
import { BALL_POSE, BALL_STEPS as BS, TRICKS as BALL_TRICKS, TRICK_CINEMATICS as BALL_CINEMATICS, ballGround } from '../stories/leonardo/ball-scene.js';
import { HORSE_POSE, HORSE_STEPS as GS, TRICKS as HORSE_TRICKS, TRICK_CINEMATICS as HORSE_CINEMATICS, horseGround } from '../stories/leonardo/horse-scene.js';
import { SUPPER_POSE, SUPPER_STEPS as LS, TRICKS as SUPPER_TRICKS, TRICK_CINEMATICS as SUPPER_CINEMATICS, supperGround } from '../stories/leonardo/supper-scene.js';
import { NOTEBOOKS_POSE, NOTEBOOKS_STEPS as NS, TRICKS as NOTE_TRICKS, TRICK_CINEMATICS as NOTE_CINEMATICS, notebooksGround } from '../stories/leonardo/notebooks-scene.js';
import { SMILE_POSE, SMILE_STEPS as MS, TRICKS as SMILE_TRICKS, TRICK_CINEMATICS as SMILE_CINEMATICS, smileGround } from '../stories/leonardo/smile-scene.js';
import { GREAT_BIRD_POSE, GREAT_BIRD_STEPS as GB, TRICKS as BIRD_TRICKS, TRICK_CINEMATICS as BIRD_CINEMATICS, greatBirdGround } from '../stories/leonardo/great-bird-scene.js';
import { LION_POSE, LION_STEPS as LN, TRICKS as LION_TRICKS, TRICK_CINEMATICS as LION_CINEMATICS, lionGround } from '../stories/leonardo/lion-scene.js';
import { ROOM } from '../stories/leonardo/studio.js';
import { WORKSHOP } from '../stories/leonardo/workshop.js';
import { HALL } from '../stories/leonardo/refectory.js';
import { STUDY } from '../stories/leonardo/study.js';
import * as THREE from '../vendor/three.module.min.js';
import { AR_CYCLE, AR_SCALE, createLeonardoAR } from '../stories/leonardo/ar-adapter.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, measurePlace, checkBandMusic, checkMergeSafety, checkScaleAndTempo, measureScene } from './helpers/story-checks.mjs';

// "Leonardo da Vinci: Painter and Inventor" (stories/leonardo/SCENES.md).
checkScaleAndTempo(story, { retap: true, main: { hills: 'leonardo', shield: 'painter', angel: 'apprentice', ball: 'apprentice', horse: 'maestro', supper: 'maestro', notebooks: 'maestro', smile: 'maestro', 'great-bird': 'maestro', lion: 'elder' }, scenery: /^(antonio|francesco|rico|kite|basket|butterflies|hen|sheep|olive|bench|mill|fish|tower|sun|piero|shield|table|jar|bat|candle|chest|cat|curtain|verrocchio|lorenzo|painting|grinding|statue|dog|eggs|bell|pigeon|clay|marco|nina|ball|crane|gears|paolo|giant|steed|ladder|drawings|matteo|prior|paint|notebook|mirror|woodpecker|basin|lisa|musician|jester|cat|boat|cage|wing|paper|king|lion|memories)$/ });
checkMergeSafety(story);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
for (const scale of [1, PORTRAIT_SCALE]) test(`hills: the cameras clear the trees, the mill and everybody (scale ${scale})`, () => {
  for (const plan of Object.values(TRICK_CINEMATICS)) assertCameraClear(plan, hillsGround, 30, scale, HILLS_POSE);
});

function open(index = 0) {
  const { loader, scene } = buildScene(story.load().sceneFactories, index), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); }, film(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } } };
}

test('hills: a story about a great person; Leonardo runs up to watch the kite; twice', () => {
  assert.equal(storyMetadata.leonardo.category, 'people');
  const b = open(), boy = b.find('Leonardo');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(.1); assert.ok(boy.position.x < -6, 'he starts by the bench');
    b.film(69.8); b.scene.reset();
    assert.ok(Math.hypot(boy.position.x, boy.position.z) < .02 && !b.find('Little book').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('hills: flying, drawing and the butterflies take turns, and everything is put away', () => {
  const b = open(), hero = b.target('leonardo');
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film');
  b.scene.reset();
  for (const name of [...TRICKS.order, TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), TRICK_CINEMATICS[name]); hero.onTap({}); b.run(4);
    assert.equal(b.find('Drawn bird').visible, name === 'draw', name);
    assert.equal(hero.cinematic(), null, 'a tap meanwhile does not start the next one');
    b.run(TRICKS[name].end - 4 + .1); assert.ok(!b.find('Drawn bird').visible && !b.find('Little book').visible, `${name}: put away`);
    b.run(1);
  }
  b.loader.unload();
});

test('hills: within the phone budget', () => {
  const b = open(), cost = measureScene(b.scene.scene);
  assert.ok(cost.meshes <= 700 && cost.triangles <= 500000, JSON.stringify(cost));
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`shield: the cameras clear the walls, the easel and everybody (scale ${scale})`, () => {
  for (const plan of Object.values(SHIELD_CINEMATICS)) assertCameraClear(plan, shieldGround, 20, scale, SHIELD_POSE);
});

test('indoor scenes: the rooms have a ceiling that the camera never reaches, and no city outside', async () => {
  const { createSceneOrbit } = await import('../core/scene-orbit.js');
  for (const [pose, room] of [[SHIELD_POSE, ROOM], [ANGEL_POSE, WORKSHOP], [SUPPER_POSE, HALL], [NOTEBOOKS_POSE, STUDY]]) {
    const orbit = createSceneOrbit(pose); orbit.setDistanceScale(1.45);
    orbit.drag(0, 100, 1000, 100); orbit.update(1 / 60); // tilted up as far as it goes
    for (const turn of [-2, 1, 1]) { orbit.nudge(turn * pose.turnLimit); const [x, y, z] = orbit.pose().position; assert.ok(y < room.height - .5 && Math.abs(x) < room.half - .5 && z < room.front, `camera at ${x}, ${y}, ${z}`); }
  }
  for (const index of [1, 2, 5, 6]) { const b = open(index); assert.ok(measurePlace(b.scene.scene).around < 10000, 'only what the windows show'); b.loader.unload(); }
});

test('shield: Father comes in, jumps, and the room settles; twice', () => {
  const b = open(1), boy = b.find('Leonardo'), father = b.find('Father Piero');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(.1); assert.ok(!father.visible, 'Father is not there yet');
    b.film(69.8); b.scene.reset();
    assert.ok(father.visible && Math.hypot(boy.position.x, boy.position.z) < .02 && !b.find('Paint brush').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('shield: the roar, painting and the colours take turns, and everything is put away', () => {
  const b = open(1), hero = b.target('painter');
  b.scene.watch.start(); b.scene.reset();
  for (const name of [...SHIELD_TRICKS.order, SHIELD_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), SHIELD_CINEMATICS[name]); hero.onTap({}); b.run(3);
    assert.equal(b.find('Colour blob').visible, name === 'colours', name);
    b.run(SHIELD_TRICKS[name].end - 3 + .1); assert.ok(!b.find('Colour blob').visible && !b.find('Paint brush').visible, `${name}: put away`);
    b.run(1);
  }
  b.loader.unload();
});

test('shield: within the phone budget', () => {
  const b = open(1), cost = measureScene(b.scene.scene);
  assert.ok(cost.meshes <= 700 && cost.triangles <= 500000, JSON.stringify(cost));
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`angel: the cameras clear the walls, the easel and everybody (scale ${scale})`, () => {
  for (const plan of Object.values(ANGEL_CINEMATICS)) assertCameraClear(plan, angelGround, 20, scale, ANGEL_POSE);
});

test('angel: the angel is painted and the others come to look; twice', () => {
  const b = open(2), boy = b.find('Leonardo'), master = b.find('Master Verrocchio'), head = b.find('Angel head');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(.5); assert.ok(head.scale.x < .1 && master.position.x < -6, 'the angel is not painted yet, the master is at work');
    b.film(69.4); b.scene.reset();
    assert.ok(head.scale.x > .99 && master.position.x > -3 && Math.hypot(boy.position.x, boy.position.z) < .02 && !b.find('Paint brush').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('angel: the shining angel, painting and the feathers take turns, and everything is put away', () => {
  const b = open(2), hero = b.target('apprentice');
  b.scene.watch.start(); b.scene.reset();
  for (const name of [...ANGEL_TRICKS.order, ANGEL_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), ANGEL_CINEMATICS[name]); hero.onTap({}); b.run(3);
    assert.equal(b.find('Feather').visible, name === 'feathers', name);
    b.run(ANGEL_TRICKS[name].end - 3 + .1); assert.ok(!b.find('Feather').visible && !b.find('Paint brush').visible, `${name}: put away`);
    b.run(1);
  }
  b.loader.unload();
});

test('angel: within the phone budget', () => {
  const b = open(2), cost = measureScene(b.scene.scene);
  assert.ok(cost.meshes <= 700 && cost.triangles <= 500000, JSON.stringify(cost));
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`ball: the cameras clear the cathedral, the houses and everybody (scale ${scale})`, () => {
  for (const plan of Object.values(BALL_CINEMATICS)) assertCameraClear(plan, ballGround, 30, scale, BALL_POSE);
});

test('ball: the golden ball goes up onto the dome and everybody is back in place; twice', () => {
  const b = open(3), ball = b.find('Golden ball'), marco = b.find('Marco');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(.5); assert.ok(ball.position.y < 2, 'it starts in the square');
    const x = marco.position.x, z = marco.position.z;
    b.film(69.4); b.scene.reset();
    assert.ok(ball.position.y > 10.5 && ball.position.z < -13 && !b.find('Ball rope').visible, 'it sits on the lantern');
    assert.ok(Math.hypot(marco.position.x - x, marco.position.z - z) < .05 && !b.find('Sketch book').visible && !b.find('Machine drawing').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('ball: hoisting, the drawing and the bell take turns, and everything is put away', () => {
  const b = open(3), hero = b.target('apprentice'), ball = b.find('Golden ball');
  b.scene.watch.start(); b.scene.reset();
  for (const name of [...BALL_TRICKS.order, BALL_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), BALL_CINEMATICS[name]); hero.onTap({}); b.run(3.2);
    assert.equal(ball.position.y < 9, name === 'hoist', name);
    assert.equal(b.find('Machine drawing').visible, name === 'machine', name);
    b.run(BALL_TRICKS[name].end - 3.2 + .1);
    assert.ok(ball.position.y > 10.5 && !b.find('Machine drawing').visible, `${name}: put away`);
    b.run(1);
  }
  b.loader.unload();
});

test('ball: within the phone budget', () => {
  const b = open(3), cost = measureScene(b.scene.scene);
  assert.ok(cost.meshes <= 700 && cost.triangles <= 500000, JSON.stringify(cost));
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`horse: the cameras clear the walls, the horses and everybody (scale ${scale})`, () => {
  for (const plan of Object.values(HORSE_CINEMATICS)) assertCameraClear(plan, horseGround, 30, scale, HORSE_POSE);
});

test('horse: the clay horse gets its head, the children come and everybody is in place; twice', () => {
  const b = open(4), man = b.find('Leonardo'), nina = b.find('Nina');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(.5); assert.ok(b.find('Head frame').visible && nina.position.x < -6, 'the horse is not finished, the children are away');
    b.film(69.4); b.scene.reset();
    assert.ok(!b.find('Head frame').visible && nina.position.x > -4 && Math.hypot(man.position.x, man.position.z) < .02);
    assert.ok(!b.find('Sketch book').visible && !b.find('Horse drawing').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('horse: drawing, the living horse and the children take turns, and everything is put away', () => {
  const b = open(4), hero = b.target('maestro'), nina = b.find('Nina');
  b.scene.watch.start(); b.scene.reset();
  const home = { x: nina.position.x, z: nina.position.z };
  for (const name of [...HORSE_TRICKS.order, HORSE_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), HORSE_CINEMATICS[name]); hero.onTap({}); b.run(3);
    assert.equal(b.find('Horse drawing').visible, name === 'study', name);
    assert.equal(Math.hypot(nina.position.x - home.x, nina.position.z - home.z) > .5, name === 'children', name);
    b.run(HORSE_TRICKS[name].end - 3 + .1);
    assert.ok(Math.hypot(nina.position.x - home.x, nina.position.z - home.z) < .05 && !b.find('Horse drawing').visible, `${name}: put away`);
    b.run(1);
  }
  b.loader.unload();
});

test('horse: within the phone budget', () => {
  const b = open(4), cost = measureScene(b.scene.scene);
  assert.ok(cost.meshes <= 700 && cost.triangles <= 500000, JSON.stringify(cost));
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`supper: the cameras clear the walls, the scaffold and everybody (scale ${scale})`, () => {
  for (const plan of Object.values(SUPPER_CINEMATICS)) assertCameraClear(plan, supperGround, 25, scale, SUPPER_POSE);
});

test('supper: he paints on the scaffold, comes down, and the picture is finished; twice', () => {
  const b = open(5), man = b.find('Leonardo'), prior = b.find('Father Prior');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(.5); assert.ok(man.position.y > 1.1 && prior.position.x > 6 && !b.find('Painted friends far right').visible);
    b.film(69.4); b.scene.reset();
    assert.ok(Math.abs(man.position.y) < .01 && Math.hypot(man.position.x, man.position.z) < .02 && prior.position.x < 3);
    assert.ok(b.find('Painted friends far right').visible && !b.find('Paint brush').visible && !b.find('Candle flame').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('supper: thinking, painting and a whole day take turns, and everything is put away', () => {
  const b = open(5), hero = b.target('maestro'), sky = b.scene.scene.background;
  b.scene.watch.start(); b.scene.reset();
  const rest = sky.getHex();
  for (const name of [...SUPPER_TRICKS.order, SUPPER_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), SUPPER_CINEMATICS[name]); hero.onTap({}); b.run(2);
    assert.equal(sky.getHex() !== rest, name === 'day', name);
    assert.equal(b.find('Paint brush').visible, name === 'paint', name);
    b.run(SUPPER_TRICKS[name].end - 2 + .1);
    assert.ok(sky.getHex() === rest && !b.find('Paint brush').visible, `${name}: put away`);
    b.run(1);
  }
  b.loader.unload();
});

test('supper: within the phone budget', () => {
  const b = open(5), cost = measureScene(b.scene.scene);
  assert.ok(cost.meshes <= 700 && cost.triangles <= 500000, JSON.stringify(cost));
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`notebooks: the cameras clear the walls, the book and the glass (scale ${scale})`, () => {
  for (const plan of Object.values(NOTE_CINEMATICS)) assertCameraClear(plan, notebooksGround, 25, scale, NOTEBOOKS_POSE);
});

test('notebooks: the page fills, the glass reads it and he steps to the front; twice', () => {
  const b = open(6), man = b.find('Leonardo'), line = b.find('Written line');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(.5); assert.ok(!line.visible && !b.find('Ink letter').visible);
    b.film(69.4); b.scene.reset();
    assert.ok(line.visible && Math.hypot(man.position.x, man.position.z) < .02);
    assert.ok(!b.find('Quill').visible && !b.find('Question mark').visible && !b.find('Mirror writing').children.some(c => c.visible));
    b.scene.reset();
  }
  b.loader.unload();
});

test('notebooks: the glass, the wheels and the questions take turns, and everything is put away', () => {
  const b = open(6), hero = b.target('maestro'), reads = () => b.find('Mirror writing').children.some(c => c.visible);
  b.scene.watch.start(); b.scene.reset();
  for (const name of [...NOTE_TRICKS.order, NOTE_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), NOTE_CINEMATICS[name]); hero.onTap({}); b.run(3);
    assert.equal(reads(), name === 'mirror', name);
    assert.equal(b.find('Quill').visible, name === 'wheels', name);
    assert.equal(b.find('Question mark').visible, name === 'why', name);
    b.run(NOTE_TRICKS[name].end - 3 + .1);
    assert.ok(!reads() && !b.find('Quill').visible && !b.find('Question mark').visible, `${name}: put away`);
    b.run(1);
  }
  b.loader.unload();
});

test('notebooks: within the phone budget', () => {
  const b = open(6), cost = measureScene(b.scene.scene);
  assert.ok(cost.meshes <= 700 && cost.triangles <= 500000, JSON.stringify(cost));
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`smile: the cameras clear the loggia, the easel and everybody (scale ${scale})`, () => {
  for (const plan of Object.values(SMILE_CINEMATICS)) assertCameraClear(plan, smileGround, 25, scale, SMILE_POSE);
});

test('left-handed: the brush, the quill and the bird are in his left hand', () => {
  for (const [index, name] of [[1, 'Paint brush'], [2, 'Paint brush'], [5, 'Paint brush'], [6, 'Quill'], [7, 'Paint brush']]) {
    const b = open(index); let at = b.find(name); while (at && at.name !== 'leftWrist') at = at.parent;
    assert.ok(at, `scene ${index + 1}`); b.loader.unload();
  }
  const b = open(8), bird = b.find('Hand bird'), wrist = b.find('leftWrist'), there = new THREE.Vector3();
  b.scene.watch.start(); b.film(.5); assert.ok(!bird.visible);
  b.film(18.9); b.scene.scene.updateMatrixWorld(true);
  assert.ok(bird.visible && bird.position.distanceTo(wrist.getWorldPosition(there)) < .2, 'it sits on his left hand');
  b.film(4); assert.ok(bird.position.distanceTo(wrist.getWorldPosition(there)) > .4, 'it flies away');
  b.film(46.5); assert.ok(!bird.visible);
  b.loader.unload();
});

test('smile: she is painted and Leonardo steps to the front; twice', () => {
  const b = open(7), man = b.find('Leonardo'), face = b.find('Painted face');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(.5); assert.ok(!face.visible);
    b.film(69.4); b.scene.reset();
    assert.ok(face.visible && Math.hypot(man.position.x, man.position.z) < .02 && b.find('Painted smile').scale.x < 1.01);
    assert.ok(!b.find('Paint brush').visible && !b.find('Juggling ball').visible && !b.find('Music note').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('smile: the smile, the song and the juggling take turns, and everything is put away', () => {
  const b = open(7), hero = b.target('maestro'), mouth = b.find('Painted smile');
  b.scene.watch.start(); b.scene.reset();
  for (const name of [...SMILE_TRICKS.order, SMILE_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), SMILE_CINEMATICS[name]); hero.onTap({}); b.run(3);
    assert.equal(mouth.scale.x > 1.3, name === 'smile', name);
    assert.equal(b.find('Music note').visible, name === 'music', name);
    assert.equal(b.find('Juggling ball').visible, name === 'juggle', name);
    b.run(SMILE_TRICKS[name].end - 3 + .1);
    assert.ok(mouth.scale.x < 1.01 && !b.find('Music note').visible && !b.find('Juggling ball').visible, `${name}: put away`);
    b.run(1);
  }
  b.loader.unload();
});

test('smile: within the phone budget', () => {
  const b = open(7), cost = measureScene(b.scene.scene);
  assert.ok(cost.meshes <= 700 && cost.triangles <= 500000, JSON.stringify(cost));
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`great-bird: the cameras clear the hill and everything on it (scale ${scale})`, () => {
  for (const plan of Object.values(BIRD_CINEMATICS)) assertCameraClear(plan, greatBirdGround, 45, scale, GREAT_BIRD_POSE);
});

test('great-bird: the birds leave the cage and Leonardo comes back to the front; twice', () => {
  const b = open(8), man = b.find('Leonardo'), bird = b.find('Little bird');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(.5); assert.ok(bird.position.y < 1.6, 'still in the cage');
    b.film(69.4); b.scene.reset();
    assert.ok(bird.position.y > 3 && Math.hypot(man.position.x, man.position.z) < .02);
    assert.ok(!b.find('Sketch book').visible && !b.find('Wing drawing').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('great-bird: the birds, the wing and the bird of prey take turns, and everything is put away', () => {
  const b = open(8), hero = b.target('maestro'), bird = b.find('Little bird'), prey = b.find('Kite bird');
  b.scene.watch.start(); b.scene.reset();
  for (const name of [...BIRD_TRICKS.order, BIRD_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), BIRD_CINEMATICS[name]); hero.onTap({}); b.run(3);
    assert.equal(bird.position.y < 3, name === 'birds', name);
    assert.equal(b.find('Wing drawing').visible, name === 'wings', name);
    assert.equal(prey.position.y < 4.5, name === 'soar', name);
    b.run(BIRD_TRICKS[name].end - 3 + .1);
    assert.ok(bird.position.y > 3 && !b.find('Wing drawing').visible && prey.position.y > 6, `${name}: put away`);
    b.run(1);
  }
  b.loader.unload();
});

test('great-bird: within the phone budget', () => {
  const b = open(8), cost = measureScene(b.scene.scene);
  assert.ok(cost.meshes <= 700 && cost.triangles <= 500000, JSON.stringify(cost));
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`lion: the cameras clear the house, the lanterns and the lion (scale ${scale})`, () => {
  for (const plan of Object.values(LION_CINEMATICS)) assertCameraClear(plan, lionGround, 30, scale, LION_POSE);
});

test('lion: it walks up, opens full of lilies and the memories shine; twice', () => {
  const b = open(9), lion = b.find('Clockwork lion'), lily = b.find('Lily'), bird = b.find('Memory bird');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(.5); assert.ok(lion.position.x < -5 && !lily.visible && !bird.visible);
    b.film(69.4); b.scene.reset();
    assert.ok(lion.position.x > -2.4 && lily.visible && bird.visible && !b.find('Petal').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('lion: the walk, the petals and the memories take turns, and everything is put away', () => {
  const b = open(9), hero = b.target('elder'), lion = b.find('Clockwork lion'), lily = b.find('Lily');
  b.scene.watch.start(); b.scene.reset();
  for (const name of [...LION_TRICKS.order, LION_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), LION_CINEMATICS[name]); hero.onTap({}); b.run(2.5);
    assert.equal(lion.position.x < -3, name === 'lion', name);
    assert.equal(b.find('Petal').visible, name === 'flowers', name);
    b.run(LION_TRICKS[name].end - 2.5 + .1);
    assert.ok(lion.position.x > -2.4 && lily.visible && !b.find('Petal').visible, `${name}: put away`);
    b.run(3);
  }
  b.loader.unload();
});

test('lion: within the phone budget', () => {
  const b = open(9), cost = measureScene(b.scene.scene);
  assert.ok(cost.meshes <= 700 && cost.triangles <= 500000, JSON.stringify(cost));
  b.loader.unload();
});

test('AR: Leonardo sits and paints at his easel, waves, and she smiles; nothing else', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  const { object, update } = createLeonardoAR({ THREE }), find = name => object.getObjectByName(name);
  assert.deepEqual(find('AR world').children.map(child => child.name).sort(), ['AR chair', 'Leonardo', 'Portrait']);
  const wrist = () => { object.updateMatrixWorld(true); return find('AR brush').getWorldPosition(new THREE.Vector3()); };
  let smiles = 0, widest = 0, lowest = Infinity, last = wrist();
  for (let i = 0; i < AR_CYCLE * 2 * 30; i++) {
    update(1 / 30);
    const now = wrist(); assert.ok(now.distanceTo(last) < .06, 'the brush never jumps'); last = now;
    smiles = Math.max(smiles, find('Painted smile').scale.x);
    if (i % 15) continue;
    const box = new THREE.Box3().setFromObject(find('AR world'), true);
    widest = Math.max(widest, box.max.x, -box.min.x, box.max.z, -box.min.z); lowest = Math.min(lowest, box.min.y);
  }
  assert.ok(smiles > 1.6, 'her smile widens');
  assert.ok(widest < .75, `stays within ${widest.toFixed(2)} m of its spot`);
  assert.ok(lowest > -.06, 'nothing under the floor');
  assert.ok(Math.abs(object.scale.x - AR_SCALE) < 1e-9);
});


test('Leonardo hills and shield Watch integration', () => {
  for (const [index, id] of [[0, 'leonardo'], [1, 'painter']]) {
    const b = open(index), film = b.scene.watch, hero = b.target(id);
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    b.scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    b.loader.unload();
  }
});


test('Leonardo angel and ball Watch integration', () => {
  for (const index of [2, 3]) {
    const b = open(index), film = b.scene.watch, hero = b.target('apprentice');
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    b.scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    b.loader.unload();
  }
});


test('Leonardo horse and supper Watch integration', () => {
  for (const index of [4, 5]) {
    const b = open(index), film = b.scene.watch, hero = b.target('maestro');
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    b.scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    b.loader.unload();
  }
});


test('Leonardo notebooks and smile Watch integration', () => {
  for (const index of [6, 7]) {
    const b = open(index), film = b.scene.watch, hero = b.target('maestro');
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    b.scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    b.loader.unload();
  }
});


test('Leonardo great bird and lion Watch integration', () => {
  for (const [index, id] of [[8, 'maestro'], [9, 'elder']]) {
    const b = open(index), film = b.scene.watch, hero = b.target(id);
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    b.scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    b.loader.unload();
  }
});
