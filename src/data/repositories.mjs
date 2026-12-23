import {login,count,check} from '../github/client.mjs'
export async function inventory(api){
  const user=await api.get('/users/'+login)
  check(user.login===login)
  const all=await api.pages('/users/'+login+'/repos?type=owner&per_page=100')
  check(all.length===count(user.public_repos)&&new Set(all.map(r=>r.name)).size===all.length)
  for(const r of all){
    check(r.owner.login===login&&r.private===false&&typeof r.fork==='boolean'&&
      typeof r.name==='string'&&/^[A-Za-z0-9_.-]+$/.test(r.name)&&!['.','..'].includes(r.name))
  }
  const projects=all.filter(r=>!r.fork&&r.name.toLowerCase()!==login)
  const bytes=new Map()
  let stars=0
  for(const r of projects){
    stars+=count(r.stargazers_count)
    check(r.pushed_at===null||Number.isFinite(Date.parse(r.pushed_at)))
    const langs=await api.get('/repos/'+login+'/'+r.name+'/languages')
    check(langs&&typeof langs==='object'&&!Array.isArray(langs))
    for(const [name,n] of Object.entries(langs))bytes.set(name,(bytes.get(name)||0)+count(n))
  }
  const totalBytes=[...bytes.values()].reduce((a,b)=>a+b,0)
  const languages=[...bytes].sort((a,b)=>b[1]-a[1]).map(([name,bytes])=>({name,bytes}))
  const recent=projects.filter(r=>r.pushed_at).sort((a,b)=>Date.parse(b.pushed_at)-Date.parse(a.pushed_at))
    .map(r=>({name:r.name,pushedAt:r.pushed_at}))
  return {publicRepos:all.length,originals:projects.length,stars,followers:count(user.followers),
    following:count(user.following),totalBytes,languages,recent}
}
