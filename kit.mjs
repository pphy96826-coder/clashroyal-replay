// No credentials and no remote executable code. This manifest is bundled with the app.
const revision='17.456.270104'
const signature='da0712d972749641b0dfa24b8ff7cbdcd04c8ba3432b325ecd2fdb4325b7eed8'
const endpoint='https://royale-replay-studio-pw.pphy96826.chatgpt.site/api/browser-kit/'
export const publicImage=Object.freeze({
  bytes:106299956,raw:165350528,sha256:'1077fbfa70d8f538c129fb8d950be28cc2b5d7bcaaf02d41a14a90b7ba7fca56'
})
export const folderName='Replay-Studio-270104-'+signature.slice(0,8)
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')
const invalid=()=>{throw Error('资源清单与当前工坊版本不匹配，请更新工坊。')}
export async function manifest(files){
 let data
 try{
  const r=await fetch(new URL('./platform/kit.json',import.meta.url),{credentials:'omit',redirect:'error'})
  if(!r.ok)throw Error()
  data=await r.arrayBuffer()
 }catch{throw Error('未能读取资源清单，请刷新工坊后重试。')}
 if(await hash(data)!==signature)invalid()
 const doc=JSON.parse(new TextDecoder().decode(data))
 if(doc.revision!==revision||doc.imageBytes!==publicImage.raw||doc.split!==8388608||
   files.length!==22||doc.files.length!==22||new Set(doc.files.map(e=>e.file)).size!==22)invalid()
 let size=0
 for(const entry of doc.files){
   const pin=entry.file==='render-start.cpio.gz'?publicImage:files.find(f=>f.file===entry.file)
   if(!pin||pin.sha256!==entry.sha256||pin.bytes!==entry.bytes||!/^[a-zA-Z0-9_.-]+$/.test(entry.file)||
     entry.parts.length!==Math.ceil(entry.bytes/doc.split)||entry.parts.some(x=>!/^[0-9a-f]{64}$/.test(x)))invalid()
   size+=entry.bytes
 }
 if(size!==doc.bytes)invalid()
 return doc
}
const conflict=()=>{throw Error('发现内容不同的本地文件，已保留原件。请换一个空目录。')}
const abort=s=>{if(s.aborted)throw s.reason}
function downloadError(status,timeout,kind){
 const more='请稍后点「下载并使用」并选择原目录续传。'
 if(timeout)return Error('下载中断，资源服务 90 秒未返回数据。'+more)
 if(status===404||status===410)return Error('下载中断，资源服务找不到所需分片（HTTP '+status+'）。'+more)
 if(status===401||status===403)return Error('下载中断，资源服务拒绝访问（HTTP '+status+'）。'+more)
 if(status===429)return Error('下载中断，资源服务请求过多（HTTP 429）。'+more)
 if(status)return Error('下载中断，资源服务返回 HTTP '+status+'。'+more)
 if(['digest','size','length'].includes(kind))return Error('下载内容校验失败，已停止写入。'+more)
 return Error('下载中断，浏览器未能读取资源。请检查网络连接，重选原目录可续传。')
}
async function getBlock(id,len,signal){
 for(let attempt=0;attempt<3;attempt++){
   abort(signal)
   const ctl=new AbortController(),stop=()=>ctl.abort()
   signal.addEventListener('abort',stop,{once:true})
   let timeout,stalled=false,status=0
   function arm(){
     clearTimeout(timeout)
     timeout=setTimeout(()=>{stalled=true;stop()},90000)
   }
   arm()
   try{
     const r=await fetch(endpoint+id,{signal:ctl.signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})
     if(r.status!==200||!r.body){status=r.status;throw Error('http')}
     arm()
     const length=r.headers.get('Content-Length')
     if(length!==null&&Number(length)!==len)throw Error('length')
     const reader=r.body.getReader(),buf=new Uint8Array(len)
     let at=0
     for(;;){
       const {done,value}=await reader.read()
       if(done)break
       if(at+value.length>len){await reader.cancel();throw Error('size')}
       buf.set(value,at);at+=value.length
       if(value.length)arm()
     }
     if(at!==len||await hash(buf)!==id)throw Error('digest')
     return buf
   }catch(error){
     ctl.abort()
     abort(signal)
     clearTimeout(timeout)
     if(attempt===2)throw downloadError(status,stalled,error.message)
     await new Promise(ok=>setTimeout(ok,600*(attempt+1)))
   }finally{
     clearTimeout(timeout)
     signal.removeEventListener('abort',stop)
   }
 }
}
// Validate all existing parts before opening a writable stream. Files in the
// parent directory are never edited. Completed files need no write permission.
export async function receive(dir,doc,signal,onProgress){
 let received=0,reused=0,done=0
 const report=()=>onProgress({received,reused,done,total:doc.bytes})
 for(const entry of doc.files){
   abort(signal)
   const handle=await dir.getFileHandle(entry.file,{create:true})
   abort(signal)
   const source=await handle.getFile()
   if(source.size>entry.bytes||source.size!==entry.bytes&&source.size%doc.split)conflict()
   let offset=0
   for(;offset<source.size;){
     abort(signal)
     const part=source.slice(offset,offset+doc.split)
     if(await hash(await part.arrayBuffer())!==entry.parts[offset/doc.split])conflict()
     offset+=part.size;received+=part.size;reused+=part.size;report()
   }
   abort(signal)
   if(offset<entry.bytes){
     const out=await handle.createWritable({keepExistingData:offset>0,mode:'exclusive'})
     let failedIO=true
     try{
       // The destination may have changed while acquiring the writer, including
       // between two tabs on different sites. Never commit an unverified prefix.
       abort(signal)
       const locked=await handle.getFile()
       if(locked.size!==offset)conflict()
       for(let at=0;at<offset;at+=doc.split){
         abort(signal)
         if(await hash(await locked.slice(at,at+doc.split).arrayBuffer())!==entry.parts[at/doc.split])conflict()
       }
       if(offset)await out.seek(offset)
       abort(signal)
       failedIO=false
       while(offset<entry.bytes){
         abort(signal)
         const index=offset/doc.split
         // Bound in-flight data to 3 blocks, writing only in validated order.
         const batch=entry.parts.slice(index,index+3)
         const partAbort=new AbortController()
         const stop=()=>partAbort.abort()
         signal.addEventListener('abort',stop,{once:true})
         const requests=batch.map((id,k)=>getBlock(id,Math.min(doc.split,entry.bytes-offset-k*doc.split),partAbort.signal)
           .catch(error=>({error})))
         try{
           for(const pending of requests){
             const bytes=await pending
             abort(signal)
             if(bytes.error)throw bytes.error
             try{await out.write(bytes)}catch(e){failedIO=true;throw e}
             offset+=bytes.length;received+=bytes.length;report()
             abort(signal)
           }
         }finally{
           partAbort.abort()
           signal.removeEventListener('abort',stop)
           await Promise.allSettled(requests)
         }
       }
     }finally{
       if(failedIO)await out.abort().catch(()=>{})
       else await out.close()
     }
     if((await handle.getFile()).size!==entry.bytes)throw Error('资源保存不完整，请检查可用空间。')
   }
   abort(signal)
   done++;report()
 }
 abort(signal)
 return dir
}
export async function install(files,signal,onProgress){
 if(!window.showDirectoryPicker)throw Error('请用桌面版 Edge 或 Chrome 下载资源。已有资源可直接选取。')
 abort(signal)
 const parent=await window.showDirectoryPicker({id:'replay-kit-download',mode:'readwrite'})
 abort(signal)
 const doc=await manifest(files)
 abort(signal)
 if(!navigator.locks)throw Error('请在安全的桌面浏览器中打开。')
 return navigator.locks.request('replay-kit-'+signature,{ifAvailable:true},async lock=>{
   if(!lock)throw Error('另一标签页正在下载资源，请等待该页完成。')
   abort(signal)
   const directory=parent.name===folderName?parent:await parent.getDirectoryHandle(folderName,{create:true})
   return receive(directory,doc,signal,onProgress)
 })
}
