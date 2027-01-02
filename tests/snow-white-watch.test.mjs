import { test } from 'node:test';
import assert from 'node:assert/strict';
import story from '../stories/snow-white/index.js';
import { gardenGround } from '../stories/snow-white/royal-garden-scene.js';
import { mirrorGround } from '../stories/snow-white/magic-mirror-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';
import { buildScene } from './helpers/story-checks.mjs';

checkFilms(story, {
  'royal-garden': { ground:gardenGround },
  'magic-mirror': { ground:mirrorGround, hero:'The Queen' },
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

test('the princess walks past the staff, the bluebird lands on her hand and the rabbits come',()=>{
  film(0,(find,to)=>{
    const hero=find('Snow White'), hand=hero.getObjectByName('rightWrist'), bird=find('blue-songbird').getObjectByName('Songbird flight');
    const where=node=>node.getWorldPosition(hero.position.clone());
    to(21); assert.ok(hero.position.z < -5);
    to(30); assert.ok(hero.position.z > 1);
    to(42); assert.ok(where(bird).distanceTo(where(hand))<.35);
    to(58); assert.ok(find('cream-rabbit').position.distanceTo(hero.position)<2 && hero.getObjectByName('leftKnee').rotation.x>.9);
    to(74); assert.ok(find('Queen on the balcony').visible);
  });
  const { scene, loader } = buildScene(story.load().sceneFactories,0);
  scene.update(1/60); assert.equal(scene.scene.getObjectByName('Queen on the balcony').visible,false); loader.unload();
});

test('the oracle gives way to the princess before the Queen turns away and paces',()=>{
  film(1,(find,to)=>{
    const vision=find('Snow White mirror vision'), oracle=find('Mirror oracle'), queen=find('The Queen');
    to(7); assert.ok(!oracle.visible && queen.position.z < -.8);
    to(25); assert.ok(oracle.visible && !vision.visible);
    to(47); assert.ok(vision.visible && !oracle.visible);
    to(61); assert.ok(queen.rotation.y < .6 && !vision.visible);
    to(66.3); assert.ok(queen.position.x > .9);
    to(74); assert.ok(queen.position.x < -1 && queen.getObjectByName('leftShoulder').rotation.x < -1);
  });
});

import { forestGround } from '../stories/snow-white/huntsman-scene.js';
import { cottageGround } from '../stories/snow-white/cottage-scene.js';

checkFilms(story, {
  huntsman: { ground:forestGround },
  'little-cottage': { ground:cottageGround },
}, { hero:'Snow White', characters:['Snow White','The Huntsman','fawn'] });

test('huntsman stops, kneels, points to safety, and the fawn walks on beside Snow White',()=>{
  film(2,(find,to)=>{
    const hero=find('Snow White'), guide=find('The Huntsman'), arm=guide.getObjectByName('leftShoulder');
    to(1); assert.ok(hero.position.z < -8 && guide.position.z < -7);
    to(20); assert.ok(hero.position.z > -.2 && guide.position.z > -.2);
    to(46); assert.ok(guide.getObjectByName('leftKnee').rotation.x > 1);
    const idle=arm.quaternion.clone();
    to(51); assert.ok(arm.quaternion.angleTo(idle)>.4);
    to(76); assert.ok(hero.position.z > 9 && guide.position.z < 1 && find('fawn').position.distanceTo(hero.position)<2);
  });
});

test('little-cottage: she knocks, the door opens, she sweeps and sleeps in the seventh bed',()=>{
  film(3,(find,to)=>{
    const hero=find('Snow White'), door=find('Cottage door hinge'), dust=find('Swept dust motes'), front=find('Cottage facade');
    to(9); assert.ok(hero.position.z > 5 && door.rotation.y===0 && front.visible);
    to(22); assert.ok(door.rotation.y>1.5 && hero.position.z>4);
    to(31); assert.ok(!front.visible && hero.position.z<2 && hero.rotation.y>1);
    to(45); assert.ok(hero.rotation.y < -1);
    to(57); assert.ok(dust.visible && find('Cottage broom').position.distanceTo(hero.position)<2);
    to(80); assert.ok(!dust.visible && hero.position.y>1.3 && Math.abs(hero.rotation.z-Math.PI/2)<.01);
    const head=hero.getObjectByName('head').getWorldPosition(hero.position.clone()), bed=find('Bed pillow 7').getWorldPosition(hero.position.clone());
    assert.ok(head.distanceTo(bed)<.75,`head on the pillow ${head.distanceTo(bed)}`);
  });
});

import { mineGround } from '../stories/snow-white/mine-scene.js';
import { DWARFS } from '../stories/snow-white/dwarfs.js';

checkFilms(story, {
  'seven-dwarfs': { ground:mineGround, hero:'Spark' },
  'cottage-dinner': { ground:cottageGround, hero:'Spark' },
}, { hero:'Snow White', characters:['Snow White', ...DWARFS.map(d=>d.name)] });

test('seven-dwarfs work, sort gems, roll the cart and head home',()=>{
  film(4,(find,to)=>{
    const spark=find('Spark'), cart=find('Crystal mine cart');
    const arm=find('Oak').getObjectByName('rightShoulder'), start=arm.quaternion.clone();
    to(6); assert.ok(arm.quaternion.angleTo(start)>.3);
    to(45); assert.ok(find('oak-crystals sparks').visible); assert.equal(cart.position.z,-.9);
    to(54); assert.ok(cart.position.z>2 && find('Cart wheel').rotation.x>10);
    to(64); const line=DWARFS.map(d=>find(d.name).position);
    assert.ok(line.every((a,i)=>line.every((b,j)=>i===j||a.distanceTo(b)>.9)),'they march one behind the other');
    to(77); assert.ok(spark.position.z>11 && spark.position.z<13 && !find('oak-crystals sparks').visible);
  });
});

test('cottage-dinner: the dwarfs come in, find her asleep, share supper and dance',()=>{
  film(5,(find,to)=>{
    const hero=find('Snow White'), spoon=find('Oak spoon'), front=find('Cottage facade');
    to(.5); assert.ok(front.visible && find('Oak').position.z>4 && Math.abs(hero.rotation.z-Math.PI/2)<.01);
    to(10); assert.ok(!front.visible && !spoon.visible && !find('Cottage entrance').visible);
    to(24); assert.equal(hero.rotation.z,0);
    to(45); assert.ok(spoon.visible && !find('Moss spoon').visible);
    const hip=find('Moss').getObjectByName('leftHip'); let least=9,most=-9;
    for(let s=56;s<60;s+=.1){to(s);least=Math.min(least,hip.rotation.x);most=Math.max(most,hip.rotation.x);}
    assert.ok(most-least>.25 && hero.position.z>1.7);
    to(75); assert.ok(find('Spark').position.x-find('Oak').position.x>5);
  });
});

import { workshopGround } from '../stories/snow-white/workshop-scene.js';
import { cottageGardenGround } from '../stories/snow-white/apple-scene.js';
import { POT, BASKET } from '../stories/snow-white/workshop.js';

checkFilms(story, {
  'secret-workshop': { ground:workshopGround, hero:'Queen magic' },
  'enchanted-apple': { ground:cottageGardenGround, hero:'Disguised Queen' },
}, { characters:['The Queen','Disguised Queen','Snow White'] });

test('secret-workshop: the mirror tells, the apple rises, she changes and leaves with the basket',()=>{
  film(6,(find,to)=>{
    const queen=find('The Queen'), traveller=find('Disguised Queen'), fruit=find('Magic apple stage');
    to(10); assert.ok(queen.visible && !traveller.visible && find('Snow White in the hand mirror').visible && fruit.position.x===POT.x && fruit.position.y<1);
    to(32); assert.ok(fruit.position.y>1.8 && find('Apple magic halo').visible);
    to(42.8); assert.ok(!queen.visible && traveller.visible && find('Disguise magical swirl').visible);
    to(57.5); assert.ok(Math.abs(fruit.position.x-BASKET.x-.06)<.01 && !find('Disguise magical swirl').visible);
    to(66); assert.ok(!fruit.visible && traveller.getObjectByName('Woven apple basket').visible && traveller.position.z>4);
  });
});

test('enchanted-apple: Oak warns, the apple goes from hand to hand to her lips, she sinks down gently',()=>{
  film(7,(find,to)=>{
    const hero=find('Snow White'), visitor=find('Disguised Queen'), fruit=find('Enchanted apple journey');
    const bite=find('Apple bite mark'), head=hero.getObjectByName('head'), spot=hero.position.clone(), far=()=>fruit.position.distanceTo(head.getWorldPosition(spot.clone()));
    to(3); assert.ok(find('Oak').visible && !visitor.visible && hero.rotation.z===0);
    to(25); assert.ok(Math.abs(visitor.position.z-.84)<.01 && visitor.visible && !find('Oak').visible);
    let near=9; for(let t=40;t<41.4;t+=.1){to(t);near=Math.min(near,far());} assert.ok(!bite.visible && near<.48,String(near));
    to(43); assert.ok(bite.visible && find('Sleeping spell stars').visible);
    let low=9;
    const bounds=new THREE.Box3();
    for(let t=46;t<53;t+=.5){to(t);hero.updateWorldMatrix(true,true);bounds.makeEmpty();hero.traverse(n=>{if(n.isMesh&&n.material.visible!==false&&!/Ankle/.test(n.parent.name)){n.geometry.computeBoundingBox();bounds.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld));}});low=Math.min(low,bounds.min.y);}
    assert.ok(low>-.05,`stays on the quilt: ${low}`); assert.ok(Math.abs(hero.rotation.z-Math.PI/2)<.01 && Math.abs(fruit.position.x+.72)<.01);
    to(66); assert.ok(visitor.position.z<-3.8 && !find('Sleeping spell stars').visible && Math.abs(find('garden-rabbit').position.z-.12)<.1);
  });
});

