const shops={
 'mobile.yangkeduo.com':['https://mobile.yangkeduo.com/search_result.html?search_key=','body','https://mobile.yangkeduo.com/goods.html?goods_id='],
 'www.goofish.com':['https://www.goofish.com/search?q=','a[href*="/item?id="]','https://www.goofish.com/item?id='],
 'taobao.com':['https://s.taobao.com/search?q=','a[id^="item_id_"]','https://item.taobao.com/item.htm?id='],
 'jd.com':['https://search.jd.com/Search?enc=utf-8&keyword=','[data-sku]','https://item.jd.com/']
}
export const markets=Object.keys(shops)
export function shopPlan(domain,term){
 if(!markets.includes(domain))throw Error('未知商城')
 const [base,selector,link]=shops[domain]
 return {url:base+encodeURIComponent(term),selector,link,domain,term}
}
export function cards({selector,link,domain,term}){
 const body=document.body.innerText
 if(/没有找到相关宝贝|没有找到你想要的宝贝|暂未找到相关商品|没有找到相关商品/.test(body))return {rows:[]}
 if(/滑动验证|完成验证后|请登录后|登录后查看|安全验证/.test(body))return {error:'需登录或验证',rows:[]}
 const pdd=domain==='mobile.yangkeduo.com',data=pdd?window.rawData?.stores?.store?.data:null
 const auth=data?.hasLogin===true?'已登录':data?.hasLogin===false?'未登录':'未确认'
 const nodes=pdd?(data?.ssrListData?.list||[]):[...document.querySelectorAll(selector)],rows=[],seen=new Set()
 const phone=/小米\s*\d|iphone\s*\d|手机|红米|一加|荣耀|华为|vivo|oppo|pixel\s*\d/i.test(term)&&!/壳|膜|教程|配件|电池|维修|屏幕|充电|租赁|支架|攻略/.test(term)
 const norm=s=>{const v=s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');return phone?v.replace(/xiaomi/g,'小米').replace(/(\d)gb?/g,'$1'):v}
 for(const n of nodes){
  if(pdd&&(!n.goodsName||!/^\d+(?:\.\d{1,2})?$/.test(n.priceInfo)))continue
  const text=pdd?`${n.goodsName}\n¥${n.priceInfo}`:n.innerText||'',title=text.split('\n¥')[0].trim().slice(0,125)
  const price=text.match(/(?:^|\n)[¥￥]\s*(\d+)(?:\s*\.\s*(\d{1,2})(?!\d))?/)
  const id=pdd?String(n.goodsID):domain==='jd.com'?n.dataset.sku:domain==='taobao.com'?n.id.slice(8):new URL(n.href).searchParams.get('id')
  if(!/^\d+$/.test(id)||seen.has(id)||!price||!title||!term.split(/\s+/).every(w=>norm(title.split('\n')[0]).includes(norm(w))))continue
  if(phone){
   if(/教程|攻略|定金|订金|租赁|月租|首付|手机壳|保护壳|钢化膜|展示模型|模型机|样机模型|回收报价|仅配件|只出配件|扩容服务/.test(text.split('\n¥')[0]))continue
   const variant=/小米\s*\d{1,2}\s*(pro\s*max|pro|ultra|max|lite|t\b|s\b)/i
   if(/小米\s*\d/.test(term)&&!variant.test(term)&&/(小米|xiaomi)\s*\d{1,2}\s*(pro|max|ultra|lite|t|s)/i.test(title))continue
  }
  if(/api|token/i.test(term)&&(/教程|图书|教材|入门|著作|出版社|不用接API|无需API|恢复方案|上手|手册|指南|赠金|助力|代金券|实战|编程书|部署方法|视频课|书籍|实操|著\s*\n/i.test(title)||!/(?:额度|中转|直连|api\s*key|token|接口|调用|充值|天卡|月卡|直充|分组|按量|转发)/i.test(title)))continue
  const promo=pdd?String(n.pricePrefixInfo||'').match(/^(券后|补贴后|拼单价|到手价|券后价)$/)?.[0]:text.match(/首单价|优惠后|券后价|到手价/)?.[0]
  seen.add(id);rows.push({title:title.split('\n')[0],price:price[1]+(price[2]?'.'+price[2]:''),promo:promo||'展示价',url:link+id+(domain==='jd.com'?'.html':'')})
  if(rows.length>=15)break
 }
 return {rows,auth,...(!nodes.length?{error:'未识别列表，请检查登录或页面'}:{})}
}
export async function inspectShop(p,plan,parse){
 await p.goto(plan.url)
 await p.waitForFunction(sel=>(sel==='body'?window.rawData?.stores?.store?.data?.ssrListData?.list?.length:!!document.querySelector(sel))||/没有找到|暂未找到|请登录后|安全验证/.test(document.body.innerText),plan.selector,{timeout:6500}).catch(()=>{})
 if(plan.domain==='mobile.yangkeduo.com'&&new URL(await p.url()).pathname==='/login.html')return {rows:[],auth:'未登录',error:'需要登录拼多多'}
 if(new URL(await p.url()).hostname!==new URL(plan.url).hostname)return {rows:[],error:'已跳转，请检查登录或验证'}
 return p.evaluate(parse,plan)
}
