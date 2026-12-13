from pathlib import Path
import json,subprocess as sp,sys
info=json.load(open('timing.json'))
scenes=info['times']
fps=info['fps']
compact='--small' in sys.argv
folder='small/' if compact else ''
stem='The-AI-DLC-Factory'+('-720p' if compact else '')
def label(t):
 ms=round(t*1000)
 return f'00:{ms//60000:02}:{ms//1000%60:02},{ms%1000:03}'
# Split at sentence boundaries using the narrated audio's measured pauses.
split={(0,0):[1.57],(0,2):[8.91],(1,2):[21.35],(1,3):[26.38],(2,3):[39.93],(3,1):[50.24],(4,3):[70.78],(5,0):[76.72],(6,0):[92.94],(6,3):[102.83],(7,2):[112.57],(8,1):[124.13],(8,3):[132.42]}
def wrap(text):
 if len(text)<=42:return text
 if 'as soon as' in text:return text.replace(' as soon', '\nas soon')
 if 'measure how' in text:return text.replace(' how long','\nhow long')
 if 'what if' in text:return text.replace(', what if',',\nwhat if')
 words=text.split()
 candidates=[]
 for i in range(1,len(words)):
  a,b=' '.join(words[:i]),' '.join(words[i:])
  cost=abs(len(a)-len(b))+max(0,max(len(a),len(b))-43)*8
  if a[-1] in ('.',',','?'):cost-=12
  if words[i-1].lower() in ('a','the','and','my','to','on','for','an','of','in','its'):cost+=16
  candidates.append((cost,a+'\n'+b))
 return min(candidates)[1]
meta=[';FFMETADATA1','title=The AI-DLC Factory | AWS AI-DLC v1','artist=Maya','comment=An animated tour of the AI-driven development life cycle, narrated by a synthetic voice.']
srt=[];concat=[]
for i,row in enumerate(scenes):
 start=row['first'];end=row['last']
 concat.extend([f'file {folder}part{i}.mp4',f'duration {(end-start)/fps:.9f}'])
 meta.extend(['[CHAPTER]',f'TIMEBASE=1/{fps}',f'START={start}',f'END={end}',f"title={i+1:02}   {row['name']}"])
 for j,c in enumerate(row['cues']):
  text=c['text'];start=c['start'];end=c['end']
  cuts=split.get((i,j),[])
  if cuts:
   k=min(pos+1 for pos,char in enumerate(text) if char in '.?')
   parts=[text[:k],text[k:].strip()]
  else:parts=[text]
  for a,b,p in zip([start]+cuts,cuts+[end],parts):
   srt.append(f'{len(srt)+1}\n{label(a)} --> {label(b)}\n{wrap(p)}\n')
Path('english.srt').write_text('\n'.join(srt))
Path('chapters.txt').write_text('\n'.join(meta)+'\n')
Path(stem+'.txt').write_text('\n'.join(concat)+'\n')
if '--data' in sys.argv:quit()
for i,row in enumerate(scenes):
 data=json.loads(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_streams','-of','json',f'{folder}part{i}.mp4']))['streams'][0]
 assert int(data['nb_frames'])==row['last']-row['first']
out='../../../'+stem+'.mp4'
sp.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',stem+'.txt','-i','../../../studio/narration/maya.mp3','-i','english.srt','-f','ffmetadata','-i','chapters.txt','-map','0:v:0','-map','1:a:0','-map','2:s:0','-map_metadata','3','-map_chapters','3','-metadata:s:a:0','language=eng','-metadata:s:a:0','handler_name=Maya – English','-metadata:s:s:0','language=eng','-metadata:s:s:0','handler_name=English captions','-c:v','copy','-c:a','aac','-b:a','128k','-ar','48000','-c:s','mov_text','-disposition:s:0','0','-movflags','+faststart',out],check=True)
print(Path(out).stat().st_size)
