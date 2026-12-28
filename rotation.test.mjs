import test from 'node:test'
import assert from 'node:assert/strict'
import {rotation,topical} from './rotation.js'
import {initial} from './catalog.js'
import {supportsFeed} from './feeds.js'
import {planFor} from './probe.js'
const now=Date.parse('2026-12-28T00:00:00Z'),day=86400000
const source=(domain,priority=1)=>({domain,id:domain,enabled:true,priority})
test('40 项全量公平轮查，已有公开源每日保留，连续失败后仍会再查',()=>{
 const sites=[...initial().sites,source('xiaoheihe.cn',0),{...source('disabled.org'),enabled:false}]
 const n={settings:{interests:['开源工具','大模型','Claude','游戏','硬件','VPS','私人查询 abc@example.org']},history:[{title:'Claude update',published:now,discussion:{points:123}}],coverage:[]}
 const log=new Map()
 for(let round=0;round<25;round++){
  const time=now+round*day,r=rotation(sites,n,time)
  assert.equal(r.length,40);assert(!r.some(x=>x.id==='disabled.org'))
  assert.equal(r.filter(x=>x.selected&&supportsFeed(x.site)).length,8)
  assert(r.filter(x=>x.selected&&!supportsFeed(x.site)).length<=6)
  if(!round)assert.equal(r.filter(x=>x.selected).length,14)
  for(const x of r){
   assert(!/Python|JavaScript|私人|@|example/i.test(x.query))
   if(!supportsFeed(x.site))assert.equal(!!x.query,!!planFor(x.site).term)
   if(!x.selected)continue
   const attempts=(log.get(x.id)?.attempts||0)+1
   log.set(x.id,{id:x.id,at:time,attempts,failures:x.site.priority===0?attempts:0})
  }
  n.coverage=[...log.values()]
  if(round===6)assert.equal(log.size,40)
 }
 assert(n.coverage.every(x=>x.attempts>=2))
})
test('专题在相关垂直来源且正文匹配时才加权，社区隔离',()=>{
 const item={title:'Honkai Star Rail new game update'}
 assert.equal(topical(item,source('hoyolab.com'),['星穹铁道']),'星穹铁道')
 assert.equal(topical(item,source('nodeseek.com'),['星穹铁道']),'')
 assert.equal(topical({title:'游戏科学创始人谈学习'},source('weibo.com'),['游戏']),'')
 assert.equal(topical({title:'Stable Diffusion'}, {...source('reddit.com'),community:'r/LocalLLaMA'},['生图']),'')
 assert.equal(topical({title:'Stable Diffusion'}, {...source('reddit.com'),community:'r/StableDiffusion'},['生图']),'图像生成')
})
test('热点追踪、脱敏查询、定向轮换及冷却',()=>{
 const x=source('x.com',0),n={settings:{interests:['Claude private note','开源工具']},history:[{title:'Qwen news',published:now,discussion:{comments:18}}]}
 let [row]=rotation([x],n,now);assert.equal(row.query,'Qwen');assert.equal(row.days,1)
 n.coverage=[{id:x.id,at:now,attempts:1,failures:1}]
 ;[row]=rotation([x],n,now+day);assert.equal(row.query,'Claude');assert.equal(row.selected,false)
 ;[row]=rotation([x],n,now+6*day);assert.equal(row.query,'open source');assert.equal(row.selected,true)
})
