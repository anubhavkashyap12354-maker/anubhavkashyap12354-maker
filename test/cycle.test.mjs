import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {CYCLE_DURATION_MS,cycle,timeline} from '../src/motion/cycle.mjs'

test('every active SVG has infinite local motion and a 13-second master clock',async()=>{
  assert.equal(CYCLE_DURATION_MS,13000)
  const dir='assets/generated/'
  for(const file of await readdir(dir)){
    assert.match(file,/\.svg$/)
    const svg=await readFile(dir+file,'utf8')
    if(file.startsWith('hero-static') || svg.includes('Calendar unavailable') && /^(matrix|city)/.test(file)){
      assert.doesNotMatch(svg,/@keyframes|animation:/)
      continue
    }
    assert.match(svg,/prefers-reduced-motion:no-preference/,file)
    assert.doesNotMatch(svg,/<animate|<script|forwards|backwards|fill="freeze"|animation-iteration-count:/)
    const rules=[...svg.matchAll(/animation:([^;}]+)/g)].map(m=>m[1])
    assert.ok(rules.some(rule=>rule.includes(' 13s ')) || (rules.some(rule=>rule.includes('var(--period)')) && svg.includes('--period:13s;')),file)
    for(const rule of rules)assert.match(rule,/\binfinite\b/,file)
    for(const [,seconds] of svg.matchAll(/(?:--(?:period|speed):|animation:\w+ )([\d.]+)s/g)){
      const beats=cycle/Number(seconds)
      assert.ok(Math.abs(beats-Math.round(beats))<1e-5,file)
    }
    for(const [,name] of svg.matchAll(/--cue:(k\d+) /g)){
      assert.ok(svg.includes('@keyframes '+name+'{'),file)
    }
    for(const [,value] of svg.matchAll(/(-?[\d.]+)%(?=[,{])/g)){
      assert.ok(+value>=0 && +value<=100,file)
    }
  }
})

test('cue staggering stays inside each cycle and resets to its first frame',()=>{
  const loop=timeline()
  const first=loop.illuminate(1)
  assert.equal(loop.illuminate(1),first)
  assert.notEqual(loop.illuminate(3),first)
  assert.match(loop.css(),/0%,7\.6923%,100%\{opacity:0\.65\}/)
  assert.throws(()=>loop.cue([[0,'opacity:1'],[13.1,'opacity:0']]))
  assert.throws(()=>loop.cue([[1,'opacity:1'],[.5,'opacity:0']]))
})
