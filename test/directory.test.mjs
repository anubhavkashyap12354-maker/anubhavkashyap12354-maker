import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,access} from 'node:fs/promises'
import {directory,profile} from '../src/directory.mjs'
import {project} from '../src/svg/projects.mjs'
import {arsenal} from '../src/svg/arsenal.mjs'
import config from '../config/projects.json' with {type:'json'}
import skills from '../config/arsenal.json' with {type:'json'}

const expected=['FileSentinel','employee-management-system','PayPilot','reservoir-forecasting-backend']
const urls=expected.map(s=>'https://github.com/anubhavkashyap12354-maker/'+s)
const read=path=>readFile(path,'utf8')

test('allowlist enforces membership, display name, asset, order and canonical links',()=>{
  assert.deepEqual(directory().map(p=>p.url),urls)
  const rows=config.featured
  for(const bad of [rows.slice(1),[...rows,rows[0]],[...rows].reverse(),[rows[0],...rows.slice(0,3)]]){
    assert.throws(()=>directory(bad))
  }
  for(const key of ['repo','url','asset','name']){
    const changed=structuredClone(rows)
    changed[2][key]='unauthorized'
    assert.throws(()=>directory(changed))
  }
})
test('README limits destinations to the four projects and approved GitHub profile',async t=>{
  try {
    await access('PROFILE_README_EXTERNAL')
    return t.skip('Profile README is intentionally maintained separately.')
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }  const doc=await read('README.md')
  assert.equal(doc.replaceAll('\r\n','\n'),profile())
  assert.deepEqual([...doc.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),[...urls,'https://github.com/anubhavkashyap12354-maker',...urls])
  assert.equal((doc.match(/<p align="center">/g)||[]).length,3)
  for(const [,file] of doc.matchAll(/(?:src|srcset)="([^"]+)"/g)){
    assert.match(file,/^\.\/assets\/generated\/[\w-]+\.svg$/)
    await read(file)
  }
  for(const [i,p] of directory().entries()){
    const image=await read('assets/generated/'+p.asset+'.svg')
    assert.equal(image,project(p,i))
    assert.match(image,/prefers-reduced-motion/)
    assert.ok(doc.includes('href="'+p.url+'"><img')&&doc.includes('/'+p.asset+'.svg"'))
  }
})
test('20 skills have both layout variants and correct evidence markers',async()=>{
  const names=skills.categories.flatMap(r=>r.slice(1))
  assert.equal(new Set(names).size,20)
  for(const small of [false,true]){
    const s=arsenal(small)
    assert.equal(await read('assets/generated/arsenal'+(small?'-mobile':'')+'.svg'),s)
    for(const name of names)assert.ok(s.includes((skills.suppliedOnly.includes(name)?'◇ ':'◆ ')+name+'</text>'))
  }
})
test('public exports have no embedded credentials or local paths, directory is independent of statistics',async()=>{
  const files=['README.md','profile.html']
  for(const dir of ['assets/generated','config']){
    for(const f of await readdir(dir))files.push(dir+'/'+f)
  }
  for(const f of files){
    const s=await read(f)
    assert.doesNotMatch(s,/github_pat_|gh[pousr]_[\w]{20}|Bearer\s+\S+|file:\/\/|[A-Z]:\\Users\\|BEGIN PRIVATE KEY|[\w.-]+@[\w.-]+\.\w+/i)
    if(f.endsWith('.svg'))assert.doesNotMatch(s,/https?:\/\/(?!www\.w3\.org\/2000\/svg)/)
  }
  for(const f of ['src/refresh.mjs','src/render-intelligence.mjs','src/render-stats.mjs']){
    assert.doesNotMatch(await read(f),/projects\.json|render-directory|README\.md|directory\.mjs/)
  }
})
