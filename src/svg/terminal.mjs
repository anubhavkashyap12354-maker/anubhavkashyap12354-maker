import {timeline,cycle} from '../motion/cycle.mjs'
import {svg,text,line,t} from './primitives.mjs'
import p from '../../config/profile.json' with {type:'json'}
export function terminal(small){
  const w=small?440:1080, h=small?346:286, pad=small?22:44
  const loop=timeline()
  const typing=loop.cue([[0,'clip-path:inset(0 100% 0 0) fill-box'],[.25,'clip-path:inset(0 100% 0 0) fill-box'],
    [1,'clip-path:inset(0 0 0 0) fill-box'],[12,'clip-path:inset(0 0 0 0) fill-box'],[cycle,'clip-path:inset(0 100% 0 0) fill-box']],'steps(6,end)')
  const rows=['name','education','interests','focus']
  let body=`<rect width="${w}" height="62" fill="${t.panel}"/>`+line(0,62,w)
  body+=text(pad,39,22,'>_',t.neon)+text(pad+44,39,20,'whoami',t.text,'font-weight="bold" '+typing)
  body+=text(w-pad,38,small?14:17,'~/identity',t.muted,'text-anchor="end"')
  let y=small?92:111
  for(const key of rows){
    const values=small && key==='education'?p[key].replace(' and ','\nand ').split('\n'):[p[key]]
    body+=text(pad,y,small?14:20,key.toUpperCase(),t.muted)
    if(small)y+=25
    else body+=text(209,y,22,'::',t.green)
    for(const value of values){
      body+=text(small?pad:260,y,small?18:25,value,key==='name'?t.neon:t.text,loop.illuminate(1+rows.indexOf(key)*.76))
      y+=small?22:46
    }
    if(small)y+=14
  }
  return svg(w,h,p.name+' — developer identity',rows.map(k=>k+': '+p[k]).join('. '),body,loop.css())
}
