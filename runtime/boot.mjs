// Boot only the pinned user's local replay runtime. No external network backend.
const enc=new TextEncoder()
const decoder=new TextDecoder('utf-8',{fatal:true})
export const check=(ok,why)=>{if(!ok)throw Error(why)}
export const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
const pad=n=>(n+3)&~3
function concat(parts){
 const total=parts.reduce((n,p)=>n+p.byteLength,0)
 const out=new Uint8Array(total)
 let off=0
 for(const p of parts){out.set(p,off);off+=p.byteLength}
 return out
}
function entry(name,data,ino){
 const path=enc.encode(name+'\0')
 const hdr=enc.encode('070701'+[ino,name==='TRAILER!!!'?0:0o100755,0,0,1,0,data.length,0,0,0,0,path.length,0].map(n=>n.toString(16).padStart(8,'0')).join(''))
 const skip=pad(hdr.length+path.length)
 const r=new Uint8Array(skip+pad(data.length))
 r.set(hdr);r.set(path,hdr.length);r.set(data,skip)
 return r
}
export async function prepareImage(base,compressed,adapters={},expectedBytes=168904376){
 const raw=new Uint8Array(await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 check(raw.byteLength===expectedBytes,'image-length')
 const selected=[base,new Uint8Array(pad(base.length)-base.length)]
 let i=0,count=0
 while(i+110<=raw.length){
   const hdr=decoder.decode(raw.subarray(i,i+110))
   check(hdr.startsWith('070701'),'image-header')
   const size=parseInt(hdr.slice(54,62),16),nm=parseInt(hdr.slice(94,102),16),start=i+110
   check(nm>=1&&nm<4096&&size>=0,'image-entry')
   const path=decoder.decode(raw.subarray(start,start+nm-1))
   const next=pad(pad(start+nm)+size)
   check(next<=raw.length,'image-overrun')
   if(path==='TRAILER!!!')break
   if(/^(?:data|system|apex|work|inputs|replay-job)(?:\/|$)/.test(path)&&!Object.hasOwn(adapters,path)){
     check(!path.split('/').includes('..'),'image-path')
     selected.push(raw.subarray(i,next));count++
   }
   i=next
 }
 check(count>1800,'image-truncated')
 for(const [name,data]of Object.entries(adapters)){
   check(['work/loader','work/libs/libEGL.so','work/libs/libreplayaudio.so'].includes(name),'adapter')
   selected.push(entry(name,data,700000+(count++)))
 }
 selected.push(entry('TRAILER!!!',new Uint8Array(0),701960))
 return concat(selected)
}
export async function boot(core,module,initrd,inputs,fixture,opts={}){
 check(initrd.length>100000000,'image')
 const job={'fixture.json':fixture,'limits.txt':'8000 4800\n'}
 if(opts.ticks!==undefined){
   check(Number.isInteger(opts.ticks)&&opts.ticks>0&&opts.ticks<=8000&&enc.encode(fixture).length<1048576,'战斗命令长度异常')
   check(Object.keys(opts.maps||{}).length===82,'原生复核地图不完整')
   for(const [name,data] of Object.entries(opts.maps)){
      check(/^map-0[0-9]{2}\.csv$/.test(name)&&data instanceof Uint8Array&&data.length>0&&data.length<65536,'地图表异常')
      job[name]=data
   }
   job['check.txt']='N '+enc.encode(fixture).length+'\n'+fixture+'S 1 0\n'.repeat(opts.ticks)+'Q\n'
 }
 const vm=await core.createKernel({kernel:module,initrd,cmdline:'console=hvc0 rdinit=/init',
    memoryMiB:opts.memoryMiB||1580,memoryFallbackMiB:[],net:undefined,
    mounts:{'/inputs':{fs:inputs,readOnly:true},'/replay-job':{fs:job,readOnly:true}},
    jit:true,vsock:true})
 return vm
}
export const setup= `set -eu
dst=/data/app/com.supercell.clashroyale
cd /
test -x /work/loader
test -e /system/bin/linker64
test -s /replay-job/fixture.json
test -s /inputs/base.apk
cp /inputs/base.apk "$dst/base.apk"
chown 1000:1000 "$dst/base.apk"
chmod 644 "$dst/base.apk"
for name in /inputs/split*.apk; do
 mount -o bind "$name" "$dst/\${name##*/}"
done
if [ -d /work/battle-fixture ]; then chown -R 10000:10000 /work/battle-fixture; fi
touch /dev/vport-states
chmod 666 /dev/vport-states
export RENDER_STATE_DEVICE=/dev/vport-states
export RENDER_AUDIO_OFFLINE=1 RENDER_JOB_INPUT=1 RGL_ASYNC=1 RGL_BATCH=1
export RENDER_EXPERIMENTAL_CLIP_CLOCK=0
export LD_LIBRARY_PATH=/apex/com.android.runtime/lib64/bionic:/work/libs
export DIAGNOSTIC_PACKAGE_PATHS=1 DUMP_IMAGE=1
export LD_PRELOAD=/work/libs/libreplayaudio.so
`
export const script=setup+'export PROBE_MODE=render-start\nexec /work/loader'
