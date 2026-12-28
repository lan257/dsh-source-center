import {randomUUID,createHash} from 'node:crypto'
import {profile} from './research.js'
const groups={
 'AI 前沿与模型':'X,x.com|Reddit,reddit.com|Hugging Face,huggingface.co|arXiv,arxiv.org|OpenRouter,openrouter.ai|Artificial Analysis,artificialanalysis.ai|LMArena,lmarena.ai|OpenAI,openai.com|Anthropic,anthropic.com|Google DeepMind,deepmind.google|DeepSeek,deepseek.com|魔搭,modelscope.cn',
 'AI 技术与开源':'Linux.do,linux.do|GitHub,github.com|V2EX,v2ex.com|Discord,discord.com|Telegram Web,web.telegram.org|Hacker News,news.ycombinator.com|掘金,juejin.cn|NodeSeek,nodeseek.com|Stack Overflow,stackoverflow.com',
 '软件工具':'Product Hunt,producthunt.com|少数派,sspai.com',
 '生活与社区':'知乎,zhihu.com|小红书,xiaohongshu.com|哔哩哔哩,bilibili.com|微博,weibo.com|抖音,douyin.com|百度贴吧,tieba.baidu.com|豆瓣,douban.com|什么值得买,smzdm.com|酷安,coolapk.com',
 '游戏':'NGA,bbs.nga.cn|米游社,miyoushe.com|HoYoLAB,hoyolab.com'
}
const additions=[['YouTube','youtube.com','生活与社区',''],['LocalLLaMA','reddit.com','AI 前沿与模型','r/LocalLLaMA'],['Stable Diffusion','reddit.com','AI 前沿与模型','r/StableDiffusion'],['V2EX · Python','v2ex.com','AI 技术与开源','go/python']]
const loginOrder='github.com x.com bilibili.com reddit.com huggingface.co v2ex.com linux.do youtube.com zhihu.com xiaohongshu.com nodeseek.com bbs.nga.cn discord.com web.telegram.org weibo.com'.split(' ')
export const abnormal=['检测失败','待验证','需登录','待确认','仅列表可读','权限不足']
export const reset={auth:'未确认',status:'待检测',checked:null,detail:'',lastAuth:false,capabilities:{search:'未测',list:'未测',body:'未测'},target:'',evidence:''}
const key=s=>(s.domain+(s.community?'/'+s.community:'')).toLowerCase()
function details(s){
 s.community??=''
 s.research=profile(s.domain,s.community)
 s.candidate=s.research.login?loginOrder.indexOf(s.domain)+1:0
 s.stats??={}
 return s
}
function seed(name,domain,category,community=''){
 const s=details({id:domain+(community?'/'+community:''),name,domain,category,community,tags:[category],enabled:true,...structuredClone(reset)})
 s.priority=s.candidate&&s.candidate<=7?2:1
 return s
}
export function initial(){return migrate({sites:Object.entries(groups).flatMap(([category,str])=>str.split('|').map(pair=>{
 const [name,domain]=pair.split(',');return seed(name,domain,category)
 })),suggestions:[],ignored:[],ego:'尚未检查连接',history:'尚未验证 ego 历史接口',privacy:{enabled:false,ai:false,days:30,titles:false,exclude:[],summary:null,domains:[]}})}
