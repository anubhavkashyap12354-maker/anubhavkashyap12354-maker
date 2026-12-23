import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {summary,towers} from './svg/statistics.mjs'
import {repositories} from './svg/repositories.mjs'
const cache=JSON.parse(await readFile('data/statistics.json','utf8'))
await mkdir('assets/generated',{recursive:true})
for(const small of [false,true]){
  for(const [name,render] of Object.entries({towers,summary,repositories})){
    const svg=render(cache,small)
    if(Buffer.byteLength(svg)>250000)throw Error('SVG size budget exceeded')
    await writeFile('assets/generated/'+name+(small?'-mobile':'')+'.svg',svg)
  }
}
