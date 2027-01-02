const f=new TextEncoder;const y=new TextDecoder("utf-8",{fatal:true});const i=(n,r)=>{if(!n)throw Error(r)};const x=async n=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",n)),r=>r.toString(16).padStart(2,"0")).join("");const p=n=>n+3&~3;function A(n){const r=n.reduce((e,t)=>e+t.byteLength,0);const l=new Uint8Array(r);let o=0;for(const e of n){l.set(e,o);o+=e.byteLength}return l}function E(n,r,l){const o=f.encode(n+"\0");const e=f.encode("070701"+[l,n==="TRAILER!!!"?0:33261,0,0,1,0,r.length,0,0,0,0,o.length,0].map(u=>u.toString(16).padStart(8,"0")).join(""));const t=p(e.length+o.length);const s=new Uint8Array(t+p(r.length));s.set(e);s.set(o,e.length);s.set(r,t);return s}async function I(n,r,l={},o=168904376){i(Number.isSafeInteger(o)&&o>0&&o<=168904376,"image-length");const e=new Uint8Array(o);let t=0,s=0;const u=new ReadableStream({pull(a){if(s===r.length){a.close();return}const d=Math.min(r.length,s+262144);a.enqueue(r.subarray(s,d));s=d}});for await(const a of u.pipeThrough(new DecompressionStream("gzip"))){i(a.length<=o-t,"image-length");e.set(a,t);t+=a.length}i(t===o,"image-length");const h=[n,new Uint8Array(p(n.length)-n.length)];let c=0,b=0;while(c+110<=e.length){const a=y.decode(e.subarray(c,c+110));i(a.startsWith("070701"),"image-header");const d=parseInt(a.slice(54,62),16),m=parseInt(a.slice(94,102),16),k=c+110;i(m>=1&&m<4096&&d>=0,"image-entry");const g=y.decode(e.subarray(k,k+m-1));const w=p(p(k+m)+d);i(w<=e.length,"image-overrun");if(g==="TRAILER!!!")break;if(/^(?:data|system|apex|work|inputs|replay-job)(?:\/|$)/.test(g)&&!Object.hasOwn(l,g)){i(!g.split("/").includes(".."),"image-path");h.push(e.subarray(c,w));b++}c=w}i(b>1800,"image-truncated");for(const[a,d]of Object.entries(l)){i(["work/loader","work/libs/libEGL.so","work/libs/libreplayaudio.so"].includes(a),"adapter");h.push(E(a,d,7e5+b++))}h.push(E("TRAILER!!!",new Uint8Array(0),701960));return A(h)}async function _(n,r,l,o,e,t={}){i(l.length>1e8,"image");const s={"fixture.json":e,"limits.txt":"8000 4800\n"};if(t.ticks!==void 0){i(Number.isInteger(t.ticks)&&t.ticks>0&&t.ticks<=8e3&&f.encode(e).length<1048576,"战斗命令长度异常");i(Object.keys(t.maps||{}).length===82,"原生复核地图不完整");for(const[h,c]of Object.entries(t.maps)){i(/^map-0[0-9]{2}\.csv$/.test(h)&&c instanceof Uint8Array&&c.length>0&&c.length<65536,"地图表异常");s[h]=c}s["check.txt"]="N "+f.encode(e).length+"\n"+e+"S 1 0\n".repeat(t.ticks)+"Q\n"}const u=await n.createKernel({kernel:r,initrd:l,cmdline:"console=hvc0 rdinit=/init",memoryMiB:t.memoryMiB||1580,memoryFallbackMiB:[],net:void 0,mounts:{"/inputs":{fs:o,readOnly:true},"/replay-job":{fs:s,readOnly:true}},jit:true,vsock:true,shm:t.ticks===void 0});return u}const R=`set -eu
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
if [ -f /dev/shm/rr-graphics ]; then chown 10000:10000 /dev/shm/rr-graphics; fi
if [ -f /dev/shm/rr-live ]; then chown 10000:10000 /dev/shm/rr-live; fi
touch /dev/vport-states
chmod 666 /dev/vport-states
export RENDER_STATE_DEVICE=/dev/vport-states
export RENDER_AUDIO_OFFLINE=1 RENDER_JOB_INPUT=1 RGL_ASYNC=1 RGL_BATCH=1
export RENDER_EXPERIMENTAL_CLIP_CLOCK=0
export LD_LIBRARY_PATH=/apex/com.android.runtime/lib64/bionic:/work/libs
export DIAGNOSTIC_PACKAGE_PATHS=1 DUMP_IMAGE=1
export LD_PRELOAD=/work/libs/libreplayaudio.so
`;const v=R+"export PROBE_MODE=render-start\nexec /work/loader";export{_ as boot,i as check,x as digest,I as prepareImage,v as script,R as setup};
