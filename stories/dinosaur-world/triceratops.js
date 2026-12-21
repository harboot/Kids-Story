import { createDinosaurActions } from './dinosaur-engine.js';

export function createTriceratops(THREE, scene, kit, sound) {
  const { mesh, matte } = kit;
  const group = (parent, name, x=0,y=0,z=0) => { const g=new THREE.Group(); g.name=name; g.position.set(x,y,z); parent.add(g); return g; };
  const root=group(scene,'Triceratops'), torso=group(root,'Breathing torso',0,1.65,0);
  const skin=matte(0x657b45), light=matte(0x83965a), dark=matte(0x455635), belly=matte(0xa8a879);
  const frill=matte(0x8c573d), rim=matte(0xc18c55), horn=matte(0xe2d4ad), claw=matte(0x615346), eye=matte(0xd4a347), black=matte(0x201f18);
  const sphere=new THREE.SphereGeometry(1,20,12);
  const ball=(parent,m,x,y,z,sx,sy,sz)=>mesh(sphere,m,x,y,z,sx,sy,sz,parent);
  function taper(parent,m,a,b,r1,r2) {
    const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
    const mid=new THREE.Vector3(...a).addScaledVector(v,.5);
    const p=mesh(new THREE.CylinderGeometry(r2,r1,v.length(),12),m,...mid.toArray(),1,1,1,parent);
    p.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()); return p;
  }
  ball(torso,skin,0,.22,-.25,1.16,1.03,1.85);
  ball(torso,belly,0,-.31,-.05,.94,.63,1.47);
  ball(torso,skin,0,.27,1.08,.98,.87,1.08);
  ball(torso,dark,0,.83,-.5,.81,.43,1.46);
  const tail=group(root,'Tail',0,1.55,-1.75);
  taper(tail,skin,[0,0,0],[0,-.19,-1.0],.55,.34);
  taper(tail,skin,[0,-.19,-1],[0,-.36,-1.9],.34,.15);
  taper(tail,dark,[0,-.36,-1.9],[0,-.44,-2.65],.15,.015);
  const legs=[];
  for(const side of [-1,1]) for(const z of [-1.17,1.02]) {
    const front=z>0, leg=group(root,front?'Foreleg':'Hindleg',side*.78,1.22,z);
    ball(leg,skin,0,-.14,0,front?.36:.47,.64,.45);
    ball(leg,light,0,-.68,.06,.31,.47,.33);
    ball(leg,dark,0,-1.02,.16,.36,.21,.44);
    for(let i=-1;i<=1;i++)ball(leg,claw,i*.18,-1.06,.44,.09,.12,.15);
    legs.push(leg);
  }
  const neck=group(root,'Neck and head',0,1.97,1.55);
  ball(neck,skin,0,0,.17,.75,.69,.87);
  // Wide shield-like bony frill, with a thicker colored margin.
  const shield=ball(neck,rim,0,.61,.34,1.23,1.11,.21); shield.rotation.x=-.18;
  const inner=ball(neck,frill,0,.61,.49,1.11,.98,.16); inner.rotation.x=-.18;
  for(let i=0;i<13;i++){const a=Math.PI*i/12;ball(neck,horn,Math.cos(a)*1.17,.55+Math.sin(a)*1.02,.39,.125,.17,.12);}
  ball(neck,light,0,.14,.85,.77,.69,.89);
  ball(neck,skin,0,-.18,1.48,.52,.38,.59);
  ball(neck,claw,0,-.21,1.91,.38,.26,.29);
  const jaw=group(neck,'Lower jaw',0,-.33,1.22);
  ball(jaw,belly,0,-.10,.34,.43,.15,.52);
  ball(jaw,claw,0,-.06,.75,.30,.12,.16);
  const eyes=[];
  for(const side of [-1,1]){
    ball(neck,dark,side*.68,.33,1.02,.12,.22,.23);
    const e=ball(neck,eye,side*.75,.34,1.12,.075,.13,.14);e.name='Eye';eyes.push(e);
    const p=ball(neck,black,side*.803,.34,1.15,.04,.075,.065);p.name='Pupil';eyes.push(p);
    ball(neck,black,side*.39,-.025,1.75,.055,.063,.095);
    // The two long brow horns.
    const a=[side*.48,.55,.96], b=[side*.57,1.02,1.51], c=[side*.63,1.42,2.10];
    taper(neck,horn,a,b,.21,.12); taper(neck,horn,b,c,.12,.012);
  }
  taper(neck,horn,[0,.02,1.69],[0,.56,1.94],.16,.085);
  taper(neck,horn,[0,.56,1.94],[0,.75,2.08],.085,.01);
  // Low relief pebbled scales on visible flanks; baked by the story mesh merger.
  for(const side of [-1,1]) for(let j=0;j<7;j++) for(let i=0;i<3;i++){
    const z=-1.42+j*.42, y=.08+i*.24, x=side*(.99*Math.sqrt(Math.max(.2,1-(z+.25)**2/3.5))-i*.025);
    ball(torso,(i+j)%3===0?dark:light,x,y,z,.055,.085,.11);
  }
  const actions=createDinosaurActions(['nod','stomp','eat'],sound);
  function update(dt){
    actions.update(dt);
    const [nod,stomp,eat]=actions.weights, t=actions.phase;
    torso.scale.set(1+.012*Math.sin(t*1.8),1+.018*Math.sin(t*1.8),1);
    tail.rotation.y=.065*Math.sin(t*1.2)+.19*nod*Math.sin(t*4);
    neck.rotation.y=.05*Math.sin(t*.9)+.31*nod*Math.sin(t*4);
    neck.rotation.x=.04*Math.sin(t*1.5)+.65*eat-.12*nod;
    jaw.rotation.x=-.17*eat*(.5+.5*Math.sin(t*11));
    legs[3].position.y=1.22+.24*stomp; legs[3].rotation.x=-.22*stomp;
    const blink=1-.88*Math.pow(Math.max(0,Math.cos(t*1.2)),100);
    for(const eye of eyes)eye.scale.y=(eye.name==='Eye'?.13:.075)*blink;
  }
  return {id:'triceratops',object:root,actions,onTap:()=>actions.tap(),update,reset(){actions.reset();update(0);}};
}
