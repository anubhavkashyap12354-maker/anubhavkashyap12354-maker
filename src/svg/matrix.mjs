import {timeline,cycle} from '../motion/cycle.mjs'
import {svg,t,text,line} from './primitives.mjs'
import {weekdays,months} from '../data/intelligence.mjs'
export const center=(x,y,size,label,color=t.text)=>text(x,y,size,label,color,'text-anchor="middle"')
export const right=(x,y,size,label,color=t.muted)=>text(x,y,size,label,color,'text-anchor="end"')
export function header(w,label,v){
  return `<rect width="${w}" height="56" fill="${t.panel}"/>`+line(0,56,w)+
    text(20,36,21,'>_',t.neon)+text(59,36,w<600?17:21,label,t.text,'font-weight="bold"')+
    right(w-20,35,15,v.stale?'STALE':'UTC')
}
export const colors=[t.panel,t.deep,t.green,t.neon,t.text]
const square=(x,y,k)=>`<use x="${x}" y="${y}" href="#day${k}"/>`
const period=c=>c.from+'  —  '+c.to

export function matrix(v,small){
  const c=v.cal,w=small?440:1080
  let b=header(w,'CONTRIBUTION MATRIX',v)
  if(!c)return svg(w,130,'Contribution matrix','Unavailable',b+text(22,99,18,'Calendar unavailable'))
  b+='<defs>'+colors.map((color,k)=>`<rect id="day${k}" width="15" height="15" rx="2" fill="${color}" stroke="${k?color:t.border}"/>`).join('')+'</defs>'
  const description=`${period(c)} · ${c.total} contributions · current streak ${c.current} days · longest ${c.longest} days`
  b+=text(20,88,small?15:18,period(c),t.muted)
  const stats=[['CONTRIBUTIONS',c.total],['STREAK · DAYS',c.current],['BEST · DAYS',c.longest]]
  stats.forEach(([label,n],i)=>{
    const x=small?78+i*144:478+i*232
    if(small)b+=center(x,127,26,n,t.neon)+center(x,149,13,label)
    else b+=center(x,89,17,label+'  '+n,t.neon)
  })
  const cols=small?18:c.weeks,bands=Math.ceil(c.weeks/cols),first=small?196:154
  let css=''
  for(let band=0;band<bands;band++){
    const Y=first+band*183,base=band*cols,len=Math.min(cols,c.weeks-base)
    const x=small?65:58,step=19
    const cells=c.cells.filter(a=>a.week>=base&&a.week<base+len)
    weekdays.forEach((day,i)=>b+=text(15,Y+i*step+13,14,day,t.muted))
    for(const a of cells){
      const col=a.week-base,xx=x+step*col,yy=Y+step*a.row
      if(a===c.cells[0]||a.date.endsWith('-01')){
        const firstPartial=a===c.cells[0]&&!a.date.endsWith('-01')
        b+=text(firstPartial?xx-4:xx,Y-12,14,months[Number(a.date.slice(5,7))-1],t.text,
          firstPartial?'text-anchor="end"':'')
      }
      b+=`<g><title>${a.date} · ${a.n}</title>${square(xx,yy,a.level)}</g>`
    }
    // Keep the wave in the gutters, never over a cell.
    const start=100*base/c.weeks,end=100*(base+len)/c.weeks
    const ripples=Array.from({length:6},(_,j)=>'M'+(4+3*Math.sin(j))+' '+(17+j*19)+'h9').join('')
    b+=`<g transform="translate(${x} ${Y})"><g class="wave${band}" opacity="0" stroke="${t.neon}"><path d="M0 -5h15M0 135h15" stroke-width="2"/><path d="M7.5 -5V135" stroke-width="1" opacity=".28" stroke-dasharray="3 5"/><path d="${ripples}" opacity=".7"/></g></g>`
    css+=`.wave${band}{animation:scan${band} ${cycle}s linear infinite}
    @keyframes scan${band}{${start}%{opacity:0;transform:translateX(0)}${start+1}%{opacity:1}${end-1}%{opacity:1}${end}%{opacity:0;transform:translateX(${(len-1)*step}px)}}`
  }
  const y=first+(bands-1)*183+179
  b+=line(0,y-24,w)+text(18,y+7,15,small?'DAILY':'DAILY CONTRIBUTIONS',t.muted)
  ;['0','1','2–3','4–6','7+'].forEach((s,i)=>{
    const x=(small?86:260)+i*(small?69:94)
    b+=square(x,y-6,i)+text(x+22,y+7,14,s)
  })
  if(!small)b+=right(w-22,y+7,16,c.active+' ACTIVE DAYS')
  return svg(w,y+28,'Contribution matrix',description,b,'@media (prefers-reduced-motion:no-preference){'+css+'}')
}

