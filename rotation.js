import {supportsFeed} from './feeds.js'
import {planFor} from './probe.js'

// Queries are public vocabulary, never strings copied from the user's settings or a post.
const day=86400000
const subjects={
 star:['星穹铁道','星穹铁道','Honkai Star Rail',/星穹铁道|星铁|honkai[ :]+star rail/i],
 game:['游戏','游戏','gaming',/游戏(?!科学)|\b(?:games?|gaming|gameplay|steam)\b/i],
 claude:['Claude','Claude','Claude',/\b(?:claude|anthropic)\b/i],
 deepseek:['DeepSeek','DeepSeek','DeepSeek',/深度求索|deepseek/i],
 qwen:['Qwen','Qwen','Qwen',/通义千问|qwen/i],
 gpt:['GPT','GPT','GPT',/\b(?:openai|chatgpt|codex|gpt)\b/i],
 image:['图像生成','AI绘画','Stable Diffusion',/绘画|生图|图像生成|文生图|stable ?diffusion|flux[ .-]?\d|image generation/i],
 model:['AI 模型','大模型','LLM',/大模型|小模型|人工智能|语言模型|\b(?:llms?|ai|models?|llama|gemini|deepseek|qwen|gpt|claude)\b/i],
 tool:['开源工具','开源','open source',/开源|open[- ]source|github/i],
 price:['订阅价格','订阅价格','subscription pricing',/订阅|套餐|定价|\b(?:subscriptions?|pricing)\b/i],
 vps:['VPS','VPS','VPS',/vps|云主机|云服务器|virtual private server/i],
 net:['网络','公网','networking',/公网|网络|纯净\s*ip|代理|宽带|机场|networking|broadband|\bproxy\b/i],
 hardware:['硬件','硬件','hardware',/硬件|显卡|处理器|\b(?:hardware|gpu|cpu|rtx|nvidia)\b/i],
 software:['软件','软件','software',/软件|开发者|编程|software|developer|programming/i],
 book:['图书','新书','books',/图书|新书|读书|\bbooks?\b/i]
}
const specialties={
 'model claude gpt qwen deepseek image tool hardware':'x.com reddit.com',
 'model qwen deepseek image tool':'huggingface.co modelscope.cn',
 'model qwen deepseek tool hardware':'reddit.com/r/localllama',
 'image':'reddit.com/r/stablediffusion',
 'model image hardware':'arxiv.org deepmind.google',
 'model claude gpt qwen deepseek price':'openrouter.ai artificialanalysis.ai lmarena.ai',
 'gpt model price image':'openai.com', 'claude model price':'anthropic.com', 'deepseek model price':'deepseek.com',
 'tool software model claude gpt deepseek qwen':'github.com news.ycombinator.com linux.do juejin.cn',
 'software tool':'stackoverflow.com v2ex.com/go/python tieba.baidu.com',
 'software hardware net vps tool':'v2ex.com', 'vps net hardware':'nodeseek.com',
 'software price':'web.telegram.org producthunt.com', 'game software':'discord.com',
 'software hardware tool price':'sspai.com', 'model software hardware game':'zhihu.com',
 'game star hardware':'weibo.com bilibili.com douyin.com xiaohongshu.com xiaoheihe.cn bbs.nga.cn',
 'hardware game star model image':'youtube.com', 'star game':'miyoushe.com hoyolab.com',
 'hardware software':'coolapk.com smzdm.com', 'book':'douban.com'
}
const mapping=new Map(Object.entries(specialties).flatMap(([keys,names])=>names.split(' ').map(name=>[name,keys.split(' ')])))
const english=new Set('x.com reddit.com huggingface.co stackoverflow.com youtube.com'.split(' '))
function topics(site){
 const domain=site.domain,scope=site.community?.toLowerCase()
 if(scope)return mapping.get(domain+'/'+scope)||[]
 return mapping.get(domain)||[]
}
function matches(key,text){return subjects[key][3].test(text)}
function requested(k,text){
 if(k==='model')return /大模型|小模型|人工智能|语言模型|\b(?:llms?|ai|models?|llama|gemini)\b/i.test(text)
 if(k==='game'&&matches('star',text))return false
 return matches(k,text)
}
function relevant(site,interests){return topics(site).filter(k=>interests.some(t=>requested(k,t)))}
export function topical(item,site,interests=[]){
 if(!site)return ''
 const text=[item.title,item.summary||item.body,item.zhTitle,item.zhSummary].filter(Boolean).join(' ')
 const key=relevant(site,interests).find(k=>matches(k,text))
 return key?subjects[key][0]:''
}
function recentHot(news,now){
 const keys=new Set()
 for(const item of news.history||[]){
  const date=item.published||item.deliveredAt
  if(!date||date>now||now-date>2*day)continue
  const d=item.discussion
  const platforms=new Set((item.sources||[]).map(x=>x.domain||x.siteId?.split('/')[0]).filter(Boolean))
  if(!(d?.points>=30||d?.comments>=10||platforms.size>=2))continue
  const title=[item.title,item.zhTitle].filter(Boolean).join(' ')
  for(const k of Object.keys(subjects))if(requested(k,title))keys.add(k)
 }
 return keys
}
export function rotation(sites,news,now=Date.now()){
 const covered=new Map((news.coverage||[]).map(x=>[x.id,x]))
 const interests=news.settings?.interests||[],hot=recentHot(news,now)
 const daily=[],rest=[]
 for(const site of sites){
  if(!site.enabled)continue
  const id=site.id,prev=covered.get(id),at=prev?.at||0,attempts=prev?.attempts||0
  if(supportsFeed(site)){
   daily.push({site,id,query:'',reason:'每日公开源',days:1,dueAt:at?at+day:0,selected:true,topic:''});continue
  }
  const areas=topics(site),interest=relevant(site,interests),trending=areas.filter(k=>hot.has(k))
  const focus=[...new Set([...trending,...interest])]
  const pool=focus.length?focus:areas
  const key=pool[attempts%pool.length],topic=focus.length?subjects[key][0]:''
  const boost=trending.includes(key),priority=site.priority??1
  const days=Math.min(7,(boost?1:topic?(priority===0?3:2):[7,4,2][priority]||4)+Math.min(3,prev?.failures||0)*2)
  const dueAt=at?at+days*day:0
  const reason=[!at?'首次轮查':boost?'热点跟进':topic?'专题轮查':'常规轮查',topic,prev?.failures?'失败后降频':''].filter(Boolean).join(' · ')
  let query=''
  try{if(planFor(site).term&&key)query=subjects[key][english.has(site.domain)?2:1]}catch{/* Report invalid sites through the normal fetch path. */}
  rest.push({site,id,query,reason,days,dueAt,selected:false,topic})
 }
 const age=x=>covered.get(x.id)?.at||0
 rest.sort((a,b)=>age(a)-age(b)||a.days-b.days||a.id.localeCompare(b.id))
 const due=rest.filter(x=>x.dueAt<=now)
 // All enabled sources can use the five oldest-due slots, including repeated failures.
 const chosen=due.slice(0,5)
 const extra=due.slice(5).filter(x=>x.topic).sort((a,b)=>a.days-b.days||age(a)-age(b))[0]||due[5]
 if(extra)chosen.push(extra)
 for(const row of chosen)row.selected=true
 return [...daily,...chosen,...rest.filter(x=>!x.selected)]
}
