import { addGroup } from '../../core/geometry.js';
import { createSplash } from '../../core/effects/splash.js';
import { smooth } from '../../core/story-timeline.js';

// The harmless magic of the duel (scene 6; scenes 7 and 9 may reuse it): Ao Bing's water
// stream and water guard, the great wave, and Nezha's sash woven into a shield.
const TAU=Math.PI*2;
const dynamic=(THREE,count)=>{const a=new THREE.BufferAttribute(new Float32Array(count*3),3);a.setUsage(THREE.DynamicDrawUsage);return a;};

/** A curved, pulsing stream of water between two moving points, with spray at its end. `size` scales its thickness. */
export function createWaterStream(THREE,parent,{size=1}={}){
  const links=26,sides=8,geometry=new THREE.BufferGeometry(),at=dynamic(THREE,(links+1)*sides),index=[];
  for(let i=0;i<links;i++)for(let k=0;k<sides;k++){const a=i*sides+k,b=i*sides+(k+1)%sides;index.push(a,a+sides,b,b,a+sides,b+sides);}
  geometry.setAttribute('position',at);geometry.setIndex(index);
  const object=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({color:0x8fe0f2,emissive:0x2f8fb8,emissiveIntensity:.45,flatShading:true,side:THREE.DoubleSide}));
  object.name='Dragon water stream';object.frustumCulled=false;object.raycast=()=>{};object.visible=false;parent.add(object);
  const spray=createSplash(THREE,parent,{count:80,color:0xd9f6fb,gravity:5,name:'Water stream spray'}),end=new THREE.Vector3(),t=new THREE.Vector3(),n=new THREE.Vector3(),b=new THREE.Vector3(),p=new THREE.Vector3(),q=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  let phase=0,wait=0;
  const point=(from,to,u,out)=>{out.copy(from).lerp(to,u);out.y+=.42*Math.sin(Math.PI*u);return out;};
  return {object,
    /** `reach` 0..1 is how far the water has come, `power` 0..1 its thickness. */
    update(dt,from,to,reach,power){
      phase=(phase+dt*9)%TAU;spray.update(dt);object.visible=power>.02&&reach>.02;
      if(!object.visible)return;
      for(let i=0;i<=links;i++){
        const u=i/links*reach;point(from,to,u,p);point(from,to,Math.min(1.02,u+.02),q);t.copy(q).sub(p).normalize();b.crossVectors(up,t).normalize();n.crossVectors(t,b);
        const r=size*power*(.09+.17*Math.min(1,u*2.2)+.035*Math.sin(phase-u*16))*(i===links&&reach<.98?.25:1);
        for(let k=0;k<sides;k++){const a=k*TAU/sides+u*5,c=Math.cos(a)*r,s=Math.sin(a)*r;at.setXYZ(i*sides+k,p.x+b.x*c+n.x*s,p.y+b.y*c+n.y*s,p.z+b.z*c+n.z*s);}
      }
      at.needsUpdate=true;wait+=dt;
      if(wait>.07){wait=0;point(from,to,reach,end);spray.emit(end,{amount:5,speed:1.7*Math.sqrt(size),spread:.85*size,size:.085*Math.sqrt(size)});}
    },
    burst(spot,amount=14){spray.emit(spot,{amount,speed:2.6,spread:.9,size:.09});},
    reset(){phase=wait=0;object.visible=false;spray.clear();},
  };
}

/**
 * The red sash winds itself into a dome in front of Nezha. A larger `radius` covers a whole
 * building; `lead` keeps that part of the ribbon as a band from `from` (his hand) to the dome.
 */
export function createSashShield(THREE,parent,{radius=1.42,width=.150,turns=5.2,steps=150,lead=0}={}){
  const geometry=new THREE.BufferGeometry(),at=dynamic(THREE,(steps+1)*4),paint=[],index=[],red=new THREE.Color(0xd5303c),deep=new THREE.Color(0xa9202f),gold=new THREE.Color(0xffc95c);
  // Four vertices across: gold edge, red silk, gold edge.
  for(let i=0;i<=steps;i++)for(const c of [gold,i%8<4?red:deep,i%8<4?red:deep,gold])paint.push(c.r,c.g,c.b);
  for(let i=0;i<steps;i++)for(let k=0;k<3;k++){const a=i*4+k;index.push(a,a+4,a+1,a+1,a+4,a+5);}
  geometry.setAttribute('position',at);geometry.setAttribute('color',new THREE.Float32BufferAttribute(paint,3));geometry.setIndex(index);
  const object=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x5a1016,side:THREE.DoubleSide,flatShading:true}));object.name='Red sash shield';object.frustumCulled=false;object.raycast=()=>{};object.visible=false;parent.add(object);
  const side=new THREE.Vector3(),rise=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);let spin=0;
  return {object,update(dt,centre,facing,amount,from=null){
    spin=(spin+dt*2.6)%TAU;object.visible=amount>.02;if(!object.visible)return;
    side.crossVectors(up,facing).normalize();rise.crossVectors(facing,side);
    const first=from?Math.round(steps*lead):0;
    for(let i=0;i<first;i++){
      // The band: it reaches out first, waving, and ends on the top of the dome.
      const u=i/first*Math.min(1,amount*2.2),w=Math.sin(Math.PI*u),h=width*(.45+.55*u);
      for(let k=0;k<4;k++){const o=[-1,-.78,.78,1][k]*h;at.setXYZ(i*4+k,from.x+(centre.x+facing.x*radius-from.x)*u+side.x*.30*w*Math.sin(u*9-spin*2)+side.x*o*.5,from.y+(centre.y+facing.y*radius-from.y)*u+w*(.9+.25*Math.sin(u*8-spin*2))+rise.y*o,from.z+(centre.z+facing.z*radius-from.z)*u+side.z*.30*w*Math.sin(u*9-spin*2)+rise.z*o);}
    }
    for(let i=first;i<=steps;i++){
      const u=(i-first)/(steps-first)*(first?smooth((amount-.35)/.65):amount),q=.05+u*1.32,a=u*turns*TAU+spin,half=width*(1-.25*u);
      for(let k=0;k<4;k++){
        const w=q+[-1,-.78,.78,1][k]*half/radius,c=Math.cos(w),s=Math.sin(w),r=radius*(1+.018*Math.sin(a*2+spin*3));
        at.setXYZ(i*4+k,centre.x+r*(facing.x*c+s*(side.x*Math.cos(a)+rise.x*Math.sin(a))),centre.y+r*(facing.y*c+s*(side.y*Math.cos(a)+rise.y*Math.sin(a))),centre.z+r*(facing.z*c+s*(side.z*Math.cos(a)+rise.z*Math.sin(a))));
      }
    }
    at.needsUpdate=true;
  },reset(){spin=0;object.visible=false;}};
}

