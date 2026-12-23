import {timeline,cycle} from '../motion/cycle.mjs'
import {svg,text,t,line,seeded} from './primitives.mjs'
// Root commits are dated in UTC. The branch layout is a learning narrative.
export const events=[
  ['2025',0,'B.Tech studies begin','BMS Institute of Technology & Management','Main · CSE'],
  ['2026',0,'Engineering foundations','Software, AI, databases and operating systems','Main · CSE'],
  ['2026-09-27',1,'Reservoir Forecasting','First commit · project README','Machine Learning'],
  ['2026-11-11',2,'PayPilot','First commit · payment application','Financial AI'],
  ['2026-12-22',3,'FileSentinel','First commit · Linux file monitor','Systems Engineering'],
  ['2026-12-22',4,'People EMS','First commit · repository setup','Full-Stack Engineering'],
  ['HEAD',0,'Continuous learning','Bringing these disciplines together','Main · CSE'],
  ['2029',0,'Expected graduation','B.Tech in Computer Science and Engineering','Future']
]
const ink=[t.neon,t.text,t.muted,t.green,t.neon]
const tag=(x,y,name)=>text(x,y,18,name,t.neon)
const intro=(w,title)=>`<rect width="${w}" height="58" fill="${t.panel}"/>`+
  tag(20,37,'>_')+text(60,38,21,title,t.text,'font-weight="bold"')+line(0,58,w)
const circle=(x,y,r,color,fill=t.bg)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${color}" stroke-width="2.5" fill="${fill}"/>`
const graphCss=`
.head{animation:head ${cycle/6}s ease-in-out infinite}
.drift{animation:float ${cycle}s linear infinite}
@keyframes float{from{transform:translateY(-160px)}to{transform:translateY(0)}}
@keyframes head{50%{opacity:.28}}`
export function evolution(small){
  const loop=timeline()
  const w=small?440:1080,step=small?140:100,start=small?142:135
  const lane=i=>small?20+18*i:48+42*i,row=i=>start+step*i
  const h=row(7)+(small?87:74),x=lane(0),label=small?113:273,pace=.58
  let b=''
  b+=text(20,small?79:85,small?13:16,'Learning journey · commit dates in UTC',t.muted)
  const rand=seeded(39)
  for(let k=0;k<(small?1:7);k++){
    const code=Array.from({length:10},()=>Math.floor(rand()*16).toString(16)).join('')
    b+=`<g class="drift" opacity=".22" style="animation-delay:-${k*1.21}s">`
    for(let y=0;y<h+160;y+=160)b+=text(w-9-k*18,y,12,code,t.green,'writing-mode="vertical-rl" text-orientation="upright"')
    b+='</g>'
  }
  b+=`<rect width="${w}" height="58" fill="${t.panel}"/>`+intro(w,'DEVELOPER EVOLUTION')
  function edge(d,i,at,duration){
    b+=`<path class="edge" d="${d}" fill="none" stroke="${ink[i]}" stroke-width="${i===0?4:2.8}" stroke-linecap="round" pathLength="1" stroke-dasharray="1" ${loop.reveal(1+at,duration,'stroke-dashoffset:1','stroke-dashoffset:0','linear')}/>`
  }
  edge(`M${x} ${row(0)}V${row(6)}`,0,0,6*pace)
  for(let i=1;i<=4;i++){
    const a=row(1),z=row(6),u=lane(i),bend=step*(.34+i*.14)
    const mid=row(i+1)
    edge(`M${x} ${a}C${x} ${a+bend/2} ${u} ${a+bend/2} ${u} ${a+bend}V${mid}`,i,pace,pace*i)
    edge(`M${u} ${mid}V${z-bend}C${u} ${z-bend/2} ${x} ${z-bend/2} ${x} ${z}`,i,(i+1)*pace,(5-i)*pace)
  }
  b+=`<path class="node" ${loop.illuminate(1+6*pace,.25)} d="M${x} ${row(6)}V${row(7)}" stroke="${t.muted}" stroke-width="2" stroke-dasharray="5 7"/>`
  events.forEach(([date,i,title,note,branch],j)=>{
    const y=row(j),color=j===7?t.muted:ink[i],head=date==='HEAD'
    b+=`<g class="node" ${loop.illuminate(1+pace*j,.52)}>`+
      `<path d="M${lane(i)+12} ${y}H${label-14}" stroke="${t.border}" stroke-dasharray="2 4" opacity=".65"/>`+
      circle(lane(i),y,head?9:6,color)
    if(j!==7)b+=circle(lane(i),y,2,color,color)
    if(head)b+='<g class="head">'+circle(x,y,14,t.neon)+'</g>'
    if(small){
      b+=text(label,y-34,15,date,head?t.neon:t.text)+text(label,y-11,15,branch,t.muted)+text(label,y+15,18,title,t.text)
      const words=note.split(' ')
      let first=''
      while(words.length&&(first+words[0]).length<33)first+=words.shift()+' '
      b+=text(label,y+38,15,first.trim(),t.muted)+text(label,y+57,15,words.join(' '),t.muted)
    }else{
      b+=text(label,y-5,19,date,head?t.neon:t.text)+text(label,y+21,16,branch,t.muted)
      b+=text(521,y-5,23,title,t.text)+text(521,y+22,17,note,t.muted)
    }
    b+='</g>'
  })
  return svg(w,h,'Developer evolution','Conceptual branches. '+events.map(e=>e.join(' ')).join('. '),b,loop.css(graphCss))
}

