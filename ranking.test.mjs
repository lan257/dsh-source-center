import test from 'node:test'
import assert from 'node:assert/strict'
import {collect,initialNews,newsAction} from './news.js'
const domain='news.ycombinator.com',sites=[{domain,id:domain,name:'HN',enabled:true}],now=Date.now()
const post=(id,points,comments)=>({title:'Ask HN: example '+id,body:'A question on infrastructure '+id,published:now-id*1000,url:`https://${domain}/item?id=${id}`,discussion:{author:'abc',at:now,points,comments}})
test('普通提问不靠新鲜度入选，保留主动订阅并限制 HN 占比',async()=>{
 const n=initialNews();n.settings.limit=3
 newsAction(n,'save',{name:'订阅',query:'1',sources:[domain],enabled:true,mode:'daily'},sites)
 const {delivered}=await collect(n,sites,async()=>({items:[post(1,1,0),post(2,30,2),post(3,30,3),post(4,200,123)]}),{manual:true,now})
 assert.equal(delivered.length,2);assert.equal(delivered[1].discussion.comments,123);assert.match(delivered[1].reason,/200 分/);assert.deepEqual(delivered[0].tags,['订阅']);assert.equal(n.lastRun.filtered.length,2)
})
test('游戏科学名称不误触发游戏兴趣，问答前缀不跨帖传递评分',async()=>{
 const n=initialNews();n.settings.interests=['游戏'];n.history=[{topics:['ask','hn'],rating:5}]
 const {delivered}=await collect(n,sites,async()=>({items:[{...post(1,2,10),body:'游戏科学创始人谈 AI'}]}),{manual:true,now})
 assert.doesNotMatch(delivered[0].reason,/关注|同主题高分/)
})
