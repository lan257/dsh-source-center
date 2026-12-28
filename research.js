// Public desk research on 2026-12-27. Evidence identifies a candidate, never a live capability.
const reference = {
 'x.com':['开发者动态、发布线索与原帖核对','www.similarweb.com/top-websites/','保留，区分原帖与转载','搜索开发者发言及关注动态','推特 Twitter 模型 AI'],
 'reddit.com':['海外产品反馈与社区排障','support.reddithelp.com/hc/en-us/articles/204533569-What-are-communities-or-subreddits','按社区评估，访问权限因板块而异','关注社区，私密板块仍需加入许可','开源 评测 讨论'],
 'reddit.com/r/localllama':['本地模型部署、量化、推理性能排障','syften.com/reddit/r/localllama','补充，需验证帖子与原始测试条件','关注模型部署讨论','开源 AI LLM 推理 Ollama 显存'],
 'reddit.com/r/stablediffusion':['图像生成模型、工作流与报错排查','syften.com/reddit/r/stablediffusion','补充，区分原作展示与复现教程','关注生图技术讨论','AI 生图 ComfyUI 图像 绘画 Stable Diffusion'],
 'huggingface.co':['模型卡、数据集、推理与项目讨论','huggingface.co/docs/hub/notifications','优先核对模型原始说明','关注模型组织的讨论和合并请求','开源 AI 模型 训练 部署'],
 'arxiv.org':['论文检索、方法研究与实验复核','info.arxiv.org/help/rss.html','保留，分类列表与全文分开验收','','AI 预印本 科研 论文'],
 'openrouter.ai':['模型定价、上下文长度与供应商比较','openrouter.ai/models','保留，价格以实际查询日期为准','','AI API 价格'],
 'artificialanalysis.ai':['模型评测、基准表现与推理比较','artificialanalysis.ai/leaderboards/models','保留，先核对测试条件和榜单版本','','AI 性能 排行'],
 'lmarena.ai':['模型偏好评测与排名','lmarena.ai/','辅助，确认跳转及具体榜单范围','','AI 对战 排行'],
 'openai.com':['OpenAI 模型发布公告与研究动态','openai.com/news/','优先核对官方发布','','ChatGPT API GPT AI'],
 'anthropic.com':['Claude 模型与产品发布公告','www.anthropic.com/news','优先核对官方发布','','Claude Code AI'],
 'deepmind.google':['Gemini 发布公告与研究进展','deepmind.google/blog/','优先核对官方发布','','Google Gemini AI'],
 'deepseek.com':['DeepSeek 模型与 API 发布变更','api-docs.deepseek.com/updates/','优先查官方变更日志，首页信息有限','','深度求索 AI API'],
 'modelscope.cn':['中文开源模型、模型卡与部署','modelscope.cn/','补充中文生态信息','','AI 魔搭 推理'],
 'linux.do':['中文开发者讨论、AI 工具和部署排障','linux.do/','保留，实测社区正文访问范围','关注主题并查看已获准内容','技术 Agent DSH 插件 教程'],
 'github.com':['仓库发行版、代码变更与议题排障','docs.github.com/zh/subscriptions-and-notifications/get-started/configuring-notifications','优先查上游项目，区分发布与讨论','按仓库关注发布、议题与讨论','开源 Issues Release 发布 插件 DSH'],
 'v2ex.com':['开发者讨论、软件使用经验与排障','www.v2ex.com/','保留，专业问题优先细分节点','关注节点和讨论','技术 开发 DSH 软件'],
 'v2ex.com/go/python':['Python 开发、Django 框架与报错排障','www.v2ex.com/go/python','补充，按节点限定检索范围','关注 Python 节点讨论','Python 编程 Django Tornado'],
 'discord.com':['开发项目社区目录与答疑入口','discord.com/servers/python-267624335836053506','仅作发现入口，不自动访问私人频道','查看本人已获准的服务器，登录不保证成员权限','Python 开发 交流'],
 'web.telegram.org':['已授权频道公告入口','web.telegram.org/','受限，公开页显示登录入口，不检查私人消息','账号关联频道须本人明确指定','频道 资讯'],
 'news.ycombinator.com':['技术新闻、创业项目与原帖讨论','news.ycombinator.com/newest','保留，外链标题不等于原文','','创业 开源 技术 HN'],
 'juejin.cn':['中文开发教程与项目实践','juejin.cn/','保留，核对转载和示例版本','','前端 后端 编程 开发'],
 'nodeseek.com':['服务器部署、网络体验与排障','www.nodeseek.com/','保留，区分推广与独立体验','关注服务商和部署讨论','主机 VPS 网络'],
 'stackoverflow.com':['编程问题、错误诊断与解决步骤','stackoverflow.com/questions','优先检查版本、问题上下文与回答','','代码 报错 排障 Python'],
 'producthunt.com':['软件新品与独立开发项目发布','www.producthunt.com/','辅助发现，另查项目原始资料','','创业 产品 AI 工具'],
 'sspai.com':['效率软件评测和工作流教程','sspai.com/','保留，区分试用分享与广告','','数码 效率 软件'],
 'zhihu.com':['中文经验问答与长文讨论','www.zhihu.com/hot','待核验，公开抓取未获得结果','尝试查看受登录限制的回答，付费内容另计','知识 经验 评测'],
 'xiaohongshu.com':['生活经验、旅游攻略与产品体验','www.xiaohongshu.com/','待核验，公开入口未证明笔记可读','访问需要登录的笔记详情与关注内容','消费 旅游 评测'],
 'bilibili.com':['视频教程、实测演示与社区反馈','www.bilibili.com/','保留，字幕和视频列表分别判断','关注 UP 主及动态，字幕需另验','B站 哔哩 视频 游戏 AI 教程'],
 'weibo.com':['中文热点、公告与实时线索','s.weibo.com/top/summary','辅助，热搜需追查原始发布者','跟踪关注账号动态','热点 热搜 新闻'],
 'douyin.com':['短视频趋势与消费场景','www.douyin.com/','辅助，视频标题不能替代原始内容','','视频 热点 体验'],
 'tieba.baidu.com':['垂直兴趣社区与玩家经验','tieba.baidu.com/','按具体吧核验，避免跨吧命中','','贴吧 游戏 社区'],
 'douban.com':['影视、读书与小组评论','www.douban.com/','按条目和小组区分权限','','电影 书籍 评价'],
 'smzdm.com':['商品优惠、比价与购买经验','www.smzdm.com/','辅助，核查价格有效期和推广性质','','购物 价格 消费'],
 'coolapk.com':['安卓数码、手机软件体验','www.coolapk.com/','降为候选，公开页以客户端介绍为主','','Android 手机 数码'],
 'bbs.nga.cn':['游戏社区、版本讨论与攻略','bbs.nga.cn/','保留，区分玩家推测与公告','按关注版面查看允许访问的讨论','星铁 游戏 攻略'],
 'miyoushe.com':['米哈游国服资讯、公告与玩家攻略','www.miyoushe.com/','区分国服公告和社区内容','','星铁 原神 游戏'],
 'hoyolab.com':['国际服资讯、公告与玩家攻略','www.hoyolab.com/','按语言和服务器核实活动时间','','星铁 原神 游戏 海外'],
 'xiaoheihe.cn':['游戏资讯、实测与玩家讨论','www.xiaoheihe.cn/app/bbs/home','查阅社区长文，首页仅提供客户端入口','','游戏 玩家 评测 小黑盒'],
 'youtube.com':['海外教程、产品演示与长视频','support.google.com/youtube/answer/4489286','补充，需验证视频实质内容和字幕','登录后可查看已订阅频道的更新','视频 评测 AI 教程']
}
const visits='https://www.semrush.com/trending-websites/global/all'
const metrics={
 'x.com':[['月访问次数','约 35 亿','2026-11','全球网站，Semrush 估计',visits]],
 'youtube.com':[['月访问次数','约 497.9 亿','2026-11','全球网站，Semrush 估计',visits]],
 'reddit.com':[['月访问次数','约 33 亿','2026-11','全球网站，Semrush 估计',visits]],
 'bilibili.com':[['日均活跃用户','1.24 亿','2026 Q3','全平台，官方披露','https://ir.bilibili.com/cn/']],
 'reddit.com/r/localllama':[['日均发帖 / 评论','130 / 3,747','2026-11-27 至 12-27','子社区，Syften 估计，末日不完整'],['日均发帖排名','1,010 / 91,834','2026-10','SubTrends 跟踪的 SFW 子社区','https://subtrends.io/r/localllama']],
 'reddit.com/r/stablediffusion':[['日均发帖 / 评论','61 / 985','2026-11-27 至 12-27','子社区，Syften 估计，末日不完整']]
}
export function profile(domain,community=''){
 const key=(domain+(community?'/'+community:'')).toLowerCase()
 const row=reference[key]
 const [purpose,path,decision,login,keywords]=row||['自定义来源',key,'待核验','','']
 const evidence='https://'+path
 return {purpose,evidence,decision,login,keywords,date:row?'2026-12-27':'',metrics:(metrics[key]||[]).map(([label,value,period,scope,url=evidence])=>({label,value,period,scope,url}))}
}
