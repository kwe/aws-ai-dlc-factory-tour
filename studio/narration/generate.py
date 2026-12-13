from voice import k, np, sf
from pathlib import Path
import time,sys
script=Path(__file__).with_name('script.txt').read_text().strip().split('\n\n')
for i,block in enumerate(script):
 for j,line in enumerate(block.splitlines()):
  name=f'{i}-{j}'
  if len(sys.argv)>1 and name not in sys.argv[1:]:continue
  inp=line.replace('’',"'")
  phon=k.tokenizer.phonemize(inp,'en-gb').replace('ˌeɪˈaɪdˌiːˌɛlsˈiː','ˌeɪˈaɪ dˌiː ˌɛl sˈiː')
  print(name,phon,flush=True)
  s,sr=k.create(phon,voice='bf_emma',speed=1.0,is_phonemes=True,lang='en-gb',trim=True,sentence_pause=.25,clause_pause=.08)
  n=len(s)
  print(round(n/sr,2),float(abs(s).max()),flush=True)
  sf.write(name+'.wav',s,sr,subtype='FLOAT')