import * as THREE from '../vendor/three.module.min.js';
import { clearingGround } from '../stories/snow-white/sleeping-scene.js';

checkFilms(story, {
  'sleeping-princess': { ground:clearingGround, hero:'The Prince' },
  'happily-ever-after': { ground:gardenGround },
}, { hero:'Snow White', characters:['Snow White','The Prince',...DWARFS.map(d=>d.name)] });

test('sleeping-princess: the glass appears, a night of watching, the prince comes and Oak tells him',()=>{
  film(8,(find,to)=>{
    const prince=find('The Prince'), glass=find('Glass canopy panes'), hero=find('Snow White'), oak=find('Oak'), flies=find('Vigil fireflies');
    to(.1); const far=Math.hypot(oak.position.x,oak.position.z);
    to(5); assert.ok(!prince.visible && !glass.visible && Math.hypot(oak.position.x,oak.position.z)<far-.5);
    to(10); assert.ok(glass.visible && !flies.visible && find('Glass resting place glints').visible);
    to(16); assert.ok(flies.visible); to(25); assert.ok(!flies.visible && find('vigil-rabbit').position.z<1.7);
    to(28); assert.ok(prince.visible && prince.position.z>5);
    to(41); assert.ok(Math.abs(prince.position.z-2.22)<.04 && oak.position.distanceTo(prince.position)<1.8);
    const before=prince.getObjectByName('chest').rotation.x; to(48); assert.ok(prince.getObjectByName('chest').rotation.x>before+.15);
    const arm=find('Pip').getObjectByName('rightShoulder'), q=arm.quaternion.clone();
    to(63); assert.ok(arm.quaternion.angleTo(q)>.3 && Math.abs(hero.rotation.z-Math.PI/2)<.01);
  });
});

