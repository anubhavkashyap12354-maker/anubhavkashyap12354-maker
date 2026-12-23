import {mkdir,writeFile} from 'node:fs/promises'
import {hero} from './svg/hero.mjs'
import {terminal} from './svg/terminal.mjs'
const dir='assets/generated'
await mkdir(dir,{recursive:true})
for(const small of [false,true]){
  const suffix=small?'-mobile':''
  for(const [name,data] of Object.entries({hero:hero(small,true),'hero-static':hero(small,false),terminal:terminal(small)})){
    await writeFile(`${dir}/${name}${suffix}.svg`,data)
  }
}
