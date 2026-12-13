import * as T from 'three'
import {node,mech,box,ball,cyl,line,tube,lamp,shade,tick,hazard,label,N,B,D,W,S,M,O,Y,C,G,PI,platform,groupMeshes} from './parts'
import {worker,bot} from './team'

export function cube(p,x,y,z,s=1,angle=0,type='code'){
 const g=mech(node(p,x,y,z,angle));g.scale.setScalar(s)
 box(g,type==='parcel'?0xee9c4b:W,0,0,0,1,1,1,type==='parcel'?.049:.129,4)
 if(type==='parcel'){
  box(g,0xffc581,0,.026,0,.204,.96,1.009,.012);box(g,W,.151,-.119,.509,.484,.371,.016,.008)
  for(let i=0;i<9;i++)box(g,D,.002+i*.037,-.161,.52,i%3?.012:.024,.143,.006,0)
  box(g,N,.11,-.017,.522,.256,.032,.006,0)
  for(let i of [-1,1]){let a=node(g,i*.501,0,0,i*PI/2);label(a,'↑↑',0,0,.005,.48,.39,'#162748',532)}
 }else if(type==='check'){cyl(g,G,0,0,.499,.313,.035,'z');tick(g,0,0,.524,.697,W)}
 else{
  for(let i of [-1,1]){
   line(g,N,[i*.169,.139,.511],[i*.322,0,.511],.042,true)
   line(g,N,[i*.322,0,.511],[i*.169,-.139,.511],.042,true)
  }
  line(g,N,[-.071,-.218,.511],[.072,.219,.511],.043,true)
 }
 return g
}
function joint(p,x,y,r){
 cyl(p,O,x,y,0,r,.674,'z')
 for(let i of [-1,1]){
  cyl(p,O,x,y,.343*i,r*.917,.063,'z',r*.883)
  cyl(p,D,x,y,.391*i,r*.668,.099,'z')
  cyl(p,B,x,y,.444*i,r*.538,.035,'z')
  cyl(p,N,x,y,.464*i,r*.46,.018,'z')
 }
}
function beam(p,len,w){
 box(p,O,0,len*.49,0,w,len,.567,.133,3)
 box(p,0xff7704,0,len*.49,.269,w*.679,len*.68,.059,.028)
 cyl(p,D,-w*.6,len*.544,0,.084,len*.81)
 cyl(p,S,-w*.6,len*.387,0,.09,len*.338)
 for(let i of [.23,.54,.83])cyl(p,N,-w*.6,len*i,0,.114,.086)
 tube(p,D,[[-w*.19,.04,0],[-w*.795,.388,0],[-w*.894,len*.55,0],[-w*.79,len*.931,0],[-w*.1,len+.159,0]],.053)
}
function arm(p,x,z,dx,h=2.17){
 const stand=node(p,x,0,z)
 shade(stand,0,0,3.47,3.47)
 for(let [c,y,r,t] of [[S,.105,1,.21],[N,.445,.911,.57],[M,.735,.843,.072],[O,.962,.728,.408],[D,1.166,.59,.071]])cyl(stand,c,0,y,0,r,t)
 for(let i=0;i<8;i++){let n=node(stand,0,0,0,i*PI/4);cyl(n,D,0,.836,.76,.055,.14,'y',.055,6)}
 const shoulder=mech(node(stand,0,1.687,0))
 box(stand,O,0,1.38,0,.921,.634,.61,.106)
 const L=2.94,F=2.36
 beam(shoulder,L,.748);joint(shoulder,0,0,.555)
 const elbow=mech(node(shoulder,0,L,0))
 beam(elbow,F,.652);joint(elbow,0,0,.503)
 const wrist=mech(node(elbow,0,F,0))
 joint(wrist,0,0,.373)
 cyl(wrist,D,0,-.402,0,.281,.15);cyl(wrist,O,0,-.542,0,.19,.147,'y',.269)
 const claws=[]
 for(let i of [-1,1]){
  const claw=mech(node(wrist,i*.203,-.538,0));claws.push(claw)
  const segment=(a,b,d,e,w,c)=>{const m=box(claw,c,(a+d)*i/2,(b+e)/2,0,w,Math.hypot(a-d,b-e)+.107,.238,.059);m.rotation.z=Math.atan2((a-d)*i,e-b)}
  segment(0,0,.449,-.381,.178,N);segment(.449,-.381,.389,-.924,.135,B)
  segment(.391,-.477,.338,-.874,.062,S)
  for(let [xx,yy] of [[0,0],[.441,-.38]]){cyl(claw,D,xx*i,yy,0,.105,.272,'z');cyl(claw,M,xx*i,yy,.141,.066,.029,'z');cyl(claw,Y,xx*i,yy,.159,.028,.01,'z')}
 }
 const block=cube(stand,dx,h,0,1.04,.74)
 p.userData.animate.push((t,beat)=>{
  t=beat?.actionTime??t
  const lift=.26+.255*Math.sin(t*1.44),ex=dx+.102*Math.cos(t*1.44),ey=h+lift+1.41-1.687
  let b=Math.acos(T.MathUtils.clamp((ex*ex+ey*ey-L*L-F*F)/(2*L*F),-1,1)),a=Math.atan2(ex,ey)-Math.atan2(F*Math.sin(b),L+F*Math.cos(b))
  shoulder.rotation.z=-a;elbow.rotation.z=-b;wrist.rotation.z=a+b
  block.position.set(ex,h+lift,0)
  claws.forEach((cl,i)=>cl.rotation.z=(i?1:-1)*(-.038+.07*Math.exp(-lift*22)))
 })
}
function conveyor(p,test=false){
 const a=node(p,.899,0,-.37,.972)
 for(let i of [-1,1]){
  box(a,N,0,1.131,i*.771,5.58,.399,.16,.079)
  box(a,B,0,.948,i*.769,5.33,.074,.125,.028)
  for(let j of [-2.28,-.87,.54,1.95]){
   box(a,S,j,.521,i*.677,.24,1.03,.218)
   box(a,M,j,.107,i*.677,.448,.185,.37)
   cyl(a,M,j,.786,i*.788,.046,.03,'z')
   if(i===1)lamp(a,j,1.134,.851,.38,.068)
  }
 }
 for(let i=0;i<23;i++)cyl(a,i%2?S:M,i*.242-2.661,1.202,0,.114,1.49,'z')
 shade(a,0,0,6,3,.48)
 const gate=node(a,1.831,0,0,-PI/2)
 shade(gate,0,0,4,3)
 for(let j of [-1,1]){
  box(gate,W,j*1.067,1.713,0,.433,3.343,1.546,.109)
  box(gate,S,j*1.065,.411,0,.523,.781,1.635,.073)
  box(gate,N,j*1.087,1.966,.744,.395,2.294,.181,.086)
  lamp(gate,j*.993,2.027,.855,.067,1.034)
  const side=node(gate,j*1.29,2.085,0,j*PI/2)
  box(side,N,0,.103,0,1.361,1.89,.087,.04)
  box(side,W,.083,-.156,.056,1.193,1.501,.083)
  for(let k=0;k<3;k++)box(side,N,-.191,-.634+k*.11,.105,.4,.047,.014,.006)
  lamp(side,-.437,.861,.062,.269,.061)
 }
 box(gate,W,0,3.309,0,2.58,.613,1.55,.184,4)
 box(gate,N,0,3.001,.737,2.37,.347,.197,.089);lamp(gate,0,2.993,.853,1.219,.087)
 box(gate,B,0,3.641,0,1.135,.091,.874);box(gate,O,0,3.691,.07,.804,.048,.249)
 box(gate,N,0,2.038,-.726,1.881,2.13,.105);box(gate,0x093550,0,2.083,-.653,1.739,1.966,.044)
 const unit=cube(a,2,1.771,0,.89,-.498,test?'check':'code')
 const scanner=mech(node(gate,0,2,.628))
 box(scanner,C,0,0,0,1.806,.028,.047,.011)
 const m=decalGlow(scanner)
 p.userData.animate.push((t,beat)=>{
  t=beat?.actionTime??t
  unit.position.x=1.426+.318*Math.sin(t*1.25)
  scanner.position.y=2.056+.62*Math.sin(t*2.51)
 })
 if(test){
  const q=cube(a,-1.456,1.851,0,1.06,-.26,'parcel')
  p.userData.animate.push((t,beat)=>{t=beat?.actionTime??t;q.position.x=-1.4+.882*Math.sin(t*1.25)})
 }
}
function decalGlow(group){
 const mat=new T.MeshBasicMaterial({color:C,opacity:.13,transparent:true,depthWrite:false,side:T.DoubleSide})
 const m=new T.Mesh(new T.PlaneGeometry(1.8,1.32),mat);group.add(m);m.rotation.x=-PI/2;m.position.z=-.66;return m
}
function desk(p,x,z,rot){
 const g=node(p,x,0,z,rot)
 shade(g,0,0,2.97,1.93)
 box(g,W,0,.839,0,1.92,.138,.947,.057)
 for(let i of [-1,1]){
  box(g,W,.718*i,.404,0,.363,.778,.889)
  box(g,N,.718*i,.632,.444,.192,.035,.026,.01)
  box(g,N,.718*i,.046,0,.343,.09,.87)
 }
 box(g,N,0,.935,-.158,.615,.066,.359);box(g,M,0,1.121,-.188,.142,.355,.119)
 const screen=node(g,0,1.627,-.174);screen.rotation.x=-.115
 box(screen,N,0,0,0,1.578,.924,.112,.055)
 box(screen,D,0,0,.047,1.459,.805,.046,.019)
 label(screen,'</>',-.436,.203,.072,.445,.304,'#ffffff',430)
 for(let i=0;i<3;i++){
  box(screen,M,-.57,-i*.097,.078,.059,.044,.013,0)
  box(screen,i%2?S:C,-.179-i*.063,-i*.097,.079,.585-i*.14,.047,.014,.005)
  box(screen,i%2?C:B,.363-i*.083,-i*.097,.079,.405,.046,.014,.005)
 }
 box(g,N,0,.945,.246,.76,.046,.279,.016)
 for(let j=0;j<3;j++)box(g,M,0,.97,.171+j*.071,.67,.014,.026,0)
 worker(p,x+.803*Math.sin(rot),z+.803*Math.cos(rot),rot+PI,'sit',1,1.07)
}
function hero(p){
 platform(p);arm(p,-2.914,.046,3.038,1.845);conveyor(p)
 worker(p,-1.389,1.852,1.04,'hold',0,1.126)
 bot(p,.949,1.91,.52,1.12);desk(p,3.118,1.03,-.428)
}
function station(p,x,z,s=1){
 const base=node(p,x,0,z);base.scale.setScalar(s)
 shade(base,0,0,3.97,3.97)
 cyl(base,S,0,.11,0,1.136,.22)
 cyl(base,N,0,.33,0,1.083,.308)
 cyl(base,C,0,.454,0,1.098,.05)
 cyl(base,W,0,.535,0,1.121,.117)
 cyl(base,M,0,.615,0,.954,.049)
 const ring=mech(node(base,0,.648,0))
 for(let i=0;i<12;i++){
  const a=node(ring,0,0,0,i*PI/6);box(a,i%3?N:O,0,0,.864,.089,.03,.157,.008)
 }
 p.userData.animate.push(t=>ring.rotation.y=t*.447)
}
function parcel(p,x,z,s,checked=false){
 station(p,x,z,s)
 const q=cube(p,x,1.38*s,z,s*1.252,-.1,'parcel')
 if(checked){cyl(q,G,.335,.353,.545,.224,.087,'z');tick(q,.335,.353,.61,.47,W)}
 p.userData.animate.push((t,beat)=>{t=beat?.actionTime??t;q.rotation.y=.068+.267*Math.sin(t*1.598);q.position.y=s*(1.398+.112*Math.sin(t*2.125))})
}
function checklist(p,x,z,rot,items,scale=1){
 const g=node(p,x,0,z,rot);g.scale.setScalar(scale)
 shade(g,0,0,4.19,2.24)
 for(let j of [-1,1]){
  box(g,N,j*.885,.405,0,.271,.861,.473)
  box(g,M,j*.885,.089,0,.668,.182,.911)
 }
 const paper=node(g,0,2.593,0);paper.rotation.x=-.09
 box(paper,N,0,0,0,3.181,3.814,.29,.144,4)
 box(paper,W,0,0,.168,2.904,3.539,.096)
 box(paper,O,0,1.74,.252,1.404,.446,.127,.06)
 box(paper,Y,0,1.771,.316,1.131,.107,.039,.019)
 label(paper,items[0],0,1.032,.245,2.393,.441,'#182944',126)
 for(let i=0;i<3;i++){
  const y=.445-.536*i
  box(paper,0xe2eafa,-.993,y,.25,.407,.413,.037,.017)
  const mark=mech(tick(paper,-.962,y,.301,.508))
  label(paper,items[i+1],.326,y,.24,1.774,.37,'#405273',97)
  p.userData.animate.push((t,beat)=>mark.scale.setScalar(.509*(beat?.checks?.[i]??(.76+.24*Math.tanh(3*Math.sin(t*1.76-i*.556+1))))))
 }
 box(paper,S,0,-1.401,.245,2.481,.06,.019,.008)
}
function screen(p,x,z,rot,w=5.46,h=3.02){
 const frame=node(p,x,0,z,rot)
 shade(frame,0,0,w*1.316,2.97)
 for(let j of [-1,1]){
  box(frame,N,j*w*.35,.844,0,.291,1.64,.454)
  box(frame,S,j*w*.35,.109,0,.771,.221,1.438)
  box(frame,O,j*w*.35,.341,0,.323,.105,.49)
 }
 const g=node(frame,0,2.787,0);g.rotation.x=-.095
 box(g,W,0,0,0,w+.249,h+.25,.429,.181,4)
 box(g,N,0,0,.19,w,h,.161,.08)
 box(g,D,0,0,.268,w-.239,h-.238,.066,.032)
 for(let i=0;i<3;i++)cyl(g,[O,Y,C][i],-w*.5+.317+i*.173,h*.5-.29,.319,.047,.053,'z')
 return node(g,0,0,.33)
}
function meeting(p){
 const b=screen(p,-.36,-1.067,.43,6.932,2.931)
 const names=['Inception','Construction','Operations']
 for(let i=0;i<3;i++){
  const x=(i-1)*2.16
  if(i<2)line(b,M,[x,.215,0],[x+2.16,.215,0],.037)
  cyl(b,N,x,.215,.054,.523,.143,'z')
  cyl(b,[O,C,G][i],x,.215,.143,.436,.067,'z')
  label(b,'0'+(i+1),x,.215,.192,.555,.371,'#081833',423)
  label(b,names[i],x,-.619,.035,1.963,.381,'#ffffff',111)
 }
 const pin=mech(node(b,0,.215,.068));ball(pin,W,0,0,0,.095)
 p.userData.animate.push((t,beat)=>{t=beat?.actionTime??t;pin.position.x=2.11*Math.sin(t*1.675)})
 worker(p,-2.912,1.624,.921,'point',2,1.108)
 bot(p,.059,1.313,.239,1.36)
 worker(p,2.484,.977,-.548,'hold',0,1.213)
}
function intake(p){
 checklist(p,-1.775,-.649,.621,['Requirements','Carrier scan','One email','Tracking link'],1.042)
 parcel(p,2.268,-.831,1.32)
 worker(p,-2.465,1.784,1.137,'hold',0,1.163)
 bot(p,.247,1.153,.404,1.207)
 worker(p,2.949,1.507,-.915,'point',1,1.043)
}
function plan(p){
 const board=screen(p,-.644,-1.338,.406,5.764,3.14)
 label(board,'Units of work',0,.98,.027,3.33,.49,'#ffffff',104)
 for(let j of [-1,1]){
  box(board,j<0?O:C,j*1.303,.112,.091,1.956,.872,.121,.055)
  label(board,j<0?'Read scan':'Send email',j*1.303,.115,.161,1.72,.361,'#091c38',130)
  box(board,B,j*1.303,-.771,.056,1.972,.486,.087)
  label(board,j<0?'Shipment ID':'Delivery log',j*1.303,-.77,.119,1.658,.323,'#ffffff',100)
 }
 line(board,W,[-.328,.112,0],[.326,.112,0],.018)
 const dot=mech(node(board,0,.11,.025));ball(dot,Y,0,0,0,.064)
 p.userData.animate.push((t,beat)=>{t=beat?.actionTime??t;dot.position.x=Math.sin(2.88*t)*.331})
 desk(p,2.832,1.033,-.27)
 worker(p,-2.901,1.502,.779,'point',0,1.208)
 bot(p,-.766,1.393,.653,1.2)
}
function rack(p,x,z,rot,sc=1){
 const g=node(p,x,0,z,rot);g.scale.setScalar(sc)
 shade(g,0,0,3.321,2.86)
 box(g,N,0,1.69,0,1.61,3.38,1.41,.102)
 box(g,W,0,3.354,0,1.691,.246,1.473,.078)
 for(let j of [-1,1])box(g,W,j*.789,1.627,.042,.091,3.263,1.361)
 for(let k=0;k<6;k++){
  const y=.372+k*.482
  box(g,B,0,y,.707,1.406,.432,.106)
  for(let i=0;i<8;i++)box(g,D,-.545+i*.082,y,.775,.038,.214,.044,.01)
  lamp(g,.431,y,.781,.234,.052,k%2?C:0x6dffbd)
  const led=mech(node(g,.222,y,.805));cyl(led,Y,0,0,0,.035,.051,'z')
  p.userData.animate.push(t=>led.visible=Math.sin(t*4.381+k*2.3)>-.244)
 }
}
function assemble(p){
 arm(p,-2.821,-.36,2.974,2.055)
 station(p,.148,-.36,1.253)
 for(let i=0;i<3;i++){
  const part=mech(node(p,.148,1+i*.198,-.36,.34))
  box(part,[N,O,W][i],0,0,0,1.374,.18,1.374,.074)
  if(i===0)lamp(part,0,0,.694,.572,.054)
  p.userData.animate.push((t,beat)=>{t=beat?.actionTime??t;part.position.y=.931+i*(.192+.061*(1+Math.sin(t*1.44)))})
 }
 rack(p,2.863,-1.349,-.06,1.033)
 worker(p,-1.851,1.704,.959,'point',1,1.14)
 bot(p,.626,1.848,.633,1.084);worker(p,2.908,1.045,-.341,'hold',0,1.221)
}
function coding(p){
 const b=screen(p,-.129,-1.366,.436,5.974,3.453)
 label(b,'notify.ts',0,1.296,.026,2.321,.355,'#fff',96)
 const lines=['when carrier.accepts(parcel)','  key = parcel.shipmentId','  if alreadySent(key)','    return','  sendOnce(key, trackingLink)']
 const cursor=mech(node(b,0,0,0));box(cursor,0x233961,0,0,.006,5.45,.321,.035,.013)
 lines.forEach((l,i)=>{
  let y=.823-i*.371
  label(b,''+(i+1),-2.436,y,.052,.162,.263,'#8394b5',964)
  const w=l.length*.141
  label(b,l.trim(),-2.072+w/2+(l.length-l.trim().length)*.083,y,.073,w,.302,[1,3].includes(i)?'#ffc17c':'#82eeff',191/w)
 })
 p.userData.animate.push((t,beat)=>{t=beat?.actionTime??t;cursor.position.y=.82-.371*Math.round(2+2*Math.sin(t*1.682))})
 desk(p,-1.925,1.102,.681);bot(p,.337,1.723,.376,1.19)
 worker(p,3.006,1.445,-.458,'hold',2,1.177)
}
function test(p){
 conveyor(p,true);checklist(p,-2.479,-1.108,.631,['Test report','First scan','Retry','Duplicate'],.974)
 worker(p,-2.591,1.826,.876,'hold',0,1.05);bot(p,.634,1.848,.313,1.129)
 worker(p,2.971,1.264,-.53,'point',1,1.124)
}
function operations(p){
 rack(p,-2.97,-.644,.667,1.06)
 const g=screen(p,.813,-1.276,.209,4.692,3.01)
 label(g,'Delivery latency',0,.911,.04,3.331,.358,'#fff',80)
 for(let i=0;i<4;i++)box(g,B,0,.509-i*.41,.024,3.938,.014,.027,0)
 const pts=[-.646,-.409,-.583,-.39,.149,-.254,-.037,.49,-.227,-.441,-.254,-.427]
 const arr=pts.map((y,i)=>[-1.925+i*.35,y,.094])
 arr.slice(1).forEach((a,i)=>line(g,i===6||i===7?O:C,arr[i],a,.035,true))
 const mark=mech(node(g,0,0,.101));ball(mark,W,0,0,0,.085)
 p.userData.animate.push((t,beat)=>{t=beat?.actionTime??t;let i=(Math.sin(t*1.45)+1)*5.49,k=Math.floor(i);mark.position.set(-1.925+i*.35,pts[k]+(pts[k+1]-pts[k])*(i-k),.114)})
 desk(p,2.891,.841,-.311);bot(p,.347,1.61,.44,1.156);worker(p,-1.791,1.525,.737,'hold',0,1.189)
}
function release(p){
 checklist(p,1.459,-.976,.158,['Release record','Scope agreed','Tests passed','Owner named'],1.027)
 parcel(p,-1.811,-.542,1.52,true)
 worker(p,-2.733,1.715,.871,'point',1,1.15);bot(p,-.255,1.815,.497,1.217)
 worker(p,2.997,1.795,-.288,'hold',0,1.092)
}
export function makeScene(index){
 const p=new T.Group();p.userData.animate=[]
 if(index)platform(p)
 const stations=[hero,meeting,intake,plan,assemble,coding,test,operations,release]
 stations[index](p);groupMeshes(p)
 return p
}
