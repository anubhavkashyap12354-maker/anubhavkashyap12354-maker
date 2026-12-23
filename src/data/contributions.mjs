import {login,check,count} from '../github/client.mjs'
const day=86400000
export function period(now){
  const to=now.toISOString().slice(0,10)
  return {from:new Date(Date.parse(to)-364*day).toISOString().slice(0,10),to}
}
export function summarize(days,{from,to}){
  const counts=new Map()
  for(const {date,contributionCount} of days){
    if(date<from||date>to)continue
    check(!counts.has(date))
    counts.set(date,count(contributionCount))
  }
  let total=0,longest=0,current=0,run=0
  const daily=[]
  for(let ms=Date.parse(from);ms<=Date.parse(to);ms+=day){
    const date=new Date(ms).toISOString().slice(0,10)
    const n=count(counts.get(date))
    daily.push(n);total+=n
    run=n?run+1:0
    longest=Math.max(longest,run)
    if(date!==to||n)current=run
  }
  check(daily.length===365&&counts.size===365)
  return {from,to,total,current,longest,daily}
}
// Public HTML is a fallback only. Match cells by ID, never by visual row order.
export function parseCalendar(html){
  const tips=new Map()
  for(const [,id,n] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>(No|\d+) contributions? on [^<]+<\/tool-tip>/g)){
    check(!tips.has(id))
    tips.set(id,n==='No'?0:Number(n))
  }
  return [...html.matchAll(/<td\b[^>]*data-date="(\d{4}-\d\d-\d\d)"[^>]*>/g)].map(([tag,date])=>{
    const id=tag.match(/\bid="([^"]+)"/)?.[1]
    return {date,contributionCount:tips.get(id)}
  })
}
const query=`query($login:String!,$from:DateTime!,$to:DateTime!){
  user(login:$login){contributionsCollection(from:$from,to:$to){
    totalCommitContributions totalPullRequestContributions totalIssueContributions
    contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}
  }}
}`
export async function graphqlStats(api,range){
  const cc=await api.graphql(query,{login,from:range.from+'T00:00:00Z',to:range.to+'T23:59:59Z'})
  const cal=cc.contributionCalendar
  const stats=summarize(cal.weeks.flatMap(w=>w.contributionDays),range)
  check(stats.total===count(cal.totalContributions))
  return {...stats,source:'GraphQL',commits:count(cc.totalCommitContributions),
    prs:count(cc.totalPullRequestContributions),issues:count(cc.totalIssueContributions)}
}
export async function opened(api,range){
  async function search(type){
    const q=`author:${login} is:public is:${type} created:${range.from}..${range.to}`
    const r=await api.get('/search/issues?per_page=1&q='+encodeURIComponent(q))
    check(r.incomplete_results===false)
    return count(r.total_count)
  }
  return {...range,prs:await search('pr'),issues:await search('issue')}
}