test('happily-ever-after: a flower from every friend, the spell fades, she wakes and all dance',()=>{
  film(9,(find,to)=>{
    const hero=find('Snow White'), prince=find('The Prince'), petals=find('Celebration falling petals'), magic=find('Fading enchantment stars'), last=find('Friend flower 6');
    to(5); assert.ok(Math.abs(hero.rotation.z-Math.PI/2)<.01 && !petals.visible && !last.visible);
    hero.updateWorldMatrix(true,true);
    const bounds=new THREE.Box3();
    hero.traverse(n=>{ if(n.isMesh && n.material.visible!==false){ n.geometry.computeBoundingBox(); bounds.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld)); } });
    assert.ok(bounds.min.y>=.18 && bounds.min.y<.36,'princess rests above the cushion');
    to(14); assert.ok(last.visible); to(23); assert.ok(magic.visible && Math.abs(hero.rotation.z-Math.PI/2)<.01);
    to(33.5); assert.ok(hero.rotation.z<.01 && !magic.visible);
    to(38); assert.ok(hero.position.distanceTo(find('Oak').position)<1.3);
    to(50); assert.ok(Math.abs(prince.position.x-.77)<.03);
    const q=find('Oak').getObjectByName('leftHip').quaternion, was=q.clone(), start=hero.position.clone(); let motion=0, way=0;
    for(let i=1;i<=30;i++){to(57+i/15);motion=Math.max(motion,q.angleTo(was));way=Math.max(way,hero.position.distanceTo(start));}
    assert.ok(motion>.12 && way>.5 && petals.visible && hero.position.distanceTo(prince.position)>1.2);
  });
});
