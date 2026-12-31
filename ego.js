import {execFile} from 'node:child_process'
import {existsSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {planFor,queryPage} from './probe.js'
import {markets,shopPlan,cards,inspectShop} from './market.js'
export {queryPage}
function binary(){
 const dir=join(process.env.ProgramFiles||'C:\\Program Files','Citro Labs','ego lite','Application')
 if(existsSync(dir))for(const name of readdirSync(dir).filter(n=>/^\d+(\.\d+){3}$/.test(n)).sort((a,b)=>b.localeCompare(a,'en',{numeric:true}))){const path=join(dir,name,'ego-browser.exe');if(existsSync(path))return path}
 throw Error('未找到 ego lite 的 Windows CLI')
}
function run(code,signal){
 const nonce=randomUUID()
 return new Promise((resolve,reject)=>execFile(binary(),['nodejs','-e',`${code}\nconsole.log('${nonce}'+JSON.stringify(result))`],{windowsHide:true,timeout:85000,signal,maxBuffer:256000},(e,out,err)=>{
 if(e)return reject(Error(/connect|bootstrap/i.test(err)?'无法连接 ego_cli bootstrap，请检查 ego 与运行权限':/administrator/i.test(err)?'ego 拒绝管理员会话':e.killed?'ego 响应超时':'ego 命令失败或任务被接管'))
 try{resolve(JSON.parse(out.split(nonce).at(-1).split(/\r?\n/)[0]))}catch{reject(Error('ego 未返回可验证结果'))}
 }))
}
export const noHistory='ego 未开放可按时间查询访问次数的历史接口，无法分析'
export async function probe(signal){
 const r=await run(`const result={space:typeof createTaskSpace==='function'&&typeof useTaskSpace==='function',history:typeof globalThis.chrome?.history?.search==='function'&&typeof globalThis.chrome?.history?.getVisits==='function'}`,signal)
 if(!r.space)throw Error('ego 缺少任务空间接口')
 return r.history?'检测到历史接口，尚未读取':noHistory
}
// Runs only inside the ego CLI. Never return titles, visits or full URLs.
export async function aggregate({days,exclude,titles},api){
 const endTime=Date.now(),startTime=endTime-days*86400000,domains=new Map(),summary={}
 const rows=await api.search({text:'',startTime,endTime,maxResults:2000})
 for(const item of rows){
 let url;try{url=new URL(item.url)}catch{continue}
 const d=url.hostname
 let path;try{path=decodeURI(url.pathname)}catch{continue}
 if(url.protocol!=='https:'||!/^([a-z0-9-]+\.)+[a-z]{2,63}$/.test(d)||url.username||url.password||/(bank|health|medical|hospital|clinic|wallet|adult|porn|sex|pay|mail|login|auth|account|password|finance|crypto|gov\.|\.gov$|\.internal$|\.local$|\.lan$|\.home$|\.localhost$|保险|医院|银行)/i.test(d)||/bank|health|medical|hospital|wallet|login|auth|account|password|finance|保险|医院|银行/i.test(path)||exclude.some(x=>d===x||d.endsWith('.'+x)))continue
 const count=(await api.getVisits({url:item.url})).filter(v=>v.visitTime>=startTime&&v.visitTime<=endTime).length
 if(!count)continue
 domains.set(d,(domains.get(d)||0)+count)
 const sample=d+(titles?' '+(item.title||''):'')
 for(const [topic,pattern] of Object.entries({'人工智能':/\bai\b|模型|人工智能|llm/i,'技术开发':/git|code|开发|编程|软件/i,'游戏':/游戏|game|gaming/i,'生活社区':/社区|生活|community|旅行/i}))if(pattern.test(sample))summary[topic]=(summary[topic]||0)+count
 }
 return {domains:[...domains].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]).slice(0,30),summary,limited:rows.length===2000}
}
export function analyze({days,exclude,titles},signal){return run(`const result=await (${aggregate.toString()})(${JSON.stringify({days,exclude,titles})},globalThis.chrome.history)`,signal)}
const routes={'x.com':'/i/flow/login','reddit.com':'/login/','huggingface.co':'/login','github.com':'/login','linux.do':'/login','zhihu.com':'/signin','discord.com':'/login','v2ex.com':'/signin','nodeseek.com':'/signIn.html','bilibili.com':'https://passport.bilibili.com/login','weibo.com':'/login.php','stackoverflow.com':'/users/login','news.ycombinator.com':'/login'}
export async function finish(batch,signal){if(batch.name)await run(`const t=await useTaskSpace('${batch.name}');await t.finish({keep:[]});const result=true`,signal)}

