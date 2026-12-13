import * as T from 'three'
import {node,mech,box,ball,cyl,line,tube,lamp,shade,tick,N,B,D,W,S,M,O,Y,C,G,PI} from './parts'
export function worker(p,x,z,angle,action='hold',variant=0,scale=1){
 const body=node(p,x,0,z,angle);body.scale.setScalar(scale)
 const skin=[0xffaf78,0xb7663f,0xf6a46d][variant],hair=[0x47261d,0x241924,0x553221][variant]
 const sitting=action==='sit',uniform=variant===2?0xee5b05:N
 shade(body,0,.04,1.47,1.3,.66)
 const torso=mech(node(body,0,sitting?-.23:0,0))
 for(let i of [-1,1]){
  let foot=node(body,.157*i,0,sitting?.325:0,i*.095)
  box(foot,D,0,.115,.054,.27,.22,.416,.09)
  box(foot,0x172237,0,.052,.05,.28,.089,.42,.038)
  box(foot,N,0,.34,0,.24,.35,.255,.063)
  cyl(foot,B,0,.235,0,.155,.075)
  if(sitting)box(foot,N,0,.485,-.17,.26,.225,.62,.084)
  else{box(foot,N,0,.616,0,.266,.45,.285,.076);box(foot,B,.129*i,.58,0,.053,.206,.19,.02);box(foot,Y,.133*i,.657,0,.06,.052,.186,.019)}
 }
 box(torso,N,0,.817,0,.56,.31,.344,.117)
 box(torso,uniform,0,1.099,0,.565,.56,.36,.133,3)
 box(torso,D,0,.897,0,.589,.087,.372,.039)
 box(torso,M,0,.897,.191,.105,.078,.026,.009)
 box(torso,Y,0,1.209,-.174,.475,.051,.02,.01)
 for(let i of [-1,1]){box(torso,B,i*.167,1.211,.164,.076,.312,.044,.02);box(torso,Y,i*.167,1.21,.195,.071,.055,.025,.01)}
 box(torso,N,0,1.084,.181,.405,.2,.054)
 cyl(torso,skin,0,1.376,0,.13,.165)
 cyl(torso,D,0,1.351,0,.166,.079)
 const head=mech(node(torso,0,1.424,0))
 ball(head,hair,0,.258,-.051,.351,.365,.324)
 box(head,skin,0,.237,.042,.625,.577,.588,.253,5)
 if(!variant){
  // Maya's tied-back hair, tucked behind the rim of her helmet
  const side=angle>0?-1:1
  ball(head,hair,side*.155,.227,-.297,.194,.179,.16)
  ball(head,Y,side*.234,.195,-.39,.119,.119,.093)
  let pony=mech(node(head,side*.259,.189,-.438))
  ball(pony,hair,side*.064,-.126,-.077,.143,.197,.156)
  ball(pony,hair,side*.079,-.275,-.112,.126,.21,.143)
  p.userData.animate.push(t=>pony.rotation.x=.172*Math.sin(1.78*t+x))
  for(let j of [-1,1]){
   ball(head,hair,j*.265,.334,.137,.057,.126,.12)
   ball(head,Y,j*.353,.158,.086,.031)
  }
 }
 for(let i of [-1,1]){
  ball(head,skin,i*.317,.216,.049,.07,.085,.069)
  ball(head,hair,i*.268,.384,.08,.069,.127,.14)
  ball(head,D,i*.134,.257,.335,.025,.049,.02)
  ball(head,W,i*.13,.27,.355,.007)
  tube(head,hair,[[i*.09,.342,.338],[i*.13,.357,.334],[i*.179,.346,.318]],.013)
 }
 ball(head,skin,0,.197,.341,.037,.026,.031)
 tube(head,0x863b31,[[-.062,.127,.328],[0,.104,.331],[.064,.131,.326]],.009)
 if(!variant){
  const mouth=mech(ball(head,0x6b322b,0,.111,.333,.049,.001,.008))
  p.userData.animate.push((t,beat)=>{
   const level=beat?.voice??0
   mouth.visible=level>.04
   mouth.scale.y=.004+.031*level
   mouth.position.y=.111-.011*level
  })
 }
 const helmet=node(head,0,.421,-.017);helmet.rotation.x=-.1
 cyl(helmet,Y,0,.003,0,.391,.102,'y',.37)
 const dome=new T.Mesh(new T.SphereGeometry(.387,40,20,0,PI*2,0,PI/2),cyl(helmet,Y,0,0,0,.41,.039).material)
 dome.scale.y=.84;dome.castShadow=dome.receiveShadow=true;helmet.add(dome)
 ball(helmet,Y,0,0,.206,.407,.038,.34)
 for(let i of [-1,0,1]){
  const a=[],xx=i*.19
  for(let s=0;s<=14;s++){let t=PI*s/14;a.push([xx,Math.sqrt(.389**2-xx**2)*.84*Math.sin(t),Math.sqrt(.389**2-xx**2)*Math.cos(t)])}
  tube(helmet,Y,a,i?.015:.029)
 }
 const paper=mech(node(torso,0,1.066,.477));paper.rotation.x=-.34
 if(action==='hold'){
  box(paper,B,0,0,0,.49,.683,.052,.025)
  box(paper,W,0,.002,.031,.446,.623,.022,.01)
  box(paper,M,0,.292,.051,.198,.068,.036,.01)
  for(let k of [0,1,2]){
   tick(paper,-.13,.16-k*.169,.057,.15)
   box(paper,M,.064,.16-k*.169,.05,.212,.034,.017,.007)
  }
 }
 const arms=[]
 for(let i of [-1,1]){
  const arm=mech(node(torso,i*.285,1.248,0));arms.push(arm)
  const point=action==='point'&&i===1
  const elbow=point?[.176,-.065,.225]:[i*.093,-.29,.079]
  const hand=point?[.38,.16,.337]:action==='hold'?[i*-.036,-.185,.48]:sitting?[i*-.046,-.294,.527]:[i*.078,-.565,.143]
  line(arm,uniform,[0,0,0],elbow,.12,true)
  const wrist=elbow.map((v,j)=>v+(hand[j]-v)*.68)
  line(arm,skin,wrist,hand,.073,true);line(arm,uniform,elbow,wrist,.102,true)
  line(arm,B,wrist,wrist.map((v,j)=>v+(hand[j]-v)*.235),.107)
  ball(arm,skin,...hand,.094,.104,.093)
  if(point)line(arm,skin,hand,[.468,.267,.38],.042,true)
  else ball(arm,skin,hand[0]-i*.05,hand[1]+.057,hand[2]+.042,.052)
 }
 if(sitting){
  box(body,N,0,.328,0,.64,.124,.61,.055);box(body,N,0,.667,-.257,.647,.621,.134,.065)
  cyl(body,M,0,.164,0,.069,.26)
  for(let i=0;i<5;i++){let g=node(body,0,.083,0,i*PI*.4);box(g,D,0,0,.16,.061,.059,.4);ball(g,D,0,-.026,.338,.055)}
 }
 p.userData.animate.push(t=>{
  const phase=t*1.63+x
  head.rotation.y=.18*Math.sin(phase*.63)+(sitting?.02:.055)
  head.rotation.x=(action==='hold'?.18:sitting?-.105:.01)+.065*Math.sin(phase)
  torso.position.y=(sitting?-.23:0)+.008*Math.sin(phase)
  if(action==='point')arms[1].rotation.x=Math.sin(phase)*.34
  if(sitting)arms.forEach((arm,i)=>arm.rotation.x=.055*Math.sin(t*8+3*i))
  if(action==='hold'){arms.forEach(a=>a.rotation.x=.06*Math.sin(phase));paper.position.y=1.066-.028*Math.sin(phase)}
 })
 return body
}
export function bot(p,x,z,angle=0,s=1){
 const g=node(p,x,0,z,angle);g.scale.setScalar(s)
 const shadow=shade(g,0,0,1.42,1.04,.64)
 const b=mech(node(g,0,.1,0))
 ball(b,N,0,.184,0,.217,.104,.217)
 ball(b,W,0,.427,0,.352,.364,.31)
 cyl(b,N,0,.735,0,.192,.121);cyl(b,C,0,.737,0,.197,.048)
 cyl(b,N,0,.48,.298,.114,.058,'z');cyl(b,C,0,.48,.331,.086,.027,'z');cyl(b,W,0,.48,.348,.055,.024,'z')
 const head=mech(node(b,0,1.039,0))
 box(head,W,0,0,0,.956,.664,.705,.302,6)
 box(head,0x071427,0,0,.217,.785,.5,.397,.194,5)
 const eyes=mech(node(head,0,.018,.418))
 for(let j of [-1,1]){
  cyl(head,S,j*.43,0,0,.139,.104,'x');cyl(head,W,j*.483,0,0,.111,.044,'x')
  tube(eyes,C,[[.154*j-.069,-.01,-.01],[.154*j-.045,.049,0],[.154*j,.067,0],[.154*j+.045,.049,0],[.154*j+.069,-.01,-.01]],.015)
  const arm=mech(node(b,j*.321,.534,0))
  ball(arm,N,0,0,0,.11);ball(arm,W,.073*j,-.089,0,.119,.185,.139);ball(arm,D,.115*j,-.19,0,.084,.096,.09)
  p.userData.animate.push(t=>arm.rotation.z=j*(.29+.31*Math.sin(t*2+j)))
 }
 tube(head,C,[[-.055,-.045,.415],[0,-.079,.415],[.055,-.045,.415]],.011)
 p.userData.animate.push(t=>{
  b.position.y=.108+.079*Math.sin(t*2.45);shadow.material.opacity=.54-.12*Math.sin(t*2.45)
  head.rotation.y=.276*Math.sin(t*1.34);head.rotation.z=.068*Math.cos(t*2.11);eyes.scale.y=1-.93*Math.pow(Math.max(0,Math.cos(1.56*t+.7)),120)
 })
}
