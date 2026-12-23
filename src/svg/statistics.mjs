import {timeline,cycle} from '../motion/cycle.mjs'
import {svg,text,line,t} from './primitives.mjs'
import {view} from '../data/statistics.mjs'

const mid=(x,y,s,label,color=t.text)=>text(x,y,s,label,color,'text-anchor="middle"')
const end=(x,y,s,label,color=t.muted)=>text(x,y,s,label,color,'text-anchor="end"')
const date=s=>s?s.slice(0,16).replace('T',' ')+' UTC':'unavailable'
const range=a=>a?a.from+' — '+a.to:'period unavailable'
const fmt=n=>n==null?'N/A':n.toLocaleString('en-US')
function heading(w,label,v){
  return `<rect width="${w}" height="62" fill="${t.panel}"/>`+line(0,62,w)+
    text(22,39,21,'>_',t.neon)+text(64,39,20,label,t.text,'font-weight="bold"')+
    end(w-22,38,15,v.stale?'STALE':'GITHUB',v.stale?t.text:t.muted)
}

function number(loop,n,delay,duration){
  const size=Math.min(38,Math.floor(230/fmt(n).length))
  const digits=x=>mid(0,0,size,fmt(x),t.text)
  if(!n)return digits(n)
  const steps=Math.min(n,10), time=duration/steps
  let body=''
  for(let i=0;i<steps;i++){
    body+=`<g opacity="0" class="tick" ${loop.cue([[0,'opacity:0'],[delay+i*time,'opacity:1'],[delay+(i+1)*time,'opacity:0'],[cycle,'opacity:0']],'steps(1,end)')}>${digits(Math.floor(n*i/steps))}</g>`
  }
  return body+`<g class="result" ${loop.cue([[0,'opacity:1'],[delay-.32,'opacity:1'],[delay,'opacity:0;animation-timing-function:steps(1,end)'],[delay+duration,'opacity:1'],[cycle,'opacity:1']])}>${digits(n)}</g>`
}

