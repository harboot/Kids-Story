import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';

// Lotus flowers that really open: every petal is hinged at the seed pod. All petals of a
// flower are one InstancedMesh, posed only when the flower moves.
const TAU=Math.PI*2;

/** A cupped petal, one unit long along +Y; +Z is outward. Closed, its tip leans over the pod. */
export function petalGeometry(THREE,{rows=7,columns=4,tint=[0xfff3ea,0xffc4cf,0xe86f92]}={}){
  const position=[],color=[],index=[],ink=new THREE.Color(),tip=new THREE.Color();
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    const v=j/rows,u=i/columns*2-1,wide=.5*(.34*(1-v)**2+Math.sin(Math.PI*Math.min(1,.10+.90*v**.82))**.78)*(j===rows?.02:1);
    position.push(u*wide,v,.20*Math.sin(Math.PI*v)-.29*v*v-.34*u*u*wide);
    ink.set(tint[0]).lerp(tip.set(tint[1]),smooth(v/.55)).lerp(tip.set(tint[2]),smooth((v-.45)/.55));color.push(ink.r,ink.g,ink.b);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){const a=j*(columns+1)+i,b=a+1,c=a+columns+1,d=c+1;index.push(a,b,c,b,d,c);}
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));geometry.setIndex(index);geometry.computeVertexNormals();
  return geometry;
}
// Outer petals open first and lie lowest: [count, length, width, hinge radius, hinge height, open angle, delay].
export const GRAND_RINGS=Object.freeze([[11,3.45,1.62,1.02,.42,1.50,0],[10,2.95,1.46,.96,.55,1.34,.16],[8,2.15,1.28,.88,.68,1.18,.32]]);
const CLOSED=[.02,-.01,-.03];

export function createLotus(THREE,kit,parent,{x=0,y=0,z=0,scale=1,rings=GRAND_RINGS,tint,name='Magic lotus',podRadius=1.12,podTop=.95}={}){
  const object=addGroup(THREE,parent,name,x,y,z);object.scale.setScalar(scale);
  const total=rings.reduce((n,[count])=>n+count,0),glow=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true,emissive:0xff9fb4,emissiveIntensity:0});
  const petals=new THREE.InstancedMesh(petalGeometry(THREE,{tint}),glow,total);petals.name=name+' petals';petals.frustumCulled=false;petals.instanceMatrix.setUsage(THREE.DynamicDrawUsage);object.add(petals);
  // The golden pod with its seeds, and a fringe of stamens.
  const {mesh,round,matte}=kit,pod=addGroup(THREE,object,name+' pod'),gold=matte(0xf0c04f),seed=matte(0x8fae4c),green=matte(0x5f9b57);
  mesh(new THREE.CylinderGeometry(podRadius,podRadius*.66,podTop*.62,20),green,0,podTop*.66,0,1,1,1,pod);mesh(new THREE.CylinderGeometry(podRadius*.98,podRadius,.05,20),gold,0,podTop-.025,0,1,1,1,pod);
  for(let i=0;i<16;i++){const a=i*TAU/16,r=podRadius*(i%2?.84:.60);mesh(round,seed,Math.sin(a)*r,podTop-.005,Math.cos(a)*r,podRadius*.055,podRadius*.03,podRadius*.055,pod);}
  for(let i=0;i<26;i++){const a=i*TAU/26,s=mesh(round,gold,Math.sin(a)*podRadius*1.10,podTop*.80+.07*(i%2),Math.cos(a)*podRadius*1.10,podRadius*.035,podRadius*.16,podRadius*.035,pod);s.rotation.set(Math.cos(a)*.5,0,-Math.sin(a)*.5);}
  const matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),spin=new THREE.Quaternion(),tilt=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),right=new THREE.Vector3(1,0,0),at=new THREE.Vector3(),size=new THREE.Vector3();
  let open=-1,sway=0;
  function pose(k,breath){
    let n=0;
    rings.forEach(([count,long,wide,radius,height,angle,delay],ring)=>{
      const amount=smooth((k-delay)/.68);
      for(let i=0;i<count;i++,n++){
        const a=(i+ring*.5)*TAU/count,theta=CLOSED[ring%3]+(angle-CLOSED[ring%3])*amount+breath*amount*.022*Math.sin(sway*1.2+i*1.7+ring);
        spin.setFromAxisAngle(up,a);tilt.setFromAxisAngle(right,theta);q.copy(spin).multiply(tilt);
        at.set(Math.sin(a)*radius,height,Math.cos(a)*radius);
        petals.setMatrixAt(n,matrix.compose(at,q,size.set(wide,long*(1+.03*(i%2)),long)));
      }
    });
    petals.instanceMatrix.needsUpdate=true;
  }
  pose(0,0);petals.computeBoundingSphere();petals.boundingSphere.radius*=1.6;petals.boundingBox=new THREE.Box3(new THREE.Vector3(-4.6,-.2,-4.6),new THREE.Vector3(4.6,4.4,4.6));
  return {object,petals,top:podTop*scale,get open(){return open;},
    /** 0 a closed bud .. 1 wide open; `light` 0..1 makes the petals glow. */
    set(k,light=0){open=k;glow.emissiveIntensity=light;},
    update(dt){sway+=dt;pose(Math.max(0,open),1);},reset(){open=0;sway=0;glow.emissiveIntensity=0;pose(0,0);}};
}
