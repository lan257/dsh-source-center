// Only words visible on public charts become outbound queries. Local interests stay local.
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
const terms=[['AI',/\b(?:AI|LLMs?|agents?|MCP|chatgpt|openai|anthropic|nvidia|llama|ollama|vllm)\b|GPT[- ]?\d|Qwen|Claude|Gemini|DeepSeek|大模型|人工智能|智能体|通义千问/i],['游戏',/星穹铁道|星铁|原神|绝区零|游戏(?!科学)|\b(?:games?|gaming|steam|honkai)\b/i],['硬件',/英伟达|显卡|芯片|\b(?:hardware|gpu|cpu|nvidia|amd|intel|rtx)\b/i],['开源',/开源|open.source|github|工具链/i],['网络',/公网|服务器|\b(?:vps|vpn|cloudflare|ipv6)\b/i]]
const common=/^(?:about|first|other|never|still|where|there|these|their|which|using|through|show|what|when|with|making|after|before|would|could|should|without|really|github|google|microsoft|openai|claude|apple|deepseek|qwen|gemini|linux|python|model|models|agents|release|released|windows|software|world|build|building|project|source|open|today|every|people|browser|hardware|systems|free|better|local|tools|server|learning|language|202\d)$/i
function keys(row){
 const title=row.title.normalize('NFKC').slice(0,200)
 const ids=title.match(/(?:gpt|claude(?:[ -](?:opus|sonnet|haiku))?|deepseek|qwen|gemini|llama|rtx|glm)[ -]?v?\d+(?:\.\d+)*(?:[ -](?:flash|pro|mini|max|ultra|coder|luna|astra))?(?:[ -]\d{4})?|[a-z][\w.-]{2,38}\/[a-z][\w.-]{2,38}|[a-z][\w-]{2,26}[ -]v?\d+\.\d+(?:\.\d+)?|崩坏[：:]?星穹铁道|星穹铁道|绝区零/ig)||[]
 const words=(title.match(/\b[A-Z][a-zA-Z0-9-]{5,25}\b/g)||[]).filter(x=>/[A-Z0-9]/.test(x.slice(1))||/^(Nvidia|NVIDIA|Docker|Ubuntu|Blender|Firefox|Chrome|Kubernetes|Android)$/.test(x))
 if(ids.some(x=>/\d/.test(x)&&!x.includes('/')))return ids.filter(x=>x.length<=48)
 const zh=title.match(/[\p{Script=Han}]{5,}/gu)||[]
 return [...new Set([...ids,...ids.filter(x=>x.includes('/')).map(x=>x.split('/')[1]),...words.filter(x=>!common.test(x)),...zh.flatMap(s=>Array.from({length:s.length-4},(_,i)=>s.slice(i,i+5)))])].filter(x=>x.length<=48&&!common.test(x))
}
export function leads(rows,interests=[]){
 const groups=new Map(),interested=interests.map(norm).filter(Boolean)
 for(const row of rows){
  const text=norm(row.title),areas=terms.filter(([,r])=>r.test(row.title)).map(([k])=>k)
  if(row.platform==='github.com')areas.push('开源')
  const hit=interested.some(t=>text.includes(t)||areas.some(a=>t.includes(norm(a))||a==='网络'&&/vps|公网|纯净ip/.test(t)))
  const tokens=keys(row)
  if(hit&&!tokens.length)tokens.push(row.title.match(/(?:[A-Za-z0-9]+[ -])?(?:GPU|MCP|NVIDIA|AMD|RTX|CPU|游戏|开源|显卡|智能体)[\p{L}\p{N} -]{1,14}/iu)?.[0]?.trim())
  for(const q of tokens.filter(Boolean)){
   const key=norm(q);if(key.length<3)continue
   if(!groups.has(key))groups.set(key,{query:q,rows:[],hit:false,areas:[]})
   const g=groups.get(key);g.hit||=hit;g.areas=[...new Set([...g.areas,...areas])]
   if(!g.rows.some(x=>x.platform===row.platform))g.rows.push(row)
  }
 }
 const picks=[],used=new Set()
 for(const g of groups.values()){
  g.score=0
  if(g.rows.length===1&&/^\p{Script=Han}{5}$/u.test(g.query)&&g.rows[0].title.length>5&&!/星穹铁道/.test(g.query))continue
  const best=Math.min(...g.rows.map(x=>x.rank))
  if(g.rows.length===1&&!g.hit&&best>3)continue
  g.score=(g.rows.length-1)*40+(best<=3?15:0)+(g.hit?5:0)+10/(best||1)+(/\d|\//.test(g.query)?4:0)
 }
 for(const g of [...groups.values()].sort((a,b)=>b.score-a.score)){
  if(!g.score||g.rows.some(x=>used.has(x.url)))continue
  if(g.rows.length===1&&picks.filter(x=>x.rows.length===1&&x.rows[0].platform===g.rows[0].platform).length>=2)continue
  g.rows.forEach(x=>used.add(x.url));picks.push(g);if(picks.length>=6)break
 }
 return picks
}
export function targets(picks,sites,eligible,coverage=[]){
 const out=[]
 const stats=new Map(coverage.map(c=>[c.id,c]))
 const penalty=site=>Math.min(3,stats.get(site.id)?.failures||0)*5
 for(const g of picks){
  const cn=/\p{Script=Han}/u.test(g.query),game=g.areas.includes('游戏')
  const preferred=game?['bilibili.com','weibo.com','reddit.com','youtube.com']:g.areas.includes('AI')?['huggingface.co','juejin.cn','arxiv.org','linux.do']:g.areas.includes('开源')?['github.com','stackoverflow.com','juejin.cn']:cn?['zhihu.com','bilibili.com','xiaohongshu.com']:['x.com','reddit.com']
  const order=[...new Set([...preferred,'x.com','reddit.com','bilibili.com','zhihu.com','juejin.cn','youtube.com','weibo.com','douyin.com','xiaohongshu.com','douban.com','linux.do','github.com','stackoverflow.com','huggingface.co','arxiv.org'])]
  const query=g.query.includes('/')?g.query.split('/')[1]:g.query.replace(/\s+(?=\d{4}$)/,'-')
  const available=order.map(domain=>sites.find(x=>x.enabled&&x.domain===domain&&!x.community&&eligible(x))).filter(Boolean)
  const cost=s=>order.indexOf(s.domain)+penalty(s)
  for(const site of available.sort((a,b)=>cost(a)-cost(b))){
   if(g.rows.some(x=>x.platform===site.domain)||out.some(x=>x.site.id===site.id))continue
   out.push({site,query,lead:g});if(out.length>=3)return out
   if(g.rows.length===1||out.filter(x=>x.lead===g).length>=2)break
  }
 }
 return out
}
export function related(item,picks){
 const text=item.title+' '+(item.summary||'')
 const versions=new Set([item.title,item.summary||''].flatMap(s=>keys({title:s})).map(norm))
 return picks.find(g=>g.rows.some(x=>x.url===item.url)||(/\d/.test(g.query)&&!g.query.includes('/')?versions.has(norm(g.query)):norm(text).includes(norm(g.query.split('/').at(-1)))))
}
