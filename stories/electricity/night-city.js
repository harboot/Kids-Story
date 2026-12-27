import { addGroup } from '../../core/geometry.js';
import { createOutside } from '../../core/outside.js';
import { createHitBox } from '../../core/story-scene.js';
import { siteUrl } from '../../core/site-url.js';

export const CITY_BUILDINGS=Object.freeze([
  [-8,-14,7.4,13,6.8,0],[0,-14,7.8,12.2,6.8,0],[8.2,-14,7.6,17.2,6.8,0],
  [-14.8,-6.6,7.6,15,7.5,Math.PI/2],[-14.8,2.3,7.6,10.4,7.5,Math.PI/2],[-14.8,11.1,7.6,14.4,7.5,Math.PI/2],
  [14.8,-6.6,7.6,18,7.5,-Math.PI/2],[14.8,2.3,7.6,12.3,7.5,-Math.PI/2],[14.8,11.1,7.6,15.6,7.5,-Math.PI/2],
  [-8,16.1,7.5,12.5,6.8,Math.PI],[8,16.1,7.5,14.8,6.8,Math.PI],
]);
export const CITY_LIGHTS=Object.freeze([[-5.1,3.7],[5.4,3.7],[-7.6,-5.8],[7.6,-5.8],[-8.5,8.2],[8.5,8.2]]);
export function nightCityGround(x,z){
  for(const [bx,bz,w,h,d,yaw] of CITY_BUILDINGS){
    const dx=x-bx,dz=z-bz,px=dx*Math.cos(yaw)-dz*Math.sin(yaw),pz=dx*Math.sin(yaw)+dz*Math.cos(yaw);
    if(Math.abs(px)<w/2+.22&&Math.abs(pz)<d/2+.22)return h+.8;
  }
  for(const [a,b] of CITY_LIGHTS)if(Math.hypot(x-a,z-b)<.65)return 4.15;
  if(Math.abs(x)<4&&Math.abs(z+10.42)<.45)return 8.25;
  return .16;
}

