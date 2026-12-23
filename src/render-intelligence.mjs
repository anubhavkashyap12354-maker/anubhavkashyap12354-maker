import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {intelligence} from './data/intelligence.mjs'
import {matrix,city} from './svg/matrix.mjs'
import {languages,activity} from './svg/insights.mjs'
const v=intelligence(JSON.parse(await readFile('data/statistics.json','utf8')))
await mkdir('assets/generated',{recursive:true})
for(const [name,render] of Object.entries({matrix,city,languages,activity})){
  for(const small of [false,true]){
    const output=render(v,small)
    if(Buffer.byteLength(output)>250000)throw Error('Exceeded size budget for '+name)
    await writeFile('assets/generated/'+name+(small?'-mobile':'')+'.svg',output)
  }
}
console.log(v.cal?.monthly,v.cal?.peaks)
