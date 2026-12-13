from movie import *
import subprocess as sp
settings=json.load(open('timing.json'))
fps=settings['fps']
tables=settings['times']
blend=CDLL('./mix.so').compose
blend.argtypes=[c_void_p,c_void_p,c_void_p,c_int,c_int,c_int,c_float,c_float,c_float];blend.restype=None
out=create_string_buffer(1920*1080*4)
ff=['ffmpeg','-nostdin','-hide_banner','-loglevel','warning','-y','-f','rawvideo','-s','1920x1080','-r',str(fps),'-pix_fmt','rgba','-i','-']
st=time.time()
if len(sys.argv)>1:
 rows=[int(i) for i in sys.argv[1:]]
else:rows=range(len(tables))
for i in rows:
 row=tables[i];start=row['first'];end=row['last'];count=end-start
 video=Scene(i);bg=Image.open(f'bg{i}.png').convert('RGBA').tobytes()
 print(time.ctime(),i,count,flush=True)
 encoder=sp.Popen(ff+['-filter_threads','1','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=fast_bilinear,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-threads','2','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','48',f'part{i}.mp4'],stdin=sp.PIPE)
 try:
  for j in range(count):
   image=video.render(j)
   blend(out,bg,image,w,h,i,j/(count-1),j/fps,(count-j)/fps)
   encoder.stdin.write(out.raw)
   if j%96==0:print(i,j,round(time.time()-st,1),flush=True)
 finally:
  encoder.stdin.close();rc=encoder.wait()
  assert not rc
 video.close()
 print('done',i,round(time.time()-st,1),flush=True)
