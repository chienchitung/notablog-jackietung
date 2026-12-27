// Run after Notablog generates the flat CMS export. The slug in the portfolio
// table links a card to its detail page; no second list of summaries to edit.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const root = resolve('notablog-starter/public')
const read = file => readFileSync(resolve(root, file), 'utf8')
const save = (file, body) => writeFileSync(resolve(root, file), body)
const site = 'https://www.chienchitung.com'
const folder = 'side-project'
const html = new Map(readdirSync(root).filter(f => f.endsWith('.html')).map(f => [f, read(f)]))
// Refresh cached consent code only when its contents change.
const consentVersion = createHash('sha256').update(read('js/jt-consent.js')).digest('hex').slice(0,16)
const slugs = new Set()
const index = folder + '.html'
const content = markup => markup.replace(/<[^>]+>/g, '').trim()
const listing = html.get(index)
const columns = Array.from(listing.matchAll(/<th\b[^>]*>(.*?)<\/th>/gs), m => content(m[1]).toLowerCase())
for (const k of ['name','url','description','publish']) assert(columns.includes(k), 'Missing portfolio column: '+k)
const summary = '從顧客分析、企業流程自動化到 AI 教學與居家規劃，看看董建祺（Jackie Tung）如何把工作與生活中的問題做成實際可用的工具。'
const cards = listing.replace(/<tr\b[^>]*>.*?<\/tr>/gs, row => {
  if (!row.includes('Table__CellCheckbox--Yes')) return row
  const cells = Array.from(row.matchAll(/<td\b[^>]*>.*?<\/td>/gs), m => m[0])
  const cell = name => cells[columns.indexOf(name)]
  const url = content(cell('url'))
  if (!url || /^https?:\/\//.test(url)) return row
  const slug = url.match(/^\/?(?:side-project\/)?([a-z0-9-]+)(?:\.html)?\/?$/i)?.[1]
  assert(slug && !slugs.has(slug), 'Invalid or duplicate portfolio URL: '+url)
  const detail = html.get(slug+'.html')
  assert(detail?.includes('class="Post__Title"'), 'Expected published detail: '+url)
  slugs.add(slug)
  const description = detail.match(/<meta name="description" content="([^"]+)"/)?.[1]
  const path = '/'+folder+'/'+slug
  const fill = (td, value) => td.replace(/(<td\b[^>]*>).*?(<\/td>)/s, (_,open,end) => open+value+end)
  return row.replace(cell('name'), () => cell('name').replace(/href="[^"]*"/,'href="'+path+'"'))
    .replace(cell('url'), () => fill(cell('url'), '<a href="'+path+'">'+path+'</a>'))
    .replace(cell('description'), () => description ? fill(cell('description'),description) : cell('description'))
}).replace(/(<meta (?:name|property)="(?:og:|twitter:)?description" content=")name description [^"]*"/g, (_,prefix)=>prefix+summary+'"')
  .replace('</head>', listing.includes('id="case-links"') ? '</head>' : '<style id="case-links">.Works__Content tr .Works__TitleCell a[href^="/side-project/"]{pointer-events:auto;cursor:pointer}.Works__Content tr .Works__TitleCell a:hover{text-decoration:underline}</style></head>')
assert(slugs.size, 'No published portfolio pages')
html.set(index,cards)
mkdirSync(resolve(root,folder), {recursive:true})
function link(path) {
  return path.replace(/^(https:\/\/(?:www\.)?chienchitung\.com)?\/?([a-z0-9-]+)(?:\.html)?([?#].*)?$/i,
    (all,origin,slug,suffix) => slugs.has(slug) ? (origin||'')+'/'+folder+'/'+slug+(suffix||'') : all)
}
for (const [file, original] of html) {
  const slug = file.slice(0,-5)
  const nested = slugs.has(slug)
  let page = original.replace(/\b(href|src|content)="([^"]+)"/g,(all,key,value)=>{
    if (key === 'content' && !value.startsWith(site+'/')) return all
    if (key === 'src' && value.split('?')[0] === '/js/jt-consent.js') {
      return 'src="/js/jt-consent.js?v=' + consentVersion + '"'
    }
    let dest = link(value)
    if(nested && key !== 'content' && !/^(?:[a-z]+:|\/|#|\?)/i.test(dest)) dest='/'+dest.replace(/^\.\//,'')
    return key+'="'+dest+'"'
  })
  if (nested) {
    const title = content(page.match(/<h1 class="Post__Title">(.+?)<\/h1>/s)[1]).split('｜')[0]
    const crumb = '<nav aria-label="頁面路徑" style="font-size:14px;line-height:1.6;margin:0 0 20px;text-align:left;color:#526175"><a href="/">首頁</a> / <a href="/side-project">作品案例</a> / <span aria-current="page">'+title+'</span></nav>'
    page = page.replace('<header class="Post__Header">', m=>m+crumb)
    assert(page.includes('rel="canonical" href="'+site+'/side-project/'+slug+'"'),slug)
    save(folder+'/'+file,page)
  } else if (file === index || page !== original) save(file,page)
}
save('sitemap.xml',read('sitemap.xml').replace(/<loc>([^<]+)<\/loc>/g,(_,url)=>'<loc>'+link(url)+'</loc>'))
console.log('Published portfolio pages:',slugs.size)
