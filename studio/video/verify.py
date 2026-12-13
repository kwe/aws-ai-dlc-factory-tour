from pathlib import Path
import json, subprocess as sp, numpy as np,sys,os
from scipy.signal import correlate
source='../../../studio/narration/maya.mp3'
timeline=json.load(open('timing.json'))['times']
def audio(path):
    return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(path),'-vn','-ac','1','-ar','12000','-f','f32le','-']),dtype=np.float32)
wave=audio(source)
for p in sys.argv[1:]:
    path=Path(p)
    meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_format','-show_chapters','-of','json',p]))
    v,a,t=meta['streams'][:3]
    print(path.name,round(path.stat().st_size/1e6,2),'MB',v['width'],v['height'],v['avg_frame_rate'],v['pix_fmt'],v['nb_frames'],v['duration'],a['duration'])
    assert [v['codec_name'],a['codec_name'],t['codec_name']]==['h264','aac','mov_text']
    assert len(meta['chapters'])==9 and int(v['nb_frames'])==3244
    assert abs(float(v['duration'])-float(a['duration']))<1/24
    assert v['pix_fmt']=='yuv420p' and v['avg_frame_rate']=='24/1'
    for c,r in zip(meta['chapters'],timeline):
        assert abs(float(c['start_time'])-r['start'])<.022
    subs=sp.check_output(['ffmpeg','-v','error','-i',p,'-map','0:s','-f','srt','-']).decode()
    normalize=lambda s:' '.join(line.strip() for line in s.splitlines() if line.strip() and not line.isdigit() and '-->' not in line)
    assert normalize(subs)==normalize(Path('english.srt').read_text())
    print('Caption entries',subs.count('-->'),'chapter markers',len(meta['chapters']))
    # Verify the decoded waveform in every single speech cue, not only track lengths.
    out=audio(path);shifts=[];corr=[]
    for r in timeline:
        for c in r['cues']:
            i=int(12000*c['start']);j=int(12000*c['end'])
            x=wave[i:j];y=out[i-1200:j+1200]
            z=correlate(y,x,mode='valid',method='fft')
            best=np.argmax(z)
            shifts.append(abs(best-1200)/12)
            corr.append(float(z[best]/(np.linalg.norm(x)*np.linalg.norm(y[best:best+len(x)]))))
    print('Voice windows',len(corr),'max. offset in ms',max(shifts),'min. correlation',min(corr))
    assert max(shifts)<10 and min(corr)>.96
    raw=path.read_bytes()
    assert raw.find(b'moov')<raw.find(b'mdat')
    # Decode every frame and check picture continuity and movement.
    result=sp.check_output(['ffmpeg','-v','error','-xerror','-threads','2','-i',p,'-map','0:v:0','-filter_threads','1','-vf','scale=96:54:flags=fast_bilinear,format=gray','-f','rawvideo','-'])
    vid=np.frombuffer(result,dtype=np.uint8).reshape(-1,54,96)
    assert len(vid)==3244
    print('Decoded frames',len(vid),'Minimum picture contrast',vid.std(axis=(1,2)).min())
    print('Per-chapter animation activity')
    for r in timeline:
        frame=vid[r['first']:r['last'],6:46,38:].astype('f4')
        change=np.abs(frame[12:]-frame[:-12]).mean(axis=(1,2))
        assert change.max()>1 and np.median(change)>.45
        print(r['name'],round(float(np.median(change)),2))
    print('PASSED')
