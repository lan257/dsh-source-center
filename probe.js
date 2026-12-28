// Each recipe defines the public test entry, allowed detail path, and actual content container.
// The list title is used only in ego to confirm the navigation. No page text is persisted.
const recipes={
 'xiaoheihe.cn':['https://www.xiaoheihe.cn/app/bbs/home','a[href*="/app/bbs/link/"]','^/app/bbs/link/\\d+',' .hb-bbs-post .post__content,.hb-article','', '社区帖子正文'],
 'x.com':['/search?q=AI&src=typed_query','article a[href*="/status/"]','^/[^/]+/status/\\d+/?$','article [data-testid="tweetText"],article [lang]','AI'],
 'reddit.com':['https://www.reddit.com/search/?q=AI','a[href*="/comments/"]','^/r/[^/]+/comments/','shreddit-post [slot="text-body"],shreddit-post .md,.thing.link .usertext-body','AI'],
 'huggingface.co':['/models?search=qwen','a.overview-card-wrapper,article a[href],a:has(article)','^/[^/]+/[^/]+/?$','.model-card-content,.prose,.markdown-body','qwen'],
 'arxiv.org':['/search/?query=transformer&searchtype=all','.arxiv-result a[href*="/abs/"]','^/(abs|html)/[\\w.-]+/?$','article.ltx_document .ltx_section .ltx_p,section.ltx_section p','transformer'],
 'openrouter.ai':['/models','a[href*="/openai/"],a[href*="/google/"],a[href*="/anthropic/"]','^/(openai|google|anthropic)/[^/]+/?$','.text-prose-body p,main .prose,main article,main [class*="description"]'],
 'artificialanalysis.ai':['/leaderboards/models','a[href*="/models/"]','^/models/[^/]+/?$','main article,main .prose,main section p'],
 'lmarena.ai':['https://arena.ai/blog/','article a[href*="/blog/"]','^/blog/(?!category/|author/)[^/]+','[class*="post-paragraph"] p,article .prose'],
 'openai.com':['/news/','a[href*="/index/"]','^/index/[^/]+','article p,main section p,main .prose p'],
 'anthropic.com':['https://www.anthropic.com/news','a[href*="/news/"]','^/news/(?!announcements/?$|policy/?$|features/?$|research/?$)[^/]+','article p,main [class*="Content"] p,main p'],
 'deepmind.google':['/blog/','a[href*="/blog/"]','^/blog/[^/]+','article p,main .rich-text p,main p'],
 'deepseek.com':['https://api-docs.deepseek.com/updates/','a[href*="/news/"]','^/news/[^/]+','article .markdown,.theme-doc-markdown'],
 'modelscope.cn':['/models','a[href*="/models/"]','^/models/[^/]+/[^/]+','.markdown-body,[class*="markdownContent"],.model-card'],
 'linux.do':['/search?q=AI','.fps-result a[href*="/t/"]','^/t/','.topic-post .cooked','AI'],
 'github.com':['/search?q=transformers&type=repositories','[data-testid="results-list"] h3 a,.search-title a,[data-testid="results-list"] a[href]','^/(?!topics/|search/|sponsors/)[^/]+/[^/]+/?$','article.markdown-body,#readme .markdown-body','transformers'],
 'v2ex.com':['https://www.v2ex.com/?tab=all','.item_title a,.topic-link','^/t/\\d+',' .topic_content'],
 'discord.com':['/servers','a[href*="/servers/"]','^/servers/[^/]*\\d{5,}','[class*="aboutText_"]',null,'公开服务器介绍'],
 'web.telegram.org':['https://t.me/s/telegram','.tgme_widget_message_date','^/(?:s/)?telegram/\\d+','.tgme_widget_message_text',null,'Telegram 官方公开频道'],
 'news.ycombinator.com':['/ask','.titleline>a[href^="item?"]','^/item$','.toptext,.fatitem .commtext'],
 'juejin.cn':['/search?query=JavaScript','a[href*="/post/"]','^/post/\\d+','.article-content,.markdown-body','JavaScript'],
 'nodeseek.com':['https://www.nodeseek.com/','.post-title a','^/post-\\d+','.post-content .nsk-md,.post-content,.nsk-md'],
 'stackoverflow.com':['/search?q=javascript','.s-post-summary--content-title a','^/questions/\\d+','#question .s-prose,.question .post-text','javascript'],
 'producthunt.com':['https://www.producthunt.com/','a[href*="/products/"]','^/products/[^/]+/?$','main [data-test="product-description"],main [class*="description"],main article p'],
 'sspai.com':['/','a[href*="/post/"]','^/post/\\d+','.article-body,.article-content,.content.wangEditor-txt,.article-detail .content'],
 'zhihu.com':['https://www.zhihu.com/search?type=content&q=Python','.SearchResult-Card a[href*="/answer/"],.SearchResult-Card a[href*="/p/"],.SearchResult-Card a[href*="/question/"]','^/(question/\\d+|p/\\d+)','.AnswerItem .RichContent-inner,.Post-RichTextContainer','Python'],
 'xiaohongshu.com':['https://www.xiaohongshu.com/search_result?keyword=Python','.note-item a[href*="/search_result/"],.note-item a[href*="/explore/"]','^/(search_result|explore)/[a-z0-9]+','#detail-desc,.note-content .desc','Python'],
 'bilibili.com':['https://search.bilibili.com/all?keyword=Python','a[href*="/video/"]','^/video/(BV|av)[a-z0-9]+','.bpx-player-subtitle-panel-text,.bpx-player-subtitle-panel-item-text,.subtitle-item-text','Python','视频字幕'],
 'weibo.com':['https://s.weibo.com/weibo?q=AI','.card-wrap .from a[href]','^/\\d+/[a-z0-9]+','article [class*="detail_wbtext"],article [class*="wbtext"]','AI'],
 'douyin.com':['https://www.douyin.com/search/Python','a[href*="/video/"]','^/video/\\d+','[data-e2e="video-subtitle"],.subtitle-content','Python','视频字幕'],
 'tieba.baidu.com':['/f?kw=python','a.j_th_tit,a[href*="/p/"]','^/p/\\d+','.pb-page-wrapper .pb-content-wrap,.l_post:first-of-type .d_post_content',null,'Python 吧帖子'],
 'douban.com':['https://www.douban.com/search?q=Python','.result h3 a,a.DouWeb-SR-subject-info-name.book','^/subject/\\d+','[id=link-report] .intro,#link-report .all,#link-report [property*="summary"]','Python','条目介绍'],
 'smzdm.com':['https://post.smzdm.com/','a[href*="/p/"]','^/p/[a-z0-9]+/?$','.J_article,.detail-article .J_editor_wrapper'],
 'coolapk.com':['https://www.coolapk.com/','a[href*="/feed/"]','^/feed/\\d+','.feed-message,.feed-detail .message'],
 'bbs.nga.cn':['/thread.php?fid=-7','a.topic','^/read\\.php$','.postcontent'],
 'miyoushe.com':['https://www.miyoushe.com/sr/','a[href*="/sr/article/"]','^/sr/article/\\d+','.mhy-article-page__content,.ql-editor,.mhy-img-article'],
 'hoyolab.com':['https://www.hoyolab.com/','a[href*="/article/"]','^/article/\\d+','.mhy-article-page__content,.ql-editor,.mhy-img-article'],
 'youtube.com':['https://www.youtube.com/results?search_query=Python','ytd-video-renderer a#video-title','^/watch$','ytd-transcript-segment-renderer .segment-text','Python','视频字幕']
}
export function planFor(site){
 const {domain}=site,community=String(site.community||'').replace(/^\/+|\/+$/g,'')
 if(!/^(?:[a-z0-9-]+\.)+[a-z]{2,63}$/.test(domain))throw Error('无效来源域名')
 const generic=['/','article h2 a,article h3 a,main h2 a,main h3 a,.post-title a','^/.+','article p,.post-content p,.article-body p']
 let [path,links,pattern,body,term='',kind='正文']=recipes[domain]||generic
 if(community){
  if(domain==='reddit.com'&&/^r\/[\w-]+$/i.test(community)){
   path='https://www.reddit.com/'+community+'/new/';pattern='^/'+community+'/comments/';term=''
  }else if(domain==='v2ex.com'&&/^go\/[\w-]+$/i.test(community))path='https://www.v2ex.com/'+community
  else return {unsupported:true,domain,community,url:'https://'+domain+'/',target:'未配置该社区的范围验证'}
 }
 const url=new URL(path,'https://'+domain).href,scope=domain==='web.telegram.org'?'t.me':domain==='lmarena.ai'?'arena.ai':domain
 return {domain,scope,community,url,links,pattern,body,term,kind,custom:!recipes[domain],target:[community,term?'检索 '+term:'公开列表','打开'+kind].filter(Boolean).join(' · ')}
}

