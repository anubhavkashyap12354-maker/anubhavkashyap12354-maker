import {timeline} from '../motion/cycle.mjs'
import {svg,text,line,t} from './primitives.mjs'
import {view} from '../data/statistics.mjs'
export function repositories(cache,small){
  const v=view(cache),a=v.account,w=small?440:1080
  const loop=timeline()
  const width=small?w:w/2
  const header=(x,y,s)=>text(x+22,y,18,'> '+s,t.neon,loop.illuminate(s==='LANGUAGE BYTES'?1:4.5))
  let b=header(0,39,'LANGUAGE BYTES')+line(0,59,w)
  const rows=a?.totalBytes?a.languages.slice(0,5):[]
  if(a?.languages.length>5)rows.push({name:'Other',bytes:a.languages.slice(5).reduce((s,l)=>s+l.bytes,0)})
  if(!rows.length)b+=text(22,100,16,'No language data',t.muted)
  rows.forEach(({name,bytes},i)=>{
    const y=96+40*i,pct=100*bytes/a.totalBytes
    b+=text(22,y,17,name)+text(width-22,y,17,(pct<.01?'<0.01':pct.toFixed(2))+'%',t.text,'text-anchor="end"')
    b+=line(22,y+11,width-44)+`<rect x="22" y="${y+9}" width="${(width-44)*pct/100}" height="4" fill="${t.neon}" ${loop.illuminate(1+i*.56,.45)}/>`
  })
  const x=small?0:width,top=small?326:0
  b+=header(x,top+39,'FEATURED PUSHES / UTC')+line(x,top+59,width)
  if(!a?.recent.length)b+=text(x+22,top+100,16,'No push data',t.muted)
  a?.recent.forEach(({name,pushedAt},i)=>{
    const y=top+94+i*47
    const limit=small?36:44
    b+=text(x+22,y,17,name.length>limit?name.slice(0,limit-1)+'…':name)+text(x+22,y+18,14,pushedAt.slice(0,16).replace('T',' '),t.muted)
  })
  b+=line(0,top+320,w)+text(22,top+349,14,(cache.account.stale?'STALE · ':'')+'Public originals · '+(v.stamps.account?.slice(0,10)??'N/A'),t.muted)
  return svg(w,top+368,'Repository activity','Language share by bytes and latest pushes across public originals.',b,loop.css())
}
