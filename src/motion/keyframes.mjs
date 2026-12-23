import {cycle,percent} from './cycle.mjs'

// Author in seconds. Every animation runs on one clock, including release.
function track(selector,name,property,frames){
  const keys=frames.map(([sec,value,ease])=>{
    const at=percent(sec)
    return `${at}%{${property}:${value}${ease?';animation-timing-function:'+ease:''}}`
  }).join('')
  return `${selector}{animation:${name} ${cycle}s linear infinite}
@keyframes ${name}{${keys}}
`
}

export function flight(index,top,bottom,rand){
  const lock=2.94+index*.21
  const start=lock-1.78-rand()*.16
  const release=12+index*.019
  const id='.drop'+index
  // Compress only the reverse decode and falling tail into the final second.
  const key=(cls,name,prop,frames)=>track(id+cls,name+index,prop,frames.map(([s,...args],i)=>[s>release && i<frames.length-1?release+(s-release)*.46:s,...args]))
  const fade=(cls,name,frames)=>key(cls,name,'opacity',frames)
  const y=n=>`translateY(${n.toFixed(2)}px)`
  const enter=y(-top), exit=y(bottom)
  let css=key('','travel','transform',[
    [0,enter],[start,enter,'cubic-bezier(.24,.34,.56,1)'],[lock,y(0)],
    [release,y(0),'cubic-bezier(.45,0,.8,.6)'],[release+1.55,exit],[cycle,exit]
  ])
  css+=fade(' .head','presence',[[0,0],[start,0],[start+.18,.82],[lock-.55,1],
    [release,1],[release+.7,.68],[release+1.55,0],[cycle,0]])
  css+=key(' .grow','grow','transform',[
    [0,'scale(.26)'],[start+.32,'scale(.26)','ease-in-out'],[lock,'scale(1)'],
    [release,'scale(1)','ease-in-out'],[release+.72,'scale(.26)'],[cycle,'scale(.26)']
  ])
  css+=fade(' .letter','settle',[[0,0],[lock-.34,0],[lock-.09,1],[release,1],[release+.32,0],[cycle,0]])
  css+=fade(' .shine','light',[[0,0],[lock-.14,0],[lock,.62],[lock+.33,0],[cycle,0]])
  css+=fade(' .tail','trail',[[0,0],[start,.72],[lock-.73,.66],[lock-.17,0],
    [release+.19,0],[release+.64,.52],[release+1.49,0],[cycle,0]])
  // The same four code glyphs cycle in reverse as the letter breaks up.
  const beats=[start,start+.42,lock-.94,lock-.61,lock-.32]
  for(let n=0;n<4;n++){
    const a=beats[n], b=beats[n+1], r=release+.13+(3-n)*.31
    css+=fade(' .symbol'+n,'code'+n+'x',[[0,0],[a,0],[a+.08,1],[b,1],[b+(n===3?.19:.08),0],
      [r,0],[r+.08,1],[r+.31,1],[r+.39,0],[cycle,0]])
  }
  return css
}

export function motion(height,flights){
  const mobile=height===400
  const alpha=(name,frames)=>track('.'+name,name,'opacity',frames)
  return `
@media (prefers-reduced-motion:no-preference){
.rain{animation:fall var(--speed) linear var(--offset) infinite}
.cursor{animation:blink ${cycle/8}s ease-in-out infinite}
@keyframes fall{to{transform:translateY(${height}px)}}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.16}}
${flights}
${alpha('boot',[[0,1],[.55,1],[.85,0],[12.83,0],[cycle,1]])}
${alpha('load',[[0,0],[.85,0],[1.14,1],[5.48,1],[5.76,0],[cycle,0]])}
${alpha('online',[[0,0],[5.76,0],[6,1],[12,1],[12.19,0],[cycle,0]])}
${alpha('release',[[0,0],[12.19,0],[12.35,1],[12.62,1],[12.83,0],[cycle,0]])}
${alpha('roles',[[0,0],[5.48,0],[6,1],[12,1],[12.38,0],[cycle,0]])}
${alpha('scan',[[0,0],[5.62,0],[5.84,.46],[6.39,.32],[6.62,0],[cycle,0]])}
${track('.scan line','sweep','transform',[[5.62,`translateY(${mobile?79:119}px)`],[6.62,`translateY(${mobile?215:195}px)`]])}
}`
}
