import test from 'node:test'
import assert from 'node:assert/strict'
import {fetchItems,supportsFeed,hasFeedAdapter} from './feeds.js'
const day='2026-01-02T04:05:06Z',body='正文段落反映真实问题的上下文，足够覆盖验证阈值。'.repeat(5)
const atom=(link,text,when=day)=>`<feed><entry><title>Test &amp; Test</title><published>${when}</published><link href="${link}"/><content type="html">${text}</content></entry></feed>`
const rss=(link,text,when=day)=>`<rss><channel><item><title><![CDATA[Article]]></title><link>${link}</link><description>${text}</description><pubDate>${when}</pubDate></item></channel></rss>`
function mock(t,handler){
 const calls=[]
 t.mock.method(globalThis,'fetch',async(url,opts)=>{calls.push(url);assert.equal(opts.redirect,'manual');assert.equal(opts.credentials,'omit');assert.ok(opts.signal);const r=handler(url);return r instanceof Response?r:new Response(r)})
 return calls
}
test('only supported sources and communities can trigger network traffic',async t=>{
 const calls=mock(t,()=>{throw Error('unexpected request')})
 for(const site of [{domain:'localhost'},{domain:'reddit.com',community:'r/test/../foo'},{domain:'github.com',community:'foo/../bar'},{domain:'sspai.com',community:'private'}]){
  assert.equal(supportsFeed(site),false);assert.deepEqual(await fetchItems(site),{items:[],error:'unsupported'})
 }
 assert.deepEqual(calls,[])
})
test('Atom enforces subreddit, strips HTML and does not send query',async t=>{
 const site={domain:'reddit.com',community:'r/LocalLLaMA'}
 assert.equal(hasFeedAdapter(site),true);assert.equal(supportsFeed(site),false)
 assert.equal(supportsFeed({domain:'github.com'}),true)
 let entry=atom('https://www.reddit.com/r/LocalLLaMA/comments/abc/title/',`&lt;div class=&quot;md&quot;&gt;${body}&lt;/div&gt;`)
 const calls=mock(t,()=>entry)
 const {items}=await fetchItems(site,'private query')
 assert.deepEqual(calls,['https://www.reddit.com/r/LocalLLaMA/new/.rss'])
 assert.equal(items[0].body,body);assert.equal(items[0].title,'Test & Test');assert.equal(items[0].published,Date.parse(day))
 entry=entry.replace('/r/LocalLLaMA/','/r/Other/')
 assert.equal((await fetchItems(site)).items.length,0)
})
test('RSS summary alone is not a body; request only same-scope article',async t=>{
 const site={domain:'sspai.com'},link='https://sspai.com/post/42'
 let feed=rss(link,body),page='<main><p>short</p></main>'
 const calls=mock(t,url=>url.endsWith('/feed')?feed:page)
 assert.equal((await fetchItems(site)).error,'unreadable')
 page=`<main><script>something private</script><p>${body}</p></main>`
 assert.equal((await fetchItems(site)).items[0].body,body)
 feed=rss('https://sspai.com.example.org/post/42',body)
 assert.equal((await fetchItems(site)).items.length,0)
 feed=rss(link,body,'unknown');assert.equal((await fetchItems(site)).items.length,0)
 feed=rss(link,body,'2099-01-01');assert.equal((await fetchItems(site)).items.length,0)
 assert.equal(calls.filter(s=>s===link).length,2);assert(!calls.some(s=>s.includes('example.org')))
})
test('GitHub releases require matching repo and non-draft body',async t=>{
 const release={name:'v1',published_at:day,body,html_url:'https://github.com/example/project/releases/tag/v1'}
 mock(t,()=>JSON.stringify([release,release,{...release,html_url:release.html_url.replace('example','others')},{...release,draft:true,html_url:release.html_url+'other'}]))
 const {items}=await fetchItems({domain:'github.com',community:'example/project'})
 assert.equal(items.length,1);assert.equal(items[0].url,release.html_url)
})
test('empty arXiv feed, blocked, redirect and request cancellation are distinct',async t=>{
 const site={domain:'arxiv.org'};let r='<rss><channel><title>cs.AI</title></channel></rss>'
 const calls=mock(t,()=>r);assert.deepEqual(await fetchItems(site),{items:[]})
 r=new Response('denied',{status:403});assert.equal((await fetchItems(site)).error,'blocked')
 r=new Response('',{status:302,headers:{location:'https://another.example/'}});assert.equal((await fetchItems(site)).error,'redirect')
 assert.equal((await fetchItems(site,'',AbortSignal.abort())).error,'aborted');assert.equal(calls.length,3)
})
