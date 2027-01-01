// Download app binaries before the offline linker's time-limited initialization.
// A controlled page gets retries and exact-asset verification from the scoped worker.
const runtime=[["engine/engine.mjs","b8c5e9442b27a8376e23e5c8fade289f8ba565063d855f7733958ddd07048674"],["graphics/gpu.mjs","87283c2a2254728c15d6ea2af64870b15513ad6614f35dc69a3723b8be35bb56"],["kernel/_chunks/core.mjs","89964df580cfd84757be69612c7d9d0d8b7f78fd8bafb1aaad91722821071c92"],["kernel/unkernel.wasm","462be42ae29e3b0797dbb49fd55bf1a092d8b7f31c4dcd781c42038edd52d61b"],["kernel/web.mjs","ccdec27a04d1ad6439ed2aafce2cef2943b85384b41242b6c2c3cb739185fc90"],["linker/bind.js","7b5acbeef36345dcc778c5f8ca83f66c8224f861bad151bc13b8f678ad0cfa81"],["linker/linker.mjs","87f69896361b5f679c278845042f0dcd17387c6452ae221209d62fe4b255671b"],["linker/linker.zip","835b1f8300b83dcdc03c3876c319fded4d0a256ea0a3a09a413cc6e9124d18f8"],["linker/pyodide/pyodide-lock.json","9c45b916001a750f4102fc287494f3eab215909c7535c626a20db80fd6333e2c"],["linker/pyodide/pyodide.asm.js","6b4c90de5b7172873f04f21884d0e9d2274e305fe32116558fe3e4fbe3618d51"],["linker/pyodide/pyodide.asm.wasm","a50dd1843f805a0b7c45b61037ee0d7b26dfe85efe0e18ef95a34ad24e401f5f"],["linker/pyodide/pyodide.js","b4cb23a53aba19c221659b9fb40a2f18281d685691dc06647fb0afd0681baf98"],["linker/pyodide/python_stdlib.zip","16611534726e5d8ac2bd8f926410b2dcb8d6f49aa24913463533b457a2115c16"],["linker/rules.bin","33d3eb2ffa17d12f1e7f85ccf3307984bd8ed3f02a6902b9d7d22540310fd85b"],["mux/LICENSE.txt","3d21e667eaf301dbd508bd5cac860cdf37485a5d9207740e4b9b5b460445dc72"],["mux/mux.mjs","d1ebead2ebb4443eadb460d1141deec91d93a4d986c9f7d22697cd2896c158c4"],["platform/egl.bin","06c18c6185d294fcc609d5dcbdc06dbff03c4a8ae0f8c7708f1960b24ea070db"],["platform/inputs.json","e2880b0eb582e7b851ad809c36c9e06c41e2d0a37f93d168519608edc1f13ba6"],["platform/loader.bin","12533a1173908a2a9d0cb5f64f1252c677c76efaab234440a96a6271148f88e5"],["platform/pages.json","a7c244005d8141b2236ed9012b5838b1ce701a4db7e7145533dba34318870ef3"],["replay/simulate.mjs","23efff95bca2ebf38e1981147d7d69e7c97f90ba75c6ba112327bf22a47bc306"],["runtime/abi.mjs","f6b081cc8761d62ef0c35ee7ca1a19c8cd02acdf91c17576f81d08ce57e7b9c9"],["runtime/boot.mjs","9d727749d50c8d4a393ab94baebeb1db97859481b7bdae06570385df9a3b6c77"],["runtime/files.mjs","2351a52cb5bc4dbf8a5b4461d8395e86fbee62b2c60160e163ba475e13174a27"],["runtime/protocol.mjs","3ce271ba8f5294e9dfba36b1f07acaf28eb9d53836814a444cc5640f8bfbd265"],["runtime/renderer.mjs","d1115fda8c908c97d46677af0a470e195d94fb8e9af7860f9194cf80a271f8cc"],["runtime/validate.mjs","0934287e0a325b62e92c76eeba396b909151d02fedc96c186b22c2bc3e1f9f5a"],["runtime/worker.mjs","f56e5c7ac3eedc5435a8a73c209ae834203c5cd76205a37e99ff08cccfa73a2c"]]
export async function warm(signal,events){
 const queue=runtime.slice()
 let done=0
 const stop=new AbortController()
 const cancel=()=>stop.abort()
 signal.addEventListener('abort',cancel,{once:true})
 const progress=()=>events({type:'step',step:'link',message:'准备浏览器引擎 · '+done+' / '+runtime.length+' 个组件'})
 async function read(){
  for(;;){
   signal.throwIfAborted()
   const item=queue.shift()
   if(!item)return
   const [name,want]=item
   const r=await fetch(new URL(name,import.meta.url),{signal:stop.signal,credentials:'omit',redirect:'error'})
   if(!r.ok)throw Error('unavailable')
   const sum=new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()))
   if(Array.from(sum,x=>x.toString(16).padStart(2,'0')).join('')!==want)throw Error('mismatch')
   signal.throwIfAborted()
   stop.signal.throwIfAborted()
   done++;progress()
  }
 }
 progress()
 try{await Promise.all([read(),read(),read()])}
 catch(e){
  stop.abort()
  signal.throwIfAborted()
  throw Error(e.message==='mismatch'?'引擎组件版本不一致，请关闭工坊标签页后重新打开。':'引擎组件下载中断，请检查网络后重试。已缓存的组件会继续使用。')
 }finally{signal.removeEventListener('abort',cancel)}
}
