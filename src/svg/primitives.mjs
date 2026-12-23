import t from '../../config/theme.json' with {type:'json'}
export {t}
export const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export const text = (x,y,size,value,color=t.text,attrs='') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${attrs}>${escape(value)}</text>`
export const line = (x,y,length,color=t.border) =>
  `<path d="M${x} ${y}h${length}" stroke="${color}"/>`
export function svg(w,h,title,desc,body,css=''){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title desc">
<title id="title">${escape(title)}</title><desc id="desc">${escape(desc)}</desc>
${css ? '<style>'+css+'</style>' : ''}
<rect width="100%" height="100%" fill="${t.bg}"/>
<g font-family="${t.font}">${body}</g>
<rect x=".5" y=".5" width="${w-1}" height="${h-1}" fill="none" stroke="${t.border}"/>
</svg>\n`
}
export function seeded(seed){
  return () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296)
}
