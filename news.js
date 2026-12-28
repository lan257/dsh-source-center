import { randomUUID } from 'node:crypto'
import { supportsFeed } from './feeds.js'
import {rotation,topical} from './rotation.js'
import {sameEvent,evidence,compareSources} from './events.js'
import {leads,targets,related} from './leads.js'

const minute = 60000, day = 1440 * minute
const clean = (v, n, optional = false) => {
  if (typeof v !== 'string' || (!optional && !v.trim()) || v.length > n || /[\x00-\x1f]/.test(v)) throw Error(`内容需为${optional ? '0' : '1'} 至 ${n} 个字符`)
  return v.trim()
}
function list(a, count = 30, length = 60) {
  if (!Array.isArray(a) || a.length > count) throw Error(`最多填写 ${count} 项`)
  return [...new Set(a.map(x => clean(x, length)))]
}
function option(v, values) {
  if (!values.includes(v)) throw Error('配置项无效')
  return v
}
const bool = v => option(v, [true, false])
const lower = s => s.normalize('NFKC').toLowerCase()
const words = s => lower(s).split(/[\s,，、;；|]+/u).filter(Boolean)
const topicWords = s => [...new Set((lower(s).match(/[a-z][\w+.#-]+|[\p{Script=Han}]{2,}/gu) || []).filter(w => !/^(the|and|how|for|from|with|this|are|news|new|https?|release|update)$/.test(w)))].slice(0, 10)

export function initialNews() {
  return {
    settings: {enabled:false, time:'08:00', zone:'Asia/Shanghai', limit:10, channel:'panel', interests:[], rating:'stars', filterLow:false},
    subscriptions:[], history:[], preview:[], cache:[], lastRun:null, nextAt:null,
    lastDay:'', lastInstant:null, seen:[]
  }
}

// Compare civil dates in the selected zone. During a repeated hour, deliver once.
const clocks = new Map()
function clock(zone) {
  if (!clocks.has(zone)) {
    let format
    try { format = new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}) }
    catch { throw Error('时区无效，请使用 Asia/Shanghai 等时区名称') }
    if (clocks.size > 32) clocks.clear()
    clocks.set(zone, format)
  }
  return now => {
    const [d,m,y,h,i] = clocks.get(zone).format(now).match(/\d+/g)
    return {date:`${y}-${m}-${d}`, time:`${h}:${i}`}
  }
}
function plan(news, now) {
  const {enabled,time,zone} = news.settings
  if (!enabled) return {daily:false, instant:false}
  const stamp = clock(zone)(now)
  return {daily:stamp.time >= time && stamp.date !== news.lastDay,
    instant:news.subscriptions.some(s => s.mode === 'instant' && s.enabled) && (news.lastInstant == null || now-news.lastInstant >= 15*minute)}
}
export function due(news, now = Date.now()) {
  const {daily,instant} = plan(news, now)
  return daily || instant
}
function updateNext(news, now) {
  news.nextAt = null
  if (!news.settings.enabled) return
  const local = clock(news.settings.zone)
  // A spring-forward gap fires on the first valid minute after the missing time.
  for (let t = now - now%minute; t <= now + 2*day; t += minute) {
    const {date,time} = local(t)
    if (date !== news.lastDay && time >= news.settings.time) { news.nextAt = Math.max(t, now); break }
  }
}
function subscription(p, sites) {
  const sources = list(p.sources ?? [],50,300)
  if (sources.some(id => !sites.some(s => s.id === id && s.enabled))) throw Error('所选来源不存在或已停用')
  return {id:p.id || randomUUID(),name:clean(p.name,80),query:clean(p.query ?? '',200,true),exclude:list(p.exclude ?? []),sources,
    mode:option(p.mode ?? 'daily',['instant','daily']),enabled:bool(p.enabled ?? true)}
}
function terms(sub) {
  const [include,...exclude] = lower(sub.query).split(/(?:排除|不要|不含|去掉|exclude:)/u)
  const required = include.split(/(?:只看|仅限|必须含|必须包含)/u)
  const groups = required.map(s => words(s.replace(/^(?:请|帮我|订阅|关注|跟踪|推送|有关|关于)+/u,''))).filter(g=>g.length)
  return {groups, exclude:[...sub.exclude.map(lower),...exclude.flatMap(words)]}
}
function matches(item,sub) {
  if (sub.sources.length && !sub.sources.includes(item.siteId)) return false
  const content = lower(item.title+' '+item.summary)
  const {groups,exclude} = terms(sub)
  return !exclude.some(x=>content.includes(x)) && groups.every(g=>g.some(x=>content.includes(x)))
}
export function newsAction(news,op,p,sites) {
  switch(op) {
    case 'settings': {
      const s = {...news.settings,...p}
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(clean(s.time,5))) throw Error('请填写 24 小时制时间 HH:mm')
      if (!Number.isInteger(s.limit) || s.limit<1 || s.limit>50) throw Error('每日条数须为 1 至 50')
      const zone = clean(s.zone,80); clock(zone)
      news.settings = {zone,time:s.time,enabled:bool(s.enabled),limit:s.limit,interests:list(s.interests),blacklist:list(s.blacklist??[],60,100),
        rating:option(s.rating,['stars','binary']),channel:option(s.channel,['panel','notification']),filterLow:bool(s.filterLow)}
      updateNext(news,Date.now())
      return '推荐设置已保存'
    }
    case 'preview': case 'save': {
      const index = news.subscriptions.findIndex(s=>s.id===p.id)
      if (p.id && index<0) throw Error('订阅不存在')
      const sub = subscription({...news.subscriptions[index],...p},sites)
      if (op==='preview') {
        const items = [...news.cache,...news.history]
        const seen = new Set()
        const allowed = new Set(sites.filter(s=>s.enabled && (sub.sources.length || supportsFeed(s))).map(s=>s.id))
        news.preview = items.filter(x=>allowed.has(x.siteId) && matches(x,sub) && !seen.has(x.url) && seen.add(x.url)).slice(0,20).map(({title,url})=>({title,url,reason:`匹配订阅「${sub.name}」`}))
        return news.preview.length ? `从缓存与历史匹配 ${news.preview.length} 条` : '缓存与历史中暂无匹配，未执行联网查询'
      }
      if (index<0) news.subscriptions.push(sub)
      else news.subscriptions[index] = sub
      news.preview=[]
      if (sub.mode==='instant' && sub.enabled) news.lastInstant=null
      return '订阅已保存'
    }
    case 'pause': case 'remove': {
      const i = news.subscriptions.findIndex(s=>s.id===p.id)
      if (i<0) throw Error('订阅不存在')
      if (op==='remove') news.subscriptions.splice(i,1)
      else {
        news.subscriptions[i].enabled = bool(p.enabled)
        if (p.enabled && news.subscriptions[i].mode==='instant') news.lastInstant=null
      }
      return op==='remove' ? '订阅已取消' : p.enabled ? '已恢复订阅' : '已暂停订阅'
    }
    case 'rate': {
      const item = news.history.find(h=>h.id===p.id)
      if (!item) throw Error('找不到这条新闻')
      item.rating = option(p.rating,news.settings.rating==='binary' ? [null,1,5] : [null,1,2,3,4,5])
      return p.rating===null ? '已撤销评分' : '评分已更新，后续推荐将参考此次反馈'
    }
    default: throw Error('未知新闻操作')
  }
}

function article(raw,site,now) {
  if (!raw || typeof raw.title!=='string' || typeof raw.body!=='string' || !raw.body.trim()) return null
  let url
  try { url=new URL(raw.url) } catch { return null }
  if (url.protocol!=='https:' || url.username || url.password || !raw.title.trim() || !Number.isFinite(raw.published) || raw.published<=0 || raw.published>now+5*minute) return null
  if (!/^#date-\d{4}-\d{2}-\d{2}$/.test(url.hash)) url.hash=''
  for(const key of [...url.searchParams.keys()]) if (/^(utm_|fbclid|gclid)/i.test(key))url.searchParams.delete(key)
  const title = raw.title.replace(/\s+/g,' ').trim().slice(0,300), summary=raw.body.replace(/\s+/g,' ').trim().slice(0,600)
  if (lower(title)===lower(summary))return null
  const item={title,summary,url:url.href,published:raw.published,siteId:site.id,name:site.name}
  if(site.domain==='news.ycombinator.com'&&url.hostname===site.domain&&raw.discussion){
    const {points,comments,author,at,commentsSource}=raw.discussion
    item.discussion={points,comments,author,at,commentsSource}
  }
  return item
}
const genericTopic=/^(ask|tell|show|hn|what|why|when|where|which|with|does|have|can|you|your|my|me|in|at|by|on|of|to|is|it|do|an|as|or|be|that|there|any|about|like|who|need|has|was|will|would|use|using|make|help|get|more|than|best|some|not|we|our|such|they|us|should|into|their|out)$/i
function interestMatch(t,all){
  if(t==='游戏')return /游戏(?!科学)|\b(?:gaming|games?|gameplay)\b/.test(all)
  if(t==='开源工具')return /开源工具|open[- ]source (?:tool|util|app|cli)/.test(all)
  if(t==='订阅渠道和价格')return /订阅(?:价格|渠道|费用)|套餐|\b(?:pricing|subscription|\$?\d+ plan)\b/.test(all)
  if(t==='硬件')return /硬件|\b(?:hardware|gpu|cpu|graphics card)\b/.test(all)
  return all.includes(t)
}
function preference(news,item) {
  const all = lower(item.title+' '+item.summary)
  const interest = news.settings.interests.map(lower).filter(t=>interestMatch(t,all))
  const topics = [...new Set([...interest,...topicWords(item.title).filter(x=>!genericTopic.test(x))])]
  let feedback = 0
  for (const h of news.history) {
    if (h.rating==null || h.rating===3) continue
    if (h.topics.some(x=>topics.includes(x))) feedback += h.rating-3
  }
  return {topics,feedback,interest}
}
function eventKey(item) {
  // Keep significant punctuation in version numbers and short generic release titles distinct.
  const normalized=lower(item.title).replace(/[^\p{L}\p{N}.+#]+/gu,'').slice(0,220)
  return normalized.length<4 || /^v?\d+(?:\.\d+)*$/.test(normalized) ? item.url : normalized
}

export async function collect(news,sites,fetchItems,{manual=false,now=Date.now(),charts,eligible=()=>false,full=false,preview=false,progress=()=>{}}={}) {
  const schedule = plan(news,now)
  if (!manual && !schedule.daily && !schedule.instant) return {changed:false,delivered:[]}
  const daily = manual || schedule.daily, instant = manual || schedule.instant
  const subs = news.subscriptions.filter(s=>s.enabled && (s.mode==='daily'?daily:instant))
  const active = sites.filter(s=>s.enabled), defaults = active.filter(s=>supportsFeed(s))
  const jobs = new Map(), errors=[], filtered=[]
  const blocked=x=>(news.settings.blacklist||[]).find(word=>lower([x.name,x.title,x.summary,x.siteId,URL.parse(x.url)?.hostname].filter(Boolean).join(' ')).includes(lower(word)))
  const planRows=rotation(active,news,now),byId=new Map(active.map(s=>[s.id,s]))
  let picks=[]
  function job(site,sub,row,lead) {
    const query = row?.query??(supportsFeed(site) ? '' : terms(sub).groups[0]?.[0] || '')
    const key=JSON.stringify([site.id,query,!!lead])
    if (!jobs.has(key)) jobs.set(key,{site,query,subs:[],daily:false,lead,reason:row?.reason||'主动订阅'})
    if (sub) jobs.get(key).subs.push(sub)
    else jobs.get(key).daily=true
  }
  if (daily) {
    let chart={rows:[],errors:[]}
    if(charts)try{chart=await charts(active)}catch{chart.errors.push('热榜加载失败')}
    picks=leads(chart.rows.filter(x=>!blocked(x)),news.settings.interests)
    errors.push(...chart.errors)
    news.radar={at:now,boards:[...new Set(chart.rows.map(r=>r.name))],count:chart.rows.length,picks,errors:chart.errors,searches:[]}
    for(const row of planRows)if(full||row.selected)job(row.site,null,row)
    if (!active.length) errors.push('日报没有已启用的来源')
  }
  for (const sub of subs) {
    if (sub.sources.length) {
      for(const id of sub.sources) {
        const site=active.find(s=>s.id===id)
        if (site) job(site,sub)
        else errors.push(`订阅「${sub.name}」的来源已停用或移除`)
      }
    } else if(defaults.length) defaults.forEach(s=>job(s,sub))
    else errors.push(`订阅「${sub.name}」没有可检索来源`)
  }
  if(daily)for(const {site,query,lead} of targets(picks,active,eligible,news.coverage))job(site,null,{query,reason:'榜单追查 · '+query},lead)
  const cache=[], candidates=new Map(), aliases=new Map()
  let successful=0
  const tasks=[...jobs.values()].sort((a,b)=>Number(!!b.subs.length)-Number(!!a.subs.length))
  async function worker(queue) {
    while (queue.length) {
      const task=queue.shift()
      try { task.batch=await fetchItems(task.site,task.query,!!task.lead) }
      catch(e) { if(e?.name==='AbortError')throw e; task.failed=true }
      progress(task.site.name,tasks.length)
    }
  }
  const feeds=tasks.filter(t=>supportsFeed(t.site))
  await Promise.all(Array.from({length:Math.min(feeds.length,4)},()=>worker(feeds)))
  await worker(tasks.filter(t=>!supportsFeed(t.site)))
  const coverage=new Map((news.coverage||[]).filter(x=>byId.has(x.id)).map(x=>[x.id,x])),checked=new Set()
  if(daily&&!preview)for(const site of active){
    const items=news.cache.filter(x=>x.pendingDaily&&x.siteId===site.id&&now-x.published<=2*day).map(x=>({...x,body:x.summary}))
    if(items.length)tasks.push({site,batch:{items,skipped:true,cached:true},daily:true,subs:subs.filter(s=>s.sources.length?s.sources.includes(site.id):supportsFeed(site))})
  }
  for (const {site,batch,failed,subs:targets,daily:forDaily,reason,lead,query} of tasks) {
    const articles=(Array.isArray(batch?.items)?batch.items:[]).map(i=>article(i,site,now)).filter(Boolean)
    const fresh=articles.filter(x=>now-x.published<=2*day)
    const problem=failed?'检索失败':batch?.error||(!Array.isArray(batch?.items)?'响应异常':batch.items.length&&!articles.length?'正文或日期不完整':'')
    if(lead)news.radar.searches.push({name:site.name,query,count:fresh.length,error:problem})
    if(!batch?.skipped){
     const prev=coverage.get(site.id)||{},again=checked.has(site.id)
     const ok=!!articles.length||!problem||!!(again&&prev.ok)
     coverage.set(site.id,{id:site.id,at:now,attempts:(prev.attempts||0)+(again?0:1),failures:ok?0:(prev.failures||0)+(again?0:1),ok,reason:again?prev.reason+' / '+reason:reason,error:[again&&prev.error,problem].filter(Boolean).join(' · '),read:(again?prev.read:0)+articles.length,fresh:(again?prev.fresh:0)+fresh.length,selected:0,lastRead:articles.length?now:prev.lastRead,lastSelected:prev.lastSelected})
     checked.add(site.id)
    }
    if (failed) { errors.push(`${site.name} · 检索失败`); continue }
    if (!Array.isArray(batch?.items)) {errors.push(`${site.name} · 响应格式不完整`);continue}
    if (batch.error) errors.push(`${site.name} · ${String(batch.error).slice(0,160)}`)
    if (articles.length < batch.items.length) errors.push(`${site.name} · 已略过 ${batch.items.length-articles.length} 条缺少有效正文、日期或链接的内容`)
    if (articles.length || (!batch.error && !batch.items.length)) successful++
    for (const item of articles) {
      if(batch.cached&&cache.some(x=>x.url===item.url&&x.siteId===site.id))continue
      cache.push(preview&&forDaily?{...item,pendingDaily:true}:item)
      if (now-item.published > 2*day) continue
      const matched=targets.filter(s=>matches(item,s))
      if (!matched.length && !forDaily) continue
      const veto=blocked(item)
      if(!matched.length&&veto){filtered.push(`${item.title} · 黑名单命中「${veto}」`);continue}
      const key=eventKey(item)+'|'+item.url, id=aliases.get(item.url) || [...candidates.values()].find(x=>sameEvent(x,item))?.key || key
      aliases.set(item.url,id)
      if (!candidates.has(id)) candidates.set(id,{...item,key:id,sources:[],tags:[],daily:false})
      const entry=candidates.get(id)
      const src=evidence(item)
      if (!entry.tags.length&&(matched.length||src.role==='官方'&&evidence(entry).role!=='官方')){delete entry.discussion;Object.assign(entry,item)}
      if (!entry.sources.some(s=>s.url===item.url&&s.siteId===site.id)) entry.sources.push(src)
      entry.tags=[...new Set([...entry.tags,...matched.map(s=>s.name)])]
      entry.daily ||= forDaily
    }
  }
  news.coverage=[...coverage.values()]
  for(const g of picks){
    const hits=new Map()
    for(const x of cache)if(now-x.published<=2*day&&!blocked(x)&&related(x,[g])){
      const src=evidence(x);if(!hits.has(src.platform))hits.set(src.platform,src)
    }
    g.materials=[...hits.values()].slice(0,6)
  }
  if(daily)for(const item of candidates.values())for(const prior of news.cache){
    if(!byId.has(prior.siteId)||blocked(prior)||now-prior.published>2*day||item.sources.some(x=>x.url===prior.url))continue
    if(sameEvent(item,prior))item.sources.push(evidence(prior))
  }
  const current=new Set(cache.map(a=>a.siteId+' '+a.url))
  news.cache=[...cache,...news.cache.filter(a=>!current.has(a.siteId+' '+a.url))].slice(0,400)
  news.seen=news.seen.filter(s=>now-s.at<7*day)
  const urls=new Map(news.seen.flatMap(x=>x.urls.map(u=>[u,x.id]))), keys=new Map(news.seen.map(x=>[x.key,x.id]))
  const prior=new Map(news.history.map(item=>[item.id,item]))
  const ranked=[]
  for (const item of candidates.values()) {
    const {topics,feedback,interest}=preference(news,item)
    if (item.tags.length && news.settings.filterLow && feedback<0) {
      filtered.push(`${item.title} · ${item.tags.join('、')} · 同主题低分反馈`)
      continue
    }
    const seenId=keys.get(item.key) || item.sources.map(s=>urls.get(s.url)).find(Boolean)||news.history.find(x=>now-x.published<=2*day&&sameEvent(x,item))?.id
    if (seenId) {
      // An instant alert may later match the daily report or another subscription.
      const old=prior.get(seenId)
      if (old) {
        old.tags=[...new Set([...old.tags,...item.tags])]
        for(const s of item.sources)if(!old.sources.some(x=>x.siteId===s.siteId && x.url===s.url))old.sources.push(s)
        const record=news.seen.find(x=>x.id===seenId)
        if(record)record.urls=[...new Set(old.sources.map(s=>s.url))]
        if(old.sources.length>1)old.comparison=compareSources(old.sources)
      }
      continue
    }
    item.topics=topics
    const domain=new URL(item.url).hostname, hn=domain==='news.ycombinator.com', d=item.discussion
    const official=['openai.com','anthropic.com','deepseek.com','github.blog','blog.github.com','blog.google'].some(x=>domain===x||domain.endsWith('.'+x))
    const points=d?.points, comments=d?.comments
    const activeThread=comments>=10||points>=30&&comments>=3
    const lead=related(item,picks)
    const multi=lead?.rows.length>1
    if(!item.tags.length&&hn&&!activeThread&&!multi){
      filtered.push(`${item.title} · HN 讨论不足或数据缺失，未进入日报`);continue
    }
    if(!item.tags.length&&/盲盒|限时抢购|包邮|优惠券|sponsored post/i.test(item.title+' '+item.summary.slice(0,140))){
      filtered.push(`${item.title} · 疑似促销内容`);continue
    }
    const heat=hn&&activeThread?Math.min(1.25,Math.log1p(Math.max(0,points||0)+comments*2)/6):0
    item.score=interest.length*2+Math.max(-6,Math.min(6,feedback))+(item.published-now)/(2*day)+heat+(official?1.5:0)
    item.reason=[item.tags.length?'订阅 · '+item.tags.join('、'):'',interest.length?'关注 · '+interest.join('、'):'',feedback>0?'同主题高分':feedback<0?'同主题低分，已降低推荐顺序':'',official?'官方一手发布':'',hn&&activeThread?`入选时 HN ${points??'未知'} 分、${comments} 条评论`:''].filter(Boolean).join(' / ') || '近 48 小时来源更新，未取得互动指标'
    const specialty=topical(item,byId.get(item.siteId),news.settings.interests)
    const hot=multi||activeThread||lead?.rows.some(r=>r.rank<=10)
    item.tier=item.tags.length?4:hot?3:specialty||interest.length||feedback>0?2:1
    item.layer=['','跨领域探索','兴趣匹配','热门话题','主动订阅'][item.tier]
    if(item.tier===1){
      const recent=news.history.slice(0,30)
      const priorTopics=new Set(recent.flatMap(h=>h.topics||[]))
      const uncommon=!recent.some(h=>h.siteId===item.siteId),novel=topics.length&&!topics.some(x=>priorTopics.has(x))
      if(uncommon)item.score+=0.8
      if(novel)item.score+=0.5
      item.reason+=uncommon?' / 近 30 条未出现的来源':novel?' / 近 30 条未覆盖的关键词':' / 关注范围外的补充'
    }
    item.popularity=(multi?10+lead.rows.length:0)+(lead?1/Math.max(1,Math.min(...lead.rows.map(r=>r.rank))):0)+heat
    if(specialty){item.score+=0.8;item.reason+=` / 专题匹配 · ${specialty}`}
    if(lead){item.lead=lead;item.score+=lead.rows.length>1?1.2:0.35;item.reason+=` / ${lead.rows.length} 个平台上榜线索 · ${lead.query}`}
    if(item.sources.length>1){
      item.comparison=compareSources(item.sources)
      if(new Set(item.sources.map(s=>s.platform)).size>1&&!/重复|冲突/.test(item.comparison)){item.score+=1;item.reason+=' / 多平台正文可对照'}
    }
    ranked.push(item)
  }
  ranked.sort((a,b)=>b.tier-a.tier||(a.tier===3?b.popularity-a.popularity:0)||b.score-a.score||b.published-a.published)
  const delivered=[]
  let count=0,explore=0
  const explored=new Set()
  for(const item of ranked) {
    if(item.tier===1&&news.settings.interests.length&&(explore>=Math.ceil(news.settings.limit/5)||explored.has(item.siteId)))continue
    if(!item.tags.length&&item.discussion&&delivered.filter(x=>x.discussion&&!x.tags.length).length>=Math.ceil(news.settings.limit/3)){
      filtered.push(`${item.title} · HN 已达日报名额上限`);continue
    }
    if (!item.tags.length && (!item.daily || count++>=news.settings.limit)) continue
    if(item.tier===1){explore++;explored.add(item.siteId)}
    const id=randomUUID()
    if(!preview)news.seen.push({id,at:now,key:item.key,urls:item.sources.map(s=>s.url)})
    delivered.push({...item,id,deliveredAt:now,rating:null})
  }
  if(!preview)news.history=[...delivered,...news.history].slice(0,1000)
  if(!preview)for(const item of delivered)for(const id of new Set(item.sources.map(s=>s.siteId)))if(coverage.has(id)){const row=coverage.get(id);row.selected++;row.lastSelected=now}
  const report={at:now,attempted:checked.size,enabled:active.length,read:news.coverage.filter(x=>checked.has(x.id)&&x.read).length,fresh:news.coverage.filter(x=>checked.has(x.id)&&x.fresh).length,covered:news.coverage.length,errors,filtered}
  if(preview){news.lastScan={...report,candidates:delivered.length};return {changed:true,delivered:[]}}
  const status=!successful?'全部检索失败':errors.length?'部分来源不可用':delivered.length?'已送达':'暂无新增'
  news.lastRun={...report,status,count:delivered.length}
  if (schedule.daily) news.lastDay=clock(news.settings.zone)(now).date
  if (instant) news.lastInstant=now
  updateNext(news,now)
  return {changed:true,delivered}
}
