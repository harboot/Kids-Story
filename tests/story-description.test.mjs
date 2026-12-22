import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStoryDescription} from '../core/story-description.js';
import {TRICERATOPS_FACTS,STEGOSAURUS_FACTS,VELOCIRAPTOR_FACTS,ANKYLOSAURUS_FACTS,PARASAUROLOPHUS_FACTS,DILOPHOSAURUS_FACTS,BRACHIOSAURUS_FACTS,SPINOSAURUS_FACTS,TYRANNOSAURUS_FACTS,ARGENTINOSAURUS_FACTS} from '../stories/dinosaur-world/metadata.js';

function element() {
  const events={};
  return {textContent:'',hidden:false,addEventListener(name,fn){events[name]=fn;},click(){events.click?.();}};
}
test('ordinary stories hide description arrows; dinosaur pages wrap both directions',()=>{
  const text=element(),controls=element(),previous=element(),next=element(),counter=element();
  const pager=createStoryDescription({text,controls,previous,next,counter});
  pager.setScene('Ordinary story');
  assert.equal(controls.hidden,true);
  next.click();assert.equal(text.textContent,'Ordinary story');
  pager.setScene('Explore Triceratops',TRICERATOPS_FACTS);
  assert.equal(controls.hidden,false);assert.equal(counter.textContent,'Explore · 1/8');
  previous.click();assert.equal(counter.textContent,'Life & Fossils · 8/8');
  next.click();assert.equal(text.textContent,'Explore Triceratops');
  next.click();assert.equal(text.textContent,TRICERATOPS_FACTS[0].text);
  pager.setScene('Next dinosaur', [{title:'Food',text:'Plants'}]);
  assert.equal(counter.textContent,'Explore · 1/2');
  assert.equal(text.textContent,'Next dinosaur');
  pager.setScene('Other story');assert.equal(controls.hidden,true);
  assert.equal(counter.textContent,'');
});
test('every dinosaur fact page has a short title and child-friendly length',()=>{
  assert.equal(TRICERATOPS_FACTS.length,7);
  assert.equal(STEGOSAURUS_FACTS.length,7);
  assert.equal(VELOCIRAPTOR_FACTS.length,7);
  assert.equal(ANKYLOSAURUS_FACTS.length,7);
  assert.equal(PARASAUROLOPHUS_FACTS.length,7);
  assert.equal(DILOPHOSAURUS_FACTS.length,7);
  assert.equal(BRACHIOSAURUS_FACTS.length,7);
  assert.equal(SPINOSAURUS_FACTS.length,7);
  assert.equal(TYRANNOSAURUS_FACTS.length,7);
  assert.equal(ARGENTINOSAURUS_FACTS.length,7);
  for(const page of [...TRICERATOPS_FACTS,...STEGOSAURUS_FACTS,...VELOCIRAPTOR_FACTS,...ANKYLOSAURUS_FACTS,...PARASAUROLOPHUS_FACTS,...DILOPHOSAURUS_FACTS,...BRACHIOSAURUS_FACTS,...SPINOSAURUS_FACTS,...TYRANNOSAURUS_FACTS,...ARGENTINOSAURUS_FACTS]){assert.ok(page.title.length>0&&page.text.length>0&&page.text.length<=180);}
});
