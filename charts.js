// Discovery only. Never use these titles as news bodies or follow links supplied by a feed.
const endpoints={
 'news.ycombinator.com':['HN 首页候选按得分','https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=30',hn],
 'bilibili.com':['B 站综合热门列表','https://api.bilibili.com/x/web-interface/popular?ps=30&pn=1',bili],
 'github.com':['GitHub Trending 今日','https://github.com/trending',github],
 'stackoverflow.com':['Stack Overflow Hot','https://api.stackexchange.com/2.3/questions?order=desc&sort=hot&site=stackoverflow&pagesize=25',stack],
 'juejin.cn':['掘金文章热榜','https://api.juejin.cn/content_api/v1/content/article_rank?category_id=1&type=hot&cursor=0&limit=25',juejin],
 'openrouter.ai':['OpenRouter 周 Token 用量榜','https://openrouter.ai/rankings',router],
 'douban.com':['豆瓣小组讨论精选','https://www.douban.com/group/explore',douban]
}
const clean=v=>typeof v==='string'?v.replace(/<[^>]{1,4096}>/g,' ').replace(/&(?:amp|quot|lt|gt|apos|nbsp|#39|#x27);/gi,k=>({'&amp;':'&','&quot;':'"','&lt;':'<','&gt;':'>','&apos;':"'",'&nbsp;':' '})[k.toLowerCase()]||"'").replace(/[\p{Cc}\p{Cf}\s]+/gu,' ').trim().slice(0,220):''
const count=v=>Number.isSafeInteger(v)&&v>=0?v:'未知'
const id=n=>/^[1-9]\d{0,19}$/.test(String(n))?String(n):null
function hn(raw){
 return JSON.parse(raw).hits.filter(x=>x?._tags?.includes('front_page')&&id(x.objectID)).sort((a,b)=>(b.points??-1)-(a.points??-1)).map(x=>[x.title,`https://news.ycombinator.com/item?id=${x.objectID}`,`${count(x.points)} 分 · ${count(x.num_comments)} 评`])
}
function bili(raw){
 const d=JSON.parse(raw);if(d.code!==0)return []
 return d.data.list.map(x=>[x.title,/^BV[a-z0-9]{10}$/i.test(x.bvid)&&`https://www.bilibili.com/video/${x.bvid}`,`${count(x.stat?.view)} 播放 · ${count(x.stat?.like)} 赞`])
}
function stack(raw){
 return JSON.parse(raw).items.map(x=>[x.title,id(x.question_id)&&`https://stackoverflow.com/questions/${x.question_id}`,`${count(x.view_count)} 浏览 · ${count(x.answer_count)} 回答`])
}
function juejin(raw){
 const d=JSON.parse(raw);if(d.err_no!==0)return []
 return d.data.map(({content:c,content_counter:n})=>[c.title,id(c.content_id)&&`https://juejin.cn/post/${c.content_id}`,`${count(n?.hot_rank)} 热度 · ${count(n?.view)} 阅读`])
}
function github(raw){
 return [...raw.matchAll(/<article\b[^>]*class="Box-row[^"]*"[^>]*>([\s\S]*?)<\/article>/gi)].map(([,card])=>{
  const path=card.match(/<h2\b[^>]*>[\s\S]*?\shref="\/([\w-]{1,39}\/[\w.-]{1,100})"/i)?.[1]
  const desc=clean(card.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1])
  const stars=card.match(/([\d,]+)\s+stars? today/i)?.[1]
  return [[path,desc].filter(Boolean).join(' · '),path&&`https://github.com/${path}`,stars?`今日新增 ${stars} 星`:'今日趋势']
 })
}
function router(raw){
 for(const [,s] of raw.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)){
  let d;try{d=JSON.parse(s)}catch{continue}
  if(d?.['@id']!=='https://openrouter.ai/rankings#leaderboard'||!Array.isArray(d.itemListElement))continue
  return d.itemListElement.map(x=>[x.name,/^https:\/\/openrouter\.ai\/[\w-]+\/[\w.:+-]+$/.test(x.item)&&x.item,'按周 Token 用量',x.position])
 }
 return []
}
function douban(raw){
 return raw.split(/<div class="channel-item">/).slice(1).map(card=>{
  const m=card.match(/<h3>\s*<a href="https:\/\/www\.douban\.com\/group\/topic\/(\d+)\/?(?:\?[^"<>]*)?"[^>]*>([\s\S]*?)<\/a>/i)
  const likes=card.match(/class="likes">(\d+)/)?.[1]
  return [m?.[2],m&&`https://www.douban.com/group/topic/${m[1]}/`,likes?`${likes} 喜欢`:'精选列表']
 })
}
async function get(url,signal){
 const r=await fetch(url,{signal,redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'})
 if(!r.ok){await r.body?.cancel();throw Object.assign(Error(),{status:r.status})}
 const chunks=[];let size=0
 for await(const part of r.body){size+=part.length;if(size>3*1024*1024)throw Error();chunks.push(part)}
 return Buffer.concat(chunks).toString('utf8')
}
export async function charts(sites,signal){
 signal?.throwIfAborted()
 const all=Object.entries(endpoints).flatMap(([platform,recipe])=>{
  const site=sites.find(x=>x.enabled&&!x.community&&x.domain===platform)
  return site?[{platform,site,recipe}]:[]
 })
 const errors=[],rows=[],queue=all.slice()
 async function worker(){
  while(queue.length){
   signal?.throwIfAborted()
   const {platform,site,recipe:[chart,chartUrl,parse]}=queue.shift()
   const timeout=AbortSignal.timeout(9000),stop=signal?AbortSignal.any([signal,timeout]):timeout
   try{
    const raw=await get(chartUrl,stop),at=Date.now(),seen=new Set()
    for(const [i,[text,url,metric,rank=i+1]] of parse(raw).slice(0,30).entries()){
     const title=clean(text)
     if(!url||!title||seen.has(url)||!Number.isSafeInteger(rank)||rank<1||rank>30)continue
     const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password||u.port||!(u.hostname===platform||u.hostname.endsWith('.'+platform))||u.pathname.includes('/../')||u.href!==url)continue
     rows.push({siteId:site.id,platform,name:site.name||platform,title,url,rank,metric:clean(metric).slice(0,80),chart,chartUrl,at});seen.add(url)
    }
    if(!seen.size)errors.push(`${chart} · 未取得有效榜单条目`)
   }catch(e){signal?.throwIfAborted();errors.push(`${chart} · ${timeout.aborted?'超时':e.status?'HTTP '+e.status:'请求或解析失败'}`)}
  }
 }
 await Promise.all(Array.from({length:Math.min(4,queue.length)},worker))
 signal?.throwIfAborted()
 rows.sort((a,b)=>a.rank-b.rank||a.platform.localeCompare(b.platform))
 return {rows,errors}
}
