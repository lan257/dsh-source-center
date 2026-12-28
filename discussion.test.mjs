import test from 'node:test'
import assert from 'node:assert/strict'
import {enrich} from './discussion.js'
import {fetchItems} from './feeds.js'
const url='https://news.ycombinator.com/item?id=324'
const comment=(id,author='user'+id,text='A substantive comment about implementation '+id)=>({type:'comment',id,story_id:324,author,text,children:[]})
const story={id:324,type:'story',points:15,author:'OP',children:[comment(1,'op'),comment(2,'alice'),comment(3,'Alice'),comment(4,'bob','[deleted]'),comment(5,'charlie','too short'),comment(6,'ben','<p>Another detailed <em>comment</em> with a link https://example.com</p>'),{...comment(7,'OP'),children:[comment(8)]}]}
const mock=(t,cb)=>t.mock.method(globalThis,'fetch',async (u,opts)=>{assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'manual');return Response.json(cb(u))})
test('HN hot window and latest coexist, deduped without disclosing query',async t=>{
 const hit=(id,points)=>({objectID:id,points,num_comments:7,author:'bob',title:'Valid title '+id,created_at_i:Math.floor(Date.now()/1000)-id,story_text:'Long enough factual text for an Ask HN story about the community.'})
 const calls=mock(t,u=>{assert(!u.includes('private'));return {hits:u.includes('search_by_date')?Array.from({length:25},(_,i)=>hit(i+1,1)):[hit(26,500),hit(1,1),hit(999999,600)]}})
 const {items,error}=await fetchItems({domain:'news.ycombinator.com'},'private')
 assert.equal(calls.mock.callCount(),2);assert(!error);assert.equal(items.length,26);assert.equal(items[0].discussion.points,500);assert.equal(items[0].discussion.comments,7);assert.equal(items[0].discussion.author,'bob')
})
test('HN refresh isolates the canonical story, excludes OP, duplicate authors, short and deleted replies',async t=>{
 const calls=mock(t,u=>{assert.equal(u,'https://hn.algolia.com/api/v1/items/324');return story})
 const item={url,discussion:{points:10,treeCount:3,comments:4,at:1234,note:'kept'}}
 const duplicate={url},invalid=[url+'&next=123',url.replace('.com','.com.invalid'),url.replace('https','http')].map(url=>({url}))
 assert.deepEqual(await enrich([item,duplicate,...invalid]),{done:1,failed:0});assert.equal(calls.mock.callCount(),1)
 const d=item.discussion
 assert.equal(d.note,'kept');assert.equal(d.comments,7);assert.equal(d.commentsSource,'tree');assert.deepEqual(d.delta,{points:5,comments:4,since:1234});assert.deepEqual(d.samples.map(x=>x.id),[2,6,8]);assert(!d.samples[1].text.includes('https'));assert(!d.samples[1].text.includes('<em>'));assert.deepEqual(duplicate.discussion.samples,d.samples);assert(invalid.every(x=>!x.discussion))
})
test('HN recent aggregate and bounded selection of visible comments stay separate',async t=>{
 mock(t,()=>({...story,children:Array.from({length:18},(_,i)=>comment(20+i))}))
 const item={url,discussion:{comments:20,commentsSource:'search',points:14,at:Date.now()-1000}}
 await enrich([item]);assert.equal(item.discussion.samples.length,8);assert.equal(item.discussion.treeCount,18);assert.equal(item.discussion.comments,20);assert(!item.discussion.delta)
})
test('HN cancellation and a mismatched thread preserve the prior snapshot',async t=>{
 const calls=mock(t,()=>({...story,id:999}));const prior={points:33,comments:0,at:50};const item={url,discussion:prior}
 assert.equal((await enrich([item],AbortSignal.abort())).failed,1);assert.equal(calls.mock.callCount(),0)
 assert.equal((await enrich([item])).failed,1);assert.equal(item.discussion,prior)
})
