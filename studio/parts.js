import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const N=0x1c2c4d, B=0x354669, D=0x101b32, W=0xfafaff, S=0xafbed7, M=0x788cae, O=0xff6d00, Y=0xffac00, C=0x36edff, G=0x07c48c, R=0xf24a37, PI=Math.PI
const geo=new Map(),mats=new Map()
function cached(key,make){if(!geo.has(key))geo.set(key,make());return geo.get(key)}
export function node(p,x=0,y=0,z=0,rot=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);g.rotation.y=rot;return g}
export function mech(p){p.userData.motion=true;return p}
export function plastic(c){
 if(c.isMaterial)return c
 if(!mats.has(c)){
  const m=[C,0xbfffff,0x6dffbd].includes(c)?new T.MeshBasicMaterial({color:c}):new T.MeshPhongMaterial({color:c,shininess:c===M||c===S?56:38,specular:c===M||c===S?0xb8bed0:0x343543})
  if(!m.isMeshBasicMaterial)m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 refl=reflect(vec3(0.,0.,-1.),normal);
  float rim=pow(1.-max(normal.z,0.),3.);
  float box1=smoothstep(.88,.96,dot(refl,normalize(vec3(-.6,.86,.35))));
  float box2=smoothstep(.86,.98,dot(refl,normalize(vec3(.86,.22,-.48))));
  outgoingLight += vec3(.4,.52,.8)*rim*.27 + vec3(.78,.86,1.)*(box1*.079+box2*.22);
  #include <opaque_fragment>`);
  }
  mats.set(c,m)
 }
 return mats.get(c)
}
function mesh(p,g,c,x,y,z){let m=new T.Mesh(g,plastic(c));p.add(m);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m}
export function box(p,c,x,y,z,w,h,d,r=.04,seg=2){
 r=Math.min(r,w/2,h/2,d/2)
 return mesh(p,cached([w,h,d,r,seg].join(),()=>r?new RoundedBoxGeometry(w,h,d,seg,r):new T.BoxGeometry(w,h,d)),c,x,y,z)
}
export function ball(p,c,x,y,z,w,h=w,d=w){
 let m=mesh(p,cached('sphere',()=>new T.SphereGeometry(1,28,18)),c,x,y,z);m.scale.set(w,h,d);return m
}
export function cyl(p,c,x,y,z,r,h,axis='y',top=r,n=40){
 let m=mesh(p,cached(['c',r,top,h,n].join(),()=>new T.CylinderGeometry(top,r,h,n)),c,x,y,z)
 if(axis==='z')m.rotation.x=PI/2
 if(axis==='x')m.rotation.z=PI/2
 return m
}
export function line(p,c,a,b,r,round=false){
 const start=new T.Vector3(...a),end=new T.Vector3(...b),ctr=start.clone().lerp(end,.5)
 const m=cyl(p,c,...ctr.toArray(),r,start.distanceTo(end),'y',r,16)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
 if(round){ball(p,c,...a,r);ball(p,c,...b,r)}return m
}
export function tube(p,c,pts,r){
 const curve=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)))
 return mesh(p,new T.TubeGeometry(curve,Math.max(16,pts.length*4),r,10,false),c,0,0,0)
}
export function tex(w,h,draw){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function decal(p,x,y,z,w,h,map){
 let m=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z)
 m.castShadow=m.receiveShadow=false;return m
}
const blur=tex(256,256,ctx=>{const g=ctx.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'white');g.addColorStop(.33,'#ffffffae');g.addColorStop(.7,'#ffffff30');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,256,256)})
export function shade(p,x,z,w,d,a=.65,y=.009){
 const m=decal(p,x,y,z,w,d,blur);m.material.color.set(0x1b2746);m.material.opacity=a;m.rotation.x=-PI/2;return m
}
export function lamp(p,x,y,z,w,h,c=C){
 box(p,D,x,y,z,w+.12,h+.085,.06,.03)
 box(p,c,x,y,z+.045,w,h,.056,.026)
 const m=decal(p,x,y,z+.08,w*1.18+Math.min(w,h)*4,h*1.18+Math.min(w,h)*4,blur);m.material.color.set(c);m.material.blending=T.AdditiveBlending;m.material.opacity=.24
}
export function tick(p,x,y,z,s,c=G){
 const g=node(p,x,y,z);g.scale.setScalar(s)
 line(g,c,[-.29,0,0],[-.07,-.2,0],.067,true);line(g,c,[-.07,-.2,0],[.31,.25,0],.067,true);return g
}
export function label(p,str,x,y,z,w,h,color='#122444',size=110){
 const t=tex(800,Math.round(800*h/w),(ctx,W,H)=>{ctx.font='bold '+size+'px Arial';ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,W/2,H*.52,W-10)})
 return decal(p,x,y,z,w,h,t)
}
export function groupMeshes(root){
 // Bake stationary parts together within each joint to keep draw calls down.
 root.updateMatrixWorld(true)
 function batch(g){
  const inv=g.matrixWorld.clone().invert(),bins=new Map()
  function scan(n){
   if(n!==g&&n.userData.motion){batch(n);return}
   if(n.isMesh&&!n.material.transparent){
    const k=n.material;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(n)
   }
   n.children.forEach(scan)
  }
  scan(g)
  for(const [m,arr] of bins){
   if(arr.length<2)continue
   const parts=arr.map(obj=>{
    const geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone()
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,obj.matrixWorld));obj.removeFromParent();return geo
   })
   const result=mergeGeometries(parts);parts.forEach(geo=>geo.dispose());mesh(g,result,m,0,0,0)
  }
 }
 batch(root)
}
const stripe=tex(512,112,(ctx,w,h)=>{ctx.fillStyle='#ffac00';ctx.fillRect(0,0,w,h);ctx.fillStyle='#18233b';for(let i=-1;i<6;i++){ctx.beginPath();ctx.moveTo(i*112,0);ctx.lineTo(i*112+56,0);ctx.lineTo(i*112-18,h);ctx.lineTo(i*112-74,h);ctx.fill()}})
export function hazard(p,x,y,z,w,h){decal(p,x,y,z,w,h,stripe)}
export function platform(p,w=8.65,d=5.4){
 // A moulded plinth with rounded vertical corners and a shallow edge bevel.
 function slab(c,y,h,inset,r){
  const a=w/2-inset,b=d/2-inset,s=new T.Shape()
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
  const geom=new T.ExtrudeGeometry(s,{depth:h-.08,bevelThickness:.04,bevelSize:.04,bevelSegments:4,curveSegments:12});geom.rotateX(-PI/2);mesh(p,geom,c,0,y+.04,0)
 }
 slab(N,-.58,.32,.05,.52);slab(W,-.27,.26,.04,.52);slab(0xbccde4,-.09,.09,.16,.43)
 for(let j of [-1,1]){
  hazard(p,j*w*.29,-.14,d/2+.006,1.24,.21)
  lamp(p,j*w*.29,-.42,d/2,.75,.066)
  let side=node(p,j*w/2,-.42,0,j*PI/2);lamp(side,0,0,0,.88,.066)
  for(let i of [-1,1]){
   let rail=node(p,j*(w/2-.245),0,i*(d/2-1.15),PI/2)
   tube(rail,O,[[-.62,.04,0],[-.62,.69,0],[-.59,.78,0],[-.5,.81,0],[.5,.81,0],[.59,.78,0],[.62,.69,0],[.62,.04,0]],.045)
   for(let k of [-1,0,1]){cyl(rail,N,k*.62,.065,0,.083,.13);if(!k)cyl(rail,O,0,.43,0,.039,.75)}
  }
 }
 for(let i=0;i<2;i++){
  let z=d/2+.26-i*.295
  box(p,B,0,-.46+i*.14,z,1.38,.24,.33)
  box(p,Y,0,-.346+i*.14,z+.113,1.38,.025,.065,.009)
  for(let k of [-1,1])box(p,W,k*.747,-.42+i*.075,z,.12,.32+.15*i,.36)
 }
 // layered soft footprint
 for(let j=-1;j<2;j++)shade(p,j*w*.25,0,w*.97,d*1.65,.34,-.593)
}
