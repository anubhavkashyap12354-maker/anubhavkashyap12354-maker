import {timeline} from '../motion/cycle.mjs'
import {t,svg,text,line} from './primitives.mjs'
import {center,right,header} from './matrix.mjs'
import {months,weekdays} from '../data/intelligence.mjs'

const glyphs={Python:'Py',TypeScript:'TS',JavaScript:'JS',HTML:'<>',CSS:'#',PLpgSQL:'SQL',C:'C',
  PowerShell:'>_',Dockerfile:'DK',Batchfile:'.B',Shell:'$ ',Makefile:'MK'}
function icon(name){
  const symbol=glyphs[name]||name.slice(0,2)
  return `<path d="M0 -20H27L34 -13V12H0Z" stroke="${t.green}" fill="${t.panel}"/>`+
    center(17,1,symbol.length>2?13:17,symbol,t.neon)
}

export function languages(v,small){
  const w=small?440:1080,cols=small?1:2,rows=Math.max(1,Math.ceil(v.languages.length/cols))
  let b=header(w,'LANGUAGE INTELLIGENCE',v)
  b+=text(20,89,small?14:18,(v.account?v.account.totalBytes.toLocaleString('en-US')+' bytes':'Unavailable')+' · public originals',t.muted)
  const loop=timeline()
  if(!v.languages.length)b+=text(20,147,17,'No language bytes available',t.text,loop.illuminate(1))
  const length=w/cols-46
  v.languages.forEach(({name,ratio,label},i)=>{
    const x=23+i%cols*(w/cols),y=134+Math.floor(i/cols)*74
    const fill=(length*ratio).toFixed(4)
    b+=`<g transform="translate(${x} ${y})">${icon(name)}`+
      text(48,3,small?17:19,name)+text(length,3,19,label,t.neon,'text-anchor="end" '+loop.illuminate(1+i*3.7/v.languages.length))+
      `<rect y="22" width="${length}" height="11" fill="${t.deep}"/>
      <rect class="bar" ${loop.reveal(1+i*3.7/v.languages.length,.86,'transform:scaleX(0)','transform:scaleX(1)')} y="22" width="${fill}" height="11" fill="${t.neon}"/>
      <path d="${Array.from({length:39},(_,j)=>'M'+((j+1)*length/40).toFixed(2)+' 22v11').join('')}" stroke="${t.bg}" stroke-width="2"/></g>`
  })
  const y=107+rows*74
  b+=line(0,y,w)+text(20,y+32,small?14:17,'Code distribution does not measure skill.',t.muted)
  return svg(w,y+53,'Repository language bytes','Public originals only. '+v.languages.map(l=>l.name+' '+l.label).join(', '),b,
    loop.css())

}

export function activity(v,small){
  const loop=timeline()
  const c=v.cal,w=small?440:1080
  let b=header(w,'MONTHLY ACTIVITY',v)
  const size=small?14:18
  if(c){
    b+=text(20,90,size,c.from+' — '+c.to+' · '+c.total+' total',t.muted)
    const max=Math.max(1,...c.monthly.map(m=>m[1]))
    const step=(w-34)/c.monthly.length
    b+=line(16,251,w-32)
    c.monthly.forEach(([month,n],i)=>{
      const x=17+step*(i+.5),height=n*119/max
      const label=months[Number(month.slice(-2))-1]
      b+=`<rect x="${x-step*.3}" y="${251-height}" width="${step*.6}" height="${height}" fill="${t.green}" ${loop.illuminate(1+i*.32)}/>`
      if(n)b+=line(x-step*.3,251-height,step*.6,t.neon)
      b+=center(x,241-height,size,n,n?t.text:t.muted)+center(x,274,small?12:16,label)
      if(!i||label==='Jan'||i===c.monthly.length-1)b+=center(x,293,small?12:15,'’'+month.slice(2,4),t.muted)
    })
    const peak=c.peaks[0]
    b+=text(20,331,small?14:19,peak?`Peak · ${weekdays[peak.row]} ${peak.date} · ${peak.n}${c.peaks.length>1?' (tie)':''}`:'No active days',t.neon)
  }else b+=text(20,102,17,'Calendar unavailable')
  b+=line(0,354,w)+text(20,389,18,'RECENT PUSHES',t.text,loop.illuminate(4.9))+right(w-20,389,14,'FEATURED PROJECTS')
  let y=428
  if(!v.account?.recent.length){b+=text(20,y,16,'No recent push data',t.muted);y+=36}
  v.account?.recent.forEach(({name,pushedAt})=>{
    b+=text(20,y,small?16:18,name.length>39?name.slice(0,38)+'…':name)
    const stamp=pushedAt.slice(0,16).replace('T',' ')+' UTC'
    b+=small?text(20,y+20,14,stamp,t.muted):right(w-20,y,17,stamp)
    y+=small?54:36
  })
  return svg(w,y,'Activity by month','Contributions by calendar month within the selected dates and recent repository pushes.',b,loop.css())
}
