import {count,check} from '../github/client.mjs'
import {summarize} from './contributions.mjs'
import {view} from './statistics.mjs'

export const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
export const weekdays='Sun Mon Tue Wed Thu Fri Sat'.split(' ')
export const level=n=>n===0?0:n===1?1:n<=3?2:n<=6?3:4

export function calendar(activity){
  if(!activity)return null
  const {daily,from,to}=activity
  check(daily.length===365)
  const start=Date.parse(from),offset=new Date(start).getUTCDay()
  const totals=new Map()
  const cells=daily.map((n,i)=>{
    const dt=new Date(start+i*86400000),date=dt.toISOString().slice(0,10)
    const month=date.slice(0,7)
    totals.set(month,(totals.get(month)||0)+count(n))
    return {date,n,row:dt.getUTCDay(),week:Math.floor((i+offset)/7),level:level(n)}
  })
  const stats=summarize(cells.map(c=>({date:c.date,contributionCount:c.n})),{from,to})
  for(const k of ['total','current','longest'])check(stats[k]===activity[k])
  const peak=Math.max(...daily)
  return {...stats,cells,weeks:cells.at(-1).week+1,monthly:[...totals],
    peaks:peak?cells.filter(c=>c.n===peak):[],active:daily.filter(Boolean).length}
}

export function shares(account){
  if(!account)return []
  const {languages,totalBytes}=account
  check(languages.reduce((sum,l)=>sum+count(l.bytes),0)===count(totalBytes))
  if(!totalBytes)return []
  return languages.map(({name,bytes})=>{
    const ratio=bytes/totalBytes
    return {name,bytes,ratio,label:bytes&&ratio<.0001?'<0.01%':(100*ratio).toFixed(2)+'%'}
  })
}

export function intelligence(cache){
  const v=view(cache)
  return {...v,cal:calendar(v.activity),languages:shares(v.account)}
}
