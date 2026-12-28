// Keep the original links and excerpts. Shared subject matter alone is not an event.
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[‐‑‒–—]/g,'-').replace(/\s+/g,' ').trim()
const compact=s=>norm(s).replace(/[^\p{L}\p{N}+#.]/gu,'')
const body=x=>String(x?.summary||x?.excerpt||x?.body||'').replace(/\s+/g,' ').trim()
const datePattern=/(?:(20\d{2})[-/.年])?(\d{1,2})[月](\d{1,2})日?|(?<!\d)(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)/gu
const dates=t=>Array.from(t.matchAll(datePattern),m=>`${m[1]||m[4]||''}-${+(m[2]||m[5])}-${+(m[3]||m[6])}`).sort().join('|')
const numbers=t=>Array.from(t.matchAll(/\d+(?:\.\d+)*(?:[bmk]%?|%)?/g),m=>m[0]).sort().join('|')
const signals=[
 ['withdraw',/撤回|下架|停服|终止|暂停|取消|停售|推迟|延期|延后|暂缓|未发布|未推出|未上线|尚未|辟谣|否认|不再|\b(?:no|not|never|denies|denied|withdraw\w*|cancel\w*|delay\w*|postpone\w*|discontinu\w*|retract\w*|shutdown|shuts? down|pulled|suspend\w*)\b/i],
 ['rumor',/据传|传闻|网传|或将|即将|将于|预告|预计|计划|即日起将|有望|\b(?:rumou?r\w*|reportedly|might|may|will|plans?|upcoming|expected|leak\w*)\b|[?？]/i],
 ['priceDown',/降价|降费|价格下调|下调价格|\bprice (?:cuts?|drop\w*|reduction)\b/i],
 ['priceUp',/涨价|提价|价格上调|上调价格|\bprice (?:hikes?|increase\w*|rise\w*)\b/i],
 ['analysis',/教程|横评|评测|测评|体验|跑分|解读|攻略|漏洞|故障|修复|宕机|对比|\b(?:how to|review\w*|benchmarks?|test\w*|vs|comparison|bug\w*|fix\w*|outage)\b/i],
 ['release',/发布|推出|上线|面世|开源|登场|\b(?:releases?|released|launch(?:es|ed)?|introducing|introduces?|announc(?:ing|es|ed)|now available|unveils?|ships?|shipped)\b/i]
]
const action=t=>signals.find(([,r])=>r.test(t))?.[0]||''
function releaseKey(t){
 if(action(t)!=='release')return ''
 // Only allow a versioned, explicit product identifier with no extra subjects or claims.
 const clean=t.replace(/\b(?:openai|anthropic|google|alibaba|meta|microsoft|officially|official|finally|today|the|is|has|now available|releases?|released|launch(?:es|ed)?|introducing|introduces?|announc(?:ing|es|ed)|unveils?|ships?|shipped|version|model)\b/g,' ')
  .replace(/正式|今日|今天|重磅|宣布|全球|全新|大模型|模型|版本|发布|上线|面世|推出|登场|更新至|开放使用|版/g,' ')
  .replace(/[^a-z0-9.+#\p{Script=Han}]/gu,'').replace(/\.$/,'')
 if(!/^[a-z][a-z+#]{1,35}v?\d+(?:\.\d+)*(?:flash|pro|max|mini|nano|ultra|lite|plus|turbo|coder|preview|beta|rc\d*|alpha|\d+b)?$/.test(clean))return ''
 return clean
}
export function sameEvent(a,b){
 if(!a||!b)return false
 if(a.url&&a.url===b.url)return true
  const x=norm(a.title),y=norm(b.title)
  if(/^v?\d[\d.]*$/.test(x)||/^v?\d[\d.]*$/.test(y))return false
 if(!x||!y||Math.abs(a.published-b.published)>36*3600000)return false
 if(dates(x)!==dates(y)||numbers(x)!==numbers(y)||action(x)!==action(y))return false
 const u=compact(body(a)),v=compact(body(b)),tx=compact(x),ty=compact(y)
 if(tx===ty){
  if(u.length>=18&&u===v&&u!==tx)return true
  if(/^(?:v?\d[\d.]*|(?:daily|weekly|monthly|new|latest|model|product|news|releases?|updates?|roundup|announcement|changelog|whatsnew|patchnotes|releasenotes)+|(?:今日|每日|本周|最新|版本|模型|产品|新闻|更新|发布|日志|汇总|公告|说明|速报|日报|周报|快讯)+)$/.test(tx))return false
  if(!/\d/.test(tx)&&!action(x)&&tx.length<20)return false
  if(tx.length>=12&&action(x)!=='rumor')return true
 }
 const key=releaseKey(x)
 const other=releaseKey(y)
 if(!key||!other)return false
 if(key===other)return true
 // A separate version marker can vary between titles, unlike a product ending in v.
 return (/(?:^|[\s-])v\d/.test(x)&&key.replace(/v(?=\d)/,'')===other)||(/(?:^|[\s-])v\d/.test(y)&&other.replace(/v(?=\d)/,'')===key)
}
const official=['openai.com','anthropic.com','deepmind.google','deepseek.com','github.blog','blog.github.com','blog.google','openrouter.ai','arena.ai','lmarena.ai']
const communities=['x.com','reddit.com','v2ex.com','linux.do','nodeseek.com','discord.com','telegram.org','news.ycombinator.com','stackoverflow.com','github.com','huggingface.co','modelscope.cn','producthunt.com','zhihu.com','juejin.cn','xiaohongshu.com','bilibili.com','weibo.com','douyin.com','tieba.baidu.com','douban.com','smzdm.com','coolapk.com','nga.cn','miyoushe.com','hoyolab.com','youtube.com','xiaoheihe.cn']
const aliases={'t.me':'telegram.org','lmarena.ai':'arena.ai','blog.google':'deepmind.google','github.blog':'github.com','blog.github.com':'github.com','youtu.be':'youtube.com','twitter.com':'x.com','redd.it':'reddit.com','b23.tv':'bilibili.com'}
const known=[...new Set([...Object.keys(aliases),...official,...communities,'arxiv.org','sspai.com','artificialanalysis.ai'])]
export function evidence(item){
 const {siteId,name,url,title,published}=item
 let host=''
 try{host=new URL(url).hostname.toLowerCase().replace(/^www\./,'')}catch{}
 const domain=known.find(d=>host===d||host.endsWith('.'+d))||host
 const platform=aliases[domain]||domain
 const role=official.includes(domain)?'官方':platform==='arxiv.org'?'论文':communities.includes(platform)?'社区':platform==='sspai.com'?'媒体':platform==='artificialanalysis.ai'?'测评':'其他'
 return {siteId,name,url,title,excerpt:body(item).slice(0,180),published,platform,role}
}
export function compareSources(sources=[]){
 const rows=sources.map(s=>s.platform?s:evidence(s)),platforms=new Set(rows.map(s=>s.platform).filter(Boolean))
 const first=rows.some(s=>s.role==='官方'||s.role==='论文')
 const excerpts=rows.map(s=>compact(s.excerpt).slice(0,75)).filter(s=>s.length>=18)
 const repeated=excerpts.length!==new Set(excerpts).size||new Set(rows.map(s=>s.url)).size<rows.length
 const facts=rows.map(s=>norm(s.title)+' '+norm(s.excerpt))
 const has=key=>facts.some(t=>signals.find(([k])=>k===key)[1].test(t))
 const conflict=has('priceUp')&&has('priceDown')||has('release')&&has('withdraw')||new Set(rows.map(s=>dates(norm(s.title))).filter(Boolean)).size>1
 return [`${platforms.size} 个平台`,first?'含官方或论文原文':'未确认一手材料',repeated?'疑似转载或重复，请勿重复计证':'',conflict?'表述可能冲突，待核实':platforms.size>1?'同一事件的多方材料，独立性待核实':'仅单平台材料'].filter(Boolean).join(' · ')
}
