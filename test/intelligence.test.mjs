import test from 'node:test'
import assert from 'node:assert/strict'
import {period,summarize} from '../src/data/contributions.mjs'
import {calendar,shares,months,level} from '../src/data/intelligence.mjs'
import {matrix,city} from '../src/svg/matrix.mjs'
import {languages,activity} from '../src/svg/insights.mjs'
function fixture(end,counts={}){
  const range=period(new Date(end))
  const days=Array.from({length:365},(_,i)=>{
    const date=new Date(Date.parse(range.from)+i*86400000).toISOString().slice(0,10)
    return {date,contributionCount:counts[date]??0}
  })
  return summarize(days,range)
}
test('aligns all weekdays, month labels and partial weeks across year boundaries',()=>{
  for(let i=1;i<=31;i++){
    const c=calendar(fixture('2026-12-'+String(i).padStart(2,'0')))
    assert.equal(c.weeks,53)
    assert.equal(new Set(c.cells.map(a=>a.week*7+a.row)).size,365)
    for(const a of c.cells)assert.equal(a.row,new Date(a.date).getUTCDay())
    for(const small of [false,true]){
      const svg=matrix({cal:c},small)
      for(const month of months)assert.ok(svg.includes('>'+month+'</text>'))
      assert.equal(svg.match(/<title>20/g).length,365)
    }
  }
})
test('leap-day streak, peak ties, exact monthly totals and intensity boundaries',()=>{
  const s=fixture('2024-03-02',{'2024-02-28':1,'2024-02-29':7,'2024-03-01':7})
  const c=calendar(s)
  assert.equal(c.current,3)
  assert.equal(c.longest,3)
  assert.deepEqual(c.monthly.slice(-2),[['2024-02',8],['2024-03',7]])
  assert.equal(c.peaks[0].row,4)
  assert.equal(c.peaks.length,2)
  assert.equal(c.active,3)
  assert.deepEqual([0,1,2,3,4,6,7,99].map(level),[0,1,2,2,3,3,4,4])
  assert.equal(city({cal:c}).match(/class="rise"/g).length,3)
  assert.throws(()=>calendar({...s,total:99}))
})
test('language percentages use all bytes and safely render sub-percent shares',()=>{
  const rows=shares({languages:[{name:'A',bytes:99999},{name:'B',bytes:1}],totalBytes:100000})
  assert.equal(rows.reduce((n,r)=>n+r.ratio,0),1)
  assert.equal(rows[1].label,'<0.01%')
  assert.equal(shares({totalBytes:4,languages:[{name:'X',bytes:1},{name:'Y',bytes:3}]})[0].label,'25.00%')
  assert.throws(()=>shares({languages:[],totalBytes:5}))
})
test('distinguishes missing data from zero activity and empty byte inventory',()=>{
  const cal=calendar(fixture('2024-01-01'))
  assert.equal(cal.peaks.length,0)
  assert.equal(cal.longest,0)
  const account={totalBytes:0,languages:[],recent:[]}
  const v={account,cal,languages:shares(account)}
  assert.deepEqual(v.languages,[])
  assert.doesNotMatch(city(v),/class="rise"/)
  assert.match(matrix({}),/unavailable/)
  for(const render of [matrix,city,languages,activity]){
    for(const small of [true,false])assert.doesNotMatch(render(v,small),/NaN|undefined|Infinity/)
  }
})
