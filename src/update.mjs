import {mkdtemp,readFile,writeFile,rename,rm,mkdir,cp} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {changed} from './data/snapshot.mjs'

export const cacheFile='data/statistics.json'
export const generated=['summary','towers','repositories','matrix','languages','activity','city']
  .flatMap(name=>[name,name+'-mobile'])
  .map(name=>'assets/generated/'+name+'.svg')
export const outputs=[...generated,cacheFile]

export async function install(previous,next,{dry=false}={}){
  if(!changed(previous,next))return false
  // Only the statistics renderers operate in the scratch tree. Validate the
  // entire asset set there before touching any existing data or graphics.
  const scratch=await mkdtemp(join(tmpdir(),'matrix-refresh-'))
  try{
    for(const dir of ['src','config','assets','test'])await cp(dir,join(scratch,dir),{recursive:true})
    await mkdir(join(scratch,'data'))
    await writeFile(join(scratch,cacheFile),JSON.stringify(next,null,2)+'\n')
    const env={...process.env}
    for(const k of ['GITHUB_TOKEN','GH_TOKEN','MATRIX_SNAPSHOT','GITHUB_OUTPUT'])delete env[k]
    const options={cwd:scratch,env,stdio:'pipe'}
    for(const script of ['src/render-stats.mjs','src/render-intelligence.mjs'])
      execFileSync(process.execPath,[script],options)
    execFileSync(process.platform==='win32'?'python':'python3',['test/validate.py'],options)
    if(!dry){
      const files=await Promise.all(outputs.map(async name=>[name,await readFile(join(scratch,name))]))
      for(const [name,data] of files){
        const temp=name+'.'+process.pid+'.tmp'
        await writeFile(temp,data)
        await rename(temp,name)
      }
    }
    return true
  }finally{
    await rm(scratch,{recursive:true,force:true})
  }
}
