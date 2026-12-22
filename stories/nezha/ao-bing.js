import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { loftGeometry } from '../../core/humanoid/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth,span } from '../../core/story-timeline.js';
import { createTravel,createTravelMover,resetTravel,wavePose } from '../../core/story-travel.js';
import { createDragon,createDragonTrack } from './dragon.js';
import { aimUp,leafGeometry,taperTube } from './shapes.js';

// Ao Bing, Dragon Prince of the Eastern Sea: an original, story-local costume for the
// Universal Humanoid (white and blue silk, gold sea ornaments, long flowing hair, young
// antlers) and his dragon form from the Dragon Engine. Both are one tap target.
const TAU=Math.PI*2;
export const MORPH_TIME=1.8,SWIM_TIME=8.6,ROLL_TIME=2.8;

/** The prince in human form. `travel` channels: wave, bow, cast (arms up), float. */
export function createAoBingHuman(THREE,parent,kit,{x=0,z=0,yaw=0,scale=1.34}={}){
  const object=addGroup(THREE,parent,'Ao Bing (human form)',x,0,z,yaw),body=addGroup(THREE,object,'Ao Bing motion');
  object.scale.setScalar(scale);
  const height=1.46,h=height/1.82,headSize=1.36;
  const rig=createHumanoidCharacter({id:'ao-bing',
    body:{height,preset:'slim',headSize,legLength:.86,armLength:.90,handSize:1.05},
    face:{preset:'oval',expression:'smile',eyeSize:1.46,eyeColor:'#2f7fb5',noseShape:'button',eyebrowShape:'arched',eyebrowColor:'#24476e'},
    skin:{color:'#f3cdb4'},hair:{style:'long',color:'#1f3f68'},
    clothing:{top:{style:'long_sleeve_shirt',color:'#f2f6f4',trimColor:'#4f9fd2'},bottom:{style:'trousers',color:'#3f82b6'},footwear:{style:'boots',color:'#2d6596'}}});
  body.add(rig.root);
  const {mesh,round,box,matte}=kit,joint=id=>rig.joints.get(id),leaf=leafGeometry(THREE);
  const white=matte(0xf5f8f4),pale=matte(0xcfe7ef),blue=matte(0x4ba0d6),deep=matte(0x2a689f),gold=matte(0xf0bd4c),pearl=matte(0xfdfaf0),jade=matte(0x7ad1c0);
  const hair=matte(0x1f3f68),sheen=matte(0x2f5f94),coral=matte(0xf0cf7c);
  const tuft=(target,material,at,direction,long,wide,thin=wide*.4)=>aimUp(THREE,mesh(leaf,material,...at,wide,long,thin,target),direction);
  const tube=(target,material,points,radius,segments=8,sides=6)=>mesh(taperTube(THREE,points,radius,{segments,sides}),material,0,0,0,1,1,1,target);

  // Head: side locks, a topknot in a golden wave crown, young antlers and fin ears.
  const crest=addGroup(THREE,joint('head'),'Dragon prince crown');
  crest.scale.setScalar(h*headSize);
  mesh(round,hair,0,.275,-.045,.058,.062,.058,crest);
  mesh(new THREE.CylinderGeometry(.066,.056,.046,10),gold,0,.250,-.035,1,1,1,crest);
  for(let i=0;i<5;i++){const a=(i-2)*.52;tuft(crest,gold,[Math.sin(a)*.060,.262,-.035+Math.cos(a)*.060],[Math.sin(a)*.45,1,Math.cos(a)*.35],.080-.012*Math.abs(i-2),.034);}
  tube(crest,gold,[[-.123,.176,.030],[-.075,.186,.092],[0,.180,.116],[.075,.186,.092],[.123,.176,.030]],()=>.0075,12);
  mesh(round,pearl,0,.186,.121,.019,.021,.013,crest);
  for(const s of [-1,1]){
    tube(crest,coral,[[s*.060,.236,.022],[s*.083,.300,.004],[s*.090,.350,-.028],[s*.112,.388,-.030]],u=>.0165*(1-.72*u),9);
    tube(crest,coral,[[s*.084,.302,.003],[s*.118,.326,.012],[s*.128,.352,.014]],u=>.0115*(1-.70*u),6);
    mesh(new THREE.TorusGeometry(.019,.005,6,12),gold,s*.064,.246,.021,1,1,1,crest).rotation.x=Math.PI/2;
    // Little sea-fin ears, cheek scales and pearl earrings.
    for(let i=0;i<3;i++)tuft(crest,i%2?pale:blue,[s*.118,.094-i*.012,-.012],[s*1,.55-i*.50,-.55],.085-i*.012,.036);
    for(let i=0;i<3;i++)mesh(round,jade,s*(.077+.011*(i%2)),.077-i*.013,.0905-.006*(i%2),.0068,.0062,.004,crest);
    mesh(round,pearl,s*.136,.040,.006,.013,.015,.013,crest);
    // Long front locks with golden cuffs.
    tube(crest,hair,[[s*.098,.185,.060],[s*.128,.110,.062],[s*.124,.010,.072],[s*.110,-.110,.088]],u=>.026*(1-.62*u),10);
    mesh(new THREE.CylinderGeometry(.021,.021,.022,8),gold,s*.121,-.020,.077,1,1,1,crest);
  }
  // The long hair: four overlapping links that sway to below the waist.
  const mane=[];
  let link=addGroup(THREE,joint('head'),'Ao Bing long hair',0,.135*h*headSize,-.066*h*headSize);
  for(let i=0;i<5;i++){
    const part=i?addGroup(THREE,link,'Ao Bing hair link '+i,0,-.150*h,0):link,wide=.112-.012*i;
    mesh(round,i%2?sheen:hair,0,-.075*h,0,wide*h,.112*h,.050*h,part);
    for(const s of [-1,1])mesh(round,i%2?hair:sheen,s*wide*.55*h,-.085*h,-.012*h,.045*h,.108*h,.038*h,part);
    if(i===2){mesh(box,gold,0,-.05*h,-.036*h,.19*h,.030*h,.050*h,part);mesh(round,jade,0,-.05*h,-.066*h,.022*h,.022*h,.014*h,part);}
    if(i===4)tuft(part,hair,[0,-.10*h,0],[0,-1,-.1],.17*h,.13*h);
    mane.push(part);link=part;
  }

  // Robe: crossed collar, scale pauldrons, wide sleeves, layered skirt with a wave hem.
  const chest=addGroup(THREE,joint('chest'),'White and blue silk robe');chest.scale.setScalar(h);
  mesh(loftGeometry([[-.20,.150,.108],[-.05,.158,.116],[.10,.166,.118],[.185,.118,.088]],14),white,0,0,0,1,1,1,chest);
  for(const s of [-1,1]){
    mesh(box,blue,s*.046,.085,.116,.050,.235,.026,chest).rotation.z=s*.42;
    mesh(box,gold,s*.070,.090,.127,.011,.235,.017,chest).rotation.z=s*.42;
    const shoulder=addGroup(THREE,joint(s===1?'leftShoulder':'rightShoulder'),'Dragon scale pauldron');shoulder.scale.setScalar(h);
    for(let row=0;row<3;row++)for(let i=-1;i<=1;i++)
      tuft(shoulder,row%2?pale:blue,[s*(.010+.018*row),.062-.034*row,i*.046],[s*.75,-.75,i*.30],.092,.062,.022);
    tube(shoulder,gold,[[s*-.012,.070,-.082],[s*.024,.088,0],[s*-.012,.070,.082]],()=>.010);
    const sleeve=addGroup(THREE,joint(s===1?'leftElbow':'rightElbow'),'Wide wave sleeve');sleeve.scale.setScalar(h);
    mesh(loftGeometry([[-.235,.098,.104,-.020],[-.150,.080,.084,-.010],[-.020,.056,.058]],12),white,0,0,0,1,1,1,sleeve);
    mesh(loftGeometry([[-.255,.103,.109,-.022],[-.215,.097,.102,-.018]],12),blue,0,0,0,1,1,1,sleeve);
    mesh(loftGeometry([[-.262,.105,.111,-.022],[-.252,.105,.111,-.022]],12),gold,0,0,0,1,1,1,sleeve);
  }
  const waist=addGroup(THREE,joint('hips'),'Layered sea robe');waist.scale.setScalar(h);
  const skirt=addGroup(THREE,waist,'Flowing skirt');
  mesh(loftGeometry([[-.60,.275,.215],[-.44,.228,.176],[-.16,.170,.122],[.08,.140,.103]],18),deep,0,0,0,1,1,1,skirt);
  mesh(loftGeometry([[-.50,.262,.206],[-.36,.216,.166],[-.12,.170,.124],[.085,.144,.107]],18),white,0,0,0,1,1,1,skirt);
  for(let i=0;i<14;i++){
    const a=i*TAU/14,x=Math.sin(a),zz=Math.cos(a);
    // Curling wave ornaments on the white hem and gold beads on the blue one.
    tuft(skirt,i%2?blue:jade,[x*.258,-.492,zz*.203],[x*.12,1,zz*.10],.115,.070,.020);
    mesh(round,gold,x*.270,-.575,zz*.211,.013,.013,.013,skirt);
  }
  for(const s of [-1,1]){
    const panel=mesh(box,blue,s*.052,-.23,.150,.082,.42,.018,skirt);panel.rotation.set(-.20,0,s*.05);
    mesh(box,gold,s*.092,-.23,.151,.010,.42,.022,skirt).rotation.set(-.20,0,s*.05);
  }
  mesh(loftGeometry([[.015,.157,.119],[.090,.157,.119]],14),deep,0,0,0,1,1,1,waist);
  for(const y of [.018,.086])mesh(loftGeometry([[y-.007,.161,.123],[y+.007,.161,.123]],14),gold,0,0,0,1,1,1,waist);
  mesh(round,gold,0,.052,.122,.044,.040,.022,waist);mesh(round,pearl,0,.052,.142,.022,.022,.012,waist);
  const pendant=addGroup(THREE,waist,'Jade wave pendant',.088,.012,.120);
  tube(pendant,gold,[[0,0,0],[0,-.050,.010]],()=>.005,2);
  mesh(new THREE.TorusGeometry(.027,.011,6,14),jade,0,-.082,.012,1,1,1,pendant);
  for(let i=-1;i<=1;i++)tube(pendant,blue,[[i*.007,-.110,.012],[i*.011,-.205,.014]],()=>.006,2);
  // A pair of water ribbons floating behind the shoulders.
  const ribbons=[-1,1].map(s=>{
    const links=[];let part=addGroup(THREE,chest,'Water ribbon',s*.135,.130,-.090);part.rotation.set(.25,s*.45,0);
    for(let i=0;i<6;i++){
      const next=i?addGroup(THREE,part,'Water ribbon link',0,0,-.128):part,wide=.088-.009*i;
      mesh(round,i%2?pale:blue,0,0,-.064,wide*.55,.013,.082,next);
      links.push(next);part=next;
    }
    return {s,links};
  });

  const face=createNpcFace(rig,{initialPhase:2.2}),turn=createRigRotator(rig);
  const travel=createTravel({x,z,yaw},['wave','bow','cast','float']),mover=createTravelMover(object,{x,z,yaw});
  let time=0;
  function update(dt){
    time+=dt;rig.reset();mover.update(travel);
    const {cast,bow,float}=travel;
    body.position.y=.05+.028*Math.sin(time*1.5)+.42*float;
    turn('head',.03*Math.sin(time*1.4)-.22*cast+.16*bow,.14*Math.sin(time*.6)*(1-cast));
    turn('chest',.03*Math.sin(time*1.5)-.12*cast+.24*bow);
    for(const [name,s] of [['left',1],['right',-1]]){
      const drift=.05*Math.sin(time*1.2+s);
      turn(name+'Shoulder',-.16-1.05*bow-1.15*cast+drift,0,s*(.13+.62*cast-.10*bow));
      turn(name+'Elbow',-.34-.85*bow-.30*cast+drift);
      turn(name+'Hip',-.05+.10*float*Math.sin(time*1.8+s));turn(name+'Knee',.10+.22*float);
    }
    wavePose(turn,travel.wave,time*5.2,{side:'left',shoulder:-1.55});
    mane.forEach((part,i)=>part.rotation.set((i?.02:.16)+.055*Math.sin(time*1.6-i*.75),0,.05*Math.sin(time*1.1-i*.6)));
    for(const {s,links} of ribbons)links.forEach((part,i)=>{part.rotation.x=(i?.02:.30)+.17*Math.sin(time*1.7-i*.75+s);part.rotation.y=(i?0:s*.45)+.10*Math.sin(time*1.25-i*.6);});
    skirt.rotation.set(.025*Math.sin(time*1.3),0,.022*Math.sin(time*1.05));
    pendant.rotation.z=.10*Math.sin(time*1.7);
    face.update(dt,{expression:'smile',closed:cast>.75});
  }
  function reset(){time=0;resetTravel(travel);mover.reset();rig.reset();face.reset();update(0);}
  reset();
  return {object,body,rig,head:joint('head'),travel,scale,height:height*scale,update,reset};
}