// Serialized into ego. No credentials, personalized URLs or page markup are returned.
export async function queryPage(plan){
 const {scope,domain,community,term,links,pattern,body,phase,selected,news}=plan
 const all=(s,root=document)=>Array.from(root.querySelectorAll(s))
 const visible=el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden'
 const has=s=>all(s).some(visible)
 const text=el=>(el?.innerText||'').replace(/\s+/g,' ').trim()
 const safe=u=>u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&(u.hostname===scope||u.hostname.endsWith('.'+scope))
 const here=new URL(location.href),allowed=new RegExp(pattern,'i')
 if(!safe(here))return {code:'redirect'}
 const exact=u=>u.hostname===here.hostname&&u.pathname.toLowerCase().replace(/\/$/,'')===here.pathname.toLowerCase().replace(/\/$/,'')
 const clean=u=>{
  const v=new URL(u.origin+u.pathname.replace(/\/$/,''))
  const key=domain==='youtube.com'?'v':domain==='bbs.nga.cn'?'tid':domain==='news.ycombinator.com'?'id':''
  if(key){const value=u.searchParams.get(key);if(!value||!/^[\w-]{1,32}$/.test(value))return '';v.searchParams.set(key,value)}
  return v.href
 }
 const match=(str,q)=>str.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'').includes(q.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''))
 const noise=/\b(sponsored|promoted|advertisement)\b|广告推广|商业推广/i
 const budget=ms=>Math.max(1,Math.min(ms,(plan.deadline||Infinity)-Date.now()))
 const timestamp=value=>{
  let raw=String(value??'').trim()
  if(/^\d{10}$|^\d{13}$/.test(raw))return Number(raw)*(raw.length===10?1000:1)
  raw=raw.replace(/^(?:发布于|发表于|发布时间)\s*[:：]?\s*/,'').replace(/^(\d{4})年(\d{1,2})月(\d{1,2})日/,'$1-$2-$3')
  const parsed=raw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d\d:?\d\d)?)?$/i)
  if(!parsed)return NaN
  const [,year,month,day,hour='00',minute='00',second='00',zone='']=parsed
  if(+month<1||+month>12||+day<1||+day>new Date(Date.UTC(+year,+month,0)).getUTCDate()||+hour>23)return NaN
  const local=['zhihu.com','xiaohongshu.com','weibo.com','tieba.baidu.com','v2ex.com','juejin.cn','nodeseek.com','miyoushe.com','smzdm.com','xiaoheihe.cn','bbs.nga.cn'].includes(domain)
  return Date.parse(`${year}-${month.padStart(2,'0')}-${day.padStart(2,'0')}T${hour.padStart(2,'0')}:${minute}:${second}${zone||(local?'+08:00':'Z')}`)
 }
 let auth='未确认'
 if(domain==='bilibili.com'&&phase==='list')try{
  const r=await fetch('https://api.bilibili.com/x/web-interface/nav',{credentials:'include',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(2500)})
  if(r.ok){const {code,data}=await r.json();if(code===0&&data?.isLogin===true)auth='已登录';if(code===-101&&data?.isLogin===false)auth='未登录'}
 }catch{}
 let transcript='',videoDate=''
 if(domain==='bilibili.com'&&phase==='detail'&&exact(new URL(selected.url))){
  try{
   const id=here.pathname.match(/^\/video\/(BV[\w]+)/)?.[1]
    const signal=AbortSignal.timeout(budget(5500))
   const api=async path=>(await fetch('https://api.bilibili.com/x/'+path,{credentials:'include',redirect:'error',signal})).json()
   const video=id&&(await api('web-interface/view?bvid='+id)).data
   if(video?.bvid===id&&video?.cid){
    const subtitles=(await api('player/v2?bvid='+id+'&cid='+video.cid)).data?.subtitle?.subtitles||[]
    const track=subtitles.find(t=>t.lan?.includes('zh'))||subtitles[0]
    if(track?.subtitle_url){
     const link=new URL(track.subtitle_url,here)
     if(link.protocol==='https:'&&/^(?:[\w-]+\.)+(?:bilibili\.com|hdslb\.com|bilivideo\.com)$/.test(link.hostname)){
      const data=await (await fetch(link,{credentials:'omit',signal,redirect:'error'})).json()
      transcript=data.body.map(x=>x.content).join(' ').slice(0,6000)
      videoDate=new Date(video.pubdate*1000).toISOString()
     }
    }
   }
  }catch{/* Only visible subtitles can still qualify. */}
 }
 const inspect=()=>{
  if(/^未登录$/.test(document.title)&&domain==='bbs.nga.cn')return {code:'login'}
   if(/captcha|human verification|安全验证|人机验证|just a moment|^请稍候/i.test(document.title)||has('[role=dialog] iframe[src*="captcha"],#challenge-running')||location.pathname==='/account/access')return {code:'verify'}
  if(/^(403|401)|access denied|forbidden|拒绝访问|没有权限|private community/i.test(document.title)||/community is private|request to join this community|无权访问该|仅限成员访问/i.test(text(document.body).slice(0,400)))return {code:'denied'}
  if(/^(404|429|500|502|503|504)|page not found|无法访问/i.test(document.title))return {code:'error'}
  if(has('header a[href*="logout"],button[data-testid="logout"],[data-testid="SideNav_AccountSwitcher_Button"],[data-testid="AppTabBar_Profile_Link"]')||document.querySelector('meta[name="user-login"][content]:not([content=""])')||domain==='x.com'&&has('a[href="/notifications"]')&&has('a[href="/compose/post"],a[href="/i/bookmarks"]'))auth='已登录'
  if(has('[aria-modal=true] input[type=password],[aria-modal=true] input[autocomplete=username]')||/\/(login|signin|sign_in)(\/|\.|$)/i.test(location.pathname)&&has('button,input')||/^(登录后才能查看|请先登录后查看|sign in to continue)/i.test(text(document.body).slice(0,80)))return {code:'login'}
  if(phase==='list'){
   if(community&&!exact(new URL(plan.url)))return {code:'scope'}
   if(domain==='x.com'&&here.pathname!=='/search')return {code:'redirect'}
   let list=false;const candidates=[]
   const entries=all(links).filter(visible).slice(0,90)
   if(domain==='douyin.com')for(const el of all('div[id^="waterfall_item_"]').filter(visible)){
    const id=el.id.match(/^waterfall_item_(\d{16,20})$/)?.[1]
    if(id&&/^\d+:\d{2}\s/.test(text(el)))entries.push({href:here.origin+'/video/'+id,innerText:text(el),closest:()=>null})
   }
   if(domain==='web.telegram.org')entries.reverse()
    if(domain==='xiaoheihe.cn')entries.sort((a,b)=>text(b).length-text(a).length)
   for(const a of entries){
    if(!a.href||a.closest('nav,footer,aside,[data-testid="placementTracking"],.advertisement'))continue
    let u
    try{u=new URL(a.href);if(domain==='douban.com'&&u.hostname==='www.douban.com'&&u.pathname==='/link2/')u=new URL(u.searchParams.get('url'))}catch{continue}
    if(domain==='douban.com'&&u.hostname==='www.douban.com'&&u.pathname==='/doubanapp/dispatch'){
     const id=u.searchParams.get('uri')?.match(/^\/book\/(\d+)$/)?.[1];if(!id)continue
     u=new URL('https://book.douban.com/subject/'+id+'/')
    }
    if(domain==='web.telegram.org'&&u.pathname.startsWith('/telegram/'))u.pathname='/s'+u.pathname
    if(domain==='xiaohongshu.com'&&!u.searchParams.has('xsec_token'))continue
    if(!safe(u)||!allowed.test(u.pathname)||/\/(login|logout|register|delete|unsubscribe|settings|account|admin|auth|signup|signin|privacy|terms)(\/|$)/i.test(u.pathname)||exact(u))continue
     const card=a.closest('article,.arxiv-result,.bili-video-card,.note-item,.result,.card-wrap,.tgme_widget_message,shreddit-post,.fps-result,.s-post-summary,.SearchResult-Card,.entry,.item,.post-item')
     if(news&&card?.querySelector('[data-testid="icon-lock"],[aria-label="Protected account"],[aria-label="受保护的账号"],[subreddit-type="private"]'))continue
    const title=(domain==='arxiv.org'?text(card?.querySelector('.title')):domain==='x.com'||domain==='weibo.com'||domain==='web.telegram.org'?text(card):text(a)||a.title||text(card?.querySelector('h2,h3,.title'))||a.getAttribute('aria-label')||'').trim().slice(0,220)
    if(title.length<3||noise.test(title))continue
    if(domain==='arxiv.org')u.pathname=u.pathname.replace(/^\/abs\//,'/html/')
    const url=clean(u);if(!url)continue
    list=true
    if(term&&!match(title+' '+text(card).slice(0,400),term))continue
    if(plan.filter&&!match(title+' '+text(card).slice(0,400),plan.filter))continue
    const date=card?.querySelector('time[datetime],faceplate-timeago[ts],.date')
    const dateValue=date?.dateTime||date?.getAttribute('ts')||''
    if(!candidates.some(x=>x.url===url))candidates.push({url,title,dateValue})
    if(candidates.length>=3)break
   }
   if(candidates.length)return {code:'list',...candidates[0],alternatives:candidates.slice(1)}
   if(/(no results (found|for)|we couldn.t find any|没有找到相关|未找到相关|暂无搜索结果|没有相关结果)/i.test(text(document.body).slice(0,1200)))return {code:'empty'}
   return {code:list?'miss':domain==='coolapk.com'&&has('a[href*="/app/id1422581869"]')?'download':'unknown'}
  }
  if(!allowed.test(here.pathname))return {code:community?'scope':'redirect'}
  if(community&&domain==='v2ex.com'&&!all('#Main .header a[href],.topic-header a[href]').some(a=>a.pathname.toLowerCase()==='/'+community.toLowerCase()))return {code:'scope'}
  const original=new URL(selected.url)
  if(!exact(original)||clean(here)!==selected.url)return {code:'redirect'}
  const root=domain==='x.com'?all('article').find(a=>all('a[href*="/status/"]',a).some(el=>el.pathname===here.pathname)):
   domain==='web.telegram.org'?all('[data-post]').find(a=>'/s/'+a.getAttribute('data-post')===here.pathname):document
  if(!root)return {code:'short'}
  if(news&&(root.querySelector('[data-testid="icon-lock"],[aria-label="Protected account"],[aria-label="受保护的账号"],shreddit-post[subreddit-type="private"]')||/仅粉丝可见|仅好友可见|仅关注者可见|仅自己可见|仅会员可见|only approved followers|this is a private community/i.test(text(root===document?document.body:root).slice(0,800))))return {code:'denied'}
  let parts=all(body,root).filter(el=>visible(el)&&!el.closest('nav,footer,aside,[role=dialog]')).map(text).filter(Boolean)
  if(domain==='x.com'&&!parts.length)parts=[text(root)]
  if(domain==='linux.do'||domain==='tieba.baidu.com'||domain==='bbs.nga.cn'||domain==='zhihu.com')parts=parts.slice(0,1)
  const content=transcript||[...new Set(parts)].join('\n').slice(0,6000)
  const heading=text(document.querySelector('main h1,article h1,h1'))||document.title
  if(/登录后(查看|阅读全文)|sign in to (read|continue)/i.test(content.slice(0,260)))return {code:'login'}
  if(/subscribe to (read|continue)|仅限会员阅读/i.test(content.slice(0,260)))return {code:'denied'}
  if(domain==='youtube.com'&&!news&&content.length<80&&all('#description-inline-expander #snippet-text').some(el=>visible(el)&&text(el).length>=18&&match(heading+' '+text(el),term)))return {code:'description'}
  if(domain==='reddit.com'&&/^(?:\[(removed|deleted)\]|sorry, this post|this post (?:was|has been) removed|此帖已被移除)/i.test(content))return {code:'short'}
  const minimum=['discord.com','xiaohongshu.com','tieba.baidu.com','reddit.com','v2ex.com','bbs.nga.cn','weibo.com','x.com','web.telegram.org'].includes(domain)?18:80
   if(content.length<minimum||noise.test(content.slice(0,60)))return {code:'short'}
  if(term&&!match(content+' '+heading,term)||plan.filter&&!match(content+' '+heading,plan.filter))return {code:'irrelevant'}
  if(!news)return {code:'article'}
  const postTime={
   'x.com':'time[datetime]', 'web.telegram.org':'.tgme_widget_message_date time[datetime]',
   'reddit.com':'shreddit-post[created-timestamp],shreddit-post faceplate-timeago[ts]',
   'linux.do':'#post_1 .post-date [data-time],#post_1 time[datetime]',
   'stackoverflow.com':'#question .post-signature:last-child .relativetime[title]',
   'v2ex.com':'#Main .header .gray span[title]',
   'nodeseek.com':'.post-list-item:first-child time[datetime],.post-content header time[datetime]',
   'juejin.cn':'.article .author-info-block time[datetime]',
   'zhihu.com':'.AnswerItem meta[itemprop="dateCreated"],.Post-content meta[itemprop="dateCreated"]'
  }[domain]
  const node=postTime&&root.querySelector(postTime)
  const target=node&&(node.dateTime||node.content||node.getAttribute('created-timestamp')||node.getAttribute('ts')||node.getAttribute('data-time')||node.title)
  const meta=document.querySelector('meta[property="article:published_time"],meta[name="datePublished"],meta[itemprop="datePublished"],meta[name="publishdate"],meta[property="og:published_time"],meta[itemprop="uploadDate"]')?.content
  const dates=[videoDate,target,meta,root.querySelector('time[itemprop=datePublished],article header time[datetime],main header time[datetime]')?.dateTime]
  let raw=dates.find(v=>Number.isFinite(timestamp(v)))
  if(!raw)for(const script of all('script[type="application/ld+json"]')){
   try{
    const data=JSON.parse(script.textContent)
    const nodes=Array.isArray(data)?data:data['@graph']||[data]
    const post=nodes.find(n=>n&&[n['@type']].flat().some(t=>/^(NewsArticle|TechArticle|Article|BlogPosting|DiscussionForumPosting|SocialMediaPosting|VideoObject|Question)$/.test(t))&&Number.isFinite(timestamp(n.datePublished||n.uploadDate||n.dateCreated)))
    if(post){raw=post.datePublished||post.uploadDate||post.dateCreated;break}
   }catch{}
  }
  if(!raw&&['reddit.com','x.com','web.telegram.org'].includes(domain))raw=selected.dateValue
  const published=timestamp(raw)
  if(!Number.isFinite(published)||published>Date.now()+60000)return {code:'undated'}
  return {code:'article',item:{url:selected.url,title:(domain==='x.com'?content.slice(0,80):heading||selected.title).slice(0,180),body:content.slice(0,2400),published}}
 }
 const until=Date.now()+budget(domain==='modelscope.cn'||domain==='douyin.com'&&phase==='list'?13500:phase==='list'?8500:4800)
 let data
 do{
  data=inspect()
  if(!['download','unknown','short','description','miss','scope','login','verify','undated','irrelevant'].includes(data.code)||Date.now()>until)break
  await new Promise(resolve=>setTimeout(resolve,400))
 }while(true)
 return {...data,auth}
}
