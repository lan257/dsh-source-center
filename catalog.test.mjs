import assert from 'node:assert/strict'
import {initial,save,choose,record,migrate} from './catalog.js'
const db=initial(),find=id=>db.sites.find(s=>s.id===id)
assert.equal(db.sites.length,39)
assert.equal(new Set(db.sites.map(s=>s.id)).size,39)
for(const s of db.sites){
 assert(s.research.date && s.research.purpose && s.research.decision && new URL(s.research.evidence).protocol==='https:')
 assert.equal(!!s.research.login,!!s.candidate)
 assert.equal(s.status,'待检测')
}
assert.equal(choose(db.sites,'查 GitHub')[0].id,'github.com')
assert.equal(choose(db.sites,'Python Django 报错')[0].community,'go/python')
assert.equal(choose(db.sites,'r/LocalLLaMA 部署')[0].community,'r/LocalLLaMA')
assert.throws(()=>save(db,{id:'reddit.com',community:'r/localllama'}))
assert.throws(()=>save(db,{id:'reddit.com',community:'r/test/../other'}))
const legacy={sites:structuredClone(db.sites.slice(0,35))}
legacy.sites[0].status='可查询';legacy.sites[0].auth='已登录';legacy.sites[0].name='my custom site'
migrate(legacy);assert.equal(legacy.sites.length,39);assert.equal(legacy.sites[0].auth,'已登录');assert.equal(legacy.sites[0].status,'待检测');assert.equal(legacy.sites[0].name,'my custom site')
legacy.sites.pop();legacy.sites[0].status='可查询';migrate(legacy);assert.equal(legacy.sites.length,38);assert.equal(legacy.sites[0].status,'可查询')
const a=save(db,{name:'甲',domain:'example.com',category:'测试'}),b=save(db,{name:'乙',domain:'example.org',category:'测试'})
const task='测试 排障',questionId='unique-issue'
record(db,{id:a.id,task,hit:true,clues:Array(10).fill('重复转载')})
record(db,{id:b.id,task,hit:true,questionId,clues:['版本问题','复现条件']})
assert.equal(choose(db.sites,task)[0].id,b.id)
record(db,{id:b.id,task,hit:false,failed:true})
assert.equal(b.stats['排障'].queries,1)
record(db,{id:b.id,task,hit:true,questionId,clues:['复现条件']})
assert.equal(b.stats['排障'].clues,2)
assert(!JSON.stringify(db).includes('unique-issue'))
record(db,{id:a.id,task:'测试 发布',hit:true,clues:['发布说明']})
record(db,{id:b.id,task:'测试 发布',hit:false})
assert.equal(choose([a,b],'测试 发布')[0].id,a.id)
assert.throws(()=>record(db,{id:a.id,task,hit:false,clues:['no']}))
assert.throws(()=>record(db,{id:a.id,task,hit:true,failed:true}))
a.exception='发布';save(db,{id:a.id,domain:'example.net'});assert(!a.exception);assert.deepEqual(a.stats,{})
assert(find('reddit.com/r/LocalLLaMA').research.metrics.every(m=>!m.label.includes('月访问次数')))
console.log('Catalog OK: 39 profiles, migrations, communities, scoped ranking, distinct clues, failure isolation')