/** Rising water spirals round the prince while he changes shape. */
function createWaterSwirl(THREE,parent,x,z){
  const object=addGroup(THREE,parent,'Transformation water swirl',x,0,z);
  const material=new THREE.MeshLambertMaterial({color:0x9fe9f7,emissive:0x3aa6cf,emissiveIntensity:.75,flatShading:true,transparent:true,opacity:.62,depthWrite:false});
  for(let k=0;k<4;k++){
    const points=Array.from({length:22},(_,i)=>{const u=i/21,a=k*TAU/4+u*TAU*1.35,r=1.15-.42*Math.sin(Math.PI*u)+.25*u;return [Math.cos(a)*r,.05+u*3.1,Math.sin(a)*r];});
    const strand=new THREE.Mesh(taperTube(THREE,points,u=>.015+.085*Math.sin(Math.PI*u),{segments:44,sides:5}),material);
    strand.name='Swirling water strand';strand.renderOrder=2;object.add(strand);
  }
  let phase=0;
  object.visible=false;
  return {object,update(dt,amount){
    phase=(phase+dt*5.2)%TAU;object.visible=amount>.015;
    object.rotation.y=-phase;object.scale.set(.55+.45*amount,Math.max(.01,amount),.55+.45*amount);material.opacity=.62*amount;
  },reset(){phase=0;object.visible=false;}};
}

