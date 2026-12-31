import test from 'node:test'
import assert from 'node:assert/strict'
import {intent,route,makeLookup} from './lookup.js'
import {initial} from './catalog.js'
const sites=initial().sites,now=Date.parse('2026-12-29T08:00:00+08:00'),clock=()=>now
const official={data:{list:[{sTitle:'新版本开启',sContent:'这是国际服更新的详细内容以及相关的活动时间。',dtStartTime:'2026-12-28 09:00:00',iInfoId:102}]}}
const post=(title,id,age=0)=>({post:{game_id:6,post_id:id,created_at:now/1000-age*86400,subject:title,content:'公开测试的社区正文，玩家观点不能作为国际服活动的核实证据。'}})
const forum={data:{posts:[post('玩家反馈',1),post('如何充值？',2),post('充值优惠券',3,60)]}}
const json=async u=>u.includes('hoyoverse')?official:forum
const query=makeLookup({clock,json})
test('按问题选站，游戏价格不再命中模型价格',()=>{
 const task='星铁现在如何充值如何最便宜？社区中有什么渠道？'
 assert.equal(intent(task),'recharge');assert.equal(intent('有没有什么好用的中转比价网站'),'relay');assert.equal(intent('最近的聊天素材'),'chat');assert.equal(intent('星穹铁道动态'),'hsr')
 assert(!route(sites,task).some(x=>x.domain==='openrouter.ai'));assert.equal(route(sites,task)[0].domain,'hoyolab.com')
})
test('只读公有数据，官方与社区分列，匹配黑名单后立即生效',async()=>{
 const r=await query(sites,{},{mode:'hsr'});assert.match(r.items[0].kind,/官方/);assert.match(r.items[1].kind,/社区/);assert.equal(r.items[0].at,Date.parse('2026-12-28T01:00:00Z'))
 const b=await query(sites,{blacklist:['玩家反馈']},{mode:'hsr'});assert(!b.items.some(x=>x.title==='玩家反馈'))
})
test('弃用过期折扣，求助帖仅作线索，国服问题不引入国际服',async()=>{
 const r=await query(sites,{},{mode:'recharge'});assert.equal(r.items.length,0);assert.equal(r.leads.length,1);assert.equal(r.references.length,2)
 const cn=await query(sites,{},{task:'星铁国服充值'});assert.equal(cn.references.length,0);assert.equal(cn.checked.length,1)
})
test('相同请求共享采样，不外传原始问题或个人配置，禁用站点不查询',async()=>{
 const urls=[];const run=makeLookup({clock,json:u=>{urls.push(u);return json(u)}})
 await Promise.all([1,2].map(()=>run(sites,{interests:['私人配置']},{task:'星铁动态 测试私有文本'})));assert.equal(urls.length,2);assert(!JSON.stringify(urls).includes('私'))
 assert(!(await run([],{},{mode:'hsr'})).items.length);await assert.rejects(run(sites,{},{mode:'hsr',keyword:'123456789'}));await assert.rejects(run(sites,{},{mode:'chat',limit:20}))
})
test('聊天素材不读取私人收件箱，榜单和正文分开输出',async()=>{
 const run=makeLookup({clock,boards:async()=>({rows:[{title:'热门主题',at:now,url:'https://www.bilibili.com/video/BV123',chart:'B站',rank:1}]}),feed:async()=>({items:[{title:'这是测试内容',body:'正文足够长，完整记录了这个测试案例的起因和结果。',published:now,url:'https://sspai.com/post/1'}]})})
 const r=await run(sites,{history:['私人订阅']},{mode:'chat'});assert.equal(r.items.length,1);assert.equal(r.leads.length,1);assert(!JSON.stringify(r).includes('私人订阅'))
})
test('比价入口与项目检索失败分开报告',async()=>{
 const r=await makeLookup({clock,json:async()=>{throw Error('timeout')}})(sites,{},{mode:'relay'});assert.equal(r.references.length,3);assert(r.checked[0].error);assert(!r.items.length)
})
