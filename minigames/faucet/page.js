import * as THREE from '../../vendor/three.module.min.js';
import { initLanguage, translatePage, t } from '../../core/i18n.js';
import { createRenderLoop } from '../../core/render-loop.js';
import { configureStoryRenderer, nativeAntialias } from '../../core/render-profile.js';
import { createFaucetGame, ROUND_SECONDS, STARS } from './game.js';
import { buildFaucetScene } from './scene.js';
import { createFaucetAudio } from './audio.js';
import { applyPose, createCinema, createPush, FOV } from '../shared/cinema.js';
import { createStars } from '../shared/stars.js';
import { DEMO, demoAt, FILMS, handAt, poses, TAP_PUSH, TAPS } from './cinema.js';

initLanguage();translatePage(document);
document.title=t('faucet.title')+' | HARBOOT';
const $=id=>document.getElementById(id);
const canvas=$('picture'), game=$('game'), cover=$('cover'), start=$('start'), timer=$('timer'), fill=$('fill'), gauge=$('gauge');
const state=createFaucetGame();
const sound=$('sound');
const audio=createFaucetAudio({onChange:updateSound});
let lost=false;
function updateSound(){
  const words=t(audio.muted?'sound.unmute':'sound.mute');
  sound.setAttribute('aria-pressed',String(audio.muted));sound.setAttribute('aria-label',words);sound.title=words;
}
sound.addEventListener('click',()=>audio.toggle());updateSound();
function fail(){
  lost=true;cover.hidden=false;$('how').hidden=true;$('skip').hidden=true;$('hand').hidden=true;$('medal').textContent='💧';
  $('heading').textContent=t('faucet.title');$('message').textContent=t('display.failed');
  start.disabled=true;audio.quiet();
}
try {
  const renderer=new THREE.WebGLRenderer({canvas,antialias:nativeAntialias({touch:matchMedia('(pointer:coarse)').matches,nativeRatio:devicePixelRatio,width:canvas.clientWidth,height:canvas.clientHeight,memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency}),powerPreference:'high-performance'});
  configureStoryRenderer(THREE,renderer);
  // Static architecture shadow map. Faucet handle rotation needs no shadow
  // refresh; water effects never cast shadows.
  const {scene,faucets,reset,update,effect}=buildFaucetScene(THREE);
  renderer.shadowMap.needsUpdate=true;
  const camera=new THREE.PerspectiveCamera(FOV,1,.5,220),hand=$('hand'),count=$('count'),caption=$('watch-caption'),skip=$('skip');
  const calm=matchMedia('(prefers-reduced-motion:reduce)');
  // What the scene draws: the game itself, or the water and faucets of a film.
  const show={water:.08,levels:[0,0,0,0]};
  let ending=null;
  const cinema=createCinema(camera,{films:FILMS,poses,calm:()=>calm.matches,
    onCaption(key){caption.hidden=!key;if(key)caption.textContent=t(key);},
    onCue(name){
      if(name==='shut')show.levels.fill(0);
      audio.play(name);effect(name);
    },
    onEnd(kind){
      skip.hidden=true;hand.hidden=true;
      if(kind==='intro')begin();
      else if(kind==='won'||kind==='lost'){ending={kind,time:cinema.time};showResult();}
    }});
  const stars=createStars({name:'faucet',goals:STARS,onStar(){audio.play('sparkle');effect('sparkle');}});
  const push=createPush({amount:TAP_PUSH,calm:()=>calm.matches}),playSpot=new THREE.Vector3();
  const buttons=faucets.map((f,i)=>{
    const el=document.createElement('button');el.type='button';el.className='target';
    el.setAttribute('aria-label',t('faucet.target',{number:i+1}));el.disabled=true;
    el.addEventListener('click',()=>{if(state.tap(i)){tapSound(state.levels[i]);push.to(f.anchor,playSpot);syncHud();}});
    $('targets').append(el);return el;
  });
  // Three taps climb a small scale; the last faucet lets the sink run empty.
  function tapSound(level){
    audio.play(['closed','turn2','turn1'][level]);
    if(!state.levels.some(Boolean)&&state.water>.2)audio.play('drain');
  }
  const heard=[0,0,0,0];let warned=false;
  function gameSound(){
    state.levels.forEach((level,i)=>{if(level&&!heard[i])audio.play('open');heard[i]=level;});
    if(state.water>=.78&&!warned){warned=true;audio.play('warning');}else if(state.water<.6)warned=false;
    audio.water(state.levels,state.water,state.spilling?1:0);
  }
  const p=new THREE.Vector3();
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const aspect=w/h;
    camera.aspect=aspect;camera.updateProjectionMatrix();
    renderer.setDrawingBufferSize(w,h,Math.min(devicePixelRatio||1,1.5));
    placeTargets();
    cinema.frame(aspect);placeHand();
    if(!document.hidden&&!lost)renderer.render(scene,camera);
  }
  // Tap areas belong to the playing pose, whatever a film shows right now, and follow the
  // faucets while a tap holds the camera closer. Leaves the camera there.
  function placeTargets(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    applyPose(camera,poses(camera.aspect).play);playSpot.copy(camera.position);
    camera.position.add(push.offset);camera.updateMatrixWorld();
    for(let i=0;i<buttons.length;i++){
      const px=h/(2*Math.tan(FOV*Math.PI/360)*camera.position.distanceTo(faucets[i].anchor));
      p.copy(faucets[i].anchor).project(camera);
      Object.assign(buttons[i].style,{left:((p.x*.5+.5)*w)+'px',top:((.5-p.y*.5)*h)+'px',
        width:(2.20*px)+'px',height:(2.90*px)+'px'});
    }
  }
  function placeHand(){
    const state=cinema.kind==='intro'?handAt(cinema.time):null;
    hand.hidden=!state?.visible;if(hand.hidden)return;
    const {x,y}=p.copy(faucets[DEMO].knob.position).project(camera);
    hand.style.left=((x*.5+.5)*canvas.clientWidth)+'px';hand.style.top=((.5-y*.5)*canvas.clientHeight)+'px';
    hand.style.setProperty('--press',state.press.toFixed(3));
    const label=state.count===TAPS.length&&cinema.time>TAPS.at(-1)+.35?'✓':state.count?String(state.count):'';
    if(count.textContent!==label){count.textContent=label;count.hidden=!label;count.style.animation='none';void count.offsetWidth;count.style.animation='';}
  }
  function syncHud(){
    const secs=Math.ceil(ROUND_SECONDS-state.time),percent=Math.round(state.water*100);
    if(timer.textContent!==String(secs))timer.textContent=String(secs);
    if(gauge.getAttribute('aria-valuenow')!==String(percent)){fill.style.width=percent+'%';gauge.setAttribute('aria-valuenow',percent);}
    stars.show(state.stopped);
    if(game.dataset.danger!==String(percent>=78))game.dataset.danger=String(percent>=78);
    for(let i=0;i<4;i++){
      const disabled=state.state!=='playing'||state.levels[i]===0;
      if(buttons[i].disabled!==disabled)buttons[i].disabled=disabled;
      if(buttons[i].dataset.level!==String(state.levels[i])){buttons[i].dataset.level=String(state.levels[i]);buttons[i].setAttribute('aria-label',t('faucet.target',{number:i+1})+' · '+state.levels[i]);}
    }
  }
  // The game is over: its last water and faucets play on in the closing film.
  function result(){
    push.release();syncHud();show.water=state.water;show.levels=[...state.levels];
    // The film of a lost game needs running water, also when the last faucet was just shut.
    if(state.state==='lost'&&!show.levels.some(Boolean))show.levels=[0,3,3,0];
    film(state.state);
  }
  function film(kind){
    audio.duck(kind!=='back');
    ending=null;game.dataset.phase=kind;cover.hidden=true;skip.hidden=kind==='back';cinema.play(kind);
  }
  function begin(){
    state.start();reset();ending=null;game.dataset.phase='play';heard.fill(0);warned=false;audio.duck(false);syncHud();
  }
  function showResult(){
    cover.hidden=false;cover.dataset.result=state.state;$('how').hidden=false;
    stars.result(state.stopped);
    $('action').textContent=t('minigame.replay');$('start-icon').src='../../assets/icons/navigation/replay.webp';
    start.disabled=false;start.focus({preventScroll:true});audio.quiet();
  }
  // The same on-screen layout works on both portrait and landscape displays.
  // Use core's display-aligned loop and pause the challenge while hidden.
  const loop=createRenderLoop({
    rate:()=>!document.hidden&&!lost&&(state.state==='playing'||cinema.kind)?60:0,
    frame(stamp,dt){
      if(cinema.kind){
        const kind=cinema.kind;cinema.update(dt);
        if(kind==='intro'&&cinema.kind){const demo=demoAt(cinema.time);show.water=demo.water;show.levels[DEMO]=demo.level;audio.water(show.levels,show.water);placeHand();}
        // After a win the last water runs away, but the duck keeps a little.
        if(kind==='won'){show.levels.fill(0);show.water=Math.max(Math.min(show.water,.2),show.water-.16*dt);audio.quiet();}
        if(kind==='lost')show.water=Math.min(1,show.water+3*dt);
        if(kind==='lost')audio.water(cinema.kind?show.levels:[0,0,0,0],1,cinema.kind?Math.min(1,cinema.time/1.2)*(cinema.time>4.4?Math.max(0,(6-cinema.time)/1.6):1):0);
      }else if(state.state==='playing'){
        state.step(dt);syncHud();gameSound();
        if(state.state!=='playing')result();
      }
      if(push.update(dt)){
        placeTargets();
        // A film that is running keeps its own camera, with the rest of the push on top.
        if(cinema.kind){cinema.frame(camera.aspect);camera.position.add(push.offset);camera.updateMatrixWorld();}
      }
      const playing=state.state==='playing';
      update(playing?state:show,dt,stamp,cinema.kind==='won'||cinema.kind==='lost'?{kind:cinema.kind,time:cinema.time}:ending);
      renderer.render(scene,camera);
    },
    onPause:()=>audio.quiet()
  });
  // The opening plays before the first game and from How to play; a replay starts at once.
  let learned=false;
  function launch(intro){
    audio.unlock();state.reset();reset();push.reset();placeTargets();delete cover.dataset.result;learned=true;
    show.water=.08;show.levels=[0,0,0,0];
    if(intro){film('intro');}else{film('back');begin();}
    syncHud();loop.resetClock();loop.sync();
  }
  start.addEventListener('click',()=>launch(!learned));
  $('how').addEventListener('click',()=>launch(true));
  skip.addEventListener('click',()=>{
    cinema.skip();
    // The loop rests behind the result card: draw the last picture of the film.
    if(ending){update(show,0,0,ending);renderer.render(scene,camera);}
  });
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();fail();loop.stop();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.quiet();audio.pause();}else audio.resume();loop.sync();});
  window.addEventListener('pagehide',()=>{loop.stop();audio.quiet();audio.pause();});
  window.addEventListener('pageshow',()=>{audio.resume();loop.sync();});
  new ResizeObserver(resize).observe(canvas);
  cinema.frame(1,'wide');update(show,0,0);resize();syncHud();start.disabled=false;
  audio.prepare();
}catch(error){console.error(error);fail();}
