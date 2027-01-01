import {memory,restore,resume,forget,choose,fromFiles,download} from './files.mjs'
import {createJob} from './job.mjs'
import {present,hasUnsaved} from './viewer.mjs'
import {normalizeLink,inspectReader,onReaderStatus} from './origin-web.mjs'

const $=id=>document.getElementById(id)
const list=$('list'),panel=document.querySelector('.render'),entry=$('entry')
const clock=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
const label={read:'读取对局',link:'解析回放',battle:'重建战斗',kit:'校验本地资源',boot:'启动原生画面',render:'正在生成回放',verify:'核对战斗和音画',mux:'合成视频',done:'回放已生成'}
const steps={read:0,link:0,battle:1,kit:2,boot:2,render:2,verify:3,mux:3,done:4}
const kitDefault=$('kitNote').textContent
let task,loading=false,lastPage,partial,pendingGame,step='',started=0,timer,retry,proof,wakeLock
function note(message,callback){
  $('notice').hidden=!message
  $('notice').querySelector('p').textContent=message||''
  retry=callback
  $('retry').hidden=!retry
  if(message)$('notice').scrollIntoView({block:'nearest'})
  if(message)$('headline').setAttribute('title',message)
  else $('headline').removeAttribute('title')
}
function controls(){
  const busy=!!task||loading&&!transfer
  for(const x of [entry.querySelector('input'),$('opened'),$('import'),$('read'),$('checkReader'),$('renewReader')])x.disabled=busy
  for(const x of list.querySelectorAll('button'))x.disabled=busy&&!(partial&&task&&!task.cancelled&&x.closest('.battle'))
  for(const x of [$('pick'),$('pickFiles'),$('forget'),$('fetchKit')])x.disabled=loading||!!(task&&!task.waiting)
  $('stop').hidden=!task
  $('read').querySelector('span').textContent=task?'处理中':/\/replay\?/.test($('url').value)?'生成回放':'读取对战'
  $('assets').classList.toggle('waiting',!!task?.waiting)
  panel.classList.toggle('active',!!task)
}
function updateKit(){
  const ready=memory.files.length===22
  $('assets').toggleAttribute('data-ready',ready)
  $('kitTag').textContent=ready?'已选择':memory.handle?'待授权':'未选择'
  $('pick').textContent=ready?'更换目录':memory.handle?'允许读取':'选择文件夹'
  $('forget').hidden=!ready&&!memory.handle
  $('fetchKit').hidden=ready||!!transfer
  $('kitNote').textContent=ready?
    '已选 22 个文件，生成时逐个校验。'+(memory.handle?'此浏览器已关联目录。':'仅本页可用。')
    :memory.handle?'点击「允许读取」以复用上次的目录。':kitDefault
  controls()
}
async function pick(fn){
  if(loading||task&&!task.waiting)return
  loading=true;controls()
  try{
    await fn()
    task?.supply()
    if(!retry)note('')
  }catch(e){
    if(e.name!=='AbortError')note(e.name==='NotAllowedError'||e.name==='SecurityError'?'当前目录无法读取，请手动选取全部 22 个文件。':e.message)
  }finally{loading=false;updateKit()}
}
$('pickFiles').onclick=()=>$('kit').click()
$('pick').onclick=()=>{
  if(memory.handle&&!memory.files.length)return pick(resume)
  if(window.showDirectoryPicker)return pick(choose)
  $('directory').click()
}
let transfer=null
$('forget').onclick=()=>pick(async()=>{await forget();$('kitReport').hidden=true})
$('pauseKit').onclick=()=>transfer?.abort()
$('fetchKit').onclick=()=>pick(async()=>{
  transfer=new AbortController()
  controls()
  const bar=$('kitProgress'),caption=$('kitReport')
  $('fetchKit').hidden=true
  $('pauseKit').hidden=false
  bar.value=0;bar.hidden=false;caption.hidden=false
  caption.textContent='选择保存位置。已有文件会先校验，未完成的下载可从原目录继续。'
  try{
    await download(transfer.signal,({received,total,done,reused})=>{
      bar.value=received/total*100
      caption.textContent='已校验 '+(received/1e6).toFixed(1)+' / '+(total/1e6).toFixed(1)+' MB · '+done+' / 22 个文件'+(reused?' · 复用 '+(reused/1e6).toFixed(1)+' MB':'')
    })
    caption.textContent='下载完成，已关联 21 个 APK 和 1 个运行镜像。'
  }catch(e){
    if(transfer.signal.aborted)caption.textContent='已暂停。再次下载时选择原目录即可继续。'
    else if(!bar.value)caption.hidden=true
    if(e.name==='NotAllowedError'||e.name==='SecurityError')throw Error('没有目标文件夹的读写权限。请重新选择目录并允许保存。')
    if(e.name==='NoModificationAllowedError')throw Error('资源文件正在使用中。请关闭其他下载任务后再选原目录。')
    if(e.name==='QuotaExceededError')throw Error('磁盘空间不足，释放空间后可从原目录继续。')
    throw e
  }finally{
    bar.hidden=true;$('pauseKit').hidden=true;transfer=null
  }
})
for(const input of [$('kit'),$('directory')])input.onchange=()=>{
  const files=[...input.files];input.value=''
  if(files.length)pick(()=>fromFiles(files))
}

