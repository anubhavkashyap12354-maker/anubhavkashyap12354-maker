import config from '../config/projects.json' with {type:'json'}
import {login} from './github/client.mjs'
import {escape} from './svg/primitives.mjs'
import identity from '../config/profile.json' with {type:'json'}

// Deliberately independent of API inventory, recent activity and rankings.
const approved=[
  ['FileSentinel','FileSentinel','filesentinel'],
  ['employee-management-system','People EMS','people-ems'],
  ['PayPilot','PayPilot','paypilot'],
  ['reservoir-forecasting-backend','Reservoir Forecasting','reservoir']
]
export function directory(rows=config.featured){
  if(!Array.isArray(rows)||rows.length!==approved.length)throw Error('Expected four featured repositories')
  return rows.map((row,i)=>{
    const [repo,name,asset]=approved[i]
    if(row.repo!==repo||row.name!==name||row.asset!==asset||Object.hasOwn(row,'url'))
      throw Error('Unapproved featured project or order')
    return {...row,url:'https://github.com/'+login+'/'+repo}
  })
}

const base='./assets/generated/'
const attr=value=>escape(value).replaceAll('"','&quot;')
function picture(name,alt){
  const still=name==='hero'?`<source media="(prefers-reduced-motion: reduce) and (max-width: 719px)" srcset="${base}hero-static-mobile.svg">
<source media="(prefers-reduced-motion: reduce)" srcset="${base}hero-static.svg">
`:''
  return `<picture>
${still}<source media="(max-width: 719px)" srcset="${base}${name}-mobile.svg">
<img src="${base}${name}.svg" width="100%" alt="${attr(alt)}">
</picture>`
}
export function profile(){
  const rows=directory()
  const cards=rows.map(p=>`<a href="${p.url}"><img width="364" alt="${attr(p.name+' — '+p.description.join(' '))}" src="${base}${p.asset}.svg"></a>`)
  return [
    picture('hero',identity.name+' — '+identity.title+' · '+identity.roles),
    picture('terminal',identity.education+' · '+identity.interests+' · '+identity.focus),
    picture('summary','GitHub intelligence · contribution streaks, followers, original repositories and snapshot date'),
    picture('towers','Public account and activity counts on a shared logarithmic scale'),
    picture('matrix','Daily contributions over 365 dates, Sunday through Saturday, with five intensity levels'),
    `<details><summary>Isometric contribution grid</summary>
${picture('city','Isometric contribution grid · tower height scales with the daily count')}
</details>`,
    picture('arsenal','Technology arsenal · languages, frontend, backend, data, AI and developer tools. Open diamonds indicate supplied-only skills.'),
    '<h2><code>FEATURED_PROJECTS/</code></h2>',
    'The diagrams illustrate system design. Audit events, revenue curves and forecasts are schematic.',
    ...[0,2].map(i=>'<p align="center">\n'+cards.slice(i,i+2).join('\n')+'\n</p>'),
    picture('languages','Language intelligence · share of code bytes across public originals, independent of proficiency'),
    picture('activity','Monthly contributions and recent pushes to the four featured repositories'),
    `<details><summary>Repository activity summary</summary>
${picture('repositories','Language and recent push summary')}
</details>`,
    picture('evolution','Computer Science and Engineering journey from 2025 to expected graduation in 2029'),
    picture('achievements','PayPal AI Hackathon participation, systems, full-stack software, machine learning and ongoing study'),
    '<h2><code>PROFESSIONAL_LINKS/</code></h2>',
    '<p align="center"><a href="https://github.com/'+login+'">@'+login+'</a><br>\n'+
      rows.map((p,i)=>(i===2?'<br>':i?' · ':'')+`<a href="${p.url}">${escape(p.name)}</a>`).join('')+'</p>',
    picture('footer','SYSTEM ONLINE — BUILD. LEARN. ITERATE.')
  ].join('\n\n')+'\n'
}
