import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';

// Original friendly battery-powered robot. Compact standing proportions are
// shared by the ten story scenes and the tabletop AR character.
export function createLumi(THREE, scene, kit, { x, z }) {
  const object=addGroup(THREE,scene,'Lumi',x,0,z);
  const body=addGroup(THREE,object,'Lumi body');
  const shell=new THREE.MeshStandardMaterial({color:0xe7f4f3,roughness:.32,metalness:.12});
  const teal=new THREE.MeshStandardMaterial({color:0x169ca8,roughness:.35,metalness:.18});
  const dark=new THREE.MeshStandardMaterial({color:0x243b4b,roughness:.46,metalness:.12});
  const visor=new THREE.MeshStandardMaterial({color:0x102333,roughness:.25,metalness:.15});
  const cyan=new THREE.MeshLambertMaterial({color:0x84ffff,emissive:0x32f5ff,emissiveIntensity:1.5});
  const faceLight=new THREE.MeshLambertMaterial({color:0xc5fff9,emissive:0x76ffee,emissiveIntensity:1.5});
  const gold=new THREE.MeshLambertMaterial({color:0xffd66c,emissive:0xffb52e,emissiveIntensity:1.15});
  const lights=[[cyan,0x84ffff,0x16404a,1.5],[faceLight,0xc5fff9,0x152c35,1.5],[gold,0xffd66c,0x493e26,1.15]];
  const sphere=new THREE.SphereGeometry(1,16,10);
  const mesh=(parent,name,geo,mat,x,y,z,sx=1,sy=1,sz=1)=>{
    const m=kit.mesh(geo,mat,x,y,z,sx,sy,sz,parent);m.name=name;return m;
  };
  const ball=(parent,name,mat,x,y,z,a,b=a,c=a)=>mesh(parent,name,sphere,mat,x,y,z,a,b,c);
  // Beveled rounded rectangles read as molded housings from every angle.
  function pod(parent,name,mat,x,y,z,w,h,d,r,bevel=.025){
    const a=-w/2,b=-h/2,c=w/2,e=h/2,shape=new THREE.Shape();
    shape.moveTo(a+r,b);shape.lineTo(c-r,b);shape.quadraticCurveTo(c,b,c,b+r);
    shape.lineTo(c,e-r);shape.quadraticCurveTo(c,e,c-r,e);shape.lineTo(a+r,e);
    shape.quadraticCurveTo(a,e,a,e-r);shape.lineTo(a,b+r);shape.quadraticCurveTo(a,b,a+r,b);
    const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:5,steps:1});
    geo.translate(0,0,-d/2);
    return mesh(parent,name,geo,mat,x,y,z);
  }
  const band=(parent,name,mat,x,y,z,r,t,axis='z')=>{
    const m=mesh(parent,name,new THREE.TorusGeometry(r,t,8,24),mat,x,y,z);
    if(axis==='x')m.rotation.y=Math.PI/2;if(axis==='y')m.rotation.x=Math.PI/2;
    return m;
  };
  function strip(parent,name,mat,points,r=.017){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    return mesh(parent,name,new THREE.TubeGeometry(curve,16,r,6,false),mat,0,0,0);
  }
  // White molded shell, teal waist, underbody, articulated feet.
  pod(body,'Lumi chassis',shell,0,.54,0,.76,.73,.53,.18,.035);
  pod(body,'',teal,0,.27,0,.65,.21,.51,.10,.025);
  for(const side of [-1,1]){
    ball(body,'',dark,side*.225,.18,0,.12,.16,.13);
    pod(body,'Lumi foot',dark,side*.25,.103,.075,.29,.15,.35,.065,.018);
    pod(body,'',teal,side*.25,.159,.13,.27,.083,.26,.04,.012);
    pod(body,'Lumi foot LED',cyan,side*.25,.145,.257,.15,.032,.016,.014,.004);
  }
  pod(body,'Lumi chest power panel',dark,0,.56,.285,.37,.34,.065,.085,.018);
  band(body,'Lumi power ring',cyan,0,.58,.34,.105,.012);
  pod(body,'Lumi power switch LED',gold,0,.602,.355,.034,.112,.015,.012,.004);
  for(const side of [-1,1]){
    strip(body,'Lumi neon body strip',cyan,[[side*.26,.82,.294],[side*.33,.73,.303],[side*.33,.47,.303],[side*.26,.36,.294]],.019);
    // Side-mounted glowing seams and rear housing make the 360° silhouette useful.
    strip(body,'Lumi neon side strip',cyan,[[side*.401,.72,-.15],[side*.416,.58,-.05],[side*.41,.45,.12]],.013);
  }
  pod(body,'Lumi battery housing',teal,0,.56,-.30,.39,.46,.11,.075,.019);
  for(let i=0;i<3;i++)pod(body,'',dark,0,.65-i*.072,-.364,.23,.025,.015,.009,.004);
  strip(body,'Lumi rear battery LED',cyan,[[-.14,.76,-.371],[0,.76,-.371],[.14,.76,-.371]],.015);
  // Articulated arms have visible shoulder joints, white armor and small fingers.
  const arms=[-1,1].map(side=>{
    const shoulder=addGroup(THREE,body,'Lumi shoulder '+side,side*.44,.72,0);
    ball(shoulder,'',dark,0,0,0,.126);
    band(shoulder,'Lumi shoulder LED',cyan,side*.10,0,0,.083,.014,'x');
    const lower=addGroup(THREE,shoulder,'Lumi arm '+side,side*.045,-.12,0);
    pod(lower,'',shell,0,-.065,0,.18,.23,.20,.075,.016);
    ball(lower,'',teal,0,-.214,0,.115,.09,.11);
    pod(lower,'Lumi hand',dark,0,-.30,.016,.20,.14,.19,.055,.015);
    for(const finger of [-1,1])pod(lower,'',shell,finger*.051,-.355,.038,.08,.075,.12,.032,.009);
    return {side,shoulder,lower};
  });
  ball(body,'',dark,0,.94,0,.18,.105,.18);
  band(body,'Lumi neck LED',cyan,0,.941,0,.16,.016,'y');
  const head=addGroup(THREE,body,'Lumi head',0,1.16,0);
  pod(head,'Lumi helmet',shell,0,0,0,.89,.50,.58,.16,.035);
  pod(head,'Lumi visor trim',teal,0,.005,.285,.80,.405,.065,.14,.020);
  pod(head,'Lumi dark visor',visor,0,.005,.337,.73,.35,.045,.12,.014);
  const eyes=[-1,1].map(side=>ball(head,'Lumi luminous eye',faceLight,side*.161,.052,.382,.071,.095,.029));
  strip(head,'Lumi smile',faceLight,[[-.092,-.08,.386],[-.045,-.113,.386],[0,-.119,.386],[.045,-.113,.386],[.092,-.08,.386]],.014);
  for(const side of [-1,1]){
    ball(head,'Lumi cheek LED',gold,side*.275,-.052,.375,.034,.020,.015);
    ball(head,'',dark,side*.482,0,0,.074,.157,.157);
    band(head,'Lumi ear LED',cyan,side*.548,0,0,.107,.017,'x');
    ball(head,'',teal,side*.555,0,0,.025,.07,.07);
  }
  strip(head,'Lumi helmet LED',cyan,[[-.24,.205,-.329],[0,.235,-.329],[.24,.205,-.329]],.014);
  ball(head,'',dark,0,.291,-.06,.085,.045,.085);
  const antenna=addGroup(THREE,head,'Lumi antenna',0,.31,-.06);
  mesh(antenna,'',new THREE.CylinderGeometry(.024,.034,.16,10),teal,0,.062,0);
  ball(antenna,'Lumi antenna LED',gold,0,.158,0,.065);
  const hit=createHitBox(THREE,object,{radius:.82,y:.82});
  let t=0,amount=0,powered=true;
  function setPower(on){
    powered=Boolean(on);
    for(const [mat,lit,unlit,intensity] of lights){
      mat.color.setHex(powered?lit:unlit);mat.emissiveIntensity=powered?intensity:0;
    }
    if(!powered){t=amount=0;pose(false);}
    else pose(true);
  }
  function pose(on){
    if(!on){
      body.position.y=0;head.rotation.set(.23,0,0);antenna.rotation.z=0;
      for(const eye of eyes)eye.scale.y=.095;
      for(const {side,shoulder,lower} of arms){shoulder.rotation.set(0,0,side*.10);lower.rotation.set(0,0,0);}
      return;
    }
    // An occasional wave, curious head tilt, regular blink and small happy hop.
    const cycle=t%7.5,wave=Math.max(amount,Math.max(0,Math.sin(Math.PI*Math.max(0,Math.min(1,(cycle-2.2)/2.1)))));
    const hop=Math.max(0,Math.sin(Math.PI*Math.max(0,Math.min(1,(cycle-5.4)/.75))));
    body.position.y=.025*(1-Math.cos(t*2.3))+.12*amount+.075*hop;
    head.rotation.set(-.04*Math.sin(t*1.7),.20*Math.sin(t*1.25)+.20*amount*Math.sin(t*5),.085*Math.sin(t*1.8));
    antenna.rotation.z=.13*Math.sin(t*3.1);
    const blink=1-.93*Math.max(0,1-Math.abs(t%3.4-3.12)/.12);
    for(const eye of eyes)eye.scale.y=.095*blink;
    for(const {side,shoulder,lower} of arms){
      shoulder.rotation.z=side*(.18+.12*Math.sin(t*2+side)+ (side===1?1.72*wave: .35*amount));
      lower.rotation.z=side*(.10+(side===1?wave*(.24+.30*Math.sin(t*8)):0));
    }
    cyan.emissiveIntensity=1.35+.25*Math.sin(t*2.2);
  }
  function update(dt,react=0){if(!powered)return;t+=Math.max(0,dt);amount+=Math.max(-dt*2,Math.min(dt*2,react-amount));pose(true);}
  function reset(){t=amount=0;setPower(true);}
  reset();
  return {id:'lumi',object,hit,update,reset,setPower,get powered(){return powered;},get lift(){return body.position.y;}};
}
