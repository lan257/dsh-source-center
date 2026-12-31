import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {recommend} from './lookup.js'
import {initial} from './catalog.js'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
test('官网首屏明确定位与优先级，插件入口先介绍核心',()=>{
 const hero=read('docs/index.html').split('<aside')[0].split('<body>')[1]
 for(const term of ['产品定位','Agent','管理','选源','定位优先于需求','边缘功能'])assert(hero.includes(term),term)
 for(const file of ['README.md','AGENTS.md'])assert(read(file).includes('定位优先于需求'))
 for(const text of [JSON.parse(read('package.json')).description,JSON.parse(read('locale/zh.json')).meta.description])assert(/Agent.*(选源|推荐来源)/.test(text))
})
test('自定义来源可参与选源，禁用和列表限制生效',()=>{
 const extra={id:'local',name:'极光观察站',domain:'example.org',tags:['极光'],category:'科学',status:'仅列表可读',enabled:true,priority:1}
 const sites=[...initial().sites,extra]
 assert.match(recommend(sites,'极光观察站有哪些星铁动态')[0].access,/列表/)
 assert.equal(recommend(sites,'极光观测')[0].id,'local')
 extra.enabled=false;assert(!recommend(sites,'极光观测').some(s=>s.id==='local'))
})
