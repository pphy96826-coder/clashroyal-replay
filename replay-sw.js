// This worker serves only exact, digest-pinned application files in the current directory.
// No RoyaleAPI traffic, local imports, resource kit or movies ever enter Cache Storage here.
const expected = {"app.mjs":"acb273c22b566cdac360583c464014bb397569436e2f416f7184563840723945","court.svg":"d669e51d95a6ab4c99b2f43b41027ee0697ebe8b4ef18493590cd33a2abbb08b","credits.html":"c028b3eee2cd49e4a0e377cb75aa660e4b53abaf9b30c8e64b4fc31763fd09cd","engine/engine.mjs":"b8c5e9442b27a8376e23e5c8fade289f8ba565063d855f7733958ddd07048674","files.mjs":"aade643708b9158fab12af0c8cdf91f007c7974196052aa6273f2ad705c07fcc","graphics/gpu.mjs":"87283c2a2254728c15d6ea2af64870b15513ad6614f35dc69a3723b8be35bb56","index.html":"452b57c46fedff839d7bf4d3325dae631c466584f6affa47091ffaee8f90edc3","job.mjs":"c54363d7ae2ca8a8a45e19fcd245cc0aa0fd5e32e9ed4af49c4fb79220bea80a","kernel/_chunks/core.mjs":"89964df580cfd84757be69612c7d9d0d8b7f78fd8bafb1aaad91722821071c92","kernel/unkernel.wasm":"462be42ae29e3b0797dbb49fd55bf1a092d8b7f31c4dcd781c42038edd52d61b","kernel/web.mjs":"ccdec27a04d1ad6439ed2aafce2cef2943b85384b41242b6c2c3cb739185fc90","kit.mjs":"ed71d5a8e58b6251dbc1cce4c6d6d0f16197f48d98c88c13414c8f4467868aa4","licenses/astc.txt":"2d63d35f06e1b2fdd94e9da6f7ba63c7e1b32b8ca16a96cd7c48943f8d1fdc50","licenses/cpython.txt":"3b2f81fe21d181c499c59a256c8e1968455d6689d269aa85373bfb6af41da3bf","licenses/emscripten.txt":"620a78084fc7ca97c0b5dea9abf891f3ffcadfdbf305276f099c9c4e12fc1d86","licenses/kernel.txt":"231f7edcc7352d7734a96eef0b8030f77982678c516876fcb81e25b32d68564c","licenses/pyodide.txt":"1f256ecad192880510e84ad60474eab7589218784b9a50bc7ceee34c2b91f1d5","licenses/sdk.txt":"e2aa219a64c76b5bd06d177c4229a95edfff44a0276af9eb4b4b8e20c613e05e","licenses/third-party.txt":"3aaf44e8680f98a5c37918f47397b3b68a5ba426b5ccce21a059b04f7cc1dab4","linker/bind.js":"7b5acbeef36345dcc778c5f8ca83f66c8224f861bad151bc13b8f678ad0cfa81","linker/linker.mjs":"87f69896361b5f679c278845042f0dcd17387c6452ae221209d62fe4b255671b","linker/linker.zip":"835b1f8300b83dcdc03c3876c319fded4d0a256ea0a3a09a413cc6e9124d18f8","linker/pyodide/pyodide-lock.json":"9c45b916001a750f4102fc287494f3eab215909c7535c626a20db80fd6333e2c","linker/pyodide/pyodide.asm.js":"6b4c90de5b7172873f04f21884d0e9d2274e305fe32116558fe3e4fbe3618d51","linker/pyodide/pyodide.asm.wasm":"a50dd1843f805a0b7c45b61037ee0d7b26dfe85efe0e18ef95a34ad24e401f5f","linker/pyodide/pyodide.js":"b4cb23a53aba19c221659b9fb40a2f18281d685691dc06647fb0afd0681baf98","linker/pyodide/python_stdlib.zip":"16611534726e5d8ac2bd8f926410b2dcb8d6f49aa24913463533b457a2115c16","linker/rules.bin":"33d3eb2ffa17d12f1e7f85ccf3307984bd8ed3f02a6902b9d7d22540310fd85b","mark.svg":"0869617d4e01c9f78bd1d16dec49710a949ac45736595a35fe5455251ba5cd01","mux/LICENSE.txt":"3d21e667eaf301dbd508bd5cac860cdf37485a5d9207740e4b9b5b460445dc72","mux/mux.mjs":"d1ebead2ebb4443eadb460d1141deec91d93a4d986c9f7d22697cd2896c158c4","origin-web.mjs":"4bc483723fd2d22f7226e911db81cad516e5f8ab76b7c98fb6ebfb58d65906be","origin.mjs":"60d8d6b59c02dcb851ed18570568bc7a8da29e2c8c05952d81f4c1e69eeb5559","platform/egl.bin":"06c18c6185d294fcc609d5dcbdc06dbff03c4a8ae0f8c7708f1960b24ea070db","platform/inputs.json":"e2880b0eb582e7b851ad809c36c9e06c41e2d0a37f93d168519608edc1f13ba6","platform/kit.json":"da0712d972749641b0dfa24b8ff7cbdcd04c8ba3432b325ecd2fdb4325b7eed8","platform/loader.bin":"12533a1173908a2a9d0cb5f64f1252c677c76efaab234440a96a6271148f88e5","platform/pages.json":"a7c244005d8141b2236ed9012b5838b1ce701a4db7e7145533dba34318870ef3","reader.zip":"2fff03d8c04d855eff9fe59439463e016386f80b77530798137a5926e5bf713c","replay/simulate.mjs":"23efff95bca2ebf38e1981147d7d69e7c97f90ba75c6ba112327bf22a47bc306","runtime/abi.mjs":"f6b081cc8761d62ef0c35ee7ca1a19c8cd02acdf91c17576f81d08ce57e7b9c9","runtime/boot.mjs":"9d727749d50c8d4a393ab94baebeb1db97859481b7bdae06570385df9a3b6c77","runtime/files.mjs":"2351a52cb5bc4dbf8a5b4461d8395e86fbee62b2c60160e163ba475e13174a27","runtime/protocol.mjs":"3ce271ba8f5294e9dfba36b1f07acaf28eb9d53836814a444cc5640f8bfbd265","runtime/renderer.mjs":"d1115fda8c908c97d46677af0a470e195d94fb8e9af7860f9194cf80a271f8cc","runtime/validate.mjs":"0934287e0a325b62e92c76eeba396b909151d02fedc96c186b22c2bc3e1f9f5a","runtime/worker.mjs":"f56e5c7ac3eedc5435a8a73c209ae834203c5cd76205a37e99ff08cccfa73a2c","start.mjs":"95901035051912ce9607f41c75d7858309dd5a22e34c1736a0e8bec70f95e3f7","style.css":"6c5d3266986acca2adb41b000349f6d292d46a6c5a27b04ca8554f3a98f167a7","viewer.mjs":"4a28448311ea3677f927d206ad7293b34d52ca88447c1f0cea8adde8e6a9a73c","warm.mjs":"4673257064dda229b108572553546948f90b11827e10c3a47a8b06e1efa9a86f"}
const scope = new URL(self.registration.scope)
const prefix = 'replay-ui:' + scope.pathname + ':'
const version = prefix+'327aa8f1de48932c8b5a'
const pause = ms => new Promise(ok=>setTimeout(ok,ms))
const inflight=new Map()
// Sites canonicalizes /browser/credits.html to /browser/credits with a 307.
// Fetch the exact canonical path to retain redirect:'error' for every other asset.
const friendly = scope.pathname==='/browser/'
const keyFor = path => new URL(path==='index.html'?'./':friendly && path==='credits.html'?'credits':path,scope).href
async function cachesForScope(){
 try{return await caches.open(version)}catch{return null}
}
async function matches(response,digest){
 const sum=new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer()))
 return Array.from(sum,n=>n.toString(16).padStart(2,'0')).join('')===digest
}
async function load(path){
 const key=keyFor(path)
 const bucket=await cachesForScope()
 const stored=await bucket?.match(key).catch(()=>null)
 if(stored && await matches(stored.clone(), expected[path]).catch(()=>false))return stored
 if(stored)await bucket.delete(key).catch(()=>{})
 let error
 for(let count=0;count<4;count++){
  if(count)await pause(450*2**(count-1))
  const controller=new AbortController()
  const id=setTimeout(()=>controller.abort(),path.endsWith('.wasm')?140000:55000)
  try{
   const response=await fetch(key,{credentials:'omit',cache:count?'reload':'no-cache',signal:controller.signal,redirect:'error',referrerPolicy:'no-referrer'})
   if(response.status!==200||response.type!=='basic')throw Error('unavailable')
   if(!await matches(response.clone(),expected[path]))throw Error('stale')
   if(bucket)await bucket.put(key,response.clone()).catch(()=>{})
   return response
  }catch(e){error=e}
  finally{clearTimeout(id)}
 }
 throw error
}
function read(path){
 const work=inflight.get(path)??load(path).finally(()=>inflight.delete(path))
 inflight.set(path,work)
 return work.then(r=>r.clone())
}
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 // The hosted origin adds per-request HTML. Never cache it as an immutable module.
 const shell=['start.mjs','style.css','mark.svg']
 if(!friendly)shell.unshift('index.html')
 await Promise.allSettled(shell.map(read))
 try{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
 }catch{}
})()))
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET'||r.headers.has('range')||r.headers.has('authorization'))return
 const u=new URL(r.url)
 if(u.origin!==scope.origin||u.search||!u.pathname.startsWith(scope.pathname))return
 const requested=u.pathname.slice(scope.pathname.length)||'index.html'
 if(friendly && (requested==='index.html'||requested==='credits'||requested==='credits.html'))return
 const path=requested
 if(Object.hasOwn(expected,path))e.respondWith(read(path).catch(()=>Response.error()))
})
