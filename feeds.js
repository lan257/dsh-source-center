// Public sources only. No query text, account data, arbitrary hosts or user-selected URLs leave this module.
const sources = new Map([
  ['github.com',['https://blog.github.com/feed/',/^https:\/\/(blog\.github\.com|github\.blog)\/[\w/-]+\//,'full']],
  ['openai.com',['https://openai.com/news/rss.xml',/^https:\/\/openai\.com\/index\/[\w-]+\/?$/]],
  ['deepmind.google',['https://blog.google/innovation-and-ai/models-and-research/google-deepmind/rss/',/^https:\/\/blog\.google\/innovation-and-ai\/models-and-research\/google-deepmind\/[\w-]+\/?$/]],
  ['huggingface.co',['https://huggingface.co/blog/feed.xml',/^https:\/\/huggingface\.co\/blog\/[\w./-]+$/]],
  ['sspai.com',['https://sspai.com/feed',/^https:\/\/sspai\.com\/post\/\d+$/]],
  ['anthropic.com',['https://www.anthropic.com/news',/^https:\/\/www\.anthropic\.com\/[\w/-]+$/,'anthropic']],
  ['deepseek.com',['https://api-docs.deepseek.com/updates/',/^https:\/\/api-docs\.deepseek\.com\/updates\/#date-\d{4}-\d{2}-\d{2}$/,'changes']],
  ['arxiv.org',['https://rss.arxiv.org/rss/cs.AI',/^https:\/\/arxiv\.org\/abs\/\d{4}\.\d{4,5}(v\d+)?$/,'paper']],
  ['news.ycombinator.com',['https://hn.algolia.com/api/v1/search_by_date?tags=ask_hn&hitsPerPage=25',/^https:\/\/news\.ycombinator\.com\/item\?id=\d+$/,'ask']],
  ['linux.do',['https://linux.do/latest.rss',/^https:\/\/linux\.do\/t\//,'forum']],
  ['stackoverflow.com',['https://stackoverflow.com/feeds',/^https:\/\/stackoverflow\.com\/questions\/\d+\//,'question']],
  ['v2ex.com',['https://www.v2ex.com/index.xml',/^https:\/\/(www\.)?v2ex\.com\/t\/\d+/,'forum']]
])
function source(site){
  const domain=site?.domain, scope=site?.community||''
  if(!scope)return sources.get(domain)
  if(typeof scope!=='string')return
  if(domain==='reddit.com'&&/^r\/[a-z0-9_]{2,32}$/i.test(scope))return [`https://www.reddit.com/${scope}/new/.rss`,new RegExp(`^https://(www\\.)?reddit\\.com/${scope}/comments/[a-z0-9]+/`,'i'),'reddit']
  if(domain==='v2ex.com'&&/^go\/[a-z0-9_]{1,32}$/i.test(scope))return [`https://www.v2ex.com/feed/${scope.slice(3)}.xml`,sources.get(domain)[1],'forum']
  if(domain==='github.com'&&/^[\w-]{1,39}\/[\w-][\w.-]{0,99}$/.test(scope))return [`https://api.github.com/repos/${scope}/releases?per_page=20`,new RegExp(`^https://github\\.com/${scope.replaceAll('.','\\.')}/releases/tag/`,'i'),'releases']
}
// Restrict automatic polling to sources with functioning public endpoints in this environment.
// User-selected communities may still be attempted, then delegated to ego by the caller.
const explicitOnly=new Set(['v2ex.com','reddit.com','linux.do','huggingface.co','stackoverflow.com'])
export function hasFeedAdapter(site){return !!source(site)}
export function supportsFeed(site){return hasFeedAdapter(site)&&!explicitOnly.has(site.domain)}
const fail=code=>{throw Object.assign(new Error(code),{feedError:code})}
async function get(url,signal){
  const stop=AbortSignal.any([signal,AbortSignal.timeout(8500)])
  for(let i=0;i<3;i++){
    const r=await fetch(url,{signal:stop,redirect:'manual',credentials:'omit',referrerPolicy:'no-referrer',headers:{accept:'application/rss+xml, application/atom+xml, application/json, text/html, application/xml, */*'}})
    if(!r.ok){
      await r.body?.cancel()
      if([301,302,307,308].includes(r.status)&&r.headers.get('location')){
        const next=new URL(r.headers.get('location'),url)
        if(next.origin!==new URL(url).origin||next.username||next.password||next.pathname.replace(/\/$/,'')!==new URL(url).pathname.replace(/\/$/,'')||next.search!==new URL(url).search)fail('redirect')
        url=next.href;continue
      }
      fail([401,403,429].includes(r.status)?'blocked':'http-'+r.status)
    }
    let size=0;const chunks=[]
    for await(const chunk of r.body){size+=chunk.length;if(size>4*1024*1024)fail('too-large');chunks.push(chunk)}
    return Buffer.concat(chunks).toString('utf8')
  }
  fail('redirect')
}
const entities={quot:'"',amp:'&',apos:"'",lt:'<',gt:'>',nbsp:' ',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“',ndash:'–',mdash:'—'}
const decode=s=>s.replace(/&(#x[\da-f]{1,6}|#\d{1,7}|\w{2,8});/gi,(all,key)=>{
  if(!key.startsWith('#'))return Object.hasOwn(entities,key)?entities[key]:all
  const n=Number.parseInt(key.slice(key[1].toLowerCase()==='x'?2:1),key[1].toLowerCase()==='x'?16:10)
  return n>0&&n<=0x10ffff?String.fromCodePoint(n):''
})
const unwrap=s=>s.trim().replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/,'$1')
const strip=s=>s.replace(/<(script|style|noscript|svg|nav|aside|footer|form)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ')
const clean=s=>decode(strip(s).replace(/<[^>]{1,4096}>/g,' ')).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,' ').replace(/\s+/g,' ').trim()
const tag=(s,t)=>unwrap(s.match(new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`,'i'))?.[1]||'')
function entries(xml,kind){
  if(kind==='releases')return JSON.parse(xml).filter(x=>!x.draft).map(x=>({title:x.name||x.tag_name,url:x.html_url,published:Date.parse(x.published_at),body:clean(x.body||'')}))
  if(kind==='ask')return JSON.parse(xml).hits.map(x=>({title:x.title,url:`https://news.ycombinator.com/item?id=${x.objectID}`,published:x.created_at_i*1000,body:clean(x.story_text||''),discussion:{
    author:typeof x.author==='string'&&/^[\w-]{1,32}$/.test(x.author)?x.author:null,
    points:Number.isSafeInteger(x.points)?x.points:null,
    comments:Number.isSafeInteger(x.num_comments)&&x.num_comments>=0?x.num_comments:null,commentsSource:'search',at:Date.now()
  }}))
  if(kind==='changes')return [...tag(xml,'article').matchAll(/<h2\b[^>]*id="date-(\d{4}-\d{2}-\d{2})"[^>]*>.*?<\/h2>([\s\S]*?)(?=<h2\b|$)/gi)].map(([,date,s])=>({title:'DeepSeek · '+clean(tag(s,'h3')),url:`https://api-docs.deepseek.com/updates/#date-${date}`,published:Date.parse(date+'T00:00:00+08:00'),body:clean(s)}))
  if(kind==='anthropic')return [...strip(xml).matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/gi)].map(([,s])=>({title:clean(tag(s,'h2')||tag(s,'h3')),url:new URL([...s.matchAll(/<a\b[^>]*href="(\/[\w/-]+)"/g)].at(-1)?.[1]||'/','https://www.anthropic.com').href,published:Date.parse(clean(tag(s,'time'))+' UTC')}))
  if(!/<(?:feed|rss)\b/i.test(xml))fail('invalid-feed')
  const items=[]
  for(const [,type,s] of xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)){
    const title=clean(tag(s,'title'))
    const raw=type==='entry'?[...s.matchAll(/<link\b[^>]*>/gi)].find(m=>!m[0].includes('rel=')||/rel=["']alternate/i.test(m[0]))?.[0]?.match(/href=["']([^"']+)/i)?.[1]:tag(s,'link')
    const url=decode(raw||'').replace(/^http:\/\//,'https://')
    const published=Date.parse(tag(s,'pubDate')||tag(s,'published')||tag(s,'dc:date'))
    let body=tag(s,'content:encoded')||tag(s,'content')
    if(kind==='question')body=tag(s,'summary')
    if(kind==='reddit')body=decode(body).match(/<div class="md">([\s\S]+?)<\/div>/i)?.[1]||''
    items.push({title,url,published,body:clean(decode(body))})
  }
  return items
}
function excerpt(page,kind){
  const raw=strip(page)
  const article=tag(raw,'article')||tag(raw,'main')
  if(kind==='forum'&&raw.includes('class="topic_content"'))return clean(raw.split('class="topic_content"')[1].split('</div>')[0].replace(/^[^>]*>/,''))
  return [...article.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>clean(m[1])).filter(t=>t.length>=28&&!/^(Matrix 是少数派|Get the latest|Sign up|Subscribe|Cookie|Privacy policy)/i.test(t)).join(' ')
}
const usable=s=>s?.length>=60&&!/\[removed\]|\[deleted\]|(?:view full post|read more|查看全文|阅读全文|\.{3}|…)\s*$/i.test(s)
function validUrl(url,allowed){
  try{const u=new URL(url);return !u.username&&!u.password&&!u.port&&allowed.test(u.href)&&!/%2f|%5c/i.test(u.pathname)}catch{return false}
}
export async function readHNStory(id,signal){
  if(!/^[1-9]\d{0,14}$/.test(id))fail('invalid-id')
  const data=JSON.parse(await get('https://hn.algolia.com/api/v1/items/'+id,signal))
  if(data.type!=='story'||String(data.id)!==id||!Array.isArray(data.children))fail('invalid-story')
  return data
}
export const hnText=s=>typeof s==='string'?clean(s):''
async function askWindow(recent,signal){
  const now=Date.now(),start=now-48*3600000
  const hot='https://hn.algolia.com/api/v1/search?tags=ask_hn&numericFilters=created_at_i%3E'+Math.floor(start/1000)+'&hitsPerPage=25'
  const responses=await Promise.allSettled([recent,hot].map(async u=>entries(await get(u,signal),'ask')))
  signal.throwIfAborted()
  if(responses.every(r=>r.status==='rejected'))throw responses[0].reason
  const items=new Map()
  for(const row of responses.flatMap(r=>r.value||[])){
    if(!/^https:\/\/news\.ycombinator\.com\/item\?id=[1-9]\d{0,14}$/.test(row.url)||!(row.published>=start&&row.published<=Date.now()))continue
    if(typeof row.title!=='string'||!row.title.trim()||!usable(row.body)||row.title.trim()===row.body)continue
    items.set(row.url,{...row,title:row.title.trim().slice(0,240),body:row.body.slice(0,2000)})
  }
  const heat=x=>(x.discussion.points??0)+(x.discussion.comments??0)
  const error=responses[0].status==='rejected'?'最新提问未取到':responses[1].status==='rejected'?'热门提问未取到':''
  return {items:[...items.values()].sort((a,b)=>heat(b)-heat(a)||b.published-a.published),...(error?{error}:{})}
}
// Return an unfiltered recent window; the news layer owns subscription matching and deduplication.
export async function fetchItems(site,query='',signal){
  const config=source(site)
  if(!config)return {items:[],error:'unsupported'}
  const [url,allowed,kind]=config,timeout=AbortSignal.timeout(22000)
  const stop=signal?AbortSignal.any([signal,timeout]):timeout
  const error=e=>signal?.aborted?'aborted':timeout.aborted||e.name==='TimeoutError'?'timeout':e.feedError|| (e instanceof SyntaxError?'invalid-feed':'network')
  try{
    stop.throwIfAborted()
    if(kind==='ask')return await askWindow(url,stop)
    const raw=await get(url,stop),list=entries(raw,kind),seen=new Set()
    if(!list.length&&((kind==='paper'&&/<channel>/.test(raw)&&/<\/rss>/.test(raw))||(kind==='releases'&&raw.trim()==='[]')))return {items:[]}
    const current=Date.now()
    const candidates=list.filter(x=>{
      if(!x.title?.trim()||!validUrl(x.url,allowed)||!(x.published>0&&x.published<=current)||seen.has(x.url))return false
      seen.add(x.url);return true
    }).sort((a,b)=>b.published-a.published).slice(0,20)
    const items=[],pending=[]
    function add(x){items.push({...x,title:x.title.trim().slice(0,240),body:x.body.slice(0,2000)})}
    for(const x of candidates){
      if(usable(x.body)&&x.body!==x.title)add(x)
      else if(!['releases','changes','ask','question','reddit','full'].includes(kind)&&pending.length<6)pending.push(x)
    }
    let issue,missing=0
    async function worker(){
      while(pending.length&&!stop.aborted){
        const x=pending.shift()
        try{
          const link=kind==='paper'?x.url.replace('/abs/','/html/'):x.url
          x.body=excerpt(await get(link,stop),kind)
          if(usable(x.body)&&x.body!==x.title)add(x)
          else missing++
        }catch(e){issue=error(e);missing++}
      }
    }
    await Promise.all([worker(),worker(),worker()])
    if(signal?.aborted)return {items:[],error:'aborted'}
    if(!items.length)return {items:[],error:issue||'unreadable'}
    const skipped=missing+pending.length
    return {items:items.sort((a,b)=>b.published-a.published),...(skipped?{error:`有 ${skipped} 篇详情未能取得正文`}:{})}
  }catch(e){return {items:[],error:error(e)}}
}
