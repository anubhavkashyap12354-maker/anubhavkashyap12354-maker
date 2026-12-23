import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const port=Number(process.env.MATRIX_PREVIEW_PORT||4173)
const server=createServer(async(req,res)=>{
  const path=req.url.split('?')[0]
  const home=['/','/preview.html','/statistics.html','/intelligence.html','/profile.html'].includes(path)
  if(!home&&!/^\/assets\/generated\/(filesentinel|people-ems|paypilot|reservoir|(hero(-static)?|terminal|towers|summary|repositories|matrix|languages|activity|city|arsenal|evolution|achievements|footer)(-mobile)?)\.svg$/.test(path)){
    res.writeHead(404).end();return
  }
  try{
    const data=await readFile(path==='/'?'profile.html':path.slice(1))
    res.writeHead(200,{'Content-Type':home?'text/html':'image/svg+xml','Cache-Control':'no-store'}).end(data)
  }catch{res.writeHead(404).end()}
})
server.once('error',err=>{
  if(err.code!=='EADDRINUSE')throw err
  console.error('Port '+port+' is busy. Stop the earlier preview or set MATRIX_PREVIEW_PORT to a free port.')
  process.exitCode=1
})
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port))
