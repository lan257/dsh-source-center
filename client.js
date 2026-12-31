window.__ModuleLoader__.load({id:'@dsh-local/view-35a46844-b9d8-4a8c-b4ce-d73807301554',factory(require){
 const R=require('react'),h=R.createElement,S=R.useState,key='@dsh-local/view-35a46844-b9d8-4a8c-b4ce-d73807301554:center'
 const css=`.sc35{height:100%;min-height:0;overflow:auto;container-type:inline-size;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);font-size:14px;line-height:1.55;--line:var(--dsw-alias-border-l1);--blue:var(--dsw-alias-brand-primary);--sub:var(--dsw-alias-label-secondary);--layer:var(--dsw-alias-bg-layer-1)}
 .sc35 *{box-sizing:border-box}.sc35 .sheet{max-width:1180px;padding:28px clamp(14px,4cqw,48px) 80px;margin:auto}.sc35 .row{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.sc35 .fill{flex:1;min-width:0}.sc35 h2,.sc35 h3{margin:0;font-weight:600}.sc35 h2{font-size:23px;letter-spacing:.02em}.sc35 h3{font-size:16px}.sc35 small,.sc35 .sub{display:block;color:var(--sub);font-size:12px;overflow-wrap:anywhere}.sc35 .tabs{display:flex;overflow:auto;gap:16px;border-bottom:1px solid var(--line);margin:18px 0}.sc35 button,.sc35 input,.sc35 select{font:inherit;font-size:13px;color:inherit;background:var(--layer);border:1px solid var(--line);border-radius:8px;padding:7px 11px;max-width:100%;min-width:0}.sc35 button{cursor:pointer;white-space:nowrap}.sc35 button:hover:not(:disabled),.sc35 button.on{color:var(--blue);background:color-mix(in srgb,var(--blue) 9%,transparent);border-color:color-mix(in srgb,var(--blue) 35%,transparent)}.sc35 button:disabled{opacity:.46;cursor:default}.sc35 .tabs button{border:0;border-radius:0;border-bottom:2px solid transparent;background:transparent;padding:8px 2px}.sc35 .tabs button.on{border-bottom-color:var(--blue)}.sc35 .box{padding:16px;border:1px solid var(--line);border-radius:13px;margin:14px 0;background:var(--layer)}.sc35 .box>*+*{margin-top:12px}.sc35 .stats{display:flex;flex-wrap:wrap;gap:7px;margin:16px 0}.sc35 .stats button{padding:6px 10px;border-radius:20px}.sc35 .site{display:grid;grid-template-columns:minmax(150px,1.2fr) minmax(130px,1fr) minmax(150px,1fr) auto;align-items:center;gap:14px;padding:16px 3px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}.sc35 .site button{padding:5px 9px}.sc35 .off{opacity:.65}.sc35 .ok{color:var(--dsw-alias-state-success-primary)}.sc35 .bad{color:var(--dsw-alias-state-error-primary)}.sc35 .warn{color:var(--dsw-alias-state-warn-primary)}.sc35 .brand{color:var(--blue)}.sc35 .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(195px,100%),1fr));gap:12px}.sc35 label{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.sc35 label input:not([type=checkbox]){width:100%}.sc35 progress{width:100%;accent-color:var(--blue)}.sc35 .msg{position:sticky;top:0;z-index:1;background:var(--layer);padding:10px 0;overflow-wrap:anywhere}.sc35 .empty{text-align:center;padding:48px 0;color:var(--sub)}@container(max-width:900px){.sc35 .site{grid-template-columns:1fr 1fr}}@container(max-width:460px){.sc35 .site{grid-template-columns:1fr}.sc35 .fill{flex-basis:100%}.sc35 .sheet{padding-top:14px}}`
 const box=(className,...kids)=>h('div',{className},...kids),row=(...a)=>box('row',...a),sub=(...a)=>h('small',null,...a),title=x=>h('h3',null,x)
 const opts=(values,value,set)=>h('select',{value,onChange:e=>set(e.target.value)},values.map(([v,l])=>h('option',{key:v,value:v},l)))
 const input=(value,set,placeholder)=>h('input',{value,placeholder,'aria-label':placeholder,onChange:e=>set(e.target.value)})
 const check=(label,checked,set)=>h('label',null,h('input',{type:'checkbox',checked,onChange:e=>set(e.target.checked)}),label)
 const labels=['低','普通','高'],states=['可查询','仅列表可读','无匹配','需登录','权限不足','待确认','待验证','待检测','检测失败']
 const sourceCss=`
 .sc35 .tabs{flex-wrap:wrap;gap:2px 18px;overflow:visible}.sc35 .tabs button{flex:none}
 .sc35 .source-list{margin-top:16px}.sc35 .source{padding:15px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
 .sc35 .source-line{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr) auto;gap:14px;align-items:center}
 .sc35 .source strong{font-size:15px}.sc35 .source small{margin-top:2px}.sc35 .source-line button{padding:5px 9px}
 .sc35 .source details{margin-top:10px}.sc35 .source summary{cursor:pointer;color:var(--blue);font-size:13px;width:fit-content}
 .sc35 .source a{color:var(--blue);text-decoration:underline;text-underline-offset:3px}.sc35 .source .box{margin-bottom:0}
 .sc35 .source-meta{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(265px,100%),1fr))}
 .sc35 .source-meta>div{min-width:0}.sc35 .source-meta>div>*+*{margin-top:7px}.sc35 .source-meta h3{font-size:14px}
 .sc35 .source-tag{color:var(--sub);font-size:12px;border:1px solid var(--line);border-radius:6px;padding:1px 6px}
 .sc35 .source-fields input:not([type=checkbox]){display:block;width:100%;margin-top:4px}.sc35 .source-fields label{display:block}
 .sc35 .source-tools input{flex:1 1 190px}.sc35 .source-tools select{max-width:190px}.sc35 .source-form{padding-top:10px;border-top:1px solid var(--line)}
 .sc35 .source-form>*+*{margin-top:9px}.sc35 .source-form input:not([type=checkbox]){flex:1 1 200px}
 .sc35 .source-message{position:sticky;top:0;z-index:1;background:var(--dsw-alias-bg-base)}
 .sc35 .source-group{padding:13px 0;border-bottom:1px solid var(--line)}.sc35 .source-group:last-child{border-bottom:0}
 .sc35 button:focus-visible,.sc35 summary:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
 @container(max-width:830px){.sc35 .source-line{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.sc35 .source-line>.row{grid-column:1/-1}}
 @container(max-width:480px){.sc35 .source-line{grid-template-columns:minmax(0,1fr);gap:7px}.sc35 .tabs{gap:2px 12px}.sc35 .source-tools select{max-width:100%}}
 `
 const split=x=>x.split(/[,，、\n]/).map(s=>s.trim()).filter(Boolean)
 async function call(op,p,signal){const result=await fetch('/api/sources-35a46844',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json','x-source-center':'1'},cache:'no-store',body:JSON.stringify({op,p}),signal});if(!result.headers.get('content-type')?.includes('json'))throw Error(`DSH 接口不可用 (${result.status})`);return result.json()}
 function useAlerts(){
 R.useEffect(()=>{
  const key='sources-35a46844:notification', controller=new AbortController()
  let checking=false
  async function poll(){
   if(checking||controller.signal.aborted||window.Notification?.permission!=='granted')return
   checking=true
   try{
    const {alert}=await call('alerts',{},controller.signal)
    if(!alert||controller.signal.aborted||Date.now()-alert.at>3600000||Number(localStorage.getItem(key))>=alert.at)return
    let item,source
    try{const url=new URL(alert.url);if(url.protocol==='https:'&&!url.username&&!url.password)source=url}catch{}
    const headline=String(alert.title||'信息源中心').slice(0,90)
    const body=[String(alert.summary||'中文摘要尚未生成，请到新闻面板查看。').slice(0,200),source?.hostname,alert.count>1?`另有 ${alert.count-1} 条新闻`:null].filter(Boolean).join(' · ')
    const failed=()=>window.dispatchEvent(new Event('source-center:notify-failure'))
    try{item=new Notification(headline,{body,tag:key+alert.at})}catch{failed();return}
    item.onerror=failed
    item.onclick=()=>{if(source)window.open(source.href,'_blank','noopener,noreferrer');else window.focus();item.close()}
    localStorage.setItem(key,String(alert.at))
   }catch{}finally{checking=false}
  }
  poll();const id=setInterval(poll,30000)
  return()=>{controller.abort();clearInterval(id)}
 },[])
}

// Inlined inside the source-center Client factory. No host state is mutated here.
function News({d,run,locked,tab}){
 const news=d.news||{}, cfg=news.settings||{}, last=news.lastRun
 const [draft,edit]=S(null), [prefs,configure]=S(null), [preview,showPreview]=S(null)
 const [confirm,ask]=S(null), [filter,select]=S('all'), [q,search]=S(''), [page,more]=S(1)
 const [notice,notify]=S(''), [requesting,wait]=S(false), [find,findSource]=S('')
 const editor=R.useRef(null)
 const [catalog,setCatalog]=S(null),[modelDraft,editModels]=S(null),[revision,reload]=S(0)
 R.useEffect(()=>{
  if(tab!=='settings')return
  const c=new AbortController();setCatalog(null)
  call('models',{},c.signal).then(r=>{if(!c.signal.aborted)setCatalog(r.result||{failed:true})}).catch(()=>{if(!c.signal.aborted)setCatalog({failed:true})})
  return()=>c.abort()
 },[tab,revision])
 R.useEffect(()=>{if(draft&&tab==='subscriptions')editor.current?.scrollIntoView({block:'nearest'})},[tab,draft?.id,!!draft])
 const [deliveryWarning,setWarning]=S('')
  R.useEffect(()=>{const report=()=>setWarning('浏览器通知未能送达，请在新闻面板查看。');window.addEventListener('source-center:notify-failure',report);return()=>window.removeEventListener('source-center:notify-failure',report)},[])
  const busy=locked||requesting
 const btn=(text,click,cls='',off=false,extra={})=>h('button',{type:'button',className:cls,onClick:click,disabled:busy||off,...extra},text)
 const field=(name,control,help)=>h('label',{className:'nf-field'},h('span',null,name),control,help&&sub(help))
 const text=(v,set,placeholder,maxLength=200)=>h('input',{value:v??'',placeholder,maxLength,disabled:busy,onChange:e=>set(e.target.value)})
 const splitWords=value=>[...new Set(String(value||'').split(/[,，、\n]/).map(x=>x.trim()).filter(Boolean))]
 const fmt=(value,zone=cfg.zone)=>{if(!value)return '—';try{return new Intl.DateTimeFormat('zh-CN',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(value))}catch{return '—'}}
 const link=(href,label,key)=>{try{const u=new URL(href);if(u.protocol==='https:'&&!u.username&&!u.password)return h('a',{key,href:u.href,target:'_blank',rel:'noopener noreferrer'},label)}catch{}return h('span',{key},label)}
 const act=(action,args={},done)=>run('news',{action,...args},done)
 const badge=(s,key)=>h('span',{key,className:'nf-badge'},s)
 const css=`.sc35 .nf{overflow-wrap:anywhere}.sc35 .nf a{color:var(--blue);text-decoration:none}.sc35 .nf a:hover{text-decoration:underline}.sc35 .nf .nf-title a{color:inherit}.sc35 .nf .nf-title{font-size:17px;line-height:1.45;margin:8px 0}.sc35 .nf .nf-field{display:flex;flex-direction:column;align-items:stretch;gap:5px;min-width:0}.sc35 .nf .nf-field>span{font-weight:500;font-size:13px}.sc35 .nf .nf-field input,.sc35 .nf .nf-field select{width:100%}.sc35 .nf .nf-badge{font-size:12px;border-radius:5px;background:color-mix(in srgb,var(--blue) 9%,transparent);color:var(--blue);padding:2px 7px}.sc35 .nf .nf-news{border-bottom:1px solid var(--line);padding:20px 2px}.sc35 .nf .nf-summary{margin:8px 0 11px;white-space:pre-line;line-height:1.7}.sc35 .nf .nf-news .row{gap:7px}.sc35 .nf .nf-rate button{padding:3px 7px;min-height:29px}.sc35 .nf .nf-rate{display:flex;flex-wrap:wrap;align-items:center;gap:4px}.sc35 .nf .nf-checks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(216px,100%),1fr));gap:6px;max-height:205px;overflow:auto;padding:8px 0}.sc35 .nf .nf-checks label{min-width:0;display:flex;align-items:center;gap:6px}.sc35 .nf summary{cursor:pointer;font-size:13px}.sc35 .nf .nf-hit{padding:9px 0;border-bottom:1px solid var(--line)}.sc35 .nf .nf-help{margin:8px 0}.sc35 .nf .nf-bar{padding:10px 0}.sc35 .nf fieldset{border:0;margin:0;min-width:0;padding:0}.sc35 .nf .nf-time{font-variant-numeric:tabular-nums}.sc35 .nf .nf-sub{font-size:13px;color:var(--sub)}.sc35 .nf .nf-stack>*+*{margin-top:14px}`
 const wrap=(...children)=>box('nf',h('style',null,css),...children)
 if(!news.settings)return wrap(box('empty','新闻数据暂不可用。',btn('重新载入',()=>run())))
 const subscriptions=news.subscriptions||[], sites=d.sites||[], history=news.history||[]
 const schedule=cfg.enabled?`下次日报 ${fmt(news.nextAt)} · ${cfg.zone}`:'自动推送已关闭，可在推送设置中开启'
 const diagnostics=(label,items)=>items?.length?h('details',null,h('summary',null,`${label} · ${items.length}`),h('ul',null,items.map((item,i)=>h('li',{key:i},String(item))))):null
 function rating(item){
  const stars=cfg.rating!=='binary', values=stars?[1,2,3,4,5]:[1,5]
  const rate=rating=>act('rate',{id:item.id,rating})
  return h('div',{className:'nf-rate',role:'group','aria-label':'评价这条新闻'},sub(item.rating?`已评 ${item.rating}/5`:'评分'),...values.map(value=>{
   const label=stars?`${value} 分`:value===5?'喜欢':'不喜欢'
   return btn(stars?(value<=item.rating?'★':'☆'):label,()=>rate(value),item.rating===value?'on':value<=item.rating?'brand':'',false,{key:value,title:label,'aria-label':label,'aria-pressed':item.rating===value})
  }),item.rating!=null&&btn('撤销',()=>rate(null)))
 }
 function thread(item){
  const d=item.discussion
  if(!d)return sub(item.siteId==='news.ycombinator.com'?'尚未取得 HN 互动数据':'未采集该来源的互动数据，社区走向未知')
  const signed=n=>n>0?'+'+n:String(n)
  return box('nf-help',row(badge(`HN ${d.points??'未知'} 分`),badge(`${d.comments??'未知'} 条${d.commentsSource==='tree'?'可见':''}评论`),sub('截至 ',fmt(d.at)),d.author&&link('https://news.ycombinator.com/user?id='+encodeURIComponent(d.author),'发帖账号 '+d.author+' ↗')),
   sub('账号身份未核实 · ',d.delta?`较 ${fmt(d.delta.since)} 得分 ${signed(d.delta.points)}，可见评论 ${signed(d.delta.comments)}`:'首次采样，暂无热度变化对照'),
   d.overview?box('nf-summary',h('strong',null,`讨论走向 · 抽样 ${d.sampleCount} 位非贴主用户`),sub(d.overviewAt?`生成于 ${fmt(d.overviewAt)}`:'历史概览'),h('div',null,d.overview),row(...(d.refs||[]).map((id,i)=>link('https://news.ycombinator.com/item?id='+id,`评论 ${i+1} ↗`,id)))):sub(d.sampleCount==null?'尚未取得评论样本':d.sampleCount<3?`仅 ${d.sampleCount} 条有效样本，无法判断讨论走向`:'评论概览暂缺'))
 }
 function materials(rows=[]){return rows.map((s,i)=>h('div',{key:s.url+i,className:'nf-hit'},row(badge(s.role||'原文'),link(s.url,`${s.name} · ${s.title||'查看原文'} ↗`),sub(fmt(s.published))),s.excerpt&&sub(s.excerpt)))}
 function topic(g){return h('details',{key:g.query,className:'nf-hit'},h('summary',null,`${g.query} · ${g.rows.length} 个平台上榜 · ${g.materials?.length||0} 个平台取得相关正文`),
  ...g.rows.map(x=>h('div',{className:'nf-help',key:x.url},row(badge(`${x.chart} #${x.rank}`),sub(x.metric)),link(x.url,x.title+' ↗'))),
  sub('各榜统计范围不同。同主题材料可能涉及不同事件，请逐条核对。'),...materials(g.materials))}
 function coverage(){
  const rows=news.rotation||[],r=news.radar,scan=news.lastScan
  return box('box',row(box('fill',title('热榜与采集覆盖'),sub(`已尝试 ${rows.filter(x=>x.last).length}/${rows.length} 个来源 · ${rows.filter(x=>x.last?.lastRead).length} 个取得过有效正文`)),btn(d.busy==='scan'?'全量检查中…':'全量试采',()=>run('scan',{}),'',false,{title:'逐个检查所有已启用来源，使用 ego 访问公开页面，可能需要数分钟。不发送推送，不调用模型。'})),
    ['collect','scan'].includes(d.busy)&&sub(d.progress?.total?`已处理 ${d.progress.done}/${d.progress.total} 项 · ${d.progress.name}`:'正在读取榜单和公开来源…'),
    sub('每日检查公开订阅源，另轮查最多 6 个来源，再按热榜定向查询最多 3 次。轮查间隔为目标值，受运行时间和队列影响。试采不推送、不调用模型，近期正文可参与下次日报。'),
    last?.attempted!=null&&sub(`最近检索尝试 ${last.attempted}/${last.enabled} 个来源 · ${last.read} 个取得正文 · ${last.fresh} 个有近期正文 · 送达 ${last.count} 条`),
    r&&h('details',null,h('summary',null,`${fmt(r.at)} · ${r.boards.length} 个榜单 · ${r.count} 条线索 · ${r.picks.length} 个专题`),sub(r.boards.join('、')),...r.picks.map(topic),...r.searches.map((x,i)=>h('div',{key:i},sub(`${x.name} · ${x.query} · ${x.error||x.count+' 条近期正文'}`))),diagnostics('榜单异常',r.errors)),
    scan&&h('details',null,h('summary',null,`上次试采 ${fmt(scan.at)} · ${scan.attempted}/${scan.enabled} 个来源 · ${scan.fresh} 个有近期正文`),diagnostics('试采异常',scan.errors)),
    h('details',null,h('summary',null,'逐站查看最近采集、入选和轮查计划'),...rows.map(x=>h('div',{className:'nf-hit',key:x.id},row(h('strong',null,x.name),badge(x.selected?'下轮候选':`目标间隔 ${x.days} 天`),sub(x.reason)),x.last?sub(`上次 ${fmt(x.last.at)} · 正文 ${x.last.read} 条 · 48 小时内 ${x.last.fresh} 条 · 最近入选 ${fmt(x.last.lastSelected)} · ${x.last.error||'检索正常'}`):sub('尚无新闻采集记录')))))
 }
 if(tab==='feed'){
    const pending=d.models?.summary==='off'?0:history.filter(item=>!item.zhSummary||!item.zhTitle).length
   const filtered=history.filter(item=>(filter==='all'||(filter==='sub'?item.tags?.length:item.rating!=null))&&[item.zhTitle,item.zhSummary,item.title,item.summary,...(item.tags||[]),...(item.sources||[]).map(x=>x.name)].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
  const entries=filtered.slice(0,page*15)
  return wrap(row(box('fill',title('新闻推荐'),sub(schedule),cfg.channel==='notification'&&(deliveryWarning||window.Notification?.permission!=='granted')&&sub(deliveryWarning||'浏览器未授权通知，请在新闻面板查看。')),btn('刷新记录',()=>run()),btn(d.busy==='collect'?'检索中…':'立即检索',()=>run('collect',{}),'on',false,{title:'立即检索日报和全部启用的订阅'})),
    box('nf-help',sub('每日推荐和订阅均检索近 48 小时的内容。手动检索将同时检查日报和已启用的订阅。'),
     row(box('fill',sub('标题、正文摘录和 HN 公开评论样本交给已配置模型总结，消耗模型额度。讨论走向只代表抽样评论，得分不等于赞同率。')),btn(d.busy==='discussion'?'正在更新…':'更新 HN 热度和讨论',()=>run('discussion',{}),'',false,{title:'刷新最近 30 个 HN 帖子，不重复推送'}),pending>0&&btn(d.busy==='translate'?'正在生成…':`补全中文摘要 · ${Math.min(10,pending)} 条`,()=>run('translate',{}),'',false,{title:'按送达时间补全最近 10 条缺少中文摘要的新闻'})),
     sub('订阅优先，过滤黑名单后，依次推荐热门话题、兴趣内容和跨领域探索。HN 普通单平台帖子须有至少 10 条评论，或至少 30 分且有 3 条评论。')),
   coverage(),
   last&&box('box',row(box('fill',h('strong',null,last.status||'最近检索'),sub(fmt(last.at),' · ',cfg.zone)),badge(`送达 ${last.count??0} 条`)),diagnostics('检索异常',last.errors),diagnostics('查看过滤理由',last.filtered)),
   row(...[['all','全部'],['sub','订阅命中'],['rated','已评分']].map(([id,label])=>btn(label,()=>{select(id);more(1)},id===filter?'on':'',false,{key:id,'aria-pressed':id===filter})),box('fill'),h('input',{type:'search',placeholder:'查找已送达的新闻','aria-label':'查找已送达的新闻',value:q,onChange:e=>{search(e.target.value);more(1)}})),
   !entries.length&&box('empty',history.length?'没有符合条件的新闻':'暂无已送达的新闻，可立即检索或先添加订阅。'),
   entries.map(item=>h('article',{className:'nf-news',key:item.id},
    row(item.layer&&badge(item.layer),...(item.tags||[]).map((tag,i)=>badge(tag,i)),sub(item.published?`发布 ${fmt(item.published)}`:'发布时间未知'),sub(`送达 ${fmt(item.deliveredAt)}`)),
    h('h3',{className:'nf-title'},link(item.url,item.zhTitle||item.title)),
    item.zhSummary?box('nf-summary',item.zhSummary):box('nf-help',sub(d.models?.summary==='off'?'中文摘要已关闭，可展开原文摘录。':item.summary?'中文摘要尚未生成，可使用页面上方的「补全中文摘要」。':'未取得正文，暂无法生成中文摘要。')),
    box('nf-help',h('strong',null,'为什么推荐 · '),item.reason==='近期更新'?'旧版按发布时间入选，未参考评论、得分或作者身份':item.reason),
    item.comparison&&h('details',{className:'nf-help'},h('summary',null,item.comparison),...materials(item.sources)),
    item.lead&&topic(item.lead),thread(item),
    h('details',{className:'nf-help'},h('summary',null,'原文标题与摘录'),h('strong',null,item.title),item.summary&&box('nf-summary',item.summary)),
    row(link(item.url,`阅读原文 ↗ · ${(item.sources||[]).find(x=>x.url===item.url)?.name||item.name||'来源网站'}`),...(item.sources||[]).filter(x=>x.url!==item.url).map((x,i)=>link(x.url,`另见 ${x.name} ↗`,i)),box('fill'),rating(item)),
    )),
   entries.length<filtered.length&&box('nf-bar',btn(`查看更多 · 还有 ${filtered.length-entries.length} 条`,()=>more(page+1))))
 }
 if(tab==='subscriptions'){
  const sourceName=id=>{const s=sites.find(x=>x.id===id);return s?[s.name,s.community].filter(Boolean).join(' / '):'已移除的来源'}
  const start=s=>{edit(s===null?null:s?{id:s.id,name:s.name,query:s.query||'',exclude:(s.exclude||[]).join('，'),sources:s.sources||[],mode:s.mode,enabled:s.enabled}:{name:'',query:'',exclude:'',sources:[],mode:'daily',enabled:true});ask(null);showPreview(null);findSource('')}
  const change=patch=>{edit({...draft,...patch});showPreview(null)}
  const enabled=sites.filter(s=>s.enabled)
  const unavailable=(draft?.sources||[]).filter(id=>!enabled.some(s=>s.id===id))
  const shown=enabled.filter(s=>[s.name,s.domain,s.community,s.category,...(s.tags||[])].join(' ').toLowerCase().includes(find.trim().toLowerCase()))
  function form(){
   const excludes=splitWords(draft.exclude), invalid=!draft.name.trim()?'请填写订阅名称':unavailable.length?'请移除已停用或不存在的来源':excludes.length>30||excludes.some(x=>x.length>60)?'最多 30 个排除词，每个不超过 60 字':''
   const args={...draft,name:draft.name.trim(),query:draft.query.trim(),exclude:excludes}
   const remove=id=>change({sources:draft.sources.filter(x=>x!==id)})
   return h('div',{className:'box',ref:editor},title(draft.id?'编辑订阅':'新增订阅'),h('fieldset',{className:'nf-stack',disabled:busy},
    box('grid',field('订阅名称',text(draft.name,name=>change({name}),'例如 开源模型发布',80)),field('送达方式',opts([['daily','随日报汇总'],['instant','发现即推']],draft.mode,mode=>change({mode})),draft.mode==='instant'?'自动推送开启后，每 15 分钟检查一次。':`${cfg.time} · ${cfg.zone}`)),
    field('检索内容',text(draft.query,query=>change({query}),'例如 DeepSeek，Qwen 只看 正式版 排除 教程',200),'匹配标题或正文摘录。空格或逗号分隔的关键词匹配任一即可，用“只看”追加必要条件。留空表示不限关键词。'),
    field('排除词',text(draft.exclude,exclude=>change({exclude}),'例如 招聘，广告',2000),'多个词用逗号分隔。排除条件优先。'),
    box('',row(h('strong',null,draft.sources.length?`限定来源 · ${draft.sources.length}/50`:'所有已启用的公开订阅源'),box('fill'),btn('清空限定',()=>change({sources:[]}), '',!draft.sources.length)),
     sub('未勾选时只检索已启用的公开订阅源。要检索其他网站或社区，请在下方单独勾选。'),
     unavailable.length>0&&row(...unavailable.map(id=>btn('移除 '+sourceName(id),()=>remove(id),'bad',false,{key:id}))),
     box('nf-help',text(find,findSource,'筛选网站或社区')),
     box('nf-checks',shown.length?shown.map(s=>h('label',{key:s.id},h('input',{type:'checkbox',checked:draft.sources.includes(s.id),disabled:!draft.sources.includes(s.id)&&draft.sources.length>=50,onChange:e=>e.target.checked?change({sources:[...draft.sources,s.id]}):remove(s.id)}),h('span',null,s.name,sub([s.domain,s.community].filter(Boolean).join('/'))))):sub('未找到匹配的启用来源'))),
    check('启用这条订阅',draft.enabled,enabled=>change({enabled})),
    invalid&&box('warn',invalid),
    row(btn('预览匹配',()=>act('preview',args,r=>showPreview(r?.data?.news?.preview||[])),'',!!invalid),box('fill'),btn('取消',()=>start(null)),btn('保存订阅',()=>act('save',args,()=>start(null)),'on',!!invalid))),
    preview!==null&&box('',title(`预览命中 ${preview.length} 条`),sub('仅使用最近检索缓存与已送达记录，未执行新的检索。'),preview.map((x,i)=>h('div',{key:i,className:'nf-hit'},link(x.url,x.title),sub(x.reason)))))
  }
  return wrap(row(box('fill',title(`我的订阅 · ${subscriptions.filter(s=>s.enabled).length} 条启用`),sub(schedule),cfg.channel==='notification'&&(deliveryWarning||window.Notification?.permission!=='granted')&&sub(deliveryWarning||'浏览器未授权通知，请在新闻面板查看。')),btn('新增订阅',()=>start(),'on',!!draft)),draft&&form(),
   !subscriptions.length&&!draft&&box('empty','添加订阅后，可按关键词和社区独立检索，不受每日推荐条数限制。'),
   subscriptions.map(s=>h('section',{className:'box',key:s.id},row(h('strong',null,s.name),badge(s.mode==='instant'?'发现即推':'随日报汇总'),!s.enabled&&sub('已暂停')),
    box('',s.query||'不限关键词',s.exclude?.length>0&&sub('排除 · ',s.exclude.join('、')),sub('来源 · ',s.sources?.length?s.sources.map(sourceName).join('、'):'所有已启用的公开订阅源')),
    confirm===s.id?row('取消此订阅？',box('fill'),btn('保留',()=>ask(null)),btn('确认取消',()=>act('remove',{id:s.id},()=>ask(null)),'bad')):row(btn('编辑',()=>start(s),'',!!draft),btn(s.enabled?'暂停':'恢复',()=>act('pause',{id:s.id,enabled:!s.enabled}),'',!!draft),box('fill'),btn('取消订阅',()=>ask(s.id),'bad',!!draft)))))
 }
 const v=prefs||{...cfg,interests:(cfg.interests||[]).join('，'),blacklist:(cfg.blacklist||[]).join('，')}
 const change=patch=>{configure({...v,...patch});notify('')}
 const topics=splitWords(v.interests)
 const models=modelDraft||d.models||{summary:'',discussion:''},usage=d.usage
 const defaultName=d.defaultModel?`${d.defaultModel.provider} · ${d.defaultModel.model}`:'未配置'
 const modelField=(key,label)=>{
  const options=[['',`跟随 DSH 默认模型（${defaultName}）`],['off','关闭 AI 处理'],...(catalog?.entries||[])]
  const val=models[key]
  if(val&&!options.some(([k])=>k===val))options.push([val,`${catalog?'当前目录未列出':'已保存'} · ${val}`])
  return field(label,opts(options,val,value=>editModels({...models,[key]:value})))
 }
 const total=s=>`${s.total.toLocaleString()} tokens · ${s.calls} 次调用${s.unknown?` · 其中 ${s.unknown} 次未上报用量`:''}`
 let invalid=''
 try{new Intl.DateTimeFormat('zh-CN',{timeZone:v.zone.trim()})}catch{invalid='时区无效，例如 Asia/Shanghai'}
 if(!v.time)invalid='请填写送达时间'
 if(!Number.isInteger(+v.limit)||+v.limit<1||+v.limit>50)invalid='每日推荐条数须为 1 到 50 的整数'
 if(topics.length>30||topics.some(x=>x.length>60))invalid='最多 30 个关注领域，每个不超过 60 字'
 const notification=typeof Notification!=='undefined'&&typeof Notification.requestPermission==='function'
 async function save(){
   const settings={...v,limit:+v.limit,zone:v.zone.trim(),interests:topics,blacklist:splitWords(v.blacklist)}
  let warning=''
  if(settings.channel==='notification'){
   wait(true)
   let permission='denied'
   try{if(notification)permission=Notification.permission==='default'?await Notification.requestPermission():Notification.permission}catch{}finally{wait(false)}
   if(permission!=='granted'){settings.channel='panel';warning='浏览器通知未获授权或不可用，已改为仅在面板送达。'}
  }
  act('settings',settings,()=>{configure(null);notify(warning||'推送设置已保存')})
 }
 return wrap(row(box('fill',title('推送设置'),sub(schedule),cfg.channel==='notification'&&(deliveryWarning||window.Notification?.permission!=='granted')&&sub(deliveryWarning||'浏览器未授权通知，请在新闻面板查看。'))),
   box('box nf-stack',row(box('fill',title('推送模型')),btn(catalog?'刷新模型列表':'读取模型中…',()=>reload(x=>x+1),'',!catalog)),
    h('fieldset',{disabled:busy},modelField('summary','新闻翻译与摘要'),modelField('discussion','HN 评论分析')),
    sub('仅用于信息源中心。关闭摘要后保留原文，关闭评论分析后仍更新热度。相同模型和评论样本复用已有概览。'),
    (catalog?.failed||catalog?.errors?.length>0)&&box('warn','部分模型目录不可用，请刷新或检查 DSH 模型设置。'),
    row(box('fill',modelDraft&&sub('模型选择尚未保存')),btn('撤销模型更改',()=>editModels(null),'',!modelDraft),btn('保存模型',()=>run('saveModels',models,()=>editModels(null)),'on',!modelDraft))),
   usage&&box('box nf-stack',title('今日已上报用量'),h('strong',null,total(usage.today)),sub(`新闻摘要 ${total(usage.summary)}　·　评论分析 ${total(usage.discussion)}`),
    sub(`按 ${cfg.zone} 统计，仅含本插件升级后最近 1,000 次调用。未上报部分不计入总量，缓存与推理不重复相加。${usage.limited?'今日记录可能已截断。':''}`),
    usage.recent.length>0&&h('details',null,h('summary',null,'最近调用明细'),...usage.recent.map((x,i)=>box('nf-hit',row(badge(x.kind==='discussion'?'评论分析':'新闻摘要'),sub(fmt(x.at)),sub(`${x.provider} · ${x.model}`)),sub(`输入 ${x.inputTokens??'未知'} · 输出 ${x.outputTokens??'未知'} · 总计 ${x.total??'未知'}${x.cacheReadTokens!=null?' · 缓存读取 '+x.cacheReadTokens:''}${x.reasoningTokens!=null?' · 推理 '+x.reasoningTokens:''}${x.finished?'':' · 未正常结束'}`))))),
   h('fieldset',{disabled:busy},box('box',title('每日推荐与订阅'),check('启用自动检索和推送',v.enabled,enabled=>change({enabled})),sub('关闭后仍可在新闻页手动检索。请保持 DSH 主机运行。生成中文摘要会将新闻标题和正文摘录发送给已配置的模型，消耗模型额度。'),
   box('grid',field('每日送达时间',h('input',{type:'time',value:v.time,onChange:e=>change({time:e.target.value})})),field('时区',text(v.zone,zone=>change({zone}),'Asia/Shanghai',80)),field('每日推荐上限',h('input',{type:'number',min:1,max:50,step:1,value:v.limit,onChange:e=>change({limit:e.target.value})}))),
   field('送达渠道',opts([['panel','仅新闻面板'],['notification','新闻面板和浏览器通知']],v.channel,channel=>change({channel})),v.channel==='notification'?'浏览器通知需要保持 DSH 页面打开。保存时将检查通知权限。':''),
   v.channel==='notification'&&(!notification||Notification.permission==='denied')&&box('warn','浏览器通知不可用，保存后仅在面板送达。')),
   box('box',title('兴趣与反馈'),field('初始关注领域',text(v.interests,interests=>change({interests}),'例如 开源，大模型，游戏',2000),'用逗号分隔，最多 30 个领域。无需授权浏览历史。'),
    field('推荐黑名单',text(v.blacklist,blacklist=>change({blacklist}),'关键词、域名或来源名称，用逗号分隔',6060),'最多 60 项，匹配原始标题、正文摘录或来源。主动订阅优先，订阅自身的排除条件仍有效。'),
    field('评分方式',opts([['stars','五星评分'],['binary','喜欢或不喜欢']],v.rating,rating=>change({rating}))),
    check('允许低分偏好过滤主动订阅',v.filterLow,filterLow=>change({filterLow})),sub(v.filterLow?'部分订阅内容可能被过滤，理由见新闻页最近检索。':'低分只影响个性化推荐，主动订阅照常送达。'))),
  invalid&&box('warn',invalid),notice&&h('div',{role:'status',className:'nf-help'},notice),
  row(box('fill',prefs&&sub('有尚未保存的更改')),btn('撤销更改',()=>{configure(null);notify('')},'',!prefs),btn(requesting?'等待通知权限…':'保存设置',save,'on',!!invalid)))
}

 return {inject:['slots','layout','locale'],apply(ctx){
 ctx.effect(()=>ctx.locale.register(key,{zh:{name:'信息源中心',back:'返回会话',sources:'信息源',login:'登录管理',ideas:'来源推荐',privacy:'历史与隐私',feed:'新闻',subscriptions:'订阅',settings:'推送设置'},en:{name:'Source center',back:'Conversation',sources:'Sources',login:'Sign-in',ideas:'Suggestions',privacy:'History & privacy',feed:'News',subscriptions:'Subscriptions',settings:'Delivery'}}),'source locale')
 const t=ctx.locale.bind(key);let selected=false,disposed=false
 function Icon({size,active}){useAlerts();R.useLayoutEffect(()=>{selected=active},[active]);return h('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:active?2.4:1.8,strokeLinecap:'round','aria-hidden':true},h('path',{d:'M4 4a16 16 0 0 1 16 16M4 10a10 10 0 0 1 10 10'}),h('circle',{cx:5,cy:19,r:1.7,fill:'currentColor'}))}
 const addr=s=>s.domain+(s.community?'/'+s.community:'')
 const stamp=ms=>ms?new Date(ms).toLocaleString():'尚未检测'
 const external=(url,label)=>{
  try{const u=new URL(url);if(u.protocol==='https:'&&!u.username&&!u.password)return h('a',{href:u.href,target:'_blank',rel:'noopener noreferrer',title:u.hostname},label+' ↗')}catch{}
  return null
 }
 function SourceDetails({site:s,run,locked}){
  const [purpose,changePurpose]=S(''),[task,setTask]=S(''),[outcome,setOutcome]=S(''),[clues,setClues]=S(''),[questionId,setQuestion]=S('')
  const r=s.research||{},records=Object.entries(s.stats||{}),c=s.capabilities||{}
  const evidence=external(s.evidence,'检测依据'),reference=external(r.evidence,'调研出处')
  const confirmPurpose=e=>{
   if(e.isTrusted&&purpose.trim())run('exception',{id:s.id,purpose:purpose.trim()},()=>changePurpose(''))
  }
  const record=()=>run('record',{id:s.id,task:task.trim(),hit:outcome==='hit',failed:outcome==='failed',clues:outcome==='hit'?split(clues):[],...(questionId.trim()?{questionId:questionId.trim()}:{})},()=>{setOutcome('');setClues('');setQuestion('')})
  return box('box',box('source-meta',
   box('',title('功能验证'),sub('目标 · ',s.target||r.purpose||'待检测'),
    row(...[['search','搜索'],['list','列表'],['body','正文']].map(([k,label])=>h('span',{key:k,className:c[k]==='通过'?'ok':c[k]==='失败'?'bad':'sub'},label+' '+(c[k]||'未测')))),
    s.detail&&box('',s.detail),sub(stamp(s.checked),' · 账号 ',s.auth||'未确认'),evidence,sub(s.plugin)),
   box('',title('来源评估'),box('',r.purpose||'暂无调研记录'),r.decision&&sub('建议 · ',r.decision),r.login&&sub('登录增益 · ',r.login),
    row(reference,r.date&&sub('核查 ',r.date)),
    ...(r.metrics||[]).map((m,i)=>h('div',{key:i},row(m.label,h('strong',null,m.value??'未知'),external(m.url,'来源')),sub([m.period,m.scope].filter(Boolean).join(' · ')))),
    sub('未披露的数据记为未知。站点流量、成员数和发帖量不能代替社区日活。'))),
   box('source-form',title('分任务命中率'),
    !records.length&&sub('尚无查询样本。记录同一类问题的结果后可比较来源。'),
    ...records.map(([name,a])=>h('div',{key:name,className:'row'},h('strong',null,name),a.queries?`${a.hits}/${a.queries} 次命中 · ${Math.round(100*a.hits/a.queries)}%`:'暂无有效查询',sub('独立线索 ',a.clues,' · 失败 ',a.failures,a.queries<3?' · 样本不足，仅供参考':''))),
    h('details',null,h('summary',null,'记录一次查询'),sub('仅记录公开问题的简短描述。查询失败不计入命中率。'),
     row(input(task,setTask,'任务，如排查部署故障'),opts([['','选择结果'],['hit','命中'],['miss','未命中'],['failed','查询失败']],outcome,setOutcome)),
     outcome==='hit'&&row(input(questionId,setQuestion,'问题编号（同一问题用相同编号）'),input(clues,setClues,'独立线索，用逗号分隔')),
     h('button',{type:'button',onClick:record,disabled:locked||!s.enabled||!task.trim()||!outcome},'记录结果'))),
   (s.exception||s.status==='仅列表可读'||(c.list==='通过'&&c.body!=='通过'))&&box('source-form',title('无正文时的例外'),
    sub('仅在你明确指定的用途下认可列表信息。其他用途仍需读取正文。'),
    s.exception?row('已认可 · ',s.exception,h('button',{type:'button',disabled:locked,onClick:()=>run('exception',{id:s.id,purpose:''})},'撤销例外')):
     row(input(purpose,changePurpose,'用途，如只跟踪版本号和链接'),h('button',{type:'button',disabled:locked||!purpose.trim(),onClick:confirmPurpose},'仅认可该用途'))))
 }
 function Page(){
 const [d,set]=S(null),[tab,T]=S(0),[busy,B]=S(false),[msg,M]=S(''),[err,E]=S(''),[q,Q]=S(''),[cat,C]=S(''),[status,F]=S(''),[draft,D]=S(null),[confirm,K]=S(false),[prefs,P]=S(null)
 const seq=R.useRef(0),top=R.useRef(),editor=R.useRef()
  const [kind,setKind]=S(''),[order,setOrder]=S('')
  const [question,setQuestion]=S(''),[word,setWord]=S(''),[answer,setAnswer]=S(null)
 async function run(op='list',p={},after){
  const n=++seq.current;B(true);E('');M('')
  try{
   const r=await call(op,p)
   if(n!==seq.current||disposed)return {error:'请求已结束'}
   if(r.data)set(r.data)
   if(r.error)throw Error(r.error)
   M(r.message||(['list','probe'].includes(op)?'':'已更新'))
   after?.(r);return r
  }catch(e){if(n===seq.current&&!disposed)E(e.message);return {error:e.message}}
  finally{if(n===seq.current&&!disposed){++seq.current;B(false)}}
 }
 R.useLayoutEffect(()=>{selected=true;return()=>{selected=false}},[])
 R.useEffect(()=>{run()},[])
 R.useEffect(()=>{const focus=()=>{if(!disposed&&!draft&&!busy)run()};window.addEventListener('focus',focus);return()=>window.removeEventListener('focus',focus)},[draft,busy])
 R.useEffect(()=>{
  const auto=tab===4&&d?.news?.settings?.enabled
   if(!busy&&!d?.busy&&!auto)return
  const token=seq.current,controller=new AbortController()
  let pending=false
  const id=setInterval(async()=>{
   if(pending||token!==seq.current)return
   pending=true
   try{const r=await call('list',{},controller.signal);if(!controller.signal.aborted&&token===seq.current&&r.data)set(r.data)}catch{}finally{pending=false}
  },busy||d?.busy?1200:30000)
  return()=>{controller.abort();clearInterval(id)}
 },[busy,d?.busy,tab,d?.news?.settings?.enabled])
 R.useEffect(()=>{if(draft)editor.current?.scrollIntoView({block:'nearest'})},[draft?.id,!!draft])
 const button=(label,onClick,cls='',disabled=false)=>h('button',{type:'button',className:cls,onClick,disabled},label)
 const locked=busy||!!d?.busy,act=(label,f,cls='')=>button(label,f,cls,locked)
 const edit=s=>{D({community:'',...s,tagText:s.tags.join('，')});K(false);T(0);top.current?.scrollTo(0,0)}
 const change=(k,v)=>D({...draft,[k]:v}),field=(k,l)=>h('label',null,l,input(draft[k],v=>change(k,v),l))
 const manage=(p,after)=>run('manage',p,after)
 const saveSource=()=>{
  const {id,name,domain,category,community,enabled,priority,tagText}=draft
  manage({action:'save',id,name,domain,category,community,enabled,priority,tags:split(tagText)},()=>{D(null);C('');F('');Q('');setKind('')})
 }
 const form=draft&&h('div',{className:'box source-fields',ref:editor},title(draft.id?'编辑信息源':'添加信息源'),
  box('grid',field('name','名称'),field('domain','域名'),field('community','社区路径（可选）'),field('category','分类'),field('tagText','用途标签，用逗号分隔')),
  sub('整站请留空社区路径。Reddit 示例为 reddit.com 与 r/LocalLLaMA，V2EX 示例为 v2ex.com 与 go/python。'),
  row('优先级',opts(labels.map((l,i)=>[i,l]),draft.priority,v=>change('priority',+v)),check('启用',draft.enabled,v=>change('enabled',v)),box('fill'),draft.id&&act(confirm?'确认删除':'删除',()=>confirm?manage({action:'remove',id:draft.id},()=>D(null)):K(true),'bad'),button('取消',()=>D(null)),act('保存',saveSource,'on')))
  const wrap=(...a)=>h('div',{className:'sc35',ref:top},h('style',null,css+sourceCss),box('sheet',row(box('fill',h('h2',null,t('name'))),d?.version&&h('a',{href:d.home,target:'_blank',rel:'noopener noreferrer'},'官网 · v'+d.version),d?.version&&act('检查更新',()=>run('checkUpdate')),button(t('back'),()=>ctx.layout.selectPanel(null))),
  d?.release&&box('box',title('新版 v'+d.release.version),sub('保存当前编辑并备份数据。确认后由 DSH 安装，可能需要重启。'),h('a',{href:d.release.url},d.release.name),sub('SHA-256 '+d.release.sha256),act('确认安装 v'+d.release.version,()=>run('installUpdate',d.release),'on')),
  (err||msg||locked)&&h('div',{className:'source-message',role:err?'alert':'status'},err&&box('msg bad',err,' ',button('关闭',()=>E(''))),msg&&box('msg brand',msg,' ',button('关闭',()=>M(''))),locked&&h('progress',d?.progress?{max:d.progress.total,value:d.progress.done}:{}),d?.progress&&sub(`验证进度 ${d.progress.done} / ${d.progress.total}`)),...a))
 if(!d)return wrap(!busy&&button('重试',()=>run()))
 const sites=d.sites,enabled=sites.filter(s=>s.enabled)
 const byDomain=new Map()
 for(const s of enabled){if(!byDomain.has(s.domain))byDomain.set(s.domain,[]);byDomain.get(s.domain).push(s)}
 const required=[],optional=[],ignored=[]
 for(const [domain,group] of byDomain){
  const blocked=group.filter(s=>s.status==='需登录'),candidates=group.filter(s=>s.candidate>0)
  if(blocked.length)required.push(blocked)
  else if(candidates.length&&!group.some(s=>s.auth==='已登录'))((d.dismissed||[]).includes(domain)?ignored:optional).push(candidates.sort((a,b)=>a.candidate-b.candidate))
 }
 optional.sort((a,b)=>a[0].candidate-b[0].candidate)
 const filtered=sites.filter(s=>(!cat||s.category===cat)&&(!kind||(kind==='community'?s.community:!s.community))&&(!status||(status==='停用'?!s.enabled:s.enabled&&status===s.status))&&[s.name,addr(s),s.category,s.research?.purpose,...s.tags].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 if(order==='priority')filtered.sort((a,b)=>b.priority-a.priority)
 if(order==='recent')filtered.sort((a,b)=>(b.checked||0)-(a.checked||0))
 const refresh=s=>run('refresh',{scope:'one',id:s.id})
 const cards=arr=>arr.length?box('source-list',...arr.map(s=>h('div',{key:s.id,className:'source'+(s.enabled?'':' off')},
  box('source-line',
   box('',row(h('strong',null,s.name),s.community&&box('source-tag','社区'),!s.enabled&&box('source-tag','已停用')),sub(addr(s)),sub(s.category,' · ',labels[s.priority],'优先级'),s.tags.length>0&&s.tags.join(' ')!==s.category&&sub(s.tags.join(' · '))),
   box('',row(h('strong',{className:s.status==='可查询'?'ok':s.status==='检测失败'?'bad':s.status==='待检测'?'sub':'warn'},s.status),s.auth&&s.auth!=='未确认'&&sub('账号 · ',s.auth)),s.detail&&sub(s.detail),sub(stamp(s.checked)),s.exception&&sub('仅列表例外 · ',s.exception)),
   row(button(s.status==='需登录'?'登录':'打开',()=>run('login',{id:s.id}),'',locked||!s.enabled),button('刷新',()=>refresh(s),'',locked||!s.enabled),button('编辑',()=>edit(s),'',locked))),
  h('details',null,h('summary',null,'验证详情与来源质量'),h(SourceDetails,{key:addr(s),site:s,locked,run}))))):box('empty','暂无匹配的信息源')
 const tabKeys=['sources','login','ideas','privacy','feed','subscriptions','settings']
  const tabs=box('tabs',...[0,7,1,2,4,5,6,3].map(i=>button(i===7?'按需查询':t(tabKeys[i])+(i<3?' '+[sites.length,required.length,d.suggestions.length][i]:''),()=>{T(i);E('');M('');if(i===4&&!locked)run()},tab===i?'on':'')))
  function search(task,keyword=''){
   setQuestion(task);setWord(keyword);setAnswer(null)
   run('query',{task,keyword},r=>{setAnswer(r.result);M('')})
  }
  function lookupPage(){
   const a=answer
   const section=(label,rows)=>rows.length>0&&box('box',title(label),...rows.map(x=>h('div',{key:x.url,className:'source'},row(h('strong',null,x.name),sub(x.kind,x.at?' · '+stamp(x.at):'')),h('a',{href:x.url,target:'_blank',rel:'noopener noreferrer'},(x.title||x.use)+' ↗'),x.excerpt&&box('',x.excerpt))))
   return box('',box('box',title('这次想查什么？'),row(...['最近有什么聊天素材','星铁最近有什么动态','星铁国际服充值渠道','中转站比价网站'].map(x=>act(x,()=>search(x)))),
    row(input(question,setQuestion,'输入问题，在本地匹配来源'),input(word,setWord,'公开关键词（询价必填）'),button('查询',()=>search(question,word),'on',locked||!question.trim()),button('商品询价',()=>search('商品询价',word),'',locked)),sub('商品询价使用 ego 当前登录状态查拼多多、闲鱼、淘宝、京东。请在公开关键词填商品名。问题只在本地匹配，关键词可发送到商城、GitHub、HN 或米游社。请勿填写私人信息。查询不写日报。'),sub('也可在 DSH 对话中说「用信息源中心查……」，或让 Agent 调用 sources_query。')),
    a&&box('',box('box',title(a.label),sub(a.guide),sub(a.notice),sub(a.checked.map(x=>x.name+' · '+(x.error||x.hits+' 条匹配')).join(' / '))),section('参考入口 · 未核实实付价',a.references),section('公开摘录',a.items),section('待核对线索',a.leads),box('box',title('下一步核对'),...a.next.map(x=>sub(x)),sub('可补查 · '+a.suggested.map(x=>x.name).join('、')))))
  }
 const bar=row(box('fill',sub('ego 浏览器 · ',d.ego)),act('检测连接',()=>run('probe')),act('刷新异常',()=>run('refresh',{scope:'abnormal'})),act('全部刷新',()=>run('refresh',{scope:'all'}),'brand'))
 const stats=box('stats',...['',...states,'停用'].map(s=>button((s||'全部')+' '+(!s?sites.length:s==='停用'?sites.length-enabled.length:enabled.filter(x=>x.status===s).length),()=>F(s),status===s?'on':'')))
 const library=()=>box('',title('为 Agent 管理和选择信息源'),sub('按任务查找来源，核对访问条件，复用查询经验。新闻与订阅为可选功能，关闭后仍可选源。'),bar,sub('默认按正文可读性验证。展开详情可查看依据、记录命中率，或为指定用途认可列表。'),stats,
  box('row source-tools',input(q,Q,'搜索名称、社区、域名或用途'),opts([['','全部类型'],['site','整站'],['community','社区']],kind,setKind),opts([['','全部分类'],...[...new Set(sites.map(s=>s.category))].map(x=>[x,x])],cat,C),opts([['','默认排序'],['priority','优先级高到低'],['recent','最近检测']],order,setOrder),button('重新载入',()=>run(),'',locked),act('＋ 添加来源',()=>edit({name:'',domain:'',category:cat,priority:1,tags:[],enabled:true}),'on')),
  (cat||kind||status||q)&&row(sub('匹配 ',filtered.length,' 项'),button('清空筛选',()=>{C('');setKind('');F('');Q('')})),form,cards(filtered))
 const loginGroup=(group,mode)=>{
  const s=group[0],needed=mode==='required',hidden=mode==='ignored'
  return h('div',{className:'source-group',key:s.domain},
   row(h('strong',null,s.domain),sub(labels[Math.max(...group.map(x=>x.priority))],'优先级'),box('fill'),
    !needed&&act(hidden?'恢复推荐':'忽略建议',()=>run('dismiss',{domain:s.domain})),
    !hidden&&act(needed?'在 ego 登录':'在 ego 打开',()=>run('login',{id:s.id}),'on')),
   ...group.map(x=>h('div',{className:'row',key:x.id},box('fill',x.name,x.community&&' · '+x.community,sub(needed?x.detail:x.research?.login||x.research?.purpose||x.category),x.research?.purpose&&x.research?.login&&sub(x.research.purpose)),!hidden&&act('刷新',()=>refresh(x)))))
 }
 const signIn=()=>box('',bar,
  box('box',title('需要登录 · '+required.length),sub('查询被登录页面拦截。完成登录后请刷新相关来源。'),required.length?required.map(g=>loginGroup(g,'required')):box('empty','暂未检测到必须登录的网站')),
  box('box',title('推荐登录 · '+optional.length),sub('登录可使用额外功能。忽略建议不会停用来源。'),optional.length?optional.map(g=>loginGroup(g,'optional')):sub('暂无其他登录建议')),
  ignored.length>0&&h('details',null,h('summary',null,'已忽略 · '+ignored.length),ignored.map(g=>loginGroup(g,'ignored'))))
 const ideas=()=>box('',title('Agent 推荐'),sub('添加后进入信息源列表，初始状态为待检测。'),!d.suggestions.length&&box('empty','暂无推荐'),d.suggestions.map(s=>h('div',{className:'box',key:s.id},row(h('strong',null,s.name),addr(s),box('fill'),act('忽略',()=>manage({action:'ignore',id:s.id})),act('添加',()=>manage({action:'accept',id:s.id}),'on')),sub(s.category,' · ',s.tags.join(' · ')),s.reason)))
 const v=d.privacy,config=prefs||{days:v.days,titles:v.titles,exclude:v.exclude.join('，')},patch=o=>P({...config,...o})
 const privacy=()=>box('',box('box',row(title('浏览历史个性化推荐'),h('span',{className:v.enabled?'brand':'sub'},v.enabled?'已授权':'已关闭'),box('fill'),act('验证接口',()=>run('probe'))),sub(d.history),sub('仅手动分析 ego 最近最多 2,000 个网址，统计 HTTPS 域名访问次数。默认过滤常见金融、医疗、成人、邮箱和账号域名，自动识别可能遗漏，请补充排除项。'),row('时间范围',opts([7,30,90].map(n=>[n,`最近 ${n} 天`]),config.days,n=>patch({days:+n})),check('本地分析标题关键词',config.titles,b=>patch({titles:b}))),h('label',null,'额外排除域名及其子域',input(config.exclude,s=>patch({exclude:s}),'多个域名用逗号分隔')),sub('不保存原始网址、标题或单次访问记录。重新授权会清空上次结果并关闭 AI 分享。'),row(act(v.enabled?'重新授权':'授权本地分析',e=>{if(e.isTrusted)run('grant',{...config,exclude:split(config.exclude)},()=>P(null))},'on'),v.enabled&&button('开始分析',()=>run('analyze'),'',locked||!!prefs),v.enabled&&button('撤销授权',()=>run('revoke',{},()=>P(null)),'bad'),button('清除本地分析数据并关闭授权',()=>run('clear',{},()=>P(null))))),box('box',title('AI 兴趣摘要 · '+(v.ai?'已分享':'未分享')),sub('仅分享兴趣类别及汇总次数。撤销后无法再次读取，已进入对话的摘要不受影响。'),v.summary&&sub(JSON.stringify(v.summary)),v.ai?button('停止分享',()=>run('unshare')):button('授权 AI 获取兴趣摘要',e=>{if(e.isTrusted)run('share')},'',locked||!v.enabled||!v.summary)),v.enabled&&box('box',title('本地常访推荐'),sub(v.at?new Date(v.at).toLocaleString()+' · 至少访问两次':'等待首次分析'),v.domains.filter(([domain])=>!sites.some(s=>s.domain===domain)).map(([domain,n])=>h('div',{className:'row',key:domain},domain,sub(`范围内访问 ${n} 次`),box('fill'),act('忽略',()=>run('historyIgnore',{domain})),act('添加',()=>edit({name:domain,domain,category:'',tags:[],priority:1,enabled:true}))))))
  return wrap(tabs,tab===7?lookupPage():tab>=4?h(News,{d,run,locked,tab:tabKeys[tab],t}):[library,signIn,ideas,privacy][tab]())
 }
 ctx.slots.inject('main',()=>ctx.slots.register({name:'main',key},Page))
 ctx.slots.inject('sidebar.panellist',()=>ctx.slots.register({name:'sidebar.panellist',id:key,order:50,label:()=>t('name')},Icon))
 ctx.effect(()=>()=>{disposed=true;if(selected)ctx.layout.selectPanel(null)},'leave source center')
 }}
}})
