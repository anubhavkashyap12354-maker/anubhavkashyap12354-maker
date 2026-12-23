import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {generated} from '../src/update.mjs'
import {profile} from '../src/directory.mjs'
import {hero} from '../src/svg/hero.mjs'
import {intelligence} from '../src/data/intelligence.mjs'
import {validateSnapshot} from '../src/data/snapshot.mjs'
import {matrix,city} from '../src/svg/matrix.mjs'
import cache from '../data/statistics.json' with {type:'json'}

test('asset inventory has no orphaned or missing images and all data files are staged by CI',async()=>{
  const names=await readdir('assets/generated')
  const refs=[...profile().matchAll(/(?:src|srcset)="\.\/assets\/generated\/([^"]+)"/g)].map(m=>m[1])
  assert.deepEqual(names.sort(),refs.sort())
  const workflow=await readFile('.github/workflows/refresh.yml','utf8')
  const kinds=workflow.match(/git add -- data\/statistics\.json assets\/generated\/\{([a-z,]+)\}\{,-mobile\}\.svg/)[1]
  assert.deepEqual(kinds.split(',').flatMap(k=>['','-mobile'].map(s=>'assets/generated/'+k+s+'.svg')).sort(),[...generated].sort())
})
test('both calendar graphics encode every cached count and one block per active date',()=>{
  const v=intelligence(cache)
  for(const small of [false,true]){
    const chart=matrix(v,small),grid=city(v,small)
    assert.equal((grid.match(/class="rise"/g)||[]).length,v.cal.active)
    for(const {date,n,level} of v.cal.cells){
      const title='<title>'+date+' · '+n+'</title>'
      assert.ok(chart.includes(title))
      assert.equal(grid.includes(title),n>0)
      const tag=chart.split(title)[1].split('/>')[0]
      assert.ok(tag.includes('#day'+level))
    }
  }
})
test('reduced-motion hero variants keep the full identity without per-frame instructions',()=>{
  for(const mobile of [false,true]){
    const still=hero(mobile,false),animated=hero(mobile,true)
    assert.doesNotMatch(still,/@keyframes|<script|class="drop/)
    assert.match(still,/SYSTEM ONLINE/)
    assert.equal((still.match(/class="letter"/g)||[]).length,14)
    assert.equal((animated.match(/@keyframes travel\d+\{/g)||[]).length,14)
    assert.ok(still.length<animated.length/2)
  }
})
test('reject untrusted fields and ambiguous stale values',()=>{
  for(const mutate of [s=>s.account.stale=null,s=>s.account.data.recent=[{name:'FileSentinel',pushedAt:'tomorrow'}],
    s=>s.account.data.languages.push({name:'<script>',bytes:0}),s=>s.account.data.recent=[{name:'not-approved',pushedAt:'2026-01-01T00:00:00Z'}]]){
    const candidate=structuredClone(cache)
    mutate(candidate)
    assert.throws(()=>validateSnapshot(candidate))
  }
})