// An even glide with soft ends: the peak speed is only 1.25 times the average.
export function glide(u,ramp=.2){
  u=Math.max(0,Math.min(1,u));const v=1/(1-ramp);
  if(u<ramp)return v*u*u/(2*ramp);
  if(u>1-ramp)return 1-v*(1-u)*(1-u)/(2*ramp);
  return v*(u-ramp/2);
}

/**
 * Both forms of the prince. A tap in human form turns him into the dragon; the dragon's
 * next taps play the `acts` of the scene (by default 'swim', once round Nezha and home; any
 * other name is the scene's own act, started through `onAct`), and one more turns him back. A tap
 * while he is busy adds a corkscrew (swimming) or a burst of bubbles (changing).
 * `loop` is a closed list of points through his resting coil, `home` the index of the
 * point where his head rests. `burst(point, strong)` shows bubbles and light.
 */
export function createAoBing(THREE,parent,kit,{x,z,yaw,loop,home,sound=()=>{},burst=()=>{},onSwim=()=>{},acts=['swim'],onAct=()=>{},dragon:look={}}){
  const object=addGroup(THREE,parent,'Ao Bing');
  const human=createAoBingHuman(THREE,object,kit,{x,z,yaw});
  const track=createDragonTrack(THREE,loop,{closed:true}),rest=track.distanceOf(home);
  const dragon=createDragon(THREE,object,kit,{kind:'ao-bing',...look,track});
  const swirl=createWaterSwirl(THREE,object,x,z);
  const heart=[x,1.25,z],hit=createHitBox(THREE,object,{radius:.86,y:1.2,name:'Ao Bing hit area'});
  let morph=0,target=0,swim=-1,roll=-1,played=0,presence=1,cheer=0,cheerTo=0,stage=null;
  const morphing=()=>Math.abs(target-morph)>1e-6;
  function show(){
    const leaving=(1-smooth(span(morph,[.12,.58])))*smooth(presence);
    human.object.visible=leaving>.02;human.object.scale.setScalar(human.scale*Math.max(.02,leaving));
    dragon.setGrow(smooth(span(morph,[.40,1])),heart);
  }
  function turnInto(dragonForm){target=dragonForm?1:0;played=0;sound('transform');burst(heart,true);}
  function update(dt){
    if(!stage)presence=Math.min(1,presence+dt/1.5);
    if(morphing())morph=target>morph?Math.min(target,morph+dt/MORPH_TIME):Math.max(target,morph-dt/MORPH_TIME);
    if(!stage)human.travel.cast=morphing()?smooth(span(target?morph:1-morph,[0,.25])):Math.max(0,human.travel.cast-dt*1.6);
    cheer+=(cheerTo-cheer)*Math.min(1,dt*5);cheerTo=Math.max(0,cheerTo-dt*.8);
    let swimming=0;
    if(stage){dragon.setTrack(stage.track,stage.distance);swimming=stage.swim;}
    else{
      if(swim>=0){
        swim+=dt/SWIM_TIME;
        if(swim>=1)swim=-1;
        else swimming=smooth(swim/.12)*(1-smooth((swim-.86)/.14));
      }
      dragon.setTrack(track,rest+(swim>=0?track.length*glide(swim):0));
    }
    if(roll>=0){roll+=dt/ROLL_TIME;if(roll>=1)roll=-1;}
    Object.assign(dragon.motion,{swim:swimming,roll:roll>=0?TAU*glide(roll,.4):0,mouth:Math.min(1,cheer),nod:-.10*cheer,look:-.24*(1-swimming)});
    human.update(dt);show();dragon.update(dt);
    swirl.update(dt,Math.max(Math.sin(Math.PI*morph),Math.sin(Math.PI*presence),0)**.8);
    // The tap area sits on the prince's chest or follows the dragon's head.
    if(morph>.5)hit.position.copy(dragon.spine[0]).multiplyScalar(dragon.object.scale.x).add(dragon.object.position);
    else hit.position.set(heart[0],heart[1],heart[2]);
  }
  function onTap(){
    if(stage){sound('dragon');cheerTo=1;burst(heart,false);return;}
    if(morphing()){sound('bubbles');burst(heart,false);return;}
    if(swim>=0){if(roll<0)roll=0;cheerTo=1;sound('dragon');burst(dragon.spine[0].toArray(),false);return;}
    if(!morph)turnInto(true);
    else if(played<acts.length){
      const act=acts[played++];cheerTo=1;sound('dragon');
      if(act==='swim'){swim=0;onSwim(SWIM_TIME);}else onAct(act);
    }
    else turnInto(false);
  }
  function reset(){
    morph=target=cheer=cheerTo=0;swim=roll=-1;played=0;presence=1;stage=null;
    human.reset();dragon.reset();swirl.reset();update(0);
  }
  reset();
  return {id:'ao-bing',name:'Ao Bing',object,human,dragon,hit,track,rest,onTap,update,reset,
    get form(){return morph>.5?'dragon':'human';},
    get busy(){return morphing()||swim>=0||stage!==null;},
    /** What the next tap will tell: 'transform', the next act or null while he is busy. */
    get next(){return stage||morphing()||swim>=0?null:!morph||played>=acts.length?'transform':acts[played];},
    /** The scene leads: `{ track, distance, swim }` for the dragon, or null to hand him back. */
    lead(value){stage=value;},
    /** He comes out of the water again: a swirl rises and he stands on his spot. */
    arrive(){presence=0;sound('transform');burst(heart,true);},
    /** Shows that a tap was heard while the scene is busy with him. */
    poke(){cheerTo=1;sound('dragon');burst(morph>.5?dragon.spine[0].toArray():heart,false);},
    /** Opens his mouth and leans in (a water stream). */
    set roar(value){cheer=Math.max(cheer,value);cheerTo=Math.max(cheerTo,value);},
    /** Sets the shape directly for an opening (0 human … 1 dragon). */
    setMorph(value){morph=target=Math.max(0,Math.min(1,value));},
  };
}
