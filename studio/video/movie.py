import moderngl as gl, numpy as np, json, sys, os, time, math
from pathlib import Path
from PIL import Image
from ctypes import *
w=int(os.getenv('WIDTH','1352')); h=int(w*.8+.5)
ss=int(os.getenv('SHADOW','1024'))
aa=int(os.getenv('SAMPLES','4'))
ctx=gl.create_standalone_context(backend='egl')
ctx.enable(gl.DEPTH_TEST|gl.CULL_FACE)
dep=ctx.depth_texture((ss,ss)); dep.compare_func='<=';dep.repeat_x=dep.repeat_y=False
sm=ctx.framebuffer(depth_attachment=dep)
output=ctx.simple_framebuffer((w,h),components=4,samples=aa)
resolved=ctx.framebuffer(ctx.renderbuffer((w,h),components=4)) if aa else output
def program(v,f):
 return ctx.program(vertex_shader='#version 330\n'+v,fragment_shader='#version 330\n'+f)
zshader=program('''
uniform mat4 sun,m;in vec3 p;void main(){gl_Position=sun*(m*vec4(p,1));}
''','void main(){}')
lit=program('''
uniform mat4 m,vp,light;
in vec3 p,n;
out vec3 normal,sc;
void main(){
 vec4 pt=m*vec4(p,1);
 gl_Position=vp*pt;
 normal=mat3(m)*n;
 sc=(light*(pt+vec4(normalize(normal)*.013,0))).xyz*.5+.5;
}
''','''
uniform sampler2DShadow map;
uniform vec4 paint;
uniform vec3 eye;
uniform mat4 view;
in vec3 normal,sc;
out vec4 frag;
const vec3 L=normalize(vec3(1.,8.,6.)),R=normalize(vec3(-3.,4.,-4.));
const vec3 A=vec3(1.,.9131,.8388)*1.65/3.14159,B=vec3(.533,.716,1.)*1.11/3.14159;
void main(){
 vec3 n=normalize(normal);
 float shade=texture(map,sc-vec3(0,0,.00032));
 vec3 a=A*(shade*max(dot(n,L),0.)),b=B*max(dot(n,R),0.);
 vec3 ambient=mix(vec3(.546,.665,1.),vec3(1.,.956,1.),n.y*.5+.5)*.5698;
 vec3 color=paint.xyz*(a+b+ambient);
 float spec=paint.w;
 float power=spec>.25?56.:38.;
 color+=spec*(power+2.)*.125*(a*pow(max(dot(n,normalize(L+eye)),0.),power)+b*pow(max(dot(n,normalize(R+eye)),0.),power));
 vec3 nn=mat3(view)*n;
 vec3 refl=reflect(vec3(0.,0.,-1.),nn);
 float rim=pow(1.-clamp(nn.z,0.,1.),3.);
 float box1=smoothstep(.88,.96,dot(refl,normalize(vec3(-.6,.86,.35))));
 float box2=smoothstep(.86,.98,dot(refl,normalize(vec3(.86,.22,-.48))));
 color+=vec3(.4,.52,.8)*rim*.27+vec3(.78,.86,1.)*(box1*.079+box2*.22);
 frag=vec4(pow(max(color,vec3(.0)),vec3(.4166667))*1.055-.055,1.);
}
''')
unlit=program('''
uniform mat4 m,vp;in vec3 p;in vec2 uv;out vec2 st;
void main(){gl_Position=vp*m*vec4(p,1);st=vec2(uv.x,1.-uv.y);}
''','''
uniform sampler2D tex;uniform vec4 col;in vec2 st;out vec4 frag;
void main(){frag=texture(tex,st)*col;}
''')
white=ctx.texture((1,1),4,b'\xff'*4)
lit['map']=1
unlit['tex']=0
dep.use(1)
def srgb(c):return [float(max(0,x**(1/2.4)*1.055-.055)) for x in c]
class Scene:
 def __init__(self,i):
  d=Path('scene'+str(i))
  g=json.loads((d/'mesh.json').read_text())
  ob=g['objects']; self.frames=np.fromfile(d/'frames',dtype='f4').reshape((-1,len(ob)+2,16))
  geo=ctx.buffer((d/'geo').read_bytes());ix=ctx.buffer((d/'indices').read_bytes())
  self.depth=ctx.vertex_array(zshader,[(geo,'3f 20x','p')],ix)
  self.model=ctx.vertex_array(lit,[(geo,'3f 3f 8x','p','n')],ix)
  self.fx=ctx.vertex_array(unlit,[(geo,'3f 12x 2f','p','uv')],ix)
  self.buffers=[geo,ix,self.depth,self.model,self.fx]
  self.tex=[]
  for k,sz in enumerate(g['sizes']):
   t=ctx.texture(sz,4,(d/('tex'+str(k))).read_bytes());t.build_mipmaps();t.repeat_x=t.repeat_y=False
   self.tex.append(t)
  self.shadows=[];self.draw=[];self.light=[];self.blend=[]
  for j,o in enumerate(ob):
   m=j+2
   e=(m,o['num'],o['start'])
   if not o['trans']:self.shadows.append(e)
   if o['phong']:self.draw.append((*e,tuple([*o['c'],o['sp']])))
   else:
    c=tuple([*srgb(o['c']),o['opacity']])
    (self.blend if o['trans'] else self.light).append((*e,c,white if o['tex']==-1 else self.tex[o['tex']],o['add']))
  zshader['sun'].value=g['light'];lit['light'].value=g['light']
 def close(self):
  for t in self.buffers+self.tex:t.release()
 def render(self,idx):
  f=self.frames[idx];v=f[0].reshape(4,4);proj=f[1].reshape(4,4);vp=(v@proj).tobytes()
  mat=[row.tobytes() if row[15]!=0 else None for row in f]
  uniforms=zshader['m'],lit['m'],lit['paint'],unlit['m'],unlit['col']
  zm,lm,lc,um,uc=uniforms
  sm.use();sm.clear()
  ctx.cull_face='front'
  for m,n,start in self.shadows:
   if mat[m]:
    zm.write(mat[m]);self.depth.render(vertices=n,first=start)
  ctx.cull_face='back'
  output.use();output.clear(0,0,0,0)
  lit['eye'].value=tuple(v[:3,2]);lit['view'].write(mat[0]);lit['vp'].write(vp);unlit['vp'].write(vp)
  for m,n,start,col in self.draw:
   if mat[m]:
    lm.write(mat[m]);lc.value=col;self.model.render(vertices=n,first=start)
  white.use(0)
  for m,n,start,col,tex,add in self.light:
   if mat[m]:
    um.write(mat[m]);uc.value=col;self.fx.render(vertices=n,first=start)
  ctx.enable(gl.BLEND);ctx.disable(gl.CULL_FACE);output.depth_mask=False
  for m,n,start,col,tex,add in self.blend:
   if mat[m]:
    ctx.blend_func=(gl.SRC_ALPHA,gl.ONE if add else gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    tex.use(0);um.write(mat[m]);uc.value=col;self.fx.render(vertices=n,first=start)
  ctx.disable(gl.BLEND);ctx.enable(gl.CULL_FACE);output.depth_mask=True
  if aa:ctx.copy_framebuffer(resolved,output)
  return resolved.read(components=4,alignment=1)
if __name__=='__main__':
 i=int(sys.argv[1]);scene=Scene(i)
 for j in range(int(sys.argv[2])):
  start=time.time();frame=scene.render(j+64)
  print(j,time.time()-start,flush=True)
  if j==0:Path('example'+str(i)+'.rgba').write_bytes(frame)
