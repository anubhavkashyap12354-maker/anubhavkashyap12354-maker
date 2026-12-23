import test from 'node:test'
import assert from 'node:assert/strict'
import {client,login} from '../src/github/client.mjs'
import {inventory} from '../src/data/repositories.mjs'
import {period,summarize,parseCalendar,graphqlStats,opened} from '../src/data/contributions.mjs'
import {refresh,view} from '../src/data/statistics.mjs'
import {layers,towers,summary} from '../src/svg/statistics.mjs'
import {repositories} from '../src/svg/repositories.mjs'

const now=new Date('2024-03-01T10:00:00Z'),window=period(now)
const days=Array.from({length:365},(_,i)=>({
  date:new Date(Date.parse(window.from)+86400000*i).toISOString().slice(0,10),
  contributionCount:i===0||i===362||i===363?1:0
}))
const collection={totalCommitContributions:1,totalPullRequestContributions:0,totalIssueContributions:2,
  contributionCalendar:{totalContributions:3,weeks:[{contributionDays:days}]}}
const repo={name:'demo',owner:{login},private:false,fork:false,stargazers_count:2,pushed_at:now.toISOString()}
const account={login,followers:0,following:3,public_repos:3}
const mock={
  pages:async()=>[repo,{...repo,name:login},{...repo,name:'fork',fork:true}],
  get:async path=>path.startsWith('/users')?account:{Python:110,C:10},
  graphql:async()=>collection
}

test('follows Link pagination and rejects cross-origin links before sending a token',async()=>{
  const seen=[]
  const api=client('test',async (url,init)=>{
    seen.push(url.pathname)
    assert.equal(init.headers.Authorization,'Bearer test')
    return seen.length===1?Response.json([1],{headers:{link:'<https://api.github.com/next>; rel="next"'}}):Response.json([2])
  })
  assert.deepEqual(await api.pages('/first'),[1,2])
  await assert.rejects(api.pages('https://example.com/next'))
  assert.deepEqual(seen,['/first','/next'])
})
test('rate limits respect small waits, defer long resets and bound retries',async()=>{
  let n=0
  const short=client('',async()=>++n===1?new Response('',{status:429,headers:{'retry-after':'1'}}):Response.json(0),
    async delay=>assert.ok(delay>=1000))
  assert.equal(await short.get('/'),0)
  const reset=client('',async()=>new Response('',{status:403,headers:{'x-ratelimit-remaining':'0','x-ratelimit-reset':String(Date.now()/1000+120)}}))
  await assert.rejects(reset.get('/'),/rate limited/)
  n=0
  const bad=client('',async()=>{n++;return new Response('',{status:503})},async()=>{})
  await assert.rejects(bad.get('/'),/503/)
  assert.equal(n,3)
})
test('repository totals exclude forks and self, preserve zeros, reject partial payloads',async()=>{
  const a=await inventory(mock)
  assert.deepEqual([a.publicRepos,a.originals,a.stars,a.totalBytes,a.followers],[3,1,2,120,0])
  assert.equal(a.recent[0].name,'demo')
  await assert.rejects(inventory({...mock,pages:async()=>[repo]}))
  await assert.rejects(inventory({...mock,get:async()=>({...account,followers:null})}))
  await assert.rejects(opened({get:async()=>({incomplete_results:true,total_count:0})},window))
})
test('calendar orders dates, allows today pending, handles leap day and missing data',()=>{
  const a=summarize([...days].reverse(),window)
  assert.deepEqual([a.total,a.current,a.longest],[3,2,2])
  const none=days.map(d=>({...d,contributionCount:0}))
  assert.equal(summarize(none,window).current,0)
  assert.throws(()=>summarize(days.slice(1),window))
  assert.throws(()=>summarize([...days,days[0]],window))
})
test('HTML fallback joins by ID and never sends credentials to github.com',async()=>{
  const api=client('mock',async(url,opt)=>{
    assert.equal(opt.headers.Authorization,undefined)
    return new Response('<td data-date="2024-02-29" id="a"></td><tool-tip for="b">No contributions on Feb.</tool-tip><tool-tip for="a">1 contribution on Feb.</tool-tip>')
  })
  assert.deepEqual(parseCalendar(await api.calendar()),[{date:'2024-02-29',contributionCount:1}])
})
test('GraphQL POST checks totals and preserves categorical counts',async()=>{
  const api=client('mock',async(url,opt)=>{
    assert.equal(opt.method,'POST')
    assert.equal(JSON.parse(opt.body).variables.from,window.from+'T00:00:00Z')
    return Response.json({data:{user:{contributionsCollection:collection}}})
  })
  const a=await graphqlStats(api,window)
  assert.deepEqual([a.commits,a.total,a.issues,a.prs],[1,3,2,0])
  await assert.rejects(graphqlStats({graphql:async()=>({...collection,totalCommitContributions:null})},window))
  await assert.rejects(graphqlStats(client('mock',async()=>Response.json({errors:[{}]})),window))
})
test('failed requests preserve records, timestamps and stale markup without logging secrets',async()=>{
  const prior=await refresh(mock,null,now)
  const fail=async()=>{throw Error('sensitive fixture')}
  const logs=[]
  const next=await refresh({get:fail,graphql:fail,calendar:fail},prior,new Date(),msg=>logs.push(msg))
  assert.deepEqual(next.account.data,prior.account.data)
  assert.deepEqual(next.graph.data,prior.graph.data)
  assert.equal(view(next).updated,now.toISOString())
  assert.match(summary(next),/STALE/)
  assert.doesNotMatch(JSON.stringify([logs,next]),/sensitive/)
  const empty=await refresh({get:fail,calendar:fail},null,now,()=>{})
  assert.match(towers(empty),/N\/A/)
})
test('SVGs are repeatable and cover zero, nonzero and unavailable values',async()=>{
  const cache=await refresh(mock,null,now)
  assert.equal(layers(0,10),0)
  assert.equal(layers(10,10),12)
  for(const small of [true,false]){
    const s=towers(cache,small)
    assert.equal(s,towers(cache,small))
    assert.match(s,/FOLLOWERS · 0/)
    assert.match(s,/COMMIT CONTRIB. · 1/)
    assert.match(s,/prefers-reduced-motion/)
    assert.doesNotMatch(s+summary(cache,small)+repositories(cache,small),/NaN|undefined|<script/)
  }
})
