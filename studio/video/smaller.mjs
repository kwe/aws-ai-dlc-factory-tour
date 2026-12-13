import fs from 'node:fs'
const folder='../../'
for(const name of ['team','parts','factory']){
 let s=fs.readFileSync(folder+name+'.js','utf8')
 s=s.replace('r=Math.min(r,w/2,h/2,d/2)','r=Math.min(r,w/2,h/2,d/2);if(r<.046)seg=1')
 s=s.replace("let m=mesh(p,cached('sphere',()=>new T.SphereGeometry(1,28,18))","let face=Math.max(w,h,d),res=face<.112?12:face<.25?18:28;let m=mesh(p,cached('sphere'+res,()=>new T.SphereGeometry(1,res,Math.round(res*.67)))")
 s=s.replace("let m=mesh(p,cached(['c',","if(r<.15)n=Math.min(n,r<.062?12:20);let m=mesh(p,cached(['c',")
 s=s.replace("Math.max(16,pts.length*4),r,10","Math.max(10,pts.length*3),r,8")
 fs.writeFileSync(name+'.js',s)
}
