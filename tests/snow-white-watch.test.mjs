import { test } from 'node:test';
import assert from 'node:assert/strict';
import story from '../stories/snow-white/index.js';
import { gardenGround } from '../stories/snow-white/royal-garden-scene.js';
import { mirrorGround } from '../stories/snow-white/magic-mirror-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';
import { buildScene } from './helpers/story-checks.mjs';

checkFilms(story, {
  'royal-garden': { ground:gardenGround },
  // The Queen stays at her mirror. Follow the crown as she recoils.
  'magic-mirror': { ground:mirrorGround, hero:'Emerald crown', travel:.1 },
}, { hero:'Snow White', characters:['Snow White','The Queen'] });

function film(index, check) {
  const { scene, loader } = buildScene(story.load().sceneFactories,index);
  let frame = 0;
  scene.watch.start();
  check(name=>scene.scene.getObjectByName(name), seconds=>{
    while(frame < seconds*60) {
      scene.watch.update(1/60);
      scene.update(1/60);
      frame++;
    }
  });
  scene.reset();
  assert.equal(scene.watch.playing,false);
  loader.unload();
}

test('the princess walks up, greets the birds and gets a hop in reply',()=>{
  film(0,(find,to)=>{
    to(10); assert.ok(find('Snow White').position.z < -3);
    to(23); assert.equal(find('Snow White').position.z,0);
    assert.ok(find('Songbird flight').position.y > 1);
    to(43); assert.ok(find('Rabbit body').position.y > .1);
  });
});

test('the oracle gives way to the princess before the Queen turns away',()=>{
  film(1,(find,to)=>{
    const vision=find('Snow White mirror vision'), queen=find('The Queen');
    to(24); assert.ok(find('Mirror oracle').visible && !vision.visible);
    to(44); assert.ok(vision.visible && !find('Mirror oracle').visible);
    to(51); assert.ok(queen.rotation.y < 1.6 && vision.visible);
    to(64); assert.ok(queen.rotation.y < 1.3 && !vision.visible);
  });
});

import { forestGround } from '../stories/snow-white/huntsman-scene.js';
import { cottageGround } from '../stories/snow-white/cottage-scene.js';

checkFilms(story, {
  huntsman: { ground:forestGround },
  'little-cottage': { ground:cottageGround },
}, { hero:'Snow White', characters:['Snow White','The Huntsman'] });

test('huntsman leads, points to safety, and watches Snow White leave',()=>{
  film(2,(find,to)=>{
    const hero=find('Snow White'), guide=find('The Huntsman');
    const arm=guide.getObjectByName('leftShoulder');
    to(1); assert.ok(hero.position.z < -7 && guide.position.z < -6);
    to(20); assert.ok(hero.position.z > -.4 && guide.position.z > -.8);
    const idle=arm.quaternion.clone();
    to(43); assert.ok(arm.quaternion.angleTo(idle)>.4);
    to(54); assert.ok(hero.rotation.y < -.8);
    to(69); assert.ok(hero.position.z > 5 && guide.position.z < 0);
  });
});

test('little-cottage door opens before entry, followed by chairs, beds, sweep and rest',()=>{
  film(3,(find,to)=>{
    const hero=find('Snow White'), door=find('Cottage door hinge'), dust=find('Swept dust motes');
    to(9); assert.ok(hero.position.z > 5 && door.rotation.y===0);
    to(16); assert.ok(door.rotation.y>1.5 && hero.position.z>4);
    to(34); assert.ok(hero.position.z<0 && hero.rotation.y>1);
    to(44); assert.ok(hero.rotation.y < -1 && find('Bed quilt 7').position.y>.61);
    to(54); assert.ok(dust.visible && find('Cottage broom').position.distanceTo(hero.position)<2);
    to(65); assert.ok(!dust.visible && hero.position.y>=.15);
  });
});

import { mineGround } from '../stories/snow-white/mine-scene.js';
import { DWARFS } from '../stories/snow-white/dwarfs.js';

