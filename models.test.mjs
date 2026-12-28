import test from 'node:test'
import assert from 'node:assert/strict'
import {metered,stats,selection,fingerprint} from './models.js'
import {summarize} from './summarize.js'
test('按独立模型记录最后一份用量，不重复计入缓存和推理',async()=>{
 const log=[],route=selection(null,'["test","small"]')
 const ctx=metered({get:()=>({async *stream(o){assert.equal(o.model,'small');yield {type:'usage',usage:{inputTokens:90,outputTokens:1}};yield {type:'usage',usage:{inputTokens:90,outputTokens:10,cacheReadTokens:40,reasoningTokens:5}};yield {type:'text-delta',index:0,text:JSON.stringify({items:[{id:0,zhTitle:'新闻',zhSummary:'新闻测试。'}]})};yield {type:'finish',reason:{kind:'stop'}}}})},'summary',route,x=>log.push(x))
 assert.equal(await summarize(ctx,[{title:'title',summary:'article'}]),'');assert.equal(log.length,1);assert.equal(log[0].total,100);assert.equal(stats(log,'Asia/Shanghai').summary.total,100)
})
test('未上报、跨日和关闭模型',()=>{
 const now=Date.parse('2026-12-28T16:01:00Z');const s=stats([{at:now,kind:'discussion',total:null},{at:now-120000,total:90}],'Asia/Shanghai',now)
 assert.deepEqual(s.today,{calls:1,total:0,unknown:1});assert.equal(selection(null,'off'),null);assert.notEqual(fingerprint([],1),fingerprint([],2))
})