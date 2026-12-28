import {addGroup} from '../../core/geometry.js';

export function castle(THREE,scene,{mesh,box,round,matte},z){
  const keep=addGroup(THREE,scene,'Moonstone castle',0,0,z);
  const stone=matte(0xa4a2bc),trim=matte(0xded4c7),roof=matte(0x36466d),oak=matte(0x60435a);
  const glow=new THREE.MeshLambertMaterial({color:0xffce76,emissive:0x995222});
  mesh(box,stone,0,3,-2,14,6,4,keep);
  for(const x of [-7,-3,0,3,7]){
    const h=x===0?13:Math.abs(x)===3?8:10,d=x===0?-5:0;
    mesh(new THREE.CylinderGeometry(1.56,1.85,h,12),stone,x,h/2,d,1,1,1,keep);
    for(const y of [1,h-1,h])mesh(new THREE.CylinderGeometry(1.9,1.9,.28,12),trim,x,y,d,1,1,1,keep);
    mesh(new THREE.ConeGeometry(2.2,4.8,12),roof,x,h+2.5,d,1,1,1,keep);
    mesh(round,glow,x,h+5,d,.2,.35,.2,keep);
    for(let y=3;y<h-1;y+=2)for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      mesh(box,glow,x+1.66*Math.sin(a),y,d+1.66*Math.cos(a),.42,1,.32,keep).rotation.y=a;
    }
  }
  for(const [r,m,d] of [[1.65,trim,.1],[1.38,oak,.25]]){
    mesh(box,m,0,1.25,d,r*2,2.5,.3,keep);
    mesh(round,m,0,2.5,d,r,r,.16,keep);
  }
  for(const x of [-.9,0,.9])mesh(box,glow,x,2.7,.45,.18,.63,.1,keep);
  return {object:keep,light(k){glow.color.setHex(0xffce76).lerp(new THREE.Color(0xffffee),k);}};
}
