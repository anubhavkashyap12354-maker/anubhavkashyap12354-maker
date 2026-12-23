import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdtemp,cp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {changed,validateSnapshot} from '../src/data/snapshot.mjs'
import {profile} from '../src/directory.mjs'
import {refresh} from '../src/data/statistics.mjs'
import {login} from '../src/github/client.mjs'
import {period} from '../src/data/contributions.mjs'
import {outputs} from '../src/update.mjs'

const first=new Date('2026-03-15T00:17:00Z')
function collection(now){
  const from=Date.parse(period(now).from)
  const days=Array.from({length:365},(_,i)=>{
    const date=new Date(from+i*86400000).toISOString().slice(0,10)
    return {date,contributionCount:date==='2026-02-10'?3:0}
  })
  return {totalCommitContributions:3,totalPullRequestContributions:0,totalIssueContributions:0,
    contributionCalendar:{totalContributions:3,weeks:[{contributionDays:days}]}}
}
const fixture=now=>refresh({
  get:async()=>({login,followers:1,following:1,public_repos:0}),
  pages:async()=>[],graphql:async()=>collection(now)
},null,now)
test('section order, native links, responsive variants and script-free README',()=>{
  const doc=profile()
  const order=['hero','terminal','summary','towers','matrix','arsenal','filesentinel','people-ems','paypilot','reservoir','languages','evolution','achievements','PROFESSIONAL_LINKS/','footer']
  let last=-1
  for(const name of order){
    const next=doc.indexOf(name.endsWith('/')?name:'/'+name+'.svg"')
    assert.ok(next>last,name)
    last=next
  }
  assert.doesNotMatch(doc,/<script|<style|style=|<iframe|javascript:|<canvas/i)
  assert.equal((doc.match(/<img /g)||[]).length,(doc.match(/ alt="[^"]+"/g)||[]).length)
  const pictures=doc.match(/<picture>[\s\S]*?<\/picture>/g)
  assert.equal(pictures.length,13)
  for(const picture of pictures)assert.match(picture,/-mobile\.svg"/)
})
test('every output matches the checked-in snapshot and all data-dependent files are bounded',async()=>{
  const data=JSON.parse(await readFile('data/statistics.json','utf8'))
  const v=validateSnapshot(data)
  assert.equal(v.cal.daily.length,365)
  assert.equal(outputs.length,15)
  const {summary,towers}=await import('../src/svg/statistics.mjs')
  const {repositories}=await import('../src/svg/repositories.mjs')
  const {matrix,city}=await import('../src/svg/matrix.mjs')
  const {languages,activity}=await import('../src/svg/insights.mjs')
  for(const [name,render] of Object.entries({summary,towers,repositories,matrix,city,languages,activity})){
    for(const small of [false,true]){
      const path='assets/generated/'+name+(small?'-mobile':'')+'.svg'
      assert.ok(outputs.includes(path))
      const expected=render([summary,towers,repositories].includes(render)?data:v,small)
      assert.doesNotMatch(expected,/[ \t]+$/m)
      assert.equal((await readFile(path,'utf8')).replaceAll('\r\n','\n'),expected)
    }
  }
})
test('clock-only and empty rolling-window shifts are ignored, real metrics change',async()=>{
  const a=await fixture(first)
  assert.equal(changed(a,await fixture(new Date('2026-03-15T06:17:00Z'))),false)
  const b=await fixture(new Date('2026-03-16T00:17:00Z'))
  assert.equal(changed(a,b),false)
  b.account.data.followers++
  assert.equal(changed(a,b),true)
  b.account.data.followers--
  b.graph.data.daily.reverse()
  assert.equal(changed(a,b),true)
})
test('invalid candidates are rejected before writing',async()=>{
  const a=await fixture(first)
  for(const damage of [s=>s.graph.data.daily.pop(),s=>s.graph.data.total++,s=>s.account.data.stars=-1,
    s=>s.account.data.totalBytes++,s=>s.account.stale=true,s=>s.account.data.recent.push({name:'other'}),
    s=>s.account.data.extra=true,s=>s.graph.data.current++]) {
    const b=structuredClone(a)
    damage(b)
    assert.throws(()=>changed(a,b))
  }
})
test('workflow handoff installs only validated graphics and rejects failed fetches in isolation',async t=>{
  const cwd=await mkdtemp(join(tmpdir(),'profile-check-'))
  t.after(()=>rm(cwd,{recursive:true,force:true}))
  for(const dir of ['src','config','assets','test','data'])await cp(dir,join(cwd,dir),{recursive:true})
  const hook=join(cwd,'offline.mjs')
  await writeFile(hook,`
    import {login} from './src/github/client.mjs'
    import {period} from './src/data/contributions.mjs'
    ${collection.toString()}
    globalThis.fetch=async url=>{
      if(process.env.SIM_FAIL)return new Response('',{status:401})
      if(url.pathname==='/graphql')return Response.json({data:{user:{contributionsCollection:collection(new Date())}}})
      if(url.pathname.endsWith('/repos'))return Response.json([])
      return Response.json({login,followers:1,following:1,public_repos:0})
    }
  `)
  const env={...process.env,GITHUB_TOKEN:'synthetic',GITHUB_OUTPUT:join(cwd,'output')}
  const run=(mode,overrides={})=>spawnSync(process.execPath,['--import','./offline.mjs','src/refresh.mjs',mode],
    {cwd,encoding:'utf8',env:{...env,...overrides}})
  const files=async()=>Promise.all([...outputs,'config/projects.json','assets/generated/hero.svg'].map(p=>readFile(join(cwd,p),'utf8')))
  const before=await files()
  const fail=run('--collect',{SIM_FAIL:'1'})
  assert.equal(fail.status,1)
  assert.match(fail.stderr,/Retaining/)
  assert.deepEqual(await files(),before)
  const result=run('--collect')
  assert.equal(result.status,0,result.stderr)
  const after=await files()
  assert.notEqual(after[outputs.length-1],before[outputs.length-1])
  assert.deepEqual(after.slice(-2),before.slice(-2))
  const snapshot=(await readFile(env.GITHUB_OUTPUT,'utf8')).trim().slice('snapshot='.length)
  for(const file of outputs)await cp(file,join(cwd,file))
  const applied=run('--apply',{MATRIX_SNAPSHOT:snapshot,SIM_FAIL:'1'})
  assert.equal(applied.status,0,applied.stderr)
  assert.deepEqual(await files(),after)
  const noop=run('--collect')
  assert.equal(noop.status,0,noop.stderr)
  assert.match(noop.stdout,/No material changes/)
  assert.deepEqual(await files(),after)
  assert.equal((await readFile(env.GITHUB_OUTPUT,'utf8')).trim().split('\n').length,1)
})
test('workflow has only scheduled and manual triggers, scoped write and pinned actions',async()=>{
  const yaml=await readFile('.github/workflows/refresh.yml','utf8')
  assert.match(yaml,/cron: '17 \*\/6 \* \* \*'/)
  assert.match(yaml,/workflow_dispatch:/)
  assert.doesNotMatch(yaml,/^\s*(push|pull_request|pull_request_target):/m)
  assert.match(yaml,/cancel-in-progress: false/)
  assert.equal(yaml.match(/contents: write/g).length,1)
  for(const [,pin] of yaml.matchAll(/uses: [^@]+@(\S+)/g))assert.match(pin,/^[a-f0-9]{40}$/)
})
