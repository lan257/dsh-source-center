import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initialNews, newsAction, due, collect } from './news.js'
import { supportsFeed } from './feeds.js'
const now=Date.parse('2026-12-27T00:00:00.000Z')
const site=(domain,id=domain)=>({domain,name:id,id,enabled:true})
const sites=[site('openai.com'),site('deepmind.google')]
const make=(title,key,published=now)=>({title,url:`https://example.org/story/${key}`,body:`${title} 新闻正文片段，提供更新详情与测试结果。`,published})
const act=(n,action,p={},s=sites)=>newsAction(n,action,p,s)
const manual={now,manual:true}
const batch=(...items)=>async()=>({items})

test('公开源、初始开关、输入范围与时区',async()=>{
  assert(sites.every(s=>supportsFeed(s)))
  const n=initialNews()
  assert(!due(n,now));assert.deepEqual(await collect(n,sites,()=>assert.fail(),{now}),{changed:false,delivered:[]})
  for(const values of [{zone:'not/a/timezone'},{time:'25:30'},{limit:51},{rating:'invalid'},{enabled:1}])assert.throws(()=>act(n,'settings',values))
  act(n,'settings',{enabled:true,time:'08:00',zone:'Asia/Shanghai'})
  assert(!due(n,now-1));assert(due(n,now))
  await collect(n,sites,batch(),{now});assert.equal(n.nextAt,now+86400000);assert(!due(n,now+60000))
  act(n,'settings',{enabled:false});assert.equal(n.nextAt,null)
})
test('夏令时缺失分钟顺延、重复小时仅推送一次',async()=>{
  const n=initialNews(),zone='America/New_York'
  act(n,'settings',{enabled:true,time:'02:30',zone})
  const spring=Date.parse('2026-03-08T07:00Z')
  assert(!due(n,spring-1));assert(due(n,spring))
  act(n,'settings',{time:'01:30'})
  const fall=Date.parse('2026-11-01T05:30Z')
  await collect(n,sites,batch(),{now:fall});assert(!due(n,fall+3600000))
  assert.equal(n.nextAt,fall+25*3600000)
})
test('多站同题合并、时间过滤、空结果与重试',async()=>{
  const n=initialNews(),get=async s=>({items:[make('模型发布',s.id),make('上周旧文',3,now-7*86400000)]})
  const r=await collect(n,sites,get,manual)
  assert.equal(r.delivered.length,1);assert.equal(r.delivered[0].sources.length,2)
  assert.equal((await collect(n,sites,get,manual)).delivered.length,0)
  assert.equal(n.lastRun.status,'暂无新增')
  assert.equal(n.history.length,1)
})
test('主动订阅不占日报名额，排除条件、同域社区隔离和预览',async()=>{
  const n=initialNews(),all=[...sites,site('forum.example.org','aa'),site('forum.example.org','bb')]
  act(n,'settings',{limit:1});const p={name:'订阅甲',sources:['aa'],query:'订阅 GPU，排除教程'}
  act(n,'save',p,all);act(n,'save',{...p,name:'订阅乙'},all)
  const fetch=async s=>({items:s.id==='aa'?[make('GPU 发布',1),make('GPU 教程',2)]:s.id==='bb'?[make('GPU 发布 B',3)]:[make('普通日报',4),make('其他日报',5)]})
  const r=await collect(n,all,fetch,manual)
  assert.equal(r.delivered.length,2);const hit=r.delivered.find(x=>x.tags.length)
  assert.equal(hit.title,'GPU 发布');assert.deepEqual(hit.tags,['订阅甲','订阅乙']);assert.equal(hit.siteId,'aa')
  act(n,'preview',p,all);assert.deepEqual(n.preview.map(x=>x.title),['GPU 发布'])
  // Rotation now collects bb independently. Preview must contain only bb's own row.
  act(n,'preview',{...p,sources:['bb']},all);assert.deepEqual(n.preview.map(x=>x.title),['GPU 发布 B'])
  assert.throws(()=>act(n,'save',{...p,sources:['does-not-exist']},all))
})
test('即时检索间隔、暂停、恢复及删除',async()=>{
  const n=initialNews();act(n,'settings',{enabled:true,time:'18:00'});act(n,'save',{name:'即时',mode:'instant',query:'GPU'})
  assert(due(n,now));const r=await collect(n,sites,batch(make('GPU',1),make('不匹配',2)),{now});assert.equal(r.delivered.length,1)
  assert(!due(n,now+14*60000));assert(due(n,now+15*60000))
  const id=n.subscriptions[0].id;act(n,'pause',{id,enabled:false});assert(!due(n,now+15*60000))
  act(n,'pause',{id,enabled:true});assert(due(n,now));act(n,'remove',{id});assert(!due(n,now))
})
test('评分正负反馈、撤销、低分过滤开关',async()=>{
  const n=initialNews();act(n,'settings',{limit:1});await collect(n,sites,batch(make('CUDA 旧闻',1)),manual)
  const id=n.history[0].id
  for(const [rating,expected] of [[1,'Rust'],[5,'CUDA'],[null,'Rust']]){
    act(n,'rate',{id,rating});const copy=structuredClone(n)
    const r=await collect(copy,sites,batch(make('Rust',2),make('CUDA',3,now-1000)),manual)
    assert.equal(r.delivered[0].title,expected)
  }
  act(n,'rate',{id,rating:1});act(n,'save',{name:'CUDA 订阅',query:'CUDA'})
  for(const setting of [false,true]){
    const copy=structuredClone(n);act(copy,'settings',{filterLow:setting})
    const r=await collect(copy,sites,batch(make('CUDA',4)),manual)
    assert.equal(r.delivered.length,setting?0:1);assert.equal(copy.lastRun.filtered.length,setting?1:0)
  }
})
test('全部失败、部分失败、空结果及无正文拒绝',async()=>{
  const n=initialNews();await collect(n,sites,async()=>{throw Error('private')},manual);assert.equal(n.lastRun.status,'全部检索失败');assert(!JSON.stringify(n).includes('private'))
  await collect(n,sites,async s=>s===sites[0]?{items:[],error:'不可查'}:{items:[]},manual);assert.equal(n.lastRun.status,'部分来源不可用')
  const bad=[{...make('无正文',9),body:''},{...make('链接异常',8),url:'javascript:alert(1)'}]
  await collect(n,sites,batch(...bad),manual);assert.equal(n.lastRun.status,'全部检索失败');assert(!n.history.length)
  await collect(n,sites,batch(),manual);assert.equal(n.lastRun.status,'暂无新增')
})
test('公开来源并发限制及普通站点串行',async()=>{
  const n=initialNews(),all=Array.from({length:8},(_,i)=>site('openai.com',String(i))).concat([site('test.example.org','X'),site('test.example.org','Y')])
  act(n,'save',{name:'普通来源',sources:['X','Y']},all)
  let active=0,high=0,serial=0
  await collect(n,all,async s=>{active++;if(supportsFeed(s))high=Math.max(high,active);else serial=Math.max(serial,active);await new Promise(r=>setImmediate(r));active--;return {items:[]}},manual)
  assert.equal(high,4);assert.equal(serial,1)
})
test('即时已送达的同一事件在日报中仅合并订阅标签',async()=>{
  const n=initialNews();act(n,'settings',{enabled:true,time:'09:00'})
  for(const mode of ['instant','daily'])act(n,'save',{name:mode,mode,query:'DSH'})
  const fetch=batch(make('DSH 正式版更新',1))
  await collect(n,sites,fetch,{now});assert.deepEqual(n.history[0].tags,['instant'])
  const r=await collect(n,sites,fetch,{now:now+3600000});assert.equal(r.delivered.length,0)
  assert.deepEqual(n.history[0].tags,['instant','daily'])
})
test('短版本号按项目区分，日期锚点保留，不收标题充正文',async()=>{
  const n=initialNews(),fetch=batch(...[1,2].map(i=>({...make('v1.2.0',i),url:`https://api-docs.deepseek.com/updates/#date-2026-12-0${i}`})),{...make('重复标题',3),body:'重复标题'})
  await collect(n,sites,fetch,manual);assert.equal(n.history.length,2);assert(n.history.every(h=>h.url.includes('#date-')))
})