const statuses={
 description:['仅列表可读','视频简介可读，未确认字幕'],download:['待确认','首页提供客户端下载，未找到社区帖子入口'],
 article:['可查询','原文已读取'],feed:['仅列表可读','只取得列表，未确认正文'],ok:['仅列表可读','只取得列表，未确认正文'],
 short:['仅列表可读','详情未找到足够的正文或字幕'],irrelevant:['仅列表可读','正文未能确认与测试词相关'],
 login:['需登录','目标页面要求登录'],denied:['权限不足','站点拒绝访问或需要成员资格'],
 verify:['待验证','站点要求安全验证'],network:['检测失败','网络连接中断或超时'],
 error:['检测失败','页面无法访问'],parse:['待确认','页面加载或解析未完成'],unknown:['待确认','未识别到有效条目，可能页面已改版'],
 scope:['待确认','无法确认来自指定社区'],redirect:['待确认','页面跳转超出原定范围'],
 unsupported:['待确认','未配置此社区范围验证，未访问站点'],empty:['无匹配','检索成功，站点明确返回空结果'],
 miss:['无匹配','当前列表没有匹配条目'],undated:['可查询','正文可读，未识别到明确发布时间，未纳入新闻']
}
export function classifyQuery(data,site,plan=planFor(site)){
 const {code,listed=false}=data
 const [status,reason]=statuses[code]||statuses.unknown
 const body=['article','undated'].includes(code),list=listed||body||['short','irrelevant','ok','feed'].includes(code)
 const empty=['empty','miss'].includes(code),denied=['verify','login','denied'].includes(code)
 const failed=denied?'受限':code==='unsupported'?'未测':'失败'
 const auth=data.auth||'未确认'
 const capabilities={search:plan.term?(empty?'未命中':list?'通过':failed):'未测',list:list||code==='miss'?'通过':empty?'未命中':failed,body:body?'通过':list?failed:'未测'}
 return {status,checked:Date.now(),detail:(listed?'列表可读 · ':'')+reason,auth:auth==='未登录'&&site.lastAuth?'登录失效':auth,lastAuth:auth==='已登录'||!!site.lastAuth,
  target:plan.target,capabilities,evidence:data.url||plan.url}
}

