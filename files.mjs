// Only a selected subdirectory handle is retained, never game or replay data.
import {publicImage,install} from './kit.mjs'
const spec=await (await fetch('platform/inputs.json',{redirect:'error'})).json()
const required=spec.files
const finders=new Map(required.map(e=>[e.file,e.bytes]))
export const memory={files:[],handle:null}
async function remember(op,value){
  let db
  try{
    db=await new Promise((ok,no)=>{
      const r=indexedDB.open('replay-studio-local-kit',1)
      r.onupgradeneeded=()=>r.result.createObjectStore('directories')
      r.onerror=()=>no(r.error)
      r.onsuccess=()=>ok(r.result)
    })
    return await new Promise((ok,no)=>{
      const tx=db.transaction('directories',op==='get'?'readonly':'readwrite')
      const store=tx.objectStore('directories')
      const k=spec.revision
      const req=op==='get'?store.get(k):op==='remove'?store.delete(k):store.put(value,k)
      tx.oncomplete=()=>ok(req.result)
      tx.onerror=tx.onabort=()=>no(tx.error)
    })
  }catch{return null}finally{db?.close()}
}
export async function forget(){
  memory.handle=null;memory.files=[]
  await remember('remove')
}
function valid(files){
  const found=new Map()
  for(const file of files){
    if(!finders.has(file.name))continue
    if(found.has(file.name))throw Error('出现同名资源，请只选择 270104 文件夹。')
    if(finders.get(file.name)!==file.size&&!(file.name==='render-start.cpio.gz'&&file.size===publicImage.bytes))
      throw Error('版本或文件大小不符，需使用 270104 的 '+file.name)
    found.set(file.name,file)
  }
  for(const entry of required)if(!found.has(entry.file))throw Error('缺少 '+entry.file+'，请一次选中 270104 目录内的全部 22 个文件。')
  return Array.from(found.values())
}
export async function fromFiles(files){
  const checked=valid(files)
  memory.files=checked;memory.handle=null
  await remember('remove')
}
async function fromDir(directory){
  const list=await Promise.all(required.map(async e=>{
    try{return await (await directory.getFileHandle(e.file)).getFile()}
    catch(err){if(err.name==='NotFoundError')throw Error('请选中包含 '+e.file+' 的 270104 目录。');throw err}
  }))
  memory.files=valid(list);memory.handle=directory
}
export async function choose(){
  const dir=await window.showDirectoryPicker({mode:'read',id:'replay-assets'})
  await fromDir(dir)
  await remember('put',dir)
}
export async function download(signal,report){
  const dir=await install(required,signal,report)
  if(signal.aborted)throw signal.reason
  await fromDir(dir)
  await remember('put',dir)
}
export async function restore(){
  const dir=await remember('get')
  if(!dir||dir.kind!=='directory')return
  memory.handle=dir
  if(await dir.queryPermission({mode:'read'})==='granted')await fromDir(dir)
}
export async function resume(){
  const dir=memory.handle
  if(!dir)return
  if(await dir.requestPermission({mode:'read'})==='granted'){
    await fromDir(dir)
  }else throw Error('浏览器未授权读取资源，可改用「手动选文件」。')
}
