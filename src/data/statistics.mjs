import {login,check} from '../github/client.mjs'
import {inventory} from './repositories.mjs'
import {directory} from '../directory.mjs'
export function approvedActivity(account){
  if(!account)return account
  const projects=new Set(directory().map(p=>p.repo))
  return {...account,recent:account.recent.filter(r=>projects.has(r.name)).map(({name,pushedAt})=>({name,pushedAt}))}
}
import {period,parseCalendar,summarize,graphqlStats,opened} from './contributions.mjs'

export async function refresh(api,previous,now=new Date(),log=console.warn){
  const range=period(now),stamp=now.toISOString()
  if(previous)check(previous.login===login&&previous.version===1)
  const next={version:1,login,attemptedAt:stamp}
  async function update(key,fetcher){
    try{
      next[key]={data:await fetcher(),asOf:stamp,stale:false}
    }catch(e){
      const reason=/^(HTTP \d{3}|rate limited or forbidden|rate limited|network failure|invalid response)$/.test(e?.message)?e.message:'request failed'
      log(key+': '+reason)
      next[key]={...previous?.[key],stale:true,error:reason}
    }
  }
  await update('account',()=>inventory(api))
  if(next.account.data)next.account.data=approvedActivity(next.account.data)
  if(api.graphql)await update('graph',()=>graphqlStats(api,range))
  else if(previous?.graph?.data)next.graph={...previous.graph,stale:true,error:'authentication required'}
  if(!next.graph?.data||next.graph.stale){
    await update('calendar',async()=>({...summarize(parseCalendar(await api.calendar()),range),source:'Public calendar'}))
    await update('search',()=>opened(api,range))
  }
  return next
}
export function view(cache){
  const {account,graph,calendar,search}=cache
  const activity=graph?.data&&!graph.stale?graph:
    [calendar,graph].filter(s=>s?.data).sort((a,b)=>b.asOf.localeCompare(a.asOf))[0]
  const work=[search,graph].filter(s=>s?.data).sort((a,b)=>b.asOf.localeCompare(a.asOf))[0]
  const sections=[account,activity,work]
  return {account:approvedActivity(account?.data),activity:activity?.data,work:work?.data,commits:graph?.data,
    stale:sections.some(s=>s?.stale||!s?.data)||!!graph?.stale,
    updated:sections.map(s=>s?.asOf).filter(Boolean).sort().at(-1),
    stamps:{account:account?.asOf,activity:activity?.asOf,work:work?.asOf,graph:graph?.asOf}}
}
