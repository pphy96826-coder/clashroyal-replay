// Everything after reading the source runs in this private extension worker.
import {createLinker} from '../linker/linker.mjs'
import {createEngine} from '../engine/engine.mjs'
import {simulate} from '../replay/simulate.mjs'
import {createGPU} from '../graphics/gpu.mjs'
import {createMux} from '../mux/mux.mjs'
import {check,digest} from './boot.mjs'
import {materials,render} from './renderer.mjs'
import {stateCheck,soundCheck} from './validate.mjs'

let active=false, supply, phase='link', tick=0
const now=()=>performance.now()
const update=(step,message,extra={})=>{
 phase=step
 postMessage({type:'step',step,message,...extra})
}
const clean=e=>{
 if(e?.trials?.length&&e.trials.every(x=>x.status==='rejected'&&x.error?.startsWith('Invalid, incomplete')))
   return '单场数据不完整或当前模式不支持，请选择完整的排位或友谊 1v1 回放。'
 if(e?.trials?.length){
   const rows=e.trials.map(t=>t.source_comparison).filter(Boolean)
   if(rows.length){
     // Describe only fields from drawn comparisons. Never echo a player, a URL or raw HTML.
     const reasons=[]
     if(rows.every(r=>!r.outcome_matches))reasons.push('胜负')
     if(rows.every(r=>r.sides.some(s=>!s.hp_matches)))reasons.push('塔血')
     if(rows.every(r=>r.sides.some(s=>!s.leaked_matches)))reasons.push('漏费')
     if(rows.every(r=>!r.duration_matches_at_page_precision)){
       const r=rows[0],s=r.expected_duration_seconds
       reasons.push(Number.isSafeInteger(s)&&rows.every(x=>x.native_terminal_tick===r.native_terminal_tick)?
         '时长（网页 '+s+' 秒，重建 '+(r.native_terminal_tick/20).toFixed(2)+' 秒）':'时长')
     }
     return '终局核对失败。'+(reasons.length?reasons.join('、')+'不一致。':'没有一次重建能同时匹配胜负、塔血、漏费和时长。')+'已停止生成。'
   }
 }
 const text=String(e?.message||'')
 const why=text.replace(/[\u0000-\u001f\u202a-\u202e]/g,' ').replace(/\b(?:chrome-extension|https?|file):\/\/\S+/g,'').slice(0,140)
 if(why.includes('Linker')||why.includes('offline 270104'))return '未能载入回放解析组件。请检查网络，连接恢复后重试。'
 if(why.includes('Invalid, incomplete'))return '缺少完整回放数据，或对战模式暂不支持。请检查所选对局。'
 if(why.includes('WebGL2')||why.includes('context lost'))return '浏览器图形加速不可用。请启用硬件加速后重试。'
 if(why.includes('read')&&e?.name==='NotReadableError')return '本地文件已变动，请重新选择资源目录。'
 if(e?.name==='RangeError'&&/memory|allocation/i.test(why))return '浏览器可用内存不足，请关闭其他占用内存的标签页后重试。'
 if(why.includes('WebAssembly.Suspending'))return '请升级到支持 WebAssembly JSPI 的桌面版 Edge 或 Chrome。'
 return why||'当前浏览器无法完成此场回放。'
}
async function run({html,tag,files}){
 const t0=now(),ledger={}
 let linker,gpu,mux,kit,media,preview,preview2d,latestPreview=-Infinity
 try{
   check(typeof WebAssembly.Suspending==='function'&&typeof WebAssembly.promising==='function','请使用支持 WebAssembly JSPI 的桌面版 Edge 或 Chrome。')
   check(typeof OffscreenCanvas==='function'&&typeof VideoEncoder==='function'&&typeof AudioEncoder==='function','浏览器缺少 WebCodecs 或离屏画布。')
   update('link','正在离线解析双方卡组与出牌记录')
   linker=await createLinker()
   const engine=await createEngine()
   const frames=[]
   update('battle','正在按出牌顺序重算战斗')
   const match=await simulate({linker,engine,html,tag,
     onProgress:({attempt,matched})=>update('battle',matched?'正在逐刻复验战斗':'正在核对开局与终局',{attempt}),
     onFrame:f=>frames.push(f)})
   linker.close();linker=null;html=null
   const {summary,fixture}=match
   const n=summary.final_tick
   check(summary.source_comparison.observed_end_matches===true&&summary.n209_roundtrip_identical&&
     n+1===frames.length&&n>0&&n<=8000,'网页终局或命令复验失败')
   const identity={tag:summary.replay_tag,actions:summary.source_actions,frames:n}
   ledger.battleMs=Math.round(now()-t0)
   postMessage({type:'battle',...identity,summary})
   let waiting=0
   if(!files?.length){
      const mark=now()
      update('kit','终局一致。请选择 17.456.270104 资源目录',{needsFiles:true})
      files=await new Promise(resolve=>{supply=resolve})
      waiting=now()-mark
   }
   const t1=now()
   update('kit','正在逐个校验本机资源')
   kit=await materials(files,({verified,files:count})=>update('kit','正在校验本机资源',{verified,count}))
   ledger.kitMs=Math.round(now()-t1)
   update('boot','正在启动离线图形与原声组件')
   const canvas=new OffscreenCanvas(1080,1920)
   let lastFrame,swaps=0,mode='-',format='-'
   gpu=await createGPU({canvas,onFrame:f=>{lastFrame=f;swaps++},onProgress:p=>{mode=p.astc}})
   let stamp=now(),renderStart=0
   const previewFrame=i=>{
     if(now()-latestPreview<4000&&i!==n)return
     latestPreview=now()
     try{
       if(!preview){
         preview=new OffscreenCanvas(180,320)
         preview2d=preview.getContext('2d',{alpha:false})
       }
       preview2d.drawImage(canvas,0,0,180,320)
       const bitmap=preview.transferToImageBitmap()
       postMessage({type:'preview',frame:i,bitmap},[bitmap])
     }catch{latestPreview=Infinity}
   }
   const start=now()
   media=await render({materials:kit,fixture,gpu,expected:n,
     onTrace:p=>{
       if(tick===0&&p.stage?.startsWith('GAME_JNI_RESULT'))update('boot','正在初始化本地场景')
       if(tick===0&&p.op&&p.id>=1000)update('boot','正在加载场景材质和原声 · '+p.id.toLocaleString('zh-CN')+' 条指令')
       if(tick===0&&p.stage?.startsWith('RENDER_CLOCK_BOUND'))update('boot','已接入原生战斗时钟')
     },
     onSwap:async m=>{
       const i=tick=m.frames
       check(swaps===i&&lastFrame.frame===i&&lastFrame.tick===i&&lastFrame.end===m.end&&
          lastFrame.begin===m.end-2400,'原生画面时钟不连续')
       if(!mux){
         renderStart=now()
         ledger.bootMs=Math.round(renderStart-start)
         mux=await createMux({canvas,frames:n,onProgress:(stage,ratio,info)=>{
           format=info.extension
           if(stage==='原声编码'||stage==='封装校验')update('mux',stage,{ratio})
         }})
       }
       await mux.add(i)
       previewFrame(i)
       if(i===1||i===n||now()-stamp>=450){
         stamp=now()
         update('render',i===n?'正在取回原声和终局数据':'正在绘制并编码原生画面',
           {frame:i,frames:n,spent:Math.round(stamp-renderStart),format})
       }
     }
   })
   ledger.drawMs=Math.round(now()-renderStart)
   ledger.resourcePages={...kit.pageStats}
   kit=null
   const gl=canvas.getContext('webgl2')
   check(!gl.isContextLost()&&gl.getError()===0&&swaps===n&&tick===n,'原生图形流不完整')
   update('verify','正在核对每个战斗刻、音频区间和最终塔血')
   const state=await stateCheck(media,frames)
   const {pcm,levels}=soundCheck(media)
   const checkAt=now()
   const proof={version:'17.456.270104',pipeline:'browser-local-v1',source:summary,
     checks:{resourceVersion:'17.456.270104',build:summary.build,nativeRoundtrip:'not-performed',
       verified:'observed-end, n209-command-roundtrip, selected-raw-state-fields, render-clock, audio-clock',
       unproven:['historical-seed','historical-balance-version']},
     fixtureHash:await digest(new TextEncoder().encode(JSON.stringify(fixture,null,2)+'\n')),
     simulationFrames:frames.length,graphics:{draws:media.draws,operations:media.id,bytes:media.traffic,astc:mode},
     state,clock:{origin:media.origin,end:media.end,samples:pcm.length/4,frames:n,rate:48000,perFrame:2400,
       ...levels,pcmHash:await digest(pcm)},timings:ledger}
   frames.length=0;media=null
   update('mux','正在封装视频和原声音轨',{ratio:0.9})
   const {buffer,stats}=await mux.finish(pcm)
   check(stats.packets===n&&stats.samples===n*2400&&stats.audioPackets>0&&
     ['mp4','webm'].includes(stats.extension)&&buffer instanceof ArrayBuffer&&stats.bytes===buffer.byteLength,
     '输出视频缺少画面或原声')
   proof.output={...stats,sha256:await digest(buffer)}
   ledger.muxMs=Math.round(now()-checkAt)
   ledger.totalMs=Math.round(now()-t0-waiting)
   postMessage({type:'result',proof,buffer},[buffer])
 }finally{
   linker?.close()
   try{await mux?.close()}catch{}
   gpu?.close()
 }
}
self.onmessage=({data})=>{
 if(data?.type==='supply'&&supply){
   const resolve=supply;supply=null;resolve(data.files);return
 }
 if(active||data?.type!=='start')return
 active=true
 run(data).catch(e=>postMessage({type:'failure',phase,tick,message:clean(e)}))
}
