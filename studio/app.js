import {direction,scenes} from './direction'
import * as T from 'three'
import {makeScene} from './factory'
import {slides,sources,descriptions} from './slides'
const $=id=>document.querySelector(id)
const stage=$('#stage'),play=$('#play'),review=$('#review'),modal=$('dialog'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
const icon=play.innerHTML.split('</svg>')[0]+'</svg>'
const path=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
const fileIcon=path('M5 2H14L19 7V22H5Z M14 2V7H19 M9 12H15 M9 16H14')
const pauseIcon='<svg viewBox="0 0 24 24"><path stroke-width="5" d="M7 5V19 M17 5V19"/></svg>'
let current=0,playing=false,paused=false,elapsed=0,last=performance.now(),time=0,entry=0,motionX=0,motionY=0
const fmt=n=>String(n).padStart(2,'0')
const dots=slides.map(([title],i)=>{
 const b=document.createElement('button');b.innerHTML='<i></i>';b.title=fmt(i+1)+' · '+title
 b.setAttribute('aria-label',b.title);b.onclick=()=>jump(i);$('#rail').append(b);return b
})
const canvas=document.createElement('canvas')
let engine,slowFrames=0
// Low-power and GPU-disabled viewers can play locally rendered frames of each station.
function rendered(){
 const image=new Image();image.alt='';stage.replaceChildren(image)
 let frames=[],prev=-1
 return {load(i){
  frames=$('#reel'+i).textContent.trim().split(' ');prev=-1
 },draw(t,enter,beat){
  let n=frames.length-1,k=Math.round(n*(beat?.pos??(.5+.5*Math.sin(t*(current===0?1.51:1.91)))))
  if(k!==prev){image.src='data:image/webp;base64,'+frames[k];prev=k}
 }}
}
function realtime(){
const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
$('#stage').append(renderer.domElement)
const camera=new T.OrthographicCamera(-7,7,5,-5,.1,80),scene=new T.Scene()
const sun=new T.DirectionalLight(0xfff5ec,1.65)
sun.position.set(1,8,6);sun.castShadow=true
sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:25})
sun.shadow.normalBias=.012;sun.shadow.bias=-.00026
scene.add(sun,new T.HemisphereLight(0xfffaff,0xc3d5ff,1.79))
const rim=new T.DirectionalLight(0xc1dcff,1.11);rim.position.set(-3,4,-4);scene.add(rim)
const shadow=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.105,color:0x21325e}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-.594;shadow.receiveShadow=true;scene.add(shadow)
 let model
 function resize(){
  const w=stage.offsetWidth
  renderer.setPixelRatio(Math.min(1.79,1920/w,devicePixelRatio))
  renderer.setSize(w,Math.round(.8*w),false)
  camera.left=-5.5;camera.right=5.5;camera.top=4.4;camera.bottom=-4.4;camera.updateProjectionMatrix()
 }
 resize()
 window.addEventListener('resize',resize)
 return {dispose(){window.removeEventListener('resize',resize);renderer.dispose()},load(i){
  if(model){
   scene.remove(model)
   model.traverse(m=>{
    if(!m.isMesh)return
    m.geometry.dispose()
    if(m.material.transparent){if(m.material.map)m.material.map.dispose();m.material.dispose()}
   })
  }
  model=makeScene(i);scene.add(model)
 },draw(t,enter,beat){
  const az=6.2+Math.sin(t*.366)*.89+motionX+enter*5.6
  camera.position.set(az,8.19+motionY+enter*3.65,19)
  camera.lookAt(0,1.864,0)
  camera.zoom=1-.119*enter;camera.updateProjectionMatrix()
  model.userData.animate.forEach(f=>f(t,beat))
  renderer.render(scene,camera)
 }}
}
const context=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'})
function fallback(){engine?.dispose?.();engine=rendered();engine.load(current);engine.draw(time)}
if(context){
 try{engine=realtime()}catch{fallback()}
 canvas.addEventListener('webglcontextlost',fallback)
}else fallback()
let xTarget=0,yTarget=0
window.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduce.matches)return
 xTarget=(e.clientX/innerWidth-.5)*1.95;yTarget=(e.clientY/innerHeight-.5)*1.31
})
const narration=$('#maya'), subtitles=$('#subtitles'), mute=$('#voice'), cc=$('#cc')
const replayIcon=path('M3 11A9 9 0 1 1 6 19M3 4V11H10')
let finished=false, captions=false, beat, pendingSeek, transitions=[]
const progress=()=>Math.max(0,Math.min(1,elapsed/(scenes[current].end-scenes[current].start)))
function controls(){
 const text=playing?'Pause':finished?'Replay':paused?'Resume':current===0?'Play presentation':'Play'
 play.innerHTML=(playing?pauseIcon:finished?replayIcon:icon)+text
 play.setAttribute('aria-label',playing?'Pause presentation':text)
}
function updateRail(){
 dots.forEach((dot,i)=>{
  if(i===current)dot.setAttribute('aria-current','step');else dot.removeAttribute('aria-current')
  dot.firstChild.style.transform='scaleX('+(i===current&&(playing||paused)?progress():i<=current?1:0)+')'
 })
}
function showSpeech(){
 const words=captions && beat ? beat.text : ''
 if(subtitles.textContent!==words)subtitles.textContent=words
 subtitles.hidden=!words
 // On narrow screens the live words occupy the slide summary's space.
 document.body.classList.toggle('captioned',captions && !!beat)
 const mobile=$('#mobileText')
 if(mobile && mobile.textContent!==words)mobile.textContent=words
}
function toggleCaptions(){
 captions=!captions
 cc.setAttribute('aria-pressed',String(captions))
 showSpeech()
}
function volume(){
 const muted=narration.muted
 mute.classList.toggle('muted',muted)
 mute.innerHTML=path('M3 9H7L12 5V19L7 15H3Z '+(muted?'M16 9L22 15M22 9L16 15':'M16 8.5Q19 12 16 15.5M19 5.5Q25 12 19 18.5'))
 const label=muted?'Unmute Maya':'Mute Maya'
 mute.title=label+' (M)'
 mute.setAttribute('aria-label',label)
}
volume()
mute.onclick=()=>{narration.muted=!narration.muted;volume()}
cc.onclick=toggleCaptions
function hold(){
 if(playing&&!modal.open&&!document.hidden){
  if(narration.paused) narration.play().catch(err=>{
   if(err.name==='AbortError'||!playing||document.hidden||modal.open)return
   playing=false;paused=true;controls()
   subtitles.hidden=false;subtitles.textContent='Could not start narration. Press Resume to try again.'
  })
  transitions.forEach(a=>{if(a.playState==='paused')a.play()})
 }else{
  narration.pause()
  if(paused||modal.open||document.hidden)transitions.forEach(a=>{if(a.playState==='running')a.pause()})
 }
}
function display(i,first=false){
 current=i
 const [,phase,title,body,doc]=slides[i]
 stage.setAttribute('aria-label',descriptions[i])
 document.body.classList.toggle('inside',i!==0)
 $('#copy').innerHTML='<small>'+phase+'</small><h1>'+title+(title.endsWith('?')?'':'<span>.</span>')+'</h1><div class="spoken"><p>'+body+'</p><div id="mobileText"></div></div>'
 $('#pos b').textContent=fmt(i+1)
 review.hidden=!i
 review.innerHTML=i?fileIcon+doc:''
 controls();updateRail();showSpeech()
 engine.load(i);engine.draw(time,first||reduce.matches?0:1,beat)
 transitions.forEach(a=>a.cancel())
 transitions=[]
 if(!first&&!reduce.matches){
  transitions=[
   stage.animate([{opacity:0,transform:'translate(7%,2%) scale(.9)'},{opacity:1,transform:'translate(0) scale(1)'}],{duration:695,easing:'cubic-bezier(.2,.74,.19,1)'}),
   $('main').animate([{opacity:.01,translate:'0 15px'},{opacity:1,translate:'0 0'}],{duration:530,easing:'ease-out'})
  ]
 }
}
function seek(t){
 if(narration.readyState===0)pendingSeek=t
 else {pendingSeek=undefined;narration.currentTime=t}
}
narration.addEventListener('loadedmetadata',()=>{if(pendingSeek!==undefined)seek(pendingSeek)})
function jump(i,first=false){
 const next=(i+slides.length)%slides.length
 finished=false;paused=false;elapsed=0;entry=first||reduce.matches?1:0
 if(!first)seek(scenes[next].start)
 beat=playing?direction(next,scenes[next].start):null
 display(next,first)
 hold()
}
function toggle(){
 if(playing){playing=false;paused=true}
 else {
  if(finished)jump(0)
  if(!paused)seek(scenes[current].start)
  playing=true;paused=false
 }
 hold();controls();updateRail()
}
narration.addEventListener('ended',()=>{
 if(!playing||!narration.ended)return
 playing=paused=false;finished=true;beat=null
 if(current!==scenes.length-1)display(scenes.length-1)
 controls();updateRail();showSpeech()
})
document.addEventListener('visibilitychange',hold)
modal.addEventListener('close',hold)
// The continuous MP3 is the master clock. A stalled frame may be skipped,
// but no scene can drift ahead of the voice or cut off a sentence.
function sync(){
 const clock=pendingSeek??narration.currentTime
 let index=scenes.length-1
 while(index>0 && scenes[index].start>clock+.0001)index--
 elapsed=Math.max(0,clock-scenes[index].start)
 time=clock
 beat=direction(index,clock)
 if(index!==current){
  entry=reduce.matches?1:0
  display(index)
 }
 showSpeech()
 dots[index].firstChild.style.transform='scaleX('+progress()+')'
}
function frame(now){
 const raw=now-last
 const dt=Math.min(350,raw);last=now
 if(engine.dispose&&!modal.open&&!paused&&!document.hidden){
  slowFrames=raw>145?slowFrames+1:0
  if(slowFrames>=4)fallback()
 }
 if(!document.hidden&&!modal.open){
  if(playing)sync()
  if(!paused&&(!reduce.matches||playing)){
   if(!playing)time+=dt*.001
   entry=Math.min(1,entry+dt/1080)
   motionX+=(xTarget-motionX)*.045;motionY+=(yTarget-motionY)*.045
   engine.draw(time,Math.pow(1-entry,3),beat)
  }
 }
 requestAnimationFrame(frame)
}
function openPanel(html){
 modal.innerHTML='<button class="close" aria-label="Close">'+path('M5 5L19 19M19 5L5 19')+'</button>'+html
 $('.close').onclick=()=>modal.close()
 modal.showModal();modal.scrollTop=0;hold()
}
modal.setAttribute('aria-labelledby','panelTitle')
modal.addEventListener('click',e=>{
 const b=modal.getBoundingClientRect()
 if(e.target===modal&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))modal.close()
})
$('#chapters').onclick=()=>{
 openPanel('<h2 id="panelTitle">Chapters</h2><nav>'+slides.map(([title,phase],i)=>'<button data-index="'+i+'" '+(i===current?'aria-current="step"':'')+'><b>'+fmt(i+1)+'</b>'+title+'<span>'+phase+'</span></button>').join('')+'</nav>'+sources)
 modal.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{modal.close();jump(+b.dataset.index)})
}
review.onclick=()=>{
 const [,,,,name,doc,brief,check,decision]=slides[current]
 openPanel('<small>'+name+'</small><h2 id="panelTitle">'+doc+'</h2><article><p>'+brief+'</p><h3>Human review</h3><p>'+check+'</p><p class="decision">'+decision+'</p></article>'+sources)
}
$('#prev').onclick=()=>jump(current-1);$('#next').onclick=()=>jump(current+1)
play.onclick=toggle
function full(){
 if(document.fullscreenElement)return document.exitFullscreen()
 if(document.fullscreenEnabled)return document.documentElement.requestFullscreen()
 if(document.webkitFullscreenElement)return document.webkitExitFullscreen()
 if(document.documentElement.webkitRequestFullscreen)return document.documentElement.webkitRequestFullscreen()
}
if(!document.fullscreenEnabled&&!document.documentElement.webkitRequestFullscreen)$('#full').hidden=true
$('#full').onclick=full
function fullscreenChanged(){
 const exit=document.fullscreenElement||document.webkitFullscreenElement
 $('#full').setAttribute('aria-label',exit?'Exit fullscreen':'Enter fullscreen')
 $('#full').innerHTML=path(exit?'M3 9H9V3 M15 3V9H21 M21 15H15V21 M9 21V15H3':'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15')
}
document.addEventListener('fullscreenchange',fullscreenChanged);document.addEventListener('webkitfullscreenchange',fullscreenChanged)
document.addEventListener('keydown',e=>{
 if(modal.open||e.ctrlKey||e.altKey||e.metaKey)return
 switch(e.key){
  case 'ArrowLeft':case 'PageUp':jump(current-1);break
  case 'ArrowRight':case 'PageDown':jump(current+1);break
  case 'Home':jump(0);break
  case 'End':jump(8);break
  case ' ':toggle();break
  case 'f':full();break
  case 'm':mute.click();break
  case 'c':cc.click();break
  default:return
 }
 e.preventDefault()
})
let swipe
document.addEventListener('touchstart',e=>{swipe=e.touches[0]},{passive:true})
document.addEventListener('touchend',e=>{
 if(!swipe||modal.open)return
 const dx=swipe.clientX-e.changedTouches[0].clientX,dy=swipe.clientY-e.changedTouches[0].clientY
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)jump(current+Math.sign(dx))
 swipe=null
},{passive:true})
window.addEventListener('resize',()=>engine.draw(time,0,beat))
jump(0,true);requestAnimationFrame(frame)
