const $=id=>document.getElementById(id)
const viewer=$('viewer'), player=viewer.querySelector('.player'),video=$('video')
const speed=$('speed')
let url,receipt,unsaved=false
const size=n=>(n/1048576).toFixed(1)+' MiB'
export const hasUnsaved=()=>unsaved
export function present({buffer,proof}){
  const {output,source}=proof
  if(viewer.open)viewer.close()
  video.pause()
  if(url)URL.revokeObjectURL(url)
  if(receipt)URL.revokeObjectURL(receipt)
  url=URL.createObjectURL(new Blob([buffer],{type:'video/'+output.extension}))
  receipt=URL.createObjectURL(new Blob([JSON.stringify(proof,null,2)],{type:'application/json'}))
  for(const [id,href,ext] of [['download',url,output.extension],['proof',receipt,'json']]){
    $(id).href=href
    $(id).download='Replay-'+source.replay_tag+'.'+ext
  }
  $('format').textContent=output.extension.toUpperCase()+' · '+size(output.bytes)
  $('description').textContent='对局 '+source.replay_tag+' · '+output.seconds+' 秒 · '+output.frames+' 帧 · 已核对终局与原声'
  $('videoTag').textContent=source.replay_tag
  $('result').hidden=false
  unsaved=true
  video.src=url
  show(false)
}
function show(enterFullscreen){
  if(!url)return
  if(!viewer.open)viewer.showModal()
  video.playbackRate=Number(speed.value)
  if(enterFullscreen&&player.requestFullscreen&&!document.fullscreenElement)player.requestFullscreen().catch(()=>{})
  video.play().catch(()=>{video.controls=true})
}
$('watch').onclick=()=>show(true)
$('download').onclick=()=>{unsaved=false}
$('leave').onclick=()=>viewer.close()
viewer.onclose=()=>{
  video.pause()
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
}
$('expand').onclick=()=>{
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  else if(player.requestFullscreen)player.requestFullscreen().catch(()=>{})
}
document.addEventListener('fullscreenchange',()=>{
 $('expand').lastChild.textContent=document.fullscreenElement?'退出全屏':'全屏'
})
speed.onchange=()=>{video.playbackRate=Number(speed.value)}
video.addEventListener('ratechange',()=>{
 if([...speed.options].some(o=>Number(o.value)===video.playbackRate))speed.value=String(video.playbackRate)
})
viewer.addEventListener('keydown',e=>{
 if(e.target.closest('button,select,video')||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key===' '){e.preventDefault();video.paused?video.play().catch(()=>{}):video.pause()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault()
   if(Number.isFinite(video.duration))video.currentTime=Math.max(0,Math.min(video.duration,video.currentTime+(e.key==='ArrowLeft'?-5:5)))
 }
})
