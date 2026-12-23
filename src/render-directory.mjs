import {mkdir,writeFile} from 'node:fs/promises'
import {directory,profile} from './directory.mjs'
import {arsenal} from './svg/arsenal.mjs'
import {project} from './svg/projects.mjs'
import {evolution,achievements,footer} from './svg/journey.mjs'
const rows=directory(),doc=profile()
const folder='assets/generated/'
await mkdir(folder,{recursive:true})
for(const small of [false,true])await writeFile(folder+(small?'arsenal-mobile':'arsenal')+'.svg',arsenal(small))
for(const small of [false,true]){
  for(const [name,render] of Object.entries({evolution,achievements,footer}))
    await writeFile(folder+name+(small?'-mobile':'')+'.svg',render(small))
}
for(const [i,p] of rows.entries())await writeFile(folder+p.asset+'.svg',project(p,i))
await writeFile('README.md',doc)
await writeFile('profile.html',`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Anubhav Kashyap · MATRIX</title>
<style>
body{background:#050805;color:#d4ffe0;font:16px/1.5 monospace;max-width:836px;margin:0 auto;padding:12px}
picture{display:block;margin:16px 0}img{max-width:100%;vertical-align:top}a img{margin-bottom:4px}
h2{font-size:20px;margin:24px 0 12px}p{margin:12px 0}details{padding:8px 0}summary{padding:4px 0}
h2,summary,a{color:#00ff41}summary{cursor:pointer}
</style>
<main>
${doc}
</main></html>`)