// Keep navigation and page-side extraction within one per-source browser budget.
export async function executeProbe(p,plan,inspect){
 let loaded=false,listed=false,url='',auth='未确认'
 const deadline=plan.news?Date.now()+56000:Infinity
 const remaining=ms=>Math.max(1,Math.min(ms,deadline-Date.now()))
 const args=()=>plan.news?{...plan,deadline}:plan
 try{
  await p.goto(plan.url,{timeout:remaining(18000),waitUntil:'commit'});loaded=true
  const first=await p.evaluate(inspect,{...args(),phase:'list'})
  auth=first.auth||auth
  if(first.code!=='list')return {code:first.code,auth}
  let last,description,newsIssue
  for(const candidate of [first,...(first.alternatives||[])].slice(0,3)){
   if(remaining(3000)<3000)return {code:'network',listed,url,auth}
   const u=new URL(candidate.url)
  if(u.protocol!=='https:'||u.username||u.password||u.port||!(u.hostname===plan.scope||u.hostname.endsWith('.'+plan.scope))||!new RegExp(plan.pattern,'i').test(u.pathname))return {code:'scope',auth}
  listed=true;url=candidate.url;loaded=false
  let navigation=url
  if(plan.domain==='xiaohongshu.com'){
   if(last)await p.goto(plan.url,{timeout:remaining(10000),waitUntil:'domcontentloaded'})
   const href=await p.evaluate(path=>[...document.links].find(a=>a.origin===location.origin&&a.pathname===path&&new URL(a.href).searchParams.has('xsec_token'))?.href,u.pathname)
   if(!href||new URL(href).origin!==u.origin||new URL(href).pathname!==u.pathname)return {code:'short',listed,url,auth}
   navigation=href
  }
  await p.goto(navigation,{timeout:remaining(13500),waitUntil:'domcontentloaded'});loaded=true
  const second=await p.evaluate(inspect,{...args(),phase:'detail',selected:{url,title:candidate.title,dateValue:candidate.dateValue}})
  if(second.auth&&second.auth!=='未确认')auth=second.auth
  last={listed,url:plan.custom?'':url,auth,code:second.code,item:second.item}
  if(plan.news){
   if(last.code==='article'){
    const item=last.item,now=Date.now()
    if(!item?.body?.trim()||!item.title?.trim()||item.title.trim()===item.body.trim())last.code='short'
    else if(!Number.isFinite(item.published)||item.published>now+60000)last.code='undated'
    else if(now-item.published>48*3600000)last.code='stale'
    else return last
    delete last.item
   }
   if(['stale','undated','short','irrelevant'].includes(last.code)){
    if(last.code!=='stale')newsIssue=last
    continue
   }
   return last
  }
  if(second.code==='description')description=last
  if(!['irrelevant','short','description'].includes(second.code))break
  }
  return newsIssue||(description&&['irrelevant','short'].includes(last.code)?description:last)
 }catch(e){
  if(/USER_CONTROL|takeover|taken over|ownership|接管/i.test(String(e)))throw e
  return {code:loaded?'parse':'network',listed,url:plan.custom?'':url,auth}
 }
}
async function fetchResult(plan,signal,batch){
 if(plan.unsupported)return {code:'unsupported'}
 const name=batch.name||'Sources-'+randomUUID().slice(0,12)
 const pre=`const t=await ${batch.name?'use':'create'}TaskSpace(${JSON.stringify(name)});const p=t.page('p1');`
 const data=await run(pre+`const result=await (${executeProbe.toString()})(p,${JSON.stringify(plan)},${queryPage.toString()})`,signal)
 batch.name=name
 return data
}
export async function shopRead(domain,term){
 const plan=shopPlan(domain,term),name='Price-'+randomUUID()
 try{return await run(`const t=await createTaskSpace('${name}');const result=await (${inspectShop.toString()})(t.page('p1'),${JSON.stringify(plan)},${cards.toString()})`)}
 finally{await finish({name}).catch(()=>{})}
}
export async function visit(site,login,signal,batch={}){
 if(!login&&!site.community&&markets.includes(site.domain)){
  const {rows,error,auth='未确认'}=await shopRead(site.domain,'键盘')
  return {checked:Date.now(),target:'商品搜索 · 键盘',auth:auth==='未登录'&&site.lastAuth?'登录失效':auth,lastAuth:auth==='已登录'||!!site.lastAuth,status:error?(auth==='未登录'?'需登录':'待确认'):rows.length?'仅列表可读':'无匹配',detail:error||`找到 ${rows.length} 条商品标价，未验证结算价`,capabilities:{search:error?'失败':'通过',list:rows.length?'通过':'未测',body:'未测'},evidence:shopPlan(site.domain,'键盘').url}
 }
 const plan=planFor(site)
 if(login){
  const route=site.status==='需登录'&&routes[site.domain]
  const link=site.domain==='mobile.yangkeduo.com'?'https://mobile.yangkeduo.com/personal.html':route?new URL(route,'https://'+site.domain).href:site.community?plan.url:'https://'+site.domain+'/'
  await run(`const t=await createTaskSpace('Sources-${randomUUID()}');await t.page('p1').goto(${JSON.stringify(link)});await t.handOff();const result='opened'`,signal)
  return '已在 ego 打开网站，操作完成后可重新检测'
 }
 return classifyQuery(await fetchResult(plan,signal,batch),site,plan)
}
export function newsPlan(site,query){
 const plan=planFor(site)
 if(plan.custom||plan.unsupported)return plan
 const requested=String(query||'').trim().slice(0,100)
 const defaults={'douban.com':'科技','juejin.cn':'开源','stackoverflow.com':'javascript','huggingface.co':'LLM','arxiv.org':'language model','github.com':'LLM'}
 const url=new URL(plan.url)
 if(plan.term){
  const q=requested||defaults[plan.domain]||'AI'
  if(!/[\p{L}\p{N}]/u.test(q))return {...plan,unsupported:true}
  if(plan.domain==='douyin.com')url.pathname='/search/'+encodeURIComponent(q)
  else {
   const key=[...url.searchParams].find(([,v])=>v===plan.term)?.[0]
   if(!key)return {...plan,unsupported:true}
   url.searchParams.set(key,q)
  }
  if(plan.domain==='x.com')url.searchParams.set('f','live')
  if(plan.domain==='reddit.com')url.searchParams.set('sort','new')
  if(plan.domain==='bilibili.com')url.searchParams.set('order','pubdate')
  plan.term=q
 }else if(plan.domain==='tieba.baidu.com'){
  url.searchParams.set('kw',requested||'科技')
  plan.kind='贴吧公开帖子'
 }else if(requested)plan.filter=requested
 plan.url=url.href
 plan.target=[plan.community,plan.term?'检索 '+plan.term:'公开列表','打开'+plan.kind].filter(Boolean).join(' · ')
 plan.news=true
 return plan
}
export async function newsVisit(site,query,signal,batch){
 const plan=newsPlan(site,query),own=!batch
 batch??={}
 if(plan.custom||plan.unsupported)return {items:[],error:'尚无可核对发布时间的公开检索规则'}
 try{
  const data=await fetchResult(plan,signal,batch)
  if(data.code==='article'&&data.item?.published&&data.item?.body)return {items:[data.item]}
  if(['miss','empty','stale'].includes(data.code))return {items:[]}
  return {items:[],error:classifyQuery(data,site,plan).detail}
  }finally{if(own)await finish(batch,signal)}
}
export function supportsTargeted(site){
 if(!site?.domain||site.community)return false
 const plan=planFor(site)
 return !!plan.term&&!plan.custom&&!plan.unsupported
}
export async function targetedVisit(site,query,signal,batch){
 if(!supportsTargeted(site))return {items:[],error:'该来源未配置公开关键词搜索'}
 if(typeof query!=='string'||!query.trim()||query.length>100||/[\x00-\x1f]|https?:\/\/|@/i.test(query)||!/[\p{L}\p{N}]/u.test(query))return {items:[],error:'定向查询需要简短的公开主题'}
 return newsVisit(site,query,signal,batch)
}
