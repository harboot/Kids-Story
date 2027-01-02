import * as THREE from '../../vendor/three.module.min.js';
import { initLanguage, translatePage, t } from '../../core/i18n.js';
import { createRenderLoop } from '../../core/render-loop.js';
import { configureStoryRenderer, nativeAntialias } from '../../core/render-profile.js';
import { createFaucetGame, ROUND_SECONDS } from './game.js';
import { buildFaucetScene } from './scene.js';
import { createCinema, demoAt, handAt, poses, applyPose, DEMO, FOV, TAPS } from './cinema.js';

initLanguage();translatePage(document);
document.title=t('faucet.title')+' | HARBOOT';
const $=id=>document.getElementById(id);
const canvas=$('picture'), game=$('game'), cover=$('cover'), start=$('start'), timer=$('timer'), fill=$('fill'), gauge=$('gauge');
const state=createFaucetGame();
const sound=$('sound'), soundImage=sound.querySelector('img');
let muted=false, audio=null, noiseGain=null, masterGain=null, lost=false;
let masterVolume=.96;
try { muted=localStorage.getItem('kids-story-muted')==='1';const v=localStorage.getItem('kids-story-volume');if(v!==null&&Number.isFinite(Number(v))) masterVolume=Math.max(0,Math.min(1,Number(v)/100)); } catch {}
function updateSound(){
  soundImage.src=muted?'../../assets/icons/story/sound-muted.webp':'../../assets/icons/story/sound-on.webp';
  sound.setAttribute('aria-label',t(muted?'sound.unmute':'sound.mute'));
  if(masterGain)masterGain.gain.setTargetAtTime(muted?0:masterVolume,audio.currentTime,.04);
}
function enableAudio(){
  if(audio){audio.resume().catch(()=>{});return;}
  try {
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    audio=new Audio();masterGain=audio.createGain();masterGain.gain.value=muted?0:masterVolume;masterGain.connect(audio.destination);
    const buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
    const samples=buffer.getChannelData(0);let prev=0;
    for(let i=0;i<samples.length;i++){prev=.72*prev+.28*(Math.random()*2-1);samples[i]=prev*.9;}
    const source=audio.createBufferSource();source.buffer=buffer;source.loop=true;
    const filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=1600;filter.Q.value=.45;
    noiseGain=audio.createGain();noiseGain.gain.value=0;
    source.connect(filter).connect(noiseGain).connect(masterGain);source.start();
    audio.resume().catch(()=>{});
  }catch{audio=null;noiseGain=null;masterGain=null;}
}
function waterSound(flow){if(noiseGain)noiseGain.gain.setTargetAtTime(Math.min(.20,.12*flow),audio.currentTime,.085);}
function clickSound(closed){
  if(!audio||muted||audio.state!=='running')return;
  const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
  osc.type='sine';osc.frequency.setValueAtTime(closed?590:310,now);osc.frequency.exponentialRampToValueAtTime(closed?850:180,now+.07);
  gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(.045,now+.009);gain.gain.exponentialRampToValueAtTime(.001,now+.09);
  osc.connect(gain).connect(masterGain);osc.start(now);osc.stop(now+.10);
}
// Short tunes for the films: [frequency, start, length, end frequency].
const TUNES={
  cheer:[[523,0,.16],[659,.15,.16],[784,.3,.16],[1047,.45,.42]],
  ohno:[[440,0,.26,392],[370,.3,.5,262]],
  quack:[[820,0,.09,620],[900,.13,.12,640]],
  plop:[[420,0,.16,120]],
};
function tune(name){
  if(!audio||muted||audio.state!=='running')return;
  for(const [hz,at,length,to=hz] of TUNES[name]??[]){
    const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime+at;
    osc.type='triangle';osc.frequency.setValueAtTime(hz,now);osc.frequency.exponentialRampToValueAtTime(to,now+length);
    gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(.09,now+.015);gain.gain.exponentialRampToValueAtTime(.001,now+length);
    osc.connect(gain).connect(masterGain);osc.start(now);osc.stop(now+length+.02);
  }
}
sound.addEventListener('click',()=>{muted=!muted;if(!muted)enableAudio();updateSound();});updateSound();
function fail(){
  lost=true;cover.hidden=false;$('how').hidden=true;$('skip').hidden=true;$('hand').hidden=true;$('medal').textContent='💧';
  $('heading').textContent=t('faucet.title');$('message').textContent=t('display.failed');
  $('steps').hidden=true;start.disabled=true;waterSound(0);
}
try {
  const renderer=new THREE.WebGLRenderer({canvas,antialias:nativeAntialias({touch:matchMedia('(pointer:coarse)').matches,nativeRatio:devicePixelRatio,width:canvas.clientWidth,height:canvas.clientHeight,memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency}),powerPreference:'high-performance'});
  configureStoryRenderer(THREE,renderer);
  // Static architecture shadow map. Faucet handle rotation needs no shadow
  // refresh; water effects never cast shadows.
  const {scene,faucets,reset,update,effect}=buildFaucetScene(THREE);
  renderer.shadowMap.needsUpdate=true;
  const camera=new THREE.PerspectiveCamera(FOV,1,.5,220),hand=$('hand'),count=$('count'),caption=$('caption'),skip=$('skip');
  const calm=matchMedia('(prefers-reduced-motion:reduce)');
  // What the scene draws: the game itself, or the water and faucets of a film.
  const show={water:.08,levels:[0,0,0,0]};
  let ending=null;
  const cinema=createCinema(camera,{calm:()=>calm.matches,
    onCaption(key){caption.hidden=!key;if(key)caption.textContent=t(key);},
    onCue(name){
      if(name==='turn'||name==='closed')clickSound(name==='closed');
      if(name==='shut')show.levels.fill(0);
      tune(name);effect(name);
    },
    onEnd(kind){
      skip.hidden=true;hand.hidden=true;
      if(kind==='intro')begin();
      else if(kind==='won'||kind==='lost'){ending={kind,time:cinema.time};showResult();}
    }});
  const buttons=faucets.map((f,i)=>{
    const el=document.createElement('button');el.type='button';el.className='target';
    el.setAttribute('aria-label',t('faucet.target',{number:i+1}));el.disabled=true;
    el.addEventListener('click',()=>{if(state.tap(i)){clickSound(state.levels[i]===0);syncHud();}});
    $('targets').append(el);return el;
  });
  const p=new THREE.Vector3();
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const aspect=w/h,play=poses(aspect).play;
    camera.aspect=aspect;camera.updateProjectionMatrix();
    renderer.setDrawingBufferSize(w,h,Math.min(devicePixelRatio||1,1.5));
    // Tap areas belong to the playing pose, whatever a film shows right now.
    applyPose(camera,play);
    for(let i=0;i<buttons.length;i++){
      const px=h/(2*Math.tan(FOV*Math.PI/360)*camera.position.distanceTo(faucets[i].anchor));
      p.copy(faucets[i].anchor).project(camera);
      Object.assign(buttons[i].style,{left:((p.x*.5+.5)*w)+'px',top:((.5-p.y*.5)*h)+'px',
        width:(2.20*px)+'px',height:(2.90*px)+'px'});
    }
    cinema.frame(aspect);placeHand();
    if(!document.hidden&&!lost)renderer.render(scene,camera);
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
    if(game.dataset.danger!==String(percent>=78))game.dataset.danger=String(percent>=78);
    for(let i=0;i<4;i++){
      const disabled=state.state!=='playing'||state.levels[i]===0;
      if(buttons[i].disabled!==disabled)buttons[i].disabled=disabled;
      if(buttons[i].dataset.level!==String(state.levels[i])){buttons[i].dataset.level=String(state.levels[i]);buttons[i].setAttribute('aria-label',t('faucet.target',{number:i+1})+' · '+state.levels[i]);}
    }
  }
  // The game is over: its last water and faucets play on in the closing film.
  function result(){
    syncHud();show.water=state.water;show.levels=[...state.levels];film(state.state);
  }
  function film(kind){
    ending=null;game.dataset.phase=kind;cover.hidden=true;skip.hidden=kind==='back';cinema.play(kind);
  }
  function begin(){
    state.start();reset();ending=null;game.dataset.phase='play';syncHud();
  }
  function showResult(){
    cover.hidden=false;cover.dataset.result=state.state;$('steps').hidden=true;$('how').hidden=false;
    $('medal').textContent=state.state==='won'?'⭐ ⭐ ⭐':'💦';
    $('heading').textContent=t(state.state==='won'?'faucet.won':'faucet.lost');
    $('message').textContent=t(state.state==='won'?'faucet.stopped':'faucet.again',{count:state.stopped});
    $('action').textContent=t('faucet.replay');$('start-icon').src='../../assets/icons/navigation/replay.webp';
    start.disabled=false;start.focus({preventScroll:true});waterSound(0);
  }
  // The same on-screen layout works on both portrait and landscape displays.
  // Use core's display-aligned loop and pause the challenge while hidden.
  const loop=createRenderLoop({
    rate:()=>!document.hidden&&!lost&&(state.state==='playing'||cinema.kind)?60:0,
    frame(stamp,dt){
      if(cinema.kind){
        const kind=cinema.kind;cinema.update(dt);
        if(kind==='intro'&&cinema.kind){const demo=demoAt(cinema.time);show.water=demo.water;show.levels[DEMO]=demo.level;waterSound(demo.level/3);placeHand();}
        // After a win the last water runs away, but the duck keeps a little.
        if(kind==='won'){show.levels.fill(0);show.water=Math.max(Math.min(show.water,.2),show.water-.16*dt);waterSound(0);}
        if(kind==='lost')waterSound(cinema.kind?show.levels.some(Boolean)?2:.6:0);
      }else if(state.state==='playing'){
        state.step(dt);syncHud();waterSound(state.totalFlow());
        if(state.state!=='playing')result();
      }
      const playing=state.state==='playing';
      update(playing?state:show,dt,stamp,cinema.kind==='won'||cinema.kind==='lost'?{kind:cinema.kind,time:cinema.time}:ending);
      renderer.render(scene,camera);
    },
    onPause:()=>waterSound(0)
  });
  // The opening plays before the first game and from How to play; a replay starts at once.
  let learned=false;
  function launch(intro){
    enableAudio();state.reset();reset();delete cover.dataset.result;learned=true;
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
  document.addEventListener('visibilitychange',()=>{if(document.hidden){waterSound(0);if(audio)audio.suspend().catch(()=>{});}else if(audio&&(state.state==='playing'||cinema.kind))audio.resume().catch(()=>{});loop.sync();});
  window.addEventListener('pagehide',()=>{loop.stop();waterSound(0);});
  window.addEventListener('pageshow',()=>loop.sync());
  new ResizeObserver(resize).observe(canvas);
  cinema.frame(1,'wide');update(show,0,0);resize();syncHud();start.disabled=false;
}catch(error){console.error(error);fail();}
