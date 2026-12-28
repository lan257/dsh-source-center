function useAlerts(){
 R.useEffect(()=>{
  const key='sources-35a46844:notification', controller=new AbortController()
  let checking=false
  async function poll(){
   if(checking||controller.signal.aborted||window.Notification?.permission!=='granted')return
   checking=true
   try{
    const {alert}=await call('alerts',{},controller.signal)
    if(!alert||controller.signal.aborted||Date.now()-alert.at>3600000||Number(localStorage.getItem(key))>=alert.at)return
    let item,source
    try{const url=new URL(alert.url);if(url.protocol==='https:'&&!url.username&&!url.password)source=url}catch{}
    const headline=String(alert.title||'信息源中心').slice(0,90)
    const body=[String(alert.summary||'中文摘要尚未生成，请到新闻面板查看。').slice(0,200),source?.hostname,alert.count>1?`另有 ${alert.count-1} 条新闻`:null].filter(Boolean).join(' · ')
    const failed=()=>window.dispatchEvent(new Event('source-center:notify-failure'))
    try{item=new Notification(headline,{body,tag:key+alert.at})}catch{failed();return}
    item.onerror=failed
    item.onclick=()=>{if(source)window.open(source.href,'_blank','noopener,noreferrer');else window.focus();item.close()}
    localStorage.setItem(key,String(alert.at))
   }catch{}finally{checking=false}
  }
  poll();const id=setInterval(poll,30000)
  return()=>{controller.abort();clearInterval(id)}
 },[])
}
