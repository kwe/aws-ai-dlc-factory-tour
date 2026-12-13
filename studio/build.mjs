import {build} from 'esbuild'
import fs from 'node:fs'
const font=fs.readFileSync('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2','base64')
let bundle=(await build({entryPoints:['app.js'],bundle:true,write:false,minify:true,target:'es2020'})).outputFiles[0].text
let file=fs.readFileSync('template.html','utf8').replace('FONT_HERE',font).replace('CSS_HERE',fs.readFileSync('app.css','utf8')).replace('SCRIPT_HERE',()=>bundle)
file=file.replace('MAYA_TRACK',fs.readFileSync('narration/maya.mp3','base64'))
const films=Array.from({length:9},(_,i)=>{
 const files=fs.readdirSync('frames').filter(n=>n.startsWith(i+'-')).sort((a,b)=>parseInt(a.slice(2))-parseInt(b.slice(2)))
 const data=files.map(n=>fs.readFileSync('frames/'+n,'base64')).join(' ')
 return '<script type="application/octet-stream" id="reel'+i+'">'+data+'</script>'
}).join('\n')
file=file.replace('<script>',()=>films+'<script>').replace('</body>',()=>'<!--'+['three','@fontsource-variable/inter'].map(lib=>fs.readFileSync('node_modules/'+lib+'/LICENSE','utf8')).join('\n')+'--></body>')
fs.writeFileSync('../index.html',file)
