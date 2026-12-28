import {readHNStory,hnText} from './feeds.js'

const account=s=>typeof s==='string'&&/^[\w-]{1,32}$/.test(s)?s:null
const number=n=>Number.isSafeInteger(n)&&n>=0
function snapshot(story,prev,at){
  const author=account(story.author)||prev.author
  if(!author||!number(story.points))throw Error('Invalid HN metadata')
  const queue=[...story.children],samples=[],authors=new Set([author.toLowerCase()]),ids=new Set(),texts=new Set()
  let treeCount=0
  for(const c of queue){
    if(!c||!number(c.id)||!c.id||ids.has(c.id)||c.type!=='comment'||c.story_id!==story.id)continue
    ids.add(c.id)
    if(Array.isArray(c.children))queue.push(...c.children)
    if(c.deleted||c.dead||!account(c.author))continue
    const text=hnText(c.text)
    if(!text||/^\[(?:deleted|removed|dead|flagged)\]$/i.test(text))continue
    treeCount++
    const name=c.author.toLowerCase()
    if(samples.length===8||authors.has(name))continue
    const excerpt=text.replace(/(?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,' ').replace(/\s+/g,' ').trim().slice(0,400)
    if(excerpt.length<24||texts.has(excerpt.toLowerCase()))continue
    texts.add(excerpt.toLowerCase());authors.add(name)
    samples.push({id:c.id,text:excerpt})
  }
  // Search includes comments omitted by Algolia's public tree. Never mix counts in a delta.
  const useSearch=prev.commentsSource==='search'&&number(prev.comments)&&at>=prev.at&&at-prev.at<120000&&!number(prev.treeCount)&&prev.comments>=treeCount
  const next={...prev,author,points:story.points,comments:useSearch?prev.comments:treeCount,commentsSource:useSearch?'search':'tree',treeCount,at,samples}
  delete next.delta
  if(number(prev.at)&&prev.at<at&&number(prev.points)&&number(prev.treeCount)){
    next.delta={since:prev.at,points:story.points-prev.points,comments:treeCount-prev.treeCount}
  }
  return next
}

// Only selected public HN threads are requested. Caller removes excerpts before saving.
export async function enrich(items,signal){
  const timeout=AbortSignal.timeout(30000),stop=signal?AbortSignal.any([timeout,signal]):timeout
  const groups=new Map()
  for(const item of items){
    const id=typeof item?.url==='string'&&item.url.match(/^https:\/\/news\.ycombinator\.com\/item\?id=([1-9]\d{0,14})$/)?.[1]
    if(!id)continue
    if(!groups.has(id))groups.set(id,new Set())
    groups.get(id).add(item)
  }
  const pending=[...groups.entries()]
  let done=0
  async function worker(){
    while(pending.length&&!stop.aborted){
      const [id,rows]=pending.shift()
      try{
        const story=await readHNStory(id,stop),at=Date.now()
        stop.throwIfAborted()
        for(const row of rows)row.discussion=snapshot(story,row.discussion||{},at)
        done++
      }catch{/* A failed refresh must not replace the prior snapshot. */}
    }
  }
  await Promise.all(Array.from({length:Math.min(3,pending.length)},worker))
  return {done,failed:groups.size-done}
}
