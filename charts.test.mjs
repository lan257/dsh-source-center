import test from 'node:test'
import assert from 'node:assert/strict'
import {charts} from './charts.js'
const site=domain=>({id:domain,domain,name:domain,enabled:true})
test('热榜只请求启用的已知整站，保留来源范围、排名与安全链接',async t=>{
 const requested=[]
 t.mock.method(globalThis,'fetch',async(url,opts)=>{
  requested.push(url);assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error')
  if(url.includes('algolia'))return Response.json({hits:[{_tags:['front_page'],objectID:'42',points:3,title:'Example',url:'http://other.example'},{_tags:['front_page'],objectID:'43',points:52,title:'Top',num_comments:10},{_tags:['front_page'],objectID:'3?bad',points:32,title:'Fake'}]})
  if(url.includes('bilibili'))return Response.json({code:0,data:{list:[{title:'a',bvid:'BV1qo2LzGE4X',stat:{view:13,like:4}},{title:'b',bvid:'bad'}]}})
  if(url.includes('github'))return new Response('<article class="Box-row"><h2><a href="/user/repo">project</a></h2><p>A &amp; B</p>1,200 stars today</article>')
  throw Error('unexpected')
 })
 const {rows,errors}=await charts([site('news.ycombinator.com'),site('bilibili.com'),site('github.com'),site('invalid.org'),{...site('douban.com'),enabled:false},{...site('openrouter.ai'),community:'x'}])
 assert.deepEqual(errors,[]);assert.equal(requested.length,3);assert.equal(rows.length,4)
 const top=rows.find(x=>x.title==='Top');assert.equal(top.rank,1);assert.equal(top.url,'https://news.ycombinator.com/item?id=43');assert.equal(top.metric,'52 分 · 10 评')
 assert(rows.some(x=>x.title==='user/repo · A & B'&&x.metric==='今日新增 1,200 星'))
})
test('跨域链接、缺失榜单和访问失败分开处理',async t=>{
 t.mock.method(globalThis,'fetch',async url=>{
  if(url.includes('openrouter'))return new Response('<script type="application/ld+json">{"@id":"https://openrouter.ai/rankings#leaderboard","itemListElement":[{"position":1,"item":"https://foreign.com/test","name":"Fake"},{"position":2,"item":"https://openrouter.ai/q/test","name":"Real"}]}</script>')
  if(url.includes('juejin'))return Response.json({err_no:0,data:[]})
  if(url.includes('douban'))return new Response('<div class="channel-item"><div class="likes">11<br>喜欢</div><h3><a href="https://www.douban.com/group/topic/123/?trace=xxx">Example</a></h3></div>')
  return new Response('',{status:403})
 })
 const {rows,errors}=await charts(['openrouter.ai','douban.com','juejin.cn','stackoverflow.com'].map(site))
 assert.equal(errors.length,2);assert.equal(rows.length,2);assert.equal(rows[0].url,'https://www.douban.com/group/topic/123/');assert.equal(rows[1].rank,2)
 const c=new AbortController();c.abort();await assert.rejects(charts([],c.signal),{name:'AbortError'})
})