// All columns share one log scale. A zero has a base plate but no layers.
export function layers(n,max){
  return n?Math.min(12,Math.ceil((Math.log2(n+1)/Math.log2(max+1))*12)):0
}
function tower(loop,label,n,max,index,x,y){
  const rows=layers(n,max),delay=1.18+index*.135
  let body=`<g transform="translate(${x} ${y})"><title>${label} · ${fmt(n)}</title>
    <path d="M-70 2h112l26 -14H-44Z" fill="${t.bg}" stroke="${t.border}" opacity=".75"/>
    <path d="M-66 0h108l24 -12H-42Z" fill="${t.panel}" stroke="${n?t.green:t.border}"/>
    <path d="M-54 -6H54M0 -12V0" stroke="${t.green}" opacity="${n?.7:.35}"/>`
  for(let i=0;i<rows;i++){
    const top=i===rows-1
    body+=`<g transform="translate(-51 ${-10-i*10})"><g class="layer" ${loop.reveal(delay+i*.086,.26,'transform:translateY(6px);opacity:0','transform:translateY(0);opacity:1')}>
      ${top?`<path d="M0 0l16 -8h86l-16 8Z" fill="${t.neon}"/><path d="M8 0l12 -6h74l-12 6Z" fill="${t.text}" opacity=".28"/>`:''}
      <path d="M86 0l16 -8v8l-16 8Z" fill="${top?t.green:t.deep}" stroke="${t.green}" stroke-width=".75"/>
      <path d="M0 0h86v8H0Z" fill="${t.neon}" opacity="${top?1:(.34+.5*i/rows).toFixed(2)}"/>
      <path d="${top?'M21 8V0l16 -8M43 8V0l16 -8M65 8V0l16 -8':'M21 8V0M43 8V0M65 8V0'}" fill="none" stroke="${t.bg}" stroke-width="2"/>
      <path d="M0 0h86" stroke="${top?t.text:t.green}" stroke-width="${top?1.2:.8}"/>
    </g></g>`
  }
  body+=`<g transform="translate(0 -151)" font-weight="bold">${number(loop,n,delay,rows*.086+.14)}</g>`
  return body+mid(0,29,18,label,n==null?t.muted:(n?t.text:t.muted))+'</g>'
}
export function towers(cache,small=false){
  const loop=timeline()
  const v=view(cache),a=v.account,d=v.activity,q=v.work
  const series=[['PUBLIC REPOS',a?.publicRepos],['ORIGINALS',a?.originals],['STARS',a?.stars],
    ['FOLLOWERS',a?.followers],['FOLLOWING',a?.following],['CONTRIBUTIONS',d?.total],
    ['STREAK · DAYS',d?.current],['BEST · DAYS',d?.longest],['PRs OPENED',q?.prs],['ISSUES OPENED',q?.issues]]
  if(v.commits)series.push(['COMMIT CONTRIB.',v.commits.commits])
  const max=Math.max(1,...series.map(([,n])=>n??0))
  const cols=small?2:series.length===11?6:5,w=small?440:1080
  const rows=Math.ceil(series.length/cols),bottom=117+rows*245
  let b=heading(w,'DATA TOWERS',v)
  b+=text(22,92,small?15:17,'SHARED LOG SCALE  /  0 — '+max,t.neon)
  if(!small)b+=end(w-22,92,16,'12 LEVELS   ·   log₂(1 + count)')
  b+=`<defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
    <path d="M20 0H0V20" stroke="${t.border}" opacity=".45" fill="none"/></pattern></defs>`
  for(let r=0;r<rows;r++){
    const y=117+r*245
    b+=`<rect y="${y}" width="${w}" height="198" fill="url(#grid)"/>`+line(0,y+198,w)
    if(!small)b+=text(10,y+24,11,'12',t.muted)+text(10,y+108,11,'06',t.muted)+text(10,y+188,11,'00',t.muted)
    const items=series.slice(r*cols,(r+1)*cols)
    items.forEach(([label,n],j)=>{b+=tower(loop,label,n,max,r*cols+j,w*(j+.5)/items.length,y+193)})
  }
  const notes=['Account snapshot · '+date(v.stamps.account),'Stars · public originals only',
    'Calendar · '+range(d),(q?.source?'GraphQL':'Public')+' PRs/issues · '+range(q),
    v.commits?'Commit activity · '+range(v.commits):'Commit contributions · unavailable']
  if(!small)notes.splice(0,2,notes.slice(0,2).join('   /   '))
  notes.forEach((s,i)=>b+=text(22,bottom+21+i*23,small?14:16,s,t.muted))
  return svg(w,bottom+notes.length*23+19,'GitHub data towers',series.map(([k,n])=>k+' '+fmt(n)).join(', ')+'. '+notes.join('. '),b.replace(/[ \t]+$/gm,''),loop.css('.layer path:last-child{animation:rim '+cycle+'s infinite}@keyframes rim{0%,46%,92%,100%{opacity:1}65%{opacity:.4}}'))
}

export function summary(cache,small=false){
  const loop=timeline()
  const v=view(cache),d=v.activity,a=v.account,w=small?440:1080
  const items=[['Current streak',d?.current],['Longest streak',d?.longest],['Contributions',d?.total],
    ['Followers',a?.followers],['Following',a?.following],['Original repos',a?.originals]]
  let b=heading(w,'GITHUB INTELLIGENCE',v)
  b+=text(22,95,small?15:18,'Calendar · '+range(d),t.neon)
  const cols=small?1:2,h=small?46:52
  for(let i=0;i<items.length;i++){
    const x=(i%cols)*w/cols,y=133+Math.floor(i/cols)*h
    const [label,n]=items[i]
    b+=text(x+22,y,small?18:21,label,t.text,loop.illuminate(1+i*.65))+end(x+w/cols-26,y,small?19:22,fmt(n)+(i<2&&n!=null?(n===1?' day':' days'):''),t.neon)
    b+=line(x+22,y+14,w/cols-48)
  }
  const y=133+items.length/cols*h
  b+=text(22,y,small?14:17,'Snapshot · '+date(v.updated),t.muted)
  if(v.stale)b+=text(22,y+25,14,'Account · '+date(v.stamps.account),t.muted)+text(22,y+48,14,'Activity · '+date(v.stamps.activity),t.muted)
  return svg(w,y+(v.stale?73:25),'Account activity',items.map(([label,n])=>label+' '+fmt(n)).join(', ')+'. '+range(d),b,loop.css())
}
