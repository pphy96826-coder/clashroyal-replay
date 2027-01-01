const m=new TextEncoder;const y=new TextDecoder("utf-8",{fatal:true});const s=(n,o)=>{if(!n)throw Error(o)};const E=async n=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",n)),o=>o.toString(16).padStart(2,"0")).join("");const d=n=>n+3&~3;function k(n){const o=n.reduce((e,t)=>e+t.byteLength,0);const a=new Uint8Array(o);let i=0;for(const e of n){a.set(e,i);i+=e.byteLength}return a}function f(n,o,a){const i=m.encode(n+"\0");const e=m.encode("070701"+[a,n==="TRAILER!!!"?0:33261,0,0,1,0,o.length,0,0,0,0,i.length,0].map(p=>p.toString(16).padStart(8,"0")).join(""));const t=d(e.length+i.length);const r=new Uint8Array(t+d(o.length));r.set(e);r.set(i,e.length);r.set(o,t);return r}async function A(n,o,a={},i=168904376){const e=new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());s(e.byteLength===i,"image-length");const t=[n,new Uint8Array(d(n.length)-n.length)];let r=0,p=0;while(r+110<=e.length){const c=y.decode(e.subarray(r,r+110));s(c.startsWith("070701"),"image-header");const l=parseInt(c.slice(54,62),16),u=parseInt(c.slice(94,102),16),b=r+110;s(u>=1&&u<4096&&l>=0,"image-entry");const h=y.decode(e.subarray(b,b+u-1));const g=d(d(b+u)+l);s(g<=e.length,"image-overrun");if(h==="TRAILER!!!")break;if(/^(?:data|system|apex|work|inputs|replay-job)(?:\/|$)/.test(h)&&!Object.hasOwn(a,h)){s(!h.split("/").includes(".."),"image-path");t.push(e.subarray(r,g));p++}r=g}s(p>1800,"image-truncated");for(const[c,l]of Object.entries(a)){s(["work/loader","work/libs/libEGL.so","work/libs/libreplayaudio.so"].includes(c),"adapter");t.push(f(c,l,7e5+p++))}t.push(f("TRAILER!!!",new Uint8Array(0),701960));return k(t)}async function x(n,o,a,i,e,t={}){s(a.length>1e8,"image");const r={"fixture.json":e,"limits.txt":"8000 4800\n"};if(t.ticks!==void 0){s(Number.isInteger(t.ticks)&&t.ticks>0&&t.ticks<=8e3&&m.encode(e).length<1048576,"战斗命令长度异常");s(Object.keys(t.maps||{}).length===82,"原生复核地图不完整");for(const[c,l]of Object.entries(t.maps)){s(/^map-0[0-9]{2}\.csv$/.test(c)&&l instanceof Uint8Array&&l.length>0&&l.length<65536,"地图表异常");r[c]=l}r["check.txt"]="N "+m.encode(e).length+"\n"+e+"S 1 0\n".repeat(t.ticks)+"Q\n"}const p=await n.createKernel({kernel:o,initrd:a,cmdline:"console=hvc0 rdinit=/init",memoryMiB:t.memoryMiB||1580,memoryFallbackMiB:[],net:void 0,mounts:{"/inputs":{fs:i,readOnly:true},"/replay-job":{fs:r,readOnly:true}},jit:true,vsock:true});return p}const w=`set -eu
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
`;const R=w+"export PROBE_MODE=render-start\nexec /work/loader";export{x as boot,s as check,E as digest,A as prepareImage,R as script,w as setup};
