import {directory} from './directory.mjs'
import {login} from './github/client.mjs'
for(const url of ['https://github.com/'+login,...directory().map(p=>p.url)]){
  try{
    const response=await fetch(url,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(15000)})
    console.log(response.status,url)
    if(response.status!==200)process.exitCode=1
  }catch{
    console.error('Could not verify',url)
    process.exitCode=1
  }
}
