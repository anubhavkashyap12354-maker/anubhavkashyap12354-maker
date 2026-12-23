import {readFile,appendFile} from 'node:fs/promises'
import {client,check} from './github/client.mjs'
import {refresh} from './data/statistics.mjs'
import {cacheFile,install} from './update.mjs'

const mode=process.argv[2]??'--local'
check(['--local','--dry-run','--collect','--apply'].includes(mode))
let previous
try{previous=JSON.parse(await readFile(cacheFile,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
const token=process.env.GITHUB_TOKEN||process.env.GH_TOKEN
if(mode==='--collect')check(token&&process.env.GITHUB_OUTPUT)
const next=mode==='--apply'
  ? JSON.parse(Buffer.from(process.env.MATRIX_SNAPSHOT,'base64').toString('utf8'))
  : await refresh(client(token),previous)
if(Object.values(next).some(section=>section?.stale)){
  console.error('Incomplete refresh. Retaining the previous snapshot and graphics.')
  process.exitCode=1
}else{
  const updated=await install(previous,next,{dry:mode==='--dry-run'})
  console.log(updated?(mode==='--dry-run'?'Validated changes without writing.':'Validated snapshot installed.'):'No material changes.')
  if(mode==='--collect'&&updated){
    const encoded=Buffer.from(JSON.stringify(next)).toString('base64')
    check(encoded.length<100000)
    await appendFile(process.env.GITHUB_OUTPUT,'snapshot='+encoded+'\n')
  }
}
