import fs from 'node:fs'
import {build} from 'esbuild'
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1200,height:960}})
page.on('pageerror',e=>console.error(e));page.on('console',m=>console.log(m.text().slice(-800)))
let source=fs.readFileSync('app.js','utf8')
let start=source.slice(source.indexOf('const renderer='),source.indexOf(' let model'))
start=start.replace('canvas,context,','');let jscode="import * as T from 'three';import{makeScene}from './factory';const $=()=>document.body;"+start+`
 
 camera.left=-5.5;camera.right=5.5;camera.top=4.4;camera.bottom=-4.4;camera.updateProjectionMatrix()
 let model
 window.renderScene=(index,t)=>{
 if(!model||model.name!==String(index)){
  if(model){scene.remove(model);model.traverse(m=>{if(m.isMesh)m.geometry.dispose()})}
  renderer.setSize(index?1050:1200,index?840:960);model=makeScene(index);model.name=String(index);scene.add(model)
 }
 camera.position.set(6.4,8.19,19);camera.lookAt(0,1.864,0)
 model.userData.animate.forEach(f=>f(t))
 renderer.render(scene,camera);return renderer.domElement.toDataURL("image/webp",index?.868:.912).split(',')[1]
 }`
const script=(await build({stdin:{contents:jscode,resolveDir:process.cwd()},bundle:true,write:false})).outputFiles[0].text
await page.setContent('<!doctype html><body></body>');await page.addScriptTag({content:script})
fs.mkdirSync('frames',{recursive:true})
for(let i of process.argv.slice(3).map(Number)){
 for(let j=0;j<Number(process.argv[2]);j++){
 const file='frames/'+i+'-'+j+'.webp'
 let t=-.84+(i?1.76:2.1)*j/Math.max(1,Number(process.argv[2])-1)
 const frame=await page.evaluate(([i,t])=>window.renderScene(i,t),[i,t]);fs.writeFileSync(file,Buffer.from(frame,'base64'))
 if(!j||j%5===0)console.log(file,new Date().toISOString())
 }
}
}finally{await browser.close()}
