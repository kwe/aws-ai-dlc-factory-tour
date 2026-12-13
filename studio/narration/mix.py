"""Mix numbered, 24 kHz mono voice takes into the tour MP3 and cue sheet."""
from pathlib import Path
import sys, json, subprocess
import numpy as np
import soundfile as sf

folder = Path(__file__).resolve().parent
takes = Path(sys.argv[1])
script = (folder / 'script.txt').read_text().strip().split('\n\n')
hz = 24000
timeline, tracks, count = [], [], 0

def append(audio):
    global count
    tracks.append(audio)
    count += len(audio)

def gap(seconds):
    append(np.zeros(round(hz * seconds)))

def now():
    return round(count / hz, 4)

for i, block in enumerate(script):
    scene = dict(start=now(), cues=[])
    timeline.append(scene)
    gap(.25 if i == 0 else .5)
    lines = block.splitlines()
    for j, line in enumerate(lines):
        x, rate = sf.read(takes / f'{i}-{j}.wav')
        assert rate == hz and x.ndim == 1
        active = np.flatnonzero(abs(x) > .002)
        x = x[max(0, active[0]-1200):active[-1]+1600]
        x[:96] *= np.linspace(0, 1, 96)
        x[-240:] *= np.linspace(1, 0, 240)
        # Match the spoken level rather than the peak of each take.
        rms = np.sqrt(np.mean(x*x))
        x *= min(.91/np.max(abs(x)), .089/rms)
        cue = dict(start=now(), text=line)
        append(x)
        cue['end'] = now()
        scene['cues'].append(cue)
        if j + 1 < len(lines):
            gap(.30 if line.endswith('?') else .235)
    gap(.72 if i+1 < len(script) else 1.05)
    scene['end'] = now()
    print(i, scene['start'], scene['end'], [round(z['end']-z['start'],1) for z in scene['cues']])

audio = np.concatenate(tracks)
# Export a 40 Hz speech envelope for Maya's jaw animation.
bins = np.pad(audio,(0,(-len(audio))%600)).reshape(-1,600)
energy = np.sqrt(np.mean(bins**2, axis=1))
envelope = np.convolve(np.clip((energy-.012)*7.5,0,1), [.13,.23,.33,.21,.10], mode='same')
data = dict(scenes=timeline, envelope=np.rint(100*envelope).astype(int).tolist())
(folder / 'timing.json').write_text(json.dumps(data, ensure_ascii=False,separators=(',',':')))
sf.write(takes / 'mix.wav', audio, hz, subtype='FLOAT')
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(takes/'mix.wav'),'-af',
 'highpass=f=68,acompressor=threshold=0.14:ratio=2:attack=7:release=120:makeup=1.35,loudnorm=I=-17:TP=-2:LRA=7',
 '-ar','24000','-b:a','96k','-metadata','title=The AI-DLC Factory','-metadata','artist=Maya',
 str(folder / 'maya.mp3')], check=True)
