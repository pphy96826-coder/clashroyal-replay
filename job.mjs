import {warm} from './warm.mjs'
import {readLink,normalizeLink} from './origin-web.mjs'
import {memory} from './files.mjs'

export function createJob(request,events){
  const ctrl=new AbortController()
  const signal=ctrl.signal
  let worker,waitForKit=false
  async function source(){
    if(request.file){
      const file=request.file
      if(!file.size||file.size>8*1024*1024)throw Error('请选用 8 MiB 以内的 .replay 或完整单场导出 HTML。')
      const html=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer())
      return {html,kind:'replay'}
    }
    return await readLink(normalizeLink(request.url),{page:request.page||null,tabId:request.tabId??null,signal,
      onBatch:list=>{if(!signal.aborted)events({type:'list',list})},
      onProgress:message=>{if(!signal.aborted)events({type:'step',step:'read',message})}})
  }
  function abort(){ctrl.abort();worker?.terminate()}
  function supply(){
    if(waitForKit&&memory.files.length===22){
      waitForKit=false
      worker.postMessage({type:'supply',files:memory.files})
    }
  }
  async function run(){
    signal.throwIfAborted()
    const result=await source()
    signal.throwIfAborted()
    if(result.kind==='list')return result
    // Data-only snapshot emitted by the trusted exporter. Never re-export
    // externally supplied HTML, a document, or the whole visited page.
    if(!request.file)events({type:'snapshot',tag:result.tag,html:result.html})
    return navigator.locks.request('replay-studio-local-render',{ifAvailable:true},async lock=>{
      if(!lock)throw Error('另一个工坊标签页正在生成回放，请等待完成或先取消。')
      signal.throwIfAborted()
      await warm(signal,events)
      signal.throwIfAborted()
      worker=new Worker('./runtime/worker.mjs',{type:'module',name:'native-replay'})
      try{
        return await new Promise((resolve,reject)=>{
          const fail=()=>reject(Error('浏览器中断了录制进程，请检查可用内存和图形加速。'))
          worker.onerror=worker.onmessageerror=fail
          worker.onmessage=({data})=>{
            if(data.type==='result')data.proof.input=request.file?'file':request.tabId!=null?'selected-site-tab':'site-link'
            if(signal.aborted){data.bitmap?.close();return}
            if(data.type==='failure'){
              reject(Object.assign(Error(data.message),{phase:data.phase,tick:data.tick}));return
            }
            if(data.type==='result'){resolve(data);return}
            if(data.needsFiles)waitForKit=true
            events(data)
            if(data.needsFiles)supply()
          }
          signal.addEventListener('abort',()=>reject(signal.reason),{once:true})
          worker.postMessage({type:'start',html:result.html,tag:result.tag,files:memory.files})
        })
      }finally{
        worker?.terminate();worker=null
      }
    })
  }
  return {run,abort,supply,get waiting(){return waitForKit},get cancelled(){return signal.aborted}}
}