export function migrate(db){
 db.ignored??=[];db.suggestions??=[]
 if(!db.catalogVersion){
  for(const site of db.sites){
   // Prior releases checked only list entries and account signals.
   const {auth,lastAuth}=site
   Object.assign(site,structuredClone(reset),{auth:auth||'未确认',lastAuth:!!lastAuth,detail:site.checked?'请重新验证正文能力':''})
  }
  const used=new Set([...db.sites,...db.suggestions].map(key).concat(db.ignored.map(x=>x.toLowerCase())))
  for(const args of additions){
   const s=seed(...args)
   if(used.has(key(s))||db.ignored.includes(s.domain)||db.sites.some(x=>x.id===s.id))continue
   if(s.community&&!db.sites.some(x=>x.domain===s.domain&&x.enabled&&!x.community))continue
   db.sites.push(s)
  }
  db.catalogVersion=1
 }
 db.sites.forEach(details)
 return db
}
export function text(s,n=80){if(typeof s!=='string'||!s.trim()||s.length>n||/[\x00-\x1f]/.test(s))throw Error(`请填写有效内容，最多 ${n} 字`);return s.trim()}
export function host(value){
 const raw=text(value,253).toLowerCase().replace(/^https:\/\//,'').replace(/\/$/,'')
 if(!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(raw)||/\.(local|internal|localhost|home|lan|invalid|test|onion)$/.test(raw))throw Error('请只填写公网域名，不含路径、端口或账号')
 return raw
}
function scope(domain,value){
 if(value===''||value==null)return ''
 const path=text(value,64).replace(/^\/|\/$/g,'')
 if(domain==='reddit.com'&&/^r\/[a-zA-Z0-9_]{2,32}$/.test(path))return path
 if(domain==='v2ex.com'&&/^go\/[a-z0-9_-]{1,40}$/.test(path))return path
 throw Error('社区仅支持 reddit.com 的 r/名称 或 v2ex.com 的 go/节点')
}
export function save(db,p,propose=false){
 const old=!propose&&p.id?db.sites.find(s=>s.id===p.id):null
 if(p.id&&!old)throw Error('未找到这个网站')
 const v={priority:1,enabled:true,tags:[],...old,...p},domain=host(v.domain),community=scope(domain,v.community)
 const slug=key({domain,community})
 if(db.sites.some(s=>key(s)===slug&&s!==old))throw Error('网站或社区已存在')
 if(!Array.isArray(v.tags)||v.tags.length>16||![0,1,2].includes(v.priority)||typeof v.enabled!=='boolean')throw Error('请检查标签、优先级与启用状态')
 const row={id:old?.id||randomUUID(),domain,community,name:text(v.name),category:text(v.category,40),tags:[...new Set(v.tags.map(t=>text(t,40)))],priority:v.priority,enabled:v.enabled}
 if(propose){if(db.ignored.some(x=>x.toLowerCase()===slug)||db.suggestions.some(s=>key(s)===slug))throw Error('已忽略或待处理');row.reason=text(p.reason,300);db.suggestions.push(row);return row}
 if(!old||key(old)!==slug){
  if(old)for(const field of Object.keys(old))delete old[field]
  Object.assign(row,structuredClone(reset));details(row)
 }
 if(old)Object.assign(old,row);else db.sites.push(row)
 db.suggestions=db.suggestions.filter(s=>key(s)!==slug)
 return old||row
}
function kind(q){
 for(const [k,re] of [['排障',/排障|报错|故障|错误|问题|解决|失败|修复|崩溃|bug|error|issue/i],['发布核对',/发布|公告|正式版|版本|更新|release/i],['评测',/评测|评价|对比|比较|体验|性能|评估|跑分|价格/],['教程',/教程|安装|部署|配置|如何|怎么/],['研究',/研究|实验|论文|学术/],['资讯',/资讯|新闻|消息|热点|动态/]])if(re.test(q))return k
 return '综合'
}
const digest=s=>createHash('sha256').update(s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]+/gu,' ')).digest('hex').slice(0,32)
export function record(db,p){
 const s=db.sites.find(s=>s.id===p.id&&s.enabled)
 if(!s)throw Error('未找到启用的来源')
 const task=text(p.task,500),category=kind(task),list=p.clues??[]
 if(typeof p.hit!=='boolean'&&p.failed!==true||p.failed!=null&&typeof p.failed!=='boolean'||p.failed&&p.hit||!Array.isArray(list)||list.length>20||list.length&&!p.hit)throw Error('请检查命中状态、失败状态和线索（最多 20 条）')
 const question=digest(p.questionId?text(p.questionId,160):task)
 const clues=list.map(c=>digest(question+' '+text(c,500)))
 const stats=(s.stats??={})[category]??={queries:0,hits:0,clues:0,failures:0}
 if(p.failed)stats.failures++
 else {
  stats.queries++;if(p.hit)stats.hits++
  const seen=new Set(stats.recent??[])
  for(const hash of clues)if(!seen.has(hash)){seen.add(hash);stats.clues++}
  if(clues.length)stats.recent=[...seen].slice(-500)
 }
 return {id:s.id,category,queries:stats.queries,hits:stats.hits,clues:stats.clues,failures:stats.failures}
}
export function choose(sites,task){
 const q=text(task,500).toLowerCase(),tokens=[...new Intl.Segmenter('zh',{granularity:'word'}).segment(q)].filter(x=>x.isWordLike&&x.segment.length>1).map(x=>x.segment)
 const category=kind(q)
 return sites.filter(s=>s.enabled).map(s=>{
  const r=s.research||profile(s.domain,s.community),name=s.name.toLowerCase()
  const full=[name,s.domain,s.community,s.category,...s.tags,r.keywords,r.purpose].join(' ').toLowerCase()
  const matches=[...new Set([name,s.domain,...tokens].filter(t=>full.includes(t)&&(t==='x'?/\bx\b/.test(q):q.includes(t))))]
  const specific=name==='x'?/\bx\b/.test(q):q.includes(name)||q.includes(key(s))
  const st=s.stats?.[category],n=st?.queries||0
  // One additional clue per successful query matters more than the optional scale tie-break.
  const quality=n?10*(st.hits-n/2+Math.min(st.clues,n*3)*0.5)/(n+3):0
  const exception=s.status==='仅列表可读'&&s.exception&&q===s.exception.trim().toLowerCase()
  const status=s.status==='可查询'||exception?5:s.status==='待检测'?0:-4
  const scale=r.metrics?.find(m=>/月访问次数|日均活跃用户|日均发帖 \/ 评论/.test(m.label))
  const scopeFit=category==='发布核对'&&/优先/.test(r.decision)||category==='排障'&&/排障|报错|诊断/.test(r.purpose)
  const score=(specific?25:0)+Math.min(4,matches.length)*3+s.priority+status+quality+(scale?0.25:0)+(scopeFit?2:0)
  const reason=[category,s.status,exception?'本人认可的列表用途':'',scopeFit?'用途匹配':'',n?`命中 ${st.hits}/${n}，独立线索 ${st.clues}`:'尚无查询样本',n<3?'样本不足，排序暂供参考':'',st?.failures?`另有 ${st.failures} 次访问失败`:'',scale?`${scale.label} ${scale.value}（${scale.period}，仅供参考）`:''].filter(Boolean).join(' · ')
  return {...s,matches,categoryForTask:category,reason,score}
 }).filter(s=>s.matches.length).sort((a,b)=>b.score-a.score).slice(0,10)
}
