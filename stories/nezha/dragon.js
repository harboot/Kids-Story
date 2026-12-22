import { addGroup } from '../../core/geometry.js';
import { leafGeometry,loftZ,taperTube,aimUp } from './shapes.js';

// The Dragon Engine: one configurable traditional Chinese dragon (long body, antlers,
// whiskers, mane, scales, four clawed legs, tail plume, no wings) for every scene of the
// story. Ao Bing and Ao Guang are two entries of DRAGONS; nothing else differs.
//
// How it stays in one piece: a dragon lies along a *track* (a curve sampled at an even
// distance). `distance` says how far along the track the head is; every other point of
// the spine is the track point the same number of units behind it, so the body always
// follows exactly where the head has been. A travelling wave is added, the spine is then
// rebuilt from the head backwards with links of constant length, and the skin, scales,
// fins, head, legs and tail are all placed from the same spine frames in the same update.
//
//   const track = createDragonTrack(THREE, points, { closed: true });
//   const dragon = createDragon(THREE, parent, kit, { kind: 'ao-bing', track });
//   dragon.distance = 12;            // where the head is on the track (units)
//   dragon.motion.swim = 1;          // 0 hovering … 1 swimming or flying
//   dragon.motion.roll = .5;         // radians round its own length (a corkscrew)
//   dragon.motion.mouth = 1;         // jaw open
//   dragon.motion.nod / look         // head pitch and yaw
//   dragon.setGrow(k, point);        // 0..1 grows out of a point (transformations)
//   dragon.update(dt);
// Tracks are in the coordinates of `parent`, under water or in the sky alike.
const TAU=Math.PI*2;
const freeze=value=>{for(const child of Object.values(value))if(child&&typeof child==='object')freeze(child);return Object.freeze(value);};

export const DRAGONS=freeze({
  'ao-bing':{
    name:'Ao Bing dragon',length:10,girth:.36,
    colors:{scales:[0x2f8fd0,0x47a9e2,0x2578b8],back:0x1d5f9e,belly:[0xf3f6ec,0xcfe6ea],plates:[0x63c0ee,0x3a97d6],
      face:0x47a9e2,fin:0x9be4ea,mane:[0xe8f7f6,0x8fd6e8],horn:0xf0cf7c,whisker:0xf4e3a8,claw:0xf6ecd0,iris:0xe79a2e},
    head:{size:.56,horn:1,snout:1,ornament:'circlet'},
    whisker:{length:1.9,sway:1},mane:{length:.62},legs:{size:.95,claws:4},
    fins:{height:.34,count:42},tail:{length:1.15},wave:{amplitude:.20,length:4.6,speed:2.3},
  },
  // The Dragon King of the Eastern Sea (scenes 7 and 9): far larger, dark jade and gold.
  'ao-guang':{
    name:'Ao Guang dragon',length:30,girth:1.15,
    colors:{scales:[0x1f7468,0x2f8f7d,0x185c58],back:0x12474a,belly:[0xf0dda2,0xd3b36a],plates:[0x3fa891,0x24806f],
      face:0x2f8f7d,fin:0xd8a53c,mane:[0xf4ead0,0xc9b98c],horn:0xe9b84a,whisker:0xf3e2ae,claw:0xf4e6c0,iris:0xf0c032},
    head:{size:1.75,horn:1.35,snout:1.12,ornament:'crown'},
    whisker:{length:6.6,sway:1.3},mane:{length:2.3},legs:{size:2.9,claws:5},
    fins:{height:1.15,count:54},tail:{length:3.8},wave:{amplitude:.62,length:12,speed:1.5},
  },
});

/** A preset with overrides; nested groups merge, so a scene may change only `head.size`. */
export function resolveDragon({kind='ao-bing',...overrides}={}){
  const base=DRAGONS[kind];
  if(!base)throw new Error('Unknown dragon: '+kind);
  const config={...base};
  for(const [key,value] of Object.entries(overrides)){
    if(!(key in base))throw new Error('Unknown dragon setting: '+key);
    config[key]=value&&typeof value==='object'&&!Array.isArray(value)?{...base[key],...value}:value;
  }
  if(!(config.length>0)||!(config.girth>0)||config.length<config.girth*8)throw new RangeError('A dragon needs a long body');
  return config;
}

