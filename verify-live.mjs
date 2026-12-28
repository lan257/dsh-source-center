import {visit,finish} from './ego.js'
import {initial} from './catalog.js'
import {appendFileSync,existsSync} from 'node:fs'
const sites=initial().sites, args=process.argv.slice(2),batch={}
for(const id of ['youtube.com','reddit.com/r/LocalLLaMA','reddit.com/r/StableDiffusion','v2ex.com/go/python'])if(!sites.some(s=>s.id===id))sites.push({id,domain:id.split('/')[0],community:id.split('/').slice(1).join('/')})
const target=process.env.RESULT
if(!target||existsSync(target))throw Error('Set RESULT to a new local test file')
const stop=AbortSignal.timeout(1000000)
try{for(const s of sites){if(args.length&&!args.includes(s.id))continue
 const r=await visit(s,false,stop,batch);console.log(s.id,r.status,r.detail);appendFileSync(target,JSON.stringify({id:s.id,...r})+'\n')
}}finally{if(batch.name)await finish(batch,stop)}