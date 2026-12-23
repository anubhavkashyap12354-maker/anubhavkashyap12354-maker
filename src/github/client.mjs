import {setTimeout as sleep} from 'node:timers/promises'
export const login='anubhavkashyap12354-maker'
export function check(ok){if(!ok) throw Error('invalid response')}
export function count(n){check(Number.isSafeInteger(n)&&n>=0);return n}

export function client(token='',send=fetch,wait=sleep){
  const api='https://api.github.com'
  let blockedUntil=0
  async function request(path,body,html=false){
    const url=new URL(path,html?'https://github.com':api)
    check(url.origin===(html?'https://github.com':api))
    const headers={'User-Agent':'matrix-profile-stats','Accept-Language':'en'}
    if(!html && token) headers.Authorization='Bearer '+token
    if(body)headers['Content-Type']='application/json'
    for(let i=0;i<3;i++){
      if(!html && Date.now()<blockedUntil)throw Error('rate limited')
      let r
      try{
        r=await send(url,{headers,redirect:'error',signal:AbortSignal.timeout(15000),
          method:body?'POST':'GET',body:body && JSON.stringify(body)})
      }catch{
        if(i===2)throw Error('network failure')
        await wait(500*2**i);continue
      }
      if(r.status===429||r.status===403||r.headers.has('retry-after')){
        const retry=r.headers.get('retry-after')
        const reset=r.headers.get('x-ratelimit-remaining')==='0'?Number(r.headers.get('x-ratelimit-reset'))*1000:0
        const until=retry && /^\d+$/.test(retry)?Date.now()+1000*Number(retry):Date.parse(retry)||0
        const delay=Math.max(reset||0,until)-Date.now()
        if(delay>0&&delay<=5000&&i<2){await wait(delay+100);continue}
        if(!html)blockedUntil=Date.now()+Math.max(delay,60000)
        throw Error('rate limited or forbidden')
      }
      if(r.status>=500&&i<2){await wait(500*2**i);continue}
      if(!r.ok)throw Error('HTTP '+r.status)
      if(!html&&r.headers.get('x-ratelimit-remaining')==='0')
        blockedUntil=Number(r.headers.get('x-ratelimit-reset'))*1000||Date.now()+60000
      return {data:html?await r.text():await r.json(),link:r.headers.get('link')||''}
    }
  }
  async function pages(path){
    const seen=new Set(),items=[]
    while(path){
      check(!seen.has(path)&&seen.size<1000)
      seen.add(path)
      const {data,link}=await request(path)
      check(Array.isArray(data))
      items.push(...data)
      path=link.match(/<([^>]+)>;\s*rel="next"/)?.[1]
    }
    return items
  }
  return {pages,get:async path=>(await request(path)).data,
    calendar:async ()=>(await request('/users/'+login+'/contributions',null,true)).data,
    graphql:token?async(query,variables)=>{
      const {data}=await request('/graphql',{query,variables})
      check(!data.errors?.length)
      return data.data.user.contributionsCollection
    }:null}
}
