import {readFileSync as read,writeFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {apply} from './index.js'
import {aggregate,classifyQuery} from './ego.js'
const json=f=>JSON.parse(read(f,'utf8')),pkg=json('package.json')
const code=read('panel.src.js','utf8').replace('/*NEWS_PANEL*/',()=>read('alerts.js','utf8')+'\n'+read('news-panel.js','utf8')).replaceAll('__PACKAGE__',pkg.name)
assert(code.includes('function News(')&&code.includes('function useAlerts('))
let client,view,tab=0,i=0
const react={createElement:(tag,props,...kids)=>({tag,props,kids}),useLayoutEffect:f=>f(),useEffect:()=>{},useState:x=>[([view,tab][i++]??x),()=>{}],useRef:()=>({})}
vm.runInNewContext(code,{window:{__ModuleLoader__:{load(m){assert.equal(m.id,pkg.name);client=m.factory(()=>react)}}}})
writeFileSync('client.js',code)
for(const f of pkg.files)if(!f.includes('*'))assert(existsSync(f))
for(const l of ['en','zh'])assert(json(`locale/${l}.json`).meta.title)
for(const item of json(pkg.dsh.bundle.patch)[0].insert){assert(item.id.startsWith(pkg.name+':'));assert.equal(item.name,pkg.name)}
for(const [code,auth,status] of [['article','已登录','可查询'],['ok','未登录','仅列表可读'],['feed','未确认','仅列表可读'],['unknown','已登录','待确认'],['login','未确认','需登录'],['error','未确认','检测失败'],['verify','已登录','待验证']])assert.equal(classifyQuery({code,auth},{domain:'x.com'}).status,status)
const hist=await aggregate({days:7,exclude:['skip.example'],titles:true},{search:async()=>['bank.example','git.example','a.skip.example'].map(x=>({url:'https://'+x+'/page',title:'游戏'})),getVisits:async()=>[0,1].map(()=>({visitTime:Date.now()-1000}))})
assert.deepEqual(hist.domains,[['git.example',2]]);assert.equal(hist.summary['游戏'],2)
const temp=mkdtempSync(join(tmpdir(),'sources-build-'));process.env.DSH_PROFILE_DIR=temp
try{
const tools={},slots={},dispose=[];let route,selected='other'
const ctx={effect:f=>dispose.push(f()),inject:(_,f)=>f(ctx),tools:{get:n=>tools[n],register:t=>tools[t.name]=t},connection:{fetch:{register:r=>{route=r;return()=>{}}}},locale:{register:()=>()=>{},bind:()=>s=>s},layout:{selectPanel:k=>selected=k},slots:{register:(o,c)=>{slots[o.name]=c;return()=>delete slots[o.name]},inject:(_,fn)=>dispose.push(fn())}}
ctx.get=k=>k==='llm'?{listProviders:()=>[{id:'local'}],listModels:async()=>[{id:'test'}],isModelInCatalog:async(p,m)=>p==='local'&&m==='test'}:undefined
apply(ctx);client.apply(ctx);assert(slots.main&&slots['sidebar.panellist'])
const run=async(name,p={})=>JSON.parse(await tools['sources_'+name].execute(p))
const ui=async(op,p)=>{const r=await route.fetch(new Request('http://localhost'+route.path,{method:'POST',headers:{'x-source-center':'1','content-type':'application/json'},body:JSON.stringify({op,p})}));return r.json()}
const chosen={summary:JSON.stringify(['local','test']),discussion:'off'}
assert.equal((await ui('models')).result.entries[0][0],chosen.summary)
assert.deepEqual((await ui('saveModels',chosen)).data.models,chosen)
assert((await ui('saveModels',{...chosen,summary:'invalid'})).error)
let {sites}=await run('list');assert.equal(sites.length,39);assert(sites.filter(s=>s.candidate).length>=12);assert(sites.every(s=>s.status==='待检测'))
assert.equal((await run('choose',{task:'查 GitHub'}))[0].domain,'github.com')
assert((await run('summary')).error);assert((await run('manage',{action:'grant'})).error)
assert((await ui('grant',{days:7,exclude:[]})).data.privacy.enabled);assert((await run('summary')).error);assert(!(await ui('revoke')).data.privacy.enabled)
assert((await run('propose',{name:'A',domain:'localhost',category:'Test',reason:'Test'})).error)
const suggestion=await run('propose',{name:'A',domain:'example.org',category:'Test',reason:'Test'});assert(suggestion.id)
const item=await run('manage',{action:'accept',id:suggestion.id});assert.equal(item.status,'待检测');await run('manage',{action:'save',id:item.id,enabled:false});apply(ctx);assert.equal((await run('list',{category:'Test'})).sites[0].enabled,false)
await run('manage',{action:'remove',id:item.id});assert.equal((await run('list')).sites.length,39)
for(const fn of dispose.reverse())await fn?.();assert.equal(selected,'other');assert.equal(Object.keys(slots).length,0)
dispose.length=0;apply(ctx);client.apply(ctx);view=(await ui('list')).data
assert.deepEqual(view.models,chosen)
 assert(tools.sources_query)
assert.equal((await run('choose',{task:'GitHub',limit:1})).length,1)
assert((await run('choose',{task:'GitHub',detail:true}))[0].research)
assert.equal((await run('choose',{task:'GitHub'}))[0].research,undefined)
const before=await run('choose',{task:'GitHub'})
assert(!(await ui('news',{action:'settings',enabled:false,blacklist:['GitHub','TokenPrice']})).error)
assert.deepEqual(await run('choose',{task:'GitHub'}),before)
const originalFetch=globalThis.fetch
try{
 globalThis.fetch=async()=>Response.json({items:[]})
 const response=await run('query',{mode:'relay'})
 assert(response.references.some(x=>x.name==='TokenPrice'))
 assert(response.checked.some(x=>x.name==='GitHub 项目'))
}finally{globalThis.fetch=originalFetch}
assert.equal((await run('choose',{task:'星铁国际服充值价格比较'}))[0].domain,'hoyolab.com')
assert((await ui('query',{task:'星铁充值',keyword:'123456789'})).error)
for(tab=0;tab<8;tab++){
 i=0;const root=slots.main();assert.equal(root.props.className,'sc35')
 if(tab>=4&&tab!==7){const node=root.kids.flat(5).find(x=>x?.tag?.name==='News')||root.kids.flat(5).flatMap(x=>x?.kids||[]).flat(5).find(x=>x?.tag?.name==='News');assert(node);assert(node.tag(node.props))}
}
for(const fn of dispose.reverse())await fn?.();assert.equal(selected,null);assert.equal(Object.keys(slots).length,0)
console.log('Build OK: source catalog, host, client, consent, matching, persistence, teardown')
}finally{assert(temp.startsWith(join(tmpdir(),'sources-build-')));rmSync(temp,{recursive:true})}
