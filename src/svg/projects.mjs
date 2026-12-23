import {timeline,cycle} from '../motion/cycle.mjs'
import {t,text,svg,line} from './primitives.mjs'
const path=(d,color=t.green,width=2,attrs='')=>`<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" ${attrs}/>`
function illustration(loop,index){
  function effect(cls,at){
    const op=n=>'opacity:'+n
    const move=y=>'transform:translateY('+y+'px)'
    const signal='stroke-dashoffset:'
    switch(cls){
      case 'on':return loop.illuminate(at,.12)
      case 'audit':return loop.cue([[0,op(0)],[at,op(0)],[at+.575,op(1)],[at+1.725,op(1)],[at+2.3,op(.68)],[12,op(.68)],[cycle,op(0)]])
      case 'light':return loop.cue([[0,op(1)],[at,op(1)],[at+.52,op(.55)],[at+.975,op(1)],[8,op(.78)],[12,op(1)],[cycle,op(1)]])
      case 'water':return loop.cue([[0,move(0)],[at,move(0)],[at+1,move(-7)],[at+2,move(0)],[9,move(-3)],[12,move(0)],[cycle,move(0)]])
      case 'sweep':case 'sync':case 'signal':{
        const [length,first,last,alpha,start,end]={
          sweep:[1.4,.2,.75,.85,move(0),move(147)],
          sync:[1,.3,.75,1,move(0),move(59)],
          signal:[2.6,.1,.8,1,signal+100,signal+0]
        }[cls]
        const pass=t=>[[t,op(0)+';'+start],[t+first*length,op(alpha)],[t+last*length,op(alpha)],[t+length,op(0)+';'+end]]
        return loop.cue([[0,op(0)+';'+start],...pass(at),...pass(at+6),[cycle,op(0)+';'+end]],cls==='sync'?'ease-in-out':'linear')
      }
      default:return ''
    }
  }
  const draw=(d,delay=0,color=t.neon,width=2)=>path(d,color,width,`class="draw" pathLength="1" stroke-dasharray="1" ${loop.reveal(1+delay,1.08,'stroke-dashoffset:1','stroke-dashoffset:0')}`)
  const dot=(x,y,r=4,color=t.neon)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
  const ring=(x,y,r,color=t.green)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${t.panel}" stroke="${color}" stroke-width="2"/>`
  const group=(x,y,body,cls='',delay=0)=>`<g transform="translate(${x} ${y})"><g class="${cls}" ${effect(cls,1+delay)}>${body}</g></g>`
  const cap=(x,y,s,color=t.muted)=>text(x,y,17,s,color)
  const sweep=(x,y,length,delay)=>group(x,y,line(0,0,length,t.neon),'sweep',delay)
  const pin=(x,y,i)=>group(x,y,ring(0,0,7)+dot(0,0,3),'on',i*.19)

  function files(){
    let b=draw('M74 44V156M74 76H114M74 116H114M74 156H114',0,t.green)
    b+=`<path d="M42 44V18H63L70 25H106V44Z" stroke="${t.neon}" stroke-width="2" fill="${t.panel}"/>`
    b+=cap(116,38,'/watch',t.text)
    ;['OPEN','ACCESS','MODIFY'].forEach((name,i)=>{
      const y=76+40*i
      b+=pin(114,y,i+1)+group(132,y+5,cap(0,0,name,t.text),'audit',.48+i*.42)
    })
    b+=draw('M205 116H292',.45,t.green,1.5)
    b+=group(248,116,dot(0,0,3.5,t.neon),'on',.8)
    b+=sweep(34,20,174,.26)
    b+=group(0,0,
      draw('M392 16L476 48V100Q471 152 392 181Q313 151 308 100V48Z',.12,t.neon,3)+
      `<path d="M392 31L461 57V99Q459 140 392 166Q326 140 323 99V57Z" stroke="${t.green}" stroke-width="1.5" fill="${t.panel}" fill-opacity=".65"/>`+
      path('M362 118V76H381L389 84H422V118Z',t.text,2.5)+
      path('M382 102L389 109L404 93',t.neon,2.2),'light',1.24)
    b+=text(392,196,15,'AUDIT · SQLITE',t.muted,'text-anchor="middle"')
    b+=draw('M34 198H135L148 188L164 203L176 171L187 198H245L253 188L261 198H305',.64,t.green)
    return b
  }
  function people(){
    const person=(x,y,i)=>group(x,y,ring(0,0,23,i?t.green:t.neon)+
      ring(0,-6,6.5,t.text)+path('M-12 13Q-11 0 0 2Q11 0 12 13',t.neon),'on',i*.27)
    let b=draw('M182 52V88H62V124M182 88V124M182 88H302V124',.24,t.green,2.5)
    b+=person(182,38,0)
    ;[62,182,302].forEach((x,i)=>{
      b+=person(x,144,i+1)
      b+=path(`M${x-16} 176H${x+16}`,t.border,1.5)
    })
    b+=draw('M206 38H348V98H416',.74,t.green,2)
    b+=group(0,0,dot(348,40,4.5),'sync',1.5)
    b+=`<ellipse cx="462" cy="60" rx="44" ry="15" stroke="${t.neon}" stroke-width="2" fill="${t.panel}"/>`+
      path('M418 60V134C418 154 506 154 506 134V60M418 85C418 105 506 105 506 85M418 110C418 130 506 130 506 110',t.green,2.5)+
      path('M432 72H444M432 97H444M432 122H444',t.neon,2)
    b+=cap(124,202,'DEPARTMENTS',t.muted)+cap(424,180,'RECORDS',t.muted)
    return b
  }
  function pay(){
    let b=path('M48 122L120 40L192 110L116 182Z M48 122L192 110M120 40L116 182',t.green,1.8)
    b+=path('M48 122L120 40L192 110L116 182L48 122',t.neon,4,'class="signal" pathLength="100" stroke-dasharray="6 94" '+effect('signal',1))
    ;[[48,122],[120,40],[192,110],[116,182]].forEach(([x,y],i)=>{b+=pin(x,y,i)})
    b+=group(0,0,ring(120,111,28,t.neon)+text(107,118,21,'AI',t.text,'font-weight="bold"'),'light',1.36)
    b+=cap(32,199,'SANDBOX · OK',t.muted)
    b+=draw('M199 110H256',.7,t.green,2)
    b+=cap(266,38,'REVENUE / SCHEMATIC',t.muted)
    b+=path('M264 56V184H524',t.green,2)+path('M264 102H524',t.border,1,'stroke-dasharray="4 6"')
    ;[32,50,42,70,92,72,102,82,108].forEach((h,i)=>{
      b+=path(`M${282+i*27} 181v-${h}`,t.deep,14)+path(`M${282+i*27} ${181-h}h14`,t.green,2)
    })
    b+=draw('M272 152L304 120L331 133L361 88L393 103L421 67L467 88L512 49',.38,t.neon,3)
    b+=sweep(258,36,266,1.52)
    return b
  }
  function reservoir(){
    let b=draw('M30 92L146 30L262 92L146 154ZM30 92L54 154L146 202L239 154L262 92M146 154V202',0,t.green,2.5)
    b+=cap(24,18,'SCHEMATIC',t.muted)
    b+=group(0,0,`<path d="M49 102L146 52L243 102L146 152Z" fill="${t.deep}" fill-opacity=".85" stroke="${t.neon}" stroke-width="2"/>`+
      [1,2,3,4].map(i=>path(`M${49+i*19.4} ${102-i*10}l97 50M${243-i*19.4} ${102-i*10}l-97 50`,t.green,1)).join(''),'water',.82)
    b+=path('M28 34V78M22 38H34M22 51H34M22 64H34',t.green,1.5)
    b+=group(0,0,dot(28,57,4),'water',.52)
    b+=path('M292 168H520M406 96V171',t.border,1.5)
    b+=`<path d="M406 118Q430 138 450 112T485 101T517 84V168H406Z" fill="${t.deep}" opacity=".35"/>`
    b+=draw('M292 146Q310 114 331 134T368 136T406 118',.56,t.text,3)
    b+=draw('M406 118Q430 138 450 112T485 101T517 84',1.5,t.neon,3)
    b+=cap(293,194,'HISTORY',t.muted)+cap(430,194,'FORECAST',t.neon)
    const points=[[326,30],[326,64],[391,16],[391,47],[391,78],[455,46]]
    for(const i of [0,1,5])for(const j of [2,3,4])b+=path('M'+points[i].join(' ')+'L'+points[j].join(' '),t.green,1.2)
    points.forEach(([x,y],i)=>{b+=pin(x,y,i+2)})
    return b
  }
  return group(0,65,[files,people,pay,reservoir][index]())
}
export function project(p,i){
  let b=`<defs><pattern id="grid" patternUnits="userSpaceOnUse" width="22" height="22"><path d="M22 0H0V22" fill="none" stroke="${t.border}" opacity=".45"/></pattern></defs>
    <rect width="560" height="64" fill="${t.panel}"/><rect y="64" width="560" height="221" fill="url(#grid)"/>`+line(0,64,560)
  b+=text(22,41,18,'0'+(i+1),t.neon)+text(73,43,29,p.name,t.text,'font-weight="bold"')+
    path('M508 42L529 21M512 21H529V38',t.neon,2)
  const loop=timeline()
  b+=illustration(loop,i)
  b+=line(0,285,560)+text(22,322,23,p.description[0])+text(22,352,23,p.description[1])
  b+=text(22,401,19,p.stack.join(' · '),t.neon)
  return svg(560,430,p.name,p.description.join(' ')+' '+p.stack.join(', ')+'. Illustrative diagram.',b,'.sweep,.sync,.signal{opacity:0}'+loop.css())
}
