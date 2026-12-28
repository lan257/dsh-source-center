import {createHash} from 'node:crypto'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import pkg from './package.json' with {type:'json'}

const host='https://app.zephinity.xyz',project='1532d999-b947-406b-a0cd-4a66abf3df7c'
export const home=host+'/#'+project,current=pkg.version
const stable=/^(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})$/
function compare(a,b){const x=a.split('.'),y=b.split('.');return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]}
async function bytes(url,options,max){
 const response=await fetch(url,{...options,redirect:'error',credentials:'omit',signal:AbortSignal.timeout(25000)})
 if(!response.ok)throw Error('更新服务 HTTP '+response.status)
 let size=0;const chunks=[]
 for await(const chunk of response.body){size+=chunk.length;if(size>max)throw Error('更新响应过大');chunks.push(chunk)}
 return Buffer.concat(chunks)
}
async function lookup(name,args){
 const body=JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:{project,...args}}})
 const raw=await bytes(host+'/mcp',{method:'POST',headers:{'Content-Type':'application/json'},body},1024*1024)
 const {result}=JSON.parse(raw)
 if(!result||result.isError)throw Error('更新目录暂不可用')
 return (result.structuredContent||JSON.parse(result.content[0].text)).items
}
export async function checkUpdate(query=lookup,installed=current){
 const rows=await query('list_releases',{limit:50})
 const versions=rows.map(x=>x.version).filter(v=>stable.test(v)&&compare(v,installed)>0).sort((a,b)=>compare(b,a))
 if(!versions.length)return null
 const version=versions[0],name=`dsh-source-center-${version}.tgz`
 const files=(await query('list_files',{version})).filter(x=>x.name===name&&x.version===version)
 const file=files[0]
 if(files.length!==1||!Number.isSafeInteger(file.size)||file.size<1||file.size>10*1024*1024||!/^\w{64}$/.test(file.sha256)||!/^[0-9a-f]+$/.test(file.sha256)||!/^https:\/\/app\.zephinity\.xyz\/files\/[0-9a-f-]{36}\/[^/]+$/.test(file.url)||!file.url.endsWith('/'+name))throw Error('版本文件未通过来源检查')
 return {name,version,url:file.url,size:file.size,sha256:file.sha256}
}
export async function installUpdate(manager,dir,confirmation,check=checkUpdate,download=bytes){
 if(!manager?.installBundle)throw Error('当前环境缺少 DSH 插件管理器')
 const file=await check()
 if(!file||confirmation?.version!==file.version||confirmation.sha256!==file.sha256||confirmation.url!==file.url)throw Error('版本信息已变化，请重新检查更新')
 const data=await download(file.url,{},file.size)
 if(data.length!==file.size||createHash('sha256').update(data).digest('hex')!==file.sha256)throw Error('安装包校验失败，已停止')
 const folder=join(dir,'updates',file.sha256),path=join(folder,file.name)
 await mkdir(folder,{recursive:true,mode:0o700})
 try{await writeFile(path,data,{flag:'wx',mode:0o600})}catch(e){if(e.code!=='EEXIST'||!(await readFile(path)).equals(data))throw Error('本地更新包异常')}
 const result=await manager.installBundle(path,{expected:{name:pkg.name,version:file.version},enabled:true})
 if(result.application==='applied')return `已安装 v${file.version}，请刷新页面`
 if(result.application==='restart-required')return `已安装 v${file.version}，请重启 DSH 生效`
 throw Error('DSH 未确认更新生效，请查看插件管理器 · '+(result.error?.code||result.application))
}