export function city(v,small=false){
  const c=v.cal,w=1080
  let b=small?'<g transform="scale(2)">'+header(540,'CONTRIBUTION GRID  /  3D',v)+'</g>':header(w,'CONTRIBUTION GRID  /  3D',v)
  if(!c)return svg(w,140,'Contribution grid','Unavailable',b+text(25,105,22,'Calendar unavailable'))
  const peak=c.peaks[0]
  if(small)b+=center(540,184,48,c.total+' CONTRIBUTIONS',t.neon)+center(540,244,39,period(c))
  else b+=text(540,136,30,c.total+' CONTRIBUTIONS',t.neon)+text(540,178,25,period(c))
  if(small)b+='<g transform="translate(0 200)">'
  else b+=text(540,224,21,peak?'Peak · '+peak.date+' / '+peak.n:'No active days',t.muted)+text(540,255,18,'Height proportional to daily count',t.muted)
  // Two equal axes at ±30°, with vertical edges on the z axis.
  const dx=16,dy=dx/Math.sqrt(3),d=14,e=+(d/Math.sqrt(3)).toFixed(2)
  const diamond=`M0 -${e}L${d} 0 0 ${e} -${d} 0Z`
  const loop=timeline()
  let buildings='',tiles=''
  for(const a of [...c.cells].sort((a,b)=>a.week+a.row-b.week-b.row)){
    const x=172+(a.week-a.row)*dx,y=+(159+(a.week+a.row)*dy).toFixed(2)
    tiles+=`M${x} ${+(y-e).toFixed(2)}l14 ${e}-14 ${e}-14 -${e}Z`
    if(!a.n)continue
    const h=+(a.n*86/peak.n).toFixed(2)
    buildings+=`<g transform="translate(${x} ${y})"><title>${a.date} · ${a.n}</title>
      <g class="rise" ${loop.reveal(1+a.week*.072,.8,'transform:scaleY(.08)','transform:scaleY(1)')}>
      <path fill="${t.deep}" stroke="${t.green}" d="M-14 0V-${h}l14 ${e}v${h}Z"/>
      <path fill="${t.green}" d="M14 0V-${h}l-14 ${e}v${h}Z"/>
      <path transform="translate(0 -${h})" d="${diamond}" fill="${a.level>=3?t.text:t.neon}"/></g></g>`
  }
  b+=`<path d="${tiles}" fill="${t.panel}" stroke="${t.border}" stroke-opacity=".85"/>`+buildings
  if(small){
    b+='</g>'+center(540,978,42,c.active+' ACTIVE DAYS',t.neon)
    b+=center(540,1034,38,peak?'Peak · '+peak.date+' / '+peak.n:'No active days')
    b+=center(540,1091,37,'Height tracks daily activity',t.muted)
  }else{
    b+=text(38,118,18,c.from,t.muted)+right(1040,739,18,c.to)
    b+=text(48,568,25,c.active+' ACTIVE DAYS',t.neon)+text(48,608,19,'WEEKS ↘  ·  SUN–SAT ↙',t.text)
  }
  return svg(w,small?1140:765,'Isometric contributions',period(c)+' · '+c.total+' contributions',b,
    loop.css('.rise path:last-child{animation:lit '+cycle+'s infinite}@keyframes lit{0%,46%,92%,100%{opacity:1}68%{opacity:.65}}'))
}
