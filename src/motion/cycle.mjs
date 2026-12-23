import theme from '../../config/theme.json' with {type:'json'}

export const CYCLE_DURATION_MS=theme.cycle*1000
export const cycle=CYCLE_DURATION_MS/1000
export const percent=s=>+(s*100/cycle).toFixed(4)
export const motion=css=>'@media (prefers-reduced-motion:no-preference){'+css+'}'

// Bake stagger into recurring keyframes, with shared rules for identical cues.
export function timeline(){
  const tracks=new Map()
  function cue(frames,easing='ease-in-out'){
    let last=-1
    const groups=new Map()
    frames.forEach(([sec,style])=>{
      if(!(sec>=0 && sec<=cycle && sec>last))throw Error('Invalid animation cue '+sec)
      last=sec
      if(!groups.has(style))groups.set(style,[])
      groups.get(style).push(percent(sec)+'%')
    })
    const keys=[...groups].map(([style,times])=>times.join(',')+'{'+style+'}').join('')
    const id=easing+keys
    if(!tracks.has(id))tracks.set(id,{name:'k'+tracks.size,keys})
    return 'style="--cue:'+tracks.get(id).name+' '+easing+'"'
  }
  function reveal(at,duration,initial,final,easing='ease-out',ambient=final){
    const hold=ambient===final?[]:[[6,final],[9,ambient]]
    return cue([[0,initial],[at,initial],[at+duration,final],...hold,[12,final],[cycle,initial]],easing)
  }
  function illuminate(at,low=.65){
    return reveal(at,.42,'opacity:'+low,'opacity:1','ease-in-out','opacity:.84')
  }
  function css(extra=''){
    if(!tracks.size)return motion(extra)
    return motion('[style^="--cue:"]{animation:var(--cue) '+cycle+'s infinite}'+
      [...tracks.values()].map(({name,keys})=>'@keyframes '+name+'{'+keys+'}').join('')+extra)
  }
  return {cue,reveal,illuminate,css}
}