/**
 * A curve sampled every `step` units. `at(distance, out)` wraps round on a closed track;
 * an open one runs straight on past both ends, so a body may start before the first point.
 */
export function createDragonTrack(THREE,points,{closed=false,step=.06}={}){
  if(!Array.isArray(points)||points.length<(closed?3:2))throw new TypeError('A dragon track needs more points');
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed,'centripetal');
  curve.arcLengthDivisions=points.length*60;
  const length=curve.getLength(),count=Math.max(8,Math.ceil(length/step)),samples=curve.getSpacedPoints(count);
  const first=samples[1].clone().sub(samples[0]).normalize(),last=samples[count].clone().sub(samples[count-1]).normalize();
  return {
    length,closed,
    /** The distance of the control point `index` along the track. */
    distanceOf(index){
      const lengths=curve.getLengths(),t=index/(closed?points.length:points.length-1),at=t*(lengths.length-1),i=Math.min(lengths.length-2,Math.floor(at));
      return lengths[i]+(lengths[i+1]-lengths[i])*(at-i);
    },
    at(distance,out){
      if(closed)distance=((distance%length)+length)%length;
      else if(distance<0)return out.copy(samples[0]).addScaledVector(first,distance);
      else if(distance>length)return out.copy(samples[count]).addScaledVector(last,distance-length);
      const f=distance/length*count,i=Math.min(count-1,Math.floor(f));
      return out.copy(samples[i]).lerp(samples[i+1],f-i);
    },
  };
}

const RINGS=76,SIDES=12;
// Body thickness from neck to tail, in girths.
const PROFILE=[[0,.66],[.05,.70],[.14,.86],[.32,1],[.52,.98],[.70,.78],[.86,.46],[.96,.24],[1,.12]];
function profile(u){
  for(let i=1;i<PROFILE.length;i++)if(u<=PROFILE[i][0]){
    const [a,p]=PROFILE[i-1],[b,q]=PROFILE[i],k=(u-a)/(b-a);
    return p+(q-p)*k*k*(3-2*k);
  }
  return PROFILE.at(-1)[1];
}
const LEGS=[[.215,'Front'],[.56,'Back']];

