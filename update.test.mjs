import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {checkUpdate,installUpdate,current} from './update.js'
const data=Buffer.from('test'),version='1.10.0',name=`dsh-source-center-${version}.tgz`
const file={name,version,sha256:createHash('sha256').update(data).digest('hex'),size:data.length,url:`https://app.zephinity.xyz/files/00000000-0000-0000-0000-000000000000/${name}`}
const mock=(f=file)=>async method=>method==='list_releases'?[current,'9.0.0-beta','1.9.0',version].map(version=>({version})):[f]
test('只接受更新的正式版本，按数值比较',async()=>{
 assert.deepEqual(await checkUpdate(mock()),file);assert.equal(await checkUpdate(mock(),version),null)
})
test('拒绝跨站、伪装路径和超大文件',async()=>{
 for(const patch of [{url:file.url.replace('xyz','xyz.invalid')},{url:file.url+'?x'},{size:50000000},{sha256:'x'.repeat(64)}])await assert.rejects(checkUpdate(mock({...file,...patch})))
})
test('确认过期、文件校验失败时不触发安装',async()=>{
 const manager={installBundle:()=>assert.fail()}
 await assert.rejects(installUpdate(manager,'',{},async()=>file),/重新检查/)
 await assert.rejects(installUpdate(manager,'',file,async()=>file,async()=>Buffer.from('xxxx')),/校验失败/)
})
test('只将验证后的本地包和预期版本交给 DSH，可重试，保留重启提示',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'source-update-'))
 try{for(const application of ['applied','restart-required','failed']){
 const manager={async installBundle(path,options){assert.deepEqual(await readFile(path),data);assert.equal(options.expected.version,version);return {application}}}
 const result=installUpdate(manager,dir,file,async()=>file,async()=>data)
 if(application==='failed')await assert.rejects(result,/未确认/);else assert.match(await result,application==='applied'?/刷新/:/重启/)
 }}finally{await rm(dir,{recursive:true})}
})
