import {svg,text,line,t,seeded,escape} from './primitives.mjs'
import {motion,flight} from '../motion/keyframes.mjs'
import p from '../../config/profile.json' with {type:'json'}

// Original 36 by 52 monospaced capitals with chamfered terminals.
const letters={
  A:'M1 52V13L13 1H35V52M1 30H35',
  N:'M1 52V1H4L32 51H35V0',
  U:'M1 0V43L9 51H27L35 43V0',
  B:'M1 51V1H28L35 8V19L28 26H1M28 26L35 33V44L28 51H1',
  H:'M1 0V52M35 0V52M1 26H35',
  V:'M0 0L15 51H21L36 0',
  K:'M1 0V52M35 0L12 26H1M12 26L35 52',
  S:'M35 1H9L1 9V19L8 26H28L35 33V43L27 51H1',
  Y:'M0 0L18 27L36 0M18 27V52',
  P:'M1 52V1H27L35 9V23L27 31H1'
}
function word(str,x,y,scale,scene){
  let paths=''
  const {rand,h}=scene
  for(const [i,c] of [...str].entries()){
    if(c===' ')continue
    if(!letters[c])throw Error('Missing vector glyph '+c)
    const path=`<path class="letter" stroke="${t.neon}" stroke-width="7" fill="none" stroke-linecap="square" stroke-linejoin="miter" d="${letters[c]}"/>`
    const halo=`<path stroke="${t.deep}" stroke-width="13" fill="none" stroke-linecap="square" opacity=".45" d="${letters[c]}"/>`
    let body=halo+path
    if(scene.animated){
      const index=scene.count++
      scene.css+=flight(index,y/scale+46,(h-y)/scale+12,rand)
      const symbols=['{}[]%#','0123456789','ABCDEFZX','+=/*$']
      const pick=s=>s[Math.floor(rand()*s.length)]
      const code=symbols.map((_,j)=>text(0,22,64,pick(symbols[(j+index)%4]),j<2?t.neon:t.text,
        `class="symbol${j}" opacity="0" text-anchor="middle"`)).join('')
      const tail=Array.from({length:5+index%4},(_,j)=>text(18,8-16*j,15,pick(symbols[j%4]),
        j<2?t.neon:t.green,`text-anchor="middle" opacity="${(1-j*.11).toFixed(2)}"`)).join('')
      // Separate coordinate spaces keep scale anchored at the moving glyph's center.
      body=`<g class="drop${index}">
        <g class="tail" opacity="0">${tail}</g>
        <g class="head" transform="translate(18 26)"><g class="grow">
          ${code}<g transform="translate(-18 -26)">${halo}${path}
          <g class="shine" opacity="0" fill="none">
            <path d="${letters[c]}" stroke="${t.neon}" stroke-width="14" opacity=".28"/>
            <path d="${letters[c]}" stroke="${t.text}" stroke-width="5.5"/>
          </g></g>
        </g></g></g>`
    }
    paths+=`<g transform="translate(${i*54} 0)">${body}</g>`
  }
  return `<g transform="translate(${x} ${y}) scale(${scale}) translate(${9-str.length*27} 0)">${paths}</g>`
}
function rain(w,h,small,animated){
  const rand=seeded(371), step=animated?(small?10:12):(small?13:16)
  const chars='01AZ+{}[]*=$%7ABCDEF789<>/'
  // Multi-layer depth: far (slow, dim), mid, near (faster, brighter).
  const divisors=[1,2,3,4,5,6]
  let out=`<defs>
  <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${t.bg}" stop-opacity="0"/>
    <stop offset=".16" stop-color="${t.bg}" stop-opacity="${animated?.48:.92}"/>
    <stop offset=".5" stop-color="${t.bg}" stop-opacity="${animated?.72:.96}"/>
    <stop offset=".84" stop-color="${t.bg}" stop-opacity="${animated?.48:.92}"/>
    <stop offset="1" stop-color="${t.bg}" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="vfade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${t.bg}" stop-opacity=".75"/>
    <stop offset=".18" stop-color="${t.bg}" stop-opacity="0"/>
    <stop offset=".82" stop-color="${t.bg}" stop-opacity="0"/>
    <stop offset="1" stop-color="${t.bg}" stop-opacity=".85"/>
  </linearGradient>
  </defs>`
  const cols=Math.floor(w/step)
  for(let i=0;i<cols;i++){
    const depth=rand()
    if(depth<.14)continue // natural gaps between rain streams
    const tier=depth<.44?0:depth<.78?1:2
    const x=step*(i+.5)+(rand()-.5)*3, y=Math.floor(rand()*h)
    const div=divisors[tier*2 + Math.floor(rand()*2)]
    const speed=animated?+(t.cycle/div).toFixed(6):(5+rand()*8).toFixed(2)
    const len=(tier===0?6:tier===1?9:12)+Math.floor(rand()*7)
    const trail=Array.from({length:len},()=>chars[Math.floor(rand()*chars.length)]).join('')
    const fontSize=small?(tier===0?10:tier===1?12:13):(tier===0?11:tier===1?13:15)
    const baseColor=tier===0?t.deep:t.green
    // Repeat the same strip one viewport apart for a continuous wrap.
    const strip=text(x.toFixed(1),y,fontSize,trail,baseColor,`id="r${i}" writing-mode="vertical-rl" text-orientation="upright"`)
    const opacity=(tier===0?(.28+rand()*.22):tier===1?(.42+rand()*.28):(.62+rand()*.32)).toFixed(2)
    const offset=(rand()*6).toFixed(2)
    out+=`<g opacity="${opacity}">`+(animated?`<g class="rain" style="--speed:${speed}s;--offset:-${offset}s">`:'')
    const head=tier===2?`<tspan fill="${t.neon}">${escape(trail.slice(0,3))}</tspan><tspan fill="${t.text}">${escape(trail[3]||trail[0])}</tspan>`:`<tspan fill="${t.neon}">${escape(trail.slice(0,2))}</tspan>`
    const glyphs=strip.replace('</text>',`${head}</text>`)
    out+=glyphs+`<use href="#r${i}" y="-${h}"/>`
    if(animated)out+=`<use href="#r${i}" y="-${2*h}"/></g>`
    out+='</g>'
  }
  return out+`<rect width="${w}" height="${h}" fill="url(#shade)"/><rect width="${w}" height="${h}" fill="url(#vfade)"/>`
}
export function hero(small,animated){
  const w=small?440:1080,h=small?400:380,c=w/2,rand=seeded(703)
  const center=(y,size,s,color,attrs='')=>text(c,y,size,s,color,'text-anchor="middle" '+attrs)
  const scene={animated,h,rand,count:0,css:""}
  let b=rain(w,h,small,animated)
  // Subtle HUD corner brackets for cinematic framing.
  b+=`<path d="M14 28V14H28M${w-28} 14H${w-14}V28M14 ${h-28}V${h-14}H28M${w-28} ${h-14}H${w-14}V${h-28}" fill="none" stroke="${t.green}" stroke-width="1.5" opacity=".7"/>`

  const titleY=small?46:69
  if(!small)b+=line(180,63,110,t.green)+line(790,63,110,t.green)
  const names=small?p.name.toUpperCase().split(' '):[p.name.toUpperCase()]
  names.forEach((s,i)=>b+=word(s,c,small?86+i*73:126,small?.94:1.08,scene))
  b+=center(titleY,small?15:18,p.title,t.text,`letter-spacing="${small?1.5:3.5}" paint-order="stroke" stroke="${t.bg}" stroke-width="4"`)
  if(animated)b+=`<g class="scan" opacity="0"><line x1="${w*.08}" x2="${w*.92}" y1="0" y2="0" stroke="${t.neon}" stroke-width="1.5"/></g>`
  b+='<g class="roles">'
  const roles=small?p.roles.replace(' | SYSTEM','\nSYSTEM').split('\n'):[p.roles]
  roles.forEach((s,i)=>b+=center(small?257+25*i:246,small?16:21,s,t.text,`letter-spacing="${small?.5:1.5}" paint-order="stroke" stroke="${t.bg}" stroke-width="3"`))
  b+="</g>"
  const y=small?348:321
  const state=(s,cls)=>center(y,18,s,t.neon,`class="${cls}" opacity="${cls==='online'?1:0}" letter-spacing="1.5"`)
  b+=`<rect x="${c-122}" y="${y-22}" width="244" height="32" rx="3" fill="${t.panel}" fill-opacity=".82" stroke="${t.border}"/>`
  b+=text(c-105,y,18,'>',t.muted)
  if(animated)b+=state('BOOTING CORE','boot')+state('LOADING MATRIX','load')+state('RELEASING CODE','release')
  b+=state('SYSTEM ONLINE','online')+`<rect x="${c+92}" y="${y-14}" width="9" height="17" class="cursor" fill="${t.neon}"/>`
  return svg(w,h,p.name.toUpperCase(),p.title+' · '+p.roles+' · SYSTEM ONLINE',b,animated?motion(h,scene.css):'')
}