export function createDragon(THREE,parent,kit,{track,...settings}={}){
  const config=resolveDragon(settings),{colors,girth,length}=config;
  if(!track?.at)throw new TypeError('A dragon needs a track');
  const object=addGroup(THREE,parent,config.name),{mesh,round,matte}=kit;
  const leaf=leafGeometry(THREE),link=length/RINGS;
  const vectors=()=>Array.from({length:RINGS+1},()=>new THREE.Vector3());
  // The spine: position, tangent (toward the head), up and side of every ring.
  const raw=vectors(),spine=vectors(),forward=vectors(),up=vectors(),side=vectors();
  const thickness=Array.from({length:RINGS+1},(_,i)=>girth*profile(i/RINGS));
  const v=new THREE.Vector3(),w=new THREE.Vector3(),basis=new THREE.Matrix4(),quaternion=new THREE.Quaternion();

  // --- skin: one connected mesh, rebuilt in place from the frames ---
  const skin=new THREE.BufferGeometry(),count=RINGS*SIDES*6;
  const position=new THREE.BufferAttribute(new Float32Array(count*3),3),paint=new Float32Array(count*3);
  position.setUsage(THREE.DynamicDrawUsage);
  const ink=new THREE.Color(),mix=new THREE.Color();
  for(let i=0,at=0;i<RINGS;i++)for(let k=0;k<SIDES;k++)for(let half=0;half<2;half++){
    const top=Math.cos((k+.5)*TAU/SIDES);
    if(top<-.6)ink.set(colors.belly[i%2]);
    else{
      ink.set(colors.scales[(i+k+half)%3]);
      ink.lerp(mix.set(colors.back),.55*Math.max(0,top)+.25*(i/RINGS));
    }
    for(let n=0;n<3;n++,at+=3)ink.toArray(paint,at);
  }
  skin.setAttribute('position',position);
  skin.setAttribute('color',new THREE.BufferAttribute(paint,3));
  skin.boundingSphere=new THREE.Sphere();skin.boundingBox=new THREE.Box3();
  const body=new THREE.Mesh(skin,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}));
  body.name='Dragon body';body.frustumCulled=false;object.add(body);
  const ring=new Float32Array((RINGS+1)*SIDES*3);

  // --- overlapping scale plates and dorsal fins: one instanced mesh each ---
  const plates=[];
  for(let i=3;i<RINGS-3;i++)for(const a of i%2?[-1.75,-.88,.88,1.75]:[-1.32,-.44,.44,1.32])plates.push({i,a});
  const white=()=>new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true});
  const instanced=(name,geometry,total)=>{
    const item=new THREE.InstancedMesh(geometry,white(),total);
    item.name=name;item.frustumCulled=false;item.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // The body itself is what a tap picks; its bounds stand for the plates and fins too.
    item.raycast=()=>{};item.boundingBox=skin.boundingBox;item.boundingSphere=skin.boundingSphere;
    object.add(item);return item;
  };
  const scales=instanced('Dragon scales',new THREE.IcosahedronGeometry(1,0),plates.length);
  plates.forEach(({i,a},n)=>scales.setColorAt(n,ink.set(colors.plates[(i>>1)%2]).lerp(mix.set(colors.back),.35*Math.max(0,Math.cos(a)))));
  const finCount=config.fins.count,fins=instanced('Dragon dorsal fins',leaf,finCount);
  for(let n=0;n<finCount;n++)fins.setColorAt(n,ink.set(n%2?colors.fin:colors.mane[1]));

  // --- head ---
  const tuft=(target,material,at,direction,long,wide,thin=wide*.45)=>aimUp(THREE,mesh(leaf,material,...at,wide,long,thin,target),direction);
  const head=buildHead();
  const tail=addGroup(THREE,object,'Dragon tail plume');
  for(const [angle,long] of [[0,1],[.42,.80],[-.42,.80],[.85,.55],[-.85,.55]])
    tuft(tail,matte(angle?colors.mane[1]:colors.fin),[0,0,.05*config.tail.length],[0,Math.sin(angle),-Math.cos(angle)],long*config.tail.length,.30*config.tail.length);
  for(const s of [-1,1])tuft(tail,matte(colors.mane[0]),[0,0,0],[s*.55,.1,-1],.62*config.tail.length,.22*config.tail.length);
  mesh(round,matte(colors.face),0,0,0,girth*.17,girth*.17,girth*.24,tail);
  const legs=LEGS.flatMap(([at,name],pair)=>[-1,1].map(s=>buildLeg(Math.round(at*RINGS),name,pair,s)));

  function buildHead(){
    const root=addGroup(THREE,object,'Dragon head'),pose=addGroup(THREE,root,'Dragon head pose');
    const {size,snout,horn,ornament}=config.head;
    pose.scale.setScalar(size);
    const face=matte(colors.face),dark=matte(0x1b2733),cream=matte(colors.belly[0]),pale=matte(colors.plates[0]);
    const gold=matte(0xf0bd4c),bone=matte(colors.horn),mane=colors.mane.map(matte),fin=matte(colors.fin),ivory=matte(0xfffaea);
    const z=n=>n>.5?.5+(n-.5)*snout:n; // only the muzzle changes with `snout`
    mesh(loftZ([[-.80,.34,.36,-.02],[-.46,.60,.55,.05],[-.05,.67,.59,.09],[.30,.58,.48,.03],[z(.66),.43,.33,-.05],[z(1.05),.38,.26,-.07],[z(1.36),.43,.26,-.04],[z(1.60),.31,.18,-.04]],12),face,0,0,0,1,1,1,pose);
    // Ridge plates along the muzzle, a broad round nose with nostrils, full lips.
    for(let i=0;i<4;i++)mesh(round,pale,0,.29-i*.05,z(.52+i*.20),.20-i*.022,.075,.13,pose);
    for(const s of [-1,1]){
      mesh(round,pale,s*.20,.13,z(1.46),.19,.16,.19,pose);
      mesh(round,dark,s*.24,.15,z(1.60),.075,.065,.06,pose);
      mesh(taperTube(THREE,[[s*.40,-.22,z(.42)],[s*.41,-.25,z(.85)],[s*.43,-.21,z(1.25)],[s*.24,-.18,z(1.56)]],()=>.062,{segments:8,sides:6}),pale,0,0,0,1,1,1,pose);
      for(const [zz,h] of [[1.43,.17],[1.12,.11],[.86,.11]])
        mesh(new THREE.ConeGeometry(.055,h,5),ivory,s*.36,-.31,z(zz),1,1,1,pose).rotation.x=Math.PI;
      // Brow flames, ears and cheek fins.
      mesh(taperTube(THREE,[[s*.20,.55,z(.52)],[s*.46,.62,.36],[s*.70,.58,.04]],u=>.085*(1-.45*u),{segments:7,sides:6}),mane[0],0,0,0,1,1,1,pose);
      tuft(pose,mane[1],[s*.64,.56,.10],[s*.75,.62,-.7],.46,.20);
      tuft(pose,face,[s*.56,.30,-.30],[s*1,.38,-.55],.62,.30);
      tuft(pose,cream,[s*.60,.32,-.27],[s*1,.38,-.55],.44,.17);
      for(let i=0;i<3;i++)tuft(pose,i%2?mane[0]:fin,[s*.54,-.02-i*.13,-.28],[s*.85,-.15-i*.35,-.75],.62-i*.10,.24);
      // Antlers with two tines each.
      const reach=horn,base=[s*.29,.52,-.20],middle=[s*.42,.52+.46*reach,-.20-.30*reach],high=[s*.55,.52+.76*reach,-.20-.74*reach],tip=[s*.80,.52+1.12*reach,-.20-.92*reach];
      mesh(taperTube(THREE,[base,middle,high,tip],u=>.115*(1-.80*u),{segments:12,sides:7}),bone,0,0,0,1,1,1,pose);
      mesh(taperTube(THREE,[middle,[s*.66,.52+.72*reach,-.20-.18*reach],[s*.74,.52+.98*reach,-.20-.12*reach]],u=>.078*(1-.78*u),{segments:7,sides:6}),bone,0,0,0,1,1,1,pose);
      mesh(taperTube(THREE,[high,[s*.50,.52+1.02*reach,-.20-.86*reach],[s*.44,.52+1.18*reach,-.20-1.06*reach]],u=>.062*(1-.75*u),{segments:6,sides:6}),bone,0,0,0,1,1,1,pose);
      mesh(new THREE.TorusGeometry(.115,.035,6,12),gold,s*.30,.57,-.215,1,1,1,pose).rotation.x=Math.PI/2-.45;
    }
    // Large friendly eyes that blink.
    const eyes=[-1,1].map(s=>{
      const eye=addGroup(THREE,pose,'Dragon eye',s*.43,.35,.42,s*.55);
      mesh(round,ivory,0,0,0,.20,.21,.13,eye);
      mesh(round,matte(colors.iris),0,0,.085,.135,.155,.065,eye);
      mesh(round,dark,0,0,.125,.075,.115,.045,eye);
      mesh(round,ivory,-s*.045,.06,.160,.036,.036,.018,eye);
      return eye;
    });
    const jaw=addGroup(THREE,pose,'Dragon jaw',0,-.27,-.10);
    mesh(loftZ([[-.18,.36,.17,.02],[.30,.42,.16,-.02],[z(.75),.35,.12,-.04],[z(1.15),.32,.11,-.03],[z(1.50),.20,.08,0]],10),cream,0,0,0,1,1,1,jaw);
    mesh(round,matte(0xd9596b),0,.09,z(.85),.20,.055,.46,jaw);
    for(const s of [-1,1])mesh(new THREE.ConeGeometry(.045,.13,5),ivory,s*.20,.12,z(1.34),1,1,1,jaw);
    for(const [x,long] of [[0,.62],[-.16,.45],[.16,.45]])tuft(jaw,mane[x?1:0],[x,-.06,z(1.10)],[x*1.1,-1,-.28],long,.20);
    // The mane: three swaying layers of flame-shaped locks that also cover the neck joint.
    const maneLength=config.mane.length/size,locks=[0,1,2].map(row=>{
      const layer=addGroup(THREE,pose,'Dragon mane',0,.04,-.38-.20*row);
      const n=11-row*2;
      for(let i=0;i<n;i++){
        const a=(i/(n-1)-.5)*4.3,x=Math.sin(a),y=Math.cos(a);
        tuft(layer,mane[(i+row)%2],[x*(.50-row*.05),y*(.46-row*.05),0],[x*.62,y*.62+.08,-1],maneLength*(1-.14*row)*(1+.12*(i%2)),.34);
      }
      return layer;
    });
    const pearl=new THREE.MeshLambertMaterial({color:0xfdfbf0,emissive:0x5fb4c8,emissiveIntensity:.55,flatShading:true});
    mesh(round,pearl,0,.64,.26,.12,.12,.10,pose);
    if(ornament==='crown'){
      mesh(new THREE.CylinderGeometry(.36,.42,.20,10),gold,0,.70,-.14,1,1,1,pose);
      for(let i=0;i<7;i++){const a=i*TAU/7;mesh(new THREE.ConeGeometry(.075,.36,5),gold,Math.sin(a)*.34,.94,-.14+Math.cos(a)*.34,1,1,1,pose);}
      mesh(round,matte(0xd5394a),0,.72,.26,.09,.09,.05,pose);
    }else if(ornament==='circlet'){
      mesh(taperTube(THREE,[[-.50,.50,.12],[-.22,.63,.24],[0,.60,.32],[.22,.63,.24],[.50,.50,.12]],()=>.034,{segments:12,sides:6}),gold,0,0,0,1,1,1,pose);
      for(const s of [-1,1])mesh(round,gold,s*.17,.655,.24,.055,.055,.055,pose);
    }
    // Long whiskers: thin flexible tubes rooted inside the lip.
    const whiskers=[-1,1].map(s=>createWhisker(pose,s,z(1.30)));
    return {root,pose,jaw,eyes,locks,whiskers};
  }

  function createWhisker(target,s,rootZ){
    const links=16,sides=5,long=config.whisker.length/config.head.size;
    const geometry=new THREE.BufferGeometry(),attribute=new THREE.BufferAttribute(new Float32Array((links+1)*sides*3),3),index=[];
    attribute.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('position',attribute);
    for(let i=0;i<links;i++)for(let k=0;k<sides;k++){const a=i*sides+k,b=i*sides+(k+1)%sides;index.push(a,b,a+sides,b,b+sides,a+sides);}
    geometry.setIndex(index);
    geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(s*.4,0,rootZ),long+.2);
    geometry.boundingBox=new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(s*(.4+long*.3),.1,rootZ-long*.25),new THREE.Vector3(long,long*.6,long*1.1));
    const whisker=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({color:colors.whisker,flatShading:true,side:THREE.DoubleSide}));
    whisker.name='Dragon whisker';whisker.frustumCulled=false;target.add(whisker);
    return {update(phase,swim){
      const step=long/links,sway=config.whisker.sway;
      let x=s*.34,y=-.02,zz=rootZ;
      for(let i=0;i<=links;i++){
        const u=i/links;
        // Out to the side, then trailing back in a loose double curve.
const yaw=s*(1.05+(1.25+.55*swim)*Math.min(1,u*1.5))+.30*sway*u*Math.sin(phase-u*4.2);
        const pitch=.42*(1-u*1.7)+.36*sway*u*Math.sin(phase*.83-u*3.6+s*.6);
        const r=.058*(1-.86*u);
        for(let k=0;k<sides;k++){
          const a=k*TAU/sides;
          attribute.setXYZ(i*sides+k,x+Math.cos(yaw)*Math.cos(a)*r,y+Math.sin(a)*r,zz-Math.sin(yaw)*Math.cos(a)*r);
        }
        x+=Math.sin(yaw)*Math.cos(pitch)*step;y+=Math.sin(pitch)*step;zz+=Math.cos(yaw)*Math.cos(pitch)*step;
      }
      attribute.needsUpdate=true;
    }};
  }

  function buildLeg(i,name,pair,s){
    const root=addGroup(THREE,object,`${name} leg mount`),hip=addGroup(THREE,root,`${name} dragon leg`),k=config.legs.size*.62;
    const hide=matte(colors.face),deep=matte(colors.scales[2]),claw=matte(colors.claw),flame=matte(colors.fin);
    // Every joint ends in a ball that overlaps the next part.
    const knee=[s*.30*k,-.62*k,-.34*k],foot=[s*.05*k,-.62*k,.34*k];
    mesh(round,hide,0,0,0,.36*k,.44*k,.40*k,hip);
    mesh(taperTube(THREE,[[0,0,0],[s*.20*k,-.30*k,-.10*k],knee],u=>k*(.31-.13*u),{segments:6,sides:8}),hide,0,0,0,1,1,1,hip);
    for(let n=0;n<3;n++)mesh(kit.facet,deep,s*(.27+n*.03)*k,(-.05-n*.19)*k,(-.02-n*.09)*k,.07*k,.13*k,.12*k,hip);
    const lower=addGroup(THREE,hip,`${name} dragon knee`,...knee);
    mesh(round,hide,0,0,0,.20*k,.20*k,.20*k,lower);
    mesh(taperTube(THREE,[[0,0,0],[s*.04*k,-.34*k,.10*k],foot],u=>k*(.19-.055*u),{segments:5,sides:7}),hide,0,0,0,1,1,1,lower);
    for(let n=0;n<3;n++)tuft(lower,flame,[0,(-.02-n*.10)*k,-.08*k],[s*.30,.28-n*.35,-1],(.62-n*.11)*k,.20*k);
    const paw=addGroup(THREE,lower,`${name} dragon paw`,...foot);
    mesh(round,hide,0,-.03*k,.07*k,.24*k,.15*k,.26*k,paw);
    const front=config.legs.claws-1;
    for(let n=0;n<front;n++){
      const a=(n-(front-1)/2)*.46;
      mesh(round,deep,Math.sin(a)*.22*k,-.05*k,(.08+Math.cos(a)*.22)*k,.085*k,.085*k,.13*k,paw);
      mesh(taperTube(THREE,[[Math.sin(a)*.27*k,-.03*k,(.10+Math.cos(a)*.27)*k],[Math.sin(a)*.38*k,-.07*k,(.12+Math.cos(a)*.40)*k],[Math.sin(a)*.42*k,-.20*k,(.12+Math.cos(a)*.47)*k]],u=>k*(.060-.052*u),{segments:4,sides:5}),claw,0,0,0,1,1,1,paw);
    }
    mesh(taperTube(THREE,[[0,-.03*k,-.10*k],[0,-.09*k,-.26*k],[0,-.20*k,-.30*k]],u=>k*(.055-.047*u),{segments:4,sides:5}),claw,0,0,0,1,1,1,paw);
    return {root,hip,lower,paw,i,pair,s};
  }

  // --- motion ---
  const motion={swim:0,roll:0,mouth:0,nod:0,look:0};
  let distance=track.closed?0:length,time=0,wave=0,paddle=0,blink=0;

  function buildSpine(){
    const {amplitude,length:waveLength}=config.wave,strength=amplitude*(.42+.58*motion.swim);
    for(let i=0;i<=RINGS;i++)track.at(distance-i*link,raw[i]);
    // The travelling wave: almost still at the head, widest toward the tail.
    for(let i=0;i<=RINGS;i++){
      const s=i*link,reach=strength*Math.min(1,.06+1.25*i/RINGS),a=s/waveLength*TAU-wave;
      v.copy(raw[Math.max(0,i-1)]).sub(raw[Math.min(RINGS,i+1)]);
      w.set(v.z,0,-v.x);
      if(w.lengthSq()>1e-9)w.normalize();
      spine[i].copy(raw[i]).addScaledVector(w,reach*Math.sin(a));
      spine[i].y+=reach*.55*Math.sin(a*.8+.7);
    }
    for(let i=0;i<=RINGS;i++)raw[i].copy(spine[i]);
    // Links of constant length, from the head back: the body never stretches or breaks.
    v.copy(raw[1]).sub(raw[0]).normalize();
    for(let i=1;i<=RINGS;i++){
      w.copy(raw[i]).sub(raw[i-1]);
      if(w.lengthSq()>1e-9)v.copy(w).normalize();
      spine[i].copy(spine[i-1]).addScaledVector(v,link);
    }
    for(let i=0;i<=RINGS;i++){
      // Measured over a few links, so the head, legs and plume turn calmly in tight bends.
      const first=Math.max(0,Math.min(RINGS-6,i-3));
      forward[i].copy(spine[first]).sub(spine[first+6]).normalize();
      // Up stays close to the world's up, carried along where the body climbs steeply.
      up[i].set(0,1,0);
      if(i)up[i].addScaledVector(up[i-1],.5);
      up[i].addScaledVector(forward[i],-up[i].dot(forward[i])).normalize();
    }
    for(let i=0;i<=RINGS;i++){
      if(motion.roll)up[i].applyAxisAngle(forward[i],motion.roll);
      side[i].crossVectors(up[i],forward[i]);
    }
  }
  function buildSkin(){
    for(let i=0;i<=RINGS;i++){
      const r=thickness[i]*(1+.018*Math.sin(time*1.7-i*.12)),p=spine[i],u=up[i],x=side[i];
      for(let k=0;k<SIDES;k++){
        const a=k*TAU/SIDES,c=Math.cos(a)*r*(Math.cos(a)<0?.90:1.05),s=Math.sin(a)*r*.96,o=(i*SIDES+k)*3;
        ring[o]=p.x+u.x*c+x.x*s;ring[o+1]=p.y+u.y*c+x.y*s;ring[o+2]=p.z+u.z*c+x.z*s;
      }
    }
    const out=position.array;
    let at=0;
    const put=n=>{out[at++]=ring[n*3];out[at++]=ring[n*3+1];out[at++]=ring[n*3+2];};
    for(let i=0;i<RINGS;i++)for(let k=0;k<SIDES;k++){
      const a=i*SIDES+k,b=i*SIDES+(k+1)%SIDES,c=a+SIDES,d=b+SIDES;
      put(a);put(b);put(c);put(b);put(d);put(c);
    }
    position.needsUpdate=true;
    skin.boundingBox.setFromPoints(spine).expandByScalar(girth*1.4);
    skin.boundingBox.getBoundingSphere(skin.boundingSphere);
  }
  function buildPlates(){
    const across=girth*.30,long=link*1.75;
    for(let n=0;n<plates.length;n++){
      const {i,a}=plates[n],r=thickness[i],c=Math.cos(a),s=Math.sin(a),k=r/girth*.75+.25;
      const u=up[i],x=side[i],f=forward[i];
      // Normal of the skin, and the direction round the body.
      const nx=u.x*c+x.x*s,ny=u.y*c+x.y*s,nz=u.z*c+x.z*s,tx=x.x*c-u.x*s,ty=x.y*c-u.y*s,tz=x.z*c-u.z*s;
      // The front edge sinks into the skin and the rear edge lifts, like roof tiles.
      const lift=.30,lx=f.x-nx*lift,ly=f.y-ny*lift,lz=f.z-nz*lift,h=girth*.075*k,p=r*1.0;
      basis.set(tx*across*k,nx*h,lx*long*k,spine[i].x+nx*p, ty*across*k,ny*h,ly*long*k,spine[i].y+ny*p, tz*across*k,nz*h,lz*long*k,spine[i].z+nz*p, 0,0,0,1);
      scales.setMatrixAt(n,basis);
    }
    scales.instanceMatrix.needsUpdate=true;
    for(let n=0;n<finCount;n++){
      const f=1.5+(RINGS-4)*n/(finCount-1),i=Math.min(RINGS-1,Math.floor(f)),q=f-i;
      const r=thickness[i]+(thickness[i+1]-thickness[i])*q,tall=config.fins.height*(.55+.45*Math.min(1,r/girth))*(n%2?1:.72);
      const u=up[i],t=forward[i],x=side[i],bend=.75+.10*Math.sin(time*2.2-n*.45);
      v.copy(spine[i]).lerp(spine[i+1],q).addScaledVector(u,r*.90);
      w.copy(u).addScaledVector(t,-bend).normalize();
      const thin=girth*.16,wide=link*2.3;
      basis.set(x.x*thin,w.x*tall,t.x*wide,v.x, x.y*thin,w.y*tall,t.y*wide,v.y, x.z*thin,w.z*tall,t.z*wide,v.z, 0,0,0,1);
      fins.setMatrixAt(n,basis);
    }
    fins.instanceMatrix.needsUpdate=true;
  }
  /** Puts a group on spine ring `i`, `x` to the side and `y` up from the centre. */
  function mount(group,i,x=0,y=0,z=0){
    group.position.copy(spine[i]).addScaledVector(side[i],x).addScaledVector(up[i],y).addScaledVector(forward[i],z);
    basis.makeBasis(side[i],up[i],forward[i]);
    group.quaternion.copy(quaternion.setFromRotationMatrix(basis));
  }
  function pose(){
    buildSpine();buildSkin();buildPlates();
    mount(head.root,0,0,0,girth*.30);
    head.pose.rotation.set(motion.nod+.045*Math.sin(time*1.3),motion.look+.05*Math.sin(time*.8),.03*Math.sin(time*.9));
    head.jaw.rotation.x=.05+.02*Math.sin(time*1.7)+.46*motion.mouth;
    const lid=blink>4.2?1-.92*Math.sin(Math.PI*Math.min(1,(blink-4.2)/.22)):1;
    for(const eye of head.eyes)eye.scale.y=lid;
    head.locks.forEach((lock,row)=>lock.rotation.set(.06*Math.sin(time*1.9-row*.8),.07*Math.sin(time*1.5-row*.9),0));
    for(const whisker of head.whiskers)whisker.update(time*1.9,motion.swim);
    mount(tail,RINGS,0,0,girth*.06);
    for(const leg of legs){
      const r=thickness[leg.i],stroke=Math.sin(paddle+(leg.pair?Math.PI:0)+(leg.s>0?0:Math.PI*.55));
      mount(leg.root,leg.i,leg.s*r*.62,-r*.38);
      // Hanging loosely while it hovers, swept back and paddling while it swims.
      leg.hip.rotation.set(.10+.55*motion.swim+(.12+.24*motion.swim)*stroke,0,leg.s*(.20+.05*stroke));
      leg.lower.rotation.x=.16+.22*motion.swim-(.14+.20*motion.swim)*Math.cos(paddle+(leg.pair?Math.PI:0));
      leg.paw.rotation.x=.12+.45*motion.swim+.14*stroke;
    }
  }
  const dragon={
    kind:settings.kind??'ao-bing',config,object,body,motion,length,girth,link,
    head:head.root,tail,legs:legs.map(leg=>leg.root),
    /** Spine points and thickness (head first), read-only: effects and tests follow the body with them. */
    spine,thickness,
    get track(){return track;},
    get distance(){return distance;},
    set distance(value){distance=value;},
    /** Changes the path; the caller picks a `distance` where both paths meet. */
    setTrack(next,at=distance){track=next;distance=at;},
    /** Grows the whole dragon out of `point` ([x,y,z] in the parent): 0 is nothing, 1 full size. */
    setGrow(k,point=[0,0,0]){
      const g=Math.max(.001,Math.min(1,k));
      object.visible=k>.012;object.scale.setScalar(g);
      object.position.set(point[0]*(1-g),point[1]*(1-g),point[2]*(1-g));
    },
    update(dt){
      const step=Number.isFinite(dt)&&dt>0?dt:0;
      time+=step;blink=(blink+step)%4.42;
      wave=(wave+step*config.wave.speed*(1+.75*motion.swim))%(TAU*10);
      paddle=(paddle+step*(1.5+2.6*motion.swim))%TAU;
      if(object.visible)pose();
    },
    reset(){time=wave=paddle=blink=0;for(const key of Object.keys(motion))motion[key]=0;pose();},
  };
  pose();
  return dragon;
}
