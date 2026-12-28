import {createHash} from 'node:crypto'
export const defaults={summary:'',discussion:''}
export function current(ctx){const s=ctx.get?.('agentDefaultModel')?.currentSelection?.();return s?.provider&&s.model?{provider:s.provider,model:s.model}:null}
export async function catalog(ctx){
 const llm=ctx.get('llm'),providers=llm?.listProviders?.()||[],errors=[]
 const entries=await Promise.all(providers.map(async({id})=>{
  let timer
  try{
   const models=await Promise.race([llm.listModels(id),new Promise((_,reject)=>{timer=setTimeout(reject,8000)})])
   return models.filter(m=>m.id&&(!m.inputModalities||m.inputModalities.includes('text'))).map(m=>[JSON.stringify([id,m.id]),`${id} · ${m.id}`])
  }catch{errors.push(id);return []}finally{clearTimeout(timer)}
 }))
 return {entries:entries.flat(),errors,current:current(ctx)}
}
export async function validate(ctx,input,previous){
 const result={}
 for(const key of Object.keys(defaults)){
  const value=input[key]
  if(typeof value!=='string'||value.length>1024)throw Error('模型选择无效')
  if(value&&value!=='off'&&value!==previous[key]){
   let valid=false
   try{const pair=JSON.parse(value);valid=Array.isArray(pair)&&pair.length===2&&pair.every(v=>typeof v==='string'&&v)&&await ctx.get('llm').isModelInCatalog(...pair)}catch{}
   if(!valid)throw Error('模型不可用，请刷新模型列表后重选')
  }
  result[key]=value
 }
 return result
}
export function selection(ctx,key){if(!key)return current(ctx);if(key==='off')return null;const [provider,model]=JSON.parse(key);return {provider,model}}
export function fingerprint(samples,model){return createHash('sha256').update(JSON.stringify([samples,model])).digest('hex')}
export function metered(ctx,kind,route,record){
 const llm=ctx.get('llm')
 const adapter={async *stream(options){
  let usage={},finished=false
  try{for await(const part of llm.stream(options)){
   if(part.type==='usage')for(const k of ['inputTokens','outputTokens','totalTokens','cacheReadTokens','cacheWriteTokens','reasoningTokens'])if(Number.isSafeInteger(part.usage?.[k])&&part.usage[k]>=0)usage[k]=part.usage[k]
   if(part.type==='finish')finished=part.reason?.kind==='stop'
   yield part
  }}finally{
   const total=usage.totalTokens??(usage.inputTokens!=null&&usage.outputTokens!=null?usage.inputTokens+usage.outputTokens:null)
   record({at:Date.now(),kind,provider:options.provider,model:options.model,finished,...usage,total})
  }
 }}
 return {get:key=>key==='llm'?(llm?.stream?adapter:null):key==='agentDefaultModel'?{currentSelection:()=>route}:ctx.get(key)}
}
export function stats(log,zone,now=Date.now()){
 const day=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}),today=day.format(now)
 function sum(rows){return {calls:rows.length,unknown:rows.filter(x=>x.total==null).length,total:rows.reduce((n,x)=>n+(x.total??0),0)}}
 const rows=log.filter(x=>day.format(x.at)===today)
 return {today:sum(rows),summary:sum(rows.filter(x=>x.kind==='summary')),discussion:sum(rows.filter(x=>x.kind==='discussion')),recent:log.slice(0,10),retained:log.length,limited:log.length>=1000&&rows.length===log.length}
}