/** A round guard of rippling water that turns the flying ring away. */
export function createWaterGuard(THREE,parent){
  const object=addGroup(THREE,parent,'Water guard'),material=new THREE.MeshLambertMaterial({color:0xa9ecf7,emissive:0x3aa0c8,emissiveIntensity:.6,flatShading:true,transparent:true,opacity:.72,depthWrite:false,side:THREE.DoubleSide});
  const rings=[.25,.52,.80,1.06].map((r,i)=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.065-.008*i,6,32),material);ring.name='Guard ripple';object.add(ring);return ring;});
  let time=0;object.visible=false;
  return {object,update(dt,centre,facing,amount){time+=dt;object.visible=amount>.02;if(!object.visible)return;object.position.copy(centre).addScaledVector(facing,.85);object.rotation.y=Math.atan2(facing.x,facing.z);object.scale.setScalar(.3+.7*amount);material.opacity=.72*amount;rings.forEach((ring,i)=>{ring.position.z=.10*Math.sin(time*5-i*1.2)-.06*i*i*.5;});},
    reset(){time=0;object.visible=false;}};
}

/**
 * The great wave: a curling breaker that rolls from its home toward `through` and on.
 * `run` 0..1 is its way across, `size` 0..1 its height; at run 0 it rises and falls in place.
 */
export function createGreatWave(THREE,parent,{home,through,length=14.5,water}){
  const profile=new THREE.CatmullRomCurve3([[-3.0,-.25],[-1.7,.45],[-.75,1.45],[-.10,2.45],[.50,2.98],[1.10,2.92],[1.45,2.50],[1.18,2.30],[.72,2.05],[.42,1.35],[.62,.55],[1.35,.02],[2.0,-.25]].map(([f,y])=>new THREE.Vector3(0,y,f))).getPoints(34);
  const across=30,position=[],color=[],index=[],ink=new THREE.Color(),deep=new THREE.Color(0x1f5f78),bright=new THREE.Color(0x4fb3bd),foam=new THREE.Color(0xeef8f4);
  for(let i=0;i<=across;i++){const s=i/across*2-1,e=Math.max(.02,(1-s*s)**.62);profile.forEach((p,j)=>{
    position.push(s*4.0,-.25+(p.y+.25)*e*(1+.05*Math.sin(s*9)),p.z*(.45+.55*e)-1.5*s*s+.10*Math.sin(s*7+j*.4));
    ink.copy(deep).lerp(bright,smooth(p.y/2.4)).lerp(foam,p.y>2.05?smooth((p.y-2.05)/.75):Math.sin(j*1.9+i*.8)>.86?.45:0);color.push(ink.r,ink.g,ink.b);
  });}
  const n=profile.length;for(let i=0;i<across;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+1,c=a+n,d=c+1;index.push(a,b,c,b,d,c);}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));geometry.setIndex(index);geometry.computeVertexNormals();
  const dx=through[0]-home[0],dz=through[1]-home[1],span=Math.hypot(dx,dz),object=addGroup(THREE,parent,'Great wave',home[0],water,home[1],Math.atan2(dx,dz)),body=addGroup(THREE,object,'Curling breaker');
  const wall=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}));wall.name='Breaker wall';body.add(wall);
  const crest=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshLambertMaterial({color:0xf3fbf8,flatShading:true}),34);crest.name='Breaker foam';crest.raycast=()=>{};body.add(crest);
  const matrix=new THREE.Matrix4();for(let i=0;i<34;i++){const s=(i+.5)/17-1,e=(1-s*s)**.62,k=.13+.15*((i*7)%5)/4;crest.setMatrixAt(i,matrix.makeScale(k*(.5+.5*e),k*.8*(.5+.5*e),k*(.5+.5*e)).setPosition(s*3.9,-.25+(i%2?2.75:3.18)*e,(i%2?1.36:.75)*(.45+.55*e)-1.5*s*s));}
  let time=0;
  return {object,/** The fraction of the way at which the wave reaches `through`. */ meets:span/length,
    pose(dt,run,size){time+=dt;object.position.set(home[0]+dx/span*length*run,water,home[1]+dz/span*length*run);const k=Math.max(.02,size);body.scale.set(.55+.45*k,k*(1+.05*Math.sin(time*1.6)),.6+.4*k);body.rotation.z=.02*Math.sin(time*1.1);object.visible=size>.03;},
    reset(){time=0;}};
}
