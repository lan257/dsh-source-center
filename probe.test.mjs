import test from 'node:test'
import assert from 'node:assert/strict'
import {queryPage,planFor} from './probe.js'
import {executeProbe,classifyQuery,newsPlan,supportsTargeted,targetedVisit} from './ego.js'
const sites='x.com reddit.com huggingface.co arxiv.org openrouter.ai artificialanalysis.ai lmarena.ai openai.com anthropic.com deepmind.google deepseek.com modelscope.cn linux.do github.com v2ex.com discord.com web.telegram.org news.ycombinator.com juejin.cn nodeseek.com stackoverflow.com producthunt.com sspai.com zhihu.com xiaohongshu.com bilibili.com weibo.com douyin.com tieba.baidu.com douban.com smzdm.com coolapk.com bbs.nga.cn miyoushe.com hoyolab.com youtube.com'.split(' ')
test('all 36 site rules have a specific route and body target',()=>{
 assert.equal(sites.length,36)
 for(const domain of sites){const plan=planFor({domain});assert(!plan.custom,domain);assert(plan.body&&plan.links&&new RegExp(plan.pattern));assert(plan.url.startsWith('https://'))}
})
const site={domain:'reddit.com',community:'r/LocalLLaMA'},plan=planFor(site)
test('isolate communities, disallow unknown scope',()=>{
 assert.equal(plan.url,'https://www.reddit.com/r/LocalLLaMA/new/')
 assert(!new RegExp(plan.pattern,'i').test('/r/stablediffusion/comments/article'))
 assert(planFor({...site,community:'r/../../admin'}).unsupported)
 assert.equal(planFor({domain:'v2ex.com',community:'go/python'}).url,'https://www.v2ex.com/go/python')
})
test('body required and auth independent',()=>{
 for(const [code,status] of Object.entries({ok:'仅列表可读',feed:'仅列表可读',article:'可查询',verify:'待验证',empty:'无匹配',denied:'权限不足',network:'检测失败',scope:'待确认',login:'需登录',unknown:'待确认'})){
  const r=classifyQuery({code,auth:'已登录'},site);assert.equal(r.status,status);assert.equal(r.capabilities.body==='通过',code==='article')
 }
  const first=classifyQuery({code:'login',listed:true},{domain:'github.com',lastAuth:true});assert.equal(first.auth,'未确认');assert.deepEqual(first.capabilities,{search:'通过',list:'通过',body:'受限'})
  assert.equal(classifyQuery({code:'login',auth:'已登录',listed:true},site).auth,'已登录')
  assert.equal(classifyQuery({code:'description',listed:true},{domain:'youtube.com'}).capabilities.body,'失败')
})
test('only follow allowed result links and preserve list evidence after network failure',async()=>{
 for(const url of ['http://www.reddit.com/r/LocalLLaMA/comments/abc','https://www.reddit.com/r/other/comments/abc','https://reddit.com.example.org/r/LocalLLaMA/comments/abc']){
  const nav=[];const p={goto:async u=>nav.push(u),evaluate:async()=>({code:'list',url})};assert.equal((await executeProbe(p,plan,queryPage)).code,'scope');assert.deepEqual(nav,[plan.url])
 }
 const url='https://www.reddit.com/r/LocalLLaMA/comments/abc';const p={goto:async u=>{if(u===url)throw Error('blocked')},evaluate:async()=>({code:'list',url})}
 const r=await executeProbe(p,plan,queryPage);assert.equal(r.code,'network');assert(r.listed)
})
test('try a second relevant detail after a short result',async()=>{
 const url=plan.url.replace('/new/','/comments/first'),next=url.replace('first','second')
 const replies=[{code:'list',url,alternatives:[{url:next}]},{code:'short'},{code:'article'}]
 const result=await executeProbe({goto:async()=>{},evaluate:async()=>replies.shift()},plan,queryPage)
 assert.equal(result.code,'article');assert.equal(result.url,next)
})
function page(href,content){
 const link={href:'https://www.reddit.com/r/LocalLLaMA/comments/abc?tracking=example',innerText:'Test post',closest:()=>null,getClientRects:()=>[{}]}
 const article={...link,innerText:content}
 globalThis.location=new URL(href);globalThis.getComputedStyle=()=>({visibility:'visible'})
 globalThis.document={title:'Local models',body:article,querySelector:()=>null,querySelectorAll:s=>s===plan.links?[link]:s===plan.body?[article]:[]}
}
test('新闻搜索替换测试词，中文和特殊字符不能增加搜索参数或改变社区范围',async()=>{
 const q='星穹铁道 & 硬件/游戏#1'
 const search=sites.filter(domain=>supportsTargeted({domain}))
 assert.equal(search.length,15)
 for(const domain of search){
  assert.doesNotMatch(newsPlan({domain}).url,/Python/)
  const p=newsPlan({domain},q),u=new URL(p.url)
  assert.equal(p.term,q);assert(p.news)
  assert(domain==='douyin.com'?decodeURIComponent(u.pathname)==='/search/'+q:[...u.searchParams.values()].includes(q));assert.equal(u.hash,'')
 }
 assert.equal(newsPlan(site,q).url,plan.url);assert.equal(newsPlan(site,q).filter,q)
 assert((await targetedVisit(site,q)).error);assert((await targetedVisit({domain:'x.com'},' ')).error)
 assert.equal(new URL(newsPlan({domain:'tieba.baidu.com'}).url).searchParams.get('kw'),'科技')
})
test('新闻按顺序跳过无日期、过期及空正文，遇到访问限制立即停止',async()=>{
 const url=plan.url.replace('/new/','/comments/first'),next=url.replace('first','second'),last=url.replace('first','third')
 const article={code:'article',item:{title:'topic',body:'public body',published:Date.now()}}
 async function run(a,b,c=article){
  const replies=[{code:'list',url,alternatives:[{url:next},{url:last}]},a,b,c]
  return executeProbe({goto:async()=>{},evaluate:async()=>replies.shift()},{...plan,news:true},queryPage)
 }
 const stale={code:'article',item:{...article.item,published:Date.now()-48*3600000-1}},empty={code:'article',item:{...article.item,body:''}}
 assert.equal((await run(stale,{code:'undated'})).url,last)
 assert.equal((await run(empty,article)).url,next)
 assert.equal((await run(stale,stale,stale)).code,'stale')
 assert.equal((await run(stale,{code:'verify'})).code,'verify')
 assert.equal((await run({code:'denied'},article)).url,url)
})
test('新闻只采信可解析的发布时间，跳过受保护内容',async()=>{
 const old=Date.now;let t=0;Date.now=()=>old()+(t+=20000)
 try{
  const url='https://www.reddit.com/r/LocalLLaMA/comments/abc',p={...plan,phase:'detail',news:true,selected:{url}}
  page(url,'Real body text. '.repeat(20))
  for(const value of ['2026-02-31','12345','3 hours ago']){
   document.querySelector=s=>s.startsWith('meta[property')?{content:value}:null
   assert.equal((await queryPage(p)).code,'undated')
  }
  document.querySelector=s=>s.startsWith('meta[property')?{content:'2025-02-28T05:45:00+08:00'}:null
  assert.equal((await queryPage(p)).item.published,Date.parse('2025-02-28T05:45:00+08:00'))
  document.querySelector=s=>s.includes('icon-lock')?{}:null
  assert.equal((await queryPage(p)).code,'denied')
 }finally{Date.now=old;delete globalThis.document;delete globalThis.location;delete globalThis.getComputedStyle}
})
test('read article, trim tracking, reject missing date for news',async()=>{
 const old=Date.now;let n=0;Date.now=()=>old()+(n+=10000)
 try{
  page(plan.url,'x');const selected=await queryPage({...plan,phase:'list'});assert.equal(selected.code,'list');assert(!selected.url.includes('tracking'))
  const detail={...plan,phase:'detail',selected}
  page(selected.url,'x');assert.equal((await queryPage(detail)).code,'short')
  page(selected.url,'Sorry, this post was removed by moderators.');assert.equal((await queryPage(detail)).code,'short')
  page(selected.url,'Real body text. '.repeat(20));assert.equal((await queryPage(detail)).code,'article');assert.equal((await queryPage({...detail,news:true})).code,'undated')
  document.querySelector=s=>s.startsWith('meta[property')?{content:'2026-01-01T08:00:00Z'}:null
  const result=await queryPage({...detail,news:true});assert.equal(result.item.published,Date.parse('2026-01-01T08:00:00Z'));assert(result.item.body)
 }finally{Date.now=old;delete globalThis.document;delete globalThis.location;delete globalThis.getComputedStyle}
})
