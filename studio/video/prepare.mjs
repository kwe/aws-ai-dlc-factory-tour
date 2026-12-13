import {build} from 'esbuild'
import fs from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import * as T from 'three'
import {chromium} from 'playwright'
const studio=process.cwd()+'/../..'
const read=n=>fs.readFileSync(studio+'/'+n,'utf8')
const FPS=24
const buf=b=>Buffer.from(b.buffer,b.byteOffset,b.byteLength)
const bundle=await build({stdin:{contents:"export {makeScene} from './video/work/factory';export {scenes,direction} from './direction';export {slides} from './slides'",resolveDir:studio},bundle:true,write:false,format:'esm',platform:'node'})
global.document={createElement:t=>createCanvas(64,64)}
const {makeScene,scenes,direction,slides}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const base=read('template.html').split('<script>')[0].replace('MAYA_TRACK','').replace('FONT_HERE',fs.readFileSync(studio+'/node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2','base64')).replace('CSS_HERE',read('app.css')+`
button,#actions,#rail,#stage{display:none}
footer{bottom:5.5vh;gap:30px}
footer strong{font-weight:590;color:#425579;letter-spacing:-.03em;font-size:1.33vw}
main{top:48%;transform:translateY(-50%);left:4.2vw}
header,footer{left:4.2vw;right:4.2vw}
.inside main{width:33.4vw}
#pos {font-size:1.35vw}
#pos b{font-weight:750}
#pos span{color:#778bab}
.inside main p{font-size:1.55vw;line-height:1.48}
` )
const times=scenes.map((a,i)=>({...a,name:slides[i][0],first:Math.round(a.start*FPS),last:Math.round(a.end*FPS)}))
fs.writeFileSync('timing.json',JSON.stringify({fps:FPS,times}))
async function plates(){
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--disable-webgl']})
 try{
 const page=await browser.newPage({viewport:{width:1920,height:1080},offline:true})
 for(const [i,[name,phase,title,copy]] of slides.entries()){
  const text='<small>'+phase+'</small><h1>'+title+(title.endsWith('?')?'':'<span>.</span>')+'</h1><p>'+copy+'</p>'
  const markup=base.replace('<body>',i?'<body class="inside">':'<body>').replace(/<div id="copy".*?<\/div>/,'<div id="copy">'+text+'</div>').replace('<b>01</b>','<b>0'+(i+1)+'</b>').replace('<div id="rail"></div>','<strong>'+(i?name:'Factory tour')+'</strong>')
  await page.setContent(markup+'</body></html>');await page.evaluate(()=>document.fonts.ready)
  await page.screenshot({path:'bg'+i+'.png'})
 }
 }finally{await browser.close()}
}
function pack(i){
 const data=makeScene(i)
 const mesh=[],objects=[],textures=[],attributes=[],indices=[],records=[]
 const camera=new T.OrthographicCamera(-5.5,5.5,4.4,-4.4,.1,80)
 const shadow=new T.OrthographicCamera(-6,6,6,-6,.1,25)
 shadow.position.set(1,8,6);shadow.lookAt(0,0,0);shadow.updateMatrixWorld(true)
 const light=new T.Matrix4().multiplyMatrices(shadow.projectionMatrix,shadow.matrixWorldInverse)
 const sun=shadow.position.clone().normalize()
 const colors=[]
 let n=0,offset=0
 data.updateMatrixWorld(true)
 data.traverse(o=>{if(o.isMesh)mesh.push(o)})
 mesh.sort((a,b)=>Number(a.material.transparent)-Number(b.material.transparent))
 for(const o of mesh){
  const geo=o.geometry,mat=o.material
  const c=mat.color.toArray(), sp=mat.specular?.toArray()[0]??0, tex=mat.map?.image
  if(tex && !textures.includes(tex))textures.push(tex)
  let idx=geo.index?.array??Uint32Array.from({length:geo.attributes.position.count},(_,i)=>i)
  const at=geo.attributes, arr=new Float32Array(at.position.count*8)
  for(let j=0;j<at.position.count;j++){
   arr.set(at.position.array.subarray(j*3,j*3+3),j*8)
   arr.set(at.normal.array.subarray(j*3,j*3+3),j*8+3)
   arr.set(at.uv.array.subarray(j*2,j*2+2),j*8+6)
  }
  const verts=arr, raw=new Int32Array(arr.buffer), map=new Map(), out=new Float32Array(idx.length*8), ii=new Uint32Array(idx.length)
  let count=0
  for(let j=0;j<idx.length;j++){
   const k=idx[j]*8
   let h=0
   for(let b=0;b<6;b++)h=Math.imul(h^raw[k+b],16777619)
   let id=map.get(h)
   if(id===undefined||tex||out[id*8]!==verts[k]||out[id*8+1]!==verts[k+1]||out[id*8+2]!==verts[k+2]){
    id=count++; map.set(h,id);out.set(verts.subarray(k,k+8),id*8)
   }
   ii[j]=n+id
  }
  indices.push(buf(ii));attributes.push(buf(out.subarray(0,count*8)))
  objects.push({c,sp,phong:mat.isMeshPhongMaterial??false,opacity:mat.opacity,trans:mat.transparent,add:mat.blending===T.AdditiveBlending,tex:textures.indexOf(tex),doubleside:mat.side===T.DoubleSide,start:offset,num:idx.length})
  n+=count;offset+=idx.length
 }
 const dir='scene'+i+'/'
 fs.mkdirSync(dir,{recursive:true})
 let sizes=textures.map((c,j)=>{const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;fs.writeFileSync(dir+'tex'+j,buf(a));return [c.width,c.height]})
 fs.writeFileSync(dir+'geo',Buffer.concat(attributes))
 fs.writeFileSync(dir+'indices',Buffer.concat(indices))
 fs.writeFileSync(dir+'mesh.json',JSON.stringify({objects,sizes,light:light.elements,sun:sun.toArray()}))
 const {first,last:end,start}=times[i]
 for(let frame=first;frame<end;frame++){
  const t=frame/FPS,ratio=i?Math.max(0,1-(frame-first)/FPS/1.08)**3:0
  const beat=direction(i,t)
  camera.position.set(6.2+Math.sin(t*.366)*.89+ratio*5.6,8.19+ratio*3.65,19)
  camera.lookAt(0,1.864,0);camera.zoom=1-.119*ratio;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  data.userData.animate.forEach(f=>f(t,beat))
  data.updateMatrixWorld(true)
  const a=new Float32Array((2+mesh.length)*16)
  a.set(camera.matrixWorldInverse.elements);a.set(camera.projectionMatrix.elements,16)
  for(let j=0;j<mesh.length;j++){
   let m=mesh[j];if(m.visible)a.set(m.matrixWorld.elements,32+j*16)
  }
  records.push(buf(a))
 }
 fs.writeFileSync(dir+'frames',Buffer.concat(records))
 console.log(i,n,offset/3,mesh.length,first,end)
}
if(process.argv[2]!=="plates")for(let i=0;i<9;i++)pack(i)
if(process.argv[2]!=="pack")await plates()
