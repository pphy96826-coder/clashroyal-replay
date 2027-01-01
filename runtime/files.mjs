// Large splits stay in browser File objects. Do not clone an entire 900MB
// asset into the emulated file system. Reads use the same pinned byte ranges.
import {check,digest} from './boot.mjs'
export function createInputs(core,list,pages){
 const size=pages.size
 check(size===2097152&&list.length===21,'资源清单不完整')
 const placeholder=new core.MemoryFs(Object.fromEntries(list.map(f=>[f.file,''])))
 const available=new Map(), cache=new Map(), stats={loaded:0,hits:0,requests:0,peakPages:0}
 const max=32
 async function piece(row,index){
   const start=index*size
   const bytes=new Uint8Array(await row.file.slice(start,start+size).arrayBuffer())
   check(bytes.length===Math.min(size,row.file.size-start)&&await digest(bytes)===row.digests[index],
     '文件校验失败 '+row.file.name)
   return bytes
 }
 async function attach(meta,file){
   const entry=pages.items[meta.file]
   check(entry?.sha256===meta.sha256&&file.name===meta.file&&file.size===meta.bytes&&
     entry.digests.length===Math.ceil(file.size/size),'资源和版本不匹配')
   const row={file,digests:entry.digests}
   for(let i=0;i<row.digests.length;i++)await piece(row,i)
   available.set('/'+file.name,row)
 }
 function page(row,index){
   const key=row.file.name+'#'+index
   let result=cache.get(key)
   if(result){cache.delete(key);stats.hits++}
   else {
     result=piece(row,index)
     stats.loaded++
     if(cache.size>=max)cache.delete(cache.keys().next().value)
   }
   cache.set(key,result)
   stats.peakPages=Math.max(stats.peakPages,cache.size)
   return result
 }
 function getattr(path){
   const attr=placeholder.getattr(path)
   if(attr.type==='file'){
     const row=available.get(path)
     if(!row)throw new core.FsError('ENOENT')
     return {...attr,size:row.file.size,mode:0o444,version:1}
   }
   return attr
 }
 function open(path,flags){
   if(flags.write||flags.append||flags.truncate)throw new core.FsError('EROFS')
   const row=available.get(path)
   if(!row)throw new core.FsError('ENOENT')
   return {getattr:()=>getattr(path),async read(at,length){
     stats.requests++
     check(Number.isSafeInteger(at)&&at>=0&&Number.isSafeInteger(length)&&length>=0&&length<=16*1024*1024,'本地资源读取越界')
     const out=new Uint8Array(Math.max(0,Math.min(length,row.file.size-at)))
     for(let i=0;i<out.length;){
       const chunk=await page(row,Math.floor(at/size))
       const delta=at%size,n=Math.min(chunk.length-delta,out.length-i)
       check(n>0,'本地资源意外中断')
       out.set(chunk.subarray(delta,delta+n),i)
       at+=n;i+=n
     }
     return out
   }}
 }
 return {fs:{getattr,open,readdir:path=>placeholder.readdir(path)},attach,stats}
}
