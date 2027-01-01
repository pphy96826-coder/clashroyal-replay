import * as core from '../kernel/web.mjs'
import {check,digest,boot,script,prepareImage} from './boot.mjs'
import {transport} from './protocol.mjs'
import {createInputs} from './files.mjs'
import {publicImage} from '../kit.mjs'

const getFile=async path=>{
 const r=await fetch(new URL(path,import.meta.url),{redirect:'error',credentials:'omit'})
 check(r.ok,'缺少本地文件')
 return r
}
export async function materials(files,progress){
 const doc=await (await getFile('../platform/inputs.json')).json()
 const byName=new Map(files.map(f=>[f.name,f]))
 const publicKit=byName.get('render-start.cpio.gz')?.size===publicImage.bytes
 if(publicKit){
   const image=doc.files.find(e=>e.file==='render-start.cpio.gz')
   Object.assign(image,publicImage)
 }
 check(doc.revision==='17.456.270104'&&doc.files.length===22&&byName.size===files.length,'资源版本或文件数量异常')
 for(const {file,bytes} of doc.files){
   check(byName.get(file)?.size===bytes,'请选择配套文件 '+file)
 }
 const pages=await (await getFile('../platform/pages.json')).json()
 const entries=createInputs(core,doc.files.filter(e=>e.file.endsWith('.apk')),pages)
 const adapters={}
 const mod=await WebAssembly.compileStreaming(await getFile('../kernel/unkernel.wasm'))
 const base=core.bundledBoot(mod)
 for(const [name,meta] of Object.entries(doc.adapters)){
   const raw=new Uint8Array(await (await getFile('../platform/'+meta.file)).arrayBuffer())
   check(raw.length===meta.bytes&&await digest(raw)===meta.sha256,'传输组件校验失败')
   adapters[name]=raw
 }
 let initrd,done=0
 for(const meta of doc.files){
   const {file,sha256}=meta
   const source=byName.get(file)
   if(file==='render-start.cpio.gz'){
     const raw=new Uint8Array(await source.arrayBuffer())
     check(await digest(raw)===sha256,'文件校验失败 '+file)
     initrd=await prepareImage(base.initrd,raw,adapters,publicKit?publicImage.raw:168904376)
   }else await entries.attach(meta,source)
   progress({verified:++done,files:doc.files.length})
 }
 return {mod,inputs:entries.fs,pageStats:entries.stats,initrd}
}
export async function diagnostics(proc,progress){
 const log={audio:false,stages:[],frames:0,audioEnd:null,clock:null,valid:true}
 const read=async stream=>{
   let left=''
   for await(const t of stream.pipeThrough(new TextDecoderStream())){
     const parts=(left+t).split('\n')
     left=parts.pop()
     check(left.length<1024*1024,'运行日志超长')
     for(const line of parts){
       const p=line.endsWith('\r')?line.slice(0,-1):line
       if(p==='render_audio_export_complete=true'){
          if(log.audio)log.valid=false
          log.audio=true
       }
       if(p.startsWith('RENDER_CLOCK_STEP=')){
          const k=++log.frames
          if(p!=='RENDER_CLOCK_STEP=frame:'+k+' before:'+(k-1)+' after:'+k)log.valid=false
       }
       if(p.startsWith('RENDER_CLOCK_COMPLETE=')){
          const end=/^RENDER_CLOCK_COMPLETE=frames:(\d+) tick:(\d+) audio_origin:(\d+) audio_end:(\d+) terminal:1$/.exec(p)
          if(!end||log.clock)log.valid=false
          else log.clock=end.slice(1).map(Number)
       }
       if(p.startsWith('render_audio_final_clock=')){
          const a=/^render_audio_final_clock=\{"samples":(\d+),"rate":48000\}$/.exec(p)
          if(!a||log.audioEnd!==null)log.valid=false
          else log.audioEnd=Number(a[1])
       }
       if(/^(?:RENDER_STAGE_BEGIN|RENDER_STAGE_RETURNED|RENDER_CLOCK_BOUND|RENDER_CLOCK_COMPLETE|RENDER_DISPLAY_PROFILE|ADAPTER_RESULT|BOOTSTRAP_JNI_RESULT|GAME_JNI_RESULT|render_audio_export_complete|render_bridge_error|render_audio_configuration_error|render_remote_error|NATIVE_FAILURE|LOAD_ERROR|RENDER_FAIL|render_error|render_scene_error|render_audio_output)=/.test(p)) {
         log.stages.push(p.slice(0,160));if(log.stages.length>48)log.stages.shift()
         progress({stage:p.slice(0,160)})
       }
     }
   }
 }
 const [, ,end]=await Promise.all([read(proc.stderr),read(proc.stdout),proc.ended])
 return {...log,end}
}
export async function render({materials:assets,fixture,gpu,expected,onTrace=()=>{},onSwap,onBoot}){
 const raw=JSON.stringify(fixture)
 check(raw.length>10&&raw.length<1048576&&expected>0&&expected<=8000,'渲染输入长度不正确')
 const vm=await boot(core,assets.mod,assets.initrd,assets.inputs,raw)
 const listener=vm.vsock.listen(55431)
 let done
 vm.onOutput(b=>{
  const s=new TextDecoder().decode(b)
  if(/kernel panic|unhandled|not implemented|BUG:|Out of memory|trap/i.test(s))onTrace({kernel:s.slice(0,110)})
 })
 try{
  check(!vm.net,'意外的网络设备')
  onBoot?.(vm)
  const proc=await vm.spawn('/bin/sh',['-c',script],{pty:false})
  await proc.stdin.close()
  done=diagnostics(proc,onTrace)
  done.catch(()=>{})
  const sock=await Promise.race([listener.accept(),done.then(()=>null)])
  if(!sock) {
    const d=await done;onTrace({exit:d.end})
    throw Error('原生图形组件未启动')
  }
  const report=await transport(sock,{gpu,expected,onTrace,onSwap})
  const result=await done
  onTrace({exit:result.end,frames:result.frames,hasAudio:result.audio})
  check(result.end?.type==='exit'&&result.end.code===107&&result.audio&&result.frames===report.frames,'原生运行未完成')
  const [frames,tick,origin,end]=result.clock||[]
  check(result.valid&&frames===expected&&tick===expected&&origin===report.origin&&end===report.end&&
    result.audioEnd===report.end,'原生帧或声音时钟缺少确认')
  const states=await vm.exec('/bin/cat',['/dev/vport-states'],{encoding:'buffer',maxBuffer:128*1024*1024})
  check(states.exitCode===0&&states.stdout.length>24,'原生状态缺失')
  return {...report,states:states.stdout,result}
 }finally{
  listener.close()
  vm.stop()
 }
}