checkFilms(story, {
  'seven-dwarfs': { ground:mineGround, hero:'Spark' },
  'cottage-dinner': { ground:cottageGround, travel:1 },
}, { hero:'Snow White', characters:['Snow White', ...DWARFS.map(d=>d.name)] });

test('seven-dwarfs work, sort gems, roll the cart and head home',()=>{
  film(4,(find,to)=>{
    const spark=find('Spark'), cart=find('Crystal mine cart');
    const arm=find('Oak').getObjectByName('rightShoulder'), start=arm.quaternion.clone();
    to(13); assert.ok(arm.quaternion.angleTo(start)>.3 && find('oak-crystals sparks').visible);
    to(25); assert.ok(find('flint-crystals sparks').visible);
    to(35); assert.equal(cart.position.z,-.9);
    to(49); assert.ok(cart.position.z>2 && find('Cart wheel').rotation.x>10);
    to(56); assert.equal(spark.position.z,1.12);
    to(69); assert.ok(spark.position.z>4 && !find('oak-crystals sparks').visible);
  });
});

test('cottage-dinner starts standing, serves soup and brings Snow White into the dance',()=>{
  film(5,(find,to)=>{
    const hero=find('Snow White'), spoon=find('Oak spoon'), arm=find('Moss').getObjectByName('rightShoulder');
    to(2); assert.ok(!spoon.visible && !find('Cottage entrance').visible);
    to(22); assert.ok(spoon.visible && !find('Moss spoon').visible);
    const idle=arm.quaternion.clone();
    to(54); assert.ok(arm.quaternion.angleTo(idle)>.35 && hero.position.z>1.7);
    assert.equal(find('Dinner Snow White shadow').position.x,hero.position.x);
  });
});

import { workshopGround } from '../stories/snow-white/workshop-scene.js';
import { cottageGardenGround } from '../stories/snow-white/apple-scene.js';
import { POT, BASKET } from '../stories/snow-white/workshop.js';

checkFilms(story, {
  'secret-workshop': { ground:workshopGround, hero:'Magic apple stage' },
  'enchanted-apple': { ground:cottageGardenGround, hero:'Disguised Queen' },
}, { characters:['The Queen','Disguised Queen','Snow White'] });

test('secret-workshop lifts the apple, covers the disguise and lands it in the basket',()=>{
  film(6,(find,to)=>{
    const queen=find('The Queen'), traveller=find('Disguised Queen'), fruit=find('Magic apple stage');
    to(4); assert.ok(queen.visible && !traveller.visible && fruit.position.x===POT.x);
    to(27); assert.ok(fruit.position.y>1.8 && find('Apple magic halo').visible);
    to(36); assert.ok(!queen.visible && traveller.visible && find('Disguise magical swirl').visible);
    to(58); assert.ok(Math.abs(fruit.position.x-BASKET.x-.06)<.01 && !find('Disguise magical swirl').visible);
  });
});

test('enchanted-apple reaches the lips before the bite and the traveller leaves',()=>{
  film(7,(find,to)=>{
    const hero=find('Snow White'), visitor=find('Disguised Queen'), fruit=find('Enchanted apple journey');
    const bite=find('Apple bite mark'), head=hero.getObjectByName('head');
    to(1); assert.ok(visitor.position.z>4 && !bite.visible);
    to(17); assert.ok(Math.abs(visitor.position.z-.84)<.01);
    to(32.3); assert.ok(!bite.visible && fruit.position.distanceTo(head.getWorldPosition(hero.position.clone()))<.48);
    to(36); assert.ok(bite.visible && find('Sleeping spell stars').visible);
    to(45); assert.ok(Math.abs(hero.rotation.z-Math.PI/2)<.01 && Math.abs(fruit.position.x+.72)<.01);
    to(65); assert.ok(visitor.position.z>3.8 && !find('Sleeping spell stars').visible);
  });
});