export const log=[
  ['PARTICIPATION','PayPal AI Hackathon · Nov 2026','Built PayPilot for AI payment analytics.'],
  ['SYSTEMS','Linux file monitoring','Connected inotify to Flask in FileSentinel.'],
  ['FULL STACK','Employee management','Built People EMS with React and FastAPI.'],
  ['MACHINE LEARNING','Reservoir Forecasting','Used PyTorch LSTMs to predict storage.'],
  ['CONTINUOUS LEARNING','Computer Science and Engineering','Studying AI, databases and operating systems.']
]
export function achievements(small){
  const loop=timeline()
  const w=small?440:1080,step=small?109:80
  let b=intro(w,'ACHIEVEMENTS')
  log.forEach(([key,title,note],i)=>{
    const y=91+i*step,x=small?22:292
    b+=text(22,y,small?15:18,'/ '+key,t.neon,loop.illuminate(1+i*.82,.48))
    b+=text(x,y+(small?26:0),small?17:21,title,t.text,'font-weight="bold"')
    b+=text(x,y+(small?51:25),small?14:18,note,t.muted)
    if(i<log.length-1)b+=line(22,y+step-30,w-44)
  })
  return svg(w,61+step*log.length,'Achievements',log.flat().join('. '),b,loop.css())
}

export function footer(small){
  const w=small?440:1080,h=small?178:210,c=w/2
  const rnd=seeded(76),chars='01ABCDEF23456789'
  let b=`<path d="M14 28V14H28M${w-28} 14H${w-14}V28M14 ${h-28}V${h-14}H28M${w-28} ${h-14}H${w-14}V${h-28}" fill="none" stroke="${t.green}" stroke-width="1.5" opacity=".65"/>`
  for(let i=0;i<(small?4:22);i++){
    const side=i%2?1:-1,x=side<0?12+Math.floor(i/2)*22:w-12-Math.floor(i/2)*22
    const y=Math.floor(rnd()*h),s=Array.from({length:8},()=>chars[Math.floor(rnd()*16)]).join('')
    b+=`<g class="bits" opacity=".55" style="--period:${rnd()<.35?cycle/2:cycle}s;--lag:-${rnd()*8}s">`
    for(const offset of [-2*h,-h,0])b+=text(x,y+offset,13,s,t.green,'writing-mode="vertical-rl" text-orientation="upright"')
    b+='</g>'
  }
  b+=text(c,small?75:90,small?24:37,'BUILD. LEARN. ITERATE.',t.text,'text-anchor="middle" font-weight="bold"')
  const y=small?124:150
  b+=circle(c-97,y-6,4,t.neon,t.neon)+text(c-78,y,18,'SYSTEM ONLINE',t.neon)+
    `<rect class="cursor" x="${c+81}" y="${y-14}" width="9" height="17" fill="${t.neon}"/>`
  return svg(w,h,'BUILD. LEARN. ITERATE.','SYSTEM ONLINE',b,`@media (prefers-reduced-motion:no-preference){
    .bits{animation:drift var(--period) linear var(--lag) infinite}
    .cursor{animation:blink ${cycle/7}s ease-in-out infinite}}
    @keyframes drift{to{transform:translateY(${h}px)}}
    @keyframes blink{50%{opacity:.2}}`)
}
