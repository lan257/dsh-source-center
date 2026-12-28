import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sameEvent,evidence,compareSources} from './events.js'
const now=Date.now()
const item=(title,url='https://openai.com/index/example',summary='官方说明的原文部分，在此介绍此次发布的模型及其适用范围。')=>({title,url,summary,published:now,name:'Example',siteId:'abc'})
const b=(title,summary='社区成员交流模型上线对部署的影响。')=>item(title,'https://www.reddit.com/r/example/comments/abc',summary)
test('跨语言匹配含版本和动作的事件，保留变体',()=>{
 for(const [left,right] of [['Introducing GPT-5.2','OpenAI 正式发布 GPT-5.2'],['DeepSeek-V4.1 Flash released','DeepSeek V4.1 Flash 上线'],['Introducing Claude Opus 4.6','Anthropic 发布 Claude Opus 4.6'],['DeepSeek Harness v1.3.0 released','DeepSeek Harness 1.3.0 正式发布']])assert(sameEvent(item(left),b(right)),left)
})
test('品牌、产品、日期、版本、动作、泛标题单独不能合并',()=>{
 const a=item('Introducing GPT-5.2')
 for(const t of ['GPT-5.2','OpenAI 发布 GPT-5.3','GPT-5.2 Pro 上线','GPT-5.2 暂缓发布','GPT-5.2 发布后评测','GPT-5.2 上线了吗？','GPT-5.2 API 上线','GPT-5.2 下架','GPT-5.2 价格下调'])assert(!sameEvent(a,b(t)),t)
 for(const t of ['发布公告','模型发布','本周新闻汇总','Daily News','Release notes','v1.0.0'])assert(!sameEvent(item(t),b(t)),t)
 assert(!sameEvent(item('12月8日 发布 GPT-5.2'),b('12月9日 发布 GPT-5.2')))
 assert(!sameEvent(a,{...b(a.title),published:now+48*3600000}))
 assert(sameEvent(item('模型发布'),b('模型发布',item('').summary)))
})
test('多社区同平台、转载和冲突分别注明，角色依据实际主机',()=>{
 const official=evidence(item('Introducing GPT-5.2')),post=evidence(b('GPT-5.2 上线',official.excerpt))
 const copy=evidence(item('GPT-5.2 发布','https://old.reddit.com/r/another/comments/xyz'))
 assert.equal(official.role,'官方');assert.equal(post.role,'社区');assert.equal(evidence(item('x','https://openai.com.example.org/x')).role,'其他')
 assert.equal(evidence(item('论文','https://arxiv.org/abs/123')).role,'论文')
 assert.match(compareSources([post,copy]),/1 个平台/)
 assert.match(compareSources([official,post,copy]),/2 个平台.*官方.*转载/)
 assert.match(compareSources([official,evidence(b('GPT-5.2 暂缓发布'))]),/冲突/)
})
