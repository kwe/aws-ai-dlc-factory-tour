import timing from './narration/timing.json'
export const scenes = timing.scenes
const clamp = x => Math.max(0, Math.min(1, x))
const ease = x => x*x*(3-2*x)

// Keys are fractions of the spoken line and a position in the station's
// original movement. WebGL joints and the offline frame reels use the same poses.
const poses = [
  // Maya introduces herself, lifts the code block and lowers it onto the line.
  [[[0,.47],[.66,.82],[1,.54]],[[0,.54],[.64,.97],[1,.88]],[[0,.88],[.8,.04],[1,.12]]],
  // Follow the three phases on the board.
  [[[0,.5],[.95,.06]],[[0,.06],[1,.03]],[[0,.03],[.12,.48],[.48,.48],[.62,.98],[1,.98]],[[0,.98],[.5,.16],[1,.64]]],
  // Turn the box to show the label. Hold it still while Maya challenges the trigger.
  [[[0,.44],[.7,.85],[1,.62]],[[0,.62],[.9,.02]],[[0,.02],[.4,.27],[1,.25]],[[0,.25],[.35,.05],[.88,1]]],
  // Pass the job from the scan reader to the email service.
  [[[0,.45],[.45,.79],[1,.18]],[[0,.18],[.45,.18],[.65,.8],[1,.8]],[[0,.8],[.5,.15],[1,.75]],[[0,.75],[.64,.17],[1,.5]]],
  // Raise the arm on the design question, then seat the block on the revised stack.
  [[[0,.38],[1,.93]],[[0,.93],[.58,.25],[1,.79]],[[0,.79],[.58,.49],[1,.95]],[[0,.95],[.45,.82],[.87,0],[1,.02]]],
  // Code cursor follows shipmentId, the send and the duplicate check.
  [[[0,0],[.6,.92],[1,.3]],[[0,.3],[.95,.29]],[[0,.29],[.42,.94],[.75,.91],[1,.3]],[[0,.3],[.35,.49],[.68,.65],[1,.7]]],
  // Two passes of the scanner followed by a check of the log.
  [[[0,.42],[.5,.91],[1,.15]],[[0,.15],[.4,.24],[1,.02]],[[0,.02],[.23,.94],[.48,.04],[.75,.98],[1,.83]],[[0,.83],[.5,.29],[1,.88]]],
  // Hold the graph pointer on the seventh sample when Maya calls out the spike.
  [[[0,.28],[1,.02]],[[0,.02],[.92,.55]],[[0,.55],[.12,.586],[.48,.586],[1,.82]],[[0,.82],[.68,1],[1,.92]]],
  // Final review, one check at a time.
  [[[0,.4],[1,.04]],[[0,.04],[.8,.42],[1,.52]],[[0,.52],[.45,.68],[.9,.99]],[[0,.99],[.5,.57],[1,.89]]]
]
function sample(keys,fraction){
  for(let i=1;i<keys.length;i++){
    const [end,y]=keys[i], [start,x]=keys[i-1]
    if(fraction<=end)return x+(y-x)*ease(clamp((fraction-start)/(end-start)))
  }
  return keys.at(-1)[1]
}

export function direction(index,seconds){
  const {cues}=scenes[index]
  let line=0
  while(line+1<cues.length && seconds>=cues[line+1].start)line++
  const cue=cues[line], fraction=clamp((seconds-cue.start)/(cue.end-cue.start))
  const pos=sample(poses[index][line],fraction)
  const checks={2:[3.48,3.73,3.90],6:[2.22,2.68,3.07],8:[1.18,2.24,2.77]}[index]
  const frame=seconds*40, sampleIndex=Math.floor(frame)
  const level=i=>timing.envelope[i] || 0
  return {
    pos,
    actionTime:-.84+pos*(index===0?2.1:1.76),
    text: cue.text,
    voice:(level(sampleIndex)+(level(sampleIndex+1)-level(sampleIndex))*(frame-sampleIndex))*.01,
    checks:checks?.map(key=>ease(clamp((line+fraction-key)*13)))
  }
}
