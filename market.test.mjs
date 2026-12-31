import test from 'node:test'
import assert from 'node:assert/strict'
import {cards,shopPlan,markets} from './market.js'
import {makeLookup} from './lookup.js'
test('商品列表过滤空结果推荐，区分小数和销量，排除 API 书籍',()=>{
 const plan=shopPlan('jd.com','DeepSeek API')
 const nodes=['DeepSeek API上手手册 接口','DeepSeek API接口'].map((s,i)=>({innerText:s+'\n¥\n2\n.\n9\n400人付款',dataset:{sku:String(i)}}))
 globalThis.document={body:{innerText:'暂未找到相关商品'},querySelectorAll:()=>nodes}
 try{assert.equal(cards(plan).rows.length,0);document.body.innerText='';const r=cards(plan).rows;assert.equal(r.length,1);assert.equal(r[0].price,'2.9');assert.equal(r[0].url,'https://item.jd.com/1.html')}finally{delete globalThis.document}
})
test('小米标配排除教程、配件和其他型号，兼容内存单位',()=>{
 const nodes=['小米17 Pro','小米17T','小米17 攻略','小米17 手机壳','小米 17'].map((s,i)=>({innerText:s+' 16GB+512GB\n¥\n4999',dataset:{sku:String(i)}}))
 globalThis.document={body:{innerText:''},querySelectorAll:()=>nodes}
 try{assert.deepEqual(cards(shopPlan('jd.com','小米17 16+512')).rows.map(x=>x.title),['小米 17 16GB+512GB'])}finally{delete globalThis.document}
})
test('询价仅发送公开关键词，遵守禁用和黑名单',async()=>{
 const calls=[],run=makeLookup({shop:async(d,k)=>{calls.push([d,k]);return {rows:[]}}})
 const sites=markets.map((domain,i)=>({name:domain,id:domain,domain,tags:['询价'],category:'购物',enabled:i!==1}))
 await run(sites,{},{task:'商品询价 私人问题'});assert.equal(calls.length,0)
 await run(sites,{blacklist:['jd.com','taobao.com']},{task:'商品询价 私人问题',keyword:'DeepSeek API'});assert.deepEqual(calls,[[markets[0],'DeepSeek API']])
 await run(sites,{},{task:'只查拼多多',keyword:'手机'});assert.deepEqual(calls.slice(1),[['mobile.yangkeduo.com','手机']])
})
test('拼多多只取商品字段与登录标志，按券后价显示',()=>{
 const data={hasLogin:true,ssrListData:{list:[{goodsName:'手机',goodsID:21,priceInfo:'42.6',pricePrefixInfo:'券后',price:5750,private:'never'}]}}
 globalThis.window={rawData:{stores:{store:{data}}}};globalThis.document={body:{innerText:''}}
 try{const read=()=>cards(shopPlan('mobile.yangkeduo.com','手机'));const r=read();assert.equal(r.auth,'已登录');assert.equal(r.rows[0].price,'42.6');assert.equal(r.rows[0].promo,'券后');assert(!JSON.stringify(r).includes('never'));data.hasLogin=false;assert.equal(read().auth,'未登录');delete data.hasLogin;assert.equal(read().auth,'未确认')}finally{delete globalThis.window;delete globalThis.document}
})
