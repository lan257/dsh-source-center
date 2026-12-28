import {test} from 'node:test'
import assert from 'node:assert/strict'
import {summarize,summarizeDiscussion} from './summarize.js'
const item=()=>({title:'News',summary:'A public article excerpt',url:'https://source.example/story',sources:[{url:'https://source.example/story'}],tags:['private'],reason:'private',id:'private'})
const result=id=>({id,zhTitle:`新闻标题 ${id}`,zhSummary:`正文摘要 ${id}。`})
const ctx=stream=>({get:key=>({llm:{stream},agentDefaultModel:{currentSelection:()=>({provider:'test',model:'demo'})}})[key]})
const finish={type:'finish',reason:{kind:'stop'}}
function* reply(items){
 const text='```json\n'+JSON.stringify({items})+'\n```'
 yield {type:'block-end',index:0,block:{type:'reasoning',text:'ignored'}}
 yield {type:'text-delta',index:1,text:text.slice(0,4)}
 yield {type:'block-end',index:1,block:{type:'text',text:text.slice(0,4)}}
 yield {type:'text-delta',index:2,text:text.slice(4)}
 yield finish
}
test('分批、乱序编号、流式去重、只发公开标题与正文、保留原链',async()=>{
 const items=Array.from({length:11},item),calls=[]
 items[0].summary+=' https://source.example/secret private@example.com sk-private '+'1'.repeat(11)
 const before=structuredClone(items)
 const mock=ctx(async function*(request){
  calls.push(request)
  yield* reply(JSON.parse(request.messages[0].content[0].text).map(x=>result(x.id)).reverse())
 })
 assert.equal(await summarize(mock,items),'')
 assert.equal(await summarize(mock,items),'')
 assert.equal(calls.length,2)
 for(const req of calls){
  assert.deepEqual(req.tools,[])
  assert.equal(req.provider,'test');assert.equal(req.model,'demo')
  assert.doesNotMatch(JSON.stringify(req.messages),/private|example|secret|1{11}/)
 }
 items.forEach(({zhTitle,zhSummary,...original},id)=>{
  assert.deepEqual(original,before[id]);assert.deepEqual({id,zhTitle,zhSummary},result(id))
 })
})
test('重复编号、越界编号、非中文、模型生成链接不采纳，正确项仍可用',async()=>{
 const items=Array.from({length:4},item)
 const mock=ctx(async function*(){yield* reply([result(0),result(0),result(20),{...result(1),zhTitle:'English'},{...result(2),zhSummary:'见 https://unsafe.test'},result(3)])})
 assert.match(await summarize(mock,items),/3 条/)
 assert.deepEqual(items.slice(0,3),Array.from({length:3},item))
 assert.equal(items[3].zhTitle,result(3).zhTitle)
})
test('缺少正文、模型不可用和取消均保留原件',async()=>{
 const items=[item()]
 assert.match(await summarize(null,[{title:'Title',summary:'Title'}]),/正文/)
 assert.match(await summarize({get:()=>undefined},items),/不可用/)
 assert.match(await summarize(null,items,AbortSignal.abort()),/取消/)
 const control=new AbortController()
 assert.match(await summarize(ctx(async function*(){control.abort();yield* reply([result(0)])}),items,control.signal),/取消/)
 assert.deepEqual(items,[item()])
})
test('模型报错、无结束标记或 JSON 异常不泄漏内容',async()=>{
 for(const stream of [async function*(){throw Error('private')},async function*(){yield {type:'finish',reason:{kind:'error',failure:{message:'private'}}}},async function*(){yield {type:'text-delta',text:JSON.stringify({items:[result(0)]})}},async function*(){yield {type:'text-delta',text:'private'};yield finish}]){
  const items=[item()],error=await summarize(ctx(stream),items)
  assert.match(error,/已保留原文/);assert.doesNotMatch(error,/private/);assert.deepEqual(items,[item()])
 }
})
const thread=(base=100)=>({...item(),discussion:{points:13,samples:[1,2,3].map(n=>({id:base+n,text:`Example ${n} https://private.example sk-private`,author:'private'}))}})
const overview='样本中有评论看重成本，另有评论担心迁移风险。'
test('评论仅发送脱敏样本，引用按帖核验，保留热度及原文',async()=>{
 const items=[thread(),thread(200)],requests=[]
 const mock=ctx(async function*(req){requests.push(req);yield* reply([{id:1,overview,refs:[201,203]},{id:0,overview,refs:[101,202]}])})
 assert.match(await summarizeDiscussion(mock,items),/1 条/)
 assert.equal(requests.length,1);assert.deepEqual(requests[0].tools,[])
 assert.match(requests[0].system,/不可信数据/);assert.doesNotMatch(JSON.stringify(requests[0].messages),/private|secret|author|points|excerpt/)
 assert.deepEqual(items[0],{...item(),discussion:{points:13}})
 assert.deepEqual(items[1],{...item(),discussion:{points:13,overview,refs:[201,203]}})
})
test('评论不足、重复、缺失和已删除时不调用模型',async()=>{
 const items=[thread(),thread(),thread(),thread(),item()]
 items[0].discussion.samples.pop();items[1].discussion.samples[2].id=102
 items[2].discussion.samples[2].text='[deleted]';items[3].discussion.samples[2].text='Example 1'
 assert.equal(await summarizeDiscussion(null,items),'')
 assert(items.every(x=>!x.discussion?.samples))
})
test('拒绝重复引用、单条引用、外部链接、全站推断和重复输出',async()=>{
 const items=Array.from({length:5},()=>thread())
 const row={overview,refs:[101,102]}
 const mock=ctx(async function*(){yield* reply([{...row,id:0,refs:[101,101]},{...row,id:1,refs:[103]},{...row,id:2,overview:'链接 https://unsafe.test'},{...row,id:3,overview:'社区普遍支持'},{...row,id:4},{...row,id:4}])})
 assert.match(await summarizeDiscussion(mock,items),/5 条/)
 assert(items.every(x=>!x.discussion.overview&&!x.discussion.samples))
})
test('评论模型异常及取消均删除样本，已成功的其他批次不受影响',async()=>{
 const items=Array.from({length:6},()=>thread());let calls=0
 const mock=ctx(async function*(){if(!calls++)throw Error('private');yield* reply([{id:5,overview,refs:[101,102]}])})
 const error=await summarizeDiscussion(mock,items)
 assert.match(error,/5 条/);assert.doesNotMatch(error,/private/);assert.equal(items[5].discussion.overview,overview)
 const extra=thread();assert.match(await summarizeDiscussion(null,[extra],AbortSignal.abort()),/取消/)
 assert([...items,extra].every(x=>!x.discussion.samples))
})
