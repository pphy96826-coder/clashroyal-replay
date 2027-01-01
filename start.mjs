const panel=document.getElementById('startStatus')
const main=document.querySelector('main')
main.inert=true
const say=text=>{panel.hidden=false;panel.querySelector('span').textContent=text}
const delay=setTimeout(()=>say('正在准备浏览器组件，首次打开需要下载。'),1500)
function limit(promise,ms){
 let timer
 return Promise.race([promise,new Promise(ok=>timer=setTimeout(ok,ms))]).finally(()=>clearTimeout(timer))
}
async function connect(){
 if(!navigator.serviceWorker)return
 const scope=new URL('./',import.meta.url)
 const started=()=>navigator.serviceWorker.controller?.scriptURL===new URL('replay-sw.js',scope).href
 const reg=await navigator.serviceWorker.register('./replay-sw.js',{scope:scope.href,updateViaCache:'none'})
 if(reg.scope!==scope.href||started())return
 await navigator.serviceWorker.ready
 if(!started())await new Promise(ok=>navigator.serviceWorker.addEventListener('controllerchange',ok,{once:true}))
}
try{
 await limit(connect().catch(()=>{}),9000)
 await import('./app.mjs')
 panel.hidden=true
 main.inert=false
}catch{
 say('未能下载浏览器组件。请检查网络后重试，已有文件会保留。')
 const button=panel.querySelector('button')
 button.hidden=false
 button.onclick=()=>location.reload()
}finally{clearTimeout(delay)}