function resetPreview(){
  $('preview').hidden=true;$('court').hidden=false
  $('screen').classList.remove('preview')
  $('scene').textContent='原生回放';$('length').textContent='立体声'
  $('metrics').hidden=true
}
function locationStep(which){
  step=which
  document.querySelectorAll('.steps li').forEach((el,n)=>{
    el.className=steps[which]>n?'complete':steps[which]===n?'current':''
    el.querySelector('i').textContent=el.className==='complete'?'✓':String(n+1)
  })
}
let replayURL
function event(d){
  if(d.type==='list'){
    if(!partial && !task)return
    showList(d.list,true)
    return
  }
  if(d.type==='snapshot'){
    if(replayURL)URL.revokeObjectURL(replayURL)
    replayURL=URL.createObjectURL(new Blob([d.html],{type:'application/octet-stream'}))
    $('localTag').textContent='对局 '+d.tag
    $('saveReplay').href=replayURL
    $('saveReplay').download='Replay-'+d.tag+'.replay'
    $('localReplay').hidden=false
    return
  }
  if(d.type==='preview'){
    const canvas=$('preview')
    try{canvas.getContext('2d').drawImage(d.bitmap,0,0);canvas.hidden=false;$('court').hidden=true;$('screen').classList.add('preview')}
    finally{d.bitmap.close()}
    return
  }
  const metric=$('metrics')
  if(d.type==='battle'){
    $('length').textContent=clock(d.frames/20)
    metric.hidden=false;metric.textContent=d.actions+' 条操作 · '+d.frames+' 帧 · 终局已核对'
    return
  }
  if(d.type!=='step')return
  const {step:k,message,frame,frames}=d
  if(k!==step)locationStep(k)
  $('headline').textContent=d.needsFiles?'等待本地资源':label[k]
  const line=message+(d.verified?' · '+d.verified+' / '+d.count:'')+(d.attempt>1?' · 第 '+d.attempt+' 次':'')
  if(!pendingGame&&$('message').textContent!==line)$('message').textContent=line
  const bar=$('progress')
  bar.hidden=!!d.needsFiles
  if(k==='render'){
    bar.value=100*frame/frames
    $('scene').textContent=d.format.toUpperCase()
    metric.hidden=false
    const left=frame<50||frame===frames?'':' · 预计还需 '+clock(d.spent/1000*(frames-frame)/frame)
    metric.textContent=frame+' / '+frames+' 帧 · '+Math.floor(bar.value)+'%'+left
  }else if(k==='mux'){bar.value=100*d.ratio;metric.textContent='正在封装游戏原声和视频'}
  else if(k==='kit'&&d.verified)bar.value=100*d.verified/d.count
  else bar.removeAttribute('value')
  controls()
  if(d.needsFiles)$('assets').scrollIntoView({block:'nearest'})
}
const item=(type,text,cls)=>{
  const el=document.createElement(type)
  if(text!==undefined)el.textContent=text
  if(cls)el.className=cls
  return el
}
$('opened').onclick=()=>{
 const el=document.createElement('a')
 el.href='./reader.zip';el.download='Replay-Studio-Reader.zip';el.click()
 if(!$('setupInfo').open)$('setupInfo').open=true
}
$('quickHelp').onclick=()=>$('manual').showModal()
const readerState=$('readerState')
let readerProbe=null
onReaderStatus(info=>{
 const failed=!!info.error && info.error!=='cancelled'
 $('renewReader').hidden=!failed
 readerState.dataset.state=failed?'failed':info.checking||info.error?'idle':'ready'
 readerState.textContent=info.checking?'连接中…':info.error==='cancelled'?'未检测':
    failed?(info.error==='install'?'本页未接入':info.error==='waking'?'启动超时':'连接中断'):
    info.legacy?'已连接 · 旧版未报告版本':'已连接 · '+info.version
 if(failed)$('setupInfo').open=true
})
$('checkReader').onclick=async()=>{
 if(task||readerProbe)return
 const ctrl=readerProbe=new AbortController()
 $('checkReader').disabled=true
 try{
   await inspectReader({signal:ctrl.signal})
   if(bridgeError&&!task){
     note('')
     $('headline').textContent='读取器已连接'
     $('message').textContent='请点击「读取对战」继续。'
     bridgeError=false
   }
 }catch(err){if(!task&&err.name!=='AbortError'){bridgeError=true;note(err.message,()=>$('checkReader').click())}}
 finally{readerProbe=null;$('checkReader').disabled=!!task}
}
let bridgeError=false
$('renewReader').onclick=()=>{
 if(task)return
 const href=new URL(location.href)
 href.hash=''
 try{href.hash='link='+encodeURIComponent(normalizeLink($('url').value.trim()))}catch{}
 window.open(href.href,'_blank','noopener,noreferrer')
}
const localTime=new Intl.DateTimeFormat('zh-CN',{dateStyle:'medium',timeStyle:'short',hour12:false})
function showList(result,more=false){
  const prior=partial
  const first=!prior
  const body=list.querySelector('.listBody')
  const prefix=prior?.url===result.url && prior.battles.length<=result.battles.length &&
    prior.battles.every((g,i)=>JSON.stringify(g)===JSON.stringify(result.battles[i]))
  if(!prefix)body.replaceChildren()
  partial=more?result:null
  if(!more)lastPage=result
  const possible=result.battles.filter(x=>x.playable).length
  $('count').textContent=(more?'已读取 ':'共 ')+result.battles.length+' 场 · '+possible+' 场有可读取的回放'+(more?' · 正在补齐列表':'')
  for(const game of result.battles.slice(prefix?prior.battles.length:0)){
    const el=item('div',undefined,'battle'),info=item('div')
    const time=localTime.format(new Date(game.time*1000))
    info.append(item('h3',game.team+'  '+(game.score||'vs')+'  '+game.opponent),
      item('p',[time,game.mode,game.tag].filter(Boolean).join(' · ')))
    el.append(info)
    if(game.playable){
      const btn=item('button','生成回放','main')
      const choice={url:game.url,page:result.url,tabId:result.tabId}
      btn.onclick=()=>{
        if(!partial||!task)return start(choice)
        const cancel=pendingGame?.url===choice.url
        for(const b of body.querySelectorAll('[aria-pressed="true"]')){
          b.removeAttribute('aria-pressed');b.textContent='生成回放'
        }
        pendingGame=cancel?null:choice
        if(!cancel){
          btn.setAttribute('aria-pressed','true')
          btn.textContent='已选中 · 取消'
        }
        $('message').textContent=cancel?$('count').textContent:'已选中 '+game.tag+'，列表读完后将请求单场授权。'
      }
      el.append(btn)
    }else el.append(item('span',game.reason,'small'))
    body.append(el)
  }
  for(const [id,url]of[['prev',result.previous],['next',result.next]]){
    $(id).hidden=!url
    $(id).onclick=()=>{if(url){$('url').value=url;start({url})}}
  }
  $('refresh').onclick=()=>start({url:result.url,tabId:result.tabId})
  list.hidden=false
  locationStep('link')
  $('headline').textContent=more?'正在补齐对战':'请选择一场对局'
  if(!pendingGame)$('message').textContent=$('count').textContent
  $('progress').hidden=!more
  if(first&&innerWidth<=800)list.scrollIntoView({block:'start'})
  controls()
}
async function holdScreen(owner){
  if(!navigator.wakeLock||document.hidden||wakeLock)return
  try{
    const handle=await navigator.wakeLock.request('screen')
    if(owner!==task||!owner){await handle.release();return}
    wakeLock=handle
    handle.addEventListener('release',()=>{if(wakeLock===handle)wakeLock=null})
  }catch{}
}
document.addEventListener('visibilitychange',()=>{if(task&&!document.hidden)holdScreen(task)})
function finish(){
  clearInterval(timer)
  if(wakeLock)wakeLock.release().catch(()=>{})
  wakeLock=null
  task=null
  controls()
}
async function start(request){
  if(task||loading&&!transfer)return
  if(hasUnsaved()&&(request.file||request.page||request.url?.includes('/replay?'))&&
     !confirm('上一段回放还没有保存。新回放成功后将替换它，继续生成吗？'))return
  note('')
  readerProbe?.abort()
  bridgeError=false
  started=performance.now()
  const job=createJob(request,event)
  task=job;holdScreen(job)
  partial=null
  pendingGame=null
  let nextGame
  resetPreview()
  if(!request.page)list.hidden=true
  $('clock').textContent='0:00'
  timer=setInterval(()=>{$('clock').textContent=clock((performance.now()-started)/1000)},1000)
  event({type:'step',step:'read',message:request.file?'正在读取本地回放文件':'正在读取 RoyaleAPI 对战数据'})
  if(request.page)panel.scrollIntoView({block:'nearest'})
  try{
    const output=await job.run()
    if(job.cancelled)return
    if(output.kind==='list'){
      if(pendingGame&&output.battles.some(g=>g.playable&&g.url===pendingGame.url))nextGame=pendingGame
      showList(output);return
    }
    proof=output.proof
    present(output)
    locationStep('done')
    $('progress').value=100;$('progress').hidden=false
    $('headline').textContent=label.done
    $('message').textContent='画面、原声和全部 '+proof.state.ticks+' 个战斗状态已核对。'
    $('metrics').textContent='用时 '+clock(proof.timings.totalMs/1000)+' · '+proof.output.frames+' 帧 · 48 kHz'
  }catch(err){
    const stopped=job.cancelled||err.name==='AbortError'
    if(stopped)resetPreview()
    if(partial){
      if(stopped||['more_timeout','connection','timeout','reader_timeout'].includes(err.code)){
        lastPage=partial
        $('count').textContent='仅显示已读取的 '+partial.battles.length+' 场 · 列表未读完，可刷新补齐'
      }else{
        list.hidden=true;lastPage=null
      }
      partial=null
    }
    locationStep('')
    $('headline').textContent=stopped?'已取消':'未能完成'
    $('message').textContent=stopped?'可以重新选择一场对局。':'请检查提示后重试。'
    $('progress').hidden=true
    if(!stopped){
      bridgeError=['install','offline','waking','connection'].includes(err.code)
      if(err.phase==='kit'){memory.files=[];updateKit()}
      note(err.message+(err.tick?'（第 '+err.tick+' 帧）':''),()=>start(request))
    }
  }finally{
    if(task===job){
      pendingGame=null
      for(const b of list.querySelectorAll('[aria-pressed="true"]')){
        b.removeAttribute('aria-pressed');b.textContent='生成回放'
      }
      finish()
      if(nextGame&&!job.cancelled)start(nextGame)
    }
  }
}
$('stop').onclick=()=>{if(task){$('stop').disabled=true;task.abort();$('stop').disabled=false}}
$('retry').onclick=()=>retry?.()
entry.onsubmit=e=>{e.preventDefault();start({url:$('url').value.trim()})}
$('url').oninput=()=>{if(task)return;note('');controls()
  try{list.hidden=!lastPage||normalizeLink($('url').value)!==lastPage.url}catch{list.hidden=true}}
$('import').onclick=()=>$('html').click()
$('html').onchange=()=>{const file=$('html').files[0];$('html').value='';if(file)start({file})}
$('help').onclick=()=>$('manual').showModal()
$('dismiss').onclick=()=>$('manual').close()
addEventListener('beforeunload',e=>{if(task||transfer||hasUnsaved()){e.preventDefault();e.returnValue=true}})
// A link in the fragment can prefill the form but never starts a request.
if(location.hash.startsWith('#link=')){
  try{$('url').value=normalizeLink(new URLSearchParams(location.hash.slice(1)).get('link'))}catch{}
  history.replaceState(null,'',location.pathname)
}
updateKit()
await pick(restore)