export function createNightCity(THREE,scene,kit,{signal}={}){
  const outside=createOutside(THREE,scene,kit.shapes,{sky:{below:0x18253e,horizon:0x2e3d56,above:0x12203a},
    tints:[0x526073,0x4c5969,0x56606c],edge:0x45536b,land:-.05});
  const root=addGroup(THREE,scene,'Downtown night district'),s=kit.shapes(root);
  const powered=[],lights=[],targets=[];
  const glow=(color,strength=2.25)=>{
    const m=new THREE.MeshLambertMaterial({color:0x202d38,emissive:color,emissiveIntensity:0});
    powered.push({m,color:new THREE.Color(color),dark:new THREE.Color(0x18232e),strength});return m;
  };
  const windowWarm=glow(0xffd19a,1.55),windowCool=glow(0x86cbea,1.05),streetGlow=glow(0xffdb9c,2.8);
  const neon=[glow(0xff73ba,2.8),glow(0x6ce9ec,2.5),glow(0xffb55d,2.5),glow(0xa8a1ff,2.4)];
  const mesh=(m,x,y,z,w,h,d,parent=root)=>kit.mesh(kit.box,m,x,y,z,w,h,d,parent);
  // A broad pedestrian plaza, with traffic lanes behind and on either side. 
  s.box(0x3c4859,0,.006,0,11.1,.065,100);
  s.box(0x3b4556,0,.013,-6.5,96,.05,5.5);
  s.box(0x84909a,0,.055,1.8,17.2,.13,8.4);
  for(let i=-8;i<=8;i++)for(let j=0;j<5;j++)s.box((i+j)%2?0x929ca2:0x9fa8ac,i, .124,-1.65+j*1.72,.97,.025,1.69);
  for(const x of [-10.1,10.1])s.box(0x84909a,x,.075,0,1.75,.16,55);
  for(let i=-20;i<=20;i++)s.box(0xc9c2a6,i*2.3,.044,-6.5,1.03,.016,.095);
  for(const x of [-5.9,5.9])for(let i=0;i<6;i++)s.box(0xddd9c3,x,.046,-8.7+i*.78,2.0,.018,.35);
  // Street-facing shopfronts under tall office and apartment blocks.
  const colors=[0x5e7286,0x8593a4,0x59697e,0x8e817e,0x627c86];
  function building([x,z,w,h,d,yaw],i){
    const g=addGroup(THREE,root,'Downtown building '+(i+1),x,.065,z,yaw),b=kit.shapes(g),front=d/2;
    b.box(colors[i%colors.length],0,h/2,0,w,h,d);
    b.box(0xa3aab0,0,h+.1,0,w+.28,.20,d+.28);
    b.box(0x485667,0,h+.38,-d*.18,w*.57,.5,d*.48);
    for(const side of [-1,1]){
      for(let row=0;3.95+row*1.45<h-.55;row++){
        const y=3.95+row*1.45;
        for(let col=0;col<4;col++){
          const px=(col-1.5)*w*.225;
          b.box(0x435568,px,y,side*(front+.025),w*.183,.98,.085);
          mesh((row+col+i)%3===0?windowCool:windowWarm,px,y,side*(front+.08),w*.143,.75,.035,g);
        }
        for(let col=0;col<3;col++){
          const pz=(col-1)*d*.26;
          b.box(0x445367,side*(w/2+.025),y,pz,.085,.98,d*.19);
          mesh((row+col)%2?windowWarm:windowCool,side*(w/2+.08),y,pz,.035,.75,d*.15,g);
        }
      }
    }
    // Shop glass, shelves, signs and awnings; the colour comes from shared switchable materials.
    b.box(0x34454f,0,1.6,front+.065,w-.46,2.95,.16);
    for(const px of [-w*.29,w*.29]){
      mesh(windowWarm,px,1.48,front+.16,w*.26,2.18,.045,g);
      b.box(0x75818d,px,.73,front+.20,w*.26,.095,.06);
      b.box(0x75818d,px,1.45,front+.205,.07,2.18,.055);
      for(let j=0;j<3;j++)b.box([0xb48c70,0x71999a,0xbfaa71][j],px+(j-1)*w*.065,.93+(.14*(j%2)),front+.22,.27,.32,.10);
    }
    b.box(0x667d8a,0,1.43,front+.18,1.12,2.55,.13);
    mesh(windowCool,0,1.83,front+.26,.85,1.47,.022,g);
    b.box(0xbec4bf,.32,1.25,front+.28,.08,.30,.08);
    const sign=addGroup(THREE,g,'Illuminated shop neon box',0,3.17,front+.26),n=kit.shapes(sign),nm=neon[i%neon.length];
    n.box(0x2d3747,0,0,0,w*.84,.68,.25);
    mesh(nm,0,.27,.15,w*.80,.08,.065,sign);mesh(nm,0,-.27,.15,w*.80,.08,.065,sign);
    for(const px of [-w*.39,w*.39])mesh(nm,px,0,.15,.075,.51,.065,sign);
    // Original pictograms for cafe, store and other shops, no external brand assets.
    for(let k=0;k<5;k++){const bar=mesh(nm,(k-2)*.36,0,.157,.25,.11+.06*(k%3),.055,sign);bar.rotation.z=(k%2?-.38:.38);}
    for(let j=0;j<9;j++){
      b.box(j%2?0xc1a28a:0x718e9a,-w*.38+j*w*.095,2.77,front+.65,w*.094,.11,.82).rotation.x=.22;
    }
    if(i===0||i===2)targets.push({id:i===0?'city-shop':'city-neon',object:sign,hit:createHitBox(THREE,sign,{radius:1.3})});
  }
  CITY_BUILDINGS.forEach(building);
  // Large digital advertising screen above the central storefront; display the actual app logo.
  const board=addGroup(THREE,root,'Large digital advertising billboard',0,6.55,-10.42),b=kit.shapes(board);
  b.box(0x24313e,0,0,0,7.50,3.4,.30);
  const screenMat=new THREE.MeshBasicMaterial({color:0x06101f});
  const screen=mesh(screenMat,0,0,.17,7.22,3.06,.035,board);screen.name='Billboard screen';
  for(const y of [-1.58,1.58])mesh(neon[1],0,y,.20,7.35,.065,.06,board);
  for(const x of [-3.64,3.64])mesh(neon[1],x,0,.20,.065,3.16,.06,board);
  const logoMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,alphaTest:.02,depthWrite:false});
  const logo=new THREE.Mesh(new THREE.PlaneGeometry(6.7,6.7*373/1260),logoMat);logo.name='Harboot app advertising logo';logo.position.set(0,0,.215);logo.visible=false;board.add(logo);
  let loaded=false;
  if(typeof document!=='undefined'){
    logoMat.map=new THREE.TextureLoader().load(siteUrl('./assets/harboot-story-logo.webp'),()=>{if(!signal?.aborted)loaded=true;});
    logoMat.map.colorSpace=THREE.SRGBColorSpace;logoMat.map.anisotropy=4;
  }
  // LED accent strips frame the logo and animate even before its texture loads.
  const ads=addGroup(THREE,board,'Billboard animated accents',0,0,.22);
  for(let i=0;i<6;i++)mesh(neon[i%4],-2.72+i*1.09,-1.23,0,.74,.09,.035,ads);
  targets.push({id:'city-billboard',object:board,hit:createHitBox(THREE,board,{radius:2.1})});
  for(const [i,[x,z]] of CITY_LIGHTS.entries()){
    const pole=addGroup(THREE,root,'City street lamp',x,.14,z),p=kit.shapes(pole);
    p.pipe(0x506375,0,1.9,0,.065,.115,3.8,10);p.pipe(0x727e89,0,.15,0,.19,.25,.30,10);
    p.box(0x53697b,0,3.78,.31,.12,.14,.65);
    const bulb=mesh(streetGlow,0,3.66,.59,.35,.11,.48,pole);bulb.name='City street light bulb';
    p.box(0x3f5167,0,3.80,.59,.47,.16,.66);
    if(i<2){const light=new THREE.PointLight(0xffdb9b,0,10,2);light.name='Blackout street light';light.position.set(0,3.45,.55);pole.add(light);lights.push(light);}
    if(i===0)targets.push({id:'city-streetlamp',object:pole,hit:createHitBox(THREE,pole,{radius:.7,y:2.2})});
  }
  // Benches, planters and bollards in the pedestrian area.
  for(const px of [-7.1,7.1]){
    for(const pz of [-1.2,5.1]){
      s.box(0x76838a,px,.25,pz,1.05,.5,1.05);outside.tree(px,pz,1.0,0x437c69);
      s.box(0x8b6f60,px*.78,.53,pz,1.9,.13,.56);
      s.box(0x8b6f60,px*.78,.87,pz-.26,1.9,.47,.12);
      for(const dx of [-.7,.7])s.box(0x596b74,px*.78+dx,.3,pz,.12,.45,.42);
    }
  }
  for(let i=0;i<10;i++){const x=-8.1+i*1.8;s.pipe(0x657481,x,.47,-2.33,.075,.095,.70,8);s.pipe(0xd3b66b,x,.67,-2.33,.087,.087,.075,8);}
  // Middle and far skyline, all window lights share the blackout state.
  const skyline=addGroup(THREE,root,'Extended city skyline');
  for(let i=0;i<60;i++){
    const a=i*2.39996,r=27+(i%7)*5.7,x=Math.cos(a)*r,z=Math.sin(a)*r,w=4.4+(i%3)*1.1,h=6.8+(i%9)*1.25;
    const g=addGroup(THREE,skyline,'Distant building',x,0,z,Math.atan2(-x,-z)),q=kit.shapes(g);
    q.box(colors[i%5],0,h/2,0,w,h,w);q.box(0x7e8794,0,h+.09,0,w+.2,.18,w+.2);
    for(let y=1.5;y<h-.45;y+=1.5)for(let j=-1;j<=1;j++){
      mesh((i+j)%3?windowWarm:windowCool,j*w*.28,y,w/2+.035,w*.16,.74,.043,g);
    }
    if(i%4===0){q.box(0x57677b,0,h+.5,0,w*.54,.8,w*.54);q.pipe(0x6a7e93,0,h+1.4,0,.055,.10,1.7,6);}
  }
  // Natural moonlight remains; only human-made electrical sources go out.
  const moonMat=new THREE.MeshBasicMaterial({color:0xd0d9e5});
  kit.mesh(kit.round,moonMat,-34,34,-57,2.25,2.25,2.25,scene).name='Night moon';
  outside.trees(90,23,63,[0x3d655d,0x50746b,0x386259],(x,z)=>Math.abs(x)>17&&Math.abs(z)>17);
  function update(power,time,react={}){
    const cap=Math.max(0,Math.min(1,power));
    for(const {m,color,dark,strength} of powered){m.color.copy(dark).lerp(color,cap);m.emissiveIntensity=strength*cap;}
    for(const light of lights)light.intensity=17*cap*(1-.55*(react['city-streetlamp']||0));
    screenMat.color.setRGB(.048*cap,.099*cap,.175*cap);
    logo.visible=loaded&&cap>.015;logoMat.opacity=cap*(1-.7*(react['city-billboard']||0));
    ads.visible=cap>.025;ads.position.x=.08*Math.sin(time*1.8);
    for(const target of targets)if(target.id==='city-shop'||target.id==='city-neon'){
      target.object.scale.setScalar(1+.025*(react[target.id]||0));
    }
  }
  return {root,targets,update,screen,logo};
}
