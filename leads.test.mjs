import test from 'node:test'
import assert from 'node:assert/strict'
import {leads,targets,related} from './leads.js'
import {collect,initialNews,newsAction} from './news.js'
const now=Date.now(),n=()=>initialNews(),site=domain=>({id:domain,domain,name:domain,enabled:true}),sites=['openai.com','deepmind.google','x.com','reddit.com','bilibili.com'].map(site)
const row=(platform,title,rank)=>({platform,title,siteId:platform,name:platform,url:'https://'+platform+'/'+rank,rank})
const rows=[row('openrouter.ai','DeepSeek V4.1 Flash 1214',1),row('openrouter.ai','DeepSeek V4.1 Flash 1017',2),row('juejin.cn','DeepSeek-V4.1-Flash-1214，我的测评来了！',11),row('news.ycombinator.com','Optimizing DeepSeek-v4.1-Flash-1214 inference on a single GB10',28)]
const article=(title,id,domain='openai.com')=>({title,url:'https://'+domain+'/'+id,published:now-1000,body:'这是与标题相关的正文材料，长度满足测试要求。'+id})
const options={now,manual:true,charts:async()=>({rows,errors:[]})}
test('模型专题优先查相关技术平台，失败降权，同榜平台不重复追查',()=>{
 const p=leads(rows,[]),all=[...sites,...['huggingface.co','arxiv.org','juejin.cn'].map(site)]
 const run=history=>targets(p,all,()=>true,history).map(t=>t.site.domain)
 assert.deepEqual(run([]).slice(0,2),['huggingface.co','arxiv.org']);assert.equal(run([{id:'huggingface.co',failures:2}])[0],'arxiv.org')
})
test('同版本跨榜优先，保留日期版本及单域去重，查询不携带用户原始兴趣',()=>{
 const p=leads(rows,['私人测试兴趣']);assert.equal(p[0].rows.length,3);assert.match(p[0].query,/1214/);assert(!p[0].rows.some(r=>/1017/.test(r.title)));assert.equal(targets(p,sites,()=>true).length,3)
 assert.equal(related({title:'DeepSeek-V4.1-Flash-1017'},[p[0]]),undefined)
 assert.equal(leads([row('a','DeepSeek-V4.1-Flash-1017',1),row('b','DeepSeek-V4.1-Flash-1214',2)]).length,2)
})
test('试采正文可参加下次日报，重新应用黑名单，不虚增访问次数',async()=>{
 const news=n(),s=sites.slice(2,3);await collect(news,s,async()=>({items:[article('开源项目更新',1,'x.com'),article('排除内容',2,'x.com')]}),{...options,preview:true,full:true})
 newsAction(news,'settings',{blacklist:['排除内容']},s)
 const r=await collect(news,s,async()=>({items:[]}),{...options,now:now+60000});assert.deepEqual(r.delivered.map(x=>x.title),['开源项目更新']);assert.equal(news.lastRun.attempted,0)
})
test('订阅优先于黑名单，热度优先于兴趣，其后探索，关键词黑名单确实过滤',async()=>{
 const news=n();newsAction(news,'settings',{interests:['CUDA'],blacklist:['过滤词']},sites);newsAction(news,'save',{name:'特别订阅',query:'特别订阅',sources:['openai.com']},sites)
 const data=['过滤词特别订阅','过滤词普通帖','DeepSeek V4.1 Flash 1214 体验','CUDA 优化','冷门技术'].map((x,i)=>article(x,i))
 const r=await collect(news,sites.slice(0,1),async()=>({items:data}),options);assert.deepEqual(r.delivered.map(x=>x.layer),['主动订阅','热门话题','兴趣匹配','跨领域探索']);assert.match(news.lastRun.filtered[0],/黑名单/)
})
test('仅有榜单不推送，试采不改变调度，浏览器跳过不计覆盖',async()=>{
 const news=n();const r=await collect(news,sites,async s=>s.domain==='reddit.com'?{items:[],error:'已停止',skipped:true}:{items:[]},{...options,full:true,preview:true,eligible:()=>true});assert(!r.delivered.length);assert.equal(news.lastScan.attempted,4);assert.equal(news.lastScan.candidates,0);assert.equal(news.lastDay,'');assert(!news.history.length);assert(!news.seen.length);assert(news.radar.searches.length)
})
test('跨语言同一发布合并，后续平台仅补证据，测评与发布独立',async()=>{
 const news=n();const get=async s=>({items:[article(s.id==='openai.com'?'Introducing GPT-5.2':'GPT-5.2 正式发布',s.id,s.domain)]});await collect(news,sites.slice(0,1),get,options);const r=await collect(news,sites.slice(1,2),get,options);assert.equal(r.delivered.length,0);assert.equal(news.history[0].sources.length,2);assert.match(news.history[0].comparison,/2 个平台/)
})
