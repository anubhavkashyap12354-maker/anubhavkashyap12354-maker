import {timeline,cycle} from '../motion/cycle.mjs'
import {svg,t,text,line} from './primitives.mjs'
import skills from '../../config/arsenal.json' with {type:'json'}
const label=(x,y,n,s,color=t.text)=>text(x,y,n,s,color,'text-anchor="middle"')
const path=(d,fill='none')=>`<path d="${d}" fill="${fill}"/>`
const disk=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`
const hex=path('M24 2L44 13V35L24 46L4 35V13Z')
const type=(s,n=24,x=24,y=32)=>`<g stroke="none" font-weight="bold">${label(x,y,n,s,'currentColor')}</g>`
const db=`<ellipse cx="24" cy="10" rx="18" ry="7"/>`+path('M6 10V37C6 47 42 47 42 37V10M6 23C6 33 42 33 42 23')
const tile=s=>path('M4 4H44V44H4Z')+type(s,25,26,37)
// Hand-drawn marks on a shared 48-unit grid.
const marks={
  Python:path('M13 15V8Q13 3 23 3T34 8V18Q34 23 28 23H17Q11 23 11 30V34H7Q2 34 2 24T7 15H23M35 33V40Q35 45 25 45T14 40V30Q14 25 20 25H31Q37 25 37 18V14H41Q46 14 46 24T41 33H25')+disk(19,9,1.8)+disk(29,39,1.8),
  C:hex+type('C',32,24,35),'C++':hex+type('C',27,17,33)+type('++',13,33,28),
  SQL:db,JavaScript:tile('JS'),TypeScript:tile('TS'),
  React:disk(24,24,4)+[0,60,120].map(a=>`<ellipse transform="rotate(${a} 24 24)" cx="24" cy="24" rx="22" ry="8"/>`).join(''),
  'Next.js':'<circle cx="24" cy="24" r="21"/>'+path('M14 34V14L37 41M32 14V29'),
  'Tailwind CSS':path('M3 20Q9 4 24 13Q37 22 45 11Q39 28 24 19Q11 10 3 20ZM3 36Q9 20 24 29Q37 38 45 27Q39 44 24 35Q11 26 3 36Z','currentColor'),
  'Three.js':path('M3 4L45 15L15 45ZM9 24L24 10L30 30ZM6 14L16 17L12 34L23 23L20 12M24 10L34 13L27 20'),
  'Node.js':hex+type('JS',21),
  Flask:path('M6 12L18 4L21 8L18 12L25 22Q38 18 45 11Q42 35 24 42Q16 38 14 29L13 17Z M17 30Q30 31 41 21M13 17L18 12M24 42L27 46'),
  FastAPI:'<circle cx="24" cy="24" r="21"/>'+path('M28 8L12 27H22L19 40L36 20H25Z','currentColor'),
  MySQL:path('M2 9Q16 4 29 16L41 34L46 36L36 37L39 44L28 34Q20 30 17 21L12 28L10 18Z M22 11L27 6L29 15')+disk(10,12,1.5),
  Supabase:path('M24 3L4 28H23L24 3ZM25 45L44 20H25Z','currentColor'),
  SQLAlchemy:db+path('M16 31L24 12L32 31M19 25H29'),
  PyTorch:path('M24 3L10 17A19 19 0 1 0 39 18')+disk(34,10,3.5),
  Gemini:path('M24 2Q26 22 46 24Q26 26 24 46Q22 26 2 24Q22 22 24 2Z','currentColor'),
  Git:path('M24 2L46 24L24 46L2 24ZM14 12L32 30M21 19V35')+disk(21,19,3)+disk(21,35,3)+disk(32,30,3),
  GitHub:path('M16 45A22 22 0 1 1 32 45V38Q32 34 29 33Q42 32 38 17L38 10L30 13Q24 11 18 13L10 10L11 18Q6 31 19 33Q16 35 16 39Q10 40 8 34M16 39V45')
}

export function arsenal(small){
  const w=small?440:1080
  let b=`<rect width="${w}" height="58" fill="${t.panel}"/>`+line(0,58,w)+
    text(20,37,21,'>_',t.neon)+text(60,38,small?18:21,'TECHNOLOGY ARSENAL',t.text,'font-weight="bold"')+
    text(w-20,37,15,'STACK','muted' in t?t.muted:t.muted,'text-anchor="end"')
  b+=text(20,86,small?15:17,'◆ Project evidence    ◇ Supplied only',t.muted)
  const loop=timeline()
  function beam(at){
    const off='opacity:0;transform:translateX(20px)',end='opacity:0;transform:translateX('+(w-92)+'px)'
    return loop.cue([[0,off],[at,off],[at+.15,'opacity:.7'],[at+.67,'opacity:.7'],[at+.84,end],[cycle,end]],'linear')
  }
  let y=110,index=0,catIdx=1
  for(const [category,...names] of skills.categories){
    const cols=small?(names.length===4?2:Math.min(3,names.length)):names.length
    const rows=Math.ceil(names.length/cols)
    const start=.145*index
    b+=line(20,y,w-40)+`<g class="init" ${loop.illuminate(1+start,.45)}>${text(22,y+28,16,'0'+catIdx+'  //  '+category.toUpperCase(),t.muted)}</g>`
    catIdx++
    names.forEach((name,i)=>{
      if(!Object.hasOwn(marks,name))throw Error('Icon missing')
      const row=Math.floor(i/cols),n=Math.min(cols,names.length-row*cols)
      const step=Math.min((w-20)/n,196)
      const x=w/2+(i%cols-(n-1)/2)*step,cy=y+72+row*94
      const delay=.145*++index
      const only=skills.suppliedOnly.includes(name)
      b+=`<g class="init" ${loop.illuminate(1+delay,.45)} transform="translate(${x-24} ${cy-24})" stroke="currentColor" color="${t.neon}" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${marks[name]}</g>
      <g class="init" ${loop.illuminate(1+delay+.12,.45)}>${label(x,cy+48,small?16:18,(only?'◇ ':'◆ ')+name)}</g>`
    })
    y+=140+94*(rows-1)
    b+=`<path class="beam" ${beam(1+index*.145+.45)} d="M0 ${y-1}h72" stroke="${t.neon}" opacity="0" stroke-width="2"/>`
  }
  return svg(w,y,'Technology arsenal',skills.categories.map(r=>r.join(', ')).join('. '),b,
    loop.css())
}
