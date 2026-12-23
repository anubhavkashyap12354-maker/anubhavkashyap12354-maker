import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {events,evolution,achievements,footer} from '../src/svg/journey.mjs'
import {approvedActivity,view} from '../src/data/statistics.mjs'
import {activity} from '../src/svg/insights.mjs'
import {repositories} from '../src/svg/repositories.mjs'
import {directory} from '../src/directory.mjs'

test('journey maps four root commits in chronological order and keeps graduation ahead of HEAD',()=>{
  const dated=events.filter(([date])=>date.length===10)
  assert.deepEqual(dated.map(e=>e[0]),['2026-09-27','2026-11-11','2026-12-22','2026-12-22'])
  assert.deepEqual(dated.map(e=>e[2]).sort(),directory().map(p=>p.name).sort())
  assert.equal(new Set(events.map(e=>e[1])).size,5)
  assert.ok(dated.every(e=>e[3].startsWith('First commit')))
  assert.equal(events.at(-2)[0],'HEAD')
  assert.deepEqual(events.at(-1).slice(0,3),['2029',0,'Expected graduation'])
})
test('desktop and mobile journey assets match their generators',async()=>{
  for(const small of [false,true]){
    for(const [name,generate] of Object.entries({evolution,achievements,footer})){
      const img=await readFile('assets/generated/'+name+(small?'-mobile':'')+'.svg','utf8')
      assert.equal(img,generate(small))
      if(name!=='achievements')assert.match(img,/prefers-reduced-motion/)
      assert.doesNotMatch(img,/finalist|winner|award|certified|graduated/i)
    }
    assert.match(achievements(small),/PARTICIPATION/)
    assert.match(achievements(small),/PayPal AI Hackathon · Nov 2026/)
    assert.match(footer(small),/BUILD. LEARN. ITERATE./)
  }
})
test('unlisted repository names never reach public activity graphics, even from old caches',()=>{
  const recent=[{name:'unlisted-fixture'},...directory().map(p=>({name:p.repo,pushedAt:'2026-01-01T00:00:00Z'}))]
  const account={data:{recent,publicRepos:12,originals:9,totalBytes:0,languages:[]}}
  const cache={account}
  const filtered=approvedActivity(account.data)
  assert.equal(filtered.originals,9)
  assert.deepEqual(filtered.recent.map(p=>p.name),directory().map(p=>p.repo))
  assert.doesNotMatch(repositories(cache,false)+activity(view(cache),true),/unlisted-fixture/)
})
