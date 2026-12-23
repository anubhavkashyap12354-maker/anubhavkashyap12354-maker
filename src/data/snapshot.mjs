import {isDeepStrictEqual} from 'node:util'
import {check,count,login} from '../github/client.mjs'
import {approvedActivity,view} from './statistics.mjs'
import {intelligence} from './intelligence.mjs'
import {period} from './contributions.mjs'

function exact(obj,fields){
  check(isDeepStrictEqual(Object.keys(obj).sort(),fields.split(' ').sort()))
}
export function validateSnapshot(s){
  const graph=!!s.graph
  exact(s,'version login attemptedAt account '+(graph?'graph':'calendar search'))
  check(s.version===1&&s.login===login&&new Date(s.attemptedAt).toISOString()===s.attemptedAt)
  const range=period(new Date(s.attemptedAt))
  for(const section of [s.account,...(graph?[s.graph]:[s.calendar,s.search])]){
    check(section?.stale===false&&section.asOf===s.attemptedAt)
    exact(section,'asOf stale data')
    if(section!==s.account)check(section.data.from===range.from&&section.data.to===range.to)
  }
  const {account:a,activity:d,work:q}=view(s)
  exact(s.account.data,'publicRepos originals stars followers following totalBytes languages recent')
  check(isDeepStrictEqual(a,approvedActivity(a))&&isDeepStrictEqual(a,s.account.data))
  for(const n of [a.publicRepos,a.originals,a.stars,a.followers,a.following,q.prs,q.issues])count(n)
  check(a.originals<=a.publicRepos&&a.recent.length<=a.originals)
  check(new Set(a.recent.map(r=>r.name)).size===a.recent.length)
  for(const r of a.recent)check(typeof r.pushedAt==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(r.pushedAt)&&Number.isFinite(Date.parse(r.pushedAt)))
  check(new Set(a.languages.map(l=>l.name)).size===a.languages.length)
  for(const l of a.languages){
    exact(l,'name bytes')
    check(typeof l.name==='string'&&l.name.length>0&&l.name.length<=60&&!/[\x00-\x1f<>]/.test(l.name))
  }
  exact(d,'from to daily total longest current source'+(graph?' commits prs issues':''))
  if(graph)count(d.commits)
  else exact(q,'from to prs issues')
  check(d.source===(graph?'GraphQL':'Public calendar')&&Array.isArray(d.daily))
  const v=intelligence(s) // recomputes totals, UTC streaks and language bytes
  check(v.cal.total===d.total&&v.cal.cells.length===365)
  return v
}

// Compare dated activity, not array offsets, blank padding or refresh clocks.
function facts(v){
  const {account,cal,work,commits,activity}=v
  return {account:{...account,languages:[...account.languages].sort((a,b)=>a.name.localeCompare(b.name))},
    active:cal.cells.filter(c=>c.n).map(c=>[c.date,c.n]),current:cal.current,longest:cal.longest,
    prs:work.prs,issues:work.issues,commits:commits?.commits,source:activity.source}
}
export function changed(previous,next){
  const candidate=validateSnapshot(next)
  if(!previous)return true
  check(!previous.graph?.data||next.graph?.data)
  if(view(previous).stale)return true
  return !isDeepStrictEqual(facts(validateSnapshot(previous)),facts(candidate))
}
