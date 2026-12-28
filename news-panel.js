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
