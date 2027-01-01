import { ABS_MAX, ABS_X, ABS_Y, ANSI, ATT_MTU, BTN_LEFT, BTN_MIDDLE, BTN_RIGHT, BT_RX_WINDOW, BT_TX_WINDOW, BaseDisk, BluetoothDevice, BluetoothHost, BootError, CAMERA_CODECS, CAMERA_FOURCC_H264, CAMERA_FOURCC_I420, CAMERA_FOURCC_NV12, CAMERA_FOURCC_YUYV, CAMERA_MAX_FRAME_BYTES, CAPTURE_MAX_S, CAPTURE_TARGET_S, CHUNK_CLOCK, CHUNK_QUEUE_BYTES, CHUNK_QUEUE_MAX, CMD_PORT, CameraChunkQueue, CameraFrameStore, CameraFramesReader, CameraFramesWriter, CameraHost, ChunkGate, ChunkRingReader, ChunkRingWriter, CommandError, ConsoleRouter, CowDisk, DEFAULT_DISPLAY_SIZE, DEVICE_SPEC_VERSION, DOM_CODE_TO_LINUX, Deframer, DiskInUseError, DisplayHost, DistroDisk, EV_ABS, EV_KEY, EV_REL, EV_SYN, FAKE_LOOPBACK_CHAR, FAKE_LOOPBACK_SERVICE, FOURCC_ARGB8888, FOURCC_XRGB8888, FS_DEFAULT_OWNER, F_DISCARD, F_FLUSH, F_RO, F_WRITE_ZEROES, FakeGattCentral, FakeSerialBackend, FakeUsbBackend, FlushTracker, FsError, GATT_PROP_BROADCAST, GATT_PROP_EXTENDED, GATT_PROP_INDICATE, GATT_PROP_NOTIFY, GATT_PROP_READ, GATT_PROP_SIGNED_WRITE, GATT_PROP_WRITE, GATT_PROP_WRITE_NO_RESPONSE, GL_FORWARDER, GL_PORT, GattError, GlHost, H264Pattern, H264_PROFILES, H4Framer, H4StreamController, HOLD_CLOCK_LAG_MS, HTTP_MAX_HEADER_BYTES, HttpBase, IMPORTANT, INPUT_KEYBOARD, INPUT_MOUSE, INPUT_TABLET, IRQ_BT, IRQ_SERIAL, IRQ_SYNC, IRQ_USB, InputHost, JitHost, KSTAMP, KWSPARSE_MAGIC, Kernel, KernelInstance, MAX_CPUS, MUX, MemoryFs, MountError, NetStack, OPFS_EXTENT, OpfsDisk, PROFILE_ANON, PROFILE_UNKNOWN, PtyError, REL_WHEEL, REL_X, REL_Y, RemoteTunnel, SCAN_REPEAT_MS, SERIAL_MAX_PORTS, SHM_PAGE_SIZE, SNAPSHOT_COMMIT_TIMEOUT_MS, SOUND_FORMAT_S16_LE, SOUND_FORMAT_U8, SerialDevice, SerialHost, ShmClient, ShmDevice, ShmError, ShmInPlace, ShmShareServer, SnapshotCommitError, SoundHost, SoundInQueue, SoundInRingReader, SoundInRingWriter, SoundRingReader, SoundRingWriter, SparseBase, StreamHost, TTY_DETACH_TIMEOUT, TTY_FEATURE_CONNECT, TTY_FEATURE_DETACH, TTY_FEATURE_PIPES, TTY_FEATURE_USER, TTY_PORT, TTY_SIGNALS, TTY_VERSION, TUNNEL_MTU, TtyFrameParser, USB_DEFAULT_PORTS, USB_MAX_PORTS, USB_PROTECTED_CLASSES, UsbDevice, UsbHost, VA_PORT, VK_PORT, VSOCK_GUEST_CID, VSOCK_HEADER_SIZE, VSOCK_HOST_CID, VaHost, VirtualLeController, VkHost, VsockDevice, VsockError, VsockHost, WASI_EXEC_PORT, WorkerKernel, ZERO_BLOCK, ZeroBase, advertisingData, attachPty, avccToAnnexB, blackFrame, bundledBoot, camera420, camera420Layout, cameraCompressed, cameraFourcc, cameraFrameBytes, cameraInitBits, cameraPixelFormat, canonicalUuid, checkJspi, checkSupport, connectGuest, constrainBaseline, convertPcm, coreDevices, createCameraFrames, createChunkRing, createKernelOn, createSoundInRing, createSoundRing, createTailscaleClient, decodeHeader, decodeKwsparse, decodeSerialConfig, decodeSnapshot, decodeVsockHeader, deriveSpeed, deviceAddress, domButtonToLinux, domCodeToLinux, download, encodeKwsparse, encodeSerialConfig, encodeSnapshot, encodeTtyAttach, encodeTtyFrame, encodeTtyOpen, encodeTtyResize, encodeVsockPacket, execSubprocess, extendDevices, fakeDemoPeripheral, fetchOver, fetchRoutes, filterConfig, floatToPcm, formatAddress, formatProfile, frame$1 as frame, frameToPpm, gunzipIfNeeded, gzipBlob, h264Codec, h264Level, h4Length, inlineShm, ip4, ip4str, isDiskSpec, isNetSpec, isZeroBlock, jitFma, jitSimd, jitTail, jitWideMul, kwsparseHeader, loadBytes, loadKernelModule, loadTailscale, moduleIsMemory64, nalTypes, nalUnits, parameterSets, parseAddress, parseConfig, patternSource, pcmToFloat32, policyBackend, probeDistro, randomControllerAddress, readDistroHeader, readKwsparse, rgbaTo, rgbaToI420, rgbaToNv12, rgbaToYuyv, serveWasiProgramsWith, sharedMemoryAvailable, shortUuid, snapshotCpuMismatch, snapshotDeviceMismatch, snapshotDiskMismatch, spawnPty, spawnSubprocess, symbolizeProfile, testPattern, wavHeader, wispBackend, withParameterSets, xrgbToRgba, yuv420To } from "./_chunks/core.mjs";
const DEFAULT_MEMORY_FALLBACK_MIB = Object.freeze([
	1024,
	512,
	384,
	256,
	192,
	128,
	96,
	64
]);
function isMobile() {
	const nav = globalThis.navigator;
	if (!nav) return false;
	return typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches || /Android|iPhone|iPad|Mobi/i.test(nav.userAgent ?? "");
}
function autoMemoryMiB(opts = {}) {
	const devMem = globalThis.navigator?.deviceMemory;
	const mobile = opts.mobile ?? isMobile();
	if (devMem) return {
		mib: devMem <= 1 ? 96 : devMem <= 2 ? 256 : devMem <= 4 || mobile ? 512 : 2048,
		why: `auto: device reports ${devMem} GB`
	};
	if (mobile) return {
		mib: 512,
		why: "auto: mobile device"
	};
	return {
		mib: 2048,
		why: "auto"
	};
}
let blobUrl$2;
function inlineCpuUrl(code) {
	blobUrl$2 = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
	return new URL(blobUrl$2);
}
function webCpuBlocker(opts = {}) {
	return webCpuBlock(opts)?.message;
}
function webCpuBlock(opts = {}) {
	if (typeof SharedArrayBuffer !== "function" || typeof crossOriginIsolated === "boolean" && !crossOriginIsolated) return {
		reason: "not-isolated",
		message: "shared memory needs a cross-origin isolated page (COOP same-origin and COEP require-corp, served over https or from localhost)"
	};
	if (typeof Worker !== "function") return {
		reason: "unsupported",
		message: "this thread cannot start Web Workers"
	};
	if (typeof Atomics.waitAsync !== "function") return {
		reason: "unsupported",
		message: "this engine has no Atomics.waitAsync (CPU 0's idle wait for the other CPUs)"
	};
	if (opts.worker) return void 0;
	try {
		Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 1, 0);
	} catch {
		return {
			reason: "not-worker",
			message: "a CPU blocks while it waits for another (memory.atomic.wait32), which a browser's main thread may not: run the kernel in a worker (worker: true)"
		};
	}
}
function spawnWebCpu(init) {
	blobUrl$2 = void 0;
	const w = new Worker(inlineCpuUrl("/*unkernel-worker:webcpu*/var e=class{readers=/* @__PURE__ */ new Map;counters;constructor(e=[],t,n){if(this.counters=n,t)for(let n of e){let e=t(n.spec);e&&this.readers.set(n.dev,{size:n.size,read:e})}}submit(e,t,n,r){let i=Number(n),a=e.getUint32(i,!0),o=this.readers.get(a);if(!o||e.getUint32(i+4,!0)!==0)return 2;let s=Number(e.getBigUint64(i+8,!0))*512,c=Number(e.getBigUint64(i+16,!0));if(s+c>o.size)return-5;let l=e.getUint32(i+24,!0),u=[];for(let n=0;n<l;n++){let r=Number(e.getBigUint64(i+32+16*n,!0)),a=Number(e.getBigUint64(i+32+16*n+8,!0));u.push(t.subarray(r,r+a))}this.counters&&(this.counters[0]++,this.counters[1]+=c);try{o.read(s,u)}catch(e){return r(`[host] block: wd${String.fromCharCode(97+a)} read @${s}+${c}: ${e?.message??e}`),-5}return 0}},t=class{buffer;ctl;#e;#t;#n;#r;#i;#a=-1;constructor(e){if(this.buffer=e,this.#n=e.byteLength-64,this.#n<=0||this.#n&this.#n-1)throw Error(`console ring: bad size ${e.byteLength}`);this.ctl=new Int32Array(e,0,16),this.#e=new Int32Array(e,64,this.#n/4),this.#t=new Uint8Array(e,64,this.#n),this.#r=this.#n>>2,this.#i=this.#n>>3}get closed(){return Atomics.load(this.ctl,4)!==0}get dropped(){return Atomics.load(this.ctl,8)}get used(){return this.ctl[0]-this.ctl[1]|0}get quiet(){let e=this.ctl;return Atomics.load(e,0)===Atomics.load(e,1)&&Atomics.load(e,7)===0}get pending(){return this.ctl[0]!==this.ctl[1]}tryWrite(e,t,n){let r=this.ctl,i=this.#n,a=4+(n+3&-4),o=Atomics.load(r,0),s;for(;;){if(s=(o-Atomics.load(r,1)|0)+a,s>i)return!1;let e=Atomics.compareExchange(r,0,o,o+a|0);if(e===o)break;o=e}let c=i-1,l=o+4&c,u=Math.min(n,i-l);this.#t.set(e.subarray(t,t+u),l),n>u&&this.#t.set(e.subarray(t+u,t+n),0),Atomics.store(this.#e,(o&c)>>2,n);let d=Atomics.load(r,2);return d!==0&&(d===1||s>=this.#i)&&this.kick(d),!0}committedAtTail(){let e=this.ctl,t=Atomics.load(e,1);return t!==Atomics.load(e,0)&&Atomics.load(this.#e,(t&this.#n-1)>>2)!==0}kick(e=Atomics.load(this.ctl,2)){e!==0&&Atomics.compareExchange(this.ctl,2,e,0)===e&&Atomics.notify(this.ctl,2)}write(e,t,n,r,i){if(Atomics.load(this.ctl,4))return n;for(let a=0;a<n;){let o=Math.min(n-a,this.#r);if(!this.tryWrite(e,t+a,o)&&!(r===`wait`?this.#o(e,t+a,o):this.#s(e,t+a,o,i,r===`post`)))return Atomics.add(this.ctl,8,n-a),n-a;a+=o}return 0}#o(e,t,n){let r=this.ctl;Atomics.add(r,3,1);try{for(;;){if(Atomics.load(r,4))return!1;let i=Atomics.load(r,1);if(this.tryWrite(e,t,n))return!0;this.kick(),Atomics.wait(r,1,i,100)}}finally{Atomics.sub(r,3,1)}}#s(e,t,n,r,i){let a=this.ctl;for(let o=0;;){if(Atomics.load(a,4))return!1;if(this.tryWrite(e,t,n))return!0;if(i&&Atomics.load(a,7)>=16){let e=Atomics.load(a,9);if(e===this.#a)return!1;let t=performance.now()+50,n=50;for(;Atomics.load(a,9)===e&&n>0&&!Atomics.load(a,4);)Atomics.wait(a,9,e,n),n=t-performance.now();if(Atomics.load(a,9)===e)return this.#a=e,!1;continue}let s=this.take(!0);if(s)i&&Atomics.add(a,7,1),r(s),o=0;else{if(++o>200)return!1;Atomics.wait(a,4,0,.1)}}}batchTaken(){Atomics.sub(this.ctl,7,1),Atomics.add(this.ctl,9,1),Atomics.notify(this.ctl,9)}take(e=!1){let t=this.ctl;for(let n=0;Atomics.compareExchange(t,5,0,1)!==0;n++){if(!e||n>100)return null;Atomics.wait(t,5,1,1)}try{let e=this.#n,n=e-1,r=this.#e,i=this.#t,a=Atomics.load(t,1),o=Atomics.load(t,0),s=a,c=0;for(;s!==o;){let e=Atomics.load(r,(s&n)>>2);if(!e)break;c+=e,s=s+4+(e+3&-4)|0}if(s===a)return null;let l=new Uint8Array(c);for(let t=a,o=0;t!==s;){let a=r[(t&n)>>2],s=t+4&n,c=Math.min(a,e-s);l.set(i.subarray(s,s+c),o),a>c&&l.set(i.subarray(0,a-c),o+c),o+=a,t=t+4+(a+3&-4)|0}let u=a&n,d=s-a|0;u+d<=e?i.fill(0,u,u+d):(i.fill(0,u),i.fill(0,0,u+d-e));let f=Atomics.add(t,6,1);return Atomics.store(t,1,s),Atomics.load(t,3)>0&&Atomics.notify(t,1),{seq:f,bytes:l}}finally{Atomics.store(t,5,0),Atomics.notify(t,5)}}close(){Atomics.store(this.ctl,4,1),Atomics.notify(this.ctl,1),Atomics.notify(this.ctl,9),this.kick()}};const n=[`compiled`,`live`,`maxLive`,`freed`,`failed`,`compileMs`,`bytes`,`collected`,`retained`,`maxRetained`,`gcNudges`,`refused`,`maxCompileMs`],r=2+n.length+1,i=new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]);function a(){try{return WebAssembly.validate(i)}catch{return!1}}function o(e,t){let n=e===124?20:19,r=[0,32,0,253,n,32,1,253,n,32,2,253,n,253,t,2,253,e===124?33:31,0,11];return[r.length,...r]}const s=new Uint8Array([0,97,115,109,1,0,0,0,1,15,2,96,3,124,124,124,1,124,96,3,125,125,125,1,125,3,5,4,0,0,1,1,7,17,4,1,97,0,0,1,98,0,1,1,99,0,2,1,100,0,3,10,85,4,...o(124,135),...o(124,136),...o(125,133),...o(125,134)]);function c(){try{let{a:e,b:t,c:n,d:r}=new WebAssembly.Instance(new WebAssembly.Module(s)).exports,i=1+2**-27,a=1+2**-26,o=1+2**-12,c=1+2**-11;return e(i,i,-a)===2**-54&&t(i,i,a)===-(2**-54)&&n(o,o,-c)===2**-24&&r(o,o,c)===-(2**-24)}catch{return!1}}const l=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,6,1,4,0,18,0,11]);function u(){let e=globalThis,t=e.navigator?.userAgent??``,n=globalThis.KW_JIT_TAIL??d(`KW_JIT_TAIL`);if(n===`0`||n!==`1`&&(e.Bun!==void 0||/AppleWebKit/.test(t)&&/Mobile\\//.test(t)&&!/Chrome\\/|Chromium\\/|Edg\\/|Firefox\\//.test(t)))return!1;try{return WebAssembly.validate(l)}catch{return!1}}function d(e){return globalThis.process?.env?.[e]}const f=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,20,1,18,0,66,0,66,0,252,21,26,26,66,0,66,0,252,22,26,26,11]);function p(){try{return WebAssembly.validate(f)}catch{return!1}}const m=2**32;function h(){return!/\\bFirefox\\//.test(globalThis.navigator?.userAgent??``)}var g=class{stats;#e;#t;#n=!1;#r=/* @__PURE__ */ new Map;#i=0;#a;#o;#s;#c=67108864;#l=h();#u=0;#d=0;#f;#p;#m;#h;#g;#_;#v;#y=!1;constructor(e){this.#e=e;let t=e.enabled!==!1&&typeof WebAssembly==`object`&&typeof WebAssembly.Module==`function`&&typeof WebAssembly.Instance==`function`,n=typeof FinalizationRegistry==`function`;this.stats={enabled:t,requested:!1,compiled:0,live:0,maxLive:0,freed:0,failed:0,compileMs:0,maxCompileMs:0,bytes:0,collected:n?0:-1,retained:n?0:-1,maxRetained:n?0:-1,gcNudges:0,refused:0},n&&(this.#a=new FinalizationRegistry(()=>this.#C())),this.#o=e.retainedNudge??256,this.#s=e.retainedLimit??2048,this.#b()}#b(){let e=this.#e.mirror;if(!e)return;let t=this.stats;e[0]=+!!t.enabled,e[1]=+!!t.requested,n.forEach((n,r)=>e[2+r]=t[n]),e[r-1]=this.#v??0}attach(e){let t=e.__indirect_function_table;this.#t=t instanceof WebAssembly.Table?t:void 0,this.#n=typeof this.#t?.length==`bigint`;let n=e.kw_debug_stats,r=e.kw_debug_cpu_of_jit_buf;this.#f=typeof n==`function`?n:void 0,this.#p=typeof r==`function`?r:void 0,this.#v=void 0}kwemuStats(e=this.#v){if(!this.#f||!this.#p||this.#v===void 0||e===void 0)return;let t=this.#p(BigInt(e));this.#f(t,BigInt(this.#v));let n=new DataView(this.#e.memory().buffer),r=[];for(let e=0;e<1269;e++)r.push(Number(n.getBigUint64(this.#v+8*e,!0)));return{icount:Number(n.getBigUint64(Number(t)+32,!0)),words:r}}imports(){return{kw_host_jit_caps:()=>this.caps(),kw_host_jit_compile:(e,t,n,r)=>this.compile(e,t,n,r??0),kw_host_jit_free:e=>this.free(e)}}caps(){if(this.stats.requested=!0,this.#b(),!this.stats.enabled)return 0;if(!this.#t)return this.#E(`the kernel exports no __indirect_function_table; JIT off`),0;let e=!(this.#e.memory().buffer instanceof ArrayBuffer);this.#m??=a(),this.#h??=this.#m&&c(),this.#g??=u(),this.#_??=p();let t=d(`KW_JIT_V2`)===`1`,n=this.#g&&d(`KW_JIT_CHAIN`)!==`0`;return 1|(this.#e.memory64()?0:2)|(e?8:0)|16|(this.#m?32:0)|(this.#h?64:0)|(this.#g?128:0)|(t?256:0)|(n?512:0)|(this.#_?1024:0)}compile(e,t,n,r=0){let i=this.stats;if(i.retained>=this.#o&&this.#w(),i.retained>=this.#s)return i.refused++===0&&this.#e.log?.(`[jit] ${i.retained} freed modules not collected by the engine yet; refusing compiles until it catches up`),this.#b(),-1;let a=performance.now();try{let a=this.#t;if(!i.enabled||!a)throw Error(`JIT not enabled`);if(!this.#T(n))throw Error(`bad slot ${n}`);let o=Number(e),s=Number(t);this.#v??=o;let c=this.#e.memory();if(!(s>0&&s<=1048576&&o>=0&&o+s<=c.buffer.byteLength))throw Error(`bad module range ${o}+${s}`);let l=new Uint8Array(c.buffer,o,s),u=new WebAssembly.Module(c.buffer instanceof ArrayBuffer?l:l.slice()),d=new WebAssembly.Instance(u,{env:{memory:c,table:a}}),f=d.exports.f;if(typeof f!=`function`)throw Error(`the module exports no function f`);r&1&&f(0n,0n,0n,0n);let p=this.#n?BigInt(n):n,m=a.get(p);return a.set(p,f),this.#a?.register(d,0),this.#r.has(n)?this.#S():this.#r.set(n,m),i.compiled++,i.bytes+=s,this.#x()}catch(e){return i.failed++,this.#E(`compile into slot ${n} failed: ${e?.message??e}`),-1}finally{let e=performance.now()-a;i.compileMs+=e,e>i.maxCompileMs&&(i.maxCompileMs=e),i.live=this.#r.size,i.live>i.maxLive&&(i.maxLive=i.live),this.#b()}}#x(){let e=d(`KW_JIT_COST`);if(e===`1`||e===`2`)return Number(e);let t=this.stats;if(t.compiled<64||t.bytes<=0)return 0;let n=t.compileMs*1e3/(t.bytes/1024);return this.#y=n>=(this.#y?54:68),this.#y?2:1}free(e){try{let t=this.#r.get(e);if(!this.#r.has(e)||!this.#t)throw Error(`free of slot ${e}, which holds no compiled block`);this.#t.set(this.#n?BigInt(e):e,t),this.#r.delete(e),this.#S()}catch(e){this.stats.failed++,this.#E(e?.message??String(e))}finally{this.stats.live=this.#r.size,this.#b()}}#S(){let e=this.stats;e.freed++,this.#a&&(e.retained=e.freed-e.collected,e.retained>e.maxRetained&&(e.maxRetained=e.retained))}#C(){let e=this.stats;e.collected++,e.retained=Math.max(0,e.freed-e.collected),this.#b()}#w(){let e=performance.now();this.stats.collected===this.#d?e-this.#u>=250&&(this.#u>0&&this.#c<m&&(this.#c*=2),this.#u=e):(this.#d=this.stats.collected,this.#u=e);try{let e=new ArrayBuffer(this.#c);this.#l&&e.transfer?.(0),this.stats.gcNudges++}catch{this.#c>1<<20&&(this.#c>>=1)}}#T(e){let t=this.#t;return!Number.isInteger(e)||e<=0||e>=Number(t.length)?!1:this.#r.has(e)||typeof t.get(this.#n?BigInt(e):e)==`function`}#E(e){this.#i>=5||(this.#i++,this.#e.log?.(`[jit] ${e}${this.#i===5?` (further JIT messages suppressed)`:``}`))}};const _={SUCCESS:0,AGAIN:6,BADF:8,INVAL:28,NOENT:44,NOTDIR:54,NOTSUP:58,ROFS:69};new TextEncoder,new TextDecoder;function v(){return new Promise(()=>{})}const y=Symbol(`unkernel stack dropped`);function b(){return Promise.reject(y)}function x(e,t){let n=e.get(t);n&&(e.delete(t),n(b()))}let S;const C=[];function w(){if(typeof setImmediate==`function`)return new Promise(e=>setImmediate(e));if(!S){let e=new MessageChannel,t=e.port1;t.onmessage=()=>{let e=C.shift();C.length||t.unref?.(),e?.()},t.unref?.(),e.port2.unref?.(),S=e}return new Promise(e=>{C.push(e)===1&&S.port1.ref?.(),S.port2.postMessage(0)})}function T(e){let t=e;if(typeof t!=`object`||!t)return String(e);let n=`${typeof t.name==`string`&&t.name?t.name:`Error`}: ${typeof t.message==`string`?t.message:``}`,r=typeof t.stack==`string`?t.stack:``;return r?typeof t.message==`string`&&t.message&&r.includes(t.message)?r:`${n}\\n${r}`:n}async function E(n,r,i={}){let{cpu:a,memory:o,module:s,clock:c}=n,l=new Int32Array(o.buffer),u=()=>{n.irqWord0&&(Atomics.or(l,n.irqWord0>>2,67108864),Atomics.notify(l,n.irqWord0>>2))},d=e=>{r.post({t:`fatal`,msg:`CPU ${a}: ${e}`}),n.go&&Atomics.compareExchange(n.go,0,0,2)===0||u()};if(typeof WebAssembly.Suspending!=`function`||typeof WebAssembly.promising!=`function`){d(`this thread has no JSPI (WebAssembly.Suspending / WebAssembly.promising)`);return}if(!n.initFlag||Atomics.load(l,n.initFlag>>2)!==2){d(`the data-segment flag at ${n.initFlag} is not 2: a new instance would initialise the memory again`);return}let f=new Uint8Array(o.buffer),p=new DataView(o.buffer),m=()=>f,h=()=>p,S=/* @__PURE__ */ new Map,C=new t(n.console),E=e=>r.post({t:`out`,seq:e.seq,bytes:e.bytes},[e.bytes.buffer]),D=!1,O,k=e=>{D||e===y||(D=!0,r.post({t:`trap`,error:`CPU ${a}: ${T(e)}`}),u())},A={clock_time_get(e,t,r){if(e===0)return h().setBigUint64(r,BigInt(Date.now())*1000000n,!0),_.SUCCESS;if(e>3)return _.INVAL;let i=Math.round((performance.timeOrigin+performance.now()-(c?c[0]:n.epochMs))*1e6),a=h();return a.setUint32(r,i>>>0,!0),a.setUint32(r+4,Math.floor(i/4294967296),!0),_.SUCCESS},random_get(e,t){let n=m();for(let r=0;r<t;r+=65536){let i=Math.min(t-r,65536);n.set(crypto.getRandomValues(new Uint8Array(i)),e+r)}return _.SUCCESS},fd_write(e,t,i,a){if(e!==1&&e!==2)return _.BADF;let o=h(),s=m(),c=0;for(let a=0;a<i;a++){let i=o.getUint32(t+8*a,!0),l=o.getUint32(t+8*a+4,!0);l&&(e===1?C.write(s,i,l,n.consoleFull,E):r.post({t:`err`,bytes:s.slice(i,i+l)}),c+=l)}return o.setUint32(a,c,!0),_.SUCCESS},sched_yield:new WebAssembly.Suspending(()=>D?v():w().then(()=>D?v():_.SUCCESS)),proc_exit:new WebAssembly.Suspending(e=>(D||(D=!0,r.post({t:`exit`,code:e}),u()),v()))},j=new e(n.blocks,i.openDirectRead,n.blockCounters),M=new g({enabled:n.jit,memory:()=>o,memory64:()=>n.memory64,mirror:n.jitMirror,log:e=>r.post({t:`log`,msg:`CPU ${a}: ${e}`})}),N={wasm_init_flag:()=>BigInt(n.initFlag),wasm_cpu_count:()=>n.cpus,wasm_cpu_start:()=>-38,...M.imports(),wasm_driver_block_submit:e=>j.submit(h(),m(),e,e=>r.post({t:`log`,msg:`CPU ${a}: ${e}`})),wasm_stack_drop(e){x(S,e)},wasm_dump_stacktrace(e,t){let n=new TextEncoder().encode((/* @__PURE__ */ Error()).stack??``),r=Math.min(n.length,Number(t)-1);m().set(n.subarray(0,r),Number(e)),m()[Number(e)+r]=0},wasm_switch_to:new WebAssembly.Suspending((e,t,n,r)=>{if(D)return v();let i=r?b():new Promise(t=>S.set(e,t));if(n)x(S,t),queueMicrotask(()=>{O(e,t).then(()=>k(/* @__PURE__ */ Error(`task returned from ret_from_fork`)),k)});else{let n=S.get(t);if(!n)return k(/* @__PURE__ */ Error(`switch to unknown task 0x${t.toString(16)}`)),v();S.delete(t),n(e)}return i})},P={env:{memory:o},unkernel:N,wasi_snapshot_preview1:A};for(let e of WebAssembly.Module.imports(s)){let t=P[e.module]??={};if(e.name in t)continue;let n=`${e.module}.${e.name}`;t[e.name]=()=>{throw d(`the kernel called ${n}, which only CPU 0's host serves`),Error(`${n} called on CPU ${a}`)}}let F;try{F=await WebAssembly.instantiate(s,P)}catch(e){d(`instantiation failed: ${e?.message??e}`);return}let I=F.exports,L=n.resume?`kw_secondary_resume`:`kw_secondary_entry`;if(typeof I[L]!=`function`){d(`this kernel has no ${L} export`);return}M.attach(I),O=WebAssembly.promising(I.ret_from_fork);let R=WebAssembly.promising(I[L]),z=n.idle;if(n.go){let e=n.go,t=setInterval(()=>{},1<<30);for(;Atomics.load(e,0)===0;){let t=Atomics.waitAsync(e,0,0);t.async&&await t.value}clearInterval(t),z=new BigInt64Array(e.buffer)[1]}r.post({t:`running`}),R(z).then(()=>k(/* @__PURE__ */ Error(`${L} returned`)),k)}const D=globalThis;D.addEventListener(`message`,e=>{let t=e.data,n=(e,t)=>D.postMessage(e,t);E(t,{post:n}).catch(e=>n({t:`fatal`,msg:`CPU ${t.cpu}: ${T(e)}`}))},{once:!0});"), {
		type: "module",
		name: `unkernel-cpu${init.cpu}`
	});
	const url = blobUrl$2;
	const revoke = () => {
		if (url) URL.revokeObjectURL(url);
	};
	w.addEventListener("message", revoke, { once: true });
	w.addEventListener("error", revoke, { once: true });
	w.postMessage(init);
	return {
		listen(h) {
			w.addEventListener("message", (e) => h.message(e.data));
			w.addEventListener("messageerror", () => h.error(/* @__PURE__ */ new Error(`a message from CPU ${init.cpu}'s worker could not be read (structured clone failed)`)));
			w.addEventListener("error", (e) => {
				e.preventDefault();
				h.error(new Error(e.message || `CPU ${init.cpu}'s worker failed to start (its script did not load, or threw before it ran)`));
			});
		},
		terminate: () => w.terminate()
	};
}
var OpfsUnavailableError = class extends Error {
	name = "OpfsUnavailableError";
};
const ROOT = "kwdisk";
function opfsBlocker() {
	if (typeof navigator === "undefined" || typeof navigator.storage?.getDirectory !== "function") return "this browser has no OPFS (navigator.storage.getDirectory)";
	if (globalThis.isSecureContext === false) return "OPFS needs a secure context (https or localhost)";
	return null;
}
function opfsDiskBlocker() {
	const b = opfsBlocker();
	if (b) return b;
	const D = globalThis.DedicatedWorkerGlobalScope;
	if (typeof D !== "function" || !(globalThis instanceof D)) return "an OPFS disk runs only in a dedicated worker (FileSystemSyncAccessHandle)";
	return null;
}
async function root() {
	const why = opfsBlocker();
	if (why) throw new OpfsUnavailableError(why);
	try {
		return await navigator.storage.getDirectory();
	} catch (e) {
		const err = e;
		throw new OpfsUnavailableError(`the browser refused OPFS (${err?.name ?? "Error"}: ${err?.message ?? e})`, { cause: e });
	}
}
async function opfsAvailable() {
	try {
		await root();
		return true;
	} catch {
		return false;
	}
}
const isNotFound = (e) => e?.name === "NotFoundError";
const inUse = (e) => e?.name === "NoModificationAllowedError";
async function diskHandle(id, create) {
	try {
		return await (await (await root()).getDirectoryHandle(ROOT, { create })).getDirectoryHandle(id, { create });
	} catch (e) {
		if (!create && isNotFound(e)) return null;
		throw e;
	}
}
function opfsDir(h) {
	return {
		async list() {
			const out = [];
			for await (const n of h.keys()) out.push(n);
			return out;
		},
		async open(name, create) {
			const f = await h.getFileHandle(name, { create });
			if (typeof f.createSyncAccessHandle !== "function") throw new OpfsUnavailableError("no FileSystemSyncAccessHandle here (it exists only in dedicated workers)");
			try {
				return await f.createSyncAccessHandle();
			} catch (e) {
				if (inUse(e)) throw new DiskInUseError(`${name}: open elsewhere`, { cause: e });
				throw e;
			}
		},
		async remove(name) {
			try {
				await h.removeEntry(name);
			} catch (e) {
				if (isNotFound(e)) return;
				if (inUse(e)) throw new DiskInUseError(`${name}: open elsewhere`, { cause: e });
				throw e;
			}
		},
		async size(name) {
			return (await (await h.getFileHandle(name)).getFile()).size;
		}
	};
}
async function opfsDiskDir(id) {
	const why = opfsDiskBlocker();
	if (why) throw new OpfsUnavailableError(why);
	return opfsDir(await diskHandle(id, true));
}
async function readOpfsHeader(id, { bytes = false } = {}) {
	const h = await diskHandle(id, false);
	if (!h) return null;
	let files = 0, total = 0;
	for await (const n of h.keys()) {
		if (n === "meta") continue;
		files++;
		if (bytes) total += await h.getFileHandle(n).then((f) => f.getFile()).then((f) => f.size, () => 0);
	}
	let meta;
	try {
		meta = new Uint8Array(await (await (await h.getFileHandle("meta")).getFile()).arrayBuffer());
	} catch (e) {
		if (isNotFound(e)) return {
			header: null,
			files,
			...bytes ? { bytes: total } : {}
		};
		if (inUse(e) || e?.name === "NotReadableError") return "in use";
		throw e;
	}
	return {
		header: decodeHeader(meta),
		files,
		...bytes ? { bytes: total } : {}
	};
}
async function removeOpfsDisk(id) {
	const h = await diskHandle(id, false);
	if (!h) return false;
	try {
		await h.removeEntry("meta");
	} catch (e) {
		if (inUse(e)) throw new DiskInUseError(`OPFS ${ROOT}/${id} is in use (open in another tab or worker)`, { cause: e });
		if (!isNotFound(e)) throw e;
	}
	try {
		await (await (await root()).getDirectoryHandle(ROOT)).removeEntry(id, { recursive: true });
	} catch (e) {
		if (inUse(e)) throw new DiskInUseError(`OPFS ${ROOT}/${id} is in use (open in another tab or worker)`, { cause: e });
		if (!isNotFound(e)) throw e;
	}
	return true;
}
const BLOCK = 4096;
const reqP = (r) => new Promise((res, rej) => {
	r.onsuccess = () => res(r.result);
	r.onerror = () => rej(r.error);
});
const EMPTY = /* @__PURE__ */ new Uint8Array(0);
const newUid = () => Array.from(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
var IdbStore = class IdbStore {
	name;
	log;
	durability;
	dbp = null;
	constructor(name, { log = null, durability = "strict" } = {}) {
		this.name = `kwdisk:${name}`;
		this.log = log ?? ((m) => console.warn(m));
		this.durability = durability;
	}
	#open() {
		if (this.dbp) return this.dbp;
		const p = new Promise((resolve, reject) => {
			const r = indexedDB.open(this.name, 1);
			r.onupgradeneeded = () => {
				r.result.createObjectStore("blocks");
				r.result.createObjectStore("meta");
			};
			r.onsuccess = () => {
				const db = r.result;
				db.onversionchange = () => {
					this.log(`[host] ${this.name}: closing the IndexedDB connection (version change requested elsewhere)`);
					db.close();
					if (this.dbp === p) this.dbp = null;
				};
				db.onclose = () => {
					if (this.dbp === p) this.dbp = null;
				};
				resolve(db);
			};
			r.onerror = () => reject(r.error);
			r.onblocked = () => this.log(`[host] ${this.name}: waiting for another tab to release IndexedDB`);
		});
		this.dbp = p;
		p.catch(() => {
			if (this.dbp === p) this.dbp = null;
		});
		return p;
	}
	static #done(tx) {
		return new Promise((resolve, reject) => {
			tx.oncomplete = () => resolve();
			tx.onerror = tx.onabort = () => reject(tx.error ?? new DOMException("IndexedDB transaction aborted", "AbortError"));
		});
	}
	async #run(stores, mode, fn, retry = true) {
		try {
			const tx = (await this.#open()).transaction(stores, mode, mode === "readwrite" ? { durability: this.durability } : void 0);
			const done = IdbStore.#done(tx);
			let r;
			try {
				r = Promise.resolve(fn(tx));
			} catch (e) {
				done.catch(() => {});
				tx.abort();
				throw e;
			}
			r.catch(() => {});
			await done;
			return await r;
		} catch (e) {
			const err = e;
			if (!retry || err?.name === "QuotaExceededError") throw e;
			this.log(`[host] ${this.name}: ${err?.name ?? "error"}: ${err?.message ?? e}; reopening and retrying once`);
			if (this.dbp) {
				try {
					(await this.dbp).close();
				} catch {}
				this.dbp = null;
			}
			return this.#run(stores, mode, fn, false);
		}
	}
	async open(identity, { onMismatch = "refuse", write = true } = {}) {
		const res = await this.#run(["blocks", "meta"], write ? "readwrite" : "readonly", async (tx) => {
			const blocks = tx.objectStore("blocks"), meta = tx.objectStore("meta");
			let [id, init, gen, uid0] = await Promise.all([
				reqP(meta.get("identity")),
				reqP(meta.get("initialized")),
				reqP(meta.get("gen")),
				reqP(meta.get("uid"))
			]);
			if (await reqP(meta.get("reset"))) {
				if (!write) return {
					keys: /* @__PURE__ */ new Set(),
					initialized: false,
					gen: 0
				};
				blocks.clear();
				meta.clear();
				id = init = gen = uid0 = void 0;
			}
			if (id !== void 0 && id !== identity) {
				if (onMismatch !== "clear" || !write) return {
					keys: /* @__PURE__ */ new Set(),
					initialized: !!init,
					mismatch: String(id)
				};
				blocks.clear();
				meta.delete("initialized");
				meta.delete("gen");
				const uid = newUid();
				meta.put(uid, "uid");
				meta.put(identity, "identity");
				return {
					keys: /* @__PURE__ */ new Set(),
					initialized: false,
					cleared: String(id),
					gen: 0,
					uid
				};
			}
			if (id === void 0 && write) meta.put(identity, "identity");
			let uid = typeof uid0 === "string" ? uid0 : void 0;
			if (uid === void 0 && write) meta.put(uid = newUid(), "uid");
			const keys = await reqP(blocks.getAllKeys());
			return {
				keys: new Set(keys),
				initialized: !!init,
				gen: typeof gen === "number" ? gen : 0,
				uid
			};
		});
		if (res.cleared !== void 0) this.log(`[host] ${this.name}: THE SAVED CHANGES WERE DROPPED: they belong to another image ("${res.cleared}", now "${identity}")`);
		return res;
	}
	async getBlocks(blocks) {
		if (!blocks.length) return /* @__PURE__ */ new Map();
		let lo = 1e400, hi = -1e400;
		for (const b of blocks) {
			if (b < lo) lo = b;
			if (b > hi) hi = b;
		}
		const want = new Set(blocks);
		return this.#run("blocks", "readonly", async (tx) => {
			const s = tx.objectStore("blocks");
			const out = /* @__PURE__ */ new Map();
			if (want.size === 1) {
				const v = await reqP(s.get(lo));
				if (v !== void 0) out.set(lo, v);
				return out;
			}
			const range = IDBKeyRange.bound(lo, hi);
			const [keys, vals] = await Promise.all([reqP(s.getAllKeys(range)), reqP(s.getAll(range))]);
			for (let i = 0; i < keys.length; i++) {
				const k = keys[i];
				if (want.has(k)) out.set(k, vals[i]);
			}
			return out;
		});
	}
	async save(puts, dels = [], meta) {
		await this.#run(meta ? ["blocks", "meta"] : "blocks", "readwrite", (tx) => {
			const s = tx.objectStore("blocks");
			for (const [b, v] of puts) s.put(v, b);
			for (const b of dels) s.delete(b);
			if (meta) tx.objectStore("meta").put(meta.gen, "gen");
		});
	}
	async seed(entries, identity) {
		const uid = newUid();
		await this.#run(["blocks", "meta"], "readwrite", (tx) => {
			const s = tx.objectStore("blocks"), meta = tx.objectStore("meta");
			s.clear();
			for (const [b, v] of entries) s.put(v, b);
			meta.put(identity, "identity");
			meta.put(true, "initialized");
			meta.put(uid, "uid");
			meta.delete("gen");
			meta.delete("reset");
		});
		return uid;
	}
	async readAll() {
		return this.#run("blocks", "readonly", async (tx) => {
			const s = tx.objectStore("blocks");
			const [keys, vals] = await Promise.all([reqP(s.getAllKeys()), reqP(s.getAll())]);
			return new Map(keys.map((k, i) => [k, vals[i]]));
		});
	}
	async count() {
		return this.#run("blocks", "readonly", (tx) => reqP(tx.objectStore("blocks").count()));
	}
	async clear() {
		await this.#run("meta", "readwrite", (tx) => {
			tx.objectStore("meta").put(true, "reset");
		});
		await this.#run(["blocks", "meta"], "readwrite", (tx) => {
			tx.objectStore("blocks").clear();
			tx.objectStore("meta").clear();
		});
	}
	async identity() {
		return this.#run("meta", "readonly", async (tx) => {
			const meta = tx.objectStore("meta");
			const [id, reset] = await Promise.all([reqP(meta.get("identity")), reqP(meta.get("reset"))]);
			return reset || id === void 0 ? void 0 : String(id);
		});
	}
	async meta() {
		return this.#run("meta", "readonly", async (tx) => {
			const meta = tx.objectStore("meta");
			const [id, init, uid, gen, reset, fenced] = await Promise.all([
				"identity",
				"initialized",
				"uid",
				"gen",
				"reset",
				"fenced"
			].map((k) => reqP(meta.get(k))));
			return {
				identity: id === void 0 ? void 0 : String(id),
				initialized: !!init,
				uid: typeof uid === "string" ? uid : void 0,
				gen: typeof gen === "number" ? gen : 0,
				reset: !!reset,
				fenced: typeof fenced === "string" ? fenced : void 0
			};
		});
	}
	async range(from, count, { keysOnly = false } = {}) {
		return this.#run("blocks", "readonly", async (tx) => {
			const s = tx.objectStore("blocks"), r = IDBKeyRange.lowerBound(from);
			const [keys, vals] = await Promise.all([reqP(s.getAllKeys(r, count)), keysOnly ? Promise.resolve([]) : reqP(s.getAll(r, count))]);
			return keys.map((k, i) => [k, vals[i] ?? EMPTY]);
		});
	}
	async relabel(from, to, extra = {}) {
		return this.#run("meta", "readwrite", async (tx) => {
			const meta = tx.objectStore("meta");
			if (await reqP(meta.get("reset")) || await reqP(meta.get("identity")) !== from) return false;
			meta.put(to, "identity");
			for (const [k, v] of Object.entries(extra)) if (v === void 0) meta.delete(k);
			else meta.put(v, k);
			return true;
		});
	}
	async putMeta(entries) {
		await this.#run("meta", "readwrite", (tx) => {
			const meta = tx.objectStore("meta");
			for (const [k, v] of Object.entries(entries)) if (v === void 0) meta.delete(k);
			else meta.put(v, k);
		});
	}
	async removeBlocks(count, guard) {
		return this.#run(["blocks", "meta"], "readwrite", async (tx) => {
			const meta = tx.objectStore("meta"), blocks = tx.objectStore("blocks");
			const [id, reset] = await Promise.all([reqP(meta.get("identity")), reqP(meta.get("reset"))]);
			if (reset || !guard(id === void 0 ? void 0 : String(id))) return -1;
			const keys = await reqP(blocks.getAllKeys(null, count));
			if (keys.length) blocks.delete(IDBKeyRange.bound(keys[0], keys.at(-1)));
			return keys.length;
		});
	}
	async close() {
		const p = this.dbp;
		this.dbp = null;
		if (p) try {
			(await p).close();
		} catch {}
	}
};
async function openHttpDisk(url, { name = url, persist = true, chunkSize, cacheTurns = true, log, onError } = {}) {
	const base = await HttpBase.open(url, {
		chunkSize,
		cacheTurns
	});
	const store = persist && typeof indexedDB !== "undefined" ? new IdbStore(name, { log }) : null;
	return new CowDisk(base, {
		store,
		log,
		onError
	}).open({ onMismatch: "clear" });
}
async function resetHttpDisk(name) {
	if (typeof indexedDB === "undefined") return;
	const s = new IdbStore(name);
	try {
		await s.clear();
	} finally {
		await s.close();
	}
}
async function openDistroDisk(url, { chunkSize, prefetch, ignoreValidator, cacheTurns = true, log, sha256 } = {}) {
	const abs = typeof location === "object" && location?.href ? new URL(url, location.href).href : url;
	return DistroDisk.open(new BaseDisk(await HttpBase.open(abs, {
		chunkSize,
		prefetch,
		ignoreValidator,
		cacheTurns,
		log,
		strict: true
	})), {
		name: abs,
		log,
		sha256
	});
}
const DATA_DISK_NAME = "kwdata";
const DATA_DISK_VERSION = "v1";
function dataDiskStore(size, { name = DATA_DISK_NAME, version = "v1", log } = {}) {
	const id = `${name}-${version}`;
	return {
		store: new IdbStore(id, { log }),
		identity: `${id} size=${size} bs=${BLOCK}`
	};
}
const DATA_DISK_FENCE = " moved=opfs";
const isFencedIdentity = (id) => id.endsWith(DATA_DISK_FENCE);
const fencedIdentity = (id) => isFencedIdentity(id) ? id : id + DATA_DISK_FENCE;
const unfencedIdentity = (id) => isFencedIdentity(id) ? id.slice(0, -11) : id;
function identitySize(identity, name, version) {
	const m = identity?.match(/^(.*) size=(\d+) bs=(\d+)$/);
	return m && m[1] === `${name}-${version}` && Number(m[3]) === BLOCK ? Number(m[2]) : void 0;
}
function formatError(message) {
	const e = new Error(message);
	e.name = "DataDiskFormatError";
	return e;
}
async function idbHas(dbName) {
	if (typeof indexedDB === "undefined") return false;
	if (typeof indexedDB.databases !== "function") return void 0;
	try {
		return (await indexedDB.databases()).some((d) => d.name === dbName);
	} catch {
		return;
	}
}
function openDataDisk(o) {
	return o.backend === "opfs" ? openOpfsDataDisk(o) : openIdbDataDisk(o);
}
async function decodeTemplate(template) {
	const tpl = "indices" in template ? template : decodeKwsparse(await gunzipIfNeeded(template));
	if (tpl.blockSize !== BLOCK) throw new Error(`data disk template: block size ${tpl.blockSize}, need ${BLOCK}`);
	return tpl;
}
const wantSize = (tpl, size) => size !== void 0 && size > 0 ? Math.max(tpl.size, Math.floor(size / BLOCK) * BLOCK) : void 0;
async function openIdbDataDisk({ name = DATA_DISK_NAME, version = "v1", template, mode = "persistent", snapshotLimit = 67108864, size, log = (m) => console.warn(m), onError }) {
	const tpl = await decodeTemplate(template);
	const haveIdb = typeof indexedDB !== "undefined";
	const want = wantSize(tpl, size);
	const { store } = dataDiskStore(0, {
		name,
		version,
		log
	});
	const idOf = (n) => dataDiskStore(n, {
		name,
		version
	}).identity;
	if (mode !== "persistent" || !haveIdb) {
		let base = new SparseBase(want ?? tpl.size, tpl.map()), from = "the template";
		if (haveIdb && snapshotLimit >= 0) try {
			const saved = identitySize(await store.identity(), name, version);
			const st = saved === void 0 ? null : await store.open(idOf(saved), {
				onMismatch: "refuse",
				write: false
			});
			if (saved !== void 0 && st?.initialized && st.mismatch === void 0) {
				if (snapshotLimit > 0 && st.keys.size * BLOCK <= snapshotLimit) {
					base = new SparseBase(saved, await store.readAll());
					from = "a copy of the saved disk";
				} else from = `the template (the saved disk, ${(st.keys.size * BLOCK / 1048576).toFixed(0)} MiB, is too large to copy)`;
			}
		} catch (e) {
			log(`[host] data disk: cannot read the saved disk for a snapshot: ${e?.message ?? e}`);
		} finally {
			await store.close();
		}
		const d = new CowDisk(base, { log });
		d.notice = `in memory only, started from ${from}`;
		return d;
	}
	await warnOtherVersions(name, version, log);
	const savedId = await store.identity();
	if (savedId !== void 0 && isFencedIdentity(savedId)) {
		await store.close();
		throw formatError(`the data disk now lives in OPFS (this browser's origin private file system, where the page keeps it in worker mode); IndexedDB ${store.name} only marks the move (its blocks are removed after it), and this page leaves it as it is`);
	}
	let eff = identitySize(savedId, name, version) ?? want ?? tpl.size;
	if (savedId !== void 0 && want !== void 0 && want > eff && await store.relabel(savedId, idOf(want))) {
		log(`[host] data disk: grew from ${eff / 1073741824} GiB to ${want / 1073741824} GiB (the guest grows its file system at boot)`);
		eff = want;
	}
	const identity = idOf(eff);
	const st = await store.open(identity, { onMismatch: "refuse" });
	if (st.mismatch !== void 0) {
		await store.close();
		throw formatError(`the saved data disk is "${st.mismatch}", this page expects "${identity}"; it was left untouched`);
	}
	const d = new CowDisk(new ZeroBase(eff), {
		store,
		log,
		onError
	});
	if (!st.initialized) {
		const uid = await store.seed(tpl.indices.map((b, i) => [b, tpl.block(i).slice()]), identity);
		d.adoptStore({
			keys: new Set(tpl.indices),
			initialized: true,
			gen: 0,
			uid
		}, identity);
		d.seeded = true;
		log(`[host] data disk: created from the template (${tpl.indices.length} blocks) in IndexedDB ${store.name}`);
	} else d.adoptStore(st, identity);
	d.identity = identity;
	return d;
}
async function openOpfsDisk(name, version, { dir, log, onError, waitMs }) {
	const id = `${name}-${version}`;
	return OpfsDisk.open(dir ?? await opfsDiskDir(id), {
		name: `kwdisk:${id}`,
		log,
		onError,
		waitMs
	});
}
async function openOpfsDataDisk({ name = DATA_DISK_NAME, version = "v1", template, mode = "persistent", size, log = (m) => console.warn(m), onError, waitMs, dir }) {
	if (mode !== "persistent") throw new Error("the OPFS data disk has no snapshot mode (use the IndexedDB backend for an in-memory copy)");
	const tpl = await decodeTemplate(template);
	const want = wantSize(tpl, size);
	const idOf = (n) => dataDiskStore(n, {
		name,
		version
	}).identity;
	const disk = await openOpfsDisk(name, version, {
		dir,
		log,
		onError,
		waitMs
	});
	try {
		if (!disk.complete) {
			if (disk.header) log(`[host] data disk: OPFS kwdisk/${name}-${version} was cut off while it was being made (${disk.header.origin ?? "a format"}): made again from the template`);
			const eff = want ?? tpl.size;
			await disk.format({
				identity: idOf(eff),
				size: eff,
				image: tpl,
				origin: "template"
			});
			disk.seeded = true;
			log(`[host] data disk: created from the template (${tpl.indices.length} blocks) in OPFS kwdisk/${name}-${version}`);
		} else {
			const saved = identitySize(disk.identity, name, version);
			if (saved === void 0 || saved !== disk.size) throw formatError(`the saved data disk is "${disk.identity}", this page expects "${idOf(want ?? disk.size)}"; it was left untouched`);
			if (want !== void 0 && want > saved) {
				disk.grow(want, idOf(want));
				log(`[host] data disk: grew from ${saved / 1073741824} GiB to ${want / 1073741824} GiB (the guest grows its file system at boot)`);
			}
		}
		return disk;
	} catch (e) {
		disk.close();
		throw e;
	}
}
async function warnOtherVersions(name, version, log) {
	if (typeof indexedDB?.databases !== "function") return;
	try {
		for (const db of await indexedDB.databases()) if (db.name?.startsWith(`kwdisk:${name}-`) && db.name !== `kwdisk:${name}-${version}`) log(`[host] data disk: IndexedDB also has ${db.name}, saved by another format version; it is kept but not attached`);
	} catch {}
}
async function importDataDisk(bytes, { name = DATA_DISK_NAME, version = "v1", size, log, backend = "idb", waitMs, dir } = {}) {
	const img = decodeKwsparse(await gunzipIfNeeded(bytes));
	if (img.blockSize !== BLOCK) throw new Error(`block size ${img.blockSize}, need ${BLOCK}`);
	if (size !== void 0 && img.size !== size) throw new Error(`the image is ${img.size} bytes, the data disk is ${size}`);
	const { store, identity } = dataDiskStore(img.size, {
		name,
		version,
		log
	});
	if (backend === "opfs") {
		const disk = await openOpfsDisk(name, version, {
			dir,
			log,
			waitMs
		});
		try {
			await disk.format({
				identity,
				size: img.size,
				image: img,
				origin: "imported"
			});
		} finally {
			disk.close();
		}
		return {
			size: img.size,
			blocks: img.indices.length
		};
	}
	try {
		await store.seed(img.indices.map((b, i) => [b, img.block(i).slice()]), identity);
	} finally {
		await store.close();
	}
	return {
		size: img.size,
		blocks: img.indices.length
	};
}
async function resetDataDisk({ name = DATA_DISK_NAME, version = "v1", backend = "idb" } = {}) {
	if (backend === "opfs") {
		await removeOpfsDisk(`${name}-${version}`);
		return;
	}
	if (typeof indexedDB === "undefined") return;
	const { store } = dataDiskStore(0, {
		name,
		version
	});
	try {
		await store.clear();
	} finally {
		await store.close();
	}
}
async function dataDiskInfo({ name = DATA_DISK_NAME, version = "v1", backend = "idb", bytes = false } = {}) {
	const id = `${name}-${version}`;
	if (backend === "opfs") {
		const r = await readOpfsHeader(id, { bytes });
		if (r === null) return {
			backend,
			exists: false,
			complete: false
		};
		if (r === "in use") return {
			backend,
			exists: true,
			complete: false,
			inUse: true
		};
		const h = r.header;
		const b = r.bytes === void 0 ? {} : { bytes: r.bytes };
		if (!h) return {
			backend,
			exists: r.files > 0,
			complete: false,
			files: r.files,
			...b
		};
		return {
			backend,
			exists: true,
			complete: h.complete,
			identity: h.identity,
			size: identitySize(h.identity, name, version),
			uid: h.uid,
			gen: h.gen,
			files: r.files,
			origin: h.origin,
			...b
		};
	}
	const { store } = dataDiskStore(0, {
		name,
		version
	});
	if (await idbHas(store.name) === false) return {
		backend,
		exists: false,
		complete: false
	};
	try {
		const m = await store.meta();
		if (m.reset || m.identity === void 0) return {
			backend,
			exists: false,
			complete: false
		};
		const fenced = isFencedIdentity(m.identity);
		const blocks = await store.count();
		return {
			backend,
			exists: true,
			complete: m.initialized,
			identity: m.identity,
			size: identitySize(unfencedIdentity(m.identity), name, version),
			uid: m.uid,
			gen: m.gen,
			fenced,
			blocks,
			bytes: blocks * 4096,
			...fenced && (m.fenced === "fresh" || m.fenced === "migrating" || m.fenced === "migrated") ? { fencedFor: m.fenced } : {}
		};
	} finally {
		await store.close();
	}
}
async function fenceDataDisk({ name = DATA_DISK_NAME, version = "v1", log } = {}) {
	const { store } = dataDiskStore(0, {
		name,
		version,
		log
	});
	if (await idbHas(store.name) === false) return false;
	try {
		const id = await store.identity();
		if (id === void 0 || isFencedIdentity(id)) return false;
		return await store.relabel(id, fencedIdentity(id), { fenced: "fresh" });
	} finally {
		await store.close();
	}
}
async function clearMovedDataDisk({ name = DATA_DISK_NAME, version = "v1", log, batch = 1024, pauseMs = 20, onProgress, signal } = {}) {
	const { store } = dataDiskStore(0, {
		name,
		version,
		log
	});
	if (await idbHas(store.name) === false) return 0;
	let removed = 0;
	try {
		for (;;) {
			signal?.throwIfAborted();
			const n = await store.removeBlocks(batch, (id) => id !== void 0 && isFencedIdentity(id));
			if (n < 0) throw new Error(`IndexedDB ${store.name} is not fenced (not moved to OPFS): its blocks stay`);
			if (n === 0) return removed;
			removed += n;
			onProgress?.(removed);
			if (pauseMs > 0) await new Promise((r) => setTimeout(r, pauseMs));
		}
	} finally {
		await store.close();
	}
}
var DataDiskSpaceError = class extends Error {
	name = "DataDiskSpaceError";
	need;
	free;
	constructor(need, free) {
		super(`the copy needs ${(need / 1048576).toFixed(0)} MiB and the browser lets this site keep ${(Math.max(0, free) / 1048576).toFixed(0)} MiB more`);
		this.need = need;
		this.free = free;
	}
};
async function migrateDataDisk({ name = DATA_DISK_NAME, version = "v1", log, onProgress, checkSpace = true, batch = 1024, waitMs, dir } = {}) {
	const why = dir ? null : opfsDiskBlocker();
	if (why) throw new OpfsUnavailableError(why);
	const { store } = dataDiskStore(0, {
		name,
		version,
		log
	});
	let disk = null, fencedNow = null;
	try {
		const m = await store.meta();
		if (m.reset || !m.initialized || m.identity === void 0) throw new Error(`IndexedDB ${store.name} holds no data disk`);
		if (isFencedIdentity(m.identity)) throw new Error(`IndexedDB ${store.name} was moved to OPFS already (the move is one way)`);
		const identity = m.identity;
		const size = identitySize(identity, name, version);
		if (size === void 0) throw formatError(`IndexedDB ${store.name} holds "${identity}", not a data disk of this format`);
		const ends = /* @__PURE__ */ new Map();
		let total = 0;
		for (let from = 0;;) {
			const keys = await store.range(from, 8192, { keysOnly: true });
			if (!keys.length) break;
			for (const [b] of keys) {
				const x = Math.floor(b * BLOCK / OPFS_EXTENT), end = (b + 1) * BLOCK - x * OPFS_EXTENT;
				if (end > (ends.get(x) ?? 0)) ends.set(x, end);
			}
			total += keys.length;
			from = keys.at(-1)[0] + 1;
		}
		let need = 0;
		for (const n of ends.values()) need += n;
		disk = await openOpfsDisk(name, version, {
			dir,
			log,
			waitMs
		});
		if (checkSpace) {
			const est = await navigator.storage?.estimate?.().catch(() => void 0);
			const free = est?.quota !== void 0 && est.usage !== void 0 ? est.quota - est.usage + await disk.measure() : 1e400;
			if (need > free) throw new DataDiskSpaceError(need, free);
		}
		const keep = m.uid !== void 0;
		await disk.beginFormat({
			identity,
			size,
			uid: m.uid,
			gen: keep ? m.gen : 0,
			origin: "migrated",
			from: `IndexedDB ${store.name}`
		});
		let done = 0;
		onProgress?.({
			done,
			total
		});
		for (let from = 0;;) {
			const recs = await store.range(from, batch);
			if (!recs.length) break;
			await disk.putBlocks(recs.filter(([, v]) => v.length === BLOCK && !isZeroBlock(v)));
			done += recs.length;
			from = recs.at(-1)[0] + 1;
			onProgress?.({
				done,
				total
			});
		}
		if (!await store.relabel(identity, fencedIdentity(identity), { fenced: "migrating" })) throw new Error(`IndexedDB ${store.name} changed during the copy`);
		fencedNow = [fencedIdentity(identity), identity];
		await disk.completeFormat();
		fencedNow = null;
		await store.putMeta({ fenced: "migrated" }).catch(() => {});
		log?.(`[host] data disk: copied ${done} blocks from IndexedDB ${store.name} to OPFS kwdisk/${name}-${version}` + (keep ? " (same uid and generation: a suspended session resumes on it)" : " (a new uid)") + "; the IndexedDB copy is fenced");
		return {
			identity,
			blocks: done,
			bytes: need,
			uid: disk.uid,
			gen: disk.gen,
			kept: keep
		};
	} catch (e) {
		if (fencedNow) await store.relabel(fencedNow[0], fencedNow[1], { fenced: void 0 }).catch(() => false);
		throw e;
	} finally {
		disk?.close();
		await store.close();
	}
}
const webDevices = extendDevices(coreDevices, { disks: {
	async http(spec, ctx) {
		const opts = {
			chunkSize: spec.chunkSize,
			prefetch: spec.prefetch,
			ignoreValidator: spec.ignoreValidator,
			cacheTurns: spec.cacheTurns ?? true,
			log: ctx.log
		};
		if (spec.readOnly) return new BaseDisk(await HttpBase.open(spec.url, {
			...opts,
			strict: true
		}));
		const base = await HttpBase.open(spec.url, opts);
		const store = spec.persist && typeof indexedDB !== "undefined" ? new IdbStore(spec.persist, { log: ctx.log }) : null;
		return new CowDisk(base, {
			store,
			log: ctx.log,
			onError: (e) => ctx.onDiskError(ctx.index, e)
		}).open({ onMismatch: "clear" });
	},
	async data(spec, ctx) {
		const template = spec.template === "bundled" ? bundledBoot(ctx.module).datadisk : spec.template;
		if (!template) throw new Error("no template (the kernel has no unkernel.datadisk section)");
		const common = {
			template,
			name: spec.name,
			version: spec.version,
			size: spec.size,
			log: ctx.log
		};
		const opfs = spec.backend === "opfs";
		if (spec.mode === "snapshot") {
			if (opfs) throw new Error("the OPFS data disk has no snapshot mode");
			return openDataDisk({
				...common,
				mode: "snapshot",
				snapshotLimit: spec.snapshotLimit
			});
		}
		try {
			return await openDataDisk({
				...common,
				backend: opfs ? "opfs" : "idb",
				onError: (e) => ctx.onDiskError(ctx.index, e)
			});
		} catch (e) {
			const err = e;
			ctx.log(`[host] data disk: not attached persistently: ${err.name}: ${err.message}`);
			const disk = await openDataDisk({
				...common,
				mode: "snapshot",
				snapshotLimit: opfs ? -1 : 0
			});
			disk.notice = `${err.name === "DataDiskFormatError" || err.name === "DiskInUseError" || err.name === "OpfsUnavailableError" ? err.message : `${opfs ? "OPFS" : "IndexedDB"} failed (${err.name}: ${err.message})`}; this tab's /data is a fresh disk in memory (changes are not saved)`;
			return disk;
		}
	}
} });
let blobUrl$1;
function inlineWorkerUrl(code) {
	blobUrl$1 = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
	return new URL(blobUrl$1);
}
function spawnWebWorker() {
	blobUrl$1 = void 0;
	const w = new Worker(inlineWorkerUrl("/*unkernel-worker:web*/const e=new Uint8Array([0,97,115,109,1,0,0,0,1,15,3,96,1,127,1,127,96,2,127,127,0,96,0,1,127,3,5,4,0,1,0,2,4,5,1,112,1,1,1,5,4,1,1,2,2,6,8,1,127,1,65,144,128,4,11,7,50,5,6,109,101,109,111,114,121,2,0,5,115,117,109,49,54,0,0,4,114,103,98,97,0,1,6,105,115,90,101,114,111,0,2,13,115,99,114,97,116,99,104,79,102,102,115,101,116,0,3,10,193,4,4,207,2,5,1,127,1,123,1,127,2,123,2,127,65,0,33,1,2,64,32,0,65,255,255,3,75,13,0,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,33,2,2,64,2,64,32,0,65,16,79,13,0,65,0,33,3,32,2,33,4,12,1,11,65,0,33,1,32,2,33,4,3,64,32,4,32,1,65,144,128,128,128,0,106,253,0,4,0,32,2,253,13,1,0,3,2,5,4,7,6,9,8,11,10,13,12,15,14,34,5,253,170,1,253,174,1,33,4,32,2,32,5,253,169,1,253,174,1,33,2,32,1,65,32,106,33,6,32,1,65,16,106,34,3,33,1,32,6,32,0,77,13,0,11,11,32,2,32,4,253,174,1,34,2,32,2,32,2,253,13,8,9,10,11,12,13,14,15,0,1,2,3,0,1,2,3,253,174,1,34,2,32,2,32,2,253,13,4,5,6,7,0,1,2,3,0,1,2,3,0,1,2,3,253,174,1,253,27,0,33,1,2,64,2,64,32,3,65,1,114,32,0,73,13,0,32,3,33,7,12,1,11,3,64,32,3,65,144,128,128,128,0,106,45,0,0,65,8,116,32,3,65,145,128,128,128,0,106,45,0,0,114,32,1,106,33,1,32,3,65,3,106,33,6,32,3,65,2,106,34,7,33,3,32,6,32,0,73,13,0,11,11,32,7,32,0,79,13,0,32,7,45,0,144,128,128,128,0,65,8,116,32,1,106,33,1,11,32,1,11,98,2,1,123,1,127,2,64,32,0,65,127,106,65,255,255,3,75,13,0,32,0,65,15,113,13,0,32,1,253,17,33,2,65,0,33,1,3,64,32,1,65,144,128,128,128,0,106,34,3,32,3,253,0,4,0,32,2,253,13,2,1,0,3,6,5,4,7,10,9,8,11,14,13,12,15,32,2,253,80,253,11,4,0,32,1,65,16,106,34,1,32,0,73,13,0,11,11,11,129,1,1,2,127,65,0,33,1,2,64,32,0,65,128,128,4,75,13,0,32,0,65,63,113,13,0,65,1,33,1,32,0,69,13,0,65,0,33,2,2,64,3,64,32,2,65,160,128,128,128,0,106,253,0,4,0,32,2,65,144,128,128,128,0,106,253,0,4,0,253,80,32,2,65,176,128,128,128,0,106,253,0,4,0,253,80,32,2,65,192,128,128,128,0,106,253,0,4,0,253,80,253,83,13,1,32,2,65,192,0,106,34,2,32,0,79,13,2,12,0,11,11,65,0,33,1,11,32,1,11,8,0,65,144,128,128,128,0,11]);let t;function n(){if(t!==void 0)return t;try{let{memory:n,scratchOffset:r,isZero:i,rgba:a,sum16:o}=new WebAssembly.Instance(new WebAssembly.Module(e)).exports;t={scratch:new Uint8Array(n.buffer,r(),65536),isZero:i,rgba:a,sum16:o}}catch{t=null}return t}function r(){return n()!==null}function i(e,t,r){let i=t+r;if(!(Number.isInteger(t)&&Number.isInteger(r)&&t>=0&&r>=0&&i<=e.length))throw RangeError(`isZeroBytes: span ${t}+${r} outside ${e.length} bytes`);let a=e.byteOffset+t;if(a&3||r&3){for(let n=t;n<i;n++)if(e[n])return!1;return!0}let o=new Uint32Array(e.buffer,a,r/4),s=0;if(r>=4096&&r<=65536&&!(r&63)){if(o[0]|o[1]|o[2]|o[3]|o[4]|o[5]|o[6]|o[7])return!1;let a=n();if(a)return a.scratch.set(t===0&&i===e.length?e:e.subarray(t,i)),a.isZero(r)===1;s=8}for(;s+8<=o.length;s+=8)if(o[s]|o[s+1]|o[s+2]|o[s+3]|o[s+4]|o[s+5]|o[s+6]|o[s+7])return!1;for(;s<o.length;s++)if(o[s])return!1;return!0}function a(e){return i(e,0,e.length)}function o(e,t,n){s(e,t);let r=new Uint8Array(24+8*n.length),i=new DataView(r.buffer);for(let e=0;e<8;e++)r[e]=`KWSPARS1`.charCodeAt(e);i.setBigUint64(8,BigInt(e),!0),i.setUint32(16,t,!0),i.setUint32(20,n.length,!0);let a=-1;return n.forEach((n,r)=>{if(!(n>a)||!Number.isSafeInteger(n)||(n+1)*t>e)throw Error(`kwsparse: bad block index ${n}`);a=n,i.setBigUint64(24+8*r,BigInt(n),!0)}),r}function s(e,t){if(!Number.isSafeInteger(e)||e<0)throw Error(`kwsparse: bad image size ${e}`);if(!Number.isInteger(t)||t<512||t>4294967295||t&t-1)throw Error(`kwsparse: bad block size ${t}`)}function c(e){let t=e instanceof Uint8Array?e:new Uint8Array(e);if(t.length<24)throw Error(`kwsparse: truncated header`);for(let e=0;e<8;e++)if(t[e]!==`KWSPARS1`.charCodeAt(e))throw Error(`not a kwsparse image (bad magic)`);let n=new DataView(t.buffer,t.byteOffset,t.byteLength),r=Number(n.getBigUint64(8,!0)),i=n.getUint32(16,!0),a=n.getUint32(20,!0);s(r,i);let o=24+8*a;if(t.length!==o+a*i)throw Error(`kwsparse: ${t.length} bytes, expected ${o+a*i} for ${a} blocks`);let c=Array(a),l=-1;for(let e=0;e<a;e++){let t=Number(n.getBigUint64(24+8*e,!0));if(!(t>l)||(t+1)*i>r)throw Error(`kwsparse: bad or unsorted block index ${t}`);c[e]=l=t}let u=t.subarray(o),d=e=>u.subarray(e*i,(e+1)*i);return{size:r,blockSize:i,indices:c,data:u,block:d,map:()=>new Map(c.map((e,t)=>[e,d(t)]))}}const l=e=>e.length>=2&&e[0]===31&&e[1]===139;async function u(e){let t=e instanceof Uint8Array?e:new Uint8Array(e);if(!l(t))return t;let n=new Blob([t]).stream().pipeThrough(new DecompressionStream(`gzip`));return new Uint8Array(await new Response(n).arrayBuffer())}function d(e,t){let n=0;for(let r of e)r.set(t.subarray(n,n+r.length)),n+=r.length}function f(e){if(e.length===1)return e[0].slice();let t=0;for(let n of e)t+=n.length;let n=new Uint8Array(t),r=0;for(let t of e)n.set(t,r),r+=t.length;return n}var p=class{k;disks;done;inflight;stats;directCounters=[];constructor(e,t=[]){this.k=e,this.disks=t.slice(0,16),this.done=[],this.inflight=0,this.stats={reads:0,writes:0,flushes:0,discards:0,async:0,bytesRead:0,bytesWritten:0,direct:0}}directDisks(){let e=[];return this.disks.forEach((t,n)=>{let r=t.directRead?.();r&&e.push({dev:n,size:t.size,spec:r})}),e}allStats(){let e={...this.stats};for(let t of this.directCounters)e.direct+=t[0],e.reads+=t[0],e.bytesRead+=t[1];return e}imports(){let e=this;return{wasm_driver_block_info(t,n){let r=e.disks[t];if(!r)return-19;let i=e.k.dv(),a=Number(n),o=r.flags??0;return r.readOnly&&(o|=1),r.directRead?.()&&(o|=16),i.setBigUint64(a,BigInt(r.size),!0),i.setUint32(a+8,o,!0),i.setUint32(a+12,r.blockSize??512,!0),0},wasm_driver_block_submit:t=>e.submit(t),wasm_driver_block_reap:()=>e.done.length?e.done.shift():0n}}submit(e){let t=this.k.dv(),n=Number(e),r=t.getUint32(n,!0),i=t.getUint32(n+4,!0),a=Number(t.getBigUint64(n+8,!0))*512,o=Number(t.getBigUint64(n+16,!0)),s=t.getUint32(n+24,!0),c=this.disks[r];if(!c)return-19;if(i!==2&&a+o>c.size)return-5;let l=[];if(i===0||i===1){let e=this.k.u8();for(let r=0;r<s;r++){let i=Number(t.getBigUint64(n+32+16*r,!0)),a=Number(t.getBigUint64(n+32+16*r+8,!0));l.push(e.subarray(i,i+a))}}let u;try{switch(i){case 0:this.stats.reads++,this.stats.bytesRead+=o,u=c.read(a,l);break;case 1:if(c.readOnly)return-30;this.stats.writes++,this.stats.bytesWritten+=o,u=c.write(a,l);break;case 2:this.stats.flushes++,u=c.flush?.();break;case 3:if(this.stats.discards++,!c.discard)return-95;u=c.discard(a,o);break;case 4:if(!c.writeZeroes)return-95;u=c.writeZeroes(a,o);break;default:return-95}}catch(e){return this.k.log(`[host] block: wd${String.fromCharCode(97+r)} op ${i} @${a}+${o}: ${e?.message??e}`),-5}return u instanceof Promise?(this.stats.async++,this.inflight++,u.then(()=>0,e=>(this.k.log(`[host] block: wd${String.fromCharCode(97+r)} op ${i} @${a}+${o}: ${e?.message??e}`),-5)).then(e=>{this.inflight--,this.k.dv().setInt32(n+28,e,!0),this.done.push(BigInt(n)),this.raise()}),1):0}raise(){let e=this.k;e.irqAddr!==void 0&&(e.setIrqBits(8),e.wake())}},m=class{flushSeq=0;flushedSeq=0;waiters=[];begin(){return++this.flushSeq}done(e){e<=this.flushedSeq||(this.flushedSeq=e,this.waiters=this.waiters.filter(t=>t.after<e?(t.resolve(),!1):!0))}whenFlushed(e){return this.flushedSeq>e?Promise.resolve():new Promise(t=>this.waiters.push({after:e,resolve:t}))}};const h=4096,g=/* @__PURE__ */ new Uint8Array;var _=class{size;zero=!0;identity=``;constructor(e){this.size=e}read(e,t){return new Uint8Array(t)}},v=class e{size;blocks;identity=``;constructor(e,t){this.size=e,this.blocks=t}static fromKwsparse(t){if(t.blockSize!==h)throw Error(`kwsparse block size ${t.blockSize}, need ${h}`);return new e(t.size,t.map())}read(e,t){let n=new Uint8Array(t),r=Math.floor(e/h),i=Math.floor((e+t-1)/h);for(let a=r;a<=i;a++){let r=this.blocks.get(a);if(!r||!r.length)continue;let i=Math.max(e,a*h),o=Math.min(e+t,(a+1)*h);n.set(r.subarray(i-a*h,o-a*h),i-e)}return n}keys(){return[...this.blocks.keys()].sort((e,t)=>e-t)}};function y(e,t,n,r,i,a){n===g||!n.length?e.fill(0,i-t,a-t):e.set(n.subarray(i-r*h,a-r*h),i-t)}var b=class e{base;size;flags;store;log;onError;mem=/* @__PURE__ */ new Map;stored=/* @__PURE__ */ new Set;dirty=/* @__PURE__ */ new Set;frozen=/* @__PURE__ */ new WeakSet;loading=/* @__PURE__ */ new Map;ahead=/* @__PURE__ */ new Map;aheadPending=/* @__PURE__ */ new Set;#e=-2;#t=0;busy=/* @__PURE__ */ new Map;saving=null;saveDisabled=!1;flushes=new m;stats={storeReads:0,storeBlocksRead:0,aheadBlocks:0,aheadHits:0,saves:0,blocksSaved:0,blocksDeleted:0,rmw:0,saveErrors:0};notice;seeded=!1;identity;gen=0;storedGen=0;storeUid;storeIdentity;#n=!0;constructor(e,{store:t=null,log:n,onError:r}={}){this.base=e,this.size=e.size,this.flags=14,this.store=t,this.log=n??(e=>console.warn(e)),this.onError=r??null}async open({onMismatch:e=`clear`}={}){if(!this.store)return this;let t=await this.store.open(this.base.identity??``,{onMismatch:e});if(t.mismatch!==void 0){let e=/* @__PURE__ */ Error(`saved data belongs to \"${t.mismatch}\", expected \"${this.base.identity??``}\"`);throw e.name=`StoreMismatchError`,e}return this.adoptStore(t,this.base.identity??``),this}adoptStore(e,t){this.stored=e.keys,this.gen=this.storedGen=e.gen??0,this.storeUid=e.uid,this.storeIdentity=t}get persistent(){return!!this.store&&!this.saveDisabled}get flushSeq(){return this.flushes.flushSeq}whenFlushed(e){return this.flushes.whenFlushed(e)}get overlayBlocks(){let e=this.stored.size;for(let t of this.mem.keys())this.stored.has(t)||e++;return e}get memBytes(){let e=0;for(let t of this.mem.values())e+=t.length;return e}read(e,t){let n=t.reduce((e,t)=>e+t.length,0),r=Math.floor(e/h),i=Math.floor((e+n-1)/h),a=new Uint8Array(n),o=[],s=[];for(let t=r;t<=i;t++){let r=this.mem.get(t)??this.#i(t),i=Math.max(e,t*h),c=Math.min(e+n,(t+1)*h);r?y(a,e,r,t,i,c):this.stored.has(t)?o.push(t):s.push(t)}let c=[];if(o.length&&c.push(this.#o(o).then(t=>{for(let r of o){let i=Math.max(e,r*h),o=Math.min(e+n,(r+1)*h);y(a,e,t.get(r),r,i,o)}})),s.length){let t=Math.max(e,s[0]*h),r=Math.min(e+n,(s.at(-1)+1)*h),i=r=>{for(let i of s){let o=Math.max(e,i*h),s=Math.min(e+n,(i+1)*h);a.set(r.subarray(o-t,s-t),o-e)}},o=this.base.read(t,r-t);o instanceof Promise?c.push(o.then(i)):i(o)}return c.length?Promise.all(c).then(()=>d(t,a)):d(t,a)}#r(e){let t=e.filter(e=>!this.loading.has(e));if(t.length){this.stats.storeReads++,this.stats.storeBlocksRead+=t.length;let e=this.store.getBlocks(t);for(let n of t){let t=e.then(e=>{let t=e.get(n);if(t===void 0)throw Error(`block ${n} is missing from the store`);return t.length?t:g});t.catch(()=>{}),this.loading.set(n,t);let r=()=>{this.loading.get(n)===t&&this.loading.delete(n)};t.then(r,r)}}return Promise.all(e.map(e=>this.loading.get(e))).then(t=>new Map(e.map((e,n)=>[e,t[n]])))}static RA_MIN=8;static RA_MAX=128;static AHEAD_MAX=1024;#i(e){let t=this.ahead.get(e);if(t!==void 0)return this.ahead.delete(e),this.stats.aheadHits++,t}#a(e){this.ahead.delete(e),this.aheadPending.delete(e)}#o(t){let n=t[0],r=t.at(-1),i=n>this.#e-this.#t&&n<=this.#e+1;this.#t=i?Math.min(this.#t*2,e.RA_MAX):e.RA_MIN,this.#e=Math.min(r+this.#t,Math.ceil(this.size/h)-1);let a=[];for(let e=r+1;e<=this.#e;e++)!this.stored.has(e)||this.mem.has(e)||this.ahead.has(e)||this.aheadPending.has(e)||this.loading.has(e)||a.push(e);if(!a.length)return this.#r(t);for(let e of a)this.aheadPending.add(e);this.stats.aheadBlocks+=a.length;let o=this.#r([...t,...a]);return o.then(t=>{for(let e of a)this.aheadPending.delete(e)&&this.ahead.set(e,t.get(e));for(let t of this.ahead.keys()){if(this.ahead.size<=e.AHEAD_MAX)break;this.ahead.delete(t)}},()=>{for(let e of a)this.aheadPending.delete(e)}),o}#s(e,t,n){let r=[];for(let n=e;n<=t;n++){let e=this.busy.get(n);e&&r.at(-1)!==e&&r.push(e)}let i=r.length?Promise.all(r).then(n):n();if(i instanceof Promise){let n=i.then(()=>{},()=>{});for(let r=e;r<=t;r++)this.busy.set(r,n);n.then(()=>{for(let r=e;r<=t;r++)this.busy.get(r)===n&&this.busy.delete(r)})}return i}#c(){this.#n&&(this.#n=!1,this.gen++)}write(e,t){this.#c();let n=f(t),r=Math.floor(e/h),i=Math.floor((e+n.length-1)/h);return this.#s(r,i,()=>this.#l(e,n))}#l(e,t){let n=t.length,r=Math.floor(e/h),i=Math.floor((e+n-1)/h),a=[];for(let o=r;o<=i;o++){let r=Math.max(e,o*h),i=Math.min(e+n,(o+1)*h);i-r===h||this.mem.has(o)?this.#d(o,t.subarray(r-e,i-e),r-o*h):a.push([o,r,i])}if(!a.length)return;this.stats.rmw+=a.length;let o=[];for(let[n,r,i]of a){let a=a=>{this.mem.has(n)||this.mem.set(n,a),this.#d(n,t.subarray(r-e,i-e),r-n*h)},s=this.#u(n);s instanceof Promise?o.push(s.then(a)):a(s)}if(o.length)return Promise.all(o)}#u(e){let t=e=>{let t=new Uint8Array(h);return e!==g&&t.set(e),t},n=this.#i(e);if(n)return t(n);if(this.stored.has(e))return this.#r([e]).then(n=>t(n.get(e)));let r=this.base.read(e*h,Math.min(h,this.size-e*h));return r instanceof Promise?r.then(t):t(r)}#d(e,t,n){let r=this.mem.get(e);if(t.length===h)(!r||r===g||this.frozen.has(r))&&(r=new Uint8Array(h));else if(r===void 0)throw Error(`internal: partial put of a block not in memory`);else r===g?r=new Uint8Array(h):this.frozen.has(r)&&(r=r.slice());r.set(t,n),this.mem.set(e,r),this.dirty.add(e),this.loading.delete(e),this.#a(e)}#f(e){this.#a(e),this.base.zero&&!this.stored.has(e)&&!(this.saving&&this.mem.has(e))?(this.mem.delete(e),this.dirty.delete(e)):(this.mem.set(e,g),this.dirty.add(e),this.loading.delete(e))}discard(e,t){return this.writeZeroes(e,t)}writeZeroes(e,t){this.#c();let n=Math.floor(e/h),r=Math.floor((e+t-1)/h);return this.#s(n,r,()=>{let n=Math.ceil(e/h),r=Math.floor((e+t)/h);if(n>=r)return this.#l(e,new Uint8Array(t));for(let e=n;e<r;e++)this.#f(e);let i=[];e<n*h&&i.push(this.#l(e,new Uint8Array(n*h-e))),e+t>r*h&&i.push(this.#l(r*h,new Uint8Array(e+t-r*h)));let a=i.filter(e=>e instanceof Promise);if(a.length)return Promise.all(a)})}flush(){let e=this.flushes.begin();if(!this.store||this.saveDisabled||!this.saving&&!this.#p())this.flushes.done(e);else return this.#m(()=>this.#g(this.#h())).then(()=>this.flushes.done(e))}#p(){return this.dirty.size>0||this.gen!==this.storedGen}#m(e){let t=(this.saving??Promise.resolve()).catch(()=>{}).then(e);this.saving=t;let n=()=>{this.saving===t&&(this.saving=null)};return t.then(n,n),t}#h(){let e=[];for(let t of this.dirty){let n=this.mem.get(t);e.push([t,n]),n!==g&&this.frozen.add(n)}return this.dirty.clear(),{entries:e,gen:this.gen}}async#g({entries:e,gen:t}){if(!this.store||this.saveDisabled||!e.length&&t===this.storedGen)return;let n=[],r=[];for(let[t,i]of e)i===g&&this.base.zero?r.push(t):n.push([t,i]);try{await this.store.save(n,r,t===this.storedGen?void 0:{gen:t})}catch(t){this.stats.saveErrors++;for(let[t,n]of e)this.mem.get(t)===n&&this.dirty.add(t),n!==g&&this.frozen.delete(n);let n=t;this.log(`[host] block: saving ${e.length} blocks failed: ${n?.name??``} ${n?.message??t}`);try{this.onError?.(t)}catch{}throw t}t>this.storedGen&&(this.storedGen=t),this.stats.saves++,this.stats.blocksSaved+=n.length,this.stats.blocksDeleted+=r.length;for(let[t,n]of e)n===g&&this.base.zero?this.stored.delete(t):this.stored.add(t),n!==g&&this.frozen.delete(n),this.loading.delete(t),!this.dirty.has(t)&&this.mem.get(t)===n&&this.mem.delete(t)}snapshotState(){if(this.persistent){let e=this.store.name??`store`;return{name:e,identity:`store ${e} ${this.storeIdentity??``} uid=${this.storeUid??`-`}`,gen:this.gen}}let e=this.base.identity||`an in-memory disk`;if(this.gen||this.mem.size)throw Error(`${e} keeps its writes in memory only, and a snapshot does not save them`);if(!this.base.identity)throw Error(`its base image has no identity to check on restore`);return{name:e,identity:`base ${this.base.identity}`,gen:0}}snapshotSeal(){let e=this.snapshotState();if(!this.persistent)return{state:e,done:Promise.resolve()};if(this.saving)throw Error(`${e.name}: a save is in flight`);let t=this.#h();return this.#n=!0,{state:e,done:this.#m(()=>this.#g(t))}}detach(){this.saveDisabled=!0}async reset(){this.mem.clear(),this.dirty.clear(),this.stored.clear(),this.ahead.clear(),this.aheadPending.clear(),this.store&&await this.store.clear()}async exportParts({batch:e=256}={}){if(!this.base.zero&&!this.base.keys)throw Error(`export needs a zero or sparse base`);let t=[.../* @__PURE__ */ new Set([...this.base.keys?.()??[],...this.stored,...this.mem.keys()])].sort((e,t)=>e-t),n=[],r=[];for(let i=0;i<t.length;i+=e){let o=t.slice(i,i+e),s=/* @__PURE__ */ new Map,c=[];for(let e of o){let t=this.mem.get(e);t?s.set(e,t===g?t:t.slice()):this.stored.has(e)?c.push(e):s.set(e,this.base.read(e*h,h))}if(c.length)for(let[e,t]of await this.#r(c))s.set(e,t);let l=[];for(let e of o){let t=s.get(e);t&&t!==g&&t.length&&!a(t)&&(n.push(e),l.push(t))}l.length&&r.push(new Blob(l))}let i=o(this.size,h,n);return{size:this.size,blocks:n.length,parts:[i,...r]}}};function x(e,t,n,r){let i=e.headers.get(`content-range`),a=/^bytes (\\d+)-(\\d+)\\/(\\d+)$/i.exec(i??``),o=Number(a?.[3]);if(e.status===206&&a&&Number.isSafeInteger(o)&&o>t&&Number(a[1])===t&&Number(a[2])===Math.min(n,o)-1)return o;throw e.body?.cancel().catch(()=>{}),Error(`${r}: range ${t}-${n-1}: HTTP ${e.status}, Content-Range ${i??`missing`}`)}function S(e,t){if(e.length<128)return null;for(let t=0;t<8;t++)if(e[t]!==`KWDISTRO`.charCodeAt(t))return null;let n=new DataView(e.buffer,e.byteOffset,128),r=n.getUint32(12,!0);if(n.getUint32(8,!0)!==1||r<128)return null;let i=Number(n.getBigUint64(16,!0)),a=Math.min(Number(n.getBigUint64(24,!0)),i);if(t!==void 0&&i!==t)return null;let o=r>=136&&e.length>=136?Math.min(Number(new DataView(e.buffer,e.byteOffset,136).getBigUint64(128,!0)),i):0,s=e=>new TextDecoder().decode(e.subarray(0,e.indexOf(0)<0?e.length:e.indexOf(0)));return{size:i,prefetch:a,background:o>a?o:0,distro:s(e.subarray(32,64)),image:s(e.subarray(64,128))}}var C=class e{url=``;size=0;identity=``;chunkSize=0;maxChunks=0;chunks=/* @__PURE__ */ new Map;pending=/* @__PURE__ */ new Map;#e=null;stats={requests:0,bytes:0,lazyRequests:0,prefetch:0,prefetchBytes:0,prefetchState:`none`,background:0,backgroundBytes:0,backgroundState:`none`,aheadRequests:0,aheadBytes:0};validator=null;header=null;log=e=>console.warn(e);static async open(t,{chunkSize:n=262144,maxRequest:r=4194304,readAhead:i=4194304,strict:a=!1,ignoreValidator:o=!1,prefetch:s,background:c,cacheTurns:l=!1,log:u}={}){let d=await fetch(t,{headers:{range:`bytes=0-${n-1}`},cache:`no-cache`});if(!d.ok)throw Error(`${t}: HTTP ${d.status}`);if(d.status!==206)throw d.body?.cancel().catch(()=>{}),Error(`${t}: server does not support Range requests`);let f=x(d,0,n,t),p=new Uint8Array(await d.arrayBuffer()),m=new e;m.url=t,m.size=f,u&&(m.log=u);let h=o?``:d.headers.get(`etag`)??d.headers.get(`last-modified`)??``;m.identity=`${t} ${m.size} ${h}`,a&&(m.validator=h),m.#n=h,m.#s=l,m.chunkSize=n,m.maxChunks=Math.max(1,Math.floor(r/n));let g=t.split(`#`,1)[0];l&&!g.includes(`?`)&&(/^https?:/i.test(g)||!/^[a-z][a-z\\d+.-]*:/i.test(g))&&(m.#l=m.maxChunks,m.#u=[g,t.slice(g.length)]),m.#p=i?Math.max(1,Math.floor(i/n)):0,m.stats.requests++,m.stats.bytes+=p.length,p.length===Math.min(n,m.size)&&m.#y(0,p),m.header=S(p,m.size);let _=s===!1?0:Math.min(m.size,Math.max(0,s??m.header?.prefetch??0)),v=_>0?m.#b(_,h):Promise.resolve(),y=c===!1||s===!1&&c===void 0?0:Math.min(m.size,Math.max(0,c??m.header?.background??0));return y>_&&m.#x(_,y,h,v),m}read(e,t){let n=this.chunkSize,r=Math.floor(e/n),i=Math.floor((e+t-1)/n),a=this.#e;a&&i>=a.c0&&r<a.c1&&(this.#e=null,a.go());let o=[],s=[],c=-1,l=-1,u=e=>{c>=0&&s.push([c,e]),c=-1};for(let e=r;e<=i;e++){if(this.chunks.has(e)){u(e);continue}let t=this.pending.get(e);t?(u(e),o.push(t)):(c<0&&(c=e),l<0&&(l=e),(e-c+1>=this.maxChunks||(e+1)%this.#l===0)&&u(e+1))}u(i+1);let d=this.#p?this.#_(l,i):null,f=s.at(-1),p=!!(this.#s&&d&&f&&d[0]===f[1]&&d[1]<=Math.min(f[0]+this.maxChunks,this.#f(f[0])));for(let[e,t]of s){this.#v(e,p&&t===f[1]?d[1]:t,t);for(let n=e;n<t;n++)o.push(this.pending.get(n))}d&&!p&&this.#v(d[0],d[1],d[0]);let m=()=>{if(r===i){let i=e-r*n;return this.chunks.get(r).subarray(i,i+t)}let a=new Uint8Array(t);for(let o=r;o<=i;o++){let r=Math.max(e,o*n),i=Math.min(e+t,(o+1)*n);a.set(this.chunks.get(o).subarray(r-o*n,i-o*n),r-e)}return a};return o.length?Promise.all(o).then(()=>{for(let n=r;n<=i;n++)if(!this.chunks.has(n))return this.read(e,t);return m()}):m()}#t(e,t,n,r=this.validator){let i=e.headers.get(`etag`)??e.headers.get(`last-modified`)??``;if(t!==void 0&&t!==this.size||r&&i&&i!==r)throw e.body?.cancel().catch(()=>{}),Error(`${this.url}: ${n}: the image changed since it was opened (size ${t??`?`}, ${i||`no validator`}; opened as ${this.size}, ${r||`no validator`})`)}#n=``;async#r(e,t,n,r){let i=t?{headers:t}:{};if(!r||!this.#n){let t=await fetch(e,r?i:{...i,cache:`no-store`});return n(t),t}let a=await fetch(e,{...i,cache:`force-cache`});try{return n(a),a}catch{}let o=await fetch(e,{...i,cache:`reload`});return n(o),o}#i(e){return this.#s?this.#c.has(e)?null:(this.#c.set(e,[]),this.#o(e)):()=>{}}#a(e){return new Promise(t=>this.#c.get(e).push(()=>t(this.#o(e))))}#o(e){let t=!0;return()=>{if(!t)return;t=!1;let n=this.#c.get(e).shift();n?n():this.#c.delete(e)}}#s=!1;#c=/* @__PURE__ */ new Map;#l=1/0;#u=[``,``];#d(e){return this.#l===1/0?this.url:`${this.#u[0]}?kwb=${Math.floor(e/this.#l)}${this.#u[1]}`}#f(e){return(Math.floor(e/this.#l)+1)*this.#l}#p=0;#m=-1;#h=0;#g=0;#_(e,t){let n=this.#p,r,i;if(e>0&&(this.chunks.has(e-1)||this.pending.has(e-1)))i=Math.min(n,e===this.#m?this.#h*2:4),r=t+1;else if(e<0&&t<this.#m&&t>=this.#m-Math.ceil(this.#g/2))i=Math.min(n,this.#h*2),r=this.#m;else return null;let a=Math.min(Math.ceil(this.size/this.chunkSize),this.#f(r)),o=r;for(;o<a&&o-r<i&&!this.chunks.has(o)&&!this.pending.has(o);)o++;return o===r?null:(this.#m=o,this.#h=i,this.#g=o-r,[r,o])}#v(e,t,n){let r=this.chunkSize,i=e*r,a=Math.min(this.size,t*r),o=Math.min(a,n*r),s=/* @__PURE__ */ new Map;for(let n=e;n<t;n++){let e,t,r=new Promise((n,r)=>{e=n,t=r});r.catch(()=>{}),s.set(n,{p:r,ok:e,fail:t}),this.pending.set(n,r)}let c=(e,t)=>{let r=s.get(e);r&&(s.delete(e),this.pending.get(e)===r.p&&this.pending.delete(e),t===void 0||e>=n?r.ok():r.fail(t))},l=`${n===e?`read-ahead`:`range`} ${i}-${a-1}`,u=this.#d(e),d=this.#i(u),f;this.stats.requests++,n>e&&this.stats.lazyRequests++,n<t&&this.stats.aheadRequests++,(async()=>{let n=await this.#r(u,{range:`bytes=${i}-${a-1}`},e=>{this.#t(e,x(e,i,a,this.url),l,this.validator??this.#n)},d!==null);if(!n.body)throw Error(`${this.url}: ${l}: no response body`);f=n.body.getReader();let s=i,p=e,m=new Uint8Array(r),h=0;for(;;){let{done:e,value:t}=await f.read();if(e)break;if(s+t.length>a)throw Error(`${this.url}: ${l}: longer than asked`);let n=0;for(;n<t.length;){let e=Math.min(r-h,t.length-n);m.set(t.subarray(n,n+e),h),h+=e,n+=e,(h===r||s+n===a)&&(this.#y(p,h===r?m:m.subarray(0,h)),(s+n<a||!(this.#s&&d))&&c(p),p++,m=new Uint8Array(r),h=0)}this.stats.aheadBytes+=Math.max(0,s+t.length-Math.max(s,o)),s+=t.length,this.stats.bytes+=t.length}if(s!==a)throw Error(`${this.url}: ${l}: short range read`);d?.(),c(t-1)})().catch(t=>{f?.cancel().catch(()=>{}),d?.();let r=t??/* @__PURE__ */ Error(`${this.url}: ${l} failed`),i=[...s.keys()];for(let e of i)c(e,r);i.some(e=>e>=n)&&this.log(`[host] ${this.url}: ${l} failed (${t?.message??t}); reading ${n>e?`its read-ahead part `:``}lazily`)})}#y(e,t){if(t.length<this.chunkSize){let e=new Uint8Array(this.chunkSize);e.set(t),t=e}this.chunks.set(e,t)}#b(e,t){let n=e>=this.size;return this.stats.prefetch=n?this.size:Math.min(this.size,Math.ceil(e/this.chunkSize)*this.chunkSize),this.stats.prefetchState=`running`,this.#S(this.url,0,e,t,`prefetch`,e=>{this.stats.prefetchBytes+=e}).then(()=>{this.stats.prefetchState=`done`},e=>{this.stats.prefetchState=`failed`,this.log(`[host] ${this.url}: prefetch failed (${e?.message??e}); reading lazily`)})}async#x(e,t,n,r){if(this.stats.background=t,this.stats.backgroundState=`waiting`,globalThis.navigator?.connection?.saveData){this.stats.backgroundState=`skipped`;return}let i=this.chunkSize;await new Promise(n=>{this.#e={c0:Math.floor(e/i),c1:Math.ceil(t/i),go:n}}),await r,this.stats.backgroundState=`running`;let a=this.maxChunks*this.chunkSize;try{for(let r=e;r<t;){let e=Math.min(t,r+a,this.#f(Math.floor(r/i))*i);await this.#S(this.#d(Math.floor(r/i)),r,e,n,`background`,e=>{this.stats.backgroundBytes+=e}),r=e}this.stats.backgroundState=`done`}catch(e){this.stats.backgroundState=`failed`,this.log(`[host] ${this.url}: background fetch failed (${e?.message??e}); reading lazily`)}}async#S(e,t,n,r,i,a){let o=this.chunkSize,s=t===0&&n>=this.size,c=this.#i(e)??await this.#a(e),l=/* @__PURE__ */ new Map,u=e=>{let t=l.get(e);t&&(l.delete(e),this.pending.delete(e),t())},d;try{let c=Math.floor(t/o),f=Math.ceil(Math.min(n,this.size)/o);if(!s){for(;c<f&&(this.chunks.has(c)||this.pending.has(c));)c++;for(;f>c&&(this.chunks.has(f-1)||this.pending.has(f-1));)f--}if(c>=f)return;for(let e=c;e<f;e++){if(this.chunks.has(e)||this.pending.has(e))continue;let t=new Promise(t=>l.set(e,t));this.pending.set(e,t)}let p=s?0:c*o,m=s?this.size:Math.min(this.size,f*o);this.stats.requests++;let h=await this.#r(e,s?void 0:{range:`bytes=${p}-${m-1}`},e=>{if(s){if(e.status!==200)throw Error(`HTTP ${e.status}`);let t=e.headers.get(`content-encoding`)?null:e.headers.get(`content-length`);this.#t(e,t===null?void 0:Number(t),`GET`,r)}else this.#t(e,x(e,p,m,this.url),`${i} ${p}-${m-1}`,r)},!0);if(!h.body)throw Error(`no response body`);d=h.body.getReader();let g=p,_=new Uint8Array(o),v=0;for(;;){let{done:e,value:t}=await d.read();if(e)break;let n=0;for(;n<t.length;){if(g+n>=m)throw Error(`longer than expected`);let e=Math.min(o-v,t.length-n,m-g-n);_.set(t.subarray(n,n+e),v),v+=e,n+=e;let r=g+n;if(v===o||r===m){let e=Math.floor((r-1)/o);this.chunks.has(e)||this.#y(e,v===o?_:_.subarray(0,v)),(r<m||!this.#s)&&u(e),_=new Uint8Array(o),v=0}}g+=t.length,this.stats.bytes+=t.length,a(t.length)}if(g!==m)throw Error(`ended at ${g} of ${m}`)}catch(e){throw d?.cancel().catch(()=>{}),e}finally{c();for(let e of[...l.keys()])u(e)}}},w=class{base;size;readOnly=!0;flags=1;constructor(e){this.base=e,this.size=Math.floor(e.size/512)*512}get stats(){return this.base.stats}read(e,t){let n=t.reduce((e,t)=>e+t.length,0),r=this.base.read(e,n);return r instanceof Promise?r.then(e=>d(t,e)):d(t,r)}write(){throw Error(`read-only disk`)}snapshotState(){if(!this.base.identity)throw Error(`its base image has no identity to check on restore`);return{name:this.base.identity,identity:`base ${this.base.identity}`,gen:0}}snapshotSeal(){return{state:this.snapshotState(),done:Promise.resolve()}}};const T=4096,E=4096,ee=`KWOPFSH1`,D=`meta`,O=/* @__PURE__ */ new Uint8Array(1048576),k=()=>{};var te=class extends Error{name=`DiskInUseError`};const A=()=>Array.from(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16)),e=>e.toString(16).padStart(2,`0`)).join(``);let j;function M(e){if(!j){j=/* @__PURE__ */ new Uint32Array(256);for(let e=0;e<256;e++){let t=e;for(let e=0;e<8;e++)t=t&1?3988292384^t>>>1:t>>>1;j[e]=t>>>0}}let t=4294967295;for(let n=0;n<e.length;n++)t=j[(t^e[n])&255]^t>>>8;return(t^4294967295)>>>0}function N(e){let t=new TextEncoder().encode(JSON.stringify(e));if(t.length>4080)throw Error(`opfs disk: header too large`);let n=new Uint8Array(E);for(let e=0;e<8;e++)n[e]=ee.charCodeAt(e);let r=new DataView(n.buffer);return r.setUint32(8,t.length,!0),r.setUint32(12,M(t),!0),n.set(t,16),n}function P(e){if(e.length<16)return null;for(let t=0;t<8;t++)if(e[t]!==ee.charCodeAt(t))return null;let t=new DataView(e.buffer,e.byteOffset,e.length),n=t.getUint32(8,!0);if(n>e.length-16)return null;let r=e.subarray(16,16+n);if(M(r)!==t.getUint32(12,!0))return null;try{let e=JSON.parse(new TextDecoder().decode(r));return e?.v!==1||!Number.isSafeInteger(e.seq)||typeof e.identity!=`string`||!Number.isSafeInteger(e.size)||!Number.isSafeInteger(e.extent)||e.extent<=0||e.extent%T||typeof e.uid!=`string`||!Number.isSafeInteger(e.gen)?null:e}catch{return null}}function F(e){let t=P(e.subarray(0,E)),n=P(e.subarray(E,2*E));return t&&n?t.seq>=n.seq?t:n:t??n}function I(e,t,n){let r=0;for(;r<t.length;){let i=e.read(t.subarray(r),{at:n+r});if(i<=0)break;r+=i}return r}const ne=e=>`e${e}`,re=e=>e?.name===`DiskInUseError`;var ie=class e{name;dir;size=0;flags=14;log;onError;header;complete;extent;maxOpen;flushes=new m;stats={reads:0,writes:0,flushes:0,extentFlushes:0,waits:0,opens:0,creates:0,deletes:0,evictions:0,zeroBytes:0,headerWrites:0,errors:0};notice;seeded=!1;detached=!1;#e;#t=/* @__PURE__ */ new Set;#n=/* @__PURE__ */ new Map;#r=/* @__PURE__ */ new Map;#i=/* @__PURE__ */ new Set;#a=/* @__PURE__ */ new Map;#o=!0;constructor(e,t,n,r,{name:i,log:a,onError:o,maxOpen:s=128}){this.dir=e,this.name=i,this.log=a??(e=>console.warn(e)),this.onError=o??null,this.maxOpen=Math.max(1,s),this.#e=t,this.header=n,this.complete=!!n?.complete,this.extent=n?.extent??8388608,this.complete&&(this.size=n.size);for(let e of r){let t=/^e(\\d+)$/.exec(e);t&&this.#t.add(Number(t[1]))}}static async open(t,n){let r=Date.now()+(n.waitMs??5e3),i;for(;;)try{i=await t.open(D,!0);break}catch(e){if(!re(e)||Date.now()>=r)throw re(e)?new te(`${n.name} is in use (open in another tab or worker)`):e;await new Promise(e=>setTimeout(e,100))}try{let r=new Uint8Array(2*E),a=I(i,r,0),o=F(r.subarray(0,a)),s=new e(t,i,o,await t.list(),n);return await s.measure(),s}catch(e){try{i.close()}catch{}throw e}}get identity(){return this.complete?this.header.identity:void 0}get uid(){return this.complete?this.header.uid:void 0}get gen(){return this.header?.gen??0}get persistent(){return!this.detached&&this.complete}get flushSeq(){return this.flushes.flushSeq}whenFlushed(e){return this.flushes.whenFlushed(e)}get saving(){return this.#a.size?Promise.all(this.#a.values()).then(k):null}get extents(){return this.#t.size}get storedBytes(){let e=0;for(let t of this.#t)e+=this.#r.get(t)??0;return e}async measure(){let e=this.dir.size?.bind(this.dir);return await Promise.all([...this.#t].filter(e=>!this.#n.has(e)&&!this.#r.has(e)).map(async t=>{e&&this.#r.set(t,await e(ne(t)).catch(()=>0))})),this.storedBytes}#s(e){let t=this.#e;if(!t)throw Error(`${this.name}: closed`);let n={v:1,...e,seq:(this.header?.seq??0)+1,updated:Date.now()};t.write(N(n),{at:(n.seq&1)*E}),t.flush(),this.stats.headerWrites++,this.header=n}#c(){if(this.detached)throw Error(`${this.name}: detached`);if(!this.complete)throw Error(`${this.name}: not formatted`)}#l(e){this.stats.errors++;let t=e;this.log(`[host] ${this.name}: ${t?.name??`error`}: ${t?.message??e}`);try{this.onError?.(e)}catch{}}#u(){if(!this.#o)return;let e=this.header;this.#s({...e,gen:e.gen+1}),this.#o=!1}#d(e,t){let n=this.#a.get(e),r=n?n.then(t):t();if(r instanceof Promise){let t=()=>{this.#a.get(e)===n&&this.#a.delete(e)},n=r.then(t,t);this.#a.set(e,n)}return r}#f(e,t){return!this.#a.has(e)&&(this.#n.has(e)||!t&&!this.#t.has(e))}#p(e,t){let n=this.#n.get(e);return n?(this.#n.delete(e),this.#n.set(e,n),n):!t&&!this.#t.has(e)?null:this.#m(e,t)}async#m(e,t){let n=this.#t.has(e),r;try{r=await this.dir.open(ne(e),t)}catch(n){if(!t&&n?.name===`NotFoundError`)return this.#t.delete(e),this.#r.delete(e),null;throw n}if(!this.#e){try{r.close()}catch{}throw Error(`${this.name}: closed`)}return this.stats.opens++,n||this.stats.creates++,this.#h(),this.#n.set(e,r),this.#t.add(e),this.#r.set(e,r.getSize()),r}#h(){if(!(this.#n.size<this.maxOpen))for(let[e,t]of this.#n){if(this.#n.size<this.maxOpen)break;this.#a.has(e)||(this.#i.has(e)&&(t.flush(),this.stats.extentFlushes++,this.#i.delete(e)),t.close(),this.#n.delete(e),this.stats.evictions++)}}#g(e,t){let n=[],r=this.extent;for(let i=e;i<e+t;){let a=Math.floor(i/r),o=Math.min(e+t,(a+1)*r);n.push([a,i-a*r,i-e,o-e]),i=o}return n}#_(e,t,n,r){let i=e.write(n,{at:r});if(i!==n.length)throw Error(`${this.name}: short write to extent ${t} (${i} of ${n.length} bytes)`);r+i>(this.#r.get(t)??0)&&this.#r.set(t,r+i),this.#i.add(t)}#v(e,t,n,r){let i=Math.min(n+r,e.getSize());for(let r=n;r<i;r+=O.length){let n=Math.min(O.length,i-r);this.#_(e,t,O.subarray(0,n),r),this.stats.zeroBytes+=n}}async#y(e){if(!this.#t.has(e))return;let t=this.#n.get(e);if(t){this.#n.delete(e);try{t.close()}catch{}}this.#i.delete(e),await this.dir.remove(ne(e)),this.#t.delete(e),this.#r.delete(e),this.stats.deletes++}async#b(){for(;this.#a.size;)await Promise.all(this.#a.values())}#x(){for(let e of[...this.#i])this.#n.get(e)?.flush(),this.stats.extentFlushes++,this.#i.delete(e)}#S(){for(let e of this.#n.values())try{e.close()}catch{}this.#n.clear()}read(e,t){this.#c(),this.stats.reads++;let n=null,r=e;for(let e of t){for(let[t,i,a,o]of this.#g(r,e.length)){let r=e.subarray(a,o),s=e=>{let t=e?I(e,r,i):0;t<r.length&&r.fill(0,t)},c=this.#d(t,()=>{let e=this.#p(t,!1);return e instanceof Promise?e.then(s):s(e)});c instanceof Promise&&(n??=[]).push(c)}r+=e.length}if(n)return this.stats.waits++,Promise.all(n).then(k)}write(e,t){this.#c();try{this.#u()}catch(e){throw this.#l(e),e}this.stats.writes++;let n=null,r=e;for(let e of t){for(let[t,i,a,o]of this.#g(r,e.length)){let r=this.#f(t,!0)?e.subarray(a,o):e.slice(a,o),s=e=>this.#_(e,t,r,i),c;try{c=this.#d(t,()=>{let e=this.#p(t,!0);return e instanceof Promise?e.then(s):s(e)})}catch(e){throw this.#l(e),e}c instanceof Promise&&(n??=[]).push(c.catch(e=>{throw this.#l(e),e}))}r+=e.length}if(n)return this.stats.waits++,Promise.all(n)}discard(e,t){return this.writeZeroes(e,t)}writeZeroes(e,t){this.#c();try{this.#u()}catch(e){throw this.#l(e),e}let n=null;for(let[r,i,a,o]of this.#g(e,t)){let e=Math.min(this.extent,this.size-r*this.extent),t=i===0&&o-a>=e,s;try{s=this.#d(r,()=>{if(!this.#t.has(r))return;if(t)return this.#y(r);let e=this.#p(r,!1),n=e=>{e&&this.#v(e,r,i,o-a)};return e instanceof Promise?e.then(n):n(e)})}catch(e){throw this.#l(e),e}s instanceof Promise&&(n??=[]).push(s.catch(e=>{throw this.#l(e),e}))}if(n)return this.stats.waits++,Promise.all(n)}flush(){this.#c();let e=this.flushes.begin();this.stats.flushes++;let t=()=>{try{this.#x()}catch(e){throw this.#l(e),e}this.flushes.done(e)};return this.#a.size?(this.stats.waits++,Promise.all(this.#a.values()).then(t)):t()}snapshotState(){if(!this.persistent)throw Error(`${this.name}: detached, so a snapshot could not be checked against it`);return{name:this.name,identity:`store ${this.name} ${this.identity} uid=${this.uid}`,gen:this.gen}}snapshotSeal(){let e=this.snapshotState();if(this.#a.size)throw Error(`${this.name}: a request is in flight`);try{this.#x()}catch(e){throw this.#l(e),e}return this.#o=!0,{state:e,done:Promise.resolve()}}async beginFormat({identity:e,size:t,uid:n=A(),gen:r=0,origin:i,from:a}){if(!this.#e)throw Error(`${this.name}: closed`);if(!(t>0)||t%512)throw Error(`${this.name}: bad size ${t}`);await this.#b(),this.#S(),this.#i.clear(),this.complete=!1,this.extent=8388608,this.#s({identity:e,size:t,extent:this.extent,uid:n,gen:r,complete:!1,origin:i,from:a,created:Date.now()});for(let e of await this.dir.list())e!==D&&await this.dir.remove(e);this.#t.clear(),this.#r.clear(),this.size=t}async putBlocks(e){if(this.complete||!this.header)throw Error(`${this.name}: putBlocks() outside a format`);let t=[];for(let[n,r]of e){if(r.length!==T)throw Error(`${this.name}: block ${n} is ${r.length} bytes`);if((n+1)*T>this.size)throw Error(`${this.name}: block ${n} is past the end`);if(a(r))continue;let e=Math.floor(n*T/this.extent),i=n*T-e*this.extent,o=this.#f(e,!0)?r:r.slice(),s=t=>this.#_(t,e,o,i),c=this.#d(e,()=>{let t=this.#p(e,!0);return t instanceof Promise?t.then(s):s(t)});c instanceof Promise&&t.push(c)}await Promise.all(t)}async completeFormat(){if(this.complete||!this.header)throw Error(`${this.name}: completeFormat() outside a format`);await this.#b(),this.#x(),this.#s({...this.header,complete:!0}),this.complete=!0,this.#o=!0}async format(e){await this.beginFormat(e);let t=e.image;if(t){if(t.blockSize!==T)throw Error(`${this.name}: image block size ${t.blockSize}, need ${T}`);let e=t.indices.length;for(let n=0;n<e;n+=256){let r=[];for(let i=n;i<Math.min(e,n+256);i++)r.push([t.indices[i],t.block(i)]);await this.putBlocks(r)}}await this.completeFormat()}grow(e,t){if(this.#c(),e<this.size)throw Error(`${this.name}: a disk never shrinks (${this.size} to ${e} bytes)`);if(e%512)throw Error(`${this.name}: bad size ${e}`);this.#s({...this.header,size:e,identity:t}),this.size=e}async exportParts(){this.#c(),await this.#b();let e=[],t=[];for(let n of[...this.#t].sort((e,t)=>e-t)){let r=Math.min(this.extent,this.size-n*this.extent);r<=0||await this.#d(n,()=>{let i=i=>{if(!i)return;let o=Math.min(r,i.getSize()),s=new Uint8Array(Math.ceil(o/T)*T);I(i,s.subarray(0,o),0);let c=[];for(let t=0;t<s.length;t+=T){let r=s.subarray(t,t+T);a(r)||(e.push((n*this.extent+t)/T),c.push(r))}c.length&&t.push(new Blob(c))},o=this.#p(n,!1);return o instanceof Promise?o.then(i):i(o)})}let n=o(this.size,T,e);return{size:this.size,blocks:e.length,parts:[n,...t]}}async detach(){(!this.detached||this.#e)&&(this.detached=!0,await this.#b(),this.close())}close(){this.detached=!0;try{this.#x()}catch(e){this.#l(e)}this.#S();let e=this.#e;this.#e=null;try{e?.close()}catch{}}};function ae(e){let t=()=>{let t=e.uleb(),n=new Int32Array(t),r=-1;for(let i=0;i<t;i++)n[i]=r=r+1+e.zig();return n},n=t(),r=t(),i=t(),a=e.uleb(),o=new Float64Array(a*3),s=0;for(let t=0;t<a;t++)o[t*3]=s+=e.uleb(),o[t*3+1]=s+=e.uleb(),o[t*3+2]=e.zig();return{funcs:n,globals:r,types:i,data:o}}var oe=class{buf;n=0;constructor(e){this.buf=new Uint8Array(e)}grow(e){if(this.n+e<=this.buf.length)return;let t=new Uint8Array(Math.max(this.buf.length*2,this.n+e));t.set(this.buf.subarray(0,this.n)),this.buf=t}bytes(e,t,n){let r=n-t;if(this.grow(r),r<32)for(let n=0;n<r;n++)this.buf[this.n+n]=e[t+n];else this.buf.set(e.subarray(t,n),this.n);this.n+=r}uleb(e){this.grow(10),this.n=this.#e(this.n,e)}#e(e,t){do{let n=t%128;t=Math.floor(t/128),t&&(n|=128),this.buf[e++]=n}while(t);return e}reserveSize(e){this.grow(e);let t=this.n;return this.n+=e,t}finishSize(e,t){let n=e+t,r=this.n-n,i=1;for(let e=r;e>=128;e=Math.floor(e/128))i++;let a=i-t;a!==0&&(a>0&&this.grow(a),this.buf.copyWithin(n+a,n,this.n),this.n+=a),this.#e(e,r)}sleb(e){if(this.grow(11),typeof e==`number`)for(;;){let t=(e%128+128)%128;if(e=(e-t)/128,e===0&&!(t&64)||e===-1&&t&64){this.buf[this.n++]=t;return}this.buf[this.n++]=t|128}for(;;){let t=Number(e&127n);if(e>>=7n,e===0n&&!(t&64)||e===-1n&&t&64){this.buf[this.n++]=t;return}this.buf[this.n++]=t|128}}};function se(e){let t=8,n=[];for(;t<e.length;){let r=t,i=e[t++],a=0,o=1,s;do s=e[t++],a+=(s&127)*o,o*=128;while(s&128);n.push([i,r,t,t+a]),t+=a}return n}function ce(e,t,n,r,i){let a=()=>{let n=0,r=1,i;do i=e[t++],n+=(i&127)*r,r*=128;while(i&128);return n},o=()=>{let n=t,r=0,i=1,a;do{if(a=e[t++],t-n>7){t=n;let r=0n,i=0n;do a=e[t++],r|=BigInt(a&127)<<i,i+=7n;while(a&128);return a&64&&(r-=1n<<i),r}r+=(a&127)*i,i*=128}while(a&128);return a&64&&(r-=i),r},s=(e,n,a)=>{(!i||typeof n==`number`&&n>=i[0]&&n<i[1])&&r(e,n,a,t)},c=()=>{a()&64&&a();let e=t,n=a();s(`offset`,n,e)},l=()=>{let n=e[t];if(n===64||n>=111&&n<=127){t++;return}let i=t;r(`blocktype`,Number(o()),i,t)},u=a();for(let e=0;e<u;e++)a(),t++;for(;t<n;){let n=e[t++];if(!(n<=1||n===5||n===11||n===15||n===26||n===27||n>=69&&n<=196||n===209))switch(n){case 2:case 3:case 4:l();break;case 12:case 13:case 32:case 33:case 34:case 37:case 38:a();break;case 14:{let e=a();for(let t=0;t<=e;t++)a();break}case 16:case 18:case 210:{let e=t;r(`func`,a(),e,t);break}case 17:case 19:{let e=t;r(`type`,a(),e,t),a();break}case 28:{let e=a();t+=e;break}case 35:case 36:{let e=t;r(`global`,a(),e,t);break}case 63:case 64:a();break;case 65:{let e=t;s(`const32`,o(),e);break}case 66:{let e=t;s(`const64`,o(),e);break}case 67:t+=4;break;case 68:t+=8;break;case 208:t++;break;case 252:{let e=a();if(e<=7)break;if(e===9||e===11||e===13||e===15||e===16||e===17)a();else if(e===8||e===10||e===12||e===14)a(),a();else throw Error(`kremap: unknown opcode 0xfc ${e}`);break}case 254:a()===3?t++:c();break;default:if(n>=40&&n<=62){c();break}throw Error(`kremap: unknown opcode 0x${n.toString(16)} at ${t-1}`)}}}function le(e,t){let n=0,r=e.length/3-1;for(;n<=r;){let i=n+r>>1;if(t<e[i*3])r=i-1;else if(t>=e[i*3+1])n=i+1;else return t+e[i*3+2]}return t}function ue(e,t){let n=se(e).find(e=>e[0]===10);if(!n)return e;let r=n[2],i=()=>{let t=0,n=1,i;do i=e[r++],t+=(i&127)*n,n*=128;while(i&128);return t},a=i(),o=new oe(e.length+65536);o.bytes(e,0,n[1]+1);let s=n[2]-n[1]-1,c=o.reserveSize(s);o.uleb(a);let l=[t.data[0]??1/0,t.data[t.data.length-2]??-1/0],u=(e,t)=>t<e.length?e[t]:t;for(let n=0;n<a;n++){let n=r,a=i(),s=r,c=r+a,d=s-n,f=o.reserveSize(d),p=s;ce(e,s,c,(n,r,i,a)=>{let s;switch(n){case`func`:s=u(t.funcs,r);break;case`global`:s=u(t.globals,r);break;case`type`:case`blocktype`:s=u(t.types,r);break;case`offset`:s=le(t.data,r);break;default:if(typeof r!=`number`||r<=0||r>4294967295)return;s=le(t.data,r)}s!==r&&(o.bytes(e,p,i),n===`const32`||n===`const64`||n===`blocktype`?o.sleb(s):o.uleb(s),p=a)},l),o.bytes(e,p,c),o.finishSize(f,d),r=c}return o.finishSize(c,s),o.bytes(e,n[3],e.length),o.buf.subarray(0,o.n)}var de=class{p=0;u8;constructor(e){this.u8=e}uleb(){let e=0,t=1,n;do{if(this.p>=this.u8.length)throw Error(`kernel patch: truncated`);n=this.u8[this.p++],e+=(n&127)*t,t*=128}while(n&128);return e}zig(){let e=this.uleb();return e%2?-(e+1)/2:e/2}take(e){if(this.p+e>this.u8.length)throw Error(`kernel patch: truncated`);let t=this.u8.subarray(this.p,this.p+e);return this.p+=e,t}};function fe(e){let t=e.take(4);if(t[0]!==75||t[1]!==87||t[2]!==80||t[3]!==49)throw Error(`kernel patch: not a KWP1 patch`);return{remap:!!(e.uleb()&1),baseLength:e.uleb(),targetLength:e.uleb(),baseSha256:e.take(32),targetSha256:e.take(32)}}async function pe(e,t,{verify:n=!0}={}){let r=new de(t),i=fe(r);if(e.length!==i.baseLength)throw Error(`kernel patch: the base is ${e.length} bytes, the patch wants ${i.baseLength}`);let a=n?globalThis.crypto?.subtle:void 0;if(a&&!me(new Uint8Array(await a.digest(`SHA-256`,e)),i.baseSha256))throw Error(`kernel patch: the base module is not the one the patch was made for`);let o=e;i.remap&&(o=ue(e,ae(r)));let s=r.uleb(),c=new Float64Array(s*3);for(let e=0;e<s;e++)c[e*3]=r.uleb(),c[e*3+1]=r.uleb(),c[e*3+2]=r.zig();let l=0,u=0;for(let e=0;e<s;e++)l+=c[e*3],u+=c[e*3+1];let d=t.length-u;if(d<r.p)throw Error(`kernel patch: corrupt extra bytes`);let f=new Uint8Array(i.targetLength),p=0,m=0,h=0,g=d,_=0,v=r.p;for(let e=0;e<s;e++){let n=c[e*3],i=c[e*3+1],a=c[e*3+2];if(p+n+i>f.length||m<0||m+n>o.length)throw Error(`kernel patch: corrupt control`);f.set(o.subarray(m,m+n),p);let s=h+n;for(;_<s;){if(r.p===v){_+=r.uleb();let e=r.uleb();if(v=r.p+e,_+e>l)throw Error(`kernel patch: corrupt difference bytes`);if(v>d)throw Error(`kernel patch: truncated (its difference runs reach into the extra bytes at its end)`)}let e=Math.min(s-_,v-r.p);if(e<=0)continue;let n=p+(_-h);for(let i=0;i<e;i++)f[n+i]=f[n+i]+t[r.p+i];_+=e,r.p+=e}p+=n,m+=n,h=s,f.set(t.subarray(g,g+i),p),p+=i,g+=i,m+=a}if(r.p!==d)throw Error(`kernel patch: bytes left between its difference runs and its extra bytes (padded?)`);if(p!==f.length)throw Error(`kernel patch: short output`);if(a&&!me(new Uint8Array(await a.digest(`SHA-256`,f)),i.targetSha256))throw Error(`kernel patch: the result does not match the patch's hash`);return f}function me(e,t){if(e.length!==t.length)return!1;for(let n=0;n<e.length;n++)if(e[n]!==t[n])return!1;return!0}function he(e,t,n){let r=t,i=0,a=1,o;do o=e[r++],i+=(o&127)*a,a*=128;while(o&128);if(r+i>n)throw Error(`kernel bundle: bad custom section`);let s=``;for(let t=0;t<i;t++)s+=String.fromCharCode(e[r+t]);return[s,r+i]}async function ge(e,t){let n=se(e),r,i=[e.subarray(0,8)],a=[];for(let[t,o,s,c]of n){if(t===0){let[t,n]=he(e,s,c);if(t===`unkernel.kernel.smp.kwpatch`){r=e.subarray(n,c);continue}if(t.startsWith(`unkernel.`)){a.push(e.subarray(o,c));continue}}i.push(e.subarray(o,c))}if(r)return _e([await pe(_e(i),r,t),...a])}function _e(e){let t=0;for(let n of e)t+=n.length;let n=new Uint8Array(t);t=0;for(let r of e)n.set(r,t),t+=r.length;return n}function ve(e){return{cache:e.kernelFetch?.cache??(e.kernel==null?`default`:`no-cache`)}}var L=class extends Error{stage;constructor(e,t,n){super(t,n),this.name=`BootError`,this.stage=e}};const ye={\"content-type\":`application/wasm`};function be(e){return e instanceof ArrayBuffer||ArrayBuffer.isView(e)}function xe(e){return typeof e==`string`||e instanceof URL}function Se(e){return e instanceof Uint8Array?e:e instanceof ArrayBuffer?new Uint8Array(e):new Uint8Array(e.buffer,e.byteOffset,e.byteLength)}const Ce=e=>e.length>=2&&e[0]===31&&e[1]===139;function we(e,t){let n=e[0]===239&&e[1]===187&&e[2]===191?3:0;for(;n<e.length&&(e[n]===32||e[n]===9||e[n]===10||e[n]===13);)n++;if(e[n]!==60)return;let r=/\\/\\.vite\\/deps\\//.test(t)?`Vite's dependency optimizer moved unkernel away from unkernel.wasm: add \"unkernel\" to optimizeDeps.exclude in the Vite config, or use Vite 8 or later`:`a server's answer for a file it does not have?`;return new L(`download`,`${t?`${t} is`:`The kernel's bytes are`} an HTML page, not the kernel: ${r}`)}async function Te(e){if(!Ce(e))return e;let t=new Blob([e]).stream().pipeThrough(new DecompressionStream(`gzip`));return new Uint8Array(await new Response(t).arrayBuffer())}async function Ee(e,t,n){if(!e.body)return new Response(e.body,{status:e.status,headers:t});let r=e.body.getReader(),i=/* @__PURE__ */ new Uint8Array;for(;i.length<2;){let e=await r.read();if(e.done)break;let t=new Uint8Array(i.length+e.value.length);t.set(i),t.set(e.value,i.length),i=t}let a=we(i,n);if(a)throw await r.cancel(a).catch(()=>{}),a;let o=new ReadableStream({start(e){i.length&&e.enqueue(i)},async pull(e){let t=await r.read();t.done?e.close():e.enqueue(t.value)},cancel(e){return r.cancel(e)}}),s=Ce(i)?o.pipeThrough(new DecompressionStream(`gzip`)):o;return new Response(s,{status:e.status,headers:t})}function De(e){return Number(e.headers.get(`x-decoded-length`)||(e.headers.get(`content-encoding`)?0:e.headers.get(`content-length`)))||0}async function Oe(e,t,n){let r;try{r=await fetch(e,{cache:n?.cache??`no-cache`,signal:t})}catch(t){throw new L(`download`,`Network error fetching ${e}: ${t.message}`,{cause:t})}if(!r.ok)throw new L(`download`,`GET ${e} → ${r.status} ${r.statusText||``}`.trim());return r}function ke(e,t,n,r){let i=De(e),a=n.what??`kernel`,o=(e,r)=>n.onProgress?.({stage:`download`,what:a,url:t,loaded:e,total:i,done:r});if(!e.body)return[e,()=>void 0];let s=e.body.getReader(),c=0,l;o(0,!1);let u=new ReadableStream({async pull(e){let t;try{t=await s.read()}catch(t){l=t??/* @__PURE__ */ Error(`read failed`),e.error(t);return}t.done?(o(c,!0),e.close()):(c+=t.value.length,o(c,!1),e.enqueue(t.value))},cancel(e){return s.cancel(e)}}),d=n.signal?u.pipeThrough(new TransformStream,{signal:n.signal}):u;return[new Response(d,{status:e.status,headers:r??e.headers}),()=>l]}async function Ae(e,t={}){return je(await Oe(e,t.signal,t.fetch),String(e),t)}async function je(e,t,n){try{return new Uint8Array(await ke(e,t,n)[0].arrayBuffer())}catch(e){throw e instanceof L?e:n.signal?.aborted?new L(`download`,`aborted`,{cause:n.signal.reason}):new L(`download`,`Reading ${t} failed: ${e.message}`,{cause:e})}}async function Me(e,t={}){return be(e)?Se(e):xe(e)?t.readFile?.(e)||Ae(e,t):je(e,e.url,t)}async function Ne(e,t={}){if(e instanceof WebAssembly.Module)return e;let n=()=>{if(t.signal?.aborted)throw new L(`download`,`aborted`,{cause:t.signal.reason})},r=async(e,r=``)=>{n();let i=we(e.subarray(0,64),r);if(i)throw i;try{e=await Te(e)}catch(e){throw new L(`download`,`The kernel is gzip that does not decompress: ${e.message}`,{cause:e})}if(n(),t.smp){try{e=await ge(e)??e}catch(e){throw new L(`compile`,`Deriving the SMP kernel from the bundle failed: ${e.message}`,{cause:e})}n()}try{return await WebAssembly.compile(e)}catch(e){throw new L(`compile`,`Compiling the kernel failed: ${e.message}`,{cause:e})}};if(be(e))return r(Se(e));let i;if(xe(e)){let n=t.readFile?.(e);if(n)return r(await n,String(e));i=await Oe(e,t.signal,t.fetch)}else i=e;let a=i.url||(xe(e)?String(e):``);if(t.smp||typeof WebAssembly.compileStreaming!=`function`||!i.body)return r(await je(i,a,{...t,what:`kernel`}),a);let[o,s]=ke(i,a,{...t,what:`kernel`});try{return await WebAssembly.compileStreaming(await Ee(o,ye,a))}catch(e){if(e instanceof L)throw e;if(t.signal?.aborted)throw new L(`download`,`aborted`,{cause:t.signal.reason});let n=s();throw n===void 0?new L(`compile`,`Compiling the kernel failed: ${e.message}`,{cause:e}):new L(`download`,`Fetching ${a} failed: ${n?.message??e.message}`,{cause:n??e})}}function Pe(e,t,r){if(r<512||r>65535||t<0||t+r>e.length)return;let i=n();if(i)return i.scratch.set(e.subarray(t,t+r)),i.sum16(r)>>>0}function Fe(e,t,n,r=0){let i=Pe(e,t,n);if(i!==void 0)return r+i;let a=t+n,o=t;for(;o+1<a;o+=2)r+=e[o]<<8|e[o+1];return o<a&&(r+=e[o]<<8),r}function Ie(e){for(;e>65535;)e=(e&65535)+Math.floor(e/65536);return~e&65535}const Le=16384,Re=8192;function ze(e,t,n,r){let i=r.toLowerCase().replace(/\\.$/,``);if(!i)return;let a=n?e.get(i):void 0;if(a)return a;if(!i.includes(`.`)||t.some(e=>i===e||i.endsWith(`.${e}`)))return n?[]:null}const Be=()=>({tx:0,txBytes:0,rx:0,rxBytes:0,noRoute:0,fragNeeded:0,segmented:0,fragmented:0,dropped:0,mode:`rewrite`,passed:0,badSource:0,dnsForwarded:0,dnsFailed:0}),R=(e,t)=>e[t]<<8|e[t+1],z=(e,t,n)=>{e[t]=n>>8,e[t+1]=n&255},Ve=(e,t)=>(e[t]<<24|e[t+1]<<16|e[t+2]<<8|e[t+3])>>>0,He=(e,t,n)=>{e[t]=n>>>24,e[t+1]=n>>>16&255,e[t+2]=n>>>8&255,e[t+3]=n&255};function Ue(e,t,n,r){let i=(~R(e,t)&65535)+(~n&65535)+r;for(;i>65535;)i=(i&65535)+(i>>>16);z(e,t,~i&65535)}function We(e,t,n,r){Ue(e,t,n>>>16,r>>>16),Ue(e,t,n&65535,r&65535)}function Ge(e){let t=(e[0]&15)*4;z(e,10,0),z(e,10,Ie(Fe(e,0,t)))}function Ke(e){let t=(e[0]&15)*4,n=e[9],r=e.length-t,i=t+(n===6?16:6);if(r<(n===6?20:8))return;z(e,i,0);let a=Ie(Fe(e,t,r,R(e,12)+R(e,14)+R(e,16)+R(e,18)+n+r));z(e,i,n===17&&a===0?65535:a)}function qe(e,t,n){let r=(e[0]&15)*4;if(e.length<r+20||!(e[r+13]&2))return;let i=Math.min(e.length,r+(e[r+12]>>4)*4);for(let a=r+20;a<i;){let o=e[a];if(o===0)break;if(o===1){a++;continue}let s=e[a+1];if(s<2||a+s>i)break;if(o===2&&s===4){let i=R(e,a+2);i>t&&(n&&Ue(e,r+16,i,t),z(e,a+2,t));return}a+=s}}function Je(e,t,n,r){let i=(e[0]&15)*4,a=e[i];if(e.length<i+8+20||a!==3&&a!==4&&a!==5&&a!==11&&a!==12)return;let o=i+8;if(e[o]>>4!=4||Ve(e,o+t)!==n)return;let s=(e[o]&15)*4;He(e,o+t,r),e.length>=o+12&&We(e,o+10,n,r);let c=e[o+9],l=!(R(e,o+6)&8191),u=o+s+(c===6?16:6);l&&(c===6||c===17)&&e.length>=u+2&&(c!==17||R(e,u)!==0)&&We(e,u,n,r),z(e,i+2,0),z(e,i+2,Ie(Fe(e,i,e.length-i)))}function Ye(e,t,n,r){if(e.length<20)return null;let i=(e[0]&15)*4;if(i<20||e.length<i)return null;let a=Ve(e,12),o=R(e,6),s=e[9],c=!!(o&8191)||!!(o&Re);if(He(e,12,t),c){if(!(o&8191)){let n=i+(s===6?16:s===17?6:-1);n>i&&e.length>=n+2&&(s!==17||R(e,n)!==0)&&We(e,n,a,t)}}else if(s===6){if(qe(e,n-40,!1),e.length>n)return Xe(e,n,r);Ke(e)}else s===17?Ke(e):s===1&&Je(e,16,a,t);return e.length<=n?(Ge(e),[e]):o&Le?`frag-needed`:Ze(e,n,r)}function Xe(e,t,n){let r=(e[0]&15)*4;if(e.length<r+20)return null;let i=r+(e[r+12]>>4)*4,a=t-i;if(a<=0||e.length<i)return null;let o=e.subarray(i),s=Ve(e,r+4),c=R(e,4),l=e[r+13],u=[];for(let t=0,n=0;t<o.length;t+=a,n++){let d=Math.min(a,o.length-t),f=new Uint8Array(i+d);f.set(e.subarray(0,i)),f.set(o.subarray(t,t+d),i),z(f,2,f.length),z(f,4,c+n&65535),He(f,r+4,s+t>>>0);let p=l;t+d<o.length&&(p&=-10),n>0&&(p&=-129),f[r+13]=p,Ke(f),Ge(f),u.push(f)}return n&&n.segmented++,u}function Ze(e,t,n){let r=(e[0]&15)*4,i=Math.floor((t-r)/8)*8;if(i<=0)return null;let a=R(e,6),o=(a&8191)*8,s=a&Re,c=e.subarray(r),l=[];for(let t=0;t<c.length;t+=i){let n=Math.min(i,c.length-t),u=new Uint8Array(r+n);u.set(e.subarray(0,r)),u.set(c.subarray(t,t+n),r),z(u,2,u.length),z(u,6,a&Le|(t+n<c.length||s?Re:0)|o+t>>3),Ge(u),l.push(u)}return n&&n.fragmented++,l}function Qe(e,t,n,r){if(e.length<20||e[0]>>4!=4)return!1;let i=(e[0]&15)*4;if(i<20||e.length<i||Ve(e,16)!==t)return!1;He(e,16,n),We(e,10,t,n);let a=e[9];return R(e,6)&8191||(a===6&&e.length>=i+20?(We(e,i+16,t,n),qe(e,r-40,!0)):a===17&&e.length>=i+8?R(e,i+6)!==0&&We(e,i+6,t,n):a===1&&Je(e,12,t,n)),!0}function $e(e,t,n){if(e.length<20||e[0]>>4!=4)return!1;let r=(e[0]&15)*4;return r<20||e.length<r||Ve(e,16)!==t?!1:(e[9]===6&&!(R(e,6)&8191)&&e.length>=r+20&&qe(e,n-40,!0),!0)}var et=class{#e=/* @__PURE__ */ new Map;note(e){let t=tt(e,!1);t&&(this.#e.delete(t),this.#e.set(t,performance.now()),this.#e.size>4096&&this.#e.delete(this.#e.keys().next().value))}has(e){if(!this.#e.size)return!1;let t=tt(e,!0);if(!t)return!1;let n=this.#e.get(t);return n===void 0?!1:performance.now()-n>6e5?(this.#e.delete(t),!1):!0}clear(){this.#e.clear()}};function tt(e,t){if(e.length<20||R(e,6)&8191)return null;let n=(e[0]&15)*4,r=e[9];if(e.length<n+8)return null;if(r===6||r===17){let i=R(e,n),a=R(e,n+2);return t?`${r}/${Ve(e,12)}/${i}/${a}`:`${r}/${Ve(e,16)}/${a}/${i}`}if(r!==1)return null;let i=e[n];return i===0||i===8?`1/${Ve(e,t?12:16)}/0/${R(e,n+4)}`:t&&(i===3||i===11||i===12)&&e.length>=n+8+28?tt(e.subarray(n+8),!1):null}function nt(e){let[t,n]=e.split(`/`),r=t.split(`.`).map(Number);if(r.length!==4||r.some(e=>!(e>=0&&e<=255)))return null;let i=n===void 0?32:Number(n),a=(r[0]<<24|r[1]<<16|r[2]<<8|r[3])>>>0,o=i===0?0:4294967295<<32-i>>>0;return{lo:(a&o)>>>0,hi:(a|~o)>>>0}}const rt=(e,t)=>e.some(e=>t>=e.lo&&t<=e.hi);var it=class{ipv4=0;guestAddress=0;mtu=1280;onPacket=null;#e;#t;#n=[];#r=0;#i=[];#a=[];#o=/* @__PURE__ */ new Map;#s=[];#c=!1;exitDNS=null;constructor(e,t,n){this.#e=e,this.#t=n,t&&this.configure(t)}guestReset(){this.guestAddress=0,this.#t?.()}configure(e){this.guestAddress=e.guest?nt(e.guest).lo:0,this.#s=e.suffixes??[],this.#c=!!e.known,this.ipv4=e.ipv4?nt(e.ipv4).lo:0,this.mtu=e.mtu||1280,this.#i=e.claims.map(nt).filter(e=>!!e),this.#a=e.routes.map(nt).filter(e=>!!e),this.#o=new Map(Object.entries(e.names)),this.exitDNS=e.exitDNS?e.exitDNS.map(e=>({ip:e.ip>>>0,port:e.port})):null}routesIPv4(e){return rt(this.#i,e)||rt(this.#a,e)}sendPacket(e){if(!this.ipv4||e.length<20||!rt(this.#a,Ve(e,16)))return!1;let t=e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e:e.slice();return this.#r+=t.length,this.#n.push(t)===1&&queueMicrotask(()=>this.flush()),(this.#r>=65536||this.#n.length>=64)&&this.flush(),!0}flush(){let e=this.#n;this.#n=[],this.#r=0,e.length&&this.#e(e)}deliver(e){let t=this.onPacket;if(t)for(let n of e)t(n)}resolve(e){return ze(this.#o,this.#s,this.#c,e)}};const at=4096;var ot=class{#e=/* @__PURE__ */ new Set;#t=[];#n=0;#r=0;#i;#a=0;#o;#s;#c=!1;#l;constructor(e=()=>!1){this.#l=e}emit(e){for(let t of this.#e)t(e);if(this.#s)this.#s.enqueue(e);else if(this.#t){let t=this.#t;if(e.length<at/4){let n=this.#i;(!n||this.#a+e.length>at)&&(this.#u(),t.push(n=this.#i=new Uint8Array(at)));let r=this.#a;for(let t=0;t<e.length;t++)n[r+t]=e[t];this.#a+=e.length}else this.#u(),t.push(e);for(this.#r+=e.length;this.#r>1048576&&t.length-this.#n>1;)this.#r-=t[this.#n].length,t[this.#n++]=void 0;this.#n>1024&&this.#n*2>t.length&&(t.splice(0,this.#n),this.#n=0)}}close(){this.#c=!0;try{this.#s?.close()}catch{}this.#t=null,this.#i=void 0}#u(){this.#i&&(this.#t[this.#t.length-1]=this.#i.subarray(0,this.#a),this.#i=void 0,this.#a=0)}get stream(){if(!this.#o){this.#u();let e=this.#t?.slice(this.#n)??[];this.#t=null,this.#o=new ReadableStream({start:t=>{for(let n of e)t.enqueue(n);this.#c||this.#l()?t.close():this.#s=t}})}return this.#o}listen(e){return this.#e.add(e),()=>this.#e.delete(e)}};function st(e){let t=e;if(typeof t!=`object`||!t)return String(e);let n=`${typeof t.name==`string`&&t.name?t.name:`Error`}: ${typeof t.message==`string`?t.message:``}`,r=typeof t.stack==`string`?t.stack:``;return r?typeof t.message==`string`&&t.message&&r.includes(t.message)?r:`${n}\\n${r}`:n}const ct=2054,lt=2048,ut=e=>e.split(`.`).reduce((e,t)=>(e<<8|Number(t))>>>0,0),dt=e=>`${e>>>24}.${e>>>16&255}.${e>>>8&255}.${e&255}`;function ft(e){return Uint8Array.from(e.split(`:`).map(e=>parseInt(e,16)))}const pt=(e,t)=>(e-t|0)<0,mt=(e,t)=>(e-t|0)<=0,ht=(e,t)=>e+t>>>0,gt=(e,t)=>e-t|0;var _t=class{chunks=[];head=0;length=0;push(e){e.length&&(this.chunks.push(e),this.length+=e.length)}drop(e){for(this.length-=e;e>0;){let t=this.chunks[0].length-this.head;if(e<t){this.head+=e;return}e-=t,this.chunks.shift(),this.head=0}}copyTo(e,t,n,r){let i=0,a=this.head+n;for(;a>=this.chunks[i].length;)a-=this.chunks[i++].length;for(;r>0;){let n=this.chunks[i++],o=Math.min(r,n.length-a);e.set(n.subarray(a,a+o),t),t+=o,r-=o,a=0}}};const vt=262144,yt=524288,bt=1e3,xt=6e4,St=1684300900;var Ct=class{stack;key;gport;ip;port;irs;rcvNxt;iss;sndUna;sndNxt;mss;sndWscale;rcvWscale;sndWl;sendq;state;remoteEof;finSent;guestFin;paused;rto;retries;timer;lastWnd;handle;constructor(e,t,n,r,i,a){this.stack=e,this.key=t,this.gport=n,this.ip=r,this.port=i,this.irs=a.seq,this.rcvNxt=ht(a.seq,1),this.iss=Math.random()*4294967296>>>0,this.sndUna=this.iss,this.sndNxt=this.iss,this.mss=a.mss??536,this.sndWscale=a.wscale??0,this.rcvWscale=a.wscale===void 0?0:4,this.sndWl=ht(this.iss+1,a.win),this.sendq=new _t,this.state=`connecting`,this.remoteEof=!1,this.finSent=!1,this.guestFin=!1,this.paused=!1,this.rto=bt,this.retries=0,this.timer=null,this.lastWnd=0,this.handle=void 0}inFlight(){return gt(this.sndNxt,this.sndUna)-+!!this.finSent}rcvWnd(){let e=Math.max(0,vt-(this.handle?.buffered??0));return Math.min(e>>this.rcvWscale,65535)}send(e,t,n=0,r=null){let i=this.rcvWnd();this.lastWnd=i<<this.rcvWscale,this.stack.sendTcp(this,e,t,n,r,i)}ack(){this.send(16,this.sndNxt)}synAck(){let e=[2,4,5,180];(this.sndWscale||this.rcvWscale)&&e.push(1,3,3,this.rcvWscale),this.send(18,this.iss,0,Uint8Array.from(e)),this.sndNxt=ht(this.iss,1),this.armTimer()}flush(){if(this.state!==`established`)return;let e=!1;for(;;){let t=gt(this.sndNxt,this.sndUna),n=this.sendq.length-t,r=gt(this.sndWl,this.sndNxt);if(n<=0||r<=0)break;let i=Math.min(n,r,this.mss);this.send(24,this.sndNxt,i),this.sndNxt=ht(this.sndNxt,i),e=!0}this.remoteEof&&!this.finSent&&gt(this.sndNxt,this.sndUna)===this.sendq.length&&(this.send(17,this.sndNxt),this.sndNxt=ht(this.sndNxt,1),this.finSent=!0,e=!0),(e||this.sendq.length&&gt(this.sndWl,this.sndNxt)<=0)&&this.armTimer(),this.paused&&this.sendq.length<yt/2&&(this.paused=!1,this.handle?.resume())}armTimer(){this.timer||=setTimeout(()=>this.onTimer(),this.rto)}clearTimer(){this.timer&&clearTimeout(this.timer),this.timer=null}onTimer(){this.timer=null,this.state!==`closed`&&(++this.retries>8?(this.stack.log?.(`[net] tcp ${dt(this.ip)}:${this.port}: guest unresponsive, resetting`),this.send(20,this.sndNxt),this.close()):(this.rto=Math.min(this.rto*2,8e3),this.state===`synrcvd`?(this.sndNxt=this.iss,this.synAck()):gt(this.sndNxt,this.sndUna)>0?(this.sndNxt=this.sndUna,this.finSent=!1,this.flush()):this.sendq.length&&(this.send(16,ht(this.sndUna,-1)),this.armTimer())))}connect(){let e=this.stack.backendHost(this.ip);if(e===null)return this.refuse();this.handle=this.stack.backend.connect({host:e,port:this.port},{onConnect:()=>{this.state===`connecting`&&(this.state=`synrcvd`,this.synAck())},onData:e=>{this.state!==`closed`&&(this.sendq.push(e),!this.paused&&this.sendq.length>=yt&&(this.paused=!0,this.handle.pause()),this.flush())},onEnd:()=>{this.state!==`closed`&&(this.remoteEof=!0,this.flush())},onDrain:()=>{this.state===`established`&&this.lastWnd<vt/2&&this.ack()},onClose:e=>{if(this.state!==`closed`){if(this.state===`connecting`)return this.refuse(e);e?(this.stack.log?.(`[net] tcp ${dt(this.ip)}:${this.port}: ${e.message??e}`),this.send(20,this.sndNxt),this.close()):(this.remoteEof=!0,this.flush())}}})}refuse(e){e&&this.stack.log?.(`[net] tcp connect ${dt(this.ip)}:${this.port}: ${e.message??e}`),this.stack.sendTcp(this,20,0,0,null,0),this.close()}close(){this.state!==`closed`&&(this.state=`closed`,this.clearTimer(),this.stack.tcp.delete(this.key),this.handle?.destroy())}maybeDone(){this.guestFin&&this.finSent&&this.sndUna===this.sndNxt&&this.close()}input(e,t){if(e.flags&4)return this.close();if(e.flags&2){this.state===`synrcvd`&&(this.sndNxt=this.iss,this.clearTimer(),this.synAck());return}if(!(e.flags&16)||this.state===`connecting`)return;let n=e.ack;if(pt(this.sndUna,n)&&mt(n,this.sndNxt)){let e=gt(n,this.sndUna);this.state===`synrcvd`&&(this.state=`established`,e--),this.finSent&&n===this.sndNxt&&e--,e>0&&this.sendq.drop(e),this.sndUna=n,this.retries=0,this.rto=bt,this.clearTimer(),this.sndUna!==this.sndNxt&&this.armTimer()}if(this.state===`synrcvd`)return;mt(this.sndUna,n)&&(this.sndWl=ht(n,e.win<<this.sndWscale)),this.sndUna===this.sndNxt&&(this.retries=0);let r=t.length,i=e.seq,a=t,o=!1;if(r||e.flags&1){let t=gt(this.rcvNxt,i);if(t>0){if(t>=r+(e.flags&1?1:0)){this.ack();return}a=a.subarray(Math.min(t,r)),i=this.rcvNxt}else if(t<0){this.ack();return}a.length&&!this.guestFin&&(this.handle.write(a),this.rcvNxt=ht(this.rcvNxt,a.length)),e.flags&1&&!this.guestFin&&(this.guestFin=!0,this.rcvNxt=ht(this.rcvNxt,1),this.handle.end()),o=!0}let s=this.sndNxt;this.flush(),o&&this.sndNxt===s&&this.ack(),this.maybeDone()}},wt=class{backend;tunnel;rewritten=new et;log;hostLoopback;mtu;mac;gwMac;guestMac;net;mask;gw;dns;guest;tcp;udp;udpSweep;udpError;pings;dnsForwards=/* @__PURE__ */ new Map;ipId;output;stats;constructor(e){this.backend=e.backend,this.tunnel=e.tunnel,this.log=e.log,this.hostLoopback=e.hostLoopback??!1,this.mtu=e.mtu,this.mac=ft(e.mac??`52:54:00:12:34:56`),this.gwMac=ft(`52:55:0a:00:02:02`),this.guestMac=this.mac,this.net=ut(`10.0.2.0`),this.mask=ut(`255.255.255.0`),this.gw=ut(`10.0.2.2`),this.dns=ut(`10.0.2.3`),this.guest=ut(`10.0.2.15`),this.tcp=/* @__PURE__ */ new Map,this.udp=/* @__PURE__ */ new Map,this.udpSweep=null,this.udpError=null,this.pings=0,this.ipId=1,this.output=()=>{},this.stats={rx:0,tx:0,tcpOpened:0,udpOpened:0,dns:0},this.tunnel&&(this.stats.tunnel=Be(),this.tunnel.onPacket=e=>this.tunnelInput(e))}attach(e){this.output=t=>e.receiveFrame(t)}send(e){this.stats.rx++;try{this.input(e)}catch(e){this.log?.(`[net] dropped malformed frame: ${st(e)}`)}}close(){this.tunnel?.onPacket&&(this.tunnel.onPacket=null);for(let e of this.dnsForwards.values())clearTimeout(e.timer);this.dnsForwards.clear();for(let e of[...this.tcp.values()])e.close();for(let e of[...this.udp.values()])this.udpClose(e)}emit(e){this.stats.tx++,this.output(e)}ownRange(e){return(e&this.mask)>>>0===this.net||!(e>>>24)||e>>>24==127||e>>>28>=14||e===St||e>>>17==25353||e>>>8==12989284}backendHost(e){return e===this.gw?this.hostLoopback?`127.0.0.1`:null:e===St&&this.tunnel||(e&this.mask)>>>0===this.net||e===4294967295||e>>>28==14||!(e>>>24)||e>>>24==127?null:dt(e)}input(e){if(e.length<14)return;let t=e[12]<<8|e[13];t===ct?this.arp(e):t===lt&&this.ipv4(e)}arp(e){let t=new DataView(e.buffer,e.byteOffset,e.byteLength);if(e.length<42||t.getUint16(20)!==1)return;let n=t.getUint32(38),r=t.getUint32(28);if(n===r||n===this.guest||(n&this.mask)>>>0!==this.net)return;this.guestMac=e.slice(22,28);let i=/* @__PURE__ */ new Uint8Array(42);i.set(this.guestMac,0),i.set(this.gwMac,6);let a=new DataView(i.buffer);a.setUint16(12,ct),a.setUint16(14,1),a.setUint16(16,lt),i[18]=6,i[19]=4,a.setUint16(20,2),i.set(this.gwMac,22),a.setUint32(28,n),i.set(e.subarray(22,28),32),a.setUint32(38,r),this.emit(i)}ipv4(e){let t=new DataView(e.buffer,e.byteOffset,e.byteLength);if(e.length<34||e[14]>>4!=4)return;let n=(e[14]&15)*4,r=t.getUint16(16),i=e[23],a=t.getUint32(26),o=t.getUint32(30),s=14+n,c=Math.min(e.length,r?14+r:e.length);if(c<s)return;let l=this.tunnel;if(l&&!this.ownRange(o)&&l.routesIPv4(o)){if(this.guestMac=e.slice(6,12),a===this.guest||l.ipv4&&a===l.ipv4)return this.tunnelOutput(l,e,s,c,a);this.stats.tunnel.badSource++}else{if((o>>>17==25353||o>>>8==12989284)&&l?.exitDNS)return this.stats.tunnel.noRoute++,i===6&&c-s>=20&&(e[s+13]&18)!=2?(this.tcp.get(`${t.getUint16(s)}/${o}/${t.getUint16(s+2)}`)?.close(),this.tcpInput(e,t,a,o,s,c)):this.icmpUnreachable(e.subarray(14,Math.min(c,s+8)),a,this.gw,1);t.getUint16(20)&16383||(this.guestMac=e.slice(6,12),i===6?this.tcpInput(e,t,a,o,s,c):i===17?this.udpInput(e,t,a,o,s,c):i===1&&this.icmpInput(e,t,a,o,s,c))}}tunnelOutput(e,t,n,r,i){let a=this.stats.tunnel,o=e.mtu??1280,s=t.subarray(14,Math.min(r,n+8));if(!e.ipv4)return a.noRoute++,this.icmpUnreachable(s,i,this.gw,1);let c=i===this.guest,l=Ye(t.slice(14,r),e.ipv4,o,a);if(l===null)return;if(l===`frag-needed`)return a.fragNeeded++,this.icmpUnreachable(s,i,this.gw,4,o);let u=c&&(t[30]<<24|t[31]<<16|t[32]<<8|t[33])>>>0===e.ipv4;c&&!u?this.rewritten.note(l[0]):c||(a.passed+=l.length);for(let t of l)if(u)this.tunnelInput(t,!0);else{if(!e.sendPacket(t))return a.noRoute++,this.icmpUnreachable(s,i,this.gw,1);a.tx++,a.txBytes+=t.length}}tunnelInput(e,t=!1){let n=this.tunnel,r=this.stats.tunnel,i=e.length>=4?Math.min(e.length,e[2]<<8|e[3]):0,a=i>=20?(e[12]<<24|e[13]<<16|e[14]<<8|e[15])>>>0:0;if(i<20||this.ownRange(a)||a===n.ipv4&&!t){r.dropped++;return}if(this.dnsForwards.size&&e[9]===17&&this.dnsReply(e.subarray(0,i),a))return;let o=new Uint8Array(14+i);o.set(this.guestMac,0),o.set(this.gwMac,6),o[12]=8,o[13]=0,o.set(e.subarray(0,i),14);let s=!!n.ipv4&&n.guestAddress===n.ipv4;r.mode=s?`address`:`rewrite`;let c=s&&!t&&!this.rewritten.has(e),l=n.mtu??1280;!n.ipv4||!(c?$e(o.subarray(14),n.ipv4,l):Qe(o.subarray(14),n.ipv4,this.guest,l))?r.dropped++:(c&&r.passed++,r.rx++,r.rxBytes+=i,this.emit(o))}dnsForward(e,t){let n=this.tunnel,r=this.stats.tunnel;if(!t.length||!n.ipv4||this.dnsForwards.size>=256)return Promise.resolve(null);let i=0;for(let e=0;e<32&&(!i||this.dnsForwards.has(i));e++)i=61e3+Math.floor(Math.random()*4536);return this.dnsForwards.has(i)?Promise.resolve(null):new Promise(a=>{let o=-1,s={id:e[0]<<8|e[1],servers:t,timer:void 0,done:e=>{clearTimeout(s.timer),this.dnsForwards.get(i)===s&&this.dnsForwards.delete(i),a(e)}};this.dnsForwards.set(i,s);let c=()=>{for(;++o<t.length&&this.dnsForwards.get(i)===s;){let a=t[o],[l,u]=this.ipFrame(n.ipv4,a.ip,17,8+e.length);u.setUint16(34,i),u.setUint16(36,a.port),u.setUint16(38,8+e.length),l.set(e,42),u.setUint16(40,this.l4csum(l,n.ipv4,a.ip,17,34,8+e.length)||65535);let d=l.slice(14);if(n.sendPacket(d)){r.tx++,r.txBytes+=d.length,s.timer=setTimeout(c,2e3);return}}this.dnsForwards.get(i)===s&&s.done(null)};c()})}dnsReply(e,t){let n=(e[0]&15)*4;if(e.length<n+8||(e[6]<<8|e[7])&16383)return!1;let r=e[n]<<8|e[n+1],i=e[n+2]<<8|e[n+3],a=this.dnsForwards.get(i),o=(e[16]<<24|e[17]<<16|e[18]<<8|e[19])>>>0;if(!a||o!==this.tunnel.ipv4)return!1;let s=Math.min(e.length,n+(e[n+4]<<8|e[n+5])),c=e.subarray(n+8,s);return c.length>=12&&(c[0]<<8|c[1])===a.id&&c[2]&128&&a.servers.some(e=>e.ip===t&&e.port===r)&&(this.stats.tunnel.rx++,this.stats.tunnel.rxBytes+=e.length,a.done(c.slice())),!0}ipFrame(e,t,n,r,i=this.guestMac){let a=new Uint8Array(34+r);a.set(i,0),a.set(this.gwMac,6),a[12]=8,a[13]=0;let o=new DataView(a.buffer);return a[14]=69,o.setUint16(16,20+r),o.setUint16(18,this.ipId=this.ipId+1&65535),o.setUint16(20,16384),a[22]=64,a[23]=n,o.setUint32(26,e),o.setUint32(30,t),o.setUint16(24,Ie(Fe(a,14,20))),[a,o]}l4csum(e,t,n,r,i,a){return Ie(Fe(e,i,a,(t>>>16)+(t&65535)+(n>>>16)+(n&65535)+r+a))}sendUdp(e,t,n,r,i,a){let[o,s]=this.ipFrame(e,n,17,8+i.length,a);s.setUint16(34,t),s.setUint16(36,r),s.setUint16(38,8+i.length),o.set(i,42),s.setUint16(40,this.l4csum(o,e,n,17,34,8+i.length)||65535),this.emit(o)}sendTcp(e,t,n,r,i,a){let o=20+(i?i.length:0),[s,c]=this.ipFrame(e.ip,this.guest,6,o+r);c.setUint16(34,e.port),c.setUint16(36,e.gport),c.setUint32(38,n),c.setUint32(42,t&16?e.rcvNxt:0),s[46]=o/4<<4,s[47]=t,c.setUint16(48,a),i&&s.set(i,54),r&&e.sendq.copyTo(s,34+o,gt(n,e.sndUna),r),c.setUint16(50,this.l4csum(s,e.ip,this.guest,6,34,o+r)),this.emit(s)}icmpInput(e,t,n,r,i,a){if(e[i]!==8||a-i<8)return;if(r===this.gw||r===this.dns)return this.echoReply(e.subarray(i,a),r,n);let o=this.backendHost(r);if(o===null)return;let s=this.backend.ping;if(!s)return this.icmpUnreachable(e.subarray(14,i+8),n,this.gw,13);if(this.pings>=64)return;this.pings++;let c=e.slice(i,a);new Promise(e=>e(s.call(this.backend,o,3e3))).then(e=>{this.pings--,e&&this.echoReply(c,r,n)},()=>{this.pings--})}echoReply(e,t,n){let r=e.length,[i,a]=this.ipFrame(t,n,1,r);i.set(e,34),i[34]=0,a.setUint16(36,0),a.setUint16(36,Ie(Fe(i,34,r))),this.emit(i)}icmpUnreachable(e,t,n,r,i=0){let[a,o]=this.ipFrame(n,t,1,8+e.length);a[34]=3,a[35]=r,o.setUint16(40,i),a.set(e,42),o.setUint16(36,Ie(Fe(a,34,8+e.length))),this.emit(a)}udpInput(e,t,n,r,i,a){if(a-i<8)return;let o=t.getUint16(i),s=t.getUint16(i+2),c=e.subarray(i+8,Math.min(a,i+t.getUint16(i+4)));if(s===67)return this.dhcp(c);if(s===53&&(r===this.dns||r===this.gw||r===St&&this.tunnel)){this.dnsQuery(c,n,o,r);return}if(r===4294967295||r>>>28==14)return;let l=e.subarray(14,i+8),u=this.backend.udp?this.backendHost(r):null;if(u===null)return this.icmpUnreachable(l,n,r,3);this.udpForward(l,o,r,s,u,c)}udpForward(e,t,n,r,i,a){let o=this.udp.get(`${t}/${n}/${r}`)??this.udpOpen(t,n,r,i,e);o&&(o.quote=e,this.udpTouch(o),o.sock.send(a))}udpOpen(e,t,n,r,i){this.udp.size>=256&&this.udpClose(this.udp.values().next().value);let a={key:`${e}/${t}/${n}`,gport:e,ip:t,port:n,sock:void 0,quote:i,lastActive:0,closed:!1};if(this.stats.udpOpened++,a.sock=this.backend.udp({host:r,port:n},{onMessage:r=>{a.closed||(this.udpError=null,this.udpTouch(a),this.sendUdp(t,n,this.guest,e,r))},onClose:e=>{a.closed||(this.udpClose(a),e?.code===`ECONNREFUSED`?this.icmpUnreachable(a.quote,this.guest,t,3):e&&(e.message??String(e))!==this.udpError&&(this.udpError=e.message??String(e),this.log?.(`[net] udp ${dt(t)}:${n}: ${this.udpError}`)))}}),!a.closed)return this.udpSweep||(this.udpSweep=setInterval(()=>this.udpExpire(),xt/4),this.udpSweep.unref?.()),a}udpTouch(e){this.udp.delete(e.key),this.udp.set(e.key,e),e.lastActive=performance.now()}udpExpire(){let e=performance.now()-xt;for(let t of this.udp.values()){if(t.lastActive>=e)break;this.udpClose(t)}}udpClose(e){e.closed||(e.closed=!0,this.udp.get(e.key)===e&&this.udp.delete(e.key),e.sock?.close(),!this.udp.size&&this.udpSweep&&(clearInterval(this.udpSweep),this.udpSweep=null))}dhcp(e){if(e.length<240||e[0]!==1||new DataView(e.buffer,e.byteOffset,e.byteLength).getUint32(236)!==1669485411)return;let t=0;for(let n=240;n<e.length&&e[n]!==255;)e[n]===0?n++:(e[n]===53&&(t=e[n+2]),n+=2+e[n+1]);let n={1:2,3:5,8:5}[t];if(!n)return;t===1&&this.tunnel?.guestReset?.();let r=[53,1,n,54,4,...this.bytes4(this.gw)];t!==8&&r.push(51,4,...this.bytes4(86400)),r.push(1,4,...this.bytes4(this.mask),3,4,...this.bytes4(this.gw),6,4,...this.bytes4(this.dns),28,4,...this.bytes4((this.net|~this.mask)>>>0)),this.mtu&&r.push(26,2,this.mtu>>8,this.mtu&255),r.push(255);let i=new Uint8Array(240+r.length),a=new DataView(i.buffer);i[0]=2,i[1]=1,i[2]=6,i.set(e.subarray(4,8),4),i.set(e.subarray(10,12),10),i.set(e.subarray(12,16),12),t!==8&&a.setUint32(16,this.guest),a.setUint32(20,this.gw),i.set(e.subarray(28,44),28),a.setUint32(236,1669485411),i.set(r,240);let o=e.slice(28,34);this.sendUdp(this.gw,67,4294967295,68,i,Uint8Array.of(255,255,255,255,255,255)),n===5&&(this.guestMac=o)}bytes4(e){return[e>>>24,e>>>16&255,e>>>8&255,e&255]}async dnsQuery(e,t,n,r){if(e.length<12)return;let i=new DataView(e.buffer,e.byteOffset,e.byteLength);if(e[2]&128||i.getUint16(4)!==1)return;let a=[],o=12;for(;o<e.length&&e[o]!==0;){if(e[o]&192)return;a.push(new TextDecoder().decode(e.subarray(o+1,o+1+e[o]))),o+=1+e[o]}if(o+5>e.length)return;let s=i.getUint16(o+1),c=i.getUint16(o+3),l=o+5,u=a.join(`.`);this.stats.dns++;let d=0,f=[],p=c===1?this.tunnel?.resolve?.(u.toLowerCase()):void 0,m=p===void 0&&s!==28?this.tunnel?.exitDNS:void 0;if(m){let i=await this.dnsForward(e.slice(),m),a=this.stats.tunnel;if(i)return a.dnsForwarded++,this.sendUdp(r,53,t,n,i);a.dnsFailed++,d=2}else if(p===null)d=2;else if(p)p.length?s===1&&(f=p.filter(e=>/^\\d+\\.\\d+\\.\\d+\\.\\d+$/.test(e))):d=3;else if(s===1&&c===1)try{f=await this.backend.lookup(u),f=f.filter(e=>/^\\d+\\.\\d+\\.\\d+\\.\\d+$/.test(e)),f.length||(d=3)}catch(e){let t=e;d=t?.code===`ENOTFOUND`||t?.code===`ENODATA`?3:2,d===2&&this.log?.(`[net] dns ${u}: ${t?.message??e}`)}let h=new Uint8Array(l+f.length*16);h.set(e.subarray(0,l));let g=new DataView(h.buffer);g.setUint16(2,(e[2]&1)<<8|32896|d),g.setUint16(6,f.length),g.setUint16(8,0),g.setUint16(10,0);let _=l;for(let e of f)g.setUint16(_,49164),g.setUint16(_+2,1),g.setUint16(_+4,1),g.setUint32(_+6,60),g.setUint16(_+10,4),g.setUint32(_+12,ut(e)),_+=16;this.sendUdp(r,53,t,n,h)}tcpInput(e,t,n,r,i,a){if(a-i<20)return;let o=(e[i+12]>>4)*4,s={sport:t.getUint16(i),dport:t.getUint16(i+2),seq:t.getUint32(i+4),ack:t.getUint32(i+8),flags:e[i+13],win:t.getUint16(i+14)},c=e.subarray(i+o,a),l=`${s.sport}/${r}/${s.dport}`,u=this.tcp.get(l);if((s.flags&18)==2){if(u&&u.irs===s.seq)return u.input(s,c);u?.close();for(let n=i+20;n<i+o;){let r=e[n];if(r===0)break;r===1?n++:(r===2&&(s.mss=t.getUint16(n+2)),r===3&&(s.wscale=Math.min(e[n+2],14)),n+=Math.max(2,e[n+1]))}u=new Ct(this,l,s.sport,r,s.dport,s),this.tcp.set(l,u),this.stats.tcpOpened++,u.connect();return}if(u)return u.input(s,c);if(s.flags&4)return;let d={ip:r,port:s.dport,gport:s.sport,rcvNxt:0,sndUna:0,sendq:null};s.flags&16?this.sendTcp(d,4,s.ack,0,null,0):(d.rcvNxt=ht(s.seq,c.length+(s.flags&1?1:0)),this.sendTcp(d,20,0,0,null,0))}};const Tt=[`range`,`if-range`,`if-modified-since`,`if-none-match`],Et=[`Content-Range`,`ETag`,`Last-Modified`,`Accept-Ranges`,`Content-Type`],Dt=/* @__PURE__ */ new Set([`host`,`connection`,`keep-alive`,`transfer-encoding`,`content-length`,`upgrade`,`proxy-connection`,`te`]),Ot={200:`OK`,204:`No Content`,206:`Partial Content`,301:`Moved Permanently`,302:`Found`,304:`Not Modified`,400:`Bad Request`,403:`Forbidden`,404:`Not Found`,405:`Method Not Allowed`,416:`Range Not Satisfiable`,431:`Request Header Fields Too Large`,500:`Internal Server Error`,502:`Bad Gateway`,503:`Service Unavailable`},kt=new TextEncoder,At=new TextDecoder(`latin1`),jt=e=>`${e>>>24}.${e>>>16&255}.${e>>>8&255}.${e&255}`,Mt=e=>e.toLowerCase().replace(/\\.$/,``);function Nt(e,t){let n=!1;return queueMicrotask(()=>{n||e.onClose(Error(t))}),{write(){},end(){},destroy(){n=!0},pause(){},resume(){},buffered:0}}function Pt(e){let t=e.split(`\\r\n`),[n=``,r=``,i=``,...a]=t[0].split(` `),o=e=>({method:n,path:`/`,headers:[],close:!0,status:e});if(a.length||!/^HTTP\\/1\\.[01]$/.test(i))return o(400);let s=[];for(let e of t.slice(1)){let t=e.indexOf(`:`);if(t<=0)return o(400);s.push([e.slice(0,t).trim().toLowerCase(),e.slice(t+1).trim()])}let c=e=>s.find(([t])=>t===e)?.[1],l=c(`connection`)??``,u=i===`HTTP/1.0`?!/keep-alive/i.test(l):/\\bclose\\b/i.test(l);if(n!==`GET`&&n!==`HEAD`)return o(405);if(c(`transfer-encoding`)||Number(c(`content-length`)??0)>0)return o(400);let d=/^https?:\\/\\//i.test(r)?r.replace(/^https?:\\/\\/[^/]*/i,``)||`/`:r;return d.startsWith(`/`)?{method:n,path:d,headers:s,close:u}:o(400)}function Ft(e,t,n={}){let r=n.log,i=/* @__PURE__ */ new Map,a=/* @__PURE__ */ new Map;for(let[e,n]of Object.entries(t)){if(i.size>=254)throw Error(`fetchRoutes: more than 254 routes`);let t={name:Mt(e),ip:jt(3325256704+i.size+1),route:n};i.set(t.name,t),a.set(t.ip,t)}let o=/* @__PURE__ */ new Set,s=e?.ping?.bind(e);async function c(e,t,n,r){if(typeof t!=`string`){let i=new Headers;for(let[e,t]of n.headers)Dt.has(e)||i.append(e,t);return t(new Request(`http://${e}${n.path}`,{method:n.method,headers:i,signal:r}))}let i=n.headers.filter(([e])=>Tt.includes(e));return fetch(t.replace(/\\/+$/,``)+n.path,{method:n.method,headers:i,signal:r})}function l(e,t,n){let i=``,a=[],s=!1,l=!1,u=!1,d=!1,f=!1,p=!1,m=null,h=null,g=typeof t==`string`,_=e=>{u||n.onData(typeof e==`string`?kt.encode(e):e)},v=()=>{u=!0,o.delete(b),h?.abort();for(let e of a)e.ctl?.abort();m?.()},y=e=>{u||(v(),e||n.onEnd(),n.onClose(e))},b=()=>y(/* @__PURE__ */ Error(`backend closed`));o.add(b),queueMicrotask(()=>{u||n.onConnect()});function x(){for(;!l;){i=i.replace(/^(\\r\\n)+/,``);let e=i.indexOf(`\\r\n\\r\n`);if(e<0){i.length>16384&&(a.push({method:`GET`,path:`/`,headers:[],close:!0,status:431}),l=!0);break}let t=Pt(i.slice(0,e));i=i.slice(e+4),a.push(t),t.close&&(l=!0)}l&&(i=``)}function S(n){u||n.status||n.ctl||(n.ctl=new AbortController,n.pending=c(e,t,n,n.ctl.signal),n.pending.catch(()=>{}))}function C(){if(g&&!u)for(let e=0;e<Math.min(a.length,3);e++)S(a[e])}function w(){f||d||(f=!0,queueMicrotask(()=>{f=!1,T()}))}async function T(){if(!(d||u)){d=!0;try{for(;!u&&a.length;)await ee(a.shift())}finally{d=!1}!u&&!a.length&&(l||s)&&y(null)}}function E(e,t,n=`${t} ${Ot[t]??``}\\n`){let r=kt.encode(n);_(`HTTP/1.1 ${t} ${Ot[t]??``}\\r\\nContent-Type: text/plain\\r\\nContent-Length: ${r.length}\\r\\nConnection: ${e.close?`close`:`keep-alive`}\\r\\n\\r\\n`),e.method!==`HEAD`&&_(r)}async function ee(n){if(n.status)return E(n,n.status);let i=h=n.ctl??new AbortController,a;try{let r=n.pending??c(e,t,n,i.signal);C(),a=await r}catch(t){if(u)return;let i=t?.message??String(t);return r?.(`[net] fetch http://${e}${n.path}: ${i}`),E(n,503,`fetch failed: ${i}\\n`)}if(u){a.body?.cancel().catch(()=>{});return}let o=a.status,s=a.headers.get(`content-length`),l=a.headers.get(`content-encoding`),d=n.method===`HEAD`||o===204||o===304||o<200,f=!d&&(s===null||l!==null),g=`HTTP/1.1 ${o} ${a.statusText||Ot[o]||``}\\r\\n`;s!==null&&l===null&&o!==204&&o!==304?g+=`Content-Length: ${s}\\r\\n`:f&&(g+=`Transfer-Encoding: chunked\\r\n`);for(let e of Et){let t=a.headers.get(e);t!==null&&(g+=`${e}: ${t}\\r\\n`)}if(g+=`Connection: ${n.close?`close`:`keep-alive`}\\r\\n\\r\\n`,_(g),d||!a.body){a.body?.cancel().catch(()=>{}),f&&_(`0\\r\n\\r\n`);return}let v=a.body.getReader();try{for(;;){for(;p&&!u;)await new Promise(e=>{m=e});if(u)break;let{done:e,value:t}=await v.read();if(u||e)break;if(!t.length)continue;if(!f){_(t);continue}let n=kt.encode(`${t.length.toString(16)}\\r\\n`),r=new Uint8Array(n.length+t.length+2);r.set(n),r.set(t,n.length),r[r.length-2]=13,r[r.length-1]=10,_(r)}!u&&f&&_(`0\\r\n\\r\n`)}catch(t){if(u)return;r?.(`[net] fetch http://${e}${n.path}: ${t?.message??t}`),y(t instanceof Error?t:Error(String(t)))}finally{u&&v.cancel().catch(()=>{}),h===i&&(h=null)}}return{write(e){u||l||(i+=At.decode(e),x(),d&&C(),w())},end(){u||(s=!0,w())},destroy(){u||v()},pause(){p=!0},resume(){p=!1;let e=m;m=null,e?.()},buffered:0}}function u(e){return e.onClose(Object.assign(/* @__PURE__ */ Error(`connection refused`),{code:`ECONNREFUSED`})),{send(){},close(){}}}let d=e?.udp?.bind(e);return{...d&&{udp(e,t){return a.has(e.host)||i.has(Mt(e.host))?u(t):d(e,t)}},lookup(t){let n=i.get(Mt(t));return n?Promise.resolve([n.ip]):e?e.lookup(t):Promise.reject({code:`ENOTFOUND`})},connect(t,n){let r=a.get(t.host)??i.get(Mt(t.host));return r&&t.port===80?l(r.name,r.route,n):r?e?e.connect({...t,host:r.name},n):Nt(n,`connection refused (${r.name} serves port 80 only)`):e?e.connect(t,n):Nt(n,`connection refused`)},...s&&{ping:(e,t)=>a.has(e)?Promise.resolve(!0):s(e,t)},close(){for(let e of[...o])e();e?.close?.()}}}const It=()=>globalThis.document!==void 0||globalThis.WorkerGlobalScope!==void 0,Lt=new TextEncoder,Rt={1:`unspecified`,3:`network error`,65:`invalid info`,66:`host unreachable`,67:`connect timed out`,68:`connection refused`,71:`transfer timed out`,72:`blocked by the proxy`,73:`throttled`};function zt(e,t,n){let r=new Uint8Array(5+(n?.length??0));return r[0]=e,new DataView(r.buffer).setUint32(1,t,!0),n&&r.set(n,5),r}const Bt=e=>e.split(`.`).reduce((e,t)=>(e<<8|Number(t))>>>0,0),Vt=e=>/^\\d{1,3}(\\.\\d{1,3}){3}$/.test(e);function Ht(e,t={}){let n=typeof e==`string`?[e]:[...e],r=t.log??(()=>{}),i=t.headers&&!It()?{headers:t.headers}:void 0,a=null,o=null,s=-1/0,c=!1,l=0,u=1,d=/* @__PURE__ */ new Map,f=/* @__PURE__ */ new Map,p=/* @__PURE__ */ new Map,m=1,h=!1,g=(e,t)=>{f.delete(e),f.set(e,t)},_=[];function v(){return o||(performance.now()-s<5e3?Promise.reject(/* @__PURE__ */ Error(`wisp server unavailable`)):(o=new Promise((e,t)=>{let u=performance.now(),f=_=[],p=!1,m=n.length,h=()=>{if(!p){p=!0,clearTimeout(g);for(let e of f)e.close();o=null,s=performance.now(),c||r(`[net] wisp ${n.length>1?`servers`:`server`} ${n.join(`, `)} unavailable; guest network offline`),c=!0,t(/* @__PURE__ */ Error(`wisp server unavailable`))}},g=setTimeout(h,1e4);for(let t of n){let n;try{n=new WebSocket(t,i)}catch{--m===0&&h();continue}f.push(n),n.binaryType=`arraybuffer`,n.onerror=()=>{},n.onclose=()=>{if(a===n){a=null,o=null,r(`[net] wisp connection closed`);for(let e of[...d.values()])e.closed(/* @__PURE__ */ Error(`wisp connection closed`))}else--m===0&&h()},n.onmessage=i=>{let o=new Uint8Array(i.data);if(a===n)return y(o);if(!(p||o.length<9||o[0]!==3)){p=!0,clearTimeout(g),l=new DataView(o.buffer).getUint32(5,!0),a=n,c=!1;for(let e of f)e!==n&&e.close();r(`[net] wisp connected: ${t} (handshake ${Math.round(performance.now()-u)} ms, buffer ${l} packets)`),e(n)}}}}),o.catch(()=>{}),o))}function y(e){if(e.length<5)return;let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=d.get(t.getUint32(1,!0));if(n)switch(e[0]){case 2:n.ev.onData(e.subarray(5));break;case 3:e.length>=9&&(n.credit=t.getUint32(5,!0),n.pump());break;case 4:{let t=e.length>5?e[5]:1;if(t===2){n.closed(null);break}let i=/* @__PURE__ */ Error(`wisp: ${Rt[t]??`close reason 0x${t.toString(16)}`}`);t===68&&(i.code=`ECONNREFUSED`),n.udp&&(t===65||t===72)&&!h&&(h=!0,r(`[net] the wisp server refused a UDP stream; it may not carry UDP`)),n.closed(i);break}}}function b(e,t,n,r){let i=u++,o=e===2,s=Vt(t)?p.get(Bt(t))??t:t;s!==t&&g(s,Bt(t));let c={ev:r,udp:o,credit:0,out:[],outBytes:0,done:!1,scheduled:!1,open:!1,closed(e){c.done||(c.done=!0,d.delete(i),r.onClose(e))},pump(){if(c.scheduled=!1,!c.open||c.done||!a)return;if(o){for(let e of c.out.splice(0))a.send(zt(2,i,e));return}let e=c.outBytes;for(;c.out.length&&c.credit>0;){let e=0,t=0;for(;t<c.out.length&&e+c.out[t].length<=65536;)e+=c.out[t++].length;t===0&&(e=c.out[0].length,t=1);let n=new Uint8Array(5+e);n[0]=2,new DataView(n.buffer).setUint32(1,i,!0);let r=5;for(let e of c.out.splice(0,t))n.set(e,r),r+=e.length;a.send(n),c.credit--,c.outBytes-=e}c.outBytes<e&&r.onDrain()}};return d.set(i,c),v().then(t=>{if(c.done)return;let a=Lt.encode(s),o=new Uint8Array(3+a.length);o[0]=e,new DataView(o.buffer).setUint16(1,n,!0),o.set(a,3),t.send(zt(1,i,o)),c.credit=l,c.open=!0,r.onConnect(),c.pump()},e=>queueMicrotask(()=>c.closed(e))),{id:i,st:c}}function x(e,t){t.done||(t.done=!0,d.delete(e),t.open&&a?.send(zt(4,e,Uint8Array.of(2))))}return{connect({host:e,port:t},n){let{id:r,st:i}=b(1,e,t,n);return{write(e){i.done||(i.out.push(e.slice()),i.outBytes+=e.length,i.scheduled||(i.scheduled=!0,queueMicrotask(i.pump)))},end(){},destroy(){x(r,i)},pause(){},resume(){},get buffered(){return i.outBytes}}},udp({host:e,port:t},n){let{id:r,st:i}=b(2,e,t,{onConnect(){},onEnd(){},onDrain(){},onData:e=>n.onMessage(e),onClose:e=>n.onClose(e)});return{send(e){i.done||(i.open&&a?a.bufferedAmount<1048576&&a.send(zt(2,r,e)):i.out.length<64&&i.out.push(e))},close(){x(r,i)}}},lookup(e){if(Vt(e))return Promise.resolve([e]);if(t.lookup)return t.lookup(e);let n=f.get(e);if(n!==void 0)g(e,n);else{if(m<131072)n=3323068416+m++>>>0;else{let[e,t]=f.entries().next().value;f.delete(e),n=t}f.set(e,n),p.set(n,e)}return Promise.resolve([`${n>>>24}.${n>>>16&255}.${n>>>8&255}.${n&255}`])},close(){if(a?.close(),!a)for(let e of _)e.close()}}}const Ut={disks:{async http(e,t){let n={chunkSize:e.chunkSize,prefetch:e.prefetch,ignoreValidator:e.ignoreValidator,cacheTurns:e.cacheTurns,log:t.log};return e.readOnly?new w(await C.open(e.url,{...n,strict:!0})):new b(await C.open(e.url,n),{log:t.log})}},backends:{wisp:(e,t)=>Ht(e.servers,{headers:e.headers,log:t.log})}};function Wt(e,t){return{disks:{...e.disks,...t.disks},backends:{...e.backends,...t.backends}}}const Gt=e=>typeof e==`object`&&!!e&&(Object.getPrototypeOf(e)===Object.prototype||Object.getPrototypeOf(e)===null);function Kt(e){return Gt(e)&&typeof e.kind==`string`&&typeof e.read!=`function`}function qt(e){return Gt(e)&&e.kind===`net`&&Gt(e.backend)}function Jt(e,t){if(e.v!==void 0&&e.v!==1)throw new L(`support`,`${t} \"${e.kind}\": spec version ${e.v}, this SDK reads 1`)}async function Yt(e){try{let t=e;typeof t.close==`function`?t.close():await t.store?.close?.()}catch{}}async function Xt(e,t,n){let r=await Promise.allSettled(e.map(async(e,r)=>{if(!Kt(e))return e;let i=t?.disks[e.kind];if(Jt(e,`disk kind`),!i)throw new L(`support`,`disk kind \"${e.kind}\" is not available on this platform`);return await i(e,{...n,index:r})})),i=[],a=[];for(let t=0;t<e.length;t++){let o=r[t];if(o.status===`fulfilled`){i.push(o.value);continue}let s=e[t],c=o.reason,l=c?.message??String(c);if(!s.optional)throw await Promise.all(r.map((t,n)=>t.status===`fulfilled`&&t.value!==e[n]?Yt(t.value):void 0)),c instanceof L?c:new L(`boot`,`disk ${t} (${s.kind}): ${l}`,{cause:c});n.log(`[host] disk ${t} (${s.kind}) left out: ${l}`),a.push({index:t,kind:s.kind,reason:l})}return{disks:i,skipped:a}}function Zt(e,t,n,r){Jt(e,`net`);let i=t?.backends[e.backend.kind];try{if(!i)throw new L(`support`,`network backend \"${e.backend.kind}\" is not available on this platform`);if(e.tailscale&&!r)throw new L(`support`,`net.tailscale: this platform cannot load the Tailscale client (Platform.tailscale)`);let t=i(e.backend,{...n,index:0}),a=e.backend.kind===`wisp`?e.backend.routes:void 0;return new wt({backend:a&&Object.keys(a).length?Ft(t,a,{log:n.log}):t,tunnel:r,hostLoopback:e.hostLoopback,mtu:e.mtu,mac:e.mac,log:n.log})}catch(t){if(!e.optional)throw t;n.log(`[host] network left out: ${t?.message??t}`);return}}async function Qt(e,t,n,r){if(!e)throw new L(`support`,`net.tailscale: this platform cannot load the Tailscale client`);let i;try{i=await e()}catch(e){throw new L(`download`,`net.tailscale: loading the Tailscale client: ${e?.message??e}`,{cause:e})}return i.tailscaleFromSpec(t,{onEvent:n,log:r})}function $t(e,t,n){let r={index:t,kind:n,size:e.size,readOnly:!!e.readOnly||!!((e.flags??0)&1),persistent:!!e.persistent,flushSeq:e.flushSeq??0,saving:!!e.saving};return e instanceof ie&&(r.storedBytes=e.storedBytes,r.overlayBlocks=r.storedBlocks=Math.ceil(e.storedBytes/4096),r.extents=e.extents,r.store=e.name,r.seeded=e.seeded,r.identity=e.identity,r.detached=e.detached,r.backend=`opfs`,e.notice&&(r.notice=e.notice),r.opfs={...e.stats}),e instanceof b&&(r.overlayBlocks=e.overlayBlocks,r.memBytes=e.memBytes,e.store&&(r.storedBlocks=e.stored.size,r.store=e.store.name,r.seeded=e.seeded,r.identity=e.identity,r.detached=!e.persistent,r.backend=`idb`),e.notice&&(r.notice=e.notice),r.cow={...e.stats}),r}const en=[`H264`];function tn(e){return e===1448695129?`YUYV`:e===842094158?`NV12`:e===842093913?`I420`:e===875967048?`H264`:null}function nn(e){return e===`H264`}function rn(e,t,n){return e===`YUYV`?t*n*2:t*n*3/2}const an=()=>performance.timeOrigin+performance.now(),on=()=>({pushed:0,keys:0,delivered:0,dropped:0,tooLarge:0});var sn=class{#e=!0;#t=-1/0;counts=on();#n;#r;#i;constructor(e,t,n=an){this.#n=e,this.#r=t,this.#i=n}admit(e,t,n){return this.counts.pushed++,t&&this.counts.keys++,e<=0||e>this.#n?(this.counts.tooLarge++,this.#a(t)):this.#e&&!t?this.#a(!1,!1):n()?(this.#e=!1,!0):this.#a(t)}#a(e,t=!0){this.counts.dropped++;let n=!this.#e;this.#e=!0;let r=this.#i();if(t&&(n||e&&r-this.#t>=200)){this.#t=r;try{this.#r()}catch{}}return!1}gap(){this.#a(!1),this.counts.dropped--}},cn=class{gate;#e=[];#t=0;#n=!1;#r;constructor(e,t,n=an){this.gate=new sn(e,t,n),this.#r=n}get length(){return this.#e.length}push(e,t,n){return this.gate.admit(e.length,t,()=>this.#e.length<32&&this.#t+e.length<=4194304)?(this.#e.push({data:e,key:t,at:n??this.#r()}),this.#t+=e.length,!0):!1}read(e){for(;;){let t=this.#e.shift();if(!t)return null;if(this.#t-=t.data.length,this.#n&&!t.key)this.gate.counts.dropped++;else if(this.#n=!1,t.data.length>e.length)this.gate.counts.tooLarge++,this.gate.counts.dropped++,this.#n=!0,this.gate.gap();else return e.set(t.data),this.gate.counts.delivered++,{bytes:t.data.length,key:t.key,ageMs:Math.max(0,this.#r()-t.at)}}}clear(){this.#e=[],this.#t=0}};function ln(e){let t=e.byteLength-64;if(t<65536||t%8)throw RangeError(`invalid chunk ring byteLength ${e.byteLength}`);return{ctrl:new Int32Array(e,0,16),dv:new DataView(e,64,t),bytes:new Uint8Array(e,64,t),cap:t}}const un=e=>e+7&-8;var dn=class{#e;#t;#n;#r;#i=0;#a=0;#o=!1;#s;delivered=0;dropped=0;totals(){let e=this.#e;return{pushed:Atomics.load(e,7),keys:Atomics.load(e,8),delivered:this.delivered,dropped:this.dropped+Atomics.load(e,5),tooLarge:Atomics.load(e,9)}}constructor(e,t=an){let n=ln(e);this.#e=n.ctrl,this.#t=n.dv,this.#n=n.bytes,this.#r=n.cap,this.#i=Atomics.load(this.#e,1),this.#s=t}start(e){for(this.#a=e|0,Atomics.store(this.#e,4,this.#a),this.#o=!1;Atomics.load(this.#e,3)>0;)this.#c(null)}read(e,t){for(;Atomics.load(this.#e,3)>0;){let n=this.#c(e);if(n===`gap`)try{t?.()}catch{}else if(n)return n}return null}#c(e){let t=this.#i,n=0,r=this.#r-t;(r<24||this.#t.getInt32(t+4,!0)&2)&&(n=r,t=0);let i=this.#t.getInt32(t,!0),a=this.#t.getInt32(t+4,!0),o=this.#t.getInt32(t+8,!0),s=this.#t.getFloat64(t+16,!0),c=un(24+Math.max(0,i)),l=!!(a&1),u=null;return!e||o!==this.#a||i<0||t+24+i>this.#r?(e&&Atomics.add(this.#e,6,1),this.dropped++):this.#o&&!l?this.dropped++:i>e.length?(Atomics.add(this.#e,6,1),this.dropped++,this.#o=!0,u=`gap`):(this.#o=!1,e.set(this.#n.subarray(t+24,t+24+i)),this.delivered++,u={bytes:i,key:l,ageMs:Math.max(0,this.#s()-s)}),this.#i=(t+c)%this.#r,Atomics.store(this.#e,1,this.#i),Atomics.sub(this.#e,2,n+c),Atomics.sub(this.#e,3,1),u}};function fn(e){let t=0;return en.forEach((n,r)=>{e.includes(n)&&(t|=1<<r)}),t}function pn(e){try{let t=e.compressed;return Array.isArray(t)?en.filter(e=>t.includes(e)):[]}catch{return[]}}async function mn(e,t,n=3e3){if(!e||typeof e!=`object`||typeof e.prepare!=`function`)return;let r;try{await Promise.race([Promise.resolve(e.prepare()),new Promise(e=>r=setTimeout(()=>{t(`[camera] the camera's prepare() took more than ${n} ms: booting without waiting for it`),e()},n))])}catch(e){t(`[camera] the camera's prepare() failed: ${e?.message??e}`)}finally{r!==void 0&&clearTimeout(r)}}function hn(e){if(typeof e!=`number`||!Number.isFinite(e))return;let t=an();return Math.min(t,Math.max(t-6e4,e))}var gn=class{enabled;probed=!1;format=null;stats={starts:0,stops:0,frames:0,blackFrames:0};#e;#t;#n;#r;#i=[];#a=null;#o=null;#s=/* @__PURE__ */ new Set;constructor(e){this.enabled=!!e.enabled,this.#e=typeof e.enabled==`object`?e.enabled:{},this.#t=e.store,this.#n=e.memory,this.#r=e.log??(()=>{})}get streaming(){return this.format!==null}get offered(){return this.#i}#c(e,t){this.#s.has(e)||(this.#s.add(e),this.#r(t))}#l(){let e=this.#a;if(this.#a=null,!e)return;let t=e instanceof cn?e.gate.counts:e.counts(),n=this.#o??={pushed:0,keys:0,delivered:0,dropped:0,tooLarge:0};for(let e of Object.keys(n))n[e]+=t[e];e instanceof cn&&e.clear()}#u(e){this.#l(),this.format=e,this.#t?.stop();let t=this.#e,n;if(e&&nn(e.pixelFormat)){if(t.chunkReader){try{t.onStream?.({...e})}catch(e){this.#r(`[camera] onStream failed: ${e}`)}this.#a=t.chunkReader();return}let r=new cn(e.bytes,()=>{try{t.keyFrame?.()}catch(e){this.#r(`[camera] keyFrame failed: ${e}`)}});this.#a=r,n={push:(e,t,n)=>this.#a===r&&e instanceof Uint8Array&&r.push(e,!!t,hn(n))}}try{t.onStream?.(e&&{...e},n)}catch(e){this.#r(`[camera] onStream failed: ${e}`)}}restoreMismatch(e){let t=this.#d(),n=(e?.compressed??[]).filter(e=>!t.includes(e));return n.length?`the snapshot's camera offers ${n.join(`, `)}, which this camera does not make`:null}#d(){return pn(this.#e)}chunkCounts(){let e=this.#o,t=this.#a;if(!t)return e?{...e}:void 0;let n={...t instanceof cn?t.gate.counts:t.counts()};if(e)for(let t of Object.keys(n))n[t]+=e[t];return n}close(){this.format&&this.#u(null)}saveState(){return{format:this.format&&{...this.format},...this.#i.length?{compressed:[...this.#i]}:{}}}restoreState(e){this.probed=!0,this.format=null,this.#i=en.filter(t=>e.compressed?.includes(t)),e.format&&(this.stats.starts++,this.#u({...e.format}))}imports(){return{wasm_driver_camera_init:()=>(this.probed=!0,this.enabled?(this.#i=this.#d(),BigInt(fn(this.#i))):-BigInt(19)),wasm_driver_camera_stream:(e,t,n,r,i,a,o)=>{if(!e){if(!this.format)return;this.stats.stops++,this.#u(null);return}let s=tn(e>>>0);if(!s||!t||!n||!r||!i||nn(s)&&!this.#i.includes(s)){this.#r(`[camera] unexpected stream: fourcc 0x${(e>>>0).toString(16)}, ${t}x${n}, ${r}/${i} s`);return}this.stats.starts++;let c={pixelFormat:s,width:t,height:n,fps:i/r,bytes:rn(s,t,n)};nn(s)&&(c.bitrate=(a??0)>>>0||Math.max(5e4,Math.round(t*n*c.fps/10)),c.keyInterval=(o??0)>>>0||Math.max(1,Math.round(c.fps))),this.#u(c)},wasm_driver_camera_frame:(e,t,n,r)=>{let i=this.format,a=Number(t);if(i&&nn(i.pixelFormat))return this.#f(i,Number(e),a,r===void 0?0:Number(r));if(this.stats.frames++,!i||a!==i.bytes||!this.#e.read)return this.stats.blackFrames++,0n;let o=Number(e),s=this.#n().buffer;if(o+a>s.byteLength)return 0n;let c=!1,l=new Uint8Array(s,o,a);try{c=!!this.#e.read(l,i)}catch(e){this.#r(`[camera] read failed: ${e}`)}if(!c)return this.stats.blackFrames++,0n;try{let e=this.#e,t=this.#t?this.#t.add(l,i,e.lastFrame?()=>e.lastFrame():void 0):e.frameId?.()??null,r=n===void 0?0:Number(n);t&&r>0&&r+16<=s.byteLength&&new Uint8Array(s,r,16).set(t)}catch(e){this.#r(`[camera] frame id: ${e}`)}return t}}}#f(e,t,n,r){let i=this.#n().buffer,a=r>0&&r%4==0&&r+32<=i.byteLength?new Uint32Array(i,r,8):null;if(!a)return this.#c(`struct`,`[camera] a compressed stream's frame import has no chunk record: none given`),0n;let o=this.#e,s=a[2],c=a[3];if(s&&s!==e.bitrate||c&&c!==e.keyInterval){s&&(e.bitrate=s),c&&(e.keyInterval=c);try{o.onControls?.({...e})}catch(e){this.#r(`[camera] onControls failed: ${e}`)}}if(a[4]&1)try{o.keyFrame?.()}catch(e){this.#r(`[camera] keyFrame failed: ${e}`)}let l=this.#a;if(!l||n!==e.bytes||t<=0||t+n>i.byteLength)return 0n;let u=l.read(new Uint8Array(i,t,n));return u?(this.stats.frames++,a[0]=+!!u.key,a[1]=Math.min(4294967295,Math.max(0,Math.round(u.ageMs*1e3))),BigInt(u.bytes)):0n}statsNow(){let e=this.chunkCounts();return{...this.stats,...e?{chunks:e}:{}}}};function _n(e){let t=Math.floor((e.byteLength-128)/3);if(t<=0)throw RangeError(`invalid camera frame buffer byteLength ${e.byteLength}`);return{ctrl:new Int32Array(e,0,32),max:t}}var vn=class{#e;#t;#n;#r=0;constructor(e){this.#e=e;let t=_n(e);this.#t=t.ctrl,this.#n=t.max}read(e,t){Atomics.load(this.#t,0)&4&&(this.#r=Atomics.exchange(this.#t,0,this.#r)&3);let n=this.#r;return Atomics.load(this.#t,4+n)!==(t|0)||Atomics.load(this.#t,8+n)!==e.length?!1:(e.set(new Uint8Array(this.#e,128+n*this.#n,e.length)),!0)}id(){let e=this.#r,t=/* @__PURE__ */ new Uint8Array(16),n=new DataView(t.buffer),r=0;for(let t=0;t<4;t++){let i=Atomics.load(this.#t,16+4*e+t);n.setInt32(4*t,i,!0),r|=i}return r?t:null}};const yn=49152;function bn(e){let t=new DataView(e.buffer,e.byteOffset,44);return{srcCid:t.getUint32(0,!0)+t.getUint32(4,!0)*2**32,dstCid:t.getUint32(8,!0)+t.getUint32(12,!0)*2**32,srcPort:t.getUint32(16,!0),dstPort:t.getUint32(20,!0),len:t.getUint32(24,!0),type:t.getUint16(28,!0),op:t.getUint16(30,!0),flags:t.getUint32(32,!0),bufAlloc:t.getUint32(36,!0),fwdCnt:t.getUint32(40,!0)}}function xn(e,t){let n=t?.length??0,r=new Uint8Array(44+n),i=new DataView(r.buffer);return i.setUint32(0,e.srcCid>>>0,!0),i.setUint32(4,Math.floor(e.srcCid/2**32),!0),i.setUint32(8,e.dstCid>>>0,!0),i.setUint32(12,Math.floor(e.dstCid/2**32),!0),i.setUint32(16,e.srcPort,!0),i.setUint32(20,e.dstPort,!0),i.setUint32(24,n,!0),i.setUint16(28,e.type,!0),i.setUint16(30,e.op,!0),i.setUint32(32,e.flags,!0),i.setUint32(36,e.bufAlloc,!0),i.setUint32(40,e.fwdCnt,!0),t&&r.set(t,44),r}var Sn=class{enabled;probed=!1;guestCid=0;rxMax=0;onPacket;onInit;refuse;keep;onSave;hostBusy;stats={fromGuest:0,fromGuestBytes:0,toGuest:0,toGuestBytes:0,refused:0};#e=[];#t=0;#n;#r;#i;#a=!1;constructor(e){this.enabled=!!e.enabled,this.#n=e.memory,this.#r=e.raise,this.onPacket=e.onPacket,this.onInit=e.onInit}get queued(){return this.#e.length-this.#t}blocker(){return this.queued?`vsock packets`:this.hostBusy?.()??``}deliver(e){!this.enabled||this.#a||(this.#e.push(e),this.#r())}imports(){return{wasm_driver_vsock_init:(e,t)=>{if(this.probed=!0,!this.enabled)return-19;this.guestCid=e>>>0,this.rxMax=t>>>0;try{this.onInit?.(this.guestCid,this.rxMax)}catch{}return 0},wasm_driver_vsock_send:(e,t,n)=>{if(this.refuse?.())return this.stats.refused++,this.#i??=setTimeout(()=>{this.#i=void 0,this.#r()},0),-11;let r=n>>>0,i=new Uint8Array(this.#n().buffer),a=new Uint8Array(44+r);return a.set(i.subarray(Number(e),Number(e)+44)),r&&a.set(i.subarray(Number(t),Number(t)+r),44),this.stats.fromGuest++,this.stats.fromGuestBytes+=a.length,this.onPacket?.(a),0},wasm_driver_vsock_keep:(e,t)=>+!!this.keep?.has(`${e>>>0}:${t>>>0}`),wasm_driver_vsock_rx_len:()=>this.#t<this.#e.length?this.#e[this.#t].length:0,wasm_driver_vsock_recv:(e,t)=>{if(this.#t>=this.#e.length)return 0;let n=this.#e[this.#t];return this.#e[this.#t++]=void 0,this.#t>64&&this.#t*2>this.#e.length&&(this.#e=this.#e.slice(this.#t),this.#t=0),e&&(new Uint8Array(this.#n().buffer).set(n.subarray(0,t>>>0),Number(e)),this.stats.toGuest++,this.stats.toGuestBytes+=n.length),n.length}}}saveState(){let e=this.onSave?.();return{guestCid:this.guestCid,rxMax:this.rxMax,...e?{mounts:e}:{}}}restoreState(e){this.probed=!0,this.guestCid=e.guestCid>>>0,this.rxMax=e.rxMax>>>0;try{this.onInit?.(this.guestCid,this.rxMax)}catch{}}close(){this.#a=!0,this.#e=[],this.#t=0,clearTimeout(this.#i),this.#i=void 0}};function Cn(e){return e instanceof wn?e.saveState():`not a connection of this host`}var B=class extends Error{code;constructor(e,t){super(t),this.name=`VsockError`,this.code=e}},wn=class{localPort;remotePort;readable;writable;closed;state;#e=[];#t=0;#n=0;#r=0;#i=0;#a;#o=!1;#s=!1;#c=!1;#l=!1;#u=0;#d=0;#f=0;#p=[];#m=!1;#h=0;#g=!1;#_=!1;#v;#y;#b;#x;#S;#C;onEstablished;constructor(e,t,n,r){this.#S=e,this.localPort=t,this.remotePort=n,this.state=r,this.closed=new Promise(e=>this.#x=e),this.readable=new ReadableStream({start:e=>{this.#a=e},pull:()=>{this.#o=!0,this.#k()},cancel:()=>{this.#c=!0,this.#s=!0,this.#A(this.#t),this.#e=[],this.#t=0,this.#P(1)}},{highWaterMark:0}),this.writable=new WritableStream({write:e=>this.#j(typeof e==`string`?(this.#C??=new TextEncoder).encode(e):e),close:()=>this.#P(2),abort:()=>this.reset()})}get key(){return`${this.localPort}:${this.remotePort}`}saveState(){return this.state===`established`?this.#e.length||this.#p.length?`data on the way`:this.#h||this.#l||this.#m||this.#g?`a shutdown on the way`:{localPort:this.localPort,remotePort:this.remotePort,rxCnt:this.#n,fwdCnt:this.#r,sentFwd:this.#i,peerBufAlloc:this.#u,peerFwdCnt:this.#d,txCnt:this.#f}:`the connection is ${this.state}`}loadState(e){this.#n=e.rxCnt>>>0,this.#r=e.fwdCnt>>>0,this.#i=e.sentFwd>>>0,this.#u=e.peerBufAlloc>>>0,this.#d=e.peerFwdCnt>>>0,this.#f=e.txCnt>>>0}header(e,t=0){return this.#i=this.#r,{srcCid:2,dstCid:this.#S.guestCid,srcPort:this.localPort,dstPort:this.remotePort,type:1,op:e,flags:t,bufAlloc:this.#S.bufferSize,fwdCnt:this.#r}}#w(e,t=0,n){this.#S.sendPacket(xn(this.header(e,t),n))}receive(e,t){let n=this.#T();switch(this.#u=e.bufAlloc,this.#d=e.fwdCnt,e.op){case 2:this.state===`connecting`?(this.state=`established`,this.onEstablished?.(),this.onEstablished=void 0):this.#D(`an unexpected RESPONSE`);break;case 5:e.len&&this.#O(t.subarray(44,44+e.len));break;case 4:e.flags&2&&(this.#l=!0,this.#k()),e.flags&1&&!this.#m&&(this.#m=!0,this.#N(new B(`EPIPE`,`the guest shut down its receiving side`))),this.#l&&this.#m&&(this.#w(3),this.#I(!1));break;case 3:this.state===`connecting`?(this.onEstablished?.(new B(`ECONNREFUSED`,`vsock connect to port ${this.remotePort}: refused by the guest`)),this.onEstablished=void 0,this.#I(!0,!0)):this.#I(!(this.#l&&this.#h&2||this.state===`closing`),!0);return;case 7:this.#w(6);break;case 6:break;default:this.#D(`op ${e.op}`);return}this.#T()>n&&this.#E(),this.#M()}#T(){return this.#u-(this.#f-this.#d>>>0)}#E(){this.#_=!1,clearTimeout(this.#v),this.#v=void 0}#D(e){this.#S.stats.violations++,this.#S.log(`[vsock] port ${this.localPort}<-${this.remotePort}: ${e}; resetting`),this.reset()}#O(e){(this.state===`established`||this.state===`closing`)&&(this.#t+e.length>this.#S.bufferSize?this.#D(`${e.length} bytes beyond the credit given`):(this.#n=this.#n+e.length>>>0,this.#S.stats.bytesIn+=e.length,this.#c||this.#s?this.#A(e.length):(this.#e.push(e.slice()),this.#t+=e.length,this.#k())))}#k(){if(this.#s||!this.#o)return;let e=this.#e.shift();e?(this.#o=!1,this.#t-=e.length,this.#a.enqueue(e),this.#A(e.length)):(this.#l||this.state===`closed`)&&(this.#s=!0,this.#y&&!this.#l?this.#a.error(this.#y):this.#a.close(),this.#F())}#A(e){if(this.#r=this.#r+e>>>0,this.state!==`established`)return;let t=Math.min(this.#S.bufferSize,this.#u||this.#S.bufferSize);t-(this.#n-this.#i>>>0)<t/2&&this.#r!==this.#i&&this.#w(6)}#j(e){return this.#y?Promise.reject(this.#y):this.#m?Promise.reject(new B(`EPIPE`,`the guest shut down its receiving side`)):this.state===`closed`||this.#h&2||this.#g?Promise.reject(new B(`EPIPE`,`the connection is closed`)):e.length?new Promise((t,n)=>{this.#p.push({data:e.slice(),at:0,resolve:t,reject:n}),this.#M()}):Promise.resolve()}#M(){if(this.state===`established`){for(;this.#p.length;){let e=this.#T();if(e<=0){this.#_||(this.#_=!0,this.#w(7),this.#v=setTimeout(()=>{this.#_=!1,this.#v=void 0,this.#M()},500));return}let t=this.#p[0],n=Math.min(e,this.#S.maxPayload,t.data.length-t.at);this.#w(5,0,t.data.subarray(t.at,t.at+n)),this.#f=this.#f+n>>>0,this.#S.stats.bytesOut+=n,t.at+=n,t.at===t.data.length&&(this.#p.shift(),t.resolve())}this.#g&&this.#P(3)}}#N(e){let t=this.#p;this.#p=[];for(let n of t)n.reject(e)}#P(e){if(this.state===`closed`)return;if(this.state===`connecting`){this.reset();return}if(e&2&&this.#p.length){this.#g=!0;return}let t=e&~this.#h;t&&(this.#h|=t,this.#w(4,this.#h),this.#F())}#F(){this.state===`established`&&(this.#h&2||this.#m)&&this.#s&&(this.#h!==3&&(this.#h=3,this.#w(4,this.#h)),this.state=`closing`,this.#b=setTimeout(()=>{this.state===`closing`&&this.reset()},8e3))}close(){if(this.state!==`closed`){if(!this.#s){this.#s=!0,this.#c=!0,this.#A(this.#t),this.#e=[],this.#t=0;try{this.#a.close()}catch{}}this.#g=!0,this.#M(),this.#p.length||this.#P(3)}}reset(){this.state!==`closed`&&(this.#w(3),this.state===`connecting`&&(this.onEstablished?.(new B(`ECONNABORTED`,`connect aborted`)),this.onEstablished=void 0),this.#I(!0))}abort(){this.state!==`closed`&&(this.state===`connecting`&&(this.onEstablished?.(new B(`ECONNABORTED`,`the kernel exited`)),this.onEstablished=void 0),this.#I(!0,!0,new B(`ECONNABORTED`,`the kernel exited`)))}#I(e,t=!1,n){if(this.state===`closed`)return;let r=this.state!==`connecting`;if(this.state=`closed`,clearTimeout(this.#b),this.#E(),this.#S.forget(this),e&&r&&this.#S.stats.resets++,e&&(this.#y=n??new B(`ECONNRESET`,t?`the guest reset the connection`:`the connection was reset`)),this.#N(this.#y??new B(`EPIPE`,`the connection is closed`)),!this.#l&&!e&&(this.#l=!0),e&&!t){if(this.#e=[],this.#t=0,!this.#s){this.#s=!0;try{this.#a.error(this.#y)}catch{}}}else this.#k();try{this.writable.abort?.(this.#y).catch(()=>{})}catch{}this.#x(e?`reset`:`closed`)}},Tn=class{port;#e;#t=[];#n=[];#r;closed=!1;constructor(e,t,n){this.#e=e,this.port=t,this.#r=n}get full(){return!this.#r&&!this.#n.length&&this.#t.length>=128}offer(e){if(this.#r){let t=this.#r;queueMicrotask(()=>{try{t(e)}catch(e){this.#e.log(`[vsock] listener on port ${this.port} threw: ${st(e)}`)}});return}let t=this.#n.shift();t?t(e):this.#t.push(e)}accept(){let e=this.#t.shift();return e?Promise.resolve(e):this.closed?Promise.resolve(null):new Promise(e=>this.#n.push(e))}async*[Symbol.asyncIterator](){for(;;){let e=await this.accept();if(!e)return;yield e}}close(){if(!this.closed){this.closed=!0,this.#e.unlisten(this);for(let e of this.#t)e.reset();this.#t=[];for(let e of this.#n)e(null);this.#n=[]}}},En=class{guestCid=3;bufferSize;maxPayload=16384;stats={open:0,accepted:0,connected:0,refused:0,resets:0,bytesIn:0,bytesOut:0,violations:0};log;#e;#t=/* @__PURE__ */ new Map;#n=/* @__PURE__ */ new Map;#r=/* @__PURE__ */ new Map;#i=yn;#a;constructor(e){this.#e=e.send,this.bufferSize=Math.max(4096,Math.min(e.bufferSize??262144,2147483647))>>>0,this.log=e.log??(()=>{})}deviceReady(e,t){this.guestCid=e,t>44&&(this.maxPayload=Math.min(t-44,65536))}sendPacket(e){this.#a||this.#e(e)}forget(e){this.#t.get(e.key)===e&&(this.#t.delete(e.key),this.stats.open=this.#t.size)}unlisten(e){this.#n.get(e.port)===e&&this.#n.delete(e.port)}#o(e){if(!Number.isInteger(e)||e<0||e>=4294967295)throw new B(`EINVAL`,`vsock port ${e}: not a port (0 to 2^32 - 2)`)}listen(e,t){if(this.#o(e),this.#a)throw new B(`ECONNABORTED`,this.#a);if(this.#n.has(e))throw new B(`EADDRINUSE`,`vsock port ${e} is already listening`);let n=new Tn(this,e,t);return this.#n.set(e,n),n}onKnock(e,t){this.#o(e);let n=this.#r.get(e);n||this.#r.set(e,n=/* @__PURE__ */ new Set);let r=()=>t();return n.add(r),()=>{n.delete(r),!n.size&&this.#r.get(e)===n&&this.#r.delete(e)}}connect(e,t={}){if(this.#o(e),this.#a)return Promise.reject(new B(`ECONNABORTED`,this.#a));let n=this.#i;for(;this.#n.has(n)||this.#t.has(`${n}:${e}`);)n=n>=4294967294?yn:n+1;this.#i=n>=4294967294?yn:n+1;let r=new wn(this,n,e,`connecting`);this.#t.set(r.key,r),this.stats.open=this.#t.size;let i=t.timeout??1e4;return new Promise((t,n)=>{let a=setTimeout(()=>{r.state===`connecting`&&(r.onEstablished=void 0,r.reset(),n(new B(`ETIMEDOUT`,`vsock connect to port ${e}: no answer from the guest in ${i} ms`)))},i);r.onEstablished=e=>{clearTimeout(a),e?(e.code===`ECONNREFUSED`&&this.stats.refused++,n(e)):(this.stats.connected++,t(r))},this.sendPacket(xn(r.header(1)))})}adopt(e){if(this.#a)throw new B(`ECONNABORTED`,this.#a);let t=new wn(this,e.localPort>>>0,e.remotePort>>>0,`established`);if(this.#t.has(t.key))throw new B(`EADDRINUSE`,`vsock connection ${t.key} exists`);return t.loadState(e),this.#t.set(t.key,t),this.stats.open=this.#t.size,t}#s(e){e.op!==3&&this.sendPacket(xn({srcCid:2,dstCid:e.srcCid,srcPort:e.dstPort,dstPort:e.srcPort,type:e.type,op:3,flags:0,bufAlloc:0,fwdCnt:0}))}receive(e){if(this.#a||e.length<44)return;let t=bn(e);if(t.dstCid!==2||t.len!==e.length-44){this.stats.violations++;return}if(t.type!==1){this.stats.violations++,this.#s(t);return}let n=this.#t.get(`${t.dstPort}:${t.srcPort}`);if(n){t.op===1?n.reset():n.receive(t,e);return}if(t.op!==1){this.#s(t);return}let r=this.#n.get(t.dstPort);if(!r||r.full){if(this.stats.refused++,this.#s(t),!r)for(let e of[...this.#r.get(t.dstPort)??[]])try{e()}catch(e){this.log(`[vsock] knock handler on port ${t.dstPort} threw: ${st(e)}`)}return}let i=new wn(this,t.dstPort,t.srcPort,`established`);this.#t.set(i.key,i),this.stats.open=this.#t.size,this.stats.accepted++,i.receive({...t,op:6},e),this.sendPacket(xn(i.header(2))),r.offer(i)}shutdown(e=`the kernel exited`){if(!this.#a){this.#a=e;for(let e of[...this.#t.values()])e.abort();this.#t.clear(),this.stats.open=0;for(let e of[...this.#n.values()])e.close()}}};const Dn=4096,On={1:`EPERM`,2:`ENOENT`,5:`EIO`,9:`EBADF`,11:`EAGAIN`,12:`ENOMEM`,13:`EACCES`,16:`EBUSY`,17:`EEXIST`,19:`ENODEV`,20:`ENOTDIR`,21:`EISDIR`,22:`EINVAL`,27:`EFBIG`,28:`ENOSPC`,30:`EROFS`,36:`ENAMETOOLONG`,40:`ELOOP`,95:`EOPNOTSUPP`};var V=class extends Error{code;constructor(e,t){super(t),this.name=`ShmError`,this.code=e}};function kn(e,t){let n=On[e]??`E${e}`;return new V(n,`${t}: ${n}`)}function An(e,t,n,r){let i=e.runOff,a=0,o=i.length-1;for(;a<o;){let e=a+o+1>>1;i[e]<=t?a=e:o=e-1}for(let o=a,s=0;s<n;o++){let a=t+s-i[o],c=Math.min(e.runLen[o]-a,n-s);r(e.runAddr[o]+a,s,c),s+=c}}function jn(e,t,n,r,i){if(!Number.isInteger(n)||!Number.isInteger(r)||n<0||r<0||n+r>t)throw new V(`EINVAL`,`${i}: ${n}+${r} is outside export ${e} (${t} bytes)`)}function Mn(e,t,n,r,i,a){let o=i??new Uint8Array(r);if(o.length<r)throw new V(`EINVAL`,`${a}: the buffer is smaller than ${r} bytes`);return An(t,n,r,(t,n,r)=>o.set(e.subarray(t,t+r),n)),o}function Nn(e){let t=0;for(let n=0;n<e.length;n++)n&&e[n]===e[n-1]+4096||t++;let n=new Float64Array(t),r=new Uint32Array(t),i=new Float64Array(t),a=-1;for(let t=0;t<e.length;t++)t&&e[t]===e[t-1]+4096||(a++,n[a]=t*Dn,r[a]=e[t]),i[a]=i[a]+Dn;return{runOff:n,runAddr:r,runLen:i}}var Pn=class{enabled;driver;probed=!1;onAttach;onDetach;onRetire;stats={requests:0,failed:0,attaches:0,detaches:0,exports:0,bytesRead:0,bytesWritten:0};#e=/* @__PURE__ */ new Map;#t=[];#n=/* @__PURE__ */ new Map;#r=1;#i;#a;#o=!1;#s=new TextEncoder;constructor(e){this.enabled=!!e.enabled,this.driver=e.driver??!0,this.#i=e.memory,this.#a=e.raise}imports(){return{wasm_driver_shm_init:e=>(this.probed=!0,this.enabled?e>>>0==280?0:-22:-19),wasm_driver_shm_request:(e,t)=>{let n=this.#t.shift();if(!n)return 0;let r=Math.min(n.length,t>>>0);return new Uint8Array(this.#i().buffer).set(n.subarray(0,r),Number(e)),r},wasm_driver_shm_attach:(e,t,n,r,i,a)=>{let o=a>>>0,s=o?new Uint32Array(this.#i().buffer,Number(i),o).slice():/* @__PURE__ */ new Uint32Array,c={id:e>>>0,size:Number(r),pages:o,generation:n>>>0,writable:!!(t&1),guest:!!(t&2)};this.#e.has(c.id)?this.#c(c.id):this.stats.exports++,this.#e.set(c.id,{info:c,...Nn(s)}),this.stats.attaches++;try{this.onAttach?.({...c})}catch{}},wasm_driver_shm_detach:e=>{if(this.#e.has(e>>>0)){this.#c(e>>>0),this.#e.delete(e>>>0),this.stats.exports--,this.stats.detaches++;try{this.onDetach?.(e>>>0)}catch{}}},wasm_driver_shm_reply:(e,t)=>{let n=this.#n.get(e>>>0);n&&(this.#n.delete(e>>>0),clearTimeout(n.timer),t<0?(this.stats.failed++,n.reject(kn(-t,n.what))):n.resolve(t))}}}#c(e){try{this.onRetire?.(e)}catch{}}has(e){return this.#e.has(e)}runs(e){let t=this.#e.get(e);return t&&{runOff:t.runOff,runAddr:t.runAddr,runLen:t.runLen,size:t.info.size,writable:t.info.writable}}get busy(){return this.#t.length+this.#n.size}saveState(){return{exports:[...this.#e.values()].map(e=>({info:{...e.info},runOff:[...e.runOff],runAddr:[...e.runAddr],runLen:[...e.runLen]})),nextTag:this.#r}}restoreState(e){this.probed=!0;for(let e of this.#e.keys())this.#c(e);this.#e.clear();for(let t of e.exports)this.#e.set(t.info.id,{info:{...t.info},runOff:Float64Array.from(t.runOff),runAddr:Uint32Array.from(t.runAddr),runLen:Float64Array.from(t.runLen)});this.stats.exports=this.#e.size,this.#r=e.nextTag||1}info(e){let t=this.#e.get(e);return t&&{...t.info}}request(e,t,n){if(this.#o)return Promise.reject(new V(`ECONNABORTED`,`${t}: the kernel exited`));if(!this.enabled||!this.driver)return Promise.reject(new V(`ENODEV`,`${t}: the kernel has no kwshm`));let r=/* @__PURE__ */ new Uint8Array(280),i=new DataView(r.buffer);if(n.name!==void 0){let e=this.#s.encode(n.name);if(e.length>255)return Promise.reject(new V(`ENAMETOOLONG`,`${t}: name longer than 255 bytes`));if(e.includes(0))return Promise.reject(new V(`EINVAL`,`${t}: name contains NUL`));r.set(e,24)}let a=this.#r;return this.#r=this.#r%4294967295+1,i.setUint32(0,e,!0),i.setUint32(4,a,!0),i.setUint32(8,n.id??0,!0),i.setUint32(12,n.flags??0,!0),i.setBigUint64(16,BigInt(n.size??0),!0),this.stats.requests++,new Promise((e,i)=>{let o=n.timeout??1e4,s=o>0&&Number.isFinite(o)?setTimeout(()=>{this.#n.delete(a);let e=this.#t.indexOf(r);e>=0&&this.#t.splice(e,1),i(new V(`ETIMEDOUT`,`${t}: no answer from the kernel within ${o} ms`))},o):void 0;this.#n.set(a,{resolve:e,reject:i,timer:s,what:t}),this.#t.push(r),this.#a()})}#l(e,t){let n=this.#e.get(e);if(!n)throw new V(`ENOENT`,`${t}: no export ${e}`);return n}read(e,t,n,r){let i=this.#l(e,`read`);jn(e,i.info.size,t,n,`read`);let a=Mn(new Uint8Array(this.#i().buffer),i,t,n,r,`read`);return this.stats.bytesRead+=n,a}write(e,t,n){let r=this.#l(e,`write`);if(!r.info.writable)throw new V(`EACCES`,`write: export ${e} is read-only for the host`);jn(e,r.info.size,t,n.length,`write`);let i=new Uint8Array(this.#i().buffer);An(r,t,n.length,(e,t,r)=>i.set(n.subarray(t,t+r),e)),this.stats.bytesWritten+=n.length}views(e,t,n){let r=this.#l(e,`views`);jn(e,r.info.size,t,n,`views`);let i=this.#i().buffer,a=[];return An(r,t,n,(e,t,n)=>a.push(new Uint8Array(i,e,n))),a}async run(e){switch(e.op){case`open`:case`create`:{let t=e.op===`create`;if(t&&(!Number.isSafeInteger(e.size)||e.size<0))throw new V(`EINVAL`,`create: bad size ${e.size}`);let n=await this.request(t?2:1,`${e.op} ${JSON.stringify(e.name)}`,{name:e.name,timeout:e.timeout,size:t?e.size:0,flags:t?(e.mode??384)&511:0});return this.#u(n,e.op)}case`openId`:return this.#u(e.id,`openId`);case`refresh`:return this.#l(e.id,`refresh`),await this.request(3,`refresh ${e.id}`,{id:e.id,flags:+!!e.force,timeout:e.timeout}),this.#u(e.id,`refresh`);case`check`:return this.#l(e.id,`isStale`),await this.request(4,`isStale ${e.id}`,{id:e.id,timeout:e.timeout})===1;case`close`:if(!this.#e.has(e.id))return;await this.request(5,`close ${e.id}`,{id:e.id,timeout:e.timeout});return;case`read`:return this.read(e.id,e.offset,e.length);case`write`:this.write(e.id,e.offset,e.data);return}}#u(e,t){let n=this.info(e);if(!n)throw new V(`ENOENT`,`${t}: no export ${e}`);return n}close(){if(!this.#o){this.#o=!0;for(let e of this.#n.values())clearTimeout(e.timer),e.reject(new V(`ECONNABORTED`,`${e.what}: the kernel exited`));this.#n.clear(),this.#t=[];for(let e of this.#e.keys())this.#c(e);this.#e.clear(),this.stats.exports=0}}};const Fn=4096,In=1e3;var Ln=class{table=new SharedArrayBuffer(Fn*8);stats={waits:0,timeouts:0};#e=new Int32Array(this.table,0,Fn);#t=new Int32Array(this.table,Fn*4,Fn);#n=/* @__PURE__ */ new Map;#r=[];#i=0;#a=0;#o;#s;constructor(e,t){this.#o=e,this.#s=t,e.onRetire=e=>this.#c(e)}place(e){let t=this.#o.runs(e);if(!t)return;let n=this.#n.get(e);if(n===void 0){if(n=this.#r.pop()??(this.#i<Fn?this.#i++:void 0),n===void 0)return;this.#a=this.#a%2147483647+1,Atomics.store(this.#e,n,this.#a),this.#n.set(e,n)}return{slot:n,token:Atomics.load(this.#e,n),size:t.size,writable:t.writable,runOff:t.runOff,runAddr:t.runAddr,runLen:t.runLen}}#c(e){let t=this.#n.get(e);if(t!==void 0){if(this.#n.delete(e),Atomics.store(this.#e,t,0),Atomics.load(this.#t,t)){this.stats.waits++;let n=performance.now()+In;for(let e=In;Atomics.load(this.#t,t)&&e>0;e=n-performance.now())Atomics.wait(this.#t,t,1,e);Atomics.load(this.#t,t)&&(this.stats.timeouts++,this.#s(`[host] shm: export ${e} retired while the owner still had it pinned after ${In} ms`))}this.#r.push(t)}}},Rn=class{id;name;origin;closed;info;done;closing=!1;#e;#t;constructor(e,t,n){this.#e=e,this.id=t.id,this.info=t,this.name=n,this.origin=t.guest?`guest`:`host`,this.closed=new Promise(e=>this.#t=e)}get size(){return this.info.size}get pages(){return this.info.pages}get writable(){return this.info.writable}get generation(){return this.info.generation}end(e){this.done||(this.done=e,this.#e.forget(this),this.#t(e))}#n(e){if(this.done)throw new V(`EBADF`,`${e}: the handle is closed (${this.done})`)}async read(e=0,t){this.#n(`read`);let n=t??Math.max(0,this.info.size-e),r=this.#e.backend.local;if(r?.ready(this.id))try{let t=r.read(this.id,e,n);return this.#e.count(!0,t.length,!0),t}catch(e){if(e.code!==`EAGAIN`)throw e}let i=await this.#e.backend.run({op:`read`,id:this.id,offset:e,length:n});return this.#e.count(!0,i.length),i}get inPlace(){return!this.done&&!!this.#e.backend.local?.ready(this.id)}#r(e){this.#n(e);let t=this.#e.backend.local;if(!t)throw new V(`EOPNOTSUPP`,`${e}: this thread cannot see the kernel's memory (worker mode without a shared memory: use read())`);return t}readSync(e=0,t,n){let r=this.#r(`readSync`),i=t??Math.max(0,this.info.size-e),a=r.read(this.id,e,i,n);return this.#e.count(!0,i,!0),a}async write(e,t){this.#n(`write`);let n=this.#e.backend.local;if(n?.ready(this.id))try{n.write(this.id,e,t),this.#e.count(!1,t.length);return}catch(e){if(e.code!==`EAGAIN`)throw e}await this.#e.backend.run({op:`write`,id:this.id,offset:e,data:t}),this.#e.count(!1,t.length)}async refresh(e={}){this.#n(`refresh`);let t=this.info.generation,n=await this.#e.backend.run({op:`refresh`,id:this.id,force:e.force,timeout:e.timeout});return this.#e.update(n),n.generation!==t}async isStale(e={}){return this.#n(`isStale`),await this.#e.backend.run({op:`check`,id:this.id,timeout:e.timeout})}async close(){if(!this.done){if(this.origin===`host`){this.closing=!0;try{await this.#e.backend.run({op:`close`,id:this.id})}finally{this.closing=!1}}this.end(`closed`)}}views(e=0,t){return this.#r(`views`).views(this.id,e,t??Math.max(0,this.info.size-e))}},zn=class{backend;#e=/* @__PURE__ */ new Map;#t=!1;#n={open:0,reads:0,bytesRead:0,inPlaceReads:0,writes:0,bytesWritten:0};constructor(e){this.backend=e}get stats(){return{...this.#n}}get inPlace(){return!this.#t&&!!this.backend.local}async open(e,t={}){return this.#r(await this.backend.run({op:`open`,name:e,timeout:t.timeout}),e)}async create(e,t,n={}){return this.#r(await this.backend.run({op:`create`,name:e,size:t,mode:n.mode,timeout:n.timeout}),e)}async openId(e){return this.#r(await this.backend.run({op:`openId`,id:e}),void 0)}#r(e,t){if(this.#t)throw new V(`ECONNABORTED`,`the kernel exited`);let n=new Rn(this,e,t),r=this.#e.get(e.id);return r||this.#e.set(e.id,r=/* @__PURE__ */ new Set),r.add(n),this.#n.open++,n}forget(e){let t=this.#e.get(e.id);t?.delete(e)&&this.#n.open--,t&&!t.size&&this.#e.delete(e.id)}count(e,t,n=!1){e?(this.#n.reads++,this.#n.bytesRead+=t,n&&this.#n.inPlaceReads++):(this.#n.writes++,this.#n.bytesWritten+=t)}update(e){for(let t of this.#e.get(e.id)??[])e.generation>=t.info.generation&&(t.info={...e})}detached(e){for(let t of[...this.#e.get(e)??[]])t.end(t.closing?`closed`:`released`)}shutdown(){this.#t=!0;for(let e of[...this.#e.values()])for(let t of[...e])t.end(`exit`)}};function Bn(e){let t=new zn({run:t=>e.run(t),local:{ready:t=>e.has(t),read:(t,n,r,i)=>e.read(t,n,r,i),write:(t,n,r)=>e.write(t,n,r),views:(t,n,r)=>e.views(t,n,r)}});return e.onAttach=e=>t.update(e),e.onDetach=e=>t.detached(e),t}const Vn=4096,Hn=1<<19,Un={BreakError:65536,FramingError:131072,ParityError:262144,BufferOverrunError:Hn,BufferOverflowError:Hn};function Wn(e,t,n){let r=t&15,i=t>>5&3;return{baudRate:e>0?e:n?.baudRate??9600,dataBits:r>=5&&r<=8?r:8,stopBits:t&16?2:1,parity:i===1?`odd`:i===2?`even`:`none`,flowControl:t&128?`hardware`:`none`}}function Gn(e,t){return!!e&&e.baudRate===t.baudRate&&e.dataBits===t.dataBits&&e.stopBits===t.stopBits&&e.parity===t.parity&&e.flowControl===t.flowControl}function Kn(e){return{dataTerminalReady:!!(e&1),requestToSend:!!(e&2),break:!!(e&4)}}function qn(e){return+!!e.clearToSend|(e.dataSetReady?2:0)|(e.dataCarrierDetect?4:0)|(e.ringIndicator?8:0)}function Jn(e){let t=[];for(let n of e)(n.op===`write`||n.op===`rx`)&&n.data.buffer instanceof ArrayBuffer&&!t.includes(n.data.buffer)&&t.push(n.data.buffer);return t}var Yn=class{enabled;ports;probed=!1;send;stats={txBytes:0,rxBytes:0,shortWrites:0};#e=[];#t;#n;constructor(e){let t=Math.max(0,Math.min(4,Math.floor(e.ports??0)));this.enabled=t>0,this.ports=t,this.#t=e.memory,this.#n=e.raise,this.send=e.send??(()=>{}),this.#r(t)}#r(e){for(;this.#e.length<e;)this.#e.push({attached:!1,open:!1,gen:0,hung:!1,rx:[],rxOff:0,txOut:0,txShort:!1,levels:0,events:0})}#i=[];#a(e){return e>>>0<this.ports?this.#e[e>>>0]:void 0}rxPending(e){let t=this.#e[e];return t?t.rx.reduce((e,t)=>e+t.length,0)-t.rxOff:0}receive(e){let t=this.#a(e.port);if(t)switch(e.op){case`attached`:t.attached=e.on;break;case`levels`:{let n=t.levels!==e.levels;t.levels=e.levels,n&&t.open&&!t.hung&&(t.events|=2048,this.#n());break}case`rx`:if(e.gen!==t.gen||!t.open||t.hung||!e.data.length)break;t.rx.push(e.data),t.events|=256,this.#n();break;case`written`:if(e.gen!==t.gen||!t.open||t.hung)break;t.txOut=Math.max(0,t.txOut-e.n),t.txShort&&t.txOut<=2048&&(t.txShort=!1,t.events|=512,this.#n());break;case`event`:if(e.gen!==t.gen||!t.open||t.hung)break;e.bits&4096&&this.#o(t),t.events|=e.bits,this.#n()}}#o(e){e.hung=!0,e.txOut=0,e.txShort&&(e.txShort=!1,e.events|=512),this.#s(e)}#s(e){e.rx=[],e.rxOff=0}imports(){let e=()=>new Uint8Array(this.#t().buffer);return{wasm_driver_serial_init:()=>(this.probed=!0,this.enabled?(this.send({op:`init`,ports:this.ports}),this.ports):-19),wasm_driver_serial_open:e=>{let t=this.#a(e);if(t&&!t.attached){let t=Date.now();t-(this.#i[e]??0)>=1e3&&(this.#i[e]=t,this.send({op:`wanted`,port:e}))}return!t||!t.attached?-19:(t.open=!0,t.gen++,t.hung=!1,this.#s(t),t.txOut=0,t.txShort=!1,t.events=0,this.send({op:`open`,port:e>>>0,gen:t.gen}),0)},wasm_driver_serial_close:e=>{let t=this.#a(e);if(!t)return;let n=t.open;t.open=!1,t.hung=!1,this.#s(t),t.txOut=0,t.txShort=!1,t.events=0,n&&this.send({op:`close`,port:e>>>0})},wasm_driver_serial_config:(e,t,n)=>{this.#a(e)&&this.send({op:`config`,port:e>>>0,baud:t>>>0,cfg:n>>>0})},wasm_driver_serial_write:(t,n,r)=>{let i=this.#a(t),a=Math.max(0,r|0);if(!i||!a)return 0;if(!i.open||i.hung)return a;let o=Math.min(a,4096-i.txOut);if(o<a&&(i.txShort=!0,this.stats.shortWrites++),o<=0)return 0;let s=Number(n),c=e().slice(s,s+o);return i.txOut+=o,this.stats.txBytes+=o,this.send({op:`write`,port:t>>>0,data:c}),o},wasm_driver_serial_read:(t,n,r)=>{let i=this.#a(t),a=Math.max(0,r|0);if(!i||!a||!i.rx.length)return 0;let o=e(),s=Number(n),c=0;for(;c<a&&i.rx.length;){let e=i.rx[0],t=Math.min(a-c,e.length-i.rxOff);o.set(e.subarray(i.rxOff,i.rxOff+t),s),s+=t,c+=t,i.rxOff+=t,i.rxOff>=e.length&&(i.rx.shift(),i.rxOff=0)}return c&&(this.stats.rxBytes+=c,this.send({op:`consumed`,port:t>>>0,n:c})),c},wasm_driver_serial_set_signals:(e,t)=>{this.#a(e)&&this.send({op:`signals`,port:e>>>0,signals:t&7})},wasm_driver_serial_status:e=>{let t=this.#a(e);if(!t)return 0;let n=!t.open||t.hung||t.txOut===0,r=t.levels|(t.attached?16:0)|(n?32:0)|t.events;return t.events=0,r}}}saveState(){return{ports:this.ports,open:this.#e.map((e,t)=>e.open?t:-1).filter(e=>e>=0)}}restoreState(e){this.probed=!0,this.ports=Math.max(1,Math.min(4,e.ports|0)),this.#r(this.ports),this.send({op:`init`,ports:this.ports});let t=!1;for(let n of e.open){let e=this.#e[n];e&&(e.open=!0,e.gen++,this.#o(e),e.events|=Vn,t=!0)}t&&this.#n()}};const Xn={clearToSend:!1,dataSetReady:!1,dataCarrierDetect:!1,ringIndicator:!1},Zn=e=>new Promise(t=>setTimeout(t,e));function Qn(e){let t=e?.name,n=e?.message??String(e);return t&&t!==`Error`&&!n.includes(t)?`${t}: ${n}`:n}var $n=class{ports;#e=!1;#t=0;#n;#r;#i=[];#a=/* @__PURE__ */ new Set;#o=/* @__PURE__ */ new Set;#s=/* @__PURE__ */ new Set;#c=[];#l=!1;constructor(e){this.ports=Math.max(1,Math.min(4,Math.floor(e.ports))),this.#n=e.send,this.#r=e.log??(e=>console.error(e));for(let e=0;e<this.ports;e++)this.#i.push({backend:void 0,phys:void 0,unlisten:void 0,gen:0,hung:!1,config:void 0,physConfig:void 0,configSeq:0,physSeq:0,signals:0,applied:void 0,inputs:{...Xn},phase:`closed`,ops:[],pumping:!1,current:void 0,openAt:0,configAt:0,reader:0,rxInFlight:0,rxWake:void 0,poll:void 0,polling:!1,error:void 0,bytesIn:0,bytesOut:0,opens:0,closing:void 0})}get probed(){return this.#e}get stats(){let e=this.#i;return{ports:this.#t,probed:this.#e,attached:e.filter(e=>e.backend).length,bytesIn:e.reduce((e,t)=>e+t.bytesIn,0),bytesOut:e.reduce((e,t)=>e+t.bytesOut,0)}}#u(e){this.#l||this.#c.push(e)===1&&queueMicrotask(()=>this.#d())}#d(){let e=this.#c;this.#c=[],e.length&&!this.#l&&this.#n(e)}#f(e){this.#o.has(e)||(this.#o.add(e),this.#o.size===1&&queueMicrotask(()=>{let e=[...this.#o];this.#o.clear();for(let t of e){let e=this.state(t);for(let t of this.#a)try{t(e)}catch{}}}))}onChange(e){return this.#a.add(e),()=>this.#a.delete(e)}onWanted(e){return this.#s.add(e),()=>this.#s.delete(e)}state(e){let t=this.#i[e];if(!t)throw RangeError(`serial: no slot ${e} (the guest has ${this.ports})`);return{slot:e,device:`/dev/ttyACM${e}`,attached:!!t.backend,info:t.backend?.info,guestOpen:t.gen>0,hungUp:t.gen>0&&t.hung,phase:t.phase,config:t.physConfig??t.config,signals:Kn(t.signals),inputs:{...t.inputs},error:t.error,bytesIn:t.bytesIn,bytesOut:t.bytesOut,opens:t.opens}}get states(){return this.#i.map((e,t)=>this.state(t))}slotOf(e){return this.#i.findIndex(t=>t.backend===e)}backend(e){return this.#i[e]?.backend}attach(e,t){if(this.#l)throw Error(`serial: the machine has ended`);if(this.slotOf(e)>=0)throw Error(`serial: this backend is attached to /dev/ttyACM${this.slotOf(e)} already`);let n=t??this.#i.findIndex(e=>!e.backend),r=this.#i[n];if(n<0||!r)throw Error(t===void 0?`serial: every port is taken (the guest has ${this.ports})`:`serial: no slot ${t} (the guest has ${this.ports})`);if(r.backend)throw Error(`serial: /dev/ttyACM${n} has a backend attached`);return r.backend=e,r.error=void 0,r.inputs={...Xn},r.bytesIn=r.bytesOut=0,r.unlisten=e.listen?.(()=>this.#h(n,e)),this.#u({op:`attached`,port:n,on:!0}),this.#u({op:`levels`,port:n,levels:0}),this.#f(n),n}async detach(e){let t=this.#i[e];if(!t?.backend)return;let n=t.backend;this.#g(e,`detached`),this.#m(e),await this.#p(e,n)}async#p(e,t){let n=this.#i[e];for(let e=0;e<400&&(n.pumping||n.phase!==`closed`)&&(n.backend===t||n.backend===void 0);e++)await Zn(5)}#m(e){let t=this.#i[e];t.unlisten?.(),t.unlisten=void 0,t.backend=void 0,this.#u({op:`attached`,port:e,on:!1}),this.#f(e)}#h(e,t){let n=this.#i[e];n&&n.backend===t&&(this.#r(`[serial] /dev/ttyACM${e}: the device is gone`),n.error=`the device is gone`,this.#g(e,`lost`),this.#m(e))}#g(e,t){let n=this.#i[e];n.gen&&!n.hung&&(n.hung=!0,this.#u({op:`event`,port:e,gen:n.gen,bits:Vn}),t!==`detached`&&t!==`lost`&&this.#r(`[serial] /dev/ttyACM${e}: hung up (${t})`)),this.#T(n),n.ops=n.ops.filter(e=>e.k!==`write`&&e.k!==`open`&&e.k!==`config`&&e.k!==`signals`),n.ops.unshift({k:`halt`}),this.#_(n),this.#v(e),this.#f(e)}#_(e){e.current?.k===`write`&&e.phys&&!e.closing&&(e.reader++,e.closing=e.phys.close().catch(()=>{}))}receive(e){if(this.#l)return;if(e.op===`init`){this.#e=!0,this.#t=e.ports;for(let e=0;e<this.ports;e++){let t=this.#i[e];this.#u({op:`attached`,port:e,on:!!t.backend}),this.#u({op:`levels`,port:e,levels:qn(t.inputs)})}return}let t=e.port,n=this.#i[t];if(n){if(e.op===`wanted`){if(!n.backend)for(let e of this.#s)try{e(t)}catch{}}else{switch(e.op){case`open`:if(n.gen=e.gen,n.hung=!1,n.rxInFlight=0,n.error=void 0,n.openAt=n.configAt=performance.now(),!n.backend){n.hung=!0,this.#u({op:`event`,port:t,gen:e.gen,bits:Vn});break}n.ops.push({k:`open`}),this.#v(t);break;case`close`:n.gen=0,n.hung=!1,n.rxInFlight=0,n.rxWake?.(),this.#T(n),n.ops=n.ops.filter(e=>e.k!==`write`),n.ops.push({k:`close`}),this.#_(n),this.#v(t);break;case`config`:n.config=Wn(e.baud,e.cfg,n.config),n.configAt=performance.now(),n.configSeq++,n.gen&&!n.hung&&(n.ops.push({k:`config`,config:n.config,seq:n.configSeq}),this.#v(t));break;case`signals`:n.signals=e.signals,(n.gen&&!n.hung||n.phase===`open`||n.ops.length)&&(n.ops.push({k:`signals`,bits:e.signals}),this.#v(t));break;case`write`:if(!n.gen||n.hung||!n.backend){this.#u({op:`written`,port:t,gen:n.gen,n:e.data.length});break}n.ops.push({k:`write`,data:e.data,gen:n.gen}),this.#v(t);break;case`consumed`:if(n.rxInFlight=Math.max(0,n.rxInFlight-e.n),n.rxInFlight<65536){let e=n.rxWake;n.rxWake=void 0,e?.()}}this.#f(t)}}}#v(e){let t=this.#i[e];t.pumping||(t.pumping=!0,(async()=>{try{for(;t.ops.length&&!this.#l;){let n=t.ops.shift();t.current=n;try{await this.#y(e,n)}catch(t){this.#r(`[serial] /dev/ttyACM${e}: ${n.k}: ${Qn(t)}`)}t.current=void 0,this.#f(e)}}finally{t.pumping=!1,t.current=void 0}})())}async#y(e,t){let n=this.#i[e],r=n.backend;switch(t.k){case`open`:{let t=n.gen;for(;;){let e=performance.now(),t=Math.min(n.configAt+30,n.openAt+250);if(e>=t)break;await Zn(t-e)}if(n.gen!==t||n.hung||!r||n.backend!==r)return;await this.#b(e,r,t);return}case`config`:if(t.seq<=n.physSeq)return;if(!r||n.hung||!n.gen||n.phase!==`open`||Gn(n.physConfig,t.config)){n.physSeq=t.seq;return}await this.#x(n),n.gen&&!n.hung&&n.backend===r&&await this.#b(e,r,n.gen,t);return;case`signals`:if(!r||n.phase!==`open`)return;try{await r.setSignals(Kn(t.bits)),n.applied=t.bits}catch(t){this.#S(e,r,`setSignals`,t)}return;case`write`:{let i=t.data,a=t.data.length;if(n.ops[0]?.k===`write`){let e=[t.data];for(;n.ops[0]?.k===`write`&&n.ops[0].gen===t.gen&&a+n.ops[0].data.length<=16384;){let t=n.ops.shift();e.push(t.data),a+=t.data.length}if(e.length>1){i=new Uint8Array(a);let t=0;for(let n of e)i.set(n,t),t+=n.length}}try{r&&n.phase===`open`&&n.gen===t.gen&&!n.hung&&(await r.write(i),n.bytesOut+=a)}catch(i){n.gen===t.gen&&this.#S(e,r,`write`,i)}finally{this.#u({op:`written`,port:e,gen:t.gen,n:a})}return}case`close`:case`halt`:await this.#x(n),t.k===`close`&&(n.applied=void 0);return}}async#b(e,t,n,r){let i=this.#i[e],a=r?.config??i.config??Wn(9600,8);i.physSeq=r?.seq??i.configSeq,i.phase=`opening`,i.phys=t,i.closing=void 0,this.#f(e);try{i.opens++,await t.open(a)}catch(r){i.phase=`closed`,i.phys=void 0,i.error=`open: ${Qn(r)}`,this.#r(`[serial] /dev/ttyACM${e}: cannot open it (${Qn(r)})`);try{await t.close()}catch{}i.gen===n&&this.#g(e,`open failed`);return}if(i.phase=`open`,i.physConfig=a,!(i.gen!==n||i.hung||i.backend!==t)){if(r&&i.applied!==void 0)try{await t.setSignals(Kn(i.applied))}catch(n){this.#S(e,t,`setSignals`,n);return}this.#C(e,t,n),this.#w(e,t)}}async#x(e){this.#T(e),e.reader++,e.rxWake?.();let t=e.phys;if(!t)e.phase=`closed`,e.physConfig=void 0;else{e.phase=`closing`;try{await(e.closing??t.close())}catch(e){this.#r(`[serial] close: ${Qn(e)}`)}e.closing=void 0,e.phys=void 0,e.phase=`closed`,e.physConfig=void 0}}#S(e,t,n,r){let i=this.#i[e];i.backend===t&&(i.error=`${n}: ${Qn(r)}`,r?.name===`NetworkError`?this.#h(e,t):this.#g(e,i.error))}#C(e,t,n){let r=this.#i[e],i=++r.reader;(async()=>{let a=0;for(;i===r.reader&&r.phase===`open`&&r.gen===n&&!this.#l;){if(r.rxInFlight>=65536){await new Promise(e=>r.rxWake=e);continue}let o;try{o=await t.read()}catch(o){if(i!==r.reader||r.gen!==n)return;let s=o?.name??``,c=Un[s];if(c&&++a<1e3){this.#u({op:`event`,port:e,gen:n,bits:c});continue}r.error=`read: ${Qn(o)}`,s===`NetworkError`?this.#h(e,t):this.#g(e,r.error);return}if(i!==r.reader||r.gen!==n||o===null)return;a=0,o.length&&(r.rxInFlight+=o.length,r.bytesIn+=o.length,this.#u({op:`rx`,port:e,gen:n,data:o}))}})()}#w(e,t){let n=this.#i[e];this.#T(n);let r=()=>{n.polling||n.phase!==`open`||n.backend!==t||!n.gen||n.hung||(n.polling=!0,t.getSignals().then(r=>{if(n.polling=!1,n.backend!==t||n.phase!==`open`)return;let i=qn(n.inputs),a=qn(r);n.inputs={clearToSend:!!r.clearToSend,dataSetReady:!!r.dataSetReady,dataCarrierDetect:!!r.dataCarrierDetect,ringIndicator:!!r.ringIndicator},i!==a&&(this.#u({op:`levels`,port:e,levels:a}),this.#f(e))},()=>{n.polling=!1}))};n.poll=setInterval(r,75),r()}#T(e){e.poll!==void 0&&clearInterval(e.poll),e.poll=void 0}polling(e){return this.#i[e]?.poll!==void 0}shutdown(){if(!this.#l){this.#l=!0;for(let e of this.#i)this.#T(e),e.reader++,e.rxWake?.(),e.ops=[],e.gen=0,e.unlisten?.(),e.unlisten=void 0,e.phys&&e.phys.close().catch(()=>{}),e.phys=void 0,e.phase=`closed`}}};function er(e){if(!e)return 0;let t=e===!0?4:typeof e==`number`?e:e.ports??4;return Math.max(1,Math.min(4,Math.floor(t)||4))}const tr={virtual:0,usb:1,uart:3,sdio:6,virtio:10};function nr(e){let t=[];for(let n of e)(n.op===`send`||n.op===`rx`)&&n.data.buffer instanceof ArrayBuffer&&!t.includes(n.data.buffer)&&t.push(n.data.buffer);return t}var rr=class{enabled;probed=!1;send;stats={txPackets:0,rxPackets:0,refused:0};#e=0;#t=0;#n=0;#r=0;#i=[];#a=0;#o=!1;#s=0;#c;#l;constructor(e){this.enabled=!!e.enabled,this.#c=e.memory,this.#l=e.raise,this.send=e.send??(()=>{})}get id(){return this.#e}get rxPending(){return this.#i.length}#u(){return this.#r=this.#r>=65535?1:this.#r+1,this.#r}#d(){this.#i=[],this.#a=0,this.#o=!1}receive(e){switch(e.op){case`attach`:if(e.gen===this.#t&&this.#e)break;this.#t=e.gen,this.#e=this.#u(),this.#n=e.bus,this.#d(),this.#s|=4,this.#l();break;case`detach`:if(e.gen!==this.#t||!this.#e)break;this.#e=0,this.#d(),this.#s|=4,this.#l();break;case`rx`:if(e.gen!==this.#t||!this.#e||e.data.length<2)break;this.#i.push(e.data),this.#s|=1,this.#l();break;case`sent`:if(e.gen!==this.#t||!this.#e)break;this.#a=Math.max(0,this.#a-e.n),this.#o&&this.#a<=32&&(this.#o=!1,this.#s|=2,this.#l())}}imports(){let e=()=>new Uint8Array(this.#c().buffer),t=e=>this.#e!==0&&e>>>0===this.#e;return{wasm_driver_bt_init:()=>(this.probed=!0,this.enabled?(this.send({op:`init`}),1):-19),wasm_driver_bt_status:()=>{let e=(this.#e&65535)<<16|this.#s;return this.#s=0,e>>>0},wasm_driver_bt_info:e=>t(e)?this.#n:-19,wasm_driver_bt_open:e=>t(e)?(this.send({op:`open`,gen:this.#t}),0):-19,wasm_driver_bt_close:e=>{t(e)&&this.send({op:`close`,gen:this.#t})},wasm_driver_bt_send:(n,r,i)=>{if(!t(n))return-19;let a=i>>>0;if(a<2)return 0;if(this.#a>=64)return this.#o=!0,this.stats.refused++,-11;let o=Number(r);return this.#a++,this.stats.txPackets++,this.send({op:`send`,gen:this.#t,data:e().slice(o,o+a)}),0},wasm_driver_bt_rx_len:e=>t(e)&&this.#i.length?this.#i[0].length:0,wasm_driver_bt_recv:(n,r,i)=>{if(!t(n)||!this.#i.length)return 0;let a=this.#i.shift(),o=i>>>0;return o&&e().set(o>=a.length?a:a.subarray(0,o),Number(r)),this.stats.rxPackets++,this.send({op:`consumed`,gen:this.#t,n:1}),a.length}}}saveState(){return{lastId:this.#r}}restoreState(e){this.probed=!0,this.#r=Math.max(this.#r,e.lastId&65535),this.send({op:`init`})}},ir=class{#e=!1;#t;#n;#r;#i=0;#a=!1;#o=0;#s=[];#c=0;#l=0;#u;#d=[];#f=/* @__PURE__ */ new Set;#p=!1;#m=!1;constructor(e){this.#t=e.send,this.#n=e.log??(e=>console.error(e))}get probed(){return this.#e}get controller(){return this.#r}get state(){let e=this.#r;return{attached:!!e,label:e?.label,bus:e?e.bus??`virtual`:void 0,open:!!e&&this.#a,packetsIn:this.#c,packetsOut:this.#l,error:this.#u}}get stats(){return{probed:this.#e,attached:!!this.#r,packetsIn:this.#c,packetsOut:this.#l}}onChange(e){return this.#f.add(e),()=>this.#f.delete(e)}#h(){this.#p||(this.#p=!0,queueMicrotask(()=>{this.#p=!1;let e=this.state;for(let t of this.#f)try{t(e)}catch{}}))}#g(e){this.#m||this.#d.push(e)===1&&queueMicrotask(()=>this.#_())}#_(){let e=this.#d;this.#d=[],e.length&&!this.#m&&this.#t(e)}async attach(e){if(this.#m)throw Error(`bluetooth: the machine has ended`);if(this.#r===e)return;this.#r&&await this.detach();let t=++this.#i;this.#r=e,this.#a=!1,this.#o=0,this.#s=[],this.#c=this.#l=0,this.#u=void 0;let n={packet:e=>this.#y(t,e),lost:n=>{this.#i===t&&this.#r===e&&(this.#u=n??`the controller is gone`,this.#n(`[bluetooth] ${e.label??`controller`}: ${this.#u}`),this.#v(e))}};try{e.attach(n)}catch(e){throw this.#r=void 0,this.#h(),e}this.#g({op:`attach`,gen:t,bus:tr[e.bus??`virtual`]??0}),this.#h()}async detach(){let e=this.#r;e&&await this.#v(e)}async#v(e){if(this.#r!==e)return;let t=this.#i;this.#r=void 0,this.#a=!1,this.#s=[],this.#g({op:`detach`,gen:t}),this.#i++,this.#h();try{await e.detach()}catch(e){this.#n(`[bluetooth] detach: ${e?.message??e}`)}}#y(e,t){e!==this.#i||!this.#r||this.#m||t.length<2||(this.#l++,this.#o<256&&!this.#s.length?(this.#o++,this.#g({op:`rx`,gen:e,data:t})):this.#s.push(t))}receive(e){if(this.#m)return;if(e.op===`init`){this.#e=!0,this.#r&&this.#g({op:`attach`,gen:this.#i,bus:tr[this.#r.bus??`virtual`]??0}),this.#h();return}let t=this.#r;if(t&&e.gen===this.#i)switch(e.op){case`open`:this.#a=!0,this.#h();try{t.open?.()}catch(e){this.#n(`[bluetooth] open: ${e?.message??e}`)}break;case`close`:this.#a=!1,this.#h();try{t.close?.()}catch(e){this.#n(`[bluetooth] close: ${e?.message??e}`)}break;case`send`:this.#c++;try{t.send(e.data)}catch(e){this.#n(`[bluetooth] send: ${e?.message??e}`)}this.#g({op:`sent`,gen:e.gen,n:1});break;case`consumed`:for(this.#o=Math.max(0,this.#o-e.n);this.#s.length&&this.#o<256;)this.#o++,this.#g({op:`rx`,gen:this.#i,data:this.#s.shift()})}}shutdown(){if(this.#m)return;let e=this.#r;this.#m=!0,this.#r=void 0,this.#s=[],e&&Promise.resolve().then(()=>e.detach()).catch(()=>{})}};const ar={low:1,full:2,high:3,super:5},or=[1,3,8,9,11,14,16,224];function sr(e){let t={value:e[5]??0,interfaces:[],endpoints:[]},n=-1,r=0;for(let i=0;i+2<=e.length;){let a=e[i],o=e[i+1];if(a<2||i+a>e.length)break;o===4&&a>=9?(n=e[i+2],r=e[i+3],t.interfaces.push({number:n,alt:r,cls:e[i+5]})):o===5&&a>=7&&n>=0&&t.endpoints.push({address:e[i+2],type:e[i+3]&3,maxPacket:(e[i+4]|e[i+5]<<8)&8191,interval:e[i+6],iface:n,alt:r}),i+=a}return t}function cr(e,t=or){let n=sr(e),r=[...new Set(n.interfaces.filter(e=>t.includes(e.cls)).map(e=>e.number))];if(!r.length)return{config:e,hidden:r};let i=[],a=!1;for(let t=0;t+2<=e.length;){let n=e[t],o=e[t+1];if(n<2||t+n>e.length)break;let s=e.subarray(t,t+n);t===0&&o===2?i.push(...s):o===4?(a=r.includes(e[t+2]),a||i.push(...s)):(o===11&&(a=r.includes(e[t+2])),a||i.push(...s)),t+=n}let o=Uint8Array.from(i);return o[2]=o.length&255,o[3]=o.length>>8,o[4]=new Set(n.interfaces.filter(e=>!r.includes(e.number)).map(e=>e.number)).size,{config:o,hidden:r}}function lr(e,t){let n=(e[2]??0)|(e[3]??0)<<8,r=e[7]??64;if(n>=768&&r===9)return`super`;let i=t.flatMap(e=>sr(e).endpoints),a=i.filter(e=>e.type===2),o=i.filter(e=>e.type===3||e.type===1),s=i.filter(e=>e.type===3),c=i.filter(e=>e.type===1);return a.some(e=>(e.maxPacket&2047)>=512)||s.some(e=>(e.maxPacket&2047)>64)||c.some(e=>(e.maxPacket&2047)>1023)||o.some(e=>e.maxPacket&6144)?`high`:n<512?r===8&&!a.length&&!i.some(e=>e.type===1)&&i.every(e=>(e.maxPacket&2047)<=8)?`low`:`full`:r!==64||a.length||i.some(e=>e.type===3&&e.interval>16)?`full`:`high`}var ur=class{enabled;ports;probed=!1;end;stats={submitted:0,completed:0,cancelled:0,bytesOut:0,bytesIn:0};#e=[];#t=0;#n=/* @__PURE__ */ new Map;#r=[];#i;#a;constructor(e){let t=Math.max(0,Math.min(8,Math.floor(e.ports??0)));this.enabled=t>0,this.ports=t,this.#i=e.memory,this.#a=e.raise;for(let e=0;e<8;e++)this.#e.push({connected:!1,speed:0,events:0})}get inFlight(){return this.#n.size}setPort(e,t,n){let r=this.#e[e];!r||e>=this.ports||(r.connected=t,r.speed=t&&n?ar[n]:0,r.events|=256,this.#t|=1<<e,this.#a())}resetDone(e){let t=this.#e[e];!t||e>=this.ports||(t.events|=512,this.#t|=1<<e,this.#a())}complete(e){this.#n.has(e.id)&&this.#r.push(e)===1&&this.#a()}#o(){return new Uint8Array(this.#i().buffer)}#s(e,t,n,r){let i=0;for(let[a,o]of t.segs){if(n<i+o&&r.length){let t=n-i,s=Math.min(o-t,r.length);e.set(r.subarray(0,s),a+t),r=r.subarray(s),n+=s}if(i+=o,!r.length)return}}imports(){return{wasm_driver_usb_init:()=>(this.probed=!0,this.enabled?(this.end?.init(this.ports),this.ports):-19),wasm_driver_usb_changed:()=>{let e=this.#t;return this.#t=0,e},wasm_driver_usb_port:e=>{let t=this.#e[e>>>0];if(!t||e>>>0>=this.ports)return 0;let n=(t.connected?1|t.speed<<1:0)|t.events;return t.events=0,n},wasm_driver_usb_port_op:(e,t)=>{let n=this.#e[e>>>0];return!n||e>>>0>=this.ports||!n.connected?-19:this.end?.portOp(e>>>0,t>>>0)??-19},wasm_driver_usb_submit:e=>{let t=this.#o(),n=Number(e),r=new DataView(t.buffer,n,48),i=r.getUint32(0,!0),a=r.getUint8(4),o=this.#e[a];if(!o||a>=this.ports||!o.connected||!this.end)return-19;let s=r.getUint8(5),c=r.getUint8(6),l=r.getUint8(7),u=r.getUint32(8,!0),d=r.getUint32(12,!0),f=[],p=0;if(d>0){let e=new DataView(t.buffer,n+48,d*16);for(let t=0;t<d;t++){let n=Number(e.getBigUint64(t*16,!0)),r=e.getUint32(t*16+8,!0);f.push([n,r]),p+=r}}if(p<u)return-22;let m={id:i,slot:a,ep:s,type:c,flags:l,length:u,maxpacket:r.getUint32(16,!0),interval:r.getUint32(20,!0)},h=c===1?r.getUint32(24,!0):0,g=h?Number(r.getBigUint64(40,!0)):0;if(c===0){let e=Number(r.getBigUint64(32,!0));if(!e)return-22;m.setup=t.slice(e,e+8)}if(h){let e=new DataView(t.buffer,g,h*16);m.packets=[];for(let t=0;t<h;t++)m.packets.push({offset:e.getUint32(t*16,!0),length:e.getUint32(t*16+4,!0)})}if((c===0?!((m.setup[0]??0)&128):!(s&128))&&u){let e=new Uint8Array(u),n=0;for(let[r,i]of f){let a=Math.min(i,u-n);if(e.set(t.subarray(r,r+a),n),n+=a,n>=u)break}m.data=e,this.stats.bytesOut+=u}this.#n.set(i,{slot:a,length:u,segs:f,iso:g,npackets:h});let _=this.end.submit(m);return _?(this.#n.delete(i),_):(this.stats.submitted++,0)},wasm_driver_usb_cancel:e=>{if(e>>>=0,!this.#n.delete(e))return;this.stats.cancelled++;let t=this.#r.findIndex(t=>t.id===e);t>=0?this.#r.splice(t,1):this.end?.cancel(e)},wasm_driver_usb_reap:(e,t)=>{if(!this.#r.length)return 0;let n=this.#o(),r=Number(e),i=Math.min(t>>>0,this.#r.length),a=new DataView(n.buffer,r,i*16),o=this.#r.splice(0,i);for(let e=0;e<o.length;e++){let t=o[e],r=this.#n.get(t.id);this.#n.delete(t.id);let i=0,s=0;if(r.npackets&&t.packets){let e=new DataView(n.buffer,r.iso,r.npackets*16);for(let a=0;a<r.npackets;a++){let o=t.packets[a],c=e.getUint32(a*16,!0),l=e.getUint32(a*16+4,!0),u=Math.min(o?.actual??0,l);o?.data&&u&&(u=Math.min(u,o.data.length),this.#s(n,r,c,o.data.subarray(0,u))),e.setUint32(a*16+8,u,!0),e.setInt32(a*16+12,o?o.status:-71,!0),(!o||o.status)&&s++,i+=u}}else i=Math.min(t.actual,r.length),t.data&&i&&(i=Math.min(i,t.data.length),this.#s(n,r,0,t.data.subarray(0,i)),this.stats.bytesIn+=i);a.setUint32(e*16,t.id,!0),a.setInt32(e*16+4,t.status,!0),a.setUint32(e*16+8,i,!0),a.setUint32(e*16+12,s,!0),this.stats.completed++}return i}}}saveState(){return{ports:this.ports,connected:this.#e.slice(0,this.ports).map((e,t)=>e.connected?t:-1).filter(e=>e>=0)}}restoreState(e){this.probed=!0,this.ports=Math.max(1,Math.min(8,e.ports|0)),this.end?.init(this.ports);for(let t of e.connected){let e=this.#e[t];e&&t<this.ports&&(e.events|=256,this.#t|=1<<t)}this.#t&&this.#a()}};function dr(e){let t=e?.name,n=e?.message??String(e);return t&&t!==`Error`&&!n.includes(t)?`${t}: ${n}`:n}function fr(e){return e===`stall`?-32:e===`babble`?-75:0}const pr=[`standard`,`class`,`vendor`],mr=[`device`,`interface`,`endpoint`,`other`];var hr=class{ports;#e;#t=!1;#n=0;#r;#i;#a=[];#o=/* @__PURE__ */ new Map;#s=/* @__PURE__ */ new Set;#c=/* @__PURE__ */ new Set;#l=!1;constructor(e){this.ports=Math.max(1,Math.min(8,Math.floor(e.ports))),this.#r=e.log??(e=>console.error(e)),this.#i=e.hiddenClasses??or;for(let e=0;e<this.ports;e++)this.#a.push(this.#u());e.device&&(this.device=e.device)}#u(){return{backend:void 0,unlisten:void 0,gen:0,phase:`empty`,runs:`inline`,speed:void 0,device:void 0,raw:[],shown:[],hidden:[],infos:[],configuration:0,claimed:/* @__PURE__ */ new Set,alts:/* @__PURE__ */ new Map,configured:!1,ctl:[],ctlBusy:!1,eps:/* @__PURE__ */ new Map,xfers:/* @__PURE__ */ new Map,error:void 0,transfers:0,bytesIn:0,bytesOut:0,resets:0,warned:0}}set device(e){this.#e=e,e&&(e.end=this)}get device(){return this.#e}get probed(){return this.#t}get stats(){let e=this.#a;return{ports:this.#n,probed:this.#t,attached:e.filter(e=>e.backend).length,transfers:e.reduce((e,t)=>e+t.transfers,0),bytesIn:e.reduce((e,t)=>e+t.bytesIn,0),bytesOut:e.reduce((e,t)=>e+t.bytesOut,0)}}#d(e){this.#c.has(e)||(this.#c.add(e),this.#c.size===1&&queueMicrotask(()=>{let e=[...this.#c];this.#c.clear();for(let t of e){let e=this.state(t);for(let t of this.#s)try{t(e)}catch{}}}))}onChange(e){return this.#s.add(e),()=>this.#s.delete(e)}state(e){let t=this.#a[e];if(!t)throw RangeError(`usb: no slot ${e} (the guest has ${this.ports})`);return{slot:e,attached:!!t.backend,info:t.backend?.info,phase:t.phase,speed:t.speed,configuration:t.configuration,claimed:[...t.claimed].sort((e,t)=>e-t),hidden:[...new Set(t.hidden.flat())].sort((e,t)=>e-t),runs:t.runs,error:t.error,transfers:t.transfers,bytesIn:t.bytesIn,bytesOut:t.bytesOut,resets:t.resets}}get states(){return this.#a.map((e,t)=>this.state(t))}slotOf(e){return this.#a.findIndex(t=>t.backend===e)}backend(e){return this.#a[e]?.backend}setRuns(e,t){let n=this.#a[e];n&&(n.runs=t,this.#d(e))}async attach(e,t={}){if(this.#l)throw Error(`usb: the machine has ended`);if(this.slotOf(e)>=0)throw Error(`usb: this backend is attached to slot ${this.slotOf(e)} already`);let n=t.slot??this.#a.findIndex(e=>!e.backend),r=this.#a[n];if(n<0||!r)throw Error(t.slot===void 0?`usb: every port is taken (the guest has ${this.ports})`:`usb: no slot ${t.slot} (the guest has ${this.ports})`);if(r.backend)throw Error(`usb: slot ${n} has a device attached`);let i=this.#u();Object.assign(r,i,{backend:e,gen:r.gen+1,phase:`opening`,runs:r.runs});let a=r.gen;this.#d(n);try{await e.open();let i=await this.#f(e,1,0,18);if(i.length<18||i[1]!==1)throw Error(`the device descriptor is ${i.length} bytes`);let o=[];for(let t=0;t<i[17];t++){let n=await this.#f(e,2,t,9);if(n.length<9||n[1]!==2)throw Error(`configuration ${t}: a ${n.length}-byte header`);let r=n[2]|n[3]<<8;o.push(r>9?await this.#f(e,2,t,r):n)}if(r.gen!==a)throw Error(`detached while attaching`);r.device=i,r.raw=o;for(let e of o){let t=cr(e,this.#i);r.shown.push(t.config),r.hidden.push(t.hidden),r.infos.push(sr(e))}r.speed=t.speed??lr(i,o),r.unlisten=e.listen?.(()=>this.#p(n,a)),r.phase=`connected`;let s=[...new Set(r.hidden.flat())];return s.length&&this.#r(`[usb] slot ${n}: interface${s.length>1?`s`:``} ${s.join(`, `)} hidden (a class WebUSB does not let a page claim)`),this.#e?.setPort(n,!0,r.speed),this.#d(n),n}catch(t){let i=dr(t);throw r.gen===a&&(r.backend=void 0,r.phase=`empty`,r.error=`attach: ${i}`,r.gen++,this.#d(n),e.close().catch(()=>{})),Error(`usb: cannot attach the device: ${i}`)}}async#f(e,t,n,r){let i=await e.controlTransferIn({requestType:`standard`,recipient:`device`,request:6,value:t<<8|n,index:0},r);if(i.status!==`ok`||!i.data)throw Error(`GET_DESCRIPTOR ${t}/${n}: ${i.status}`);return i.data.slice()}async detach(e){let t=this.#a[e];if(!t?.backend)return;let n=t.backend;this.#m(e),await n.close().catch(t=>this.#r(`[usb] slot ${e}: close: ${dr(t)}`))}#p(e,t){let n=this.#a[e];if(!n||n.gen!==t||!n.backend)return;this.#r(`[usb] slot ${e}: the device is gone`);let r=n.backend;n.error=`the device is gone`,this.#m(e),r.close().catch(()=>{})}#m(e){let t=this.#a[e],n=[...t.xfers.values()].sort((e,t)=>e.id-t.id);t.unlisten?.();let r={gen:t.gen+1,runs:t.runs,error:t.error,transfers:t.transfers,bytesIn:t.bytesIn,bytesOut:t.bytesOut,resets:t.resets};Object.assign(t,this.#u(),r);for(let e of n)this.#e?.complete({id:e.id,status:-108,actual:0});this.#e?.setPort(e,!1),this.#d(e)}init(e){this.#t=!0,this.#n=e,this.#a.forEach((e,t)=>{e.phase===`connected`&&this.#e?.setPort(t,!0,e.speed)})}submit(e){let t=this.#a[e.slot];if(!t||t.phase!==`connected`||!t.backend)return-19;let n=e;return t.xfers.set(e.id,n),this.#o.set(e.id,e.slot),e.type===0?(t.ctl.push({k:`xfer`,x:n}),this.#D(e.slot)):e.type===1?this.#E(e.slot,n):e.ep&128?this.#y(e.slot,n):this.#C(e.slot,n),0}cancel(e){let t=this.#o.get(e);if(this.#o.delete(e),t===void 0)return;let n=this.#a[t],r=n.xfers.get(e);if(!r)return;if(n.xfers.delete(e),r.gone=!0,r.type===0){let e=n.ctl.findIndex(e=>e.k===`xfer`&&e.x===r);e>=0&&n.ctl.splice(e,1);return}let i=n.eps.get(r.ep);if(!i)return;let a=i.waiting.indexOf(r);a>=0&&i.waiting.splice(a,1);let o=i.queue.indexOf(r);o>=0&&i.queue.splice(o,1),this.#T(n,i)}portOp(e,t){let n=this.#a[e];return!n||n.phase!==`connected`||!n.backend?-19:t!==1||!n.configured?1:(n.ctl.push({k:`reset`}),this.#D(e),0)}#h(e,t,n,r,i,a){t.gone||e.xfers.get(t.id)!==t||(e.xfers.delete(t.id),this.#o.delete(t.id),e.transfers++,t.ep&128||t.setup&&t.setup[0]&128?e.bytesIn+=r:e.bytesOut+=r,this.#e?.complete({id:t.id,status:n,actual:r,data:i,packets:a}))}#g(e,t,n,r){let i=`${n}: ${dr(r)}`;return t.error=i,t.warned++<20&&this.#r(`[usb] slot ${e}: ${i}`),this.#d(e),-71}#_(e,t){let n=e.eps.get(t);return n||e.eps.set(t,n={address:t,epoch:0,waiting:[],outstanding:0,parked:[],queue:[]}),n}#v(e,t){for(let n of e.eps.values())(!t||t.includes(n.address))&&(n.epoch++,n.outstanding=0,n.parked=[])}#y(e,t){let n=this.#a[e],r=this.#_(n,t.ep);r.waiting.push(t),this.#S(n,r),r.waiting.includes(t)&&r.outstanding<r.waiting.length&&this.#b(e,n,r,t.length)}#b(e,t,n,r){let i=t.backend,a=t.gen,o=n.epoch;n.outstanding++,i.transferIn(n.address&15,r).then(t=>this.#x(e,a,n,o,{status:fr(t.status),data:t.data}),r=>{t.gen===a&&n.epoch===o&&this.#x(e,a,n,o,{status:this.#g(e,t,`IN 0x${n.address.toString(16)}`,r)})})}#x(e,t,n,r,i){let a=this.#a[e];a.gen===t&&n.epoch===r&&(n.outstanding=Math.max(0,n.outstanding-1),n.parked.push(i),this.#S(a,n))}#S(e,t){for(;t.waiting.length&&t.parked.length;){let n=t.waiting.shift(),r=t.parked[0],i=r.data??/* @__PURE__ */ new Uint8Array;i.length>n.length&&!r.status?(t.parked[0]={status:0,data:i.subarray(n.length)},this.#h(e,n,0,n.length,i.subarray(0,n.length))):(t.parked.shift(),this.#h(e,n,r.status,Math.min(i.length,n.length),i))}}#C(e,t){let n=this.#a[e],r=this.#_(n,t.ep),i=n.backend,a=n.gen;r.queue.push(t);let o=t.data??/* @__PURE__ */ new Uint8Array,s=!!(t.flags&1)&&o.length>0&&t.maxpacket>0&&o.length%t.maxpacket===0;(async()=>{let e=await i.transferOut(t.ep&15,o);if(e.status===`ok`&&s){let n=await i.transferOut(t.ep&15,/* @__PURE__ */ new Uint8Array);if(n.status!==`ok`)return{id:t.id,status:fr(n.status),actual:e.bytesWritten}}return{id:t.id,status:fr(e.status),actual:e.bytesWritten}})().then(e=>{n.gen===a&&this.#w(n,r,t,e)},i=>{n.gen===a&&this.#w(n,r,t,{id:t.id,status:this.#g(e,n,`OUT 0x${t.ep.toString(16)}`,i),actual:0})})}#w(e,t,n,r){n.result=r,this.#T(e,t)}#T(e,t){for(;t.queue[0]?.result;){let n=t.queue.shift(),r=n.result;this.#h(e,n,r.status,r.actual,r.data,r.packets)}}#E(e,t){let n=this.#a[e],r=this.#_(n,t.ep),i=n.backend,a=n.gen,o=(t.packets??[]).map(e=>e.length);r.queue.push(t);let s=e=>{n.gen===a&&this.#w(n,r,t,e)};if(t.ep&128){if(!i.isochronousTransferIn)return s({id:t.id,status:-38,actual:0});i.isochronousTransferIn(t.ep&15,o).then(e=>{let n=o.map((t,n)=>{let r=e.packets[n],i=r?.data;return{status:r?fr(r.status):-71,actual:Math.min(i?.length??0,t),data:i}});s({id:t.id,status:0,actual:n.reduce((e,t)=>e+t.actual,0),packets:n})},r=>s({id:t.id,status:this.#g(e,n,`iso IN 0x${t.ep.toString(16)}`,r),actual:0}))}else{if(!i.isochronousTransferOut)return s({id:t.id,status:-38,actual:0});let r=t.data??/* @__PURE__ */ new Uint8Array,a=new Uint8Array(o.reduce((e,t)=>e+t,0)),c=0;for(let e of t.packets??[])a.set(r.subarray(e.offset,e.offset+e.length),c),c+=e.length;i.isochronousTransferOut(t.ep&15,a,o).then(e=>{let n=o.map((t,n)=>{let r=e.packets[n];return{status:r?fr(r.status):-71,actual:Math.min(r?.bytesWritten??0,t)}});s({id:t.id,status:0,actual:n.reduce((e,t)=>e+t.actual,0),packets:n})},r=>s({id:t.id,status:this.#g(e,n,`iso OUT 0x${t.ep.toString(16)}`,r),actual:0}))}}#D(e){let t=this.#a[e];if(t.ctlBusy)return;t.ctlBusy=!0;let n=t.gen;(async()=>{try{for(;t.gen===n&&t.ctl.length&&!this.#l;){let r=t.ctl.shift();if(r.k===`reset`)await this.#O(e,t);else{let i;try{i=await this.#j(e,t,r.x)}catch(n){i={status:this.#g(e,t,`control ${Array.from(r.x.setup,e=>e.toString(16).padStart(2,`0`)).join(``)}`,n),actual:0}}t.gen===n&&this.#h(t,r.x,i.status,i.actual,i.data)}}}finally{t.gen===n&&(t.ctlBusy=!1)}})()}async#O(e,t){let n=t.backend,r=t.gen;t.resets++;try{await n.reset()}catch(n){if(t.gen!==r)return;this.#r(`[usb] slot ${e}: reset: ${dr(n)}`),t.error=`reset: ${dr(n)}`,this.#p(e,r);return}t.gen===r&&(this.#v(t),t.configured=!1,t.configuration=0,t.alts.clear(),this.#e?.resetDone(e),this.#d(e))}#k(e,t){let n=e.infos.findIndex(t=>t.value===e.configuration),r=n>=0?e.infos[n].endpoints.find(e=>e.address===t):void 0;return r?r.iface:-1}#A(e,t){let n=e.infos.findIndex(t=>t.value===e.configuration);return e.hidden[n>=0?n:0]?.includes(t)??!1}async#j(e,t,n){let r=t.backend,i=n.setup,a=i[0],o=i[1],s=i[2]|i[3]<<8,c=i[4]|i[5]<<8,l=i[6]|i[7]<<8,u=!!(a&128),d=a>>5&3,f=a&31,p=e=>({status:0,actual:e?Math.min(e.length,l):0,data:e?.subarray(0,l)}),m={status:-32,actual:0};if(d===3||f>3)return m;if(d===0){if(f===0&&o===5)return p();if(f===0&&o===6&&u){let e=s>>8,n=s&255;if(e===1)return p(t.device);if(e===2)return n<t.shown.length?p(t.shown[n]):m}if(f===0&&o===8&&u)return p(Uint8Array.of(t.configuration));if(f===0&&o===9)return await this.#M(e,t,s&255)?p():m;if(f===0&&(o===48||o===49))return p();if(f===1&&(o===10||o===11)){let n=c&255,i=t.infos.find(e=>e.value===t.configuration);return!i||this.#A(t,n)||!i.interfaces.some(e=>e.number===n)?m:o===10?u?p(Uint8Array.of(t.alts.get(n)??0)):m:t.claimed.has(n)?(await r.selectAlternateInterface(n,s&255),t.alts.set(n,s&255),this.#v(t,i.endpoints.filter(e=>e.iface===n).map(e=>e.address)),this.#d(e),p()):m}if(f===2&&o===1&&s===0){let e=c&255,n=this.#k(t,e);if(n<0||this.#A(t,n))return m;await r.clearHalt(e&128?`in`:`out`,e&15);let i=t.eps.get(e);return i&&(i.parked=i.parked.filter(e=>!e.status)),p()}}if(f===1&&this.#A(t,c&255))return m;if(f===2){let e=this.#k(t,c&255);if(e>=0&&this.#A(t,e))return m}let h={requestType:pr[d],recipient:mr[f],request:o,value:s,index:c};if(u){let e=await r.controlTransferIn(h,l),t=e.data??/* @__PURE__ */ new Uint8Array;return{status:fr(e.status),actual:Math.min(t.length,l),data:t}}let g=await r.controlTransferOut(h,n.data??/* @__PURE__ */ new Uint8Array);return{status:fr(g.status),actual:g.bytesWritten}}async#M(e,t,n){let r=t.backend;if(n===0){for(let e of t.claimed)await r.releaseInterface(e).catch(()=>{});return t.claimed.clear(),t.configuration=0,t.alts.clear(),this.#v(t),this.#d(e),!0}let i=t.infos.findIndex(e=>e.value===n);if(i<0)return!1;await r.selectConfiguration(n),this.#v(t),t.configuration=n,t.configured=!0,t.alts.clear(),t.claimed.clear();for(let n of new Set(t.infos[i].interfaces.map(e=>e.number)))if(!t.hidden[i].includes(n))try{await r.claimInterface(n),t.claimed.add(n)}catch(r){this.#g(e,t,`claim interface ${n}`,r)}return this.#d(e),!0}shutdown(){if(!this.#l){this.#l=!0;for(let e of this.#a){e.unlisten?.(),e.gen++;let t=e.backend;e.backend=void 0,e.phase=`empty`,t&&t.close().catch(()=>{})}}}};function gr(e){if(!e)return 0;let t=e===!0?4:typeof e==`number`?e:e.ports??4;return Math.max(1,Math.min(8,Math.floor(t)||4))}function _r(e,t,n){for(let r of t??[])e.attach(r).catch(e=>n(`[usb] ${e.message}`))}function vr(e){let t=[],n=e=>{if(e instanceof Uint8Array&&e.buffer instanceof ArrayBuffer&&!t.includes(e.buffer))t.push(e.buffer);else if(e&&typeof e==`object`)for(let t of Array.isArray(e)?e:Object.values(e))(t instanceof Uint8Array||t&&typeof t==`object`)&&n(t)};return e.op===`reply`?n(e.value):e.op===`call`&&n(e.args),t}var yr=class{info;bid;#e;#t;#n;#r=/* @__PURE__ */ new Set;isochronousTransferIn;isochronousTransferOut;constructor(e,t,n,r,i){this.bid=e,this.info=t,this.#e=n,this.#t=r,this.#n=i,this.isochronousTransferIn=(e,t)=>this.#i(`isochronousTransferIn`,[e,t]),this.isochronousTransferOut=(e,t,n)=>this.#i(`isochronousTransferOut`,[e,t,n])}#i(e,t){let n=this.#t();return new Promise((r,i)=>{this.#e.set(n,{resolve:r,reject:i}),this.#n({op:`call`,call:n,bid:this.bid,method:e,args:t})})}lost(){for(let e of this.#r)try{e()}catch{}}open(){return this.#i(`open`,[])}close(){return this.#i(`close`,[])}selectConfiguration(e){return this.#i(`selectConfiguration`,[e])}claimInterface(e){return this.#i(`claimInterface`,[e])}releaseInterface(e){return this.#i(`releaseInterface`,[e])}selectAlternateInterface(e,t){return this.#i(`selectAlternateInterface`,[e,t])}clearHalt(e,t){return this.#i(`clearHalt`,[e,t])}controlTransferIn(e,t){return this.#i(`controlTransferIn`,[e,t])}controlTransferOut(e,t){return this.#i(`controlTransferOut`,[e,t?.slice()])}transferIn(e,t){return this.#i(`transferIn`,[e,t])}transferOut(e,t){return this.#i(`transferOut`,[e,t.slice()])}reset(){return this.#i(`reset`,[])}listen(e){return this.#r.add(e),()=>this.#r.delete(e)}},br=class{host;#e;#t=/* @__PURE__ */ new Map;#n=1;#r=/* @__PURE__ */ new Map;#i=!1;constructor(e,t){this.host=e,this.#e=t,e.onChange(()=>this.#a()),this.#a()}#a(){this.#i||(this.#i=!0,queueMicrotask(()=>{this.#i=!1,this.#e.post({op:`state`,states:this.host.states,stats:this.host.stats})}))}postState(){this.#a()}receive(e){switch(e.op){case`reply`:{let t=this.#t.get(e.call);if(!t)return;this.#t.delete(e.call),e.ok?t.resolve(e.value):t.reject(Object.assign(Error(e.error?.message??`failed`),{name:e.error?.name??`Error`}));return}case`lost`:this.#r.get(e.bid)?.lost();return;case`detach`:this.host.detach(e.slot).then(()=>this.#e.post({op:`result`,req:e.req,ok:!0}));return;case`attach`:this.#o(e);return}}async#o(e){let t={slot:e.slot,speed:e.speed};if(e.key){let n;try{n=await this.#e.openLocal?.(e.key)}catch{}if(!n)return this.#e.post({op:`result`,req:e.req,ok:!1,retry:!0,error:`the worker cannot open it`});try{let r=await this.host.attach(n,t);this.host.setRuns(r,`worker`),this.#e.post({op:`result`,req:e.req,ok:!0,slot:r})}catch(t){this.#e.post({op:`result`,req:e.req,ok:!1,retry:!0,error:t.message})}return}let n=e.bid,r=new yr(n,e.info,this.#t,()=>this.#n++,e=>this.#e.post(e));this.#r.set(n,r);try{let i=await this.host.attach(r,t);this.host.setRuns(i,`owner`);let a=this.host.onChange(e=>{e.slot===i&&this.host.backend(i)!==r&&(a(),this.#r.delete(n),this.#e.post({op:`forget`,bid:n}))});this.#e.post({op:`result`,req:e.req,ok:!0,slot:i})}catch(t){this.#r.delete(n),this.#e.post({op:`forget`,bid:n}),this.#e.post({op:`result`,req:e.req,ok:!1,error:t.message})}}shutdown(){this.host.shutdown();for(let e of this.#t.values())e.reject(Object.assign(/* @__PURE__ */ Error(`the machine has ended`),{name:`AbortError`}));this.#t.clear()}};const xr=4096,Sr=65535,Cr=/* @__PURE__ */ `HUP.INT.QUIT.ILL.TRAP.ABRT.BUS.FPE.KILL.USR1.SEGV.USR2.PIPE.ALRM.TERM.CHLD.CONT.STOP.TSTP.TTIN.TTOU.URG.XCPU.XFSZ.VTALRM.PROF.WINCH.IO.PWR.SYS`.split(`.`),wr=3e4,Tr=/* @__PURE__ */ new Uint8Array;var H=class extends Error{code;stage;guestCode;constructor(e,t,n,r){super(t,n===void 0?void 0:{cause:n}),this.name=`PtyError`,this.code=e,this.stage=r?.stage,this.guestCode=r?.guestCode}};const Er=/* @__PURE__ */ new Map([[`Argument list too long`,`E2BIG`],[`Permission denied`,`EACCES`],[`Resource temporarily unavailable`,`EAGAIN`],[`Bad address`,`EFAULT`],[`Invalid argument`,`EINVAL`],[`I/O error`,`EIO`],[`Input/output error`,`EIO`],[`Is a directory`,`EISDIR`],[`Accessing a corrupted shared library`,`ELIBBAD`],[`Symbolic link loop`,`ELOOP`],[`Too many levels of symbolic links`,`ELOOP`],[`No file descriptors available`,`EMFILE`],[`Too many open files`,`EMFILE`],[`Filename too long`,`ENAMETOOLONG`],[`File name too long`,`ENAMETOOLONG`],[`Too many open files in system`,`ENFILE`],[`No such file or directory`,`ENOENT`],[`Exec format error`,`ENOEXEC`],[`Out of memory`,`ENOMEM`],[`Cannot allocate memory`,`ENOMEM`],[`Not a directory`,`ENOTDIR`],[`Operation not permitted`,`EPERM`],[`Stale file handle`,`ESTALE`],[`Stale NFS file handle`,`ESTALE`],[`Text file busy`,`ETXTBSY`]]);function Dr(e,t=!1){if(e.startsWith(`no user `))return{stage:`user`};for(let[n,r]of[[`exec `,`exec`],[`chdir `,`chdir`],[`cannot become `,`user`]]){if(!e.startsWith(n))continue;let i=e.lastIndexOf(`: `);if(i<n.length)return t?{stage:r}:void 0;let a=t?void 0:Er.get(e.slice(i+2));return a?{stage:r,guestCode:a}:{stage:r}}}function Or(e){let t=new TextDecoder().decode(e);return new H(`EREMOTE`,`kwtty: ${t}`,void 0,Dr(t,e.length>=255))}function kr(e,t){let n=e??0;if(!Number.isInteger(n)||n<0||n>65535)throw RangeError(`kwtty: ${t} ${e} is not an integer from 0 to 65535`);return n}function Ar(e,t=Tr,n=0){let r=t.length;if(r>65535)throw RangeError(`kwtty: a frame payload of ${r} bytes (at most ${Sr})`);let i=new Uint8Array(4+r);return i[0]=e,i[1]=n,i[2]=r&255,i[3]=r>>8,i.set(t,4),i}function jr(e){let t=/* @__PURE__ */ new Uint8Array(8),n=new DataView(t.buffer);return n.setUint16(0,kr(e.rows,`rows`),!0),n.setUint16(2,kr(e.cols,`cols`),!0),n.setUint16(4,kr(e.xpixel,`xpixel`),!0),n.setUint16(6,kr(e.ypixel,`ypixel`),!0),t}function Mr(e){return jr(e)}function Nr(e){let t=new TextEncoder,{parts:n,opt:r}=Ir(e),i=e.term??(e.pipes||e.connect!==void 0?void 0:`xterm-256color`);if(i!==void 0){if(!/^[\\x20-\\x7e]{1,64}$/.test(i))throw RangeError(`kwtty: TERM ${JSON.stringify(i)} is not 1 to 64 printable ASCII characters`);r(1,t.encode(i))}for(let[n,i]of Object.entries(e.env??{})){if(!n||n.includes(`=`)||n.includes(`\\0`)||String(i).includes(`\\0`))throw RangeError(`kwtty: environment variable ${JSON.stringify(n)}: a name must be non-empty without \"=\", and neither may contain NUL`);let e=t.encode(`${n}=${i}`);if(e.length>65535)throw RangeError(`kwtty: environment variable ${n} is too long`);r(2,e)}if(e.file!==void 0){for(let n of[e.file,...e.args??[]]){if(n.includes(`\\0`))throw RangeError(`kwtty: argument ${JSON.stringify(n)} contains NUL`);r(131,t.encode(n))}if(!e.file)throw RangeError(`kwtty: the program name is empty`)}else if(e.args?.length)throw RangeError(`kwtty: args without a program (file)`);if(e.cwd!==void 0){if(!e.cwd||e.cwd.includes(`\\0`))throw RangeError(`kwtty: cwd ${JSON.stringify(e.cwd)} is empty or contains NUL`);r(132,t.encode(e.cwd))}if(e.pipes&&r(133,Tr),e.connect!==void 0){let t=e.connect;if(!Number.isInteger(t)||t<1||t>65535)throw RangeError(`kwtty: TCP port ${t} is not an integer from 1 to 65535`);r(134,Uint8Array.of(t&255,t>>8))}else{let n=e.user===void 0?``:String(e.user);if(typeof e.user==`number`?!Number.isInteger(e.user)||e.user<0||e.user>4294967295:!/^[^\\0:\\n]{0,64}$/.test(n)||e.user!==void 0&&!n)throw RangeError(`kwtty: user ${JSON.stringify(e.user)} is not a uid or a name of 1 to 64 characters without \":\", newline or NUL`);r(7|(n===``||n===`root`||n===`0`||e.asDefault?0:128),t.encode(n))}if(e.detach){if(e.pipes||e.connect!==void 0)throw RangeError(`kwtty: only a session on a pty can be detachable`);let t=e.detach.timeout??0;if(!Number.isInteger(t)||t<0||t>4294967295)throw RangeError(`kwtty: detachTimeout ${t} is not an integer number of ms from 0 to 2^32 - 1`);let n=Fr(e.detach.id),i=new Uint8Array(4+n.length);new DataView(i.buffer).setUint32(0,t,!0),i.set(n,4),r(8,i)}return Lr(n)}function Pr(e){let{parts:t,opt:n}=Ir(e);return n(137,Fr(e.id)),e.replay&&n(10,Tr),Lr(t)}function Fr(e){if(typeof e!=`string`||!/^[A-Za-z0-9._-]{1,64}$/.test(e))throw RangeError(`kwtty: session id ${JSON.stringify(e)} is not 1 to 64 of A-Z a-z 0-9 . _ -`);return new TextEncoder().encode(e)}function Ir(e){let t=[],n=/* @__PURE__ */ new Uint8Array(2);return new DataView(n.buffer).setUint16(0,1,!0),t.push(n,jr(e)),{parts:t,opt:(e,n)=>{let r=/* @__PURE__ */ new Uint8Array(3);r[0]=e,r[1]=n.length&255,r[2]=n.length>>8,t.push(r,n)}}}function Lr(e){let t=0;for(let n of e)t+=n.length;if(t>65535)throw RangeError(`kwtty: the OPEN frame would be ${t} bytes (at most ${Sr}); pass less environment`);let n=new Uint8Array(t);t=0;for(let r of e)n.set(r,t),t+=r.length;return n}var Rr=class{#e=[];#t=0;#n=0;#r=[];get buffered(){return this.#n}push(e){if(e.length)for(this.#e.push(e),this.#n+=e.length;this.#n>=4;){let e=this.#i(4,!1),t=e[2]|e[3]<<8;if(this.#n<4+t)break;this.#i(4,!0),this.#r.push({type:e[0],flags:e[1],payload:this.#i(t,!0)})}}peek(){return this.#r[0]}next(){return this.#r.shift()}rest(){let e=[];for(let t of this.#r)e.push(Ar(t.type,t.payload,t.flags));this.#n&&e.push(this.#i(this.#n,!0)),this.#r=[],this.#e=[],this.#t=0,this.#n=0;let t=0;for(let n of e)t+=n.length;if(e.length===1)return e[0].slice();let n=new Uint8Array(t);t=0;for(let r of e)n.set(r,t),t+=r.length;return n}#i(e,t){if(!e)return Tr;let n=this.#e[0],r;if(n.length-this.#t>=e)r=n.subarray(this.#t,this.#t+e),t&&(this.#t+=e,this.#t===n.length&&(this.#e.shift(),this.#t=0));else{r=new Uint8Array(e);let n=0,i=0,a=this.#t;for(;n<e;){let t=this.#e[i],o=Math.min(e-n,t.length-a);r.set(t.subarray(a,a+o),n),n+=o,a+=o,a===t.length&&(i++,a=0)}t&&(this.#e.splice(0,i),this.#t=a)}return t&&(this.#n-=e),r}},zr=class{pid;version;features;exitCode=null;ended;#e;#t;#n;#r;#i=/* @__PURE__ */ new Map;#a;#o;#s=!1;#c=!1;#l=Promise.resolve();#u;constructor(e,t,n,r,i){this.#e=e,this.#t=t,this.#n=n,this.#r=r,this.pid=i.pid,this.version=i.version,this.features=i.features,this.ended=new Promise((e,t)=>{this.#a=e,this.#o=t}),this.ended.catch(()=>{})}get done(){return this.#s}stream(e){let t;return new ReadableStream({start:n=>{t={rc:n,discard:!1,want:!1},this.#i.set(e,t)},pull:()=>(t.want=!0,this.#d()),cancel:()=>{t.discard=t.want=!0,this.#d()}},{highWaterMark:0})}#d(){return this.#c||(this.#c=!0,this.#l=this.#p()),this.#l}#f(){for(let e of this.#i.values())if(e.want)return!0;return!1}async#p(){try{for(;;){let e=!1;for(let t=this.#r.peek();t&&!this.#s;t=this.#r.peek()){let n=this.#i.get(t.type);if(n)this.#r.next(),t.payload.length&&!n.discard&&(n.rc.enqueue(t.payload),n.want=!1,e=!0);else{if(e&&!this.#f())break;this.#r.next(),this.#m(t)}}if(this.#s||!this.#f())break;let t;try{t=await this.#t.read()}catch{this.#h({type:`lost`});break}if(this.#s)break;if(t.done){this.#h({type:`lost`});break}this.#r.push(t.value)}}catch(e){this.#h(new H(`EPROTO`,`kwtty: ${e?.message??e}`,e))}this.#c=!1}#m(e){switch(e.type){case 4:{if(e.payload.length<3)throw Error(`an EXIT frame of ${e.payload.length} bytes`);let[t,n,r]=e.payload;if(t===0)this.#h({type:`exit`,code:n});else if(t===1)this.#h({type:`signal`,signal:n,coreDumped:r===1});else throw Error(`EXIT with how ${t}`);return}case 5:this.#h(new H(`EREMOTE`,`kwtty: ${new TextDecoder().decode(e.payload)}`));return;case 1:throw Error(`a second OPENED`);default:if(e.flags&1)throw Error(`an unknown critical frame (type ${e.type})`)}}#h(e){if(!this.#s){this.#s=!0,!(e instanceof H)&&e.type===`exit`&&(this.exitCode=e.code),e instanceof H?this.#o(e):this.#a(e);for(let t of this.#i.values())try{e instanceof H?t.rc.error(e):t.rc.close()}catch{}this.#e.close()}}send(e){return this.#n.write(e).catch(e=>{throw new H(`EPIPE`,`kwtty: ${this.#s?`the session has ended`:`the connection failed`}`,e)})}sendData(e){let t=typeof e==`string`?(this.#u??=new TextEncoder).encode(e):e;if(this.#s)return Promise.reject(new H(`EPIPE`,`kwtty: the session has ended`));let n=[];for(let e=0;e<t.length;e+=xr)n.push(this.send(Ar(2,t.subarray(e,e+xr))));return Promise.all(n).then(()=>{})}sendSignal(e){let t=e.startsWith(`SIG`)?e.slice(3):e;if(!Cr.includes(t))throw RangeError(`kwtty: unknown signal ${JSON.stringify(e)}`);this.#s||this.send(Ar(6,new TextEncoder().encode(t),1)).catch(()=>{})}async close(){this.#h({type:`closed`}),this.#e.close(),await this.#e.closed}[Symbol.asyncDispose](){return this.close()}};const Br=/* @__PURE__ */ new WeakMap;function Vr(e){let t=e&&Br.get(e);return t?[...t].filter(e=>e.live).map(e=>({id:e.sessionId,pid:e.pid,pts:e.pts,cols:e.cols,rows:e.rows})):[]}var Hr=class extends zr{pts;cols;rows;output;sessionId;live=!0;constructor(e,t,n,r,i,a,o,s){if(super(e,t,n,r,i),this.pts=i.pts,this.cols=a.cols,this.rows=a.rows,this.output=this.stream(2),this.sessionId=s,s!==void 0){let e=Br.get(o);e||Br.set(o,e=/* @__PURE__ */ new Set),e.add(this);let t=()=>{this.live=!1,e.delete(this)};this.ended.then(t,t)}}write(e){return this.sendData(e)}resize(e,t,n,r){let i=Ar(3,Mr({cols:e,rows:t,xpixel:n,ypixel:r}));this.cols=e,this.rows=t,this.done||this.send(i).catch(()=>{})}kill(e=`SIGHUP`){this.sendSignal(e)}},Ur=class extends zr{stdin;stdout;stderr;constructor(e,t,n,r,i){super(e,t,n,r,i),this.stdout=this.stream(2),this.stderr=this.stream(8);let a=()=>this.done?Promise.resolve():this.send(Ar(7)).catch(()=>{});this.stdin=new WritableStream({write:e=>this.sendData(e),close:a,abort:a})}kill(e=`SIGTERM`){this.sendSignal(e)}};function Wr(e,t,n,r,i){return new Promise((a,o)=>{let s=!1,c=()=>{s=!0,u!==void 0&&clearTimeout(u),r?.removeEventListener(`abort`,l)},l=()=>{c(),o(Gr())},u=t===1/0?void 0:setTimeout(()=>{c(),o(n())},Math.max(0,t-performance.now()));r?.aborted?l():r?.addEventListener(`abort`,l),e.then(e=>{s?i?.(e):(c(),a(e))},e=>{s||(c(),o(e))})})}const Gr=()=>new H(`ABORTED`,`kwtty: aborted while opening the session`),Kr=e=>e?.code;async function qr(e,t,n,r,i){let a=!1,o,s=e.onKnock?.(t,()=>{a=!0,o?.()});try{for(;;){if(i?.aborted)throw Gr();let s=n-performance.now();if(s<=0)throw r();a=!1;try{return await Wr(e.connect(t,{timeout:Math.max(1,Math.ceil(s))}),n,r,i,e=>e.reset())}catch(e){if(e instanceof H)throw e;let t=Kr(e);if(t===`ECONNREFUSED`){let e=Math.min(100,n-performance.now());e>0&&!a&&(await Wr(new Promise(t=>{let n=setTimeout(t,e);o=()=>{clearTimeout(n),t()}}),1/0,r,i),o=void 0);continue}throw t===`ETIMEDOUT`?r():t===`ECONNABORTED`?new H(`ECONNABORTED`,`kwtty: the kernel exited`,e):e}}}finally{s?.()}}async function Jr(e,t){for(;;){for(let e=t.next();e;e=t.next()){if(e.type===1){if(e.payload.length<14)throw new H(`EPROTO`,`kwtty: an OPENED frame of ${e.payload.length} bytes`);let t=new DataView(e.payload.buffer,e.payload.byteOffset,e.payload.length),n=t.getUint16(0,!0);if(n<1||n>1)throw new H(`EPROTO`,`kwtty: the guest chose version ${n} (this client speaks 1 to 1)`);return{version:n,features:t.getUint32(2,!0),pid:t.getUint32(6,!0),pts:t.getUint32(10,!0)}}if(e.type===5)throw Or(e.payload);if(e.type===2||e.type===4||e.flags&1)throw new H(`EPROTO`,`kwtty: frame type ${e.type} before OPENED`)}let n;try{n=await e.read()}catch(e){throw new H(`ECONNRESET`,`kwtty: the connection was reset before OPENED`,e)}if(n.done)throw new H(`ECONNRESET`,`kwtty: the guest closed the connection before OPENED`);t.push(n.value)}}async function Yr(e,t,n){let r=Ar(1,t),i=n.port??1022,a=n.timeout??wr,o=n.signal,s=performance.now()+a,c=()=>new H(`ETIMEDOUT`,`kwtty: no terminal server on vsock port ${i} within ${a} ms (is \"kwbox tty serve\" running in the guest?)`),l=await qr(e,i,s,c,o);try{let e=l.readable.getReader(),t=l.writable.getWriter(),n=new Rr;t.write(r).catch(()=>{});let i=Jr(e,n);return i.catch(()=>{}),{conn:l,reader:e,writer:t,parser:n,opened:await Wr(i,s,c,o)}}catch(e){throw l.reset(),e}}const Xr=`user`,Zr=/* @__PURE__ */ new WeakMap;function Qr(e,t){Zr.set(e,{log:t,settled:!1})}async function $r(e,t,n){let r=n.user===void 0?Zr.get(e):void 0;if(!r||r.settled)return Yr(e,t(!1),n);let i=performance.now();try{let i=await Yr(e,t(!0),n);return r.settled=!0,i}catch(a){if(!(a instanceof H&&a.code===`EREMOTE`&&a.message===`kwtty: no user ${Xr}`))throw a;r.settled||(r.settled=!0,r.log(`[host] distro: the image has no account \"${Xr}\", so exec() and spawn() run programs as root; pass user: \"root\" to run as root without this warning, or add the account to the image`));let o=n.timeout??wr;return Yr(e,t(!1),{...n,timeout:Math.max(1,o-(performance.now()-i))})}}async function ei(e,t,n=[],r={}){let i={cols:r.cols??80,rows:r.rows??24,xpixel:r.xpixel,ypixel:r.ypixel},{detachable:a,detachTimeout:o,...s}=r,c=a?{id:ti(),timeout:o}:void 0,l=await $r(e,e=>Nr({...s,...i,file:t,args:n,detach:c,...e?{user:Xr,asDefault:e}:{}}),r),u=c&&l.opened.features&8?c.id:void 0;return new Hr(l.conn,l.reader,l.writer,l.parser,l.opened,i,e,u)}function ti(){let e=crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16)),t=``;for(let n of e)t+=n.toString(16).padStart(2,`0`);return t}async function ni(e,t,n={}){let r=typeof t==`string`?void 0:t,i=typeof t==`string`?t:t.id,a={cols:n.cols??r?.cols??80,rows:n.rows??r?.rows??24,xpixel:n.xpixel,ypixel:n.ypixel},o=Pr({...a,id:i,replay:n.replay??!0}),s;try{s=await Yr(e,o,{port:n.port,timeout:n.timeout,signal:n.signal})}catch(e){if(e instanceof H&&e.code===`EREMOTE`){if(e.message.startsWith(`kwtty: ENOENT:`))throw new H(`ENOENT`,e.message);if(e.message===`kwtty: unknown critical OPEN option`)throw new H(`ENOENT`,`kwtty: the guest's kwtty cannot reattach sessions (it is older than ATTACH)`,e)}throw e}return new Hr(s.conn,s.reader,s.writer,s.parser,s.opened,a,e,i)}async function ri(e,t,n=[],r={}){if(r.detachable)throw RangeError(`kwtty: only a session on a pty can be detachable`);let i=await $r(e,e=>Nr({...r,cols:0,rows:0,file:t,args:n,pipes:!0,...e?{user:Xr,asDefault:e}:{}}),r);return new Ur(i.conn,i.reader,i.writer,i.parser,i.opened)}async function ii(e,t,n=[],r={}){let{input:i,encoding:a=`utf8`,maxBuffer:o=67108864,...s}=r;if(!t)throw RangeError(`kwtty: exec() needs a program (file)`);let c=await ri(e,t,n,s),l=r.signal,u,d=e=>{u||(u=e,c.kill(`KILL`))},f=()=>d(new H(`ABORTED`,`kwtty: exec() was aborted; the program got SIGKILL`));l?.addEventListener(`abort`,f),l?.aborted&&f();let p=async(e,t)=>{let n=e.getReader(),r=[],i=0;for(;;){let{done:e,value:a}=await n.read();if(e)break;u||(i+=a.length,i>o?d(new H(`ENOBUFS`,`kwtty: ${t} went over maxBuffer (${o} bytes); the program got SIGKILL`)):r.push(a))}let a=new Uint8Array(u?0:i);if(!u){let e=0;for(let t of r)a.set(t,e),e+=t.length}return a},m=async()=>{let e=c.stdin.getWriter();i!==void 0&&i.length&&await e.write(i).catch(()=>{}),await e.close().catch(()=>{})};try{let[e,t]=await Promise.all([p(c.stdout,`stdout`),p(c.stderr,`stderr`),m()]),n=await c.ended;if(u)throw u;if(n.type===`exit`||n.type===`signal`){let r=e=>a===`buffer`?e:new TextDecoder().decode(e);return{stdout:r(e),stderr:r(t),exitCode:n.type===`exit`?n.code:null,signal:n.type===`signal`?n.signal:null}}throw new H(`ECONNRESET`,`kwtty: the session was lost before the program exited (did the kernel exit?)`)}catch(e){throw await c.close().catch(()=>{}),u??e}finally{l?.removeEventListener(`abort`,f)}}async function ai(e,t,n={}){let r=Nr({cols:0,rows:0,connect:t}),i;try{i=await Yr(e,r,{port:n.ttyPort,timeout:n.timeout,signal:n.signal})}catch(e){throw e instanceof H&&e.code===`EREMOTE`&&e.message.startsWith(`kwtty: ECONNREFUSED:`)?new H(`ECONNREFUSED`,e.message):e}let{conn:a,reader:o,writer:s,parser:c,opened:l}=i;if(!(l.features&2))throw a.reset(),new H(`EPROTO`,`kwtty: the guest opened a session without the CONNECT feature`);let u=c.rest();u.length||(u=void 0),s.releaseLock();let d=new ReadableStream({pull:async e=>{if(u){e.enqueue(u),u=void 0;return}let t=await o.read();t.done?e.close():e.enqueue(t.value)},cancel:e=>o.cancel(e)},{highWaterMark:0}),f=async()=>{a.close(),await a.closed};return{port:t,readable:d,writable:a.writable,closed:a.closed,close:f,[Symbol.asyncDispose]:f}}const oi=e=>new H(`ENODEV`,`${e} needs the vsock device, which this instance has not: it was created with vsock: false (or vsock.raw)`);function si(e,t,n,r){if(!e)return Promise.reject(oi(`spawn()`));if(r?.pty===!1){let{pty:i,...a}=r;return ri(e,t,n,a)}return ei(e,t,n,r)}function ci(e,t,n){return e?ni(e,t,n):Promise.reject(oi(`attach()`))}function li(e,t,n,r){return e?ii(e,t,n,r):Promise.reject(oi(`exec()`))}function ui(e,t,n){return e?ai(e,t,n):Promise.reject(oi(`connect()`))}const di=65536,fi=/* @__PURE__ */ new Set([204,205,304]),pi=/* @__PURE__ */ new Set([`connection`,`keep-alive`,`proxy-connection`,`transfer-encoding`,`content-length`,`upgrade`,`te`,`trailer`]),mi=/* @__PURE__ */ new Set([`connection`,`keep-alive`,`proxy-connection`,`transfer-encoding`,`trailer`,`upgrade`]),hi=/^[!#$%&'*+\\-.^_`|~0-9A-Za-z]+$/,gi=/^[\\t\\x20-\\x7e\\x80-\\xff]*$/,_i=/* @__PURE__ */ new Uint8Array,vi=()=>{},yi=e=>/* @__PURE__ */ TypeError(`fetchOver: malformed response: ${e}`);function bi(e){let t=``;for(let n=0;n<e.length;n+=8192)t+=String.fromCharCode(...e.subarray(n,n+8192));return t}function xi(e){let t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n);return t}function Si(e,t){let n=new Uint8Array(e.length+t.length);return n.set(e),n.set(t,e.length),n}var Ci=class{#e;#t=_i;eof=!1;lineBytes=0;constructor(e){this.#e=e}get buffered(){return this.#t.length}async more(){for(;!this.eof;){let{done:e,value:t}=await this.#e.read();if(e){this.eof=!0;break}if(t.length)return this.#t=this.#t.length?Si(this.#t,t):t,!0}return!1}take(e){let t=this.#t;return e>=t.length?(this.#t=_i,t):(this.#t=t.subarray(e),t.subarray(0,e))}async readLine(e){let t=0;for(;;){let n=this.#t.indexOf(10,t);if(n>e||n<0&&this.#t.length>e)throw TypeError(`fetchOver: response header block over ${di} bytes, or a line too long`);if(n>=0){let e=this.take(n+1);this.lineBytes+=e.length;let t=e.length>=2&&e[e.length-2]===13?e.length-2:e.length-1;return bi(e.subarray(0,t))}if(t=this.#t.length,!await this.more())return null}}};async function wi(e){let t=()=>di-e.lineBytes,n=await e.readLine(t());for(;n===``;)n=await e.readLine(t());if(n===null)throw TypeError(`fetchOver: the connection closed before a response`);let r=/^HTTP\\/1\\.[01] ([1-9]\\d\\d)(?: (.*))?$/.exec(n);if(!r)throw yi(`status line ${JSON.stringify(n.slice(0,80))}`);let i=Number(r[1]),a=r[2]??``,o={status:i,statusText:gi.test(a)?a:``,headers:[]};for(;;){if(n=await e.readLine(t()),n===null)throw TypeError(`fetchOver: the connection closed inside the response headers`);if(n===``)return o;let r=n.indexOf(`:`),i=r>0?n.slice(0,r):``;if(!hi.test(i))throw yi(`header line ${JSON.stringify(n.slice(0,80))}`);o.headers.push([i.toLowerCase(),n.slice(r+1).replace(/^[\\t ]+|[\\t ]+$/g,``)])}}function Ti(e){return typeof e==`string`||e instanceof ArrayBuffer||ArrayBuffer.isView(e)||e instanceof URLSearchParams||typeof Blob<`u`&&e instanceof Blob||typeof FormData<`u`&&e instanceof FormData}function Ei(e,t,n){if(e===`HEAD`||fi.has(t))return{kind:`none`};let r=n.filter(([e])=>e===`transfer-encoding`).map(([,e])=>e).join(`,`);if(r){let e=r.split(`,`).map(e=>e.trim().toLowerCase()).filter(Boolean);return e[e.length-1]===`chunked`?{kind:`chunked`}:{kind:`eof`}}let i=n.filter(([e])=>e===`content-length`).flatMap(([,e])=>e.split(`,`).map(e=>e.trim()));if(i.length){if(!i.every(e=>/^\\d{1,15}$/.test(e)&&e===i[0]))throw yi(`Content-Length ${JSON.stringify(i.join(`, `))}`);return{kind:`length`,length:Number(i[0])}}return{kind:`eof`}}function Di(e){return e.reason??new DOMException(`This operation was aborted`,`AbortError`)}async function Oi(e,t,n){let r=n?.body!=null&&!Ti(n.body),i=new Request(t,r&&!(`duplex`in n)?{...n,duplex:`half`}:n),a=new URL(i.url);if(a.protocol!==`http:`)throw TypeError(`fetchOver: only http: URLs are supported, not ${a.protocol}`);let o=a.port?Number(a.port):80,s=i.method,c=i.signal;if(c.aborted)throw Di(c);let l=null,u=null;i.body&&(r?u=i.body:l=new Uint8Array(await i.arrayBuffer()));let d=`${s} ${a.pathname}${a.search} HTTP/1.1\\r\\nHost: ${i.headers.get(`host`)??a.host}\\r\\n`;for(let[e,t]of i.headers)e===`host`||pi.has(e)||(d+=`${e}: ${t}\\r\\n`);i.headers.has(`accept-encoding`)||(d+=`Accept-Encoding: identity\\r\n`),u?d+=`Transfer-Encoding: chunked\\r\n`:l?d+=`Content-Length: ${l.length}\\r\\n`:(s===`POST`||s===`PUT`||s===`PATCH`)&&(d+=`Content-Length: 0\\r\n`),d+=`Connection: close\\r\n\\r\n`;let f=xi(d);if(c.aborted)throw Di(c);let p=vi,m=new Promise((e,t)=>{p=()=>t(Di(c)),c.addEventListener(`abort`,p,{once:!0})}),h=e(o,{signal:c}),g;try{g=await Promise.race([h,m])}catch(e){throw h.then(t=>{t.writable.abort(e).catch(vi),t.readable.cancel(e).catch(vi)},vi),e}finally{c.removeEventListener(`abort`,p)}let _=g.writable.getWriter(),v=g.readable.getReader(),y=new Ci(v),b,x=!1,S=!1,C,w=vi,T=e=>{x||(x=!0,c.removeEventListener(`abort`,ee),C?.cancel(e).catch(vi),e===void 0&&S?_.close().catch(vi):_.abort(e).catch(vi),v.cancel(e).catch(vi))},E=e=>{x||(b??=e,w(e),T(e))},ee=()=>E(Di(c));c.addEventListener(`abort`,ee,{once:!0}),(async()=>{try{if(l&&l.length<=65536?await _.write(Si(f,l)):(await _.write(f),l&&await _.write(l)),u){for(C=u.getReader(),x&&C.cancel(b).catch(vi);;){let e;try{e=await C.read()}catch(e){E(e);return}if(e.done)break;if(!e.value.length)continue;let t=xi(`${e.value.length.toString(16)}\\r\\n`),n=new Uint8Array(t.length+e.value.length+2);n.set(t),n.set(e.value,t.length),n.set([13,10],n.length-2),await _.write(n)}await _.write(xi(`0\\r\n\\r\n`))}S=!0}catch{}})();let D,O;try{for(;;){if(D=await wi(y),D.status===101)throw TypeError(`fetchOver: 101 Switching Protocols (an upgrade) is not supported`);if(D.status>=200)break}if(D.status>599)throw yi(`status ${D.status}`);O=Ei(s,D.status,D.headers)}catch(e){throw E(e),b}if(x)throw b;let k=new Headers,te=new Set(D.headers.filter(([e])=>e===`connection`).flatMap(([,e])=>e.split(`,`).map(e=>e.trim().toLowerCase())));try{for(let[e,t]of D.headers)mi.has(e)||te.has(e)||(e!==`content-length`||O.kind===`length`)&&k.append(e,t)}catch{let e=yi(`a header value Headers does not accept`);throw E(e),e}if(O.kind===`none`)return T(),new Response(null,{status:D.status,statusText:D.statusText,headers:k});let A=O.kind===`length`?O.length:0,j=`size`,M,N=()=>/* @__PURE__ */ TypeError(`fetchOver: the connection closed before the end of the response body`),P=()=>{T();try{M.close()}catch{}},F=async()=>{for(;;){if(x)return;switch(O.kind){case`eof`:return!y.buffered&&!await y.more()?P():M.enqueue(y.take(1/0));case`length`:if(!A)return P();if(!y.buffered&&!await y.more())throw N();{let e=y.take(A);A-=e.length,M.enqueue(e)}A||P();return;case`chunked`:if(j===`size`){let e=await y.readLine(4096);if(e===null)throw N();let t=/^([0-9a-fA-F]{1,13})[\\t ]*(?:;.*)?$/.exec(e);if(!t)throw yi(`chunk size line ${JSON.stringify(e.slice(0,80))}`);A=parseInt(t[1],16),j=A?`data`:`trailers`;continue}if(j===`data`){if(!y.buffered&&!await y.more())throw N();let e=y.take(A);return A-=e.length,A||(j=`crlf`),M.enqueue(e)}if(j===`crlf`){let e=await y.readLine(2);if(e===null)throw N();if(e!==``)throw yi(`no CRLF after a chunk`);j=`size`;continue}{let e=await y.readLine(di);if(e===null||e===``)return P();continue}}}},I=new ReadableStream({start:e=>{M=e,w=t=>{try{e.error(t)}catch{}}},pull:async()=>{try{await F()}catch(e){E(e)}},cancel:e=>{w=vi,T(e??new DOMException(`The response body was cancelled`,`AbortError`))}},{highWaterMark:0});return new Response(I,{status:D.status,statusText:D.statusText,headers:k})}const ki={EPERM:1,ENOENT:2,EINTR:4,EIO:5,ENXIO:6,E2BIG:7,ENOEXEC:8,EBADF:9,EAGAIN:11,EWOULDBLOCK:11,ENOMEM:12,EACCES:13,EFAULT:14,EBUSY:16,EEXIST:17,EXDEV:18,ENODEV:19,ENOTDIR:20,EISDIR:21,EINVAL:22,ENFILE:23,EMFILE:24,ENOTTY:25,ETXTBSY:26,EFBIG:27,ENOSPC:28,ESPIPE:29,EROFS:30,EMLINK:31,EPIPE:32,ERANGE:34,EDEADLK:35,ENAMETOOLONG:36,ENOLCK:37,ENOSYS:38,ENOTEMPTY:39,ELOOP:40,ENODATA:61,EPROTO:71,EOVERFLOW:75,EILSEQ:84,EOPNOTSUPP:95,ENOTSUP:95,ECONNABORTED:103,ECONNRESET:104,ENOTCONN:107,ETIMEDOUT:110,ESTALE:116,EDQUOT:122,ECANCELED:125};var U=class extends Error{code;errno;constructor(e,t){super(t===void 0||t===e?e:`${e}: ${t}`),this.name=`FsError`,this.code=e,this.errno=ki[e]??ki.EIO}};const Ai=1e3,ji=131072,Mi=`9P2000.L`,Ni=1024;function Pi(e){if(e instanceof U)return e.errno;let t=e?.code;return typeof t==`string`&&ki[t]||0}function Fi(e,t=()=>{}){return new ea(e,t)}const Ii=new TextEncoder,Li=new TextDecoder,Ri=new TextDecoder(`utf-8`,{fatal:!0});var W=class{buf;dv;n=7;constructor(e=64){this.buf=new Uint8Array(Math.max(e,7)),this.dv=new DataView(this.buf.buffer)}room(e){if(this.n+e<=this.buf.length)return;let t=new Uint8Array(Math.max(this.buf.length*2,this.n+e));t.set(this.buf.subarray(0,this.n)),this.buf=t,this.dv=new DataView(t.buffer)}u8(e){return this.room(1),this.dv.setUint8(this.n,e),this.n+=1,this}u16(e){return this.room(2),this.dv.setUint16(this.n,e,!0),this.n+=2,this}u32(e){return this.room(4),this.dv.setUint32(this.n,e>>>0,!0),this.n+=4,this}u64(e){return this.room(8),this.dv.setBigUint64(this.n,typeof e==`bigint`?BigInt.asUintN(64,e):BigInt(Math.max(0,Math.floor(e))),!0),this.n+=8,this}str(e){let t=Ii.encode(e);return this.u16(t.length),this.bytes(t)}bytes(e){return this.room(e.length),this.buf.set(e,this.n),this.n+=e.length,this}qid(e){return this.u8(e.type).u32(e.version).u64(e.path)}finish(e,t){return this.dv.setUint32(0,this.n,!0),this.dv.setUint8(4,e),this.dv.setUint16(5,t,!0),this.buf.subarray(0,this.n)}},zi=class{at=7;dv;buf;constructor(e){this.buf=e,this.dv=new DataView(e.buffer,e.byteOffset,e.byteLength)}u8(){let e=this.dv.getUint8(this.at);return this.at+=1,e}u16(){let e=this.dv.getUint16(this.at,!0);return this.at+=2,e}u32(){let e=this.dv.getUint32(this.at,!0);return this.at+=4,e}u64(){let e=this.dv.getBigUint64(this.at,!0);return this.at+=8,Number(e)}str(){return Li.decode(this.bytes(this.u16()))}name(){try{return Ri.decode(this.bytes(this.u16()))}catch(e){throw e instanceof U?e:new U(`EILSEQ`,`a name that is not UTF-8`)}}bytes(e){if(this.at+e>this.buf.length)throw new U(`EPROTO`,`a message shorter than its fields`);let t=this.buf.subarray(this.at,this.at+e);return this.at+=e,t}};const Bi=e=>e[4],Vi=e=>e[5]|e[6]<<8,Hi=(e,t)=>new W(11).u32(t).finish(7,e);var Ui=class{#e=[];#t=0;#n=0;maxSize;constructor(e){this.maxSize=e}get buffered(){return this.#n}push(e){e.length&&(this.#e.push(e),this.#n+=e.length)}next(){if(this.#n<4)return;let e=0;for(let t=0,n=0,r=this.#t;t<4;){let i=this.#e[n];r>=i.length?(n++,r=0):e|=i[r++]<<8*t++}if(e>>>=0,e<7||e>this.maxSize)throw Error(`a 9p message of ${e} bytes (at most ${this.maxSize})`);if(this.#n<e)return;let t=this.#e[0],n;if(t.length-this.#t>=e)n=t.subarray(this.#t,this.#t+e),this.#t+=e;else{n=new Uint8Array(e);for(let t=0;t<e;){let r=this.#e[0],i=Math.min(e-t,r.length-this.#t);n.set(r.subarray(this.#t,this.#t+i),t),t+=i,this.#t+=i,this.#t===r.length&&(this.#e.shift(),this.#t=0)}}return this.#e.length&&this.#t===this.#e[0].length&&(this.#e.shift(),this.#t=0),this.#n-=e,n}};function Wi(e,t){return e===`/`?`/${t}`:`${e}/${t}`}function Gi(e){let t=e.lastIndexOf(`/`);return t<=0?`/`:e.slice(0,t)}function Ki(e){if(!e||e===`.`||e===`..`||e.includes(`/`)||e.includes(`\\0`))throw new U(`EINVAL`,`bad name ${JSON.stringify(e)}`);if(Ii.encode(e).length>255)throw new U(`ENAMETOOLONG`)}function qi(e,t){return t===`/`||e===t||e.startsWith(t)&&e[t.length]===`/`}function Ji(e,t,n){if(t!==void 0&&e!==`/`)return n!==void 0&&n!==0&&n!==0n?BigInt.asUintN(64,BigInt(n)<<40n^BigInt(t)):t;let r=2166136261,i=84696351;for(let t=0;t<e.length;t++){let n=e.charCodeAt(t);r=Math.imul(r^n,16777619),i=Math.imul(i^n,16777619)^i>>>15}return 1n<<63n|BigInt(r>>>1|1073741824)<<32n|BigInt(i>>>0)}const Yi=e=>e===`dir`?128:e===`symlink`?2:0;function Xi(e,t,n){let r=t.version;return r===void 0&&(r=(Math.floor((t.mtimeMs??0)*1e3)%4294967296^Math.imul((t.size??0)%4294967296,2654435761))>>>0||1),{type:Yi(t.type),version:r>>>0,path:Ji(e,n?void 0:t.ino,t.dev)}}const Zi={8:`statfs`,12:`lopen`,14:`lcreate`,16:`symlink`,18:`mknod`,20:`rename`,22:`readlink`,24:`getattr`,26:`setattr`,40:`readdir`,50:`fsync`,70:`link`,72:`mkdir`,74:`renameat`,76:`unlinkat`,104:`attach`,110:`walk`,116:`read`,118:`write`,120:`clunk`,122:`remove`},Qi=/* @__PURE__ */ new Set([14,16,18,20,26,32,70,72,74,76,118]);var $i=class{name;fs;readOnly;timeout;byPath;stats={requests:0,errors:0,bytesRead:0,bytesWritten:0};conn;connected=!1;onConnection;server;removed=!1;constructor(e,t,n,r){this.server=e,this.name=t,this.fs=n,this.readOnly=!!r.readOnly,this.timeout=r.timeout??3e4,this.byPath=r.inodes===`path`}opened(e,t){if(t)this.conn=e;else if(this.conn!==e||!this.connected)return;this.connected=t;try{this.onConnection?.(t)}catch(e){this.server.log(`[9p] ${this.name}: onConnection threw: ${st(e)}`)}}remove(){this.removed||(this.removed=!0,this.onConnection=void 0,this.server.forget(this),this.connected&&this.conn.reset())}},ea=class{log;#e;#t=/* @__PURE__ */ new Map;#n=/* @__PURE__ */ new Map;#r=/* @__PURE__ */ new Set;next=1;#i=!1;constructor(e,t){this.log=t,this.#e=e.listen(564,e=>{let t=new ta(this,e);this.#r.add(t),t.run().finally(()=>this.#r.delete(t))})}add(e,t={}){if(this.#i)throw new U(`ECONNABORTED`,`the 9p server is closed`);let n=new $i(this,`fs${this.next++}`,e,t);return this.#t.set(n.name,n),this.#n.set(e,(this.#n.get(e)??0)+1),n}exportBusy(e){let t=e;return t.removed||!t.connected||!t.conn?`not attached`:t.conn.busy()}saveExport(e){let t=e;return{name:t.name,...t.conn.save()}}async restoreExport(e,t,n,r){if(this.#i)throw new U(`ECONNABORTED`,`the 9p server is closed`);if(this.#t.has(n.name))throw new U(`EEXIST`,`export ${n.name} exists`);let i=new $i(this,n.name,e,t);this.#t.set(i.name,i),this.#n.set(e,(this.#n.get(e)??0)+1);let a=/^fs(\\d+)$/.exec(n.name);a&&(this.next=Math.max(this.next,Number(a[1])+1));let o=new la(i,Math.max(4096,Math.min(n.msize,ji)));await o.restore(n.fids);let s=new ta(this,r,o);return this.#r.add(s),i.opened(s,!0),s.run().finally(()=>this.#r.delete(s)),i}get(e){return this.#t.get(e)}forget(e){if(this.#t.get(e.name)!==e)return;this.#t.delete(e.name);let t=(this.#n.get(e.fs)??1)-1;t>0?this.#n.set(e.fs,t):(this.#n.delete(e.fs),Promise.resolve().then(()=>e.fs.close?.()).catch(e=>this.log(`[9p] close: ${e?.message??e}`)))}close(){if(!this.#i){this.#i=!0,this.#e.close();for(let e of[...this.#t.values()])e.remove();for(let e of[...this.#r])e.reset()}}},ta=class{#e;#t;#n;#r;#i;#a;#o=[];#s=0;#c;#l=!1;#u=!1;constructor(e,t,n){this.#e=e,this.#t=t,this.#n=t.writable.getWriter(),this.#i=n?.msize??ji,this.#r=new Ui(ji),this.#a=n,t.closed.then(()=>{this.#u=!0})}busy(){if(this.#l||this.#u)return`its connection ended`;if(this.#s||this.#o.length||this.#r.buffered||this.#a?.busy)return`a request in flight`;let e=Cn(this.#t);return typeof e==`string`?`its connection: ${e}`:void 0}save(){let e=Cn(this.#t);if(typeof e==`string`||!this.#a)throw Error(`9p: cannot save the connection (${e})`);return{conn:e,msize:this.#a.msize,fids:this.#a.save()}}reset(){this.#t.reset()}async run(){let e=this.#t.readable.getReader();try{for(;;){for(;this.#o.length>=16&&!this.#u;)await Promise.race([new Promise(e=>this.#c=e),this.#t.closed]);if(this.#u)break;let t;try{t=await e.read()}catch{break}if(t.done||this.#l)break;this.#r.push(t.value);for(let e=this.#r.next();e;e=this.#r.next())this.#f(e)}}catch(e){this.#e.log(`[9p] ${this.#a?.exp.name??`connection`}: ${e?.message??e}; resetting`),this.#t.reset()}finally{this.#l=!0;try{e.releaseLock()}catch{}this.#t.close(),this.#o=[],this.#a?.destroy(),this.#a?.exp.opened(this,!1)}}#d(e){if(this.#l)return;let t=this.#a?.exp.stats;if(t){let n=Bi(e);n===7?t.errors++:n===117&&(t.bytesRead+=e.length-7-4)}this.#n.write(e).catch(()=>{})}#f(e){let t=Bi(e),n=Vi(e),r=this.#a;if(r&&r.exp.stats.requests++,t===108){let t=e.length>=9?e[7]|e[8]<<8:-1,i=this.#o.findIndex(e=>e.tag===t);i>=0&&this.#o.splice(i,1),i<0&&r&&r.flush(t),this.#d(new W(7).finish(109,n)),this.#p()}else if(!r&&t===100)try{let t=new zi(e);this.#i=Math.max(4096,Math.min(t.u32(),ji));let r=t.str();this.#d(new W(32).u32(this.#i).str(r.startsWith(Mi)?Mi:`unknown`).finish(101,n))}catch{this.#d(Hi(n,ki.EPROTO))}else{if(!r&&t===104){let t;try{let n=new zi(e);n.u32(),n.u32(),n.str(),t=this.#e.get(n.str())}catch{}if(!t||t.removed){this.#e.log(`[9p] attach to a file system that is not served`),this.#d(Hi(n,ki.ENOENT));return}if(t.conn){this.#e.log(`[9p] ${t.name}: attach from a second connection refused`),this.#d(Hi(n,ki.EBUSY));return}this.#a=new la(t,this.#i),t.opened(this,!0),t.stats.requests++}else if(!r){this.#d(Hi(n,t===102?ki.EOPNOTSUPP:ki.EBADF));return}this.#o.push({frame:e,tag:n}),this.#p()}}#p(){for(;this.#a&&this.#s<16&&this.#o.length;){let e=this.#o.shift();this.#s++,this.#a.call(e.frame).then(e=>{e&&this.#d(e)}).finally(()=>{this.#s--,this.#p()})}if(this.#o.length<16){let e=this.#c;this.#c=void 0,e?.()}}};function na(e){return e?.type===`dir`&&e.ino!==void 0&&e.ino!==0&&e.ino!==0n?`${e.dev??0}:${e.ino}`:``}function ra(e){if(e.stale)throw new U(`ESTALE`,`${e.path}: the file open before the snapshot is gone`);return e.file}const ia=e=>e===void 0?void 0:String(e),aa=e=>e===void 0?void 0:BigInt(e),oa=/* @__PURE__ */ new Set([110,12,14,72,16,70,22,24,26,40,122,76,20,74]),sa=/* @__PURE__ */ new Set([122,76,20,74]);var ca=class{#e=0;#t=!1;#n=[];enter(e,t){return!this.#n.length&&!this.#t&&!(e&&this.#e)?(e?this.#t=!0:this.#e++,!0):new Promise(n=>{let r={alone:e,go:n};this.#n.push(r),t.cancel=()=>{t.cancel=void 0;let e=this.#n.indexOf(r);e<0||(this.#n.splice(e,1),n(!1),this.#r())}})}leave(e){e?this.#t=!1:this.#e--,this.#r()}#r(){for(let e=this.#n[0];e&&!this.#t&&!(e.alone&&this.#e);e=this.#n[0])this.#n.shift(),e.alone?this.#t=!0:this.#e++,e.go(!0)}},la=class{exp;#e;#t=/* @__PURE__ */ new Map;#n;#r=/* @__PURE__ */ new Map;#i=new ca;#a=!1;constructor(e,t){this.exp=e,this.#e=e.fs,this.#n=t}get msize(){return this.#n}get busy(){return this.#r.size>0}save(){return[...this.#t].map(([e,t])=>({fid:e,path:t.path,type:t.type,...t.file&&t.open&&!t.orphan?{open:{read:t.open.read,write:t.open.write,append:t.open.append,ino:String(t.open.ino)}}:{},...t.file&&(t.orphan||!t.open)||t.stale?{orphan:!0}:{},...t.pathGone?{gone:!0}:{},...t.dir?{dir:t.dir.map(e=>({name:e.name,type:e.type,ino:ia(e.ino),dev:ia(e.dev)}))}:{}}))}async restore(e){let t=/* @__PURE__ */ new Map,n=e=>{let n=t.get(e);return n||t.set(e,n=(async()=>this.#e.getattr(e))().then(e=>e.type===`dir`?na(e):void 0,()=>void 0)),n},r=async e=>{let t=[`/`],r=e.type===`dir`?e.path.length:e.path.lastIndexOf(`/`);for(let n=e.path.indexOf(`/`,1);n>0&&n<r;n=e.path.indexOf(`/`,n+1))t.push(e.path.slice(0,n));r>0&&e.path!==`/`&&t.push(e.path.slice(0,r));let i=await Promise.all(t.map(n));return i.every(e=>e!==void 0)?i:void 0};await Promise.all(e.map(async e=>{let t={path:e.path,type:e.type,chain:Promise.resolve(),ids:[],...e.dir?{dir:e.dir.map(e=>({name:e.name,type:e.type,ino:aa(e.ino),dev:aa(e.dev)}))}:{}};if(this.#t.set(e.fid,t),e.orphan&&(t.stale=!0),e.gone)t.pathGone=!0;else{let n=this.exp.timeout,i,a=await(n>0?Promise.race([r(e),new Promise(e=>i=setTimeout(()=>e(void 0),n))]):r(e));clearTimeout(i),a?t.ids=a:t.pathGone=!0}if(e.open&&t.pathGone&&(t.stale=!0),!e.open||t.pathGone)return;let n=e.open,i,a=!1,o;try{let r=this.exp.timeout,s=(async()=>{let t=await this.#e.open(e.path,{read:n.read,write:n.write,truncate:!1,append:n.append});if(a)return await t.close?.(),!1;i=t;let r=t.getattr?await t.getattr():await this.#e.getattr(e.path);return r.type===`file`&&String(Ji(e.path,this.exp.byPath?void 0:r.ino,r.dev))===n.ino&&(!n.write||!!t.write)})();if(await(r>0?Promise.race([s,new Promise(e=>o=setTimeout(()=>e(!1),r))]):s)){t.file=i,t.open={read:n.read,write:n.write,append:n.append,ino:BigInt(n.ino)};return}}catch{}finally{clearTimeout(o)}a=!0,t.stale=!0,i&&Promise.resolve(i.close?.()).catch(()=>{})}))}#o(e){for(let t of this.#t.values())t.file&&t.path===e&&(t.orphan=!0)}#s(e,t=``){for(let n of this.#t.values())(qi(n.path,e)||t&&n.ids.includes(t))&&(n.pathGone=!0)}async#c(e,t){let n=this.#g(`remove`),r=na(await this.#e.getattr(e));await n(e,t),this.#o(e),this.#s(e,r)}#l(e){if(e.pathGone)throw new U(`ESTALE`,`${e.path}: the directory it named is gone`)}#u(e){this.exp.server.log(`[9p] ${this.exp.name}: ${e}`)}destroy(){if(!this.#a){this.#a=!0;for(let e of this.#r.values())e.dead=!0,clearTimeout(e.timer),e.cancel?.(),e.resolve(null);this.#r.clear();for(let e of this.#t.values())this.#d(e);this.#t.clear()}}flush(e){let t=this.#r.get(e);t&&(t.dead=!0,clearTimeout(t.timer),this.#r.delete(e),t.cancel?.(),t.resolve(null))}#d(e){let t=e.file;e.file=void 0,e.open=void 0,t?.close&&this.#h(e,()=>t.close()).catch(e=>this.#f(`close`,e))}#f(e,t){let n=Pi(t);return n||this.#u(`${e}: ${st(t)}`),n||ki.EIO}call(e){let t=Bi(e),n=Vi(e);return this.#a?Promise.resolve(null):new Promise(r=>{let i={dead:!1,resolve:r};this.#r.set(n,i);let a=this.exp.timeout;a>0&&(i.timer=setTimeout(()=>{i.dead||(i.dead=!0,this.#r.delete(n),i.cancel?.(),this.#u(`${Zi[t]??t}: the handler did not answer within ${a} ms; the guest gets ETIMEDOUT`),r(Hi(n,ki.ETIMEDOUT)))},a));let o;try{o=this.#y(t,new zi(e),i)}catch(e){o=Promise.reject(e)}o.then(e=>e.finish(t+1,n),e=>Hi(n,this.#f(Zi[t]??String(t),e))).then(e=>{clearTimeout(i.timer),this.#r.get(n)===i&&this.#r.delete(n),i.dead||r(e)})})}#p(e){let t=this.#t.get(e);if(!t)throw new U(`EBADF`,`unknown fid ${e}`);return t}#m(e){let t=this.#p(e);if(this.#l(t),t.type!==`dir`)throw new U(`ENOTDIR`);return t}#h(e,t){let n=e.chain.then(t),r=this.exp.timeout,i;return e.chain=(r>0?Promise.race([n,new Promise(e=>i=setTimeout(e,r))]):n).catch(()=>{}).finally(()=>clearTimeout(i)),n}#g(e,t=`EROFS`){let n=this.#e[e];if(typeof n!=`function`)throw new U(t);return n.bind(this.#e)}async#_(e,t,n,r){let i=await n;if(t.dead||r&&!i.write){if(await i.close?.(),!t.dead)throw new U(`EACCES`,`${e.path}: not writable`)}else e.file&&this.#d(e),e.file=i;return i}#v(e,t,n,r){let i=e.split(`/`).length-1;for(let a of this.#t.values())qi(a.path,e)?(a.path=t+a.path.slice(e.length),a.ids=[...r,...a.ids.slice(i)]):n&&a.ids.includes(n)&&(a.pathGone=!0)}async#y(e,t,n){if(!oa.has(e))return this.#b(e,t,n);let r=sa.has(e),i=this.#i.enter(r,n);if(i!==!0&&!await i)throw new U(`EINTR`);n.cancel=void 0;try{return await this.#b(e,t,n)}finally{this.#i.leave(r)}}async#b(e,t,n){let r=this.#e;if(this.exp.readOnly){let n=e===12?new DataView(t.buf.buffer,t.buf.byteOffset).getUint32(11,!0):0;if(Qi.has(e)||e===12&&(n&3||n&512))throw new U(`EROFS`);if(e===122){let e=t.u32(),n=this.#p(e);throw this.#t.delete(e),this.#d(n),new U(`EROFS`)}}switch(e){case 100:{let e=t.u32(),n=t.str();this.#n=Math.max(4096,Math.min(e,this.#n));for(let e of this.#t.values())this.#d(e);return this.#t.clear(),new W(32).u32(this.#n).str(n.startsWith(Mi)?Mi:`unknown`)}case 102:throw new U(`EOPNOTSUPP`);case 104:{let e=t.u32();if(t.u32(),t.str(),t.str()!==this.exp.name)throw new U(`ENOENT`,`an attach to another file system on this connection`);let i=await r.getattr(`/`);if(i.type!==`dir`)throw new U(`ENOTDIR`,`the file system's root is not a directory`);return n.dead||this.#t.set(e,{path:`/`,type:`dir`,chain:Promise.resolve(),ids:[na(i)]}),new W(20).qid(Xi(`/`,i,this.exp.byPath))}case 110:{let e=t.u32(),i=t.u32(),a=t.u16(),o=this.#p(e);this.#l(o);let s=o.path,c=o.type,l=[...o.ids],u=[];for(let e=0;e<a;e++){let n;try{let e=t.name();if(c!==`dir`)throw new U(`ENOTDIR`);let i=e===`..`?Gi(s):(Ki(e),Wi(s,e));n=await r.getattr(i),e===`..`?s!==`/`&&l.pop():n.type===`dir`&&l.push(na(n)),s=i}catch(t){if(e===0)throw t;break}u.push(Xi(s,n,this.exp.byPath)),c=n.type}if(u.length===a&&!n.dead){let e=this.#t.get(i);e&&this.#d(e),this.#t.set(i,{path:s,type:c,chain:e?.chain??Promise.resolve(),ids:l})}let d=new W(9+13*u.length).u16(u.length);for(let e of u)d.qid(e);return d}case 120:case 122:{let n=t.u32(),r=this.#p(n);this.#t.delete(n);let i=r.file;if(r.file=void 0,await this.#h(r,()=>i?.close?.()),e===122){if(r.path===`/`)throw new U(`EBUSY`);this.#l(r),await this.#c(r.path,r.type===`dir`)}return new W(7)}case 8:{this.#p(t.u32());let e=await r.statfs?.()??{};return new W(67).u32(16914839).u32(e.bsize??4096).u64(e.blocks??0).u64(e.bfree??0).u64(e.bavail??e.bfree??0).u64(e.files??0).u64(e.ffree??0).u64(0).u32(e.namelen??255)}case 12:{let e=this.#p(t.u32());this.#l(e);let i=t.u32(),a=!!(i&3),o=await r.getattr(e.path);if(o.type===`dir`!=(e.type===`dir`))throw new U(`ESTALE`,`${e.path}: ${o.type===`dir`?`a directory now`:`no longer a directory`}`);if(e.type=o.type,o.type===`file`){let t=!!(i&512),s=(i&3)!=1,c=!!(i&Ni),l=await this.#_(e,n,r.open(e.path,{read:s,write:a,truncate:t,append:c}),a);t&&(o=await l.getattr?.()??await r.getattr(e.path)),!n.dead&&e.file===l&&(e.open={read:s,write:a,append:c,ino:Ji(e.path,this.exp.byPath?void 0:o.ino,o.dev)})}return e.dir=void 0,new W(24).qid(Xi(e.path,o,this.exp.byPath)).u32(0)}case 14:{let e=this.#m(t.u32()),i=t.name(),a=t.u32(),o=t.u32();Ki(i);let s=Wi(e.path,i),c,l={read:!0,write:!0,append:!1};try{c=await this.#_(e,n,this.#g(`create`)(s,o&4095),!1)}catch(t){if(a&128||t?.code!==`EEXIST`)throw t;let i=await r.getattr(s);if(i.type!==`file`)throw new U(i.type===`dir`?`EISDIR`:`EEXIST`);l={read:(a&3)!=1,write:!0,append:!!(a&Ni)},c=await this.#_(e,n,r.open(s,{...l,truncate:!!(a&512)}),!0)}let u=await c.getattr?.()??await r.getattr(s);return n.dead||(e.path=s,e.type=`file`,e.file===c&&(e.open={...l,ino:Ji(s,this.exp.byPath?void 0:u.ino,u.dev)})),new W(24).qid(Xi(s,u,this.exp.byPath)).u32(0)}case 72:case 16:{let n=this.#m(t.u32()),i=t.name();Ki(i);let a=Wi(n.path,i);return e===72?await this.#g(`mkdir`)(a,t.u32()&4095):await this.#g(`symlink`,`EOPNOTSUPP`)(a,t.name()),new W(20).qid(Xi(a,await r.getattr(a),this.exp.byPath))}case 70:{let e=this.#m(t.u32()),n=this.#p(t.u32()),r=t.name();if(Ki(r),n.stale)throw new U(`ESTALE`,`${n.path}: the file open before the snapshot is gone`);if(this.#l(n),n.type!==`file`)throw new U(`EPERM`,`a hard link to a ${n.type}`);return await this.#g(`link`,`EPERM`)(n.path,Wi(e.path,r)),new W(7)}case 18:throw new U(`EOPNOTSUPP`);case 76:{let e=this.#m(t.u32()),n=t.name(),r=t.u32();return Ki(n),await this.#c(Wi(e.path,n),!!(r&512)),new W(7)}case 74:case 20:{let n,i,a;if(e===74){let e=this.#m(t.u32()),r=t.name(),o=this.#m(t.u32()),s=t.name();Ki(r),Ki(s),n=Wi(e.path,r),i=Wi(o.path,s),a=[...o.ids]}else{let e=this.#p(t.u32()),r=this.#m(t.u32()),o=t.name();Ki(o),this.#l(e),n=e.path,i=Wi(r.path,o),a=[...r.ids]}if(n===`/`||qi(i,n)&&i!==n)throw new U(n===`/`?`EBUSY`:`EINVAL`);if(n!==i){let e=this.#g(`rename`),t=await r.getattr(n),o=await(async()=>r.getattr(i))().catch(()=>void 0);await e(n,i),(t.ino===void 0||t.ino!==o?.ino||t.dev!==o.dev)&&(this.#o(i),this.#s(i,na(o))),this.#v(n,i,na(t),a)}return new W(7)}case 22:{let e=this.#p(t.u32());return this.#l(e),new W().str(await this.#g(`readlink`,`EINVAL`)(e.path))}case 24:{let e=this.#p(t.u32()),n=ra(e);n?.getattr||this.#l(e);let i=n?.getattr?await n.getattr():await r.getattr(e.path),a=i.size??0,o=i.mode??(i.type===`dir`?493:i.type===`symlink`?511:420),s=i.type===`dir`?16384:i.type===`symlink`?40960:32768,c=new W(160).u64(2047).qid(Xi(e.path,i,this.exp.byPath)).u32(s|o&4095).u32(i.uid??1e3).u32(i.gid??1e3).u64(i.nlink??(i.type===`dir`?2:1)).u64(0).u64(a).u64(4096).u64(Math.ceil(a/512)),l=i.mtimeMs??Date.now();for(let e of[i.atimeMs??l,l,i.ctimeMs??l,0]){let t=Math.floor(e/1e3);c.u64(t).u64(Math.min(999999999,Math.round((e-t*1e3)*1e6)))}return c.u64(0).u64(0)}case 26:{let e=this.#p(t.u32()),n=t.u32(),r=t.u32(),i=t.u32(),a=t.u32(),o=t.u64(),s=t.u64(),c=t.u64(),l=t.u64(),u=t.u64(),d={};n&1&&(d.mode=r&4095),n&2&&(d.uid=i),n&4&&(d.gid=a),n&8&&(d.size=o),n&16&&(d.atimeMs=n&128?s*1e3+c/1e6:Date.now()),n&32&&(d.mtimeMs=n&256?l*1e3+u/1e6:Date.now());let f=ra(e);return f?.setattr||this.#l(e),Object.keys(d).length&&await this.#h(e,()=>f?.setattr?f.setattr(d):this.#g(`setattr`)(e.path,d)),new W(7)}case 40:{let e=this.#p(t.u32()),n=t.u64(),i=t.u32();if(e.type!==`dir`)throw new U(`ENOTDIR`);this.#l(e),n!==0&&e.dir||(e.dir=[{name:`.`,type:`dir`},{name:`..`,type:`dir`},...await r.readdir(e.path)]);let a=Math.min(i,this.#n-7-4),o=new W(Math.min(a,65536)+7+4);o.u32(0);let s=o.n;for(let t=n;t<e.dir.length;t++){let n=e.dir[t],r=Ii.encode(n.name);if(o.n-s+24+r.length>a)break;let i=n.name===`.`?e.path:n.name===`..`?Gi(e.path):Wi(e.path,n.name);o.u8(Yi(n.type)).u32(0).u64(Ji(i,this.exp.byPath?void 0:n.ino,n.dev)),o.u64(t+1).u8(n.type===`dir`?4:n.type===`symlink`?10:8),o.u16(r.length).bytes(r)}return o.dv.setUint32(7,o.n-s,!0),o}case 116:{let e=this.#p(t.u32()),n=t.u64(),r=Math.min(t.u32(),this.#n-7-4),i=ra(e);if(!i)throw new U(e.type===`dir`?`EISDIR`:`EBADF`);let a=await i.read(n,r),o=Math.min(a.length,r);return new W(11+o).u32(o).bytes(o===a.length?a:a.subarray(0,o))}case 118:{let e=this.#p(t.u32()),n=t.u64(),r=t.u32(),i=t.bytes(r),a=ra(e);if(!a?.write)throw new U(e.type===`dir`?`EISDIR`:`EBADF`);return this.exp.stats.bytesWritten+=r,new W(11).u32(await this.#h(e,()=>a.write(n,i)))}case 50:{let e=this.#p(t.u32()),n=ra(e);return await this.#h(e,()=>n?.fsync?.()),new W(7)}case 52:return this.#p(t.u32()),new W(8).u8(0);case 54:{this.#p(t.u32()),t.u8();let e=t.u64(),n=t.u64(),r=t.u32(),i=t.str();return new W().u8(2).u64(e).u64(n).u32(r).str(i)}case 30:case 32:throw new U(`EOPNOTSUPP`);default:throw new U(`EOPNOTSUPP`,`unknown message type ${e}`)}}};const ua=new TextEncoder,da=new TextDecoder,fa=/* @__PURE__ */ new Uint8Array;function pa(e){return e.split(`/`).filter(e=>e&&e!==`.`)}function ma(e,t){if(!e||e===`..`||e.includes(`\\0`))throw new U(`EINVAL`,`bad name in ${JSON.stringify(t)}`)}var ha=class{#e;#t=2;#n=/* @__PURE__ */ new Set;constructor(e){let t=Date.now();this.#e={ino:1,type:`dir`,mode:493,uid:Ai,gid:Ai,atimeMs:t,mtimeMs:t,ctimeMs:t,version:1,nlink:2,children:/* @__PURE__ */ new Map},e&&this.#r(``,e)}#r(e,t){for(let[n,r]of Object.entries(t)){let t=`${e}/${n}`;if(typeof r==`string`||r instanceof Uint8Array||typeof r==`function`)this.writeFile(t,r);else if(r&&typeof r==`object`)this.mkdirp(t),this.#r(t,r);else throw TypeError(`MemoryFs: ${t}: a file is a string, a Uint8Array or a function, a directory an object`)}}onChange(e){return this.#n.add(e),()=>this.#n.delete(e)}#i(e,t,n){for(let r of this.#n)try{r(n===void 0?{type:e,path:t}:{type:e,path:t,to:n})}catch{}}#a(e){let t=this.#e;for(let n of pa(e)){if(!t.children)throw new U(`ENOTDIR`,e);let r=t.children.get(n);if(!r)throw new U(`ENOENT`,e);t=r}return t}#o(e){try{return this.#a(e)}catch{return}}#s(e){let t=pa(e),n=t.pop();if(n===void 0)throw new U(`EBUSY`,`the root`);ma(n,e);let r=this.#a(t.join(`/`));if(!r.children)throw new U(`ENOTDIR`,e);return{dir:r,name:n}}#c(e,t,n={}){let r=Date.now();return{ino:this.#t++,type:e,mode:t,uid:Ai,gid:Ai,atimeMs:r,mtimeMs:r,ctimeMs:r,version:1,nlink:e===`dir`?2:1,...n}}#l(e){e.mtimeMs=e.ctimeMs=Date.now(),e.version++}#u(e){if(e.dynamic){let t=e.dynamic();return typeof t==`string`?ua.encode(t):t}return e.data?e.data.subarray(0,e.size??e.data.length):fa}#d(e){e.mtimeMs=e.ctimeMs=Date.now(),e.version++}#f(e,t){let n=e.data??fa;if(t<=n.length)return;let r=new Uint8Array(Math.max(t,n.length*2,4096));r.set(n.subarray(0,e.size??n.length)),e.data=r}#p(e,t,n){if(e.type!==`file`)throw new U(`EISDIR`);if(e.dynamic)throw new U(`EACCES`);this.#f(e,t+n.length),e.data.set(n,t);let r=e.size??0;return t>r&&e.data.fill(0,r,t),e.size=Math.max(r,t+n.length),this.#d(e),n.length}#m(e,t){if(e.type!==`file`)throw new U(e.type===`dir`?`EISDIR`:`EINVAL`);if(e.dynamic)throw new U(`EACCES`);let n=e.size??0;t>n&&(this.#f(e,t),e.data.fill(0,n,t)),e.size=t,this.#d(e)}#h(e,t){return t??=e.type===`file`?e.dynamic?this.#u(e).length:e.size??0:e.type===`symlink`?ua.encode(e.target).length:4096,{type:e.type,mode:e.mode,size:t,uid:e.uid,gid:e.gid,nlink:e.nlink,ino:e.ino,atimeMs:e.atimeMs,mtimeMs:e.mtimeMs,ctimeMs:e.ctimeMs,version:e.dynamic?0:e.version}}#g(e,t){t.size!==void 0&&this.#m(e,t.size),t.mode!==void 0&&(e.mode=t.mode&4095),t.uid!==void 0&&(e.uid=t.uid),t.gid!==void 0&&(e.gid=t.gid),t.atimeMs!==void 0&&(e.atimeMs=t.atimeMs),t.mtimeMs!==void 0&&(e.mtimeMs=t.mtimeMs,e.version++),e.ctimeMs=Date.now()}#_(e,t,n){e.children.delete(t),n.type===`dir`&&e.nlink--,n.nlink--,n.ctimeMs=Date.now(),this.#l(e)}writeFile(e,t,n={}){let r=pa(e);r.length>1&&this.mkdirp(r.slice(0,-1).join(`/`));let{dir:i,name:a}=this.#s(e),o=i.children.get(a);if(o?.type===`dir`)throw new U(`EISDIR`,e);let s=n.mode??o?.mode??420;if(o&&o.type===`file`){if(o.mode=s,typeof t==`function`)o.dynamic=t,o.data=void 0,o.size=0;else{let e=typeof t==`string`?ua.encode(t):t.slice();o.dynamic=void 0,o.data=e,o.size=e.length}this.#d(o);return}let c=typeof t==`function`?this.#c(`file`,s,{dynamic:t}):(()=>{let e=typeof t==`string`?ua.encode(t):t.slice();return this.#c(`file`,s,{data:e,size:e.length})})();o&&this.#_(i,a,o),i.children.set(a,c),this.#l(i)}readFile(e){let t=this.#a(e);if(t.type!==`file`)throw new U(t.type===`dir`?`EISDIR`:`EINVAL`,e);return this.#u(t).slice()}readText(e){return da.decode(this.readFile(e))}mkdirp(e,t={}){let n=this.#e,r=``;for(let i of pa(e)){ma(i,e),r+=`/${i}`;let a=n.children.get(i);if(!a)a=this.#c(`dir`,t.mode??493,{children:/* @__PURE__ */ new Map}),n.children.set(i,a),n.nlink++,this.#l(n);else if(a.type!==`dir`)throw new U(`ENOTDIR`,r);n=a}}writeLink(e,t){let n=pa(e);n.length>1&&this.mkdirp(n.slice(0,-1).join(`/`));let{dir:r,name:i}=this.#s(e),a=r.children.get(i);if(a?.type===`dir`)throw new U(`EISDIR`,e);a&&this.#_(r,i,a),r.children.set(i,this.#c(`symlink`,511,{target:t})),this.#l(r)}rm(e,t={}){let n;try{n=this.#s(e)}catch(e){if(t.force&&e.code===`ENOENT`)return;throw e}let r=n.dir.children.get(n.name);if(!r){if(t.force)return;throw new U(`ENOENT`,e)}if(r.children?.size&&!t.recursive)throw new U(`ENOTEMPTY`,e);this.#_(n.dir,n.name,r)}move(e,t){this.#y(e,t)}list(e=`/`){let t=this.#a(e);if(!t.children)throw new U(`ENOTDIR`,e);return[...t.children.keys()]}stat(e){let t=this.#o(e);return t&&this.#h(t)}exists(e){return this.#o(e)!==void 0}getattr(e){return this.#h(this.#a(e))}readdir(e){let t=this.#a(e);if(!t.children)throw new U(`ENOTDIR`,e);return[...t.children].map(([e,t])=>({name:e,type:t.type,ino:t.ino}))}readlink(e){let t=this.#a(e);if(t.type!==`symlink`)throw new U(`EINVAL`,e);return t.target}open(e,t){let n=this.#a(e);if(n.type!==`file`)throw new U(`EISDIR`,e);if(t.write&&n.dynamic)throw new U(`EACCES`,e);return t.truncate&&(this.#m(n,0),this.#i(`truncate`,e)),this.#v(n,e)}#v(e,t){if(e.dynamic){let n=this.#u(e);return{read:(e,t)=>n.subarray(Math.min(e,n.length),Math.min(e+t,n.length)),getattr:()=>this.#h(e,n.length),setattr:n=>{this.#g(e,n),this.#i(`setattr`,t)}}}return{read:(t,n)=>{let r=this.#u(e);return r.subarray(Math.min(t,r.length),Math.min(t+n,r.length))},write:(n,r)=>{let i=this.#p(e,n,r);return this.#i(`write`,t),i},getattr:()=>this.#h(e),setattr:n=>{this.#g(e,n),this.#i(n.size===void 0?`setattr`:`truncate`,t)}}}create(e,t){let{dir:n,name:r}=this.#s(e);if(n.children.has(r))throw new U(`EEXIST`,e);let i=this.#c(`file`,t&4095,{data:fa,size:0});return n.children.set(r,i),this.#l(n),this.#i(`create`,e),this.#v(i,e)}mkdir(e,t){let{dir:n,name:r}=this.#s(e);if(n.children.has(r))throw new U(`EEXIST`,e);n.children.set(r,this.#c(`dir`,t&4095,{children:/* @__PURE__ */ new Map})),n.nlink++,this.#l(n),this.#i(`mkdir`,e)}symlink(e,t){let{dir:n,name:r}=this.#s(e);if(n.children.has(r))throw new U(`EEXIST`,e);n.children.set(r,this.#c(`symlink`,511,{target:t})),this.#l(n),this.#i(`symlink`,e,t)}remove(e,t){let n=this.#s(e),r=n.dir.children.get(n.name);if(!r)throw new U(`ENOENT`,e);if(t&&r.type!==`dir`)throw new U(`ENOTDIR`,e);if(!t&&r.type===`dir`)throw new U(`EISDIR`,e);if(r.children?.size)throw new U(`ENOTEMPTY`,e);this.#_(n.dir,n.name,r),this.#i(`remove`,e)}rename(e,t){this.#y(e,t),this.#i(`rename`,e,t)}#y(e,t){let n=this.#s(e),r=this.#s(t),i=n.dir.children.get(n.name);if(!i)throw new U(`ENOENT`,e);if(i.type===`dir`){let n=this.#e;for(let e of pa(t).slice(0,-1)){if(n===i)break;n=n.children.get(e)}if(n===i)throw new U(`EINVAL`,`${e} into itself`)}let a=r.dir.children.get(r.name);if(a!==i){if(a){if(a.type===`dir`&&i.type!==`dir`)throw new U(`EISDIR`,t);if(a.type!==`dir`&&i.type===`dir`)throw new U(`ENOTDIR`,t);if(a.children?.size)throw new U(`ENOTEMPTY`,t);this.#_(r.dir,r.name,a)}n.dir.children.delete(n.name),r.dir.children.set(r.name,i),i.type===`dir`&&n.dir!==r.dir&&(n.dir.nlink--,r.dir.nlink++),i.ctimeMs=Date.now(),this.#l(n.dir),r.dir!==n.dir&&this.#l(r.dir)}}setattr(e,t){this.#g(this.#a(e),t),this.#i(t.size===void 0?`setattr`:`truncate`,e)}statfs(){let e=0,t=0,n=r=>{if(e++,t+=r.data?.length??0,r.children)for(let e of r.children.values())n(e)};n(this.#e);let r=Math.max(1<<18,Math.ceil(t/4096)*2);return{bsize:4096,blocks:r,bfree:r-Math.ceil(t/4096),files:Math.max(65536,e*2),ffree:Math.max(65536,e*2)-e}}},G=class extends Error{code;constructor(e,t,n){super(t,n===void 0?void 0:{cause:n}),this.name=`MountError`,this.code=e}};function ga(e,t){for(let n of e?.mounts??[]){let e=t.find(e=>e.path===n.path);if(!e)return`the snapshot has a host file system at ${n.path}, which this machine is not given (mounts)`;if(!!e.opts.readOnly!==n.readOnly)return`the host file system at ${n.path} is ${n.readOnly?``:`not `}read-only in the snapshot`;if(e.opts.inodes===`path`!=(n.inodes===`path`))return`the host file system at ${n.path} has inode numbers from ${n.inodes===`path`?`its paths`:`the file system`} in the snapshot (inodes)`}return null}const _a=3e4,va=/* @__PURE__ */ new Set([`fs`,`readOnly`,`timeout`,`requestTimeout`,`inodes`]),ya=e=>!!e&&typeof e==`object`&&typeof e.getattr==`function`;function ba(e){if(!e||typeof e!=`object`||ya(e)||!(`fs`in e))return!1;let t=e.fs;return!!t&&typeof t==`object`&&Object.keys(e).every(e=>va.has(e))}function xa(e){if(ya(e))return e;if(e&&typeof e==`object`&&!(e instanceof Uint8Array))return new ha(e);throw new G(`EINVAL`,`a file system is an Fs (MemoryFs, nodeFs(), your own) or an object tree of files`)}function Sa(e){if(typeof e!=`string`||!e.startsWith(`/`)||/[\\0,]/.test(e))throw new G(`EINVAL`,`mount path ${JSON.stringify(e)}: an absolute guest path`);let t=e.split(`/`).filter(e=>e&&e!==`.`);if(t.includes(`..`))throw new G(`EINVAL`,`mount path ${JSON.stringify(e)}: no \"..\" parts`);if(!t.length)throw new G(`EINVAL`,`mount path \"/\": not over the root`);return`/${t.join(`/`)}`}function Ca(e,t){if(!e)return[];let n=Object.entries(e).map(([e,t])=>{let{fs:n,...r}=ba(t)?t:{fs:t};return xa(n),{path:Sa(e),fs:n,opts:r}});if(n.length&&!t)throw new G(`ENODEV`,`createKernel({ mounts }) needs the vsock device (the 9p server and kwtty run over it); it was turned off (vsock: false)`);return n}var wa=class{path;exp;readOnly;state=`mounting`;#e;constructor(e,t,n,r){this.#e=e,this.exp=t,this.path=n,this.readOnly=r}get mounted(){return this.state===`mounted`||this.state===`unmounting`}get stats(){return{...this.exp.stats}}gone(){this.state=`gone`,this.#e.release(this),this.exp.remove()}unmount(e={}){return this.#e.unmount(this,e)}};const Ta=`/usr/bin/kwbox`,Ea=e=>e.includes(`exec ${Ta}: No such file`);async function Da(e,t,n,r){let i=new AbortController,a;try{return await Promise.race([ii(e,t,n,{timeout:r,signal:i.signal,user:`root`}),new Promise((e,n)=>a=setTimeout(()=>{i.abort(),n(new H(`ETIMEDOUT`,`${t} did not finish within ${r} ms (it was killed)`))},r))])}finally{clearTimeout(a)}}var Oa=class{#e;#t;#n;#r=/* @__PURE__ */ new Map;#i;#a=!1;constructor(e,t){this.#e=e,this.#t=t}get mounts(){return this.#r}snapshotBlocker(){if(this.#i)return`createKernel's mounts are still being mounted`;for(let e of this.#r.values())if(e.state!==`mounted`)return`${e.path} is being ${e.state===`mounting`?`mounted`:`unmounted`}`}snapshotBusy(){let e=this.snapshotBlocker();if(e)return e;for(let e of this.#r.values()){let t=this.#n.exportBusy(e.exp);if(t)return`host file system ${e.path}: ${t}`}return``}save(){if(this.#r.size&&this.#n)return{next:this.#n.next,mounts:[...this.#r.values()].map(e=>({path:e.path,readOnly:e.readOnly,...e.exp.byPath?{inodes:`path`}:{},export:this.#n.saveExport(e.exp)}))}}async restore(e,t){let n=/* @__PURE__ */ new Set;if(!e?.mounts.length)return{keep:n,rest:t};let r=this.#e;if(!(r instanceof En))throw new G(`ENODEV`,`host file systems in a snapshot need this instance's vsock host`);this.#n??=Fi(r,this.#t),this.#n.next=Math.max(this.#n.next,e.next);for(let i of e.mounts){let e=t.find(e=>e.path===i.path),a=r.adopt(i.export.conn);n.add(`${i.export.conn.remotePort}:${i.export.conn.localPort}`);let o=await this.#n.restoreExport(xa(e.fs),{readOnly:i.readOnly,timeout:e.opts.requestTimeout,inodes:i.inodes},i.export,a),s=new wa(this,o,i.path,i.readOnly);s.state=`mounted`,this.#r.set(i.path,s),this.#o(s)}return{keep:n,rest:t.filter(t=>!e.mounts.some(e=>e.path===t.path))}}#o(e){e.exp.onConnection=t=>{!t&&e.state===`mounted`&&(this.#t(`[host] ${e.path} was unmounted in the guest`),e.gone())}}gate(e){return this.#i?this.#i.then(e):e()}mountAll(e){if(!e.length)return;let t=Promise.allSettled(e.map(e=>this.mount(e.path,e.fs,{timeout:12e4,...e.opts}))).then(e=>{this.#i===t&&(this.#i=void 0);let n=e.flatMap(e=>e.status===`rejected`?[e.reason]:[]);for(let e of n)this.#t(`[host] ${e?.message??e}`);if(n.length)throw n[0]});t.catch(()=>{}),this.#i=t}async mount(e,t,n={}){let r=this.#e;if(!r)throw new G(`ENODEV`,`host file systems need the vsock device, which this instance has not: it was created with vsock: false`);if(this.#a)throw new G(`ECONNABORTED`,`the kernel exited`);let i=Sa(e),a=xa(t);if(this.#r.has(i))throw new G(`EBUSY`,`${i}: already mounted by this SDK`);if(!this.#n)try{this.#n=Fi(r,this.#t)}catch(e){throw new G(`EBUSY`,`cannot serve 9p on vsock port 564: ${e?.message??e}`,e)}if(n.inodes!==void 0&&n.inodes!==`backend`&&n.inodes!==`path`)throw new G(`EINVAL`,`inodes must be \"backend\" or \"path\", not ${JSON.stringify(n.inodes)}`);let o=this.#n.add(a,{readOnly:n.readOnly,timeout:n.requestTimeout,inodes:n.inodes}),s=new wa(this,o,i,!!n.readOnly);this.#r.set(i,s),this.#o(s);let c=e=>{throw s.gone(),e},l=n.timeout??_a,u;try{u=await Da(r,Ta,[`9p`,o.name,i,...n.readOnly?[`ro`]:[]],l)}catch(e){let t=e instanceof H?e.code:``,n=e?.message??String(e);(this.#a||t===`ECONNABORTED`||t===`ECONNRESET`)&&c(new G(`ECONNABORTED`,`mount ${i}: the kernel exited`,e)),t===`ETIMEDOUT`&&c(new G(`ETIMEDOUT`,`mount ${i}: ${/killed/.test(n)?n:`no answer from the guest's kwtty within ${l} ms (an image without kwtty, or still booting?)`}`,e)),t===`EREMOTE`&&Ea(n)&&c(new G(`ENOENT`,`mount ${i}: the guest has no ${Ta} (a base from before kwbox)`,e)),c(new G(`EREMOTE`,`mount ${i}: ${n}`,e))}if(u.exitCode!==0){let e=(u.stderr||u.stdout).trim().split(`\n`).pop()??``,t=Number(/\\(errno (\\d+)\\)\\s*$/.exec(e)?.[1]??0),n=`mount ${i}: ${e.replace(/^kw9p: /,``).replace(/\\s*\\(errno \\d+\\)\\s*$/,``)||`kw9p exited with ${u.exitCode??`signal ${u.signal}`}`}`;t===19&&c(new G(`ENODEV`,`${n} (the guest's kernel has no 9p file system, CONFIG_9P_FS)`)),t===16&&c(new G(`EBUSY`,n)),t===20&&c(new G(`ENOTDIR`,n)),c(new G(`EREMOTE`,n))}return this.#a&&c(new G(`ECONNABORTED`,`mount ${i}: the kernel exited`)),s.state===`mounting`&&(s.state=`mounted`),s}release(e){this.#r.get(e.path)===e&&this.#r.delete(e.path)}async unmount(e,t){let n=this.#e;if(e.state===`gone`||e.state===`mounting`||!n||this.#a)return e.gone();if(e.state===`unmounting`)throw new G(`EBUSY`,`${e.path}: an unmount is already running`);e.state=`unmounting`;let r;try{r=await Da(n,`umount`,[e.path],t.timeout??_a)}catch(t){if(this.#a||t.code===`ECONNABORTED`)return e.gone();throw e.state=`mounted`,new G(t.code===`ETIMEDOUT`?`ETIMEDOUT`:`EREMOTE`,`unmount ${e.path}: ${t?.message??t}`,t)}let i=(r.stderr||r.stdout).trim();if(r.exitCode!==0&&!/not mounted|Invalid argument|No such file/i.test(i))throw e.state=`mounted`,new G(/busy/i.test(i)?`EBUSY`:`EREMOTE`,`unmount ${e.path}: ${i||`umount exited with ${r.exitCode}`}`);let a=performance.now()+2e3;for(;e.exp.connected&&performance.now()<a&&!this.#a;)await new Promise(e=>setTimeout(e,10));e.gone()}shutdown(){if(!this.#a){this.#a=!0;for(let e of[...this.#r.values()])e.state=`gone`;this.#r.clear(),this.#n?.close()}}};const ka=1020,Aa=16384,ja=3e4;var K=class extends Error{code;constructor(e,t,n){super(t,n===void 0?void 0:{cause:n}),this.name=`CommandError`,this.code=e}};function Ma(e){if(typeof e!=`string`||!/^[A-Za-z0-9_+][A-Za-z0-9._+-]{0,63}$/.test(e)||e===`kwcmd`||e===`kwbox`)throw new K(`EINVAL`,`command name ${JSON.stringify(e)}: 1 to 64 letters, digits, \".\", \"_\", \"+\" or \"-\", not starting with \".\" or \"-\", and not \"kwcmd\" or \"kwbox\"`);return e}function Na(e,t){let n=Object.entries(e??{});for(let[e,t]of n)if(Ma(e),typeof t!=`function`)throw new K(`EINVAL`,`command ${e}: the handler is not a function`);if(n.length&&!t)throw new K(`ENODEV`,`createKernel({ commands }) needs the vsock device (kwcmd and kwtty run over it); it was turned off (vsock: false)`);return n}const Pa=()=>new Promise(e=>setTimeout(e,0));async function Fa(e,t,n){let r=e.readable.getReader(),i=e.writable.getWriter(),a=new Rr,o=new TextDecoder,s=new TextEncoder,c=!1,l=Promise.resolve(),u=e=>{let t=l.then(()=>i.write(e));return l=t.catch(()=>{}),t},d=async()=>{for(;;){let e=a.next();if(e)return e;let t;try{t=await r.read()}catch{return}if(t.done)return;a.push(t.value)}},f=[],p={},m;for(let e=await d();e;e=await d())if(e.type===10)f.push(o.decode(e.payload));else if(e.type===11){let t=o.decode(e.payload),n=t.indexOf(`=`);n>0&&(p[t.slice(0,n)]=t.slice(n+1))}else if(e.type===1){m=e.payload;break}else if(e.flags&1)break;let h=async t=>{await u(Ar(5,s.encode(t))).catch(()=>{}),e.close()};if(!m||m.length<20||!f.length){e.reset();return}let g=new DataView(m.buffer,m.byteOffset,m.length);if(g.getUint16(0,!0)<1)return h(`kwcmd speaks no protocol version of this host`);let _=f[0],v=t.get(_);if(!v)return h(`the host does not provide this command`);let y=g.getUint16(2,!0),b=new AbortController;e.closed.then(()=>{c=!0,b.abort(/* @__PURE__ */ Error(`${_}: the guest process is gone`))});let x=!1,S=new ReadableStream({pull:async e=>{for(x||u(Ar(9)).catch(()=>{});!x;){let t=await d();if(!t||t.type===7)x=!0;else if(t.type===2&&t.payload.length){e.enqueue(t.payload);return}}e.close()}},{highWaterMark:0}),C=e=>new WritableStream({write:t=>{let n=typeof t==`string`?s.encode(t):t;if(c)throw Error(`${_}: the guest process is gone`);let r=Promise.resolve();for(let t=0;t<n.length;t+=Aa)r=u(Ar(e,n.subarray(t,t+Aa)));return r}}),w=C(2),T=C(8),E={name:_,args:f.slice(1),env:p,cwd:o.decode(m.subarray(20))||`/`,pid:g.getUint32(8,!0),uid:g.getUint32(12,!0),gid:g.getUint32(16,!0),isTTY:{stdin:!!(y&1),stdout:!!(y&2),stderr:!!(y&4)},rows:g.getUint16(4,!0),cols:g.getUint16(6,!0),stdin:S,stdout:w,stderr:T,signal:b.signal},ee=(e,t)=>{let n=typeof t==`string`?s.encode(t):t;for(let t=0;t<n.length;t+=Aa)u(Ar(e,n.subarray(t,t+Aa))).catch(()=>{})},D=0,O=``;try{let e=await v(E);if(typeof e==`number`)D=e&255;else if(e&&typeof e==`object`&&!(e instanceof Uint8Array)){if(e.signal!==void 0){let t=String(e.signal).replace(/^SIG/,``);if(!Cr.includes(t))throw RangeError(`unknown signal ${JSON.stringify(e.signal)}`);O=t}else D=(e.exitCode??0)&255}else(typeof e==`string`||e instanceof Uint8Array)&&(await k(),ee(2,e))}catch(e){D=1,c||(await k(),ee(8,`${_}: ${e?.message??e}\\n`),n(`[host] command ${_} failed: ${st(e)}`))}await k(),await u(Ar(4,O?Uint8Array.of(1,0,...s.encode(O)):Uint8Array.of(0,D))).catch(()=>{}),e.close();async function k(){for(;;){let e=l;if(await e,await Pa(),e===l||c)return}}}var Ia=class{#e;#t;#n=/* @__PURE__ */ new Map;#r;#i=Promise.resolve();#a;#o=!1;constructor(e,t){this.#e=e,this.#t=t}get commands(){return this.#n}gate(e){return this.#a?this.#a.then(e):e()}addAll(e){if(!e.length)return;let t=(async()=>{this.#s();for(let[t,n]of e)this.#n.set(t,n);await this.#c(12e4)})().finally(()=>{this.#a===t&&(this.#a=void 0)});t.catch(e=>this.#t(`[host] ${e?.message??e}`)),this.#a=t}async add(e,t,n={}){if(Ma(e),typeof t!=`function`)throw new K(`EINVAL`,`command ${e}: the handler is not a function`);this.#s();let r=this.#n.get(e);if(this.#n.set(e,t),!r)try{await this.#c(n.timeout??ja)}catch(n){throw this.#n.get(e)===t&&this.#n.delete(e),n}}async remove(e,t={}){!this.#n.delete(e)||this.#o||await this.#c(t.timeout??ja)}#s(){let e=this.#e;if(!e)throw new K(`ENODEV`,`host commands need the vsock device, which this instance has not: it was created with vsock: false`);if(this.#o)throw new K(`ECONNABORTED`,`the kernel exited`);if(!this.#r)try{this.#r=e.listen(ka,e=>{Fa(e,this.#n,this.#t).catch(t=>{this.#t(`[host] host command: ${st(t)}`),e.reset()})})}catch(e){throw new K(`EADDRINUSE`,`cannot serve host commands on vsock port ${ka}: ${e?.message??e}`,e)}}#c(e){let t=this.#i.then(async()=>{let t=this.#e;if(this.#o)throw new K(`ECONNABORTED`,`the kernel exited`);let n;try{n=await Da(t,Ta,[`cmd`,`sync`,...this.#n.keys()],e)}catch(t){let n=t instanceof H?t.code:``,r=t?.message??String(t);throw this.#o||n===`ECONNABORTED`||n===`ECONNRESET`?new K(`ECONNABORTED`,`host commands: the kernel exited`,t):n===`ETIMEDOUT`?new K(`ETIMEDOUT`,`host commands: ${/killed/.test(r)?r:`no answer from the guest's kwtty within ${e} ms (an image without kwtty, or still booting?)`}`,t):n===`EREMOTE`&&Ea(r)?new K(`ENOENT`,`host commands: the guest has no ${Ta} (a base from before kwbox)`,t):new K(`EREMOTE`,`host commands: ${r}`,t)}if(n.exitCode!==0)throw new K(`EREMOTE`,`host commands: ${((n.stderr||n.stdout).trim().split(`\n`).pop()??``).replace(/^kwcmd: /,``).replace(/\\s*\\(errno \\d+\\)\\s*$/,``)||`kwbox cmd sync exited with ${n.exitCode??`signal ${n.signal}`}`}`)});return this.#i=t.catch(()=>{}),t}shutdown(){this.#o||(this.#o=!0,this.#r?.close(),this.#n.clear())}};function La(){return new SharedArrayBuffer(262208)}var Ra=class{buffer;ctl;#e;#t;#n;#r;#i;#a=-1;constructor(e){if(this.buffer=e,this.#n=e.byteLength-64,this.#n<=0||this.#n&this.#n-1)throw Error(`console ring: bad size ${e.byteLength}`);this.ctl=new Int32Array(e,0,16),this.#e=new Int32Array(e,64,this.#n/4),this.#t=new Uint8Array(e,64,this.#n),this.#r=this.#n>>2,this.#i=this.#n>>3}get closed(){return Atomics.load(this.ctl,4)!==0}get dropped(){return Atomics.load(this.ctl,8)}get used(){return this.ctl[0]-this.ctl[1]|0}get quiet(){let e=this.ctl;return Atomics.load(e,0)===Atomics.load(e,1)&&Atomics.load(e,7)===0}get pending(){return this.ctl[0]!==this.ctl[1]}tryWrite(e,t,n){let r=this.ctl,i=this.#n,a=4+(n+3&-4),o=Atomics.load(r,0),s;for(;;){if(s=(o-Atomics.load(r,1)|0)+a,s>i)return!1;let e=Atomics.compareExchange(r,0,o,o+a|0);if(e===o)break;o=e}let c=i-1,l=o+4&c,u=Math.min(n,i-l);this.#t.set(e.subarray(t,t+u),l),n>u&&this.#t.set(e.subarray(t+u,t+n),0),Atomics.store(this.#e,(o&c)>>2,n);let d=Atomics.load(r,2);return d!==0&&(d===1||s>=this.#i)&&this.kick(d),!0}committedAtTail(){let e=this.ctl,t=Atomics.load(e,1);return t!==Atomics.load(e,0)&&Atomics.load(this.#e,(t&this.#n-1)>>2)!==0}kick(e=Atomics.load(this.ctl,2)){e!==0&&Atomics.compareExchange(this.ctl,2,e,0)===e&&Atomics.notify(this.ctl,2)}write(e,t,n,r,i){if(Atomics.load(this.ctl,4))return n;for(let a=0;a<n;){let o=Math.min(n-a,this.#r);if(!this.tryWrite(e,t+a,o)&&!(r===`wait`?this.#o(e,t+a,o):this.#s(e,t+a,o,i,r===`post`)))return Atomics.add(this.ctl,8,n-a),n-a;a+=o}return 0}#o(e,t,n){let r=this.ctl;Atomics.add(r,3,1);try{for(;;){if(Atomics.load(r,4))return!1;let i=Atomics.load(r,1);if(this.tryWrite(e,t,n))return!0;this.kick(),Atomics.wait(r,1,i,100)}}finally{Atomics.sub(r,3,1)}}#s(e,t,n,r,i){let a=this.ctl;for(let o=0;;){if(Atomics.load(a,4))return!1;if(this.tryWrite(e,t,n))return!0;if(i&&Atomics.load(a,7)>=16){let e=Atomics.load(a,9);if(e===this.#a)return!1;let t=performance.now()+50,n=50;for(;Atomics.load(a,9)===e&&n>0&&!Atomics.load(a,4);)Atomics.wait(a,9,e,n),n=t-performance.now();if(Atomics.load(a,9)===e)return this.#a=e,!1;continue}let s=this.take(!0);if(s)i&&Atomics.add(a,7,1),r(s),o=0;else{if(++o>200)return!1;Atomics.wait(a,4,0,.1)}}}batchTaken(){Atomics.sub(this.ctl,7,1),Atomics.add(this.ctl,9,1),Atomics.notify(this.ctl,9)}take(e=!1){let t=this.ctl;for(let n=0;Atomics.compareExchange(t,5,0,1)!==0;n++){if(!e||n>100)return null;Atomics.wait(t,5,1,1)}try{let e=this.#n,n=e-1,r=this.#e,i=this.#t,a=Atomics.load(t,1),o=Atomics.load(t,0),s=a,c=0;for(;s!==o;){let e=Atomics.load(r,(s&n)>>2);if(!e)break;c+=e,s=s+4+(e+3&-4)|0}if(s===a)return null;let l=new Uint8Array(c);for(let t=a,o=0;t!==s;){let a=r[(t&n)>>2],s=t+4&n,c=Math.min(a,e-s);l.set(i.subarray(s,s+c),o),a>c&&l.set(i.subarray(0,a-c),o+c),o+=a,t=t+4+(a+3&-4)|0}let u=a&n,d=s-a|0;u+d<=e?i.fill(0,u,u+d):(i.fill(0,u),i.fill(0,0,u+d-e));let f=Atomics.add(t,6,1);return Atomics.store(t,1,s),Atomics.load(t,3)>0&&Atomics.notify(t,1),{seq:f,bytes:l}}finally{Atomics.store(t,5,0),Atomics.notify(t,5)}}close(){Atomics.store(this.ctl,4,1),Atomics.notify(this.ctl,1),Atomics.notify(this.ctl,9),this.kick()}},za=class{ring;#e;#t=!1;#n=!1;#r;constructor(e,t){this.ring=e,this.#e=t}take(){let e=this.ring.take();return e?(this.#e(e),!0):!1}start(){this.#i()}stop(){this.#t=!0,clearTimeout(this.#r),this.ring.kick()}#i(){if(this.#t||this.#n)return;let e=this.take()?2:1,t=this.ring.ctl;if(Atomics.store(t,2,e),e===1&&this.ring.committedAtTail()){Atomics.store(t,2,0),queueMicrotask(()=>this.#i());return}let n=()=>{this.#n=!1,Atomics.compareExchange(t,2,e,0),this.#i()};this.#n=!0;let r=Atomics.waitAsync;if(typeof r==`function`){let i=r(t,2,e,e===2?2:6e4);i.async?i.value.then(n):queueMicrotask(n)}else this.#r=setTimeout(n,e===2?2:4)}};const Ba=[`compiled`,`live`,`maxLive`,`freed`,`failed`,`compileMs`,`bytes`,`collected`,`retained`,`maxRetained`,`gcNudges`,`refused`,`maxCompileMs`],Va=2+Ba.length+1;function Ha(e){let t={enabled:e[0]===1,requested:e[1]===1};return Ba.forEach((n,r)=>t[n]=e[2+r]??0),t}function Ua(e){return e[Va-1]||void 0}function Wa(e,t){let n={...e};for(let e of t){n.enabled||=e.enabled,n.requested||=e.requested;for(let t of Ba)n[t]=t===`maxCompileMs`?Math.max(n[t],e[t]):n[t]<0||e[t]<0?-1:n[t]+e[t]}return n}const Ga=new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]);function Ka(){try{return WebAssembly.validate(Ga)}catch{return!1}}function qa(e,t){let n=e===124?20:19,r=[0,32,0,253,n,32,1,253,n,32,2,253,n,253,t,2,253,e===124?33:31,0,11];return[r.length,...r]}const Ja=new Uint8Array([0,97,115,109,1,0,0,0,1,15,2,96,3,124,124,124,1,124,96,3,125,125,125,1,125,3,5,4,0,0,1,1,7,17,4,1,97,0,0,1,98,0,1,1,99,0,2,1,100,0,3,10,85,4,...qa(124,135),...qa(124,136),...qa(125,133),...qa(125,134)]);function Ya(){try{let{a:e,b:t,c:n,d:r}=new WebAssembly.Instance(new WebAssembly.Module(Ja)).exports,i=1+2**-27,a=1+2**-26,o=1+2**-12,s=1+2**-11;return e(i,i,-a)===2**-54&&t(i,i,a)===-(2**-54)&&n(o,o,-s)===2**-24&&r(o,o,s)===-(2**-24)}catch{return!1}}const Xa=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,6,1,4,0,18,0,11]);function Za(){let e=globalThis,t=e.navigator?.userAgent??``,n=globalThis.KW_JIT_TAIL??Qa(`KW_JIT_TAIL`);if(n===`0`||n!==`1`&&(e.Bun!==void 0||/AppleWebKit/.test(t)&&/Mobile\\//.test(t)&&!/Chrome\\/|Chromium\\/|Edg\\/|Firefox\\//.test(t)))return!1;try{return WebAssembly.validate(Xa)}catch{return!1}}function Qa(e){return globalThis.process?.env?.[e]}const $a=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,20,1,18,0,66,0,66,0,252,21,26,26,66,0,66,0,252,22,26,26,11]);function eo(){try{return WebAssembly.validate($a)}catch{return!1}}const to=2**32;function no(){return!/\\bFirefox\\//.test(globalThis.navigator?.userAgent??``)}var ro=class{stats;#e;#t;#n=!1;#r=/* @__PURE__ */ new Map;#i=0;#a;#o;#s;#c=67108864;#l=no();#u=0;#d=0;#f;#p;#m;#h;#g;#_;#v;#y=!1;constructor(e){this.#e=e;let t=e.enabled!==!1&&typeof WebAssembly==`object`&&typeof WebAssembly.Module==`function`&&typeof WebAssembly.Instance==`function`,n=typeof FinalizationRegistry==`function`;this.stats={enabled:t,requested:!1,compiled:0,live:0,maxLive:0,freed:0,failed:0,compileMs:0,maxCompileMs:0,bytes:0,collected:n?0:-1,retained:n?0:-1,maxRetained:n?0:-1,gcNudges:0,refused:0},n&&(this.#a=new FinalizationRegistry(()=>this.#C())),this.#o=e.retainedNudge??256,this.#s=e.retainedLimit??2048,this.#b()}#b(){let e=this.#e.mirror;if(!e)return;let t=this.stats;e[0]=+!!t.enabled,e[1]=+!!t.requested,Ba.forEach((n,r)=>e[2+r]=t[n]),e[Va-1]=this.#v??0}attach(e){let t=e.__indirect_function_table;this.#t=t instanceof WebAssembly.Table?t:void 0,this.#n=typeof this.#t?.length==`bigint`;let n=e.kw_debug_stats,r=e.kw_debug_cpu_of_jit_buf;this.#f=typeof n==`function`?n:void 0,this.#p=typeof r==`function`?r:void 0,this.#v=void 0}kwemuStats(e=this.#v){if(!this.#f||!this.#p||this.#v===void 0||e===void 0)return;let t=this.#p(BigInt(e));this.#f(t,BigInt(this.#v));let n=new DataView(this.#e.memory().buffer),r=[];for(let e=0;e<1269;e++)r.push(Number(n.getBigUint64(this.#v+8*e,!0)));return{icount:Number(n.getBigUint64(Number(t)+32,!0)),words:r}}imports(){return{kw_host_jit_caps:()=>this.caps(),kw_host_jit_compile:(e,t,n,r)=>this.compile(e,t,n,r??0),kw_host_jit_free:e=>this.free(e)}}caps(){if(this.stats.requested=!0,this.#b(),!this.stats.enabled)return 0;if(!this.#t)return this.#E(`the kernel exports no __indirect_function_table; JIT off`),0;let e=!(this.#e.memory().buffer instanceof ArrayBuffer);this.#m??=Ka(),this.#h??=this.#m&&Ya(),this.#g??=Za(),this.#_??=eo();let t=Qa(`KW_JIT_V2`)===`1`,n=this.#g&&Qa(`KW_JIT_CHAIN`)!==`0`;return 1|(this.#e.memory64()?0:2)|(e?8:0)|16|(this.#m?32:0)|(this.#h?64:0)|(this.#g?128:0)|(t?256:0)|(n?512:0)|(this.#_?1024:0)}compile(e,t,n,r=0){let i=this.stats;if(i.retained>=this.#o&&this.#w(),i.retained>=this.#s)return i.refused++===0&&this.#e.log?.(`[jit] ${i.retained} freed modules not collected by the engine yet; refusing compiles until it catches up`),this.#b(),-1;let a=performance.now();try{let a=this.#t;if(!i.enabled||!a)throw Error(`JIT not enabled`);if(!this.#T(n))throw Error(`bad slot ${n}`);let o=Number(e),s=Number(t);this.#v??=o;let c=this.#e.memory();if(!(s>0&&s<=1048576&&o>=0&&o+s<=c.buffer.byteLength))throw Error(`bad module range ${o}+${s}`);let l=new Uint8Array(c.buffer,o,s),u=new WebAssembly.Module(c.buffer instanceof ArrayBuffer?l:l.slice()),d=new WebAssembly.Instance(u,{env:{memory:c,table:a}}),f=d.exports.f;if(typeof f!=`function`)throw Error(`the module exports no function f`);r&1&&f(0n,0n,0n,0n);let p=this.#n?BigInt(n):n,m=a.get(p);return a.set(p,f),this.#a?.register(d,0),this.#r.has(n)?this.#S():this.#r.set(n,m),i.compiled++,i.bytes+=s,this.#x()}catch(e){return i.failed++,this.#E(`compile into slot ${n} failed: ${e?.message??e}`),-1}finally{let e=performance.now()-a;i.compileMs+=e,e>i.maxCompileMs&&(i.maxCompileMs=e),i.live=this.#r.size,i.live>i.maxLive&&(i.maxLive=i.live),this.#b()}}#x(){let e=Qa(`KW_JIT_COST`);if(e===`1`||e===`2`)return Number(e);let t=this.stats;if(t.compiled<64||t.bytes<=0)return 0;let n=t.compileMs*1e3/(t.bytes/1024);return this.#y=n>=(this.#y?54:68),this.#y?2:1}free(e){try{let t=this.#r.get(e);if(!this.#r.has(e)||!this.#t)throw Error(`free of slot ${e}, which holds no compiled block`);this.#t.set(this.#n?BigInt(e):e,t),this.#r.delete(e),this.#S()}catch(e){this.stats.failed++,this.#E(e?.message??String(e))}finally{this.stats.live=this.#r.size,this.#b()}}#S(){let e=this.stats;e.freed++,this.#a&&(e.retained=e.freed-e.collected,e.retained>e.maxRetained&&(e.maxRetained=e.retained))}#C(){let e=this.stats;e.collected++,e.retained=Math.max(0,e.freed-e.collected),this.#b()}#w(){let e=performance.now();this.stats.collected===this.#d?e-this.#u>=250&&(this.#u>0&&this.#c<to&&(this.#c*=2),this.#u=e):(this.#d=this.stats.collected,this.#u=e);try{let e=new ArrayBuffer(this.#c);this.#l&&e.transfer?.(0),this.stats.gcNudges++}catch{this.#c>1<<20&&(this.#c>>=1)}}#T(e){let t=this.#t;return!Number.isInteger(e)||e<=0||e>=Number(t.length)?!1:this.#r.has(e)||typeof t.get(this.#n?BigInt(e):e)==`function`}#E(e){this.#i>=5||(this.#i++,this.#e.log?.(`[jit] ${e}${this.#i===5?` (further JIT messages suppressed)`:``}`))}};const q={SUCCESS:0,AGAIN:6,BADF:8,INVAL:28,NOENT:44,NOTDIR:54,NOTSUP:58,ROFS:69},io=new TextEncoder,ao=new TextDecoder,oo=Symbol(`unkernel stack dropped`);function so(){return Promise.reject(oo)}function co(e,t){let n=e.get(t);n&&(e.delete(t),n(so()))}function lo(){return BigInt(Date.now())*1000000n}let uo;function fo(e,t){if(uo===void 0)try{uo=typeof Atomics.waitAsync==`function`?new Int32Array(new SharedArrayBuffer(4)):null}catch{uo=null}if(!uo)return;let n=Atomics.waitAsync(uo,0,0,t);n.async&&n.value.then(e)}let po;const mo=[];function ho(){if(typeof setImmediate==`function`)return new Promise(e=>setImmediate(e));if(!po){let e=new MessageChannel,t=e.port1;t.onmessage=()=>{let e=mo.shift();mo.length||t.unref?.(),e?.()},t.unref?.(),e.port2.unref?.(),po=e}return new Promise(e=>{mo.push(e)===1&&po.port1.ref?.(),po.port2.postMessage(0)})}var go=class{k;args;stderr;fds;buf;dvCache;u8Cache;monoOffset=0;constructor(e,{args:t,files:n={}}){this.k=e,this.args=t.map(e=>io.encode(`${e}\\0`)),this.stderr=``,this.fds=/* @__PURE__ */ new Map([[0,{type:`stdin`}],[1,{type:`stdout`}],[2,{type:`stderr`}],[3,{type:`dir`,name:io.encode(`/`),files:new Map(Object.entries(n))}]]),this.buf=null,this.dvCache=null,this.u8Cache=null}monotonicMs(){return performance.now()+this.monoOffset}clockNs(e){return e===0?lo():BigInt(Math.round(this.monotonicMs()*1e6))}views(){this.buf&&this.buf.byteLength!==0||(this.buf=this.k.memory.buffer,this.dvCache=new DataView(this.buf),this.u8Cache=new Uint8Array(this.buf))}dv(){return this.views(),this.dvCache}u8(){return this.views(),this.u8Cache}iovecs(e,t){let n=this.dv(),r=[];for(let i=0;i<t;i++)r.push([n.getUint32(e+8*i,!0),n.getUint32(e+8*i+4,!0)]);return r}stdinQueued(){let e=this.k,t=-e.inputOffset;for(let n of e.input)t+=n.length;return t}readStdin(e,t){let n=this.k,r=this.u8(),i=0;for(;i<t&&n.input.length;){let a=n.input[0],o=Math.min(t-i,a.length-n.inputOffset);r.set(a.subarray(n.inputOffset,n.inputOffset+o),e+i),i+=o,n.inputOffset+=o,n.inputOffset>=a.length&&(n.input.shift(),n.inputOffset=0)}return i}subscriptions(e,t){let n=this.dv(),r=[];for(let i=0;i<t;i++){let t=e+48*i,a={userdata:n.getBigUint64(t,!0),tag:n.getUint8(t+8)};if(a.tag===0){a.clock=n.getUint32(t+16,!0);let e=n.getBigUint64(t+24,!0);a.deadline=n.getUint16(t+40,!0)&1?e:this.clockNs(a.clock)+e}else a.fd=n.getUint32(t+16,!0);r.push(a)}return r}ready(e){let t=[];for(let n of e){let e={userdata:n.userdata,type:n.tag,error:0,nbytes:0n};if(n.tag===0){this.clockNs(n.clock)>=n.deadline&&t.push(e);continue}let r=this.fds.get(n.fd);if(!r||r.type===`dir`)e.error=q.BADF;else if(n.tag===1){if(r.type===`stdin`){let t=this.stdinQueued();if(!t)continue;e.nbytes=BigInt(t)}else r.type===`file`?e.nbytes=BigInt(r.data.length-r.pos):e.error=q.BADF}else(n.tag!==2||r.type===`stdin`)&&(e.error=q.BADF);t.push(e)}return t}writeEvents(e,t,n){let r=this.dv();n.forEach((t,n)=>{let i=e+32*n;for(let e=0;e<32;e+=8)r.setBigUint64(i+e,0n,!0);r.setBigUint64(i,t.userdata,!0),r.setUint16(i+8,t.error,!0),r.setUint8(i+10,t.type),r.setBigUint64(i+16,t.nbytes,!0)}),r.setUint32(t,n.length,!0)}exit(e){let t=this.k;if(e===253){let n=this.stderr.trim();t.log(`[host] kernel panic: ${n}`),t.exit({code:e,reason:`panic: ${n}`,kind:`panic`})}else t.exit({code:e,reason:`halt`,kind:`halt`})}imports(){let e=this,t=this.k;return{args_sizes_get(t,n){let r=e.dv();return r.setUint32(t,e.args.length,!0),r.setUint32(n,e.args.reduce((e,t)=>e+t.length,0),!0),q.SUCCESS},args_get(t,n){let r=e.dv(),i=e.u8();return e.args.forEach((e,a)=>{r.setUint32(t+4*a,n,!0),i.set(e,n),n+=e.length}),q.SUCCESS},clock_time_get(n,r,i){let a=e.dv();if(n===0)return a.setBigUint64(i,lo(),!0),q.SUCCESS;if(n>3)return q.INVAL;let o=t.poller;o!==null&&o.poll();let s=Math.round((performance.now()+e.monoOffset)*1e6);return a.setUint32(i,s>>>0,!0),a.setUint32(i+4,Math.floor(s/4294967296),!0),q.SUCCESS},random_get(t,n){let r=e.u8();for(let e=0;e<n;e+=65536){let i=Math.min(n-e,65536);r.set(crypto.getRandomValues(new Uint8Array(i)),t+e)}return q.SUCCESS},fd_write(n,r,i,a){let o=e.fds.get(n);if(!o||o.type!==`stdout`&&o.type!==`stderr`)return q.BADF;let s=e.u8(),c=0;for(let[n,a]of e.iovecs(r,i))a&&(o.type===`stdout`?t.consoleWrite(s,n,a):e.stderr=(e.stderr+ao.decode(s.slice(n,n+a))).slice(-4096),c+=a);return e.dv().setUint32(a,c,!0),q.SUCCESS},fd_read(t,n,r,i){let a=e.fds.get(t);if(!a)return q.BADF;let o=0;if(a.type===`stdin`){for(let[t,i]of e.iovecs(n,r)){let n=e.readStdin(t,i);if(o+=n,n<i)break}if(!o&&r)return q.AGAIN}else if(a.type===`file`){let t=e.u8();for(let[i,s]of e.iovecs(n,r)){let e=Math.min(s,a.data.length-a.pos);if(t.set(a.data.subarray(a.pos,a.pos+e),i),a.pos+=e,o+=e,e<s)break}}else return q.BADF;return e.dv().setUint32(i,o,!0),q.SUCCESS},fd_close(t){let n=e.fds.get(t);return!n||n.type!==`file`?q.BADF:(e.fds.delete(t),q.SUCCESS)},fd_filestat_get(t,n){let r=e.fds.get(t);if(!r)return q.BADF;let i=e.dv();for(let e=0;e<64;e+=8)i.setBigUint64(n+e,0n,!0);return i.setUint8(n+16,r.type===`file`?4:r.type===`dir`?3:2),i.setBigUint64(n+24,1n,!0),r.type===`file`&&i.setBigUint64(n+32,BigInt(r.data.length),!0),q.SUCCESS},fd_prestat_get(t,n){let r=e.fds.get(t);if(!r||r.type!==`dir`)return q.BADF;let i=e.dv();return i.setUint32(n,0,!0),i.setUint32(n+4,r.name.length,!0),q.SUCCESS},fd_prestat_dir_name(t,n,r){let i=e.fds.get(t);return!i||i.type!==`dir`?q.BADF:(e.u8().set(i.name.subarray(0,r),n),q.SUCCESS)},path_open(t,n,r,i,a,o,s,c,l){let u=e.fds.get(t);if(!u)return q.BADF;if(u.type!==`dir`)return q.NOTDIR;if(a&9)return q.ROFS;let d=ao.decode(e.u8().slice(r,r+i)).replace(/^(\\.?\\/)+/,``),f=u.files.get(d);if(!f)return q.NOENT;if(a&2)return q.NOTDIR;let p=4;for(;e.fds.has(p);)p++;return e.fds.set(p,{type:`file`,data:f,pos:0}),e.dv().setUint32(l,p,!0),q.SUCCESS},poll_oneoff:new WebAssembly.Suspending((n,r,i,a)=>{if(t.result)return so();if(!i)return q.INVAL;let o=e.subscriptions(n,i),s=e.ready(o);if(s.length)return e.writeEvents(r,a,s),q.SUCCESS;if(t.poller?.idle())return e.writeEvents(r,a,e.ready(o)),q.SUCCESS;t.stats.idles++;let c=1/0;for(let t of o)t.tag===0&&(c=Math.min(c,Number(t.deadline-e.clockNs(t.clock))/1e6));return new Promise((n,i)=>{let s=null,l=!1,u=()=>{if(!l){if(l=!0,s!==null&&clearTimeout(s),t.idleWake=null,t.poller?.awake(),t.result)return i(oo);e.writeEvents(r,a,e.ready(o)),n(q.SUCCESS)}};t.idleWake=u,c!==1/0&&(s=setTimeout(u,Math.max(0,c))),c>=1&&c<4&&fo(u,c),t.watchIrqWord(u,c===1/0?6e4:Math.max(0,c))})}),sched_yield:new WebAssembly.Suspending(()=>t.result?so():(t.stats.yields++,ho().then(()=>t.result?so():q.SUCCESS))),proc_exit:new WebAssembly.Suspending(t=>(e.exit(t),so()))}}},_o=class{next=0;held=/* @__PURE__ */ new Map;emit;constructor(e){this.emit=e}get empty(){return this.held.size===0}put(e,t){if(e!==this.next)(e-this.next|0)<0?this.emit(t):this.held.set(e,t);else if(this.next=e+1|0,this.emit(t),this.held.size)for(let e=this.held.get(this.next);e;e=this.held.get(this.next))this.held.delete(this.next),this.next=this.next+1|0,this.emit(e)}flush(){if(!this.held.size)return;let e=this.next,t=[...this.held.keys()].sort((t,n)=>(t-e|0)-(n-e|0));for(let e of t){let t=this.held.get(e);this.held.delete(e),this.next=e+1|0,this.emit(t)}}};const vo=875713112,yo={width:640,height:480};var bo=class{enabled;#e;#t=null;addr=0;#n=null;#r=null;probed=!1;stats={attaches:0,detaches:0};#i;#a;#o;constructor(e){this.enabled=!!e.enabled,this.#e=e.enabled??!1,this.#i=e.memory,this.#a=e.onChange,this.#o=e.log??(()=>{})}#s(e){let t=this.#t;if(!t?.dpi||!(t.dpi>0)||!e.width||!e.height)return 0;let n=Math.min(t.width/e.width,t.height/e.height),r=e=>Math.min(65535,Math.max(1,Math.round(e*n*25.4/t.dpi)));return(r(e.width)<<16|r(e.height))>>>0}get mode(){return this.#r?.mode??this.#n}wantedSize(){let e=yo;try{let t=this.#e;typeof t==`function`?e=t():typeof t==`object`&&(e=t)}catch(e){this.#o(`[display] size callback failed: ${e}`)}return e}setSize(e){this.enabled&&(this.#e=e)}setScanout(e){if(e||this.#r){this.#r=e,e?this.stats.attaches++:this.stats.detaches++;try{this.#a?.(this.mode)}catch{}}}imports(){return{wasm_driver_fb_init:()=>(this.probed=!0,this.enabled?0n:-BigInt(19)),wasm_driver_fb_mode:()=>{let e=this.wantedSize();this.#t=e;let t=Math.min(65535,Math.max(1,Math.round(e.width)||yo.width)),n=Math.min(65535,Math.max(1,Math.round(e.height)||yo.height));return(t<<16|n)>>>0},wasm_driver_fb_attach:(e,t,n,r,i)=>{let a=Number(e);if(a){let e={width:t>>>0,height:n>>>0,stride:r>>>0,format:i>>>0};if(e.format!==875713112&&e.format!==875713089||e.stride<e.width*4||a%4||a+e.stride*e.height>this.#i().buffer.byteLength)return this.#o(`[display] unusable framebuffer at 0x${a.toString(16)}: ${JSON.stringify(e)}`),0;this.addr=a,this.#n=e,this.stats.attaches++}else this.addr=0,this.#n=null,this.stats.detaches++;if(!this.#r)try{this.#a?.(this.mode)}catch{}return this.#n?this.#s(this.#n):0}}}saveState(){let e=this.#t,t=this.#n;return{addr:this.addr,mode:t&&{...t},offered:e&&{width:e.width,height:e.height,dpi:e.dpi}}}restoreState(e){if(this.probed=!0,this.#t=e.offered,this.addr=e.mode?e.addr:0,this.#n=e.mode&&this.addr?{...e.mode}:null,this.#n)try{this.#a?.(this.#n)}catch{}}pixels(){if(this.#r)return this.#r.pixels();let e=this.#n;return!e||!this.addr?null:new Uint8Array(this.#i().buffer,this.addr,e.stride*e.height)}readRGBA(e){let t=this.mode,n=this.pixels();if(!t||!n)return null;let{width:r,height:i,format:a,stride:o}=t;return{width:r,height:i,data:xo(n,r,i,e,a,o)}}};function xo(e,t,n,r,i=vo,a=t*4){let o=t*n,s=r&&r.length===o*4?r:new Uint8ClampedArray(o*4),c=new Uint32Array(s.buffer,s.byteOffset,o),l=a/4,u=l===t,d=new Uint32Array(e.buffer,e.byteOffset,o?(n-1)*l+t:0),f=i===875713089?0:4278190080,p=u?1:n,m=u?o:t;for(let e=0;e<p;e++){let n=e*l,r=e*t,i=u?So(d,c,f):0;for(let e=i;e<m;e++){let t=d[n+e];c[r+e]=f|t&4278255360|(t&255)<<16|t>>>16&255}}return s}function So(e,t,r){if(e.length<1024||e.buffer===t.buffer)return 0;let i=n();if(!i)return 0;let a=e.byteLength-e.byteLength%16,o=new Uint8Array(e.buffer,e.byteOffset,a),s=new Uint8Array(t.buffer,t.byteOffset,a);for(let e=0;e<a;e+=i.scratch.length){let t=o.subarray(e,e+i.scratch.length);i.scratch.set(t),i.rgba(t.length,r),s.set(i.scratch.subarray(0,t.length),e)}return a/4}const Co=32767,wo=4096;var To=class{enabled;probed=!1;mask=0;stats={delivered:0,dropped:0};#e=[];#t=/* @__PURE__ */ new Set;#n=/* @__PURE__ */ new Set;#r=/* @__PURE__ */ new Set;#i=[-1,-1];#a;#o;#s;constructor(e){this.enabled=!!e.enabled,this.#a=e.memory,this.#o=e.raise,this.#s=e.onChange}get keyboardOpen(){return!!(this.mask&1)}get mouseOpen(){return!!(this.mask&2)}get tabletOpen(){return!!(this.mask&4)}get state(){return{keyboard:this.keyboardOpen,mouse:this.mouseOpen,tablet:this.tabletOpen}}key(e,t){if(t){if(!this.keyboardOpen)return this.#c();if(this.#t.has(e))return!0;this.#t.add(e)}else if(!this.#t.delete(e))return!1;return this.#l(0,[1,e,+!!t])}button(e,t){if(t){if(!this.mouseOpen)return this.#c();if(this.#n.has(e))return!0;this.#n.add(e)}else if(!this.#n.delete(e))return!1;return this.#l(1,[1,e,+!!t])}move(e,t){if(e=Math.round(e),t=Math.round(t),!this.mouseOpen||this.#e.length>=wo*4)return this.#c();let n=[];return e&&n.push(2,0,e),t&&n.push(2,1,t),!n.length||this.#l(1,n)}wheel(e){return e=Math.round(e),this.mouseOpen?!e||this.#l(1,[2,8,e]):this.#c()}moveTo(e,t){if(!this.tabletOpen||this.#e.length>=wo*4)return this.#c();let n=Math.min(Co,Math.max(0,Math.floor(e*32768))),r=Math.min(Co,Math.max(0,Math.floor(t*32768))),i=[];return n!==this.#i[0]&&i.push(3,0,n),r!==this.#i[1]&&i.push(3,1,r),this.#i=[n,r],!i.length||this.#l(2,i)}tabletButton(e,t){if(t){if(!this.tabletOpen)return this.#c();if(this.#r.has(e))return!0;this.#r.add(e)}else if(!this.#r.delete(e))return!1;return this.#l(2,[1,e,+!!t])}tabletWheel(e){return e=Math.round(e),this.tabletOpen?!e||this.#l(2,[2,8,e]):this.#c()}releaseAll(){for(let e of[...this.#t])this.key(e,!1);for(let e of[...this.#n])this.button(e,!1);for(let e of[...this.#r])this.tabletButton(e,!1)}saveState(){return{mask:this.mask,keys:[...this.#t],buttons:[...this.#n],tabletButtons:[...this.#r],queue:this.#e.slice()}}restoreState(e){this.probed=!0,this.mask=e.mask>>>0,this.#e=e.queue.slice(0,wo*4),this.#t=new Set(e.keys),this.#n=new Set(e.buttons),this.#r=new Set(e.tabletButtons),this.#i=[-1,-1],this.releaseAll(),this.#e.length&&this.#o();try{this.#s?.(this.state)}catch{}}#c(){return this.stats.dropped++,!1}#l(e,t){for(let n=0;n<t.length;n+=3)this.#e.push(e,t[n],t[n+1],t[n+2]);return this.#e.push(e,0,0,0),this.#o(),!0}imports(){return{wasm_driver_input_init:()=>(this.probed=!0,this.enabled?0n:-BigInt(19)),wasm_driver_input_read:(e,t)=>{let n=Math.min(Number(t),this.#e.length/4);if(!n)return 0n;let r=new DataView(this.#a().buffer,Number(e),n*12),i=this.#e;for(let e=0;e<n;e++)r.setUint16(e*12,i[e*4],!0),r.setUint16(e*12+2,i[e*4+1],!0),r.setUint16(e*12+4,i[e*4+2],!0),r.setUint16(e*12+6,0,!0),r.setInt32(e*12+8,i[e*4+3],!0);return i.splice(0,n*4),this.stats.delivered+=n,BigInt(n)},wasm_driver_input_state:e=>{let t=this.mask&~e;if(this.mask=e>>>0,t&1)for(let e of[...this.#t])this.key(e,!1);if(t&2)for(let e of[...this.#n])this.button(e,!1);if(t&4)for(let e of[...this.#r])this.tabletButton(e,!1);t&4&&(this.#i=[-1,-1]);try{this.#s?.(this.state)}catch{}}}}};(()=>{let e={Escape:1,Minus:12,Equal:13,Backspace:14,Tab:15,BracketLeft:26,BracketRight:27,Enter:28,ControlLeft:29,Semicolon:39,Quote:40,Backquote:41,ShiftLeft:42,Backslash:43,Comma:51,Period:52,Slash:53,ShiftRight:54,NumpadMultiply:55,AltLeft:56,Space:57,CapsLock:58,NumLock:69,ScrollLock:70,Numpad7:71,Numpad8:72,Numpad9:73,NumpadSubtract:74,Numpad4:75,Numpad5:76,Numpad6:77,NumpadAdd:78,Numpad1:79,Numpad2:80,Numpad3:81,Numpad0:82,NumpadDecimal:83,IntlBackslash:86,F11:87,F12:88,IntlRo:89,NumpadEnter:96,ControlRight:97,NumpadDivide:98,PrintScreen:99,AltRight:100,Home:102,ArrowUp:103,PageUp:104,ArrowLeft:105,ArrowRight:106,End:107,ArrowDown:108,PageDown:109,Insert:110,Delete:111,AudioVolumeMute:113,AudioVolumeDown:114,AudioVolumeUp:115,Power:116,NumpadEqual:117,Pause:119,NumpadComma:121,IntlYen:124,MetaLeft:125,MetaRight:126,ContextMenu:127};`1234567890`.split(``).forEach((t,n)=>e[`Digit${t}`]=2+n);for(let[t,n]of[[`QWERTYUIOP`,16],[`ASDFGHJKL`,30],[`ZXCVBNM`,44]])t.split(``).forEach((t,r)=>e[`Key${t}`]=n+r);for(let t=1;t<=10;t++)e[`F${t}`]=58+t;for(let t=13;t<=24;t++)e[`F${t}`]=170+t;return Object.freeze(e)})();const Eo=[`none`,`entry`,`reference`,`decoded`,`compiled`,`budget`],Do=4294967294;function Oo(e,t,n,r,i,a,o,s,c){let l=e.get(t);l||e.set(t,l={path:n,at:r,pid:i,time:0,insns:0,tiers:[0,0,0,0,0,0],comms:/* @__PURE__ */ new Map,pids:/* @__PURE__ */ new Set}),s?(l.time++,l.tiers[c]++):l.insns++,l.comms.set(o,(l.comms.get(o)??0)+1),l.pids.add(a)}function ko(e){let t=``,n=0;for(let[r,i]of e.comms)i>n&&(t=r,n=i);return t}function Ao(e){if(!e.some(e=>e))return{};let t=0;for(let n=1;n<Eo.length;n++)e[n]>e[t]&&(t=n);return{tier:Eo[t],tiers:Object.fromEntries(Eo.map((t,n)=>[t,e[n]]).filter(([,e])=>e))}}const jo=(e,t)=>t.timeSamples-e.timeSamples||t.insnSamples-e.insnSamples,Mo=e=>`0x${e.toString(16)}`,No=new TextDecoder;function Po(e){let t=e.exports?.kw_prof;if(!(t instanceof WebAssembly.Global))return;let n=Number(t.value);return new DataView(e.memory.buffer).getUint32(n,!0)===2?n:void 0}function Fo(e){let t=Po(e);t!==void 0&&new DataView(e.memory.buffer).setUint32(t+4,0,!0)}var Io=class{hz;insns;k;addr=0;nr=0;ringSize=0;rec=0;stride=0;rings=0;dropBase=[];sampler=null;ctl=null;timer;t0=0;tEnd=0;rowMap=/* @__PURE__ */ new Map;procPageMap=/* @__PURE__ */ new Map;siteMap=/* @__PURE__ */ new Map;pageMap=/* @__PURE__ */ new Map;fileMap=/* @__PURE__ */ new Map;where={file:0,anon:0,noName:0,unknown:0};paths=[];maxFiles=0;pathSize=0;commMap=/* @__PURE__ */ new Map;perCpu=[];constructor(e){this.hz=Math.max(0,Math.min(1e4,Number(e.hz??1e3)||0)),this.insns=Math.max(0,Math.floor(Number(e.insns??1e6)||0)),this.insns&&this.insns<1e3&&(this.insns=1e3)}attach(e,t){let n=Po(e);if(n===void 0)return e.log(`[host] profile: this kernel has no profiler (kw_prof); nothing is sampled`),!1;this.k=e,this.addr=n;let r=new DataView(e.memory.buffer);this.nr=r.getUint32(n+16,!0),this.ringSize=r.getUint32(n+20,!0),this.rec=r.getUint32(n+24,!0),this.stride=r.getUint32(n+28,!0),this.rings=n+r.getUint32(n+32,!0),this.maxFiles=r.getUint32(n+44,!0),this.pathSize=r.getUint32(n+48,!0);let i=Math.min(e.cpus,this.nr);for(let e=0;e<this.nr;e++){let t=this.rings+e*this.stride;r.setUint32(t+32,r.getUint32(t+0,!0),!0),this.dropBase[e]=r.getUint32(t+4,!0)}this.perCpu=Array.from({length:i},(e,t)=>({cpu:t,ticks:0,missed:0,user:0,kernel:0,idle:0,insns:0,dropped:0}));let a=this.insns?2:0;if(this.hz&&!e.sharedMemory?(e.log(`[host] profile: time samples need the kernel's memory shared (the SMP kernel: --cpus 2 or more); instruction samples only`),this.hz=0):this.hz&&!t&&(e.log(`[host] profile: this platform starts no sampler thread; instruction samples only`),this.hz=0),this.hz){let o=new SharedArrayBuffer(4*(1+2*i));this.ctl=new Int32Array(o);try{this.sampler=t({buffer:e.memory.buffer,irq0:e.irqAddr??0,words:n+56,cpus:i,bit:r.getUint32(n+36,!0),periodMs:1e3/this.hz,ctl:o}),a|=1}catch(t){e.log(`[host] profile: cannot start the sampler (${t?.message??t}); instruction samples only`),this.hz=0,this.ctl=null}}return r.setBigUint64(n+8,BigInt(this.insns),!0),r.setUint32(n+4,a,!0),this.t0=performance.now(),this.timer=setInterval(()=>this.drain(),20),this.timer.unref?.(),!0}stop(){this.k&&!this.tEnd&&(this.drain(),this.tEnd=performance.now(),clearInterval(this.timer),this.timer=void 0,this.sampler?.stop(),this.sampler=null)}drain(){let e=this.k;if(!e||this.tEnd)return;let t=e.memory.buffer,n=new DataView(t),r=e.sharedMemory?new Int32Array(t):null,i=new Uint8Array(t);for(let e=0;e<this.perCpu.length;e++){let t=this.rings+e*this.stride,a=(r?Atomics.load(r,t+0>>2):n.getUint32(t+0,!0))>>>0,o=n.getUint32(t+32,!0);if(a!==o){for(;o!==a;o=o+1>>>0){let e=t+64+o%this.ringSize*this.rec;this.add(n,i,e)}r?Atomics.store(r,t+32>>2,o|0):n.setUint32(t+32,o,!0)}}}pathOf(e,t,n){if(n>this.paths.length){let n=this.k,r=this.addr+52,i=Math.min(this.maxFiles,n.sharedMemory?Atomics.load(new Int32Array(e.buffer),r>>2)>>>0:e.getUint32(r,!0)),a=e.getUint32(this.addr+40,!0);for(let e=this.paths.length;e<i&&a;e++){let n=a+e*this.pathSize,r=n;for(;r<n+this.pathSize&&t[r]!==0;)r++;this.paths.push(No.decode(t.slice(n,r)))}}return this.paths[n-1]??`[file ${n}]`}add(e,t,n){let r=e.getUint8(n+34),i=this.perCpu[e.getUint16(n+32,!0)],a=n+40;for(;a<n+40+16&&t[a]!==0;)a++;let o=No.decode(t.slice(n+40,a)),s=e.getUint32(n+28,!0)||e.getUint32(n+24,!0),c=e.getBigUint64(n+0,!0),l=this.commMap.get(o);if(l||this.commMap.set(o,l={comm:o,user:0,kernel:0,idle:0,insns:0}),r===3){l.idle++,i&&i.idle++;return}let u=`${o}\\0${s}\\0${c}`,d=this.rowMap.get(u);d||this.rowMap.set(u,d={comm:o,pid:s,pc:c,time:0,kernel:0,insns:0,tiers:[0,0,0,0,0,0],blocks:/* @__PURE__ */ new Map});let f=c;if(r===1){d.time++,l.user++,i&&i.user++;let t=e.getUint8(n+35);d.tiers[t<Eo.length?t:0]++;let r=e.getBigUint64(n+8,!0);r&&(d.blocks.set(r,(d.blocks.get(r)??0)+1),f=r)}else if(r===2){d.kernel++,l.kernel++,i&&i.kernel++;return}else if(r===4)d.insns++,l.insns++,i&&i.insns++;else return;let p=r===1,m=p?Math.min(e.getUint8(n+35),Eo.length-1):0,h=e.getUint32(n+36,!0),g,_,v;h===0||h===Do||h===4294967295?(g=h===0?`[anon]`:`[unknown]`,_=f,v=s,h===0?this.where.anon++:h===Do?this.where.noName++:this.where.unknown++):(g=this.pathOf(e,t,h),_=e.getBigUint64(n+56,!0),this.where.file++);let y=v===void 0?g:`${g}\\0${v}`;Oo(this.siteMap,`${y}\\0${_}`,g,_,v,s,o,p,m),Oo(this.pageMap,`${y}\\0${_>>12n}`,g,_&-4096n,v,s,o,p,m),Oo(this.fileMap,g,g,0n,void 0,s,o,p,m);let b=f&-4096n,x=`${o}\\0${s}\\0${b}`,S=this.procPageMap.get(x);S||this.procPageMap.set(x,S={comm:o,pid:s,page:Mo(b),path:g,timeSamples:0,insnSamples:0}),p?S.timeSamples++:S.insnSamples++}report(){this.drain();let e=this.k;if(e&&this.ctl){let e=this.perCpu.length;for(let t of this.perCpu)t.ticks=Atomics.load(this.ctl,1+t.cpu),t.missed=Atomics.load(this.ctl,1+e+t.cpu)}if(e){let t=new DataView(e.memory.buffer);for(let e of this.perCpu)e.dropped=t.getUint32(this.rings+e.cpu*this.stride+4,!0)-(this.dropBase[e.cpu]??0)>>>0}let t=e=>this.perCpu.reduce((t,n)=>t+n[e],0),n=[...this.rowMap.values()].map(e=>{let t={comm:e.comm,pid:e.pid,pc:Mo(e.pc),timeSamples:e.time,kernelSamples:e.kernel,insnSamples:e.insns};if(e.time){Object.assign(t,Ao(e.tiers));let n=0n,r=0;for(let[t,i]of e.blocks)i>r&&(n=t,r=i);r&&(t.prevBlockPc=Mo(n),t.prevBlockShare=Math.round(r/e.time*1e3)/1e3)}return t}).sort((e,t)=>t.timeSamples-e.timeSamples||t.insnSamples-e.insnSamples||t.kernelSamples-e.kernelSamples),r=e=>e.pids.size,i=[...this.siteMap.values()].map(e=>({path:e.path,off:Mo(e.at),...e.pid===void 0?{}:{pid:e.pid},processes:r(e),comm:ko(e),timeSamples:e.time,insnSamples:e.insns,...Ao(e.tiers)})).sort(jo),a=[...this.pageMap.values()].map(e=>({path:e.path,page:Mo(e.at),...e.pid===void 0?{}:{pid:e.pid},processes:r(e),comm:ko(e),timeSamples:e.time,insnSamples:e.insns})).sort(jo),o=[...this.fileMap.values()].map(e=>({path:e.path,processes:r(e),timeSamples:e.time,insnSamples:e.insns})).sort(jo),s=this.paths.length;if(e){let t=new DataView(e.memory.buffer);s=Math.min(this.maxFiles,t.getUint32(this.addr+52,!0))}return{version:2,hz:this.hz,timeSampling:!!this.ctl,insnPeriod:this.insns,durationMs:Math.round((this.tEnd||performance.now())-this.t0),cpus:this.perCpu.length,totals:{user:t(`user`),kernel:t(`kernel`),idle:t(`idle`),insns:t(`insns`),dropped:t(`dropped`),ticks:t(`ticks`),missed:t(`missed`)},perCpu:this.perCpu.map(e=>({...e})),comms:[...this.commMap.values()].map(e=>({...e})).sort((e,t)=>t.user+t.kernel-(e.user+e.kernel)||t.insns-e.insns),where:{...this.where,named:s,maxFiles:this.maxFiles},files:o,pages:a,sites:i,rows:n,procPages:[...this.procPageMap.values()].map(e=>({...e})).sort(jo)}}};const Lo=.2;function Ro(e=32768){if(!Number.isInteger(e)||e<1024||e&e-1)throw RangeError(`capture ring size must be a power of two >= 1024 samples, got ${e}`);return new SharedArrayBuffer(64+e*4)}function zo(e){let t=e.byteLength-64>>2;if(t<1024||t&t-1)throw RangeError(`invalid capture ring byteLength ${e.byteLength}`);return{ctrl:new Int32Array(e,0,16),data:new Float32Array(e,64,t),mask:t-1}}var Bo=class{#e=!1;underruns=0;skipped=0;reset(){this.#e=!1}plan(e,t,n){let r=Math.ceil(.05*n),i=Math.ceil(Lo*n),a=0;if(e>i&&(a=e-r,e=r,this.skipped+=a),!this.#e){if(e<r)return{skip:a,take:0};this.#e=!0}let o=Math.min(e,t);return o<t&&(this.#e=!1,this.underruns++),{skip:a,take:o}}},Vo=class{buffer;#e;#t;#n;#r=new Bo;constructor(e){this.buffer=e;let t=zo(e);this.#e=t.ctrl,this.#t=t.data,this.#n=t.mask}start(e){Atomics.store(this.#e,1,Atomics.load(this.#e,0)),Atomics.add(this.#e,3,1),Atomics.store(this.#e,2,e|0),this.#r.reset()}stop(){Atomics.store(this.#e,2,0)}read(e,t){let n=Atomics.load(this.#e,0),r=Atomics.load(this.#e,1),{skip:i,take:a}=this.#r.plan(n-r|0,e.length,t);i&&Atomics.add(this.#e,5,i),r=r+i|0;for(let t=0;t<a;t++)e[t]=this.#t[r+t&this.#n];return Atomics.store(this.#e,6,this.#r.underruns),Atomics.store(this.#e,1,r+a|0),a}counts(){return{dropped:Atomics.load(this.#e,4),skipped:Atomics.load(this.#e,5),underruns:Atomics.load(this.#e,6)}}},Ho=class{#e=[];#t=0;#n=0;#r=0;#i=new Bo;start(e){this.#e=[],this.#t=this.#n=0,this.#r=e,this.#i.reset()}stop(){this.start(0)}get rate(){return this.#r}get queued(){return this.#n}push(e,t){if(!this.#r||t!==this.#r||!e.length)return;this.#e.push(e),this.#n+=e.length;let n=Math.ceil(2*Lo*t);for(;this.#n>n&&this.#e.length>1;)this.#a(this.#e[0].length-this.#t)}#a(e){for(;e>0&&this.#e.length;){let t=this.#e[0],n=Math.min(e,t.length-this.#t);this.#t+=n,this.#n-=n,e-=n,this.#t>=t.length&&(this.#e.shift(),this.#t=0)}}read(e,t){if(!this.#r||t!==this.#r)return 0;let{skip:n,take:r}=this.#i.plan(this.#n,e.length,t);this.#a(n);let i=0;for(;i<r;){let t=this.#e[0],n=Math.min(r-i,t.length-this.#t);e.set(t.subarray(this.#t,this.#t+n),i),i+=n,this.#a(n)}return r}counts(){return{skipped:this.#i.skipped,underruns:this.#i.underruns}}};const Uo=[`close`,`open`,`prepare`,`start`,`stop`];var Wo=class{enabled;probed=!1;state={open:!1,playing:!1,format:null};stats={opens:0,starts:0,stops:0,chunks:0,frames:0,maxLagMs:0};captureEnabled;captureState={open:!1,playing:!1,format:null};captureStats={opens:0,starts:0,stops:0,frames:0,silentFrames:0};#e;#t;#n=/* @__PURE__ */ new Float32Array(2048);#r;#i;#a;#o=0;#s=0;constructor(e){if(this.enabled=!!e.enabled,this.#r=typeof e.enabled==`object`?e.enabled:{},this.#i=e.memory,this.#a=e.log??(()=>{}),this.captureEnabled=!!e.capture,this.#e=typeof e.capture==`object`?e.capture:{},this.#e.onRing&&Ko()){let e=Ro();this.#t=new Vo(e);try{this.#e.onRing(e)}catch(e){this.#a(`[sound] onRing failed: ${e}`)}}else this.#e.onRing&&!this.#e.read&&this.#a(`[sound] the capture source has only onRing, which needs shared memory: the guest records silence`)}get capturing(){return this.captureState.playing}#c(e,t){let n=this.captureState;e===`open`&&this.captureStats.opens++,e===`start`&&this.captureStats.starts++,e===`stop`&&this.captureStats.stops++,this.#l({open:e!==`close`,playing:e===`start`,format:e===`prepare`?t:e===`open`||e===`close`?null:n.format},e)}#l(e,t){this.captureState=e,t===`start`&&e.format?this.#t?.start(e.format.rate):t!==`start`&&this.#t?.stop();try{this.#e.onState?.(e,t)}catch(e){this.#a(`[sound] capture onState failed: ${e}`)}}closeCapture(){this.captureState.open&&this.#c(`close`,null)}saveCaptureState(){let e=this.captureState;return{state:{open:e.open,playing:e.playing,format:e.format&&{...e.format}}}}restoreCaptureState(e){this.probed=!0,this.captureState={open:!1,playing:!1,format:null},Go(e.state,(e,t)=>this.#l(e,t))}get playing(){return this.state.playing}#u(e,t){let n=this.state;e===`open`&&this.stats.opens++,e===`start`&&(this.stats.starts++,this.#o=performance.now(),this.#s=0),e===`stop`&&this.stats.stops++,this.state={open:e!==`close`,playing:e===`start`,format:e===`prepare`?t:e===`open`||e===`close`?null:n.format};try{this.#r.onState?.(this.state,e)}catch(e){this.#a(`[sound] onState failed: ${e}`)}}saveState(){let e=this.state;return{state:{open:e.open,playing:e.playing,format:e.format&&{...e.format}}}}restoreState(e){this.probed=!0,this.state={open:!1,playing:!1,format:null},this.#o=performance.now(),this.#s=0,Go(e.state,(e,t)=>{this.state=e;try{this.#r.onState?.(e,t)}catch(e){this.#a(`[sound] onState failed: ${e}`)}})}#d(e,t,n,r){let i=Uo[e];if(!i)return null;let a=null;if(i===`prepare`){let e=r===1?1:r===2?2:0;if(!e||n<1||n>2||!t)return this.#a(`[sound] unexpected format: rate ${t}, ${n} channels, format ${r}`),null;a={rate:t,channels:n,format:r,frameBytes:e*n}}return i===`stop`&&t===1&&(i=`drain`),{ev:i,format:a}}imports(){return{wasm_driver_sound_init:()=>{if(this.probed=!0,!this.enabled&&!this.captureEnabled)return-BigInt(19);let e=Math.round(this.#r.rate??0);return BigInt((e>0&&e<1e6?e:0)|(this.captureEnabled?1073741824:0))},wasm_driver_sound_event:(e,t,n,r)=>{let i=this.#d(e,t,n,r);i&&this.#u(i.ev,i.format)},wasm_driver_sound_capture_event:(e,t,n,r)=>{let i=this.#d(e,t,n,r);i&&this.#c(i.ev,i.format)},wasm_driver_sound_read:(e,t)=>{let n=this.captureState.format,r=Number(t);if(!n||r<=0||!this.captureState.playing)return 0n;let i=Number(e),a=this.#i().buffer;if(i+r>a.byteLength)return 0n;let o=Math.floor(r/n.frameBytes);this.#n.length<o&&(this.#n=new Float32Array(o));let s=this.#n.subarray(0,o),c=0;try{c=this.#t?this.#t.read(s,n.rate):this.#e.read?.(s,n.rate)??0}catch(e){this.#a(`[sound] capture read failed: ${e}`)}return c=Math.max(0,Math.min(o,Math.floor(Number(c)||0))),this.captureStats.frames+=o,this.captureStats.silentFrames+=o-c,c&&qo(s,c,n,new Uint8Array(a,i,c*n.frameBytes)),BigInt(c*n.frameBytes)},wasm_driver_sound_write:(e,t)=>{let n=this.state.format,r=Number(t);if(!n||r<=0)return 0n;let i=Number(e),a=this.#i().buffer;if(i+r>a.byteLength)return 0n;let o=Math.floor(r/n.frameBytes),s=((performance.now()-this.#o)*n.rate/1e3-this.#s)*1e3/n.rate;s>this.stats.maxLagMs&&(this.stats.maxLagMs=s),this.#s+=o,this.stats.chunks++,this.stats.frames+=o;let c=this.#r.onChunk;if(!c)return 0n;let l=new Uint8Array(a,i,o*n.frameBytes).slice(),u=0;try{u=c({format:n,data:l,frames:o})}catch(e){this.#a(`[sound] onChunk failed: ${e}`)}return BigInt(Math.max(0,Math.round(u||0)))}}}};function Go(e,t){let{open:n,playing:r,format:i}=e;n&&(t({open:!0,playing:!1,format:null},`open`),i&&t({open:!0,playing:!1,format:{...i}},`prepare`),i&&r&&t({open:!0,playing:!0,format:{...i}},`start`))}const Ko=()=>typeof SharedArrayBuffer==`function`&&typeof Atomics==`object`&&globalThis.crossOriginIsolated!==!1;function qo(e,t,n,r){let i=n.channels;if(n.format===1){for(let n=0;n<t;n++){let t=Math.max(0,Math.min(255,Math.round(e[n]*128)+128));for(let e=0;e<i;e++)r[n*i+e]=t}return}let a=new DataView(r.buffer,r.byteOffset,r.byteLength);for(let n=0;n<t;n++){let t=Math.max(-32768,Math.min(32767,Math.round(e[n]*32768)));for(let e=0;e<i;e++)a.setInt16((n*i+e)*2,t,!0)}}const Jo=[`display`,`sound`,`soundIn`,`camera`,`vsock`,`shm`,`network`,`gpu`];var Yo=class extends Error{timedOut;constructor(e,t={}){super(e,t.cause===void 0?void 0:{cause:t.cause}),this.name=`SnapshotCommitError`,this.timedOut=!!t.timedOut}};function Xo(e,t,n=1e3){let r=t,i=performance.now(),a,o=()=>{let t=performance.now();r-=Math.min(t-i,2*n),i=t,r<=0?e():a=setTimeout(o,Math.min(n,r))};return a=setTimeout(o,Math.min(n,t)),()=>clearTimeout(a)}function Zo(e,t,n){for(let n of Jo){let r=n in e&&e[n]!==void 0;if(r&&!t[n])return`the snapshot has a ${n} device, which this machine is not given`;if(!r&&t[n])return`the snapshot has no ${n} device, but this machine is given one`}let r=e.network?.mac;return r&&n&&(r.length!==n.length||r.some((e,t)=>e!==n[t]))?`the network device has another MAC than in the snapshot`:null}function Qo(e,t){let n=Math.min(e.cpus??1,16);return t=Math.min(t,16),n===t?null:`the snapshot has ${n} CPU${n===1?``:`s`}, this machine has ${t}`}const $o=e=>`wd${String.fromCharCode(97+e)}`;function es(e,t){for(let n=0;n<Math.max(e.length,t.length);n++){let r=e[n],i=t[n];if(!i)return`disk ${$o(n)} (${r.name}) is missing: the snapshot has ${e.length} disk(s), ${t.length} given`;if(!r)return`disk ${$o(n)} was not in the snapshot: it has ${e.length} disk(s), ${t.length} given`;if(typeof i.snapshotState!=`function`)return`disk ${$o(n)} cannot be checked against the snapshot (no snapshotState)`;let a;try{a=i.snapshotState()}catch(e){return`disk ${$o(n)}: ${e.message}`}if(a.identity!==r.identity)return`disk ${$o(n)} (${a.name}) is not the disk of the snapshot (${r.name})`;if(a.gen!==r.gen)return`disk ${$o(n)} (${a.name}) was written after the snapshot (generation ${a.gen}, the snapshot has ${r.gen})`;if((a.stamp??``)!==(r.stamp??``))return ts(`disk ${$o(n)} (${a.name})`,r,a)}return null}function ts(e,t,n){let r=/^sha256=(.*)$/.exec(t.stamp??``)?.[1],i=/^sha256=(.*)$/.exec(n.stamp??``)?.[1];if(r&&i)return`${e} was given the SHA-256 ${i}, the snapshot's image has ${r}`;if(r)return`${e}: the snapshot knows this image by its SHA-256 (${r}): give that as the distro's sha256`;if(i)return`${e} was given a SHA-256, but the snapshot knows this image by its source (${t.stamp??`-`}): restore without sha256`;let a=`${e} was changed by another program after the snapshot (${t.stamp??`-`}, now ${n.stamp??`-`})`;return t.identity.startsWith(`distro `)?`${a}, or it is the same image from another file or URL (a snapshot taken with the image's sha256 restores from any copy)`:a}const ns=4096,rs=65536,is=/* @__PURE__ */ new WeakMap;function as(e){let t=is.get(e);return t&&t.length===Math.ceil(e.byteLength/rs)?t:void 0}const os=2**31;function ss(e){return e>=os&&typeof SharedArrayBuffer==`function`?new Uint8Array(new SharedArrayBuffer(e,{maxByteLength:e}),0,e):new Uint8Array(e)}function cs(e){return e.buffer instanceof ArrayBuffer?[e.buffer]:[]}function ls(e){let t=as(e.memory);return t?{...e,usedChunks:t}:e}function us(e,t,n){let r=ss(e.byteLength);if(!t||!n)return r.set(e),{memory:r,freeBytes:0};let i=new Uint8Array(Math.ceil(e.byteLength/rs)),a=Math.min(n,Math.floor(e.byteLength/ns),t.length*8),o=-1,s=0,c=t=>{o>=0&&(r.set(e.subarray(o*ns,t*ns),o*ns),i.fill(1,Math.floor(o*ns/rs),Math.ceil(t*ns/rs))),o=-1};for(let e=0;e<a;){let n=t[e>>3];!(e&7)&&e+8<=a&&(n===0||n===255)?(n===0?o<0&&(o=e):(c(e),s+=8),e+=8):(n&1<<(e&7)?(c(e),s++):o<0&&(o=e),e++)}return c(a),a*ns<e.byteLength&&(r.set(e.subarray(a*ns),a*ns),i.fill(1,Math.floor(a*ns/rs))),is.set(r,i),{memory:r,freeBytes:s*ns}}new TextEncoder,new TextDecoder;function ds(e,t){let n=new Int32Array(e.buffer,e.byteOffset+t,rs/4);for(let e=0;e<n.length;e+=8)if(n[e]|n[e+1]|n[e+2]|n[e+3]|n[e+4]|n[e+5]|n[e+6]|n[e+7])return!1;return!0}function fs(e,t){return i(e,t,rs)}function ps(e){let{usedChunks:t,...n}=e,r=e.memory,i=r.byteLength===0&&r.buffer.byteLength>0?new Uint8Array(r.buffer):r;return t instanceof Uint8Array&&is.set(i,t),i===r&&t===void 0?e:{...n,memory:i}}function ms(e,t,n=e.byteLength){if(e.byteLength!==t.byteLength||t.byteLength%rs||t.byteOffset%4||e.byteOffset%4){e.set(t);return}let i=as(t),a=!i&&r()?fs:ds,o=new Uint8Array(t.byteLength/rs),s=-1,c=n=>{s>=0&&e.set(t.subarray(s,n),s),s=-1};for(let r=0,l=0;r<t.byteLength;r+=rs,l++)(!i||i[l])&&!a(t,r)?(s<0&&(s=r),o[l]=1):(c(r),r<n&&!ds(e,r)&&e.fill(0,r,r+rs));c(t.byteLength),is.set(e,o)}const hs=1n<<32n;var gs=class{index;num;desc;avail;used;lastAvail=0;alive=!0;#e;#t;constructor(e,t,n,r,i,a,o){this.index=e,this.num=t,this.desc=n,this.avail=r,this.used=i,this.#e=a,this.#t=o}#n(){return new DataView(this.#e().buffer)}#r(){return!(this.#e().buffer instanceof ArrayBuffer)}#i(){let e=this.avail+2;return this.#r()?Atomics.load(new Uint16Array(this.#e().buffer,e,1),0):this.#n().getUint16(e,!0)}pending(){return this.#i()-this.lastAvail&65535}noInterrupt(){return!!(this.#n().getUint16(this.avail,!0)&1)}pop(){if(!this.alive||!this.pending())return null;let e=this.#n(),t=e.byteLength,n=e.getUint16(this.avail+4+2*(this.lastAvail%this.num),!0);if(this.lastAvail=this.lastAvail+1&65535,n>=this.num)throw Error(`queue ${this.index}: head ${n} out of range`);let r={head:n,readable:[],writable:[],writableLen:0},i=n;for(let a=0;;a++){if(a>=this.num)throw Error(`queue ${this.index}: descriptor loop at ${n}`);let o=this.desc+16*i,s=Number(e.getBigUint64(o,!0)),c=e.getUint32(o+8,!0),l=e.getUint16(o+12,!0),u=e.getUint16(o+14,!0);if(l&4)throw Error(`queue ${this.index}: indirect descriptor (not negotiated)`);if(s+c>t)throw Error(`queue ${this.index}: buffer 0x${s.toString(16)}+${c} outside memory`);if(l&2)r.writable.push({addr:s,len:c}),r.writableLen+=c;else{if(r.writable.length)throw Error(`queue ${this.index}: readable descriptor after a writable one`);r.readable.push({addr:s,len:c})}if(!(l&1))break;if(u>=this.num)throw Error(`queue ${this.index}: next ${u} out of range`);i=u}return r}read(e,t=1/0){let n=Math.min(t,e.readable.reduce((e,t)=>e+t.len,0)),r=new Uint8Array(n),i=new Uint8Array(this.#e().buffer),a=0;for(let t of e.readable){if(a>=n)break;let e=Math.min(t.len,n-a);r.set(i.subarray(t.addr,t.addr+e),a),a+=e}return r}write(e,t){let n=new Uint8Array(this.#e().buffer),r=0;for(let i of e.writable){if(r>=t.length)break;let e=Math.min(i.len,t.length-r);n.set(t.subarray(r,r+e),i.addr),r+=e}return r}push(e,t){if(!this.alive)return;let n=this.#n(),r=n.getUint16(this.used+2,!0),i=this.used+4+8*(r%this.num);n.setUint32(i,e.head,!0),n.setUint32(i+4,t,!0);let a=r+1&65535;this.#r()?Atomics.store(new Uint16Array(this.#e().buffer,this.used+2,1),0,a):n.setUint16(this.used+2,a,!0),this.#t(this)}saveState(){return{num:this.num,desc:this.desc,avail:this.avail,used:this.used,lastAvail:this.lastAvail}}},_s=class{#e=[];#t;#n;#r;probed=!1;stats={notifies:0,pushes:0,interrupts:0};constructor(e){this.#t=e.memory,this.#n=e.raise,this.#r=e.log??(()=>{})}add(e){return this.#e.push({model:e,status:0,features:0n,isr:0,queues:[]}),this.#e.length-1}get enabled(){return this.#e.length>0}configChanged(e){let t=this.#e.find(t=>t.model===e);t&&t.status&4&&(t.isr|=2,this.stats.interrupts++,this.#n())}#i(e){return this.#e[e>>>0]}#a(e){for(let t of e.queues)t&&(t.alive=!1);e.queues=[]}#o(e){e.status=0,e.features=0n,e.isr=0,this.#a(e);try{e.model.reset()}catch(e){this.#r(`[virtio] reset: ${e?.message??e}`)}}#s(e,t){this.stats.pushes++,t.noInterrupt()||(e.isr|=1,this.stats.interrupts++,this.#n())}#c(e,t){this.#r(`[virtio] device ${e.model.deviceId}: ${t?.message??t}; the device stops`),e.status|=64,this.#a(e)}imports(){return{wasm_driver_virtio_init:e=>(this.probed=!0,this.#e[e>>>0]?.model.deviceId??0),wasm_driver_virtio_features:e=>{let t=this.#i(e);return t?(t.model.features()|hs)&18446744073709551615n:0n},wasm_driver_virtio_set_features:(e,t)=>{let n=this.#i(e);if(!n)return-19;let r=n.model.features()|hs,i=BigInt.asUintN(64,t);return i&~r?-22:(n.features=i,n.model.setFeatures?.(i),0)},wasm_driver_virtio_config:(e,t,n,r,i)=>{let a=this.#i(e),o=new Uint8Array(this.#t().buffer),s=Number(n),c=r>>>0,l=t>>>0;if(!a)return;if(i){a.model.configWrite?.(l,o.slice(s,s+c));return}let u=a.model.config(),d=new Uint8Array(c);d.set(u.subarray(Math.min(l,u.length),Math.min(l+c,u.length))),o.set(d,s)},wasm_driver_virtio_status:(e,t)=>{let n=this.#i(e);if(!n)return;if(t&=255,!t){this.#o(n);return}let r=n.status;n.status=t,t&4&&!(r&4)&&n.model.ready?.(n.queues)},wasm_driver_virtio_queue_max:(e,t)=>this.#i(e)?.model.queueSizes[t>>>0]??0,wasm_driver_virtio_queue_set:(e,t,n,r,i,a)=>{let o=this.#i(e),s=t>>>0,c=n>>>0;if(!o||s>=o.model.queueSizes.length)return-2;let l=o.queues[s];if(l&&(l.alive=!1),!c)return o.queues[s]=null,0;if(c>o.model.queueSizes[s]||c&c-1)return-22;let u=this.#t().buffer.byteLength,d=[Number(r),Number(i),Number(a)];return d[0]+16*c>u||d[1]+6+2*c>u||d[2]+6+8*c>u?-22:(o.queues[s]=new gs(s,c,d[0],d[1],d[2],this.#t,e=>this.#s(o,e)),0)},wasm_driver_virtio_notify:(e,t)=>{let n=this.#i(e),r=n?.queues[t>>>0];if(this.stats.notifies++,n&&r)try{n.model.notify(r)}catch(e){this.#c(n,e)}},wasm_driver_virtio_interrupt:e=>{let t=this.#i(e);if(!t)return 0;let n=t.isr;return t.isr=0,n}}}blocker(){return this.#e.map(e=>e.model.blocker?.()??``).filter(Boolean).join(`, `)}held(){return this.#e.map(e=>e.model.held?.()??``).filter(Boolean).join(`, `)}saveState(){return this.#e.map(e=>({status:e.status,features:e.features.toString(),isr:e.isr,queues:e.queues.map(e=>e?.saveState()??null)}))}restoreState(e){this.probed=!0,e.forEach((e,t)=>{let n=this.#e[t];n&&(n.status=e.status,n.features=BigInt(e.features),n.isr=e.isr,n.model.setFeatures?.(n.features),n.queues=e.queues.map((e,t)=>{if(!e)return null;let r=new gs(t,e.num,e.desc,e.avail,e.used,this.#t,e=>this.#s(n,e));return r.lastAvail=e.lastAvail,r}),n.status&4&&n.model.ready?.(n.queues))})}};const vs=1n<<0n,ys=1n<<1n,J={GET_DISPLAY_INFO:256,RESOURCE_CREATE_2D:257,RESOURCE_UNREF:258,SET_SCANOUT:259,RESOURCE_FLUSH:260,TRANSFER_TO_HOST_2D:261,RESOURCE_ATTACH_BACKING:262,RESOURCE_DETACH_BACKING:263,GET_CAPSET_INFO:264,GET_CAPSET:265,GET_EDID:266,RESOURCE_ASSIGN_UUID:267,RESOURCE_CREATE_BLOB:268,SET_SCANOUT_BLOB:269,CTX_CREATE:512,CTX_DESTROY:513,CTX_ATTACH_RESOURCE:514,CTX_DETACH_RESOURCE:515,RESOURCE_CREATE_3D:516,TRANSFER_TO_HOST_3D:517,TRANSFER_FROM_HOST_3D:518,SUBMIT_3D:519,RESOURCE_MAP_BLOB:520,RESOURCE_UNMAP_BLOB:521,UPDATE_CURSOR:768,MOVE_CURSOR:769},Y={OK_NODATA:4352,OK_DISPLAY_INFO:4353,OK_CAPSET_INFO:4354,OK_CAPSET:4355,OK_EDID:4356,OK_RESOURCE_UUID:4357,OK_MAP_INFO:4358,ERR_UNSPEC:4608,ERR_OUT_OF_MEMORY:4609,ERR_INVALID_SCANOUT_ID:4610,ERR_INVALID_RESOURCE_ID:4611,ERR_INVALID_CONTEXT_ID:4612,ERR_INVALID_PARAMETER:4613},bs={1:[0,1,2],2:[0,1,2],3:[3,2,1],4:[3,2,1],67:[2,1,0],68:[1,2,3],121:[1,2,3],134:[2,1,0]};var X=class extends Error{code;constructor(e,t){super(t),this.code=e}},xs=class{deviceId=16;queueSizes=[256,16];stats={commands:0,errors:0,transfers:0,transferBytes:0,flushes:0,cursor:0,backend:0};#e;#t;#n;#r;#i;#a=/* @__PURE__ */ new Map;#o=null;#s=null;#c=0;#l=null;#u=!1;#d=null;#f=0;#p=0;#m=null;constructor(e){this.#e=e.memory,this.#t=e.display,this.#n=e.backend,this.#r=e.onFlush,this.#i=e.log??(()=>{})}features(){return ys|(this.#n?.features??0n)}config(){let e=/* @__PURE__ */ new Uint8Array(16),t=new DataView(e.buffer);return t.setUint32(0,this.#c,!0),t.setUint32(4,0,!0),t.setUint32(8,1,!0),t.setUint32(12,this.#n?.capsetCount??0,!0),e}configWrite(e,t){e===4&&t.length>=4&&(this.#c&=~new DataView(t.buffer,t.byteOffset).getUint32(0,!0))}set configNotifier(e){this.#m=e}displayChanged(e=!1){let t=this.#x(),n=this.#l;return!e&&(!n||n.width===t.width&&n.height===t.height&&n.dpi===t.dpi)?!1:(this.#c|=1,this.#m?.(),!0)}get displaySize(){return this.#l&&{...this.#l}}reset(){this.#p++,this.#a.clear(),this.#C(null),this.#s=null,this.#c=0,this.#u=!1,this.#d=null,this.#f=0,this.#n?.reset?.()}blocker(){return[this.#f?`virtio-gpu commands`:``,this.held()].filter(Boolean).join(`, `)}held(){let e=this.#n?.blocker?.()??``;return this.#a.size&&!e.includes(`virtio-gpu resources`)?[`virtio-gpu resources`,e].filter(Boolean).join(`, `):e}get resourceCount(){return this.#a.size}get scanoutMode(){let e=this.#o,t=this.#s;return t?{width:t.rect.width,height:t.rect.height,stride:t.rect.width*4,format:vo}:e?{width:e.rect.width,height:e.rect.height,stride:e.res.width*4,format:vo}:null}notify(e){if(e.index===1)for(let t=e.pop();t;t=e.pop())this.stats.cursor++,e.push(t,0);else this.#h(e)}#h(e){for(;!this.#u;){let t=e.pop();if(!t)return;let n=e.read(t);this.stats.commands++;let r;try{r=this.#y(n)}catch(e){r=this.#_(e)}let i=n.length>=24&&!!(new DataView(n.buffer).getUint32(4,!0)&1);r instanceof Promise?this.#g(e,t,n,r,i):i&&this.#d?this.#g(e,t,n,Promise.resolve(r),!0):this.#v(e,t,n,r)}}#g(e,t,n,r,i){let a=this.#p;this.#f++;let o=r.catch(e=>this.#_(e)),s=r=>{a===this.#p&&(this.#f--,this.#v(e,t,n,r))};if(i){let e=(this.#d??Promise.resolve()).then(()=>o).then(s);this.#d=e,e.then(()=>{this.#d===e&&(this.#d=null)})}else this.#u=!0,o.then(t=>{a===this.#p&&(s(t),this.#u=!1,this.#h(e))})}#_(e){let t=e instanceof X?e.code:Y.ERR_UNSPEC;return this.stats.errors++,e instanceof X||this.#i(`[virtio-gpu] ${e?.message??e}`),Z(t)}#v(e,t,n,r){let i=r??Z(Y.ERR_UNSPEC);if(i.length>=24&&n.length>=24){let e=new DataView(n.buffer,n.byteOffset),t=new DataView(i.buffer,i.byteOffset),r=e.getUint32(4,!0);r&1&&(t.setUint32(4,t.getUint32(4,!0)|r&3,!0),t.setBigUint64(8,e.getBigUint64(8,!0),!0),t.setUint32(16,e.getUint32(16,!0),!0),t.setUint8(20,e.getUint8(20)))}e.push(t,e.write(t,i))}#y(e){if(e.length<24)throw new X(Y.ERR_INVALID_PARAMETER,`short command`);let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=t.getUint32(0,!0),r=t=>{if(e.length<t)throw new X(Y.ERR_INVALID_PARAMETER,`command 0x${n.toString(16)}: ${e.length} bytes`)},i=e=>({x:t.getUint32(e,!0),y:t.getUint32(e+4,!0),width:t.getUint32(e+8,!0),height:t.getUint32(e+12,!0)});switch(n){case J.GET_DISPLAY_INFO:return this.#S();case J.GET_EDID:{if(r(32),t.getUint32(24,!0)!==0)throw new X(Y.ERR_INVALID_SCANOUT_ID,`edid`);let e=Z(Y.OK_EDID,1056),n=Ts(this.#x());return new DataView(e.buffer).setUint32(24,n.length,!0),e.set(n,32),e}case J.GET_CAPSET_INFO:if(r(28),t.getUint32(24,!0)>=(this.#n?.capsetCount??0))throw new X(Y.ERR_INVALID_PARAMETER,`capset index`);return this.#b(e,Y.ERR_INVALID_PARAMETER);case J.RESOURCE_CREATE_2D:{r(40);let e=t.getUint32(24,!0),n=t.getUint32(28,!0),i=t.getUint32(32,!0),a=t.getUint32(36,!0);if(!e||this.#a.has(e))throw new X(Y.ERR_INVALID_RESOURCE_ID,`create_2d`);if(!bs[n]||!i||!a||i>16384||a>16384)throw new X(Y.ERR_INVALID_PARAMETER,`create_2d`);return this.#a.set(e,{id:e,format:n,width:i,height:a,backing:null,starts:[],host:null}),Z(Y.OK_NODATA)}case J.RESOURCE_UNREF:{r(32);let n=this.#a.get(t.getUint32(24,!0));return n?(this.#o?.res===n&&this.#C(null),this.#a.delete(n.id),Z(Y.OK_NODATA)):(this.#s?.id===t.getUint32(24,!0)&&this.#C(null),this.#b(e,Y.ERR_INVALID_RESOURCE_ID))}case J.RESOURCE_ATTACH_BACKING:{r(32);let n=this.#a.get(t.getUint32(24,!0));if(!n)return this.#b(e,Y.ERR_INVALID_RESOURCE_ID);let i=t.getUint32(28,!0);r(32+16*i);let a=this.#e().buffer.byteLength,o=[],s=[],c=0;for(let e=0;e<i;e++){let n=32+16*e,r=Number(t.getBigUint64(n,!0)),i=t.getUint32(n+8,!0);if(r+i>a)throw new X(Y.ERR_INVALID_PARAMETER,`backing outside memory`);o.push({addr:r,len:i}),s.push(c),c+=i}return n.backing=o,n.starts=s,Z(Y.OK_NODATA)}case J.RESOURCE_DETACH_BACKING:{r(32);let n=this.#a.get(t.getUint32(24,!0));return n?(n.backing=null,n.starts=[],Z(Y.OK_NODATA)):this.#b(e,Y.ERR_INVALID_RESOURCE_ID)}case J.SET_SCANOUT:{r(48);let n=i(24),a=t.getUint32(40,!0),o=t.getUint32(44,!0);if(a!==0)throw new X(Y.ERR_INVALID_SCANOUT_ID,`set_scanout`);if(!o||!n.width||!n.height)return this.#C(null),this.#n?this.#b(e,Y.OK_NODATA):Z(Y.OK_NODATA);let s=this.#a.get(o);if(!s){let t=this.#n?.resource(o);if(!t)throw new X(Y.ERR_INVALID_RESOURCE_ID,`set_scanout`);if(n.x+n.width>t.width||n.y+n.height>t.height)throw new X(Y.ERR_INVALID_PARAMETER,`set_scanout rect`);return this.#w({id:o,rect:n}),this.#b(e,Y.ERR_INVALID_RESOURCE_ID)}if(n.x+n.width>s.width||n.y+n.height>s.height)throw new X(Y.ERR_INVALID_PARAMETER,`set_scanout rect`);return s.host||(s.host=new Uint8Array(s.width*s.height*4),this.#T(s,{x:0,y:0,width:s.width,height:s.height},0)),this.#C({res:s,rect:n}),Z(Y.OK_NODATA)}case J.TRANSFER_TO_HOST_2D:{r(56);let n=i(24),a=Number(t.getBigUint64(40,!0)),o=this.#a.get(t.getUint32(48,!0));if(!o)return this.#b(e,Y.ERR_INVALID_RESOURCE_ID);if(n.x+n.width>o.width||n.y+n.height>o.height)throw new X(Y.ERR_INVALID_PARAMETER,`transfer rect`);return this.stats.transfers++,o.host&&this.#T(o,n,a),Z(Y.OK_NODATA)}case J.RESOURCE_FLUSH:{r(48);let n=i(24),a=this.#a.get(t.getUint32(40,!0));if(!a){if(this.#s?.id===t.getUint32(40,!0)){this.stats.flushes++;try{this.#r?.(n)}catch{}}return this.#b(e,Y.ERR_INVALID_RESOURCE_ID)}if(this.#o?.res===a){this.stats.flushes++;try{this.#r?.(n)}catch{}}return Z(Y.OK_NODATA)}default:return this.#b(e,Y.ERR_UNSPEC)}}#b(e,t){let n=this.#n;if(!n)throw new X(t,`no backend`);return this.stats.backend++,n.command(e,{memory:this.#e,backing:e=>this.#a.get(e)?.backing??null})}#x(){return ws(this.#t.wantedSize())}#S(){let e=Z(Y.OK_DISPLAY_INFO,408),t=new DataView(e.buffer),n=this.#x();return this.#l=n,t.setUint32(32,n.width,!0),t.setUint32(36,n.height,!0),t.setUint32(40,1,!0),e}#C(e){let t=this.#o;if(this.#o=e,this.#s&&(this.#s=null,e||this.#t.setScanout(null)),!e){t&&this.#t.setScanout(null);return}let{res:n,rect:r}=e;if(t?.res===n&&t.rect.x===r.x&&t.rect.y===r.y&&t.rect.width===r.width&&t.rect.height===r.height)return;let i=n.width*4,a=r.y*i+r.x*4;this.#t.setScanout({mode:{width:r.width,height:r.height,stride:i,format:vo},pixels:()=>n.host.subarray(a)})}#w(e){let t=this.#s;this.#o=null,this.#s=e,(t?.id!==e.id||t.rect.x!==e.rect.x||t.rect.y!==e.rect.y||t.rect.width!==e.rect.width||t.rect.height!==e.rect.height)&&this.#t.setScanout({mode:{width:e.rect.width,height:e.rect.height,stride:e.rect.width*4,format:vo},pixels:()=>null})}#T(e,t,n){let r=e.host;if(!e.backing?.length)return;let i=new Uint8Array(this.#e().buffer),a=e.width*4,o=t.width*4,s=bs[e.format],c=s[0]===0&&s[1]===1&&s[2]===2,l=c?null:new Uint8Array(o);for(let u=0;u<t.height;u++){let d=(t.y+u)*a+t.x*4;if(c)this.#E(e,i,n+u*a,r,d,o);else{this.#E(e,i,n+u*a,l,0,o);for(let e=0;e<o;e+=4)r[d+e]=l[e+s[0]],r[d+e+1]=l[e+s[1]],r[d+e+2]=l[e+s[2]],r[d+e+3]=255}}this.stats.transferBytes+=o*t.height}#E(e,t,n,r,i,a){let o=e.backing,s=e.starts,c=0,l=s.length-1;for(;c<l;){let e=c+l+1>>1;s[e]<=n?c=e:l=e-1}for(let e=c;a>0&&e<o.length;e++){let c=o[e],l=n-s[e];if(l>=c.len)continue;let u=Math.min(a,c.len-l);r.set(t.subarray(c.addr+l,c.addr+l+u),i),i+=u,n+=u,a-=u}}};function Z(e,t=24){let n=new Uint8Array(t);return new DataView(n.buffer).setUint32(0,e,!0),n}const Ss=e=>Math.max(15,Math.ceil(.0276*(e+3)/.9724)),Cs=(e,t)=>Math.round((e+160)*(t+Ss(t))*60/1e4);function ws(e){let t=Math.round(e.width)||640,n=Math.round(e.height)||480;if(t>4095||n>4095){let e=Math.min(4095/t,4095/n);t=Math.min(4095,Math.round(t*e)),n=Math.min(4095,Math.round(n*e))}for(t=Math.max(64,t),n=Math.max(64,n);Cs(t,n)>65535;)t=Math.max(64,Math.floor(t*.99)),n=Math.max(64,Math.floor(n*.99));return{width:t,height:n,dpi:e.dpi}}function Ts(e){let t=/* @__PURE__ */ new Uint8Array(128);t.set([0,255,255,255,255,255,255,0]),t[8]=85,t[9]=203,t[10]=1,t[16]=1,t[17]=36,t[18]=1,t[19]=4,t[20]=165;let n=Math.min(4095,e.width),r=Math.min(4095,e.height),i=e.dpi?Math.round(e.width*25.4/e.dpi):0,a=e.dpi?Math.round(e.height*25.4/e.dpi):0;t[21]=Math.min(255,Math.round(i/10)),t[22]=Math.min(255,Math.round(a/10)),t[23]=120,t[24]=6,t.set([238,145,163,84,76,153,38,15,80,84],25);for(let e=38;e<54;e++)t[e]=1;let o=Ss(r),s=Math.min(65535,Cs(n,r));t[54]=s&255,t[55]=s>>8,t[56]=n&255,t[57]=160,t[58]=n>>8<<4,t[59]=r&255,t[60]=o&255,t[61]=r>>8<<4|o>>8,t[62]=48,t[63]=32,t[64]=54,t[65]=0;let c=Math.min(4095,i),l=Math.min(4095,a);t[66]=c&255,t[67]=l&255,t[68]=c>>8<<4|l>>8,t[71]=26,t.set([0,0,0,252,0],72);for(let e=0;e<13;e++)t[77+e]=`unkernel\n   `.charCodeAt(e);t.set([0,0,0,16,0],90),t.set([0,0,0,16,0],108);let u=0;for(let e=0;e<127;e++)u+=t[e];return t[127]=256-(u&255)&255,t}const Es=new TextDecoder;function Ds(e,t){let n=WebAssembly.Module.customSections(e,`target_features`);if(!n.length)return;let r=new Uint8Array(n[0]),i=0,a=()=>{let e=0,t=0,n;do n=r[i++],e|=(n&127)<<t,t+=7;while(n&128);return e};for(let e=a();e>0&&i<r.length;e--){let e=String.fromCharCode(r[i++]),n=a(),o=Es.decode(r.subarray(i,i+n));if(i+=n,o===t)return e!==`-`}return!1}function Os(e){return Ds(e,`memory64`)??!0}function ks(e){return Ds(e,`atomics`)??!1}function As(e){let t=t=>WebAssembly.Module.customSections(e,t)[0],n=t(`unkernel.initrd`),r=t(`unkernel.cmdline`),i=t(`unkernel.datadisk`);return{initrd:n?new Uint8Array(n):void 0,cmdline:r?Es.decode(r):void 0,datadisk:i?new Uint8Array(i):void 0}}var js=class e{opts;log;input;inputOffset;consoleSize;idleWake;resumers;onStage;exited;exitSignal;exit;result;stats;block;jit;netRx;display;evdev;sound;camera;vsock;shm;virtio;gpu;serial;bluetooth;usb;memory;memory64=!1;sharedMemory=!1;wasi;exports;irqAddr;retFromFork;bootTime=0;restored=!1;poller=null;fingerprint=``;netMac=null;snapshotWaiter=null;snapshotHeld=!1;heldDurable=null;clockEpoch=null;wallClock=()=>Date.now();onSnapshot;cpus=1;cpuLimit;secondaries=[];jitMirrors=[];standby=/* @__PURE__ */ new Map;abandoned=/* @__PURE__ */ new WeakSet;conRing=null;conFull=`wait`;conReader=null;consoleOrder=null;conDropped=0;profiler=null;constructor(e){this.opts=e,this.log=e.log??(e=>console.error(e)),this.input=[],this.inputOffset=0,this.consoleSize=0,this.idleWake=null,this.resumers=/* @__PURE__ */ new Map,this.onStage=e.onStage??(()=>{}),this.result=void 0,this.exited=new Promise(e=>this.exit=t=>{if(this.result)return;this.consoleFlush(!0),this.conRing?.close(),this.profiler?.stop(),this.result=t;for(let e of[...this.resumers.keys()])co(this.resumers,e);this.wake();let n=this.snapshotWaiter;this.snapshotWaiter=null,n?.reject(/* @__PURE__ */ Error(`snapshot: the kernel ended before its consistent point (${t.reason})`)),this.camera?.close(),this.sound?.closeCapture();try{this.onStage(`exit`,t)}catch{}e(t)});let t=new AbortController;this.exitSignal=t.signal,this.exited.then(e=>t.abort(/* @__PURE__ */ Error(`the kernel has ended (${e.reason})`))),this.stats={switches:0,idles:0,yields:0},this.block=new p(this,e.disks??[]);let n=WebAssembly.Module.imports(e.module).some(e=>e.module===`unkernel`&&e.name===`wasm_cpu_start`),r=Math.max(1,Math.floor(e.cpus??1)),i;if(r>1&&!n){let t=WebAssembly.Module.customSections(e.module,`unkernel.kernel.smp.kwpatch`).length>0;i=t?`module-not-smp`:`kernel-not-smp`,this.log(`[host] this kernel is not SMP: ${r} CPUs asked, it runs on one`+(t?` (its bundle carries the SMP kernel: compile it with loadKernelModule(source, { smp: true }))`:``))}else if(r>1&&!e.spawnCpu)i=`unsupported`,this.log(`[host] this platform cannot start CPU threads: the SMP kernel runs on one CPU`);else if(n){let t=r>1?e.whyNoCpus?.():void 0;t?(i=t.reason,this.log(`[host] cannot start CPU threads here (${t.message}): the SMP kernel runs on one CPU`)):r>16?(i=`max`,this.cpus=16,this.log(`[host] ${r} CPUs asked: the SMP kernel runs on at most 16`)):this.cpus=r}if(i&&(this.cpuLimit={requested:r,reason:i}),this.cpus>1&&this.initConsoleRing(),this.jit=new ro({enabled:e.jit,memory:()=>this.memory,memory64:()=>this.memory64,log:this.log}),this.netRx=[],this.display=new bo({enabled:e.display,memory:()=>this.memory,onChange:e.onDisplay,log:this.log}),this.evdev=new To({enabled:!!e.display,memory:()=>this.memory,raise:()=>this.raiseIrq(5),onChange:e.onInput}),this.sound=new Wo({enabled:e.sound,capture:e.soundIn,memory:()=>this.memory,log:this.log}),this.camera=new gn({enabled:e.camera,store:e.cameraStore,memory:()=>this.memory,log:this.log}),this.vsock=new Sn({enabled:e.vsock,memory:()=>this.memory,raise:()=>this.raiseIrq(6),onPacket:e.onVsockPacket,onInit:e.onVsockInit}),this.shm=new Pn({enabled:e.shm,memory:()=>this.memory,raise:()=>this.raiseIrq(7),driver:WebAssembly.Module.imports(e.module).some(e=>e.module===`unkernel`&&e.name===`wasm_driver_shm_init`)}),this.virtio=new _s({memory:()=>this.memory,raise:()=>this.raiseIrq(10),log:this.log}),this.serial=new Yn({ports:e.serialPorts,memory:()=>this.memory,raise:()=>this.raiseIrq(12),send:e.onSerial}),this.bluetooth=new rr({enabled:e.bluetooth,memory:()=>this.memory,raise:()=>this.raiseIrq(14),send:e.onBluetooth}),this.usb=new ur({ports:e.usbPorts,memory:()=>this.memory,raise:()=>this.raiseIrq(13)}),e.gpu){let t=new xs({memory:()=>this.memory,display:this.display,backend:e.gpuBackend,log:this.log});this.virtio.add(t),t.configNotifier=()=>this.virtio.configChanged(t),this.gpu=t}this.exited.then(()=>{this.vsock.close(),this.shm.close();for(let e of this.secondaries)e.terminate();for(let e of this.standby.values())e.ep.terminate();this.standby.clear()}),this.exports=void 0,this.irqAddr=void 0}receiveFrame(e){this.netRx.push(e),this.setIrqBits(4),this.wake()}raiseIrq(e){this.result||this.setIrqBits(1<<e),this.wake()}setIrqBits(e){if(this.irqAddr!==void 0){if(this.sharedMemory)Atomics.or(new Int32Array(this.memory.buffer),this.irqAddr>>2,e);else{let t=this.dv();t.setUint32(this.irqAddr,t.getUint32(this.irqAddr,!0)|e,!0)}}}clearIrqBits(e){if(this.irqAddr!==void 0){if(this.sharedMemory)Atomics.and(new Int32Array(this.memory.buffer),this.irqAddr>>2,~e);else{let t=this.dv();t.setUint32(this.irqAddr,t.getUint32(this.irqAddr,!0)&~e,!0)}}}watchIrqWord(e,t){if(!this.secondaries.length||this.irqAddr===void 0)return;let n=Atomics.waitAsync(new Int32Array(this.memory.buffer),this.irqAddr>>2,0,t);n.async?n.value.then(e):n.value===`not-equal`&&queueMicrotask(e)}jitStatsPerCpu(){return[{...this.jit.stats},...this.jitMirrors.map(Ha)]}jitStatsAll(){return Wa(this.jit.stats,this.jitMirrors.map(Ha))}kwemuStatsPerCpu(){return[this.jit.kwemuStats(),...this.jitMirrors.map(e=>this.jit.kwemuStats(Ua(e)))]}sharedClock(){return this.clockEpoch||(this.clockEpoch=new Float64Array(new SharedArrayBuffer(8)),this.clockEpoch[0]=performance.timeOrigin-this.wasi.monoOffset),this.clockEpoch}advanceClock(e){e>0&&(this.wasi.monoOffset+=e,this.clockEpoch&&(this.clockEpoch[0]=performance.timeOrigin-this.wasi.monoOffset))}startCpu(e,t){if(!this.opts.spawnCpu||e<1||e>=this.cpus||this.result)return-38;if(!this.secondaries.length&&!this.standby.size)for(let t=e+1;t<this.cpus;t++){let e=new Int32Array(new SharedArrayBuffer(16)),n=this.spawnCpuThread(t,0n,e,!1);n&&this.standby.set(t,{...n,go:e})}let n=this.standby.get(e);n&&(this.standby.delete(e),new BigInt64Array(n.go.buffer)[1]=t,Atomics.compareExchange(n.go,0,0,1)===0?Atomics.notify(n.go,0):(this.abandoned.add(n.ep),n.ep.terminate(),this.log(`[host] the waiting thread of CPU ${e} failed; starting it afresh`),n=void 0));let r=n??this.spawnCpuThread(e,t,void 0,!0);return r?(this.secondaries.push(r.ep),this.jitMirrors.push(r.jitMirror),this.block.directCounters.push(r.blockCounters),0):-38}spawnCpuThread(e,t,n,r){let i=this.opts.spawnCpu,a=this.exports?.__wasm_init_memory_flag,o=new Float64Array(new SharedArrayBuffer(Va*8)),s=new Float64Array(new SharedArrayBuffer(16)),c;try{c=i({cpu:e,idle:t,go:n,module:this.opts.module,memory:this.memory,cpus:this.cpus,initFlag:a instanceof WebAssembly.Global?Number(a.value):0,irqWord0:this.irqAddr??0,epochMs:performance.timeOrigin-this.wasi.monoOffset,clock:this.sharedClock(),resume:this.restored,jit:this.jit.stats.enabled,memory64:this.memory64,jitMirror:o,console:this.conRing.buffer,consoleFull:this.conReader?`post`:`wait`,blocks:this.block.directDisks(),blockCounters:s})}catch(t){r&&this.log(`[host] cannot start CPU ${e}: ${t?.message??t}`);return}let l=t=>this.abandoned.has(c)?!0:this.standby.get(e)?.ep===c&&(this.standby.delete(e),this.abandoned.add(c),c.terminate(),this.log(`[host] dropped the waiting thread of ${t}`),!0);return c.listen({message:e=>{e.t===`fatal`&&l(e.msg)||this.onCpuMessage(e)},error:t=>{let n=`CPU ${e}: ${st(t)}`;l(n)||this.fatal(n)}}),{ep:c,jitMirror:o,blockCounters:s}}consoleWrite(e,t,n){let r=this.conRing;r===null||this.conReader!==null&&r.quiet&&this.consoleOrder.empty?this.opts.write(e.slice(t,t+n)):(r.write(e,t,n,this.conFull,this.conDeliver),this.conReader?.take())}initConsoleRing(){let e=this.opts.consoleRing;if(this.conRing=new Ra(e??La()),e)return;let t=this.conRing;this.conFull=`take`,this.consoleOrder=new _o(e=>this.opts.write(e));let n=this.conReader=new za(t,this.conDeliver),r=0;this.poller??={poll:()=>{if(!t.pending)return;let e=performance.now();e-r<1&&t.used<16384||(r=e,n.take()&&this.opts.flushOutput?.())},idle:()=>(n.take(),!1),awake:()=>{}},n.start()}conDeliver=e=>{if(this.result)return;this.consoleOrder?.put(e.seq,e.bytes);let t=this.conRing?.dropped??0;t!==this.conDropped&&(this.log(`[host] console: ${t-this.conDropped} bytes from other CPUs dropped (CPU 0 did not read them)`),this.conDropped=t)};consoleFlush(e=!1){let t=this.conReader;if(!t)return;let n=t.ring.take(!0);n&&this.conDeliver(n),e&&(this.consoleOrder?.flush(),t.stop(),t.ring.close())}onCpuMessage(e){switch(e.t){case`out`:this.conRing?.batchTaken(),this.conDeliver(e);break;case`log`:this.log(e.msg);break;case`err`:this.wasi.stderr=(this.wasi.stderr+Es.decode(e.bytes)).slice(-4096);break;case`exit`:this.wasi.exit(e.code),this.wake();break;case`fatal`:this.fatal(e.msg),this.wake();break;case`trap`:this.log(`[host] wasm trap: ${e.error}`),this.exit({code:254,reason:e.error,kind:`trap`,error:e.error}),this.wake()}}netImports(){let e=this;return{wasm_driver_net_init(t){let n=e.opts.net;return n?(e.netMac=(n.mac??/* @__PURE__ */ new Uint8Array(6)).slice(0,6),e.u8().set(e.netMac,Number(t)),n.attach?.(e),0n):-1n},wasm_driver_net_send(t,n){let r=Number(t);return e.opts.net?.send(e.u8().slice(r,r+Number(n))),n},wasm_driver_net_rx_len:()=>BigInt(e.netRx.length?e.netRx[0].length:0),wasm_driver_net_recv(t,n){let r=e.netRx.shift();return r?(t&&e.u8().set(r.subarray(0,Number(n)),Number(t)),BigInt(r.length)):0n}}}u8(){return new Uint8Array(this.memory.buffer)}dv(){return new DataView(this.memory.buffer)}cstr(e,t=4096){let n=this.u8(),r=Number(e),i=r;for(;i<r+t&&n[i]!==0;)i++;return Es.decode(n.slice(r,i))}fatal(e){this.log(`[host] fatal: ${e}`),this.exit({code:255,reason:e,kind:`fatal`})}stop(e={}){this.exit({code:e.code??0,reason:e.reason??`stopped by the host`,kind:e.kind??`stopped`,error:e.error})}sendInput(e){let t=typeof e==`string`?new TextEncoder().encode(e):e;t.length&&(this.input.push(t),this.setIrqBits(2),this.wake())}setConsoleSize(e,t){let n=(Math.min(t,65535)<<16|Math.min(e,65535))>>>0;e&&t&&n!==this.consoleSize&&(this.consoleSize=n,this.setIrqBits(2),this.wake())}requestSync({timeout:e=3e3}={}){let t=this.block.disks.filter(e=>e.persistent&&typeof e.whenFlushed==`function`);if(!t.length)return Promise.resolve(!0);if(this.irqAddr===void 0||this.result)return Promise.all(t.map(e=>e.saving?.catch(()=>{}))).then(()=>!0);if(this.snapshotHeld&&this.heldDurable)return this.heldDurable;let n=t.map(e=>e.flushSeq??0);return this.setIrqBits(16),this.wake(),new Promise(r=>{let i=setTimeout(()=>{this.result||this.clearIrqBits(16),r(!1)},e);Promise.all(t.map((e,t)=>e.whenFlushed(n[t]))).then(()=>{clearTimeout(i),r(!0)})})}snapshot({stop:e=!1,commit:t,commitTimeoutMs:n=3e4,hold:r,dropCaches:i=e||!!t}={}){if(this.irqAddr===void 0||this.result)return Promise.reject(/* @__PURE__ */ Error(`snapshot: the kernel is not running`));if(this.snapshotWaiter||this.snapshotHeld)return Promise.reject(/* @__PURE__ */ Error(`snapshot: one is in progress`));if(t!==void 0&&typeof t!=`function`)return Promise.reject(/* @__PURE__ */ TypeError(`snapshot: commit must be a function`));if(r!==void 0&&(typeof r!=`function`||!t))return Promise.reject(/* @__PURE__ */ TypeError(`snapshot: hold must be a function, and needs commit`));if(!this.exports?.kw_resume)return Promise.reject(/* @__PURE__ */ Error(`snapshot: this kernel cannot resume one (no kw_resume)`));let a=this.virtio.held();if(a)return Promise.reject(/* @__PURE__ */ Error(`snapshot: ${a} in flight (a program holds them)`));for(let[e,t]of this.block.disks.entries()){let n=typeof t.snapshotSeal==`function`?(()=>{try{return t.snapshotState(),``}catch(e){return e.message}})():`it does not support snapshots`;if(n)return Promise.reject(/* @__PURE__ */ Error(`snapshot: disk wd${String.fromCharCode(97+e)}: ${n}`))}let o=new Promise((i,a)=>this.snapshotWaiter={resolve:i,reject:a,stop:e||!!t,commit:t,commitTimeoutMs:Math.max(0,Number(n)||0),hold:r});return this.setIrqBits(256|(i?2048:0)),this.wake(),o}loadSnapshot(e){if(e.version!==1)throw Error(`snapshot: unsupported version ${e.version}`);if(!this.exports?.kw_resume)throw Error(`snapshot: this kernel cannot resume one (no kw_resume)`);if(e.fingerprint!==this.fingerprint)throw Error(`snapshot: saved by another kernel build (\"${e.fingerprint}\", this one is \"${this.fingerprint}\")`);let t=this.exports._end;ms(this.u8(),e.memory,t instanceof WebAssembly.Global?Number(t.value):void 0);let n=!!this.consoleSize&&this.consoleSize!==e.consoleSize;this.dv().setUint32(this.irqAddr,n?2:0,!0),this.consoleSize||=e.consoleSize,this.wasi.monoOffset=e.monotonicMs-performance.now(),this.restoreDevices(e.devices??{})}devicesPresent(){return{display:this.display.enabled,sound:this.sound.enabled,soundIn:this.sound.captureEnabled,camera:this.camera.enabled,vsock:this.vsock.enabled,shm:this.shm.enabled,network:!!this.opts.net,gpu:!!this.gpu}}saveDevices(){let e={};return this.display.enabled&&(e.display=this.display.probed?this.display.saveState():null),this.evdev.enabled&&(e.input=this.evdev.probed?this.evdev.saveState():null),this.sound.enabled&&(e.sound=this.sound.probed?this.sound.saveState():null),this.sound.captureEnabled&&(e.soundIn=this.sound.probed?this.sound.saveCaptureState():null),this.camera.enabled&&(e.camera=this.camera.probed?this.camera.saveState():null),this.vsock.enabled&&(e.vsock=this.vsock.probed?this.vsock.saveState():null),this.shm.enabled&&(e.shm=this.shm.probed?this.shm.saveState():null),this.opts.net&&(e.network=this.netMac?{mac:[...this.netMac]}:null),this.gpu&&(e.gpu=this.virtio.probed?{transport:this.virtio.saveState()}:null),this.serial.enabled&&(e.serial=this.serial.probed?this.serial.saveState():null),this.bluetooth.enabled&&(e.bluetooth=this.bluetooth.probed?this.bluetooth.saveState():null),this.usb.enabled&&(e.usb=this.usb.probed?this.usb.saveState():null),e}restoreDevices(e){e.display&&this.display.restoreState(e.display),e.input&&this.evdev.restoreState(e.input),e.sound&&this.sound.restoreState(e.sound),e.soundIn&&this.sound.restoreCaptureState(e.soundIn),e.camera&&this.camera.restoreState(e.camera),e.vsock&&this.vsock.restoreState(e.vsock),e.shm&&this.shm.restoreState(e.shm),e.gpu&&this.virtio.restoreState(e.gpu.transport),e.serial&&this.serial.restoreState(e.serial),e.bluetooth&&this.bluetooth.restoreState(e.bluetooth),e.usb&&this.usb.restoreState(e.usb),e.network&&this.opts.net&&(this.netMac=Uint8Array.from(e.network.mac),this.opts.net.attach?.(this))}snapshotPoint(e,t,n,r){let i=this.snapshotWaiter;if(this.snapshotWaiter=null,!i)return-16;let a=this.cstr(t,64);if(e)return i.reject(/* @__PURE__ */ Error(`snapshot: errno ${-e}${a&&a!==`-`?`, ${a} did not park`:``}`)),0;let o=[this.block.inflight||this.block.done.length?`block requests`:``,this.netRx.length?`network frames`:``,this.vsock.blocker(),this.shm.busy?`shm requests`:``,this.virtio.blocker()].filter(Boolean);if(o.length)return i.reject(/* @__PURE__ */ Error(`snapshot: ${o.join(`, `)} in flight`)),-16;let s;try{s=us(this.u8(),r?this.u8().subarray(Number(n),Number(n)+Math.ceil(Number(r)/8)):null,Number(r??0))}catch(e){return i.reject(/* @__PURE__ */ Error(`snapshot: the memory could not be copied (${e?.message??e})`)),-16}let c=[];try{for(let e of this.block.disks)c.push(e.snapshotSeal())}catch(e){return i.reject(/* @__PURE__ */ Error(`snapshot: disk wd${String.fromCharCode(97+c.length)}: ${e.message}`)),-16}let l=this.input.map((e,t)=>t?e:e.subarray(this.inputOffset)),u=new Uint8Array(l.reduce((e,t)=>e+t.length,0));l.reduce((e,t)=>(u.set(t,e),e+t.length),0);let d={version:1,fingerprint:this.fingerprint,cpus:this.cpus,memory64:this.memory64,...s,monotonicMs:this.wasi.monotonicMs(),consoleSize:this.consoleSize,input:u,disks:c.map(e=>e.state),devices:this.saveDevices()};try{this.onSnapshot?.(d)}catch{}return i.commit?this.holdForCommit(i,d,c.map(e=>e.done)):(i.stop&&this.stop({reason:`stopped after a snapshot`}),Promise.all(c.map(e=>e.done)).then(()=>i.resolve(d),e=>i.reject(/* @__PURE__ */ Error(`snapshot: saving a disk failed: ${e?.message??e}`))),0)}async holdForCommit(e,t,n){this.snapshotHeld=!0;let r={wall:this.wallClock(),mono:performance.now()},i=Promise.all(n);this.heldDurable=i.then(()=>!0,()=>!1);let a=new AbortController,o=!1,s=Xo(()=>{o=!0,a.abort(/* @__PURE__ */ Error(`the commit did not finish within ${e.commitTimeoutMs} ms`))},e.commitTimeoutMs),c=new Promise((e,t)=>a.signal.addEventListener(`abort`,()=>t(a.signal.reason),{once:!0}));c.catch(()=>{});try{await Promise.race([i.catch(e=>{throw Error(`saving a disk failed: ${e?.message??e}`)}),c]),await Promise.race([Promise.resolve().then(()=>e.commit(t,a.signal)),c])}catch(t){s(),a.signal.aborted||a.abort(t),this.#e(r);let n=t?.message??String(t);return e.reject(new Yo(`snapshot: not committed (${n}); ${this.result?`the kernel has ended (${this.result.reason})`:`the kernel runs on`}`,{timedOut:o,cause:t})),0}if(s(),e.hold&&!this.result){let n=this.exitSignal,i=new AbortController,a=()=>i.abort(n.reason);n.addEventListener(`abort`,a,{once:!0});let o;try{o=String(await Promise.race([Promise.resolve().then(()=>e.hold(t,i.signal)),new Promise(e=>i.signal.addEventListener(`abort`,()=>e(`ended`),{once:!0}))]))}catch(e){this.log(`[host] snapshot: the hold failed (${e?.message??e}); stopping at the snapshot`),o=`stop`}finally{n.removeEventListener(`abort`,a)}if(o===`continue`&&!this.result)return this.#e(r),e.resolve(t),0}return this.snapshotHeld=!1,this.heldDurable=null,this.stop({reason:`stopped after a snapshot`}),e.resolve(t),so()}#e(e){this.snapshotHeld=!1,this.heldDurable=null;let t=this.wallClock()-e.wall-(performance.now()-e.mono);t>1e3&&!this.result&&(this.advanceClock(t),this.log(`[host] snapshot: the host's monotonic clock fell ${(t/1e3).toFixed(1)} s behind its wall clock while the kernel waited; the guest's moves on by that`))}wake(){let e=this.idleWake;this.idleWake=null,e&&e()}imports(){let e=this,t={wasm_dump_stacktrace(t,n){let r=new TextEncoder().encode((/* @__PURE__ */ Error()).stack??``),i=Math.min(r.length,Number(n)-1);e.u8().set(r.subarray(0,i),Number(t)),e.u8()[Number(t)+i]=0},wasm_driver_console_size:()=>e.consoleSize,wasm_init_flag(){let t=e.exports?.__wasm_init_memory_flag;return t instanceof WebAssembly.Global?BigInt(t.value):0n},wasm_cpu_count:()=>e.cpus,wasm_cpu_start:(t,n)=>e.startCpu(t,n),wasm_stack_drop(t){co(e.resumers,t)},wasm_snapshot_point:new WebAssembly.Suspending((t,n,r,i)=>e.snapshotPoint(t,n,r,i)),wasm_switch_to:new WebAssembly.Suspending((t,n,r,i)=>{if(e.result)return so();e.stats.switches++;let a=i?so():new Promise(n=>e.resumers.set(t,n));if(r)co(e.resumers,n),queueMicrotask(()=>{e.retFromFork(t,n).then(()=>e.fatal(`task returned from ret_from_fork`),t=>e.onTrap(t))});else{let r=e.resumers.get(n);r?(e.resumers.delete(n),r(t)):e.fatal(`switch to unknown task 0x${n.toString(16)}`)}return a})};Object.assign(t,this.block.imports()),Object.assign(t,this.netImports()),Object.assign(t,this.display.imports()),Object.assign(t,this.evdev.imports()),Object.assign(t,this.sound.imports()),Object.assign(t,this.camera.imports()),Object.assign(t,this.vsock.imports()),Object.assign(t,this.shm.imports()),Object.assign(t,this.virtio.imports()),Object.assign(t,this.serial.imports()),Object.assign(t,this.bluetooth.imports()),Object.assign(t,this.usb.imports()),Object.assign(t,this.jit.imports());let n={env:{memory:this.memory},unkernel:t,wasi_snapshot_preview1:this.wasi.imports()},r=[];for(let e of WebAssembly.Module.imports(this.opts.module)){let t=n[e.module]??={};e.name in t||(r.push(`${e.module}.${e.name}`),t[e.name]=e.module===`unkernel`&&/^wasm_driver_\\w+_init$/.test(e.name)?()=>-19:()=>{throw Error(`unresolved kernel import ${e.module}.${e.name} called`)})}return r.length&&this.log(`[host] warning: unresolved imports: ${r.join(`, `)}`),n}onTrap(e){e!==oo&&(this.log(`[host] wasm trap: ${st(e)}`),this.exit({code:254,reason:String(e),kind:`trap`,error:e}))}static newMemory(e,t,n=!1){return t?new WebAssembly.Memory({initial:BigInt(e),maximum:BigInt(e),address:`i64`,shared:n}):new WebAssembly.Memory({initial:e,maximum:e,shared:n})}allocateMemory(t,n){let r=[t,...(this.opts.memoryFallbackMiB??[]).filter(e=>e<t)],i=[];for(let a of r){let r=Math.ceil(a*1024*1024/65536);try{if(!this.memory64&&r>65536)throw RangeError(`more than 4 GiB needs the wasm64 (memory64) kernel`);let n=e.newMemory(r,this.memory64,this.sharedMemory);return i.length&&this.log(`[host] allocated ${a} MiB after failing: ${i.join(`; `)}`),this.onStage(`memory`,{mib:a,requestedMiB:t,failures:i,memory64:this.memory64}),n}catch(e){if(i.push(`${a} MiB: ${e.message}`),n&&a*1048576<n+41943040)break}}let a=/* @__PURE__ */ Error(`cannot allocate the kernel's memory (WebAssembly.Memory, ${this.memory64?`memory64`:`32-bit`}): ${i.join(`; `)}`);throw a.name=`MemoryAllocationError`,a}async boot(){let{module:t,restore:n}=this.opts;if(n){let e=Qo(n,this.cpus)??es(n.disks??[],this.block.disks)??Zo(n.devices??{},this.devicesPresent(),this.opts.net?.mac)??(this.camera.enabled?this.camera.restoreMismatch(n.devices?.camera):null);if(e)throw Error(`snapshot: ${e}`)}let r=n?n.memory.byteLength/1048576:this.opts.memoryMiB??2048,i=As(t),a=n?null:this.opts.initrd===void 0?i.initrd:this.opts.initrd,o=this.opts.cmdline??i.cmdline??``;if(!WebAssembly.Module.imports(t).find(e=>e.kind===`memory`))throw Error(`vmlinux must import its memory`);let s=this.opts.memory64===void 0&&!n;this.memory64=n?n.memory64:s?Os(t):!!this.opts.memory64,this.sharedMemory=ks(t),n?(this.memory=e.newMemory(n.memory.byteLength/65536,this.memory64,this.sharedMemory),this.onStage(`memory`,{mib:r,requestedMiB:r,failures:[],memory64:this.memory64})):this.memory=this.allocateMemory(r,a?.length??0),this.wasi=new go(this,{args:o?[`vmlinux`,o]:[`vmlinux`],files:a?.length?{initrd:a}:{}}),this.onStage(`instantiate`);let c,l=!1,u=!s;for(;!c;)try{c=await WebAssembly.instantiate(t,this.imports())}catch(t){if(!(t instanceof WebAssembly.LinkError))throw t;let n=this.memory.buffer.byteLength/65536,r=this.memory64,i=this.sharedMemory;if(!l&&/\\bshared\\b/i.test(t.message))l=!0,i=!i;else if(!u)u=!0,r=!r;else throw t;try{this.memory=e.newMemory(n,r,i)}catch{throw t}r!==this.memory64&&this.log(`[host] memory type guess was wrong (${t.message}); using a ${r?`64`:`32`}-bit memory`),this.memory64=r,this.sharedMemory=i}let d=this.exports=c.exports,f=e=>{let t=d[e];if(!(t instanceof WebAssembly.Global))throw Error(`missing export ${e}`);return Number(t.value)};if(this.irqAddr=f(`wasm_host_irqs`),this.fingerprint=d.linux_banner instanceof WebAssembly.Global?this.cstr(f(`linux_banner`),512).trim():``,this.jit.attach(d),a?.length){let e=this.memory.buffer.byteLength,t=Math.floor((e-a.length)/4096)*4096,n=d._end instanceof WebAssembly.Global?f(`_end`):f(`__heap_base`);if(t<n+33554432)throw Error(`not enough memory for the ${(a.length/1048576).toFixed(1)} MiB initrd (have ${e/1048576} MiB, need at least ${Math.ceil((n+33554432+a.length)/1048576)+1} MiB)`)}if(this.retFromFork=WebAssembly.promising(d.ret_from_fork),n&&(this.loadSnapshot(n),this.restored=!0,this.opts={...this.opts,restore:void 0}),this.opts.profile){let e=new Io(this.opts.profile);e.attach(this,this.opts.spawnSampler)&&(this.profiler=e)}else n&&Fo(this);let p=n?`kw_resume`:`_start`,m=WebAssembly.promising(d[p]);return this.bootTime=performance.now(),this.onStage(`start`),m().then(()=>this.fatal(`${p} returned`),e=>this.onTrap(e)),n?.input.length&&this.sendInput(n.input.slice()),this.exited}};const Ms=e=>Array.from(e,e=>e.toString(16).padStart(2,`0`)).join(``),Ns=e=>new TextDecoder().decode(e.subarray(0,e.indexOf(0)<0?e.length:e.indexOf(0)));function Ps(e){let t=3735928559,n=1103547991;for(let r=0;r<e.length;r++){let i=e[r];t=Math.imul(t^i,2654435761),n=Math.imul(n^i,1597334677)}return t=Math.imul(t^t>>>16,2246822507)^Math.imul(n^n>>>13,3266489909),n=Math.imul(n^n>>>16,2246822507)^Math.imul(t^t>>>13,3266489909),(4294967296*(2097151&n)+(t>>>0)).toString(16).padStart(14,`0`)}function Fs(e){if(e.length<1160)return null;let t=new DataView(e.buffer,e.byteOffset,e.byteLength);return t.getUint32(1024,!0)===3774210530?{fs:`erofs`,uuid:Ms(e.subarray(1072,1088)),label:Ns(e.subarray(1088,1104))}:t.getUint16(1080,!0)===61267?{fs:`ext4`,uuid:Ms(e.subarray(1128,1144)),label:Ns(e.subarray(1144,1160))}:null}var Is=class e{inner;info;size;readOnly=!0;flags=1;blockSize;constructor(e,t){this.inner=e,this.info=t,this.size=e.size,e.blockSize&&(this.blockSize=e.blockSize)}static async open(t,{name:n,log:r,sha256:i}={}){if(t instanceof e)return t;n??=Ls(t)?.name??`the distro image`;let a=new Uint8Array(Math.min(65536,t.size)),o=t.read(0,[a]);o instanceof Promise&&await o;let s=Fs(a);if(!s)throw Error(`${n} is neither an erofs nor an ext4 image`);if(i!==void 0&&!/^[0-9a-f]{64}$/.test(i))throw Error(`${n}: sha256 must be 64 lowercase hex digits`);s.label!==`kwroot`&&(r??(e=>console.warn(e)))(`[host] distro: ${n} is labelled \"${s.label}\", not \"kwroot\": the base initramfs will not find it`);let c=`distro ${s.fs} size=${t.size} uuid=${s.uuid} label=${s.label} head=${Ps(a)}`,l=S(a,t.size),u=l?{distro:l.distro,image:l.image,prefetch:l.prefetch}:{};return new e(t,{name:n,...s,size:t.size,identity:c,...i?{sha256:i}:{},...u})}get stats(){return this.inner.stats}read(e,t){return this.inner.read(e,t)}directRead(){return this.inner.directRead?.()}write(){throw Error(`the distro image is read-only`)}snapshotState(){return{name:this.info.name,identity:this.info.identity,gen:0,stamp:this.info.sha256?`sha256=${this.info.sha256}`:Ls(this.inner)?.stamp}}snapshotSeal(){return{state:this.snapshotState(),done:Promise.resolve()}}close(){this.inner.close?.()}};function Ls(e){try{let t=e.snapshotState?.();return t&&{name:t.name,stamp:t.stamp??t.identity}}catch{return}}function Rs(e,t){if(t)return t(e);let n=String(e);if(!/^https?:/i.test(n))throw new L(`boot`,`distro: ${n}: this platform opens only http(s) URLs`);return{kind:`http`,url:n,readOnly:!0}}function zs(e){if(e.kind===`data`)throw new L(`boot`,`distro: a \"data\" disk spec cannot be a distro image (use a \"file\" or \"http\" spec)`);let t={...e,readOnly:!0};return delete t.snapshot,t}async function Bs(e,t,n,r){let i=typeof e==`string`||e instanceof URL?Rs(e,r):Kt(e)?zs(e):e,a=Kt(i),o=a?i.path??i.url:void 0,s;try{if(a){let e=i;if(e.v!==void 0&&e.v!==1)throw new L(`support`,`disk kind \"${e.kind}\": spec version ${e.v}, this SDK reads 1`);let r=t?.disks[e.kind];if(!r)throw new L(`support`,`disk kind \"${e.kind}\" is not available on this platform`);s=await r(e,{...n,index:-1})}else s=i}catch(e){throw e instanceof L?new L(e.stage,`distro: ${e.message}`,{cause:e}):new L(`boot`,`distro: ${e?.message??e}`,{cause:e})}try{return{disk:await Is.open(s,{name:o,log:n.log,sha256:a?i.sha256:void 0}),owned:a}}catch(e){if(a)try{s.close?.()}catch{}throw new L(`boot`,`distro: ${e?.message??e}`,{cause:e})}}async function Vs(e,t,n,r,i){let[a,o]=await Promise.allSettled([e===void 0?void 0:Bs(e,n,r,i),Xt(t,n,r)]);if(a.status===`fulfilled`&&o.status===`fulfilled`)return{distro:a.value,...o.value};throw a.status===`fulfilled`&&a.value?.owned&&a.value.disk.close(),o.status===`fulfilled`&&await Promise.all(o.value.disks.filter(e=>!t.includes(e)).map(Yt)),a.status===`rejected`?a.reason:o.reason}function Hs(e,t,n){(t??[]).forEach((t,r)=>{if(t)try{e.attach(t,r)}catch(e){n(`[serial] ${e.message}`)}})}function Us(e,t,n){e.attach(t).catch(e=>n(`[bluetooth] ${e?.message??e}`))}function Ws(e){let t=(e,t)=>e===!0?t:typeof e==`number`&&e>=1?String(Math.floor(e)):``,n=t(e.zram,`50%`),r=t(e.zswap,`100%`);if(n&&r)throw new L(`boot`,`zram and zswap: choose one (zswap would compress what zram compresses again)`);return n?` kw.zram=${n}`:r?` zswap.enabled=1 kw.swapfile=${r}`:``}async function Gs(e){try{let t=e;typeof t.close==`function`?t.close():await t.store?.close?.()}catch{}}function Ks(e){return typeof e.connect==`function`&&typeof e.send!=`function`}var qs=class{kernel;module;cmdline;net;distro=void 0;skippedDisks=[];#e=[];exited;#t;#n;#r;#i;#a;#o;#s;#c;usbWorker;#l=new Oa(void 0,()=>{});#u=new Ia(void 0,()=>{});#d;#f;#p;#m;constructor(e,t,n,r,i){this.kernel=e,this.module=t,this.cmdline=n,this.net=r,this.#r=i,this.#t=new ot(()=>!!e.result),e.shm.enabled&&(this.#a=Bn(e.shm)),this.exited=e.exited.then(e=>(this.#d?.shutdown(),this.#f?.shutdown(),this.#p?.shutdown(),this.#u.shutdown(),this.#l.shutdown(),this.#i?.shutdown(),this.#a?.shutdown(),this.#o?.shutdown(),this.#s?.shutdown(),this.usbWorker?this.usbWorker.shutdown():this.#c?.shutdown(),this.#_(),this.#m?.close(),this.#t.close(),this.#g(),e))}attachVsock(e){this.#i=e;let t=this.#l=new Oa(e,e.log);this.#u=new Ia(e,e.log),this.kernel.vsock.onSave=()=>t.save(),this.kernel.vsock.hostBusy=()=>t.snapshotBusy(),this.kernel.onSnapshot=t=>{let n=Vr(e);n.length&&(t.ttys=n)}}async restoreMounts(e,t){let{keep:n,rest:r}=await this.#l.restore(e.devices?.vsock?.mounts,t);return this.kernel.vsock.keep=n,r}startMounts(e){this.#l.mountAll(e)}startCommands(e){this.#u.addAll(e)}attachGl(e){this.#d=e,e&&this.kernel.result&&e.shutdown()}get gl(){return this.#d}attachTailscale(e){this.#m=e,e&&this.kernel.result&&e.close()}get tailscale(){return this.#m}attachVk(e){this.#f=e,e&&this.kernel.result&&e.shutdown()}get vk(){return this.#f}attachVa(e){this.#p=e,e&&this.kernel.result&&e.shutdown()}get va(){return this.#p}#h(e){return this.#l.gate(()=>this.#u.gate(e))}get vsock(){return this.#i}spawn(e,t,n){return this.#h(()=>si(this.#i,e,t,n))}attach(e,t){return ci(this.#i,e,t)}exec(e,t,n){return this.#h(()=>li(this.#i,e,t,n))}connect(e,t){return this.#h(()=>ui(this.#i,e,t))}fetch(e,t){return Oi((e,t)=>this.connect(e,t),e,t)}mount(e,t,n){return this.#l.mount(e,t,n)}get mounts(){return this.#l.mounts}addCommand(e,t,n){return this.#u.add(e,t,n)}removeCommand(e,t){return this.#u.remove(e,t)}get commands(){return this.#u.commands}get shm(){return this.#a}attachSerial(e){this.#o=e}attachUsb(e){this.#c=e}get usb(){return this.#c}get serial(){return this.#o}attachBluetooth(e){this.#s=e}get bluetooth(){return this.#s}own(e){this.#e.push(...e)}async settled(){await Promise.all(this.kernel.block.disks.map(e=>e.saving?.catch(()=>{})))}async#g(){await this.settled();for(let e of this.#e)await Gs(e)}emit(e){this.#t.emit(e)}get output(){return this.#t.stream}onOutput(e){return this.#t.listen(e)}write(e){this.kernel.sendInput(e)}get input(){return this.#n??=new WritableStream({write:e=>this.write(e)})}resize(e,t){this.kernel.setConsoleSize(e,t)}sync(e={}){return this.kernel.requestSync(e)}snapshot(e={}){let t=this.#l.snapshotBlocker();return t?Promise.reject(/* @__PURE__ */ Error(`snapshot: ${t}`)):this.kernel.snapshot(e)}stop(e={}){return this.kernel.stop(e),this.exited}stats(){let e=this.kernel;return{...e.stats,uptimeMs:e.bootTime?performance.now()-e.bootTime:0,cpus:e.cpus,cpuLimit:e.cpuLimit&&{...e.cpuLimit},compileMs:this.#r,block:e.block.allStats(),jit:e.jitStatsAll(),jitCpus:e.cpus>1?e.jitStatsPerCpu():void 0,kwemu:e.jit.kwemuStats(),kwemuCpus:e.cpus>1?e.kwemuStatsPerCpu():void 0,net:this.net instanceof wt?{...this.net.stats,...this.net.stats.tunnel&&{tunnel:{...this.net.stats.tunnel}}}:void 0,display:e.display.enabled?{...e.display.stats}:void 0,evdev:e.evdev.enabled?{...e.evdev.stats}:void 0,sound:e.sound.enabled?{...e.sound.stats}:void 0,soundIn:e.sound.captureEnabled?{...e.sound.captureStats}:void 0,camera:e.camera.enabled?e.camera.statsNow():void 0,vsock:this.#i?{...this.#i.stats}:void 0,shm:this.#a?.stats,serial:this.#o?.stats,bluetooth:this.#s?.stats,usb:this.#c?.stats,gpu:e.gpu?{...e.gpu.stats}:void 0}}profile(){return Promise.resolve(this.kernel.profiler?.report())}get transport(){return`inline`}get sound(){return this.kernel.sound.enabled?this.kernel.sound:void 0}get soundIn(){let e=this.kernel.sound;return e.captureEnabled?{get state(){return e.captureState},get capturing(){return e.capturing}}:void 0}get camera(){let e=this.kernel.camera;return e.enabled?{get format(){return e.format}}:void 0}get memoryMiB(){return this.kernel.memory.buffer.byteLength/1048576}get memory64(){return this.kernel.memory64}get display(){return this.kernel.display.enabled?this.kernel.display:void 0}updateDisplaySize(e){let t=this.kernel;!t.result&&t.display.enabled&&(e&&t.display.setSize({width:e.width,height:e.height,dpi:e.dpi}),t.gpu?.displayChanged())}get evdev(){return this.kernel.evdev.enabled?this.kernel.evdev:void 0}frame(e){return this.#d?.gpu?.scanout?this.#d.gpu.frame(e):this.kernel.display.enabled?this.kernel.display.readRGBA(e):null}readFrame(e){return Promise.resolve(this.frame(e))}#_(){let e=this.net;try{e?.close?.(),e instanceof wt&&e.backend.close?.()}catch{}}};function Js(e){if(typeof WebAssembly!=`object`||typeof WebAssembly.Suspending!=`function`||typeof WebAssembly.promising!=`function`)throw new L(`support`,`This engine has no JSPI (WebAssembly.Suspending / WebAssembly.promising), which the kernel needs`);Ws(e);let t=e.restore;if(t&&!t.memory.byteLength&&!t.memory.buffer.byteLength)throw new L(`boot`,`snapshot: its memory is empty (transferRestore gave it to an earlier restore)`);if(t){e.cpus===void 0&&(e={...e,cpus:t.cpus??1});let n=Qo(t,Math.max(1,Math.floor(e.cpus??1)));if(n)throw new L(`boot`,`snapshot: ${n}`)}let{onProgress:n}=e,r=e=>{try{n?.(e)}catch{}},i=e.vsock??!0,a=typeof i==`object`?i.raw:void 0,o=Ca(e.mounts,!!i&&!a),s=Na(e.commands,!!i&&!a),c=e.restore?.devices?.vsock?.mounts;if(c?.mounts.length&&a&&!a.keep)throw new L(`boot`,`snapshot: it has host file systems (${c.mounts.map(e=>e.path).join(`, `)}), which do not resume with vsock.raw`);let l=e.restore&&!a&&ga(c,o);if(l)throw new L(`boot`,`snapshot: ${l}`);return{options:e,vopt:i,raw:a,mounts:o,commands:s,progress:r,log:e.log??(e=>console.error(e))}}async function Ys(e,t){let{options:n,...r}=Js(t);return await mn(n.camera,r.log),Xs(e,n,r)}async function Xs(e,t,{vopt:n,raw:r,mounts:i,commands:a,progress:o,log:s},c){let{signal:l}=t,u={signal:l,readFile:e.readFile,onProgress:o},d=performance.now(),f=t.kernel??e.defaultKernel();f instanceof WebAssembly.Module||o({stage:`compile`});let[p,m]=await Promise.all([Ne(f,{...u,what:`kernel`,smp:(t.cpus??1)>1,fetch:ve(t)}),t.initrd==null?t.initrd:Me(t.initrd,{...u,what:`initrd`})]),h=f instanceof WebAssembly.Module?0:performance.now()-d;if(f instanceof WebAssembly.Module||o({stage:`compiled`,ms:h,memory64:Os(p)}),l?.aborted)throw new L(`download`,`aborted`,{cause:l.reason});let g=As(p),_=m===void 0?g.initrd??null:m,v={module:p,log:s,onDiskError:(e,n)=>{try{t.onDiskError?.(e,n)}catch{}}};if(t.distro!==void 0&&!_&&t.cmdline===void 0&&!t.restore)throw new L(`boot`,`distro: the kernel has no initramfs to mount it (use the bundled kernel, unkernel.wasm, or pass initrd or cmdline)`);let y=t.disks??[],{distro:b,...x}=await Vs(t.distro,y,e.devices,v,e.distroSpec),{skipped:S}=x,C=x.disks.filter(e=>!y.includes(e));b?.owned&&C.push(b.disk);let w=b?[b.disk,...x.disks]:x.disks;if(w.length>16)throw await Promise.all(C.map(Gs)),new L(`boot`,`disks: ${w.length} disks${b?` (the distro image included)`:``}, and the kernel takes at most 16`);let T=(t.cmdline??(m===void 0&&g.initrd&&g.cmdline?g.cmdline:w.length&&!_?`console=hvc0 root=/dev/wda rw`:`console=hvc0 rdinit=/init`))+Ws(t)+(t.aslr?` kw.aslr=1`:``),E,ee;try{qt(t.net)&&t.net.tailscale&&!t.netTunnel&&(E=await Qt(e.tailscale,t.net.tailscale,t.onTailscale,s)),ee=t.net?qt(t.net)?Zt(t.net,e.devices,v,t.netTunnel??E):Ks(t.net)?new wt({backend:t.net,log:t.log}):t.net:void 0}catch(e){throw E?.close(),e}let D,O=er(t.serial),k=typeof t.serial==`object`?t.serial:void 0,te=O&&!k?.raw?new $n({ports:O,log:s,send:e=>{for(let t of e)D?.serial.receive(t)}}):void 0,A=typeof t.bluetooth==`object`?t.bluetooth:void 0,j=t.bluetooth&&!A?.raw?new ir({log:s,send:e=>{for(let t of e)D?.bluetooth.receive(t)}}):void 0,M=gr(t.usb),N=typeof t.usb==`object`?t.usb:void 0,P=M?new hr({ports:M,log:s,hiddenClasses:N?.hiddenClasses}):void 0,F=n&&!r?new En({send:e=>D?.vsock.deliver(e),bufferSize:typeof n==`object`?n.bufferSize:void 0,log:s}):void 0,I,ne,re=new Promise(e=>ne=e),ie;try{ie=new js({module:p,initrd:_,cmdline:T,disks:w,net:ee,memoryMiB:t.memoryMiB??e.defaultMemoryMiB?.()??2048,memoryFallbackMiB:t.memoryFallbackMiB??e.defaultMemoryFallbackMiB,memory64:t.memory64,jit:t.jit,cpus:t.cpus,spawnCpu:e.spawnCpu,whyNoCpus:e.whyNoCpus,consoleRing:t.consoleRing,flushOutput:t.flushOutput,profile:t.profile===!0?{}:t.profile||void 0,spawnSampler:e.spawnSampler,restore:t.restore,display:t.display??(t.gpu?!0:void 0),onDisplay:t.onDisplay,onInput:t.onInput,sound:t.sound,soundIn:t.soundIn,camera:t.camera,cameraStore:c?.cameraStore,gpu:!!t.gpu,gpuBackend:t.gpuBackend??c?.createGpuBackend?.(),vsock:!!n,onVsockPacket:r?r.onPacket:F&&(e=>F.receive(e)),onVsockInit:r?r.onInit:F&&((e,t)=>F.deviceReady(e,t)),shm:!!t.shm,serialPorts:O,onSerial:k?.raw?k.raw.send:te&&(e=>te.receive(e)),bluetooth:!!t.bluetooth,onBluetooth:A?.raw?A.raw.send:j&&(e=>j.receive(e)),usbPorts:M,log:t.log,write:e=>{t.onOutput?.(e),I?.emit(e)},onStage:(e,t)=>{e===`memory`?o({stage:e,...t}):e===`instantiate`?o({stage:e}):e===`start`&&(o({stage:e,cmdline:T}),ne())}}),D=ie,I=new qs(ie,p,T,ee,h)}catch(e){throw E?.close(),e}I.attachTailscale(E),F&&I.attachVsock(F),F&&b&&Qr(F,s),I.attachSerial(te),te&&Hs(te,k?.attach,s),I.attachBluetooth(j),j&&A?.attach&&Us(j,A.attach,s),P&&(P.device=ie.usb,I.attachUsb(P),N?.bridge&&(I.usbWorker=new br(P,N.bridge)),_r(P,N?.attach,s)),I.skippedDisks=S,I.distro=b?.disk.info,I.own(C),t.consoleSize&&ie.setConsoleSize(t.consoleSize.cols,t.consoleSize.rows),r?.keep&&(ie.vsock.keep=new Set(r.keep));let ae=i;if(t.restore&&F)try{ae=await I.restoreMounts(t.restore,i)}catch(e){throw I.stop({code:1,reason:e.message}),new L(`boot`,`snapshot: host file systems: ${e.message}`,{cause:e})}let oe=ie.boot(),se,ce=l&&new Promise(e=>{se=e,l.aborted?se():l.addEventListener(`abort`,se,{once:!0})});try{await Promise.race(ce?[re,oe,ce]:[re,oe])}catch(e){let t=e;throw I.stop({code:1,reason:t.message}),new L(t.name===`MemoryAllocationError`?`memory`:`boot`,t.message,{cause:e})}finally{se&&l.removeEventListener(`abort`,se)}if(oe.catch(()=>{}),l?.aborted)throw I.stop({code:130,reason:`aborted`}),new L(`boot`,`aborted`,{cause:l.reason});t.restore&&ie.gpu?.displayChanged(!0),I.startMounts(ae),I.startCommands(a);let le=qt(t.net)?t.net.tailscale:void 0;return E&&F&&le?.guestAddress!==!1&&E.attachGuest((e,t)=>I.exec(`sh`,[`-c`,e],{signal:t,user:`root`})),c?.attach(I),t={...t,restore:void 0},I}const Zs=[`open`,`prepare`,`start`,`stop`,`drain`,`close`];function Qs(e){let t=e.byteLength-64;if(t<1024||t&t-1)throw RangeError(`invalid sound ring byteLength ${e.byteLength}`);return{ctrl:new Int32Array(e,0,16),hdr:new Int32Array(e),data:new Uint8Array(e,64,t),capacity:t,mask:t-1}}var $s=class{buffer;#e;#t;#n;#r;#i;#a=0;constructor(e){this.buffer=e;let t=Qs(e);this.#e=t.ctrl,this.#t=t.hdr,this.#n=t.data,this.#r=t.capacity,this.#i=t.mask,this.#a=Atomics.load(this.#e,4)}writeEvent(e,t){let n=Atomics.load(this.#e,0),r=n-Atomics.load(this.#e,1)|0;if(this.#r-r<16)return!1;let i=64+(n&this.#i)>>2;return this.#t[i]=e&2147483647,this.#t[i+1]=0,this.#t[i+2]=65536|Zs.indexOf(t),this.#t[i+3]=0,Atomics.store(this.#e,0,n+16|0),!0}write(e,t,n){let r=n.byteLength,i=16+(r+15&-16);if(r<=0||i>this.#r)return!1;let a=Atomics.load(this.#e,0),o=a-Atomics.load(this.#e,1)|0;if(this.#r-o<i+256)return Atomics.add(this.#e,3,r),!1;this.#a=this.#a+Math.floor(r/t.frameBytes)|0;let s=a&this.#i,c=64+s>>2;this.#t[c]=e|0,this.#t[c+1]=t.rate|0,this.#t[c+2]=(t.channels&255)<<8|t.format&255,this.#t[c+3]=r|0;let l=s+16&this.#i,u=Math.min(r,this.#r-l);this.#n.set(n.subarray(0,u),l),u<r&&this.#n.set(n.subarray(u),0);let d=a+i|0;return Atomics.store(this.#e,0,d),(d-Atomics.load(this.#e,1)|0)===i}queuedFrames(){let e=this.#a-Atomics.load(this.#e,4)|0;return Atomics.load(this.#e,2)+Math.max(0,e)}resetQueued(){Atomics.store(this.#e,2,0)}droppedBytes(){return Atomics.load(this.#e,3)}};const ec={key:0,button:1,move:2,wheel:3,moveTo:4,tabletButton:5,tabletWheel:6,releaseAll:7},tc=()=>performance.timeOrigin+performance.now(),nc=65536,rc=1<<19;function ic(e,t,n,r){switch(t){case ec.key:e.key(n,!!r);break;case ec.button:e.button(n,!!r);break;case ec.move:e.move(n,r);break;case ec.wheel:e.wheel(n);break;case ec.moveTo:e.moveTo(n,r);break;case ec.tabletButton:e.tabletButton(n,!!r);break;case ec.tabletWheel:e.tabletWheel(n);break;case ec.releaseAll:e.releaseAll()}}var ac=class{#e;#t;#n;#r;#i;#a;#o;#s=null;#c=0;#l=0;#u=0;#d=!1;#f=-1;#p=-1;#m=null;#h=null;#g=0;#_=2;#v=0;framesByMessage=!1;constructor(e,t,n){this.#e=new Int32Array(e,0,16),this.#t=new Uint8Array(e,64,nc),this.#n=new Float64Array(e,65600,12288),this.#r=new Float64Array(e,163904,1024),this.#i=new Uint8Array(e,172096,rc),this.#a=t,this.#o=n}attach(e){this.#s=e,e.kernel.poller=this,e.kernel.idleWake&&Atomics.store(this.#e,1,1),this.drain(!1)}detach(){this.#s?.kernel.poller===this&&(this.#s.kernel.poller=null),this.#s=null,Atomics.store(this.#e,1,0)}poll(){(this.#e[0]!==this.#c||this.#d)&&this.drain(!0)}idle(){return Atomics.store(this.#e,1,1),Atomics.load(this.#e,0)!==this.#c&&(Atomics.store(this.#e,1,0),this.drain(!0),!0)}awake(){Atomics.store(this.#e,1,0)}vsockAck(){Atomics.add(this.#e,13,1)}kicked(){this.#s?.kernel?.idleWake&&Atomics.compareExchange(this.#e,1,2,1),this.drain(!1)}drain(e){let t=this.#s;if(!t)return;let n=this.#e;this.#c=Atomics.load(n,0);let r=Atomics.load(n,8);r!==this.#u&&(this.#u=r,t.resize(r&65535,r>>>16));let i=Atomics.load(n,4),a=Atomics.load(n,5),o=i-a|0;if(o>0){let e=new Uint8Array(o),r=a&65535,i=Math.min(o,nc-r);e.set(this.#t.subarray(r,r+i)),o>i&&e.set(this.#t.subarray(0,o-i),i),a=a+o|0,Atomics.store(n,5,a),t.write(e)}let s=Atomics.load(n,6),c=Atomics.load(n,7);if(s!==c){let e=t.evdev;for(;c!==s;c=c+1|0){let t=(c&4095)*3;e&&ic(e,this.#n[t],this.#n[t+1],this.#n[t+2])}Atomics.store(n,7,c)}this.drainShm();let l=Atomics.load(n,11),u=Atomics.load(n,12);if(l!==u){let e=this.#i;for(;u!==l;){let n=0;for(let t=0;t<4;t++)n|=e[u+t&524287]<<t*8;let r=u+4&524287,i=Math.min(n,rc-r),a=new Uint8Array(n);a.set(e.subarray(r,r+i)),n>i&&a.set(e.subarray(0,n-i),i),u=u+4+n|0,t.vsock?.(a)}Atomics.store(n,12,u)}this.#y(t.kernel,e)}drainShm(){let e=this.#s;if(!e)return;let t=this.#e,n=Atomics.load(t,9),r=Atomics.load(t,10);for(;r!==n;r=r+1|0){let n=(r&255)*4,i=this.#r,a=i[n],o=i[n+1],s=i[n+2],c=i[n+3];Atomics.store(t,10,r+1|0),e.shmRead?e.shmRead(a,o,s,c):this.#a({t:`shm-read`,seq:a,ok:!1,code:`ENODEV`,message:`read: the kernel has no kwshm`})}}#y(e,t){let n=this.#e,r=Atomics.load(n,2)!==0,i=Atomics.load(n,3),a=i!==this.#l;if(this.#d=!1,!r&&!a)return;let o=e.display,s=o.mode;if(s&&this.#h&&!this.framesByMessage){let i=e.stats.idles+e.stats.yields+e.stats.switches,a=o.stats.attaches+o.stats.detaches;t||i!==this.#f||a!==this.#p?(Atomics.store(n,2,0),this.#b(s,o.pixels()),this.#f=i,this.#p=a):r&&(this.#d=!0)}else r&&!s&&Atomics.store(n,2,0);a&&(this.#l=i,this.#a({t:`frame-ready`,id:i,mode:s}))}#b(e,t){let n=this.#h;if(!t)return;let r=e.width*4,i=r*e.height;if(i>this.#g)return;let a=new Uint8Array(this.#m,64+this.#_*this.#g,i);if(e.stride===r)a.set(t.subarray(0,i));else for(let n=0;n<e.height;n++)a.set(t.subarray(n*e.stride,n*e.stride+r),n*r);let o=4+this.#_*4;n[o]=e.width,n[o+1]=e.height,n[o+3]=e.format,Atomics.store(n,o+2,++this.#v),this.#_=Atomics.exchange(n,0,this.#_|4)&3}onMode(e){if(!e||this.framesByMessage)return;let t=e.width*e.height*4;if(this.#m&&t<=this.#g)return;let n;try{n=new SharedArrayBuffer(64+3*t)}catch(t){this.#o(`[host] no shared frame buffer for ${e.width}x${e.height} (${t?.message??t}); frames go by messages`),this.framesByMessage=!0,this.#m=null,this.#h=null,this.#a({t:`frame-buffer`,buffer:null,cap:0});return}this.#m=n,this.#h=new Int32Array(n,0,16),this.#g=t,this.#_=2,Atomics.store(this.#h,0,1);for(let e=0;e<3;e++)this.#h[4+e*4+2]=this.#v;this.#f=-1,this.#a({t:`frame-buffer`,buffer:n,cap:t})}};const oc=Object.freeze([Object.freeze({id:1,version:1,size:308}),Object.freeze({id:2,version:2,size:1408})]),sc=(e,t)=>Math.max(1,e>>>t);function Q(e,t=24){let n=new Uint8Array(t);return new DataView(n.buffer).setUint32(0,e,!0),n}function cc(e,t,n){let r=new Uint8Array(24+(e===J.CTX_CREATE?72:8)),i=new DataView(r.buffer);return i.setUint32(0,e,!0),i.setUint32(16,t,!0),n!==void 0&&i.setUint32(24,n,!0),r}var lc=class{features=vs;capsetCount=oc.length;#e;#t;#n=null;#r=!1;#i=!1;#a=null;#o=/* @__PURE__ */ new Map;#s=/* @__PURE__ */ new Set;#c=/* @__PURE__ */ new Map;#l=/* @__PURE__ */ new Set;constructor(e,t=()=>{}){this.#e=e,this.#t=t,e.init.then(e=>this.#n=e,e=>{this.#r=!0,t(`[virtio-gpu] no 3D renderer: ${e?.message??e}; capsets and 3D commands fail, so the guest's Mesa gets no virgl screen (it falls back to software rendering)`)})}resource(e){let t=this.#o.get(e);return t&&t.target!==0?{width:t.width,height:t.height}:null}reset(){this.#o.clear(),this.#s.clear(),this.#c.clear(),this.#l.clear(),this.#a=null,this.#e.reset()}blocker(){return this.#o.size?`virtio-gpu resources`:this.#l.size?`virtio-gpu contexts`:``}#u(e){if(!e||this.#s.has(e))return;this.#s.add(e);let t=this.#c.get(e);t?this.#c.delete(e):(this.#t(`[virtio-gpu] context ${e} is from before a restore: made again in the renderer`),t=cc(J.CTX_CREATE,e)),this.#d(),this.#m({cmd:t},!1)}#d(){if(!this.#i){this.#i=!0,this.#e.start();for(let e of[...this.#c.keys()])this.#u(e)}}command(e,t){let n=new DataView(e.buffer,e.byteOffset,e.byteLength),r=n.getUint32(0,!0),i=!!(n.getUint32(4,!0)&1),a=t=>{if(e.length<24+t)throw Error(`virtio-gpu command 0x${r.toString(16)}: ${e.length} bytes`)};switch(r){case J.GET_CAPSET_INFO:{a(4);let e=oc[n.getUint32(24,!0)],t=Q(Y.OK_CAPSET_INFO,40),r=new DataView(t.buffer);return e&&(r.setUint32(24,e.id,!0),r.setUint32(28,e.version,!0),r.setUint32(32,e.size,!0)),t}case J.GET_CAPSET:return a(8),this.#d(),this.#f(e=>{let t=e.capsets.find(e=>e.id===n.getUint32(24,!0));if(!t)return Q(Y.ERR_INVALID_PARAMETER);let r=Q(Y.OK_CAPSET,24+t.data.length);return r.set(t.data,24),r});case J.RESOURCE_CREATE_3D:{a(44);let t=n.getUint32(24,!0);return!t||this.#o.has(t)?Q(Y.ERR_INVALID_RESOURCE_ID):(this.#o.set(t,{target:n.getUint32(28,!0),format:n.getUint32(32,!0),width:n.getUint32(40,!0),height:n.getUint32(44,!0),backing:null,starts:[]}),this.#d(),this.#m({cmd:e},i))}case J.RESOURCE_UNREF:return a(8),this.#o.delete(n.getUint32(24,!0))?this.#m({cmd:e},i):Q(Y.ERR_INVALID_RESOURCE_ID);case J.RESOURCE_ATTACH_BACKING:{a(8);let e=this.#o.get(n.getUint32(24,!0));if(!e)return Q(Y.ERR_INVALID_RESOURCE_ID);let r=n.getUint32(28,!0);a(8+16*r);let i=t.memory().buffer.byteLength,o=[],s=[],c=0;for(let e=0;e<r;e++){let t=32+16*e,r=Number(n.getBigUint64(t,!0)),a=n.getUint32(t+8,!0);if(r+a>i)return Q(Y.ERR_INVALID_PARAMETER);o.push({addr:r,len:a}),s.push(c),c+=a}return e.backing=o,e.starts=s,Q(Y.OK_NODATA)}case J.RESOURCE_DETACH_BACKING:{a(8);let e=this.#o.get(n.getUint32(24,!0));return e?(e.backing=null,e.starts=[],Q(Y.OK_NODATA)):Q(Y.ERR_INVALID_RESOURCE_ID)}case J.TRANSFER_TO_HOST_3D:case J.TRANSFER_FROM_HOST_3D:{a(48);let o=this.#o.get(n.getUint32(56,!0));if(!o)return Q(Y.ERR_INVALID_RESOURCE_ID);this.#u(n.getUint32(16,!0));let s=r===J.TRANSFER_TO_HOST_3D,c=()=>this.#_(e,n,o,t,s,i);return this.#a||!this.#n&&!this.#r?this.#p(c):c()}case J.CTX_CREATE:{a(8);let t=n.getUint32(16,!0);return!this.#i&&!this.#s.has(t)?(this.#c.set(t,e.slice()),Q(Y.OK_NODATA)):(this.#s.add(t),this.#m({cmd:e},i))}case J.CTX_DESTROY:{let t=n.getUint32(16,!0);return this.#l.delete(t),this.#c.delete(t)||!this.#s.delete(t)?Q(Y.OK_NODATA):this.#m({cmd:e},i)}case J.CTX_ATTACH_RESOURCE:case J.CTX_DETACH_RESOURCE:return this.#o.has(n.getUint32(24,!0))?(this.#u(n.getUint32(16,!0)),this.#m({cmd:e},i)):Q(Y.OK_NODATA);case J.SUBMIT_3D:return this.#l.add(n.getUint32(16,!0)),this.#u(n.getUint32(16,!0)),this.#d(),this.#m({cmd:e},i);case J.SET_SCANOUT:case J.RESOURCE_FLUSH:return this.#i?this.#m({cmd:e},i):Q(Y.OK_NODATA);default:return this.#t(`[virtio-gpu] command 0x${r.toString(16)} is not supported with the 3D renderer`),Q(r===J.TRANSFER_TO_HOST_2D?Y.ERR_INVALID_RESOURCE_ID:Y.ERR_UNSPEC)}}#f(e){return this.#n?e(this.#n):this.#r?Q(Y.ERR_UNSPEC):this.#e.init.then(e,()=>Q(Y.ERR_UNSPEC))}#p(e){let t=(this.#a??this.#e.init.catch(()=>{})).then(()=>e()),n=t.catch(()=>{});return this.#a=n,n.then(()=>{this.#a===n&&(this.#a=null)}),t}#m(e,t){return this.#a?this.#p(()=>this.#h(e,t)):this.#h(e,t)}#h(e,t){if(this.#r)return Q(Y.ERR_UNSPEC);if(!t)return this.#e.post(e),Q(Y.OK_NODATA);let n=this.#e.call(e);return n instanceof Promise?n.then(e=>Q(e.code||Y.OK_NODATA)):Q(n.code||Y.OK_NODATA)}#g(e,t){let n=t.getUint32(36,!0),r=t.getUint32(40,!0),i=Math.max(1,t.getUint32(44,!0)),a=Number(t.getBigUint64(48,!0)),o=t.getUint32(60,!0),s=t.getUint32(64,!0),c=t.getUint32(68,!0);if(e.target===0)return{row:n,rows:1,layers:1,srcStride:0,srcLayer:0,offset:a,len:n};let l=this.#n?.formats[e.format]??0,u=l&255,d=l>>8&255,f=l>>>16;if(!u||!d||!f)return null;let p=Math.ceil(Math.max(1,n)/u),m=Math.ceil(Math.max(1,r)/d),h=s||Math.ceil(sc(e.width,o)/u)*f,g=c||Math.ceil(sc(e.height,o)/d)*h,_=p*f;return{row:_,rows:m,layers:i,srcStride:h,srcLayer:g,offset:a,len:_*m*i}}#_(e,t,n,r,i,a){if(this.#r)return Q(Y.ERR_UNSPEC);let o=this.#g(n,t);if(!o)return this.#t(`[virtio-gpu] transfer of a resource in format ${n.format}: no layout for it`),Q(Y.ERR_INVALID_PARAMETER);let s=e.slice(),c=new DataView(s.buffer);c.setBigUint64(48,0n,!0),c.setUint32(64,n.target===0?0:o.row,!0),c.setUint32(68,n.target===0?0:o.row*o.rows,!0);let l=new Uint8Array(r.memory().buffer);if(i){let e=this.#e.buffer?.(o.len)??new Uint8Array(o.len);this.#v(n,o,(t,r,i)=>dc(n,l,t,e,r,i));let t={cmd:s,data:e};if(!a)return this.#e.post(t),Q(Y.OK_NODATA);let r=this.#e.call(t);return r instanceof Promise?r.then(e=>Q(e.code||Y.OK_NODATA)):Q(r.code||Y.OK_NODATA)}let u=e=>{if(!e.code&&e.data){let t=new Uint8Array(r.memory().buffer),i=e.data;this.#v(n,o,(e,r,a)=>fc(n,t,e,i,r,a))}return Q(e.code||Y.OK_NODATA)},d=this.#e.call({cmd:s,readLen:o.len});return d instanceof Promise?d.then(u):u(d)}#v(e,t,n){if(!e.backing?.length)return;let r=0;for(let e=0;e<t.layers;e++)for(let i=0;i<t.rows;i++,r+=t.row)n(t.offset+e*t.srcLayer+i*t.srcStride,r,t.row)}};function uc(e,t){let n=0,r=e.length-1;for(;n<r;){let i=n+r+1>>1;e[i]<=t?n=i:r=i-1}return n}function dc(e,t,n,r,i,a){let o=e.backing,s=e.starts;for(let e=uc(s,n);a>0&&e<o.length;e++){let c=o[e],l=n-s[e];if(l>=c.len)continue;let u=Math.min(a,c.len-l);r.set(t.subarray(c.addr+l,c.addr+l+u),i),i+=u,n+=u,a-=u}a>0&&r.fill(0,i,i+a)}function fc(e,t,n,r,i,a){let o=e.backing,s=e.starts;for(let e=uc(s,n);a>0&&e<o.length;e++){let c=o[e],l=n-s[e];if(l>=c.len)continue;let u=Math.min(a,c.len-l);t.set(r.subarray(i,i+u),c.addr+l),i+=u,n+=u,a-=u}}new Map(Object.entries(J).map(([e,t])=>[t,e]));const pc=e=>new Promise(t=>{Xo(t,e)});function mc(e,t){let n=e.ring?new Vo(e.ring):void 0,r=n?void 0:new Ho;return{onState:(e,i)=>{i===`start`&&e.format?(n??r).start(e.format.rate):i!==`start`&&(n??r).stop(),t({t:`sound-in-state`,state:e,event:i})},read:(e,t)=>(n??r).read(e,t),push:(e,t)=>r?.push(e,t)}}function hc(e,t){let n=e.frames?new vn(e.frames):void 0,r=e.chunks?new dn(e.chunks):void 0,i=0,a=null,o=null,s=null,c=e=>t({t:`camera-key`,gen:e});return{compressed:Array.isArray(e.compressed)?e.compressed:[],onStream:e=>{i++,a=o=null,s=null;let n=i;e&&nn(e.pixelFormat)?r?r.start(i):s=new cn(e.bytes,()=>c(n)):r?.start(0),t({t:`camera-state`,format:e,gen:i})},chunkReader:()=>{let e=i;if(r){let t=r.totals();return{read:t=>e===i?r.read(t,()=>c(e)):null,counts:()=>{let e=r.totals();return Object.fromEntries(Object.entries(e).map(([e,n])=>[e,n-t[e]]))}}}let t=s??new cn(0,()=>{});return{read:e=>t.read(e),counts:()=>({...t.gate.counts})}},keyFrame:()=>c(i),onControls:e=>t({t:`camera-controls`,format:e,gen:i}),read:e=>n?n.read(e,i):!a||a.length!==e.length?!1:(e.set(a),!0),frameId:()=>n?n.id():o,push:(e,t,n)=>{e===i&&(a=t,o=n instanceof Uint8Array&&n.length===16?n:null)},pushChunk:(e,t,n,r)=>{e===i&&s&&t instanceof Uint8Array&&s.push(t,!!n,typeof r==`number`&&Number.isFinite(r)?r:void 0)}}}function gc(e,t){let n=0,r=0,i=[],a=null,o=e.ring?new $s(e.ring):void 0,s=0,c=()=>{r=0,i=[],a=null,o?.resetQueued()};return{rate:e.rate,onState:(e,n)=>{(n===`start`||n===`prepare`||n===`close`)&&c();let r=s=s+1&2147483647;o?.writeEvent(r,n),t({t:`sound-state`,state:e,event:n,n:r})},onChunk:o?r=>{let i=o.write(++n,r.format,r.data);return e.chunks&&i&&t({t:`sound-wake`}),o.queuedFrames()}:e.chunks?e=>{let o=++n;if(t({t:`sound-chunk`,seq:o,format:e.format,data:e.data},[e.data.buffer]),r+=e.frames,i.push([o,r]),i.length>256&&i.shift(),!a)return r;let s=(tc()-a.at)*e.format.rate/1e3;return Math.max(0,a.frames-s)+(r-a.sentThen)}:void 0,report:(e,t,n)=>{if(o)return;let r=i.findIndex(([t])=>t===e);r<0||(a={frames:t,at:n,sentThen:i[r][1]},i=i.slice(r+1))}}}function _c(e){let{error:t}=e,n={code:e.code,reason:e.reason,kind:e.kind};return t!==void 0&&(n.error=t instanceof Error?t:String(t)),n}function vc(e,t={}){let n,r,i=!1,a=new AbortController,o=(t,n)=>e.post(t,n),s,c,l=new Promise((e,t)=>(s=e,c=t));l.catch(()=>{});let u=/* @__PURE__ */ new Map,d=0,f=e=>e.data?[e.data.buffer]:void 0,p={init:l,call:e=>new Promise(t=>{let n=++d;u.set(n,t),o({t:`gpu`,req:e,rid:n},f(e))}),post:e=>o({t:`gpu`,req:e},f(e)),start:()=>o({t:`gpu-start`}),reset:()=>o({t:`gpu-reset`})},m=[],h=!1,g=()=>{if(h=!1,!m.length)return;let e=m;if(m=[],e.length===1){o({t:`output`,bytes:e[0]});return}let t=new Uint8Array(e.reduce((e,t)=>e+t.length,0)),n=0;for(let r of e)t.set(r,n),n+=r.length;o({t:`output`,bytes:t},[t.buffer])},_=[],v=0,y=()=>{let e=_;_=[],v=0,e.length&&o({t:`vsock`,packets:e},e.map(e=>e.buffer))},x=0,S=(e,t)=>{x++,e.vsock.deliver(t)},C=e=>{v+=e.length,_.push(e)===1&&queueMicrotask(y),(v>=65536||_.length>=64)&&y()},w=[],T=0,E=()=>{let e=w;w=[],T=0,e.length&&o({t:`serial`,ops:e},Jn(e))},ee=e=>{e.op===`write`&&(T+=e.data.length),w.push(e)===1&&queueMicrotask(E),(T>=65536||w.length>=64)&&E()},D=[],O=()=>{let e=D;D=[],e.length&&o({t:`bt`,ops:e},nr(e))},k=e=>{D.push(e)===1&&queueMicrotask(O),D.length>=64&&O()},te=e=>{m.push(e),h||(h=!0,queueMicrotask(g))},A=/* @__PURE__ */ new Map,j=/* @__PURE__ */ new Map,M=/* @__PURE__ */ new Map,N=(e,t)=>{if(A.delete(e.id))try{o(e,t)}catch(t){o({t:`snapshot-result`,id:e.id,ok:!1,error:`snapshot: the result could not be posted: ${t?.message??t}`})}},P=/* @__PURE__ */ new Set,F=/* @__PURE__ */ new Map,I=[],ne=()=>[...F].map(([e,t])=>$t(t,e,I[e]??`?`)),re=!1,ae,oe,se,ce,le,ue=[],de,fe=-1,pe=-1,me,he=e=>e.kernel.stats.idles+e.kernel.stats.yields,ge=e=>e.kernel.display.stats.attaches+e.kernel.display.stats.detaches,_e=(e,t)=>{let n=e.kernel.display,r=n.mode,i=he(e)!==fe||ge(e)!==pe,a=ue[t];if(!a.now&&r&&!i)return!1;ue.splice(t,1),a.buf&&(de=a.buf);let s=r?n.pixels():null;if(!r||!s||!i)return o({t:`frame`,id:a.id,mode:r,data:null}),!0;let c=r.width*4,l=c*r.height,u=de&&de.byteLength>=l?de:new ArrayBuffer(l);de=void 0;let d=new Uint8Array(u,0,l);if(r.stride===c)d.set(s.subarray(0,l));else for(let e=0;e<r.height;e++)d.set(s.subarray(e*r.stride,e*r.stride+c),e*c);return fe=he(e),pe=ge(e),o({t:`frame`,id:a.id,mode:r,data:d},[u]),!0},ve=()=>{let e=n;if(e){for(let t=0;t<ue.length;)ue[t].now&&_e(e,t)||t++;for(;ue.length&&_e(e,0););ue.length&&me===void 0?me=setInterval(()=>ve(),16):!ue.length&&me!==void 0&&(clearInterval(me),me=void 0)}},ye=async e=>{let i;e.netTunnel&&(r=new it(e=>o({t:`tunnel`,packets:e},e.map(e=>e.buffer)),e.netTunnel,()=>o({t:`tunnel-reset`}))),I=(e.disks??[]).map(e=>e.kind),re=e.display??!1,e.sound&&(ae=gc(e.sound,o)),e.soundIn&&(oe=mc(e.soundIn,o)),e.camera&&(se=hc(e.camera,o)),e.shared&&(ce=new ac(e.shared,o,e=>o({t:`log`,msg:e})));let s=e.restore&&ps(e.restore);e.restore=void 0;try{i=await Ys({defaultKernel:()=>{throw new L(`boot`,`the worker was not told where the kernel is`)},readFile:t.readFile,devices:t.devices,spawnCpu:t.spawnCpu,whyNoCpus:t.whyNoCpus,spawnSampler:t.spawnSampler},{disks:e.disks,distro:e.distro,net:e.net,netTunnel:r,onDiskError:(e,t)=>{let n=t;o({t:`disk-error`,index:e,error:{name:n?.name??`Error`,message:n?.message??String(t),stack:n?.stack}})},kernel:e.kernel,kernelFetch:e.kernelFetch,initrd:e.initrd,cmdline:e.cmdline,memoryMiB:e.memoryMiB,memoryFallbackMiB:e.memoryFallbackMiB,memory64:e.memory64,zram:e.zram,zswap:e.zswap,jit:e.jit,aslr:e.aslr,cpus:e.cpus,consoleRing:e.console,flushOutput:g,consoleSize:e.consoleSize,restore:s,profile:e.profile,display:typeof re==`object`?()=>re:re,onDisplay:e.display?e=>{ce?.onMode(e),o({t:`display`,mode:e})}:void 0,onInput:e.display?e=>o({t:`input-state`,mask:+!!e.keyboard|(e.mouse?2:0)|(e.tablet?4:0)}):void 0,sound:ae??!1,soundIn:oe??!1,camera:se??!1,vsock:e.vsock?{raw:{onPacket:C,onInit:(e,t)=>o({t:`vsock-ready`,guestCid:e,rxMax:t}),keep:e.vsockKeep}}:!1,shm:!!e.shm,serial:e.serial?{ports:e.serial,raw:{send:ee}}:!1,bluetooth:e.bluetooth?{raw:{send:k}}:!1,usb:e.usb?{ports:e.usb,bridge:{post:e=>o({t:`usb`,m:e},vr(e)),openLocal:t.openUsb}}:!1,gpu:!!e.gpu,gpuBackend:e.gpu===`virgl`?new lc(p,e=>o({t:`log`,msg:e})):void 0,onOutput:te,log:e=>o({t:`log`,msg:e}),onProgress:e=>o({t:`progress`,p:e}),signal:a.signal})}catch(e){g();let t=e instanceof L?e.stage:`boot`,n=e?.message??String(e);o({t:`boot-error`,stage:t,message:t===`support`?`in the kernel worker: ${n}`:n});return}s&&(s.memory=/* @__PURE__ */ new Uint8Array),n=i;let c=i.kernel.shm;if(e.shm){c.onAttach=e=>o({t:`shm-attach`,info:e}),c.onDetach=e=>o({t:`shm-detach`,id:e});let e=i.kernel.memory.buffer;ce&&c.enabled&&typeof SharedArrayBuffer==`function`&&e instanceof SharedArrayBuffer&&(le=new Ln(c,e=>o({t:`log`,msg:e})),o({t:`shm-share`,memory:e,table:le.table}))}ce?.attach({kernel:i.kernel,write:e=>i.write(e),resize:(e,t)=>i.resize(e,t),evdev:i.evdev,vsock:e.vsock?e=>S(i.kernel,e):void 0,shmRead:e.shm?(e,t,n,r)=>{let i;try{i=c.read(t,n,r)}catch(t){o({t:`shm-read`,seq:e,ok:!1,code:t?.code??`EIO`,message:t?.message??String(t)});return}o({t:`shm-read`,seq:e,ok:!0,data:i},[i.buffer])}:void 0});let l=new Set(i.skippedDisks.map(e=>e.index)),u=i.kernel.block.disks.slice(+!!i.distro);F=new Map(I.map((e,t)=>t).filter(e=>!l.has(e)).map((e,t)=>[e,u[t]])),i.output.pipeTo(new WritableStream).catch(()=>{});let d=()=>e.compileMs===void 0?i.stats():{...i.stats(),compileMs:e.compileMs};o({t:`started`,cmdline:i.cmdline,memoryMiB:i.memoryMiB,memory64:i.memory64,stats:d(),disks:ne(),skipped:i.skippedDisks,distro:i.distro});let f=setInterval(()=>{o({t:`stats`,stats:d(),disks:ne()}),i.usbWorker?.postState()},e.statsIntervalMs);i.exited.then(async e=>{clearInterval(f),clearInterval(me),ce?.detach(),g(),y(),E(),O(),A.size&&await Promise.race([Promise.all(A.values()),pc(6e4)]);for(let e of[...A.keys()])N({t:`snapshot-result`,id:e,ok:!1,error:`snapshot: the kernel ended before its disks became durable`});await Promise.race([i.settled(),pc(1e4)]);for(let e of P)o({t:`synced`,id:e,ok:!1});P.clear();let t=_c(e),n=await i.profile();try{o({t:`exit`,result:t,stats:d(),disks:ne(),profile:n})}catch{o({t:`exit`,result:{...t,error:String(t.error)},stats:d(),disks:ne(),profile:n})}})},be=async(e,t)=>{let n=F.get(e);if(n instanceof ie){if(t===`export`)return n.exportParts();await n.detach()}else{if(!(n instanceof b))throw Error(`disk ${e} is ${n?`not a CowDisk or an OpfsDisk`:`not attached`}`);if(t===`export`)return n.exportParts();n.detach(),await n.saving?.catch(()=>{}),await n.store?.close?.()}};e.listen(e=>{switch(e.t){case`boot`:i||(i=!0,ye(e.spec));break;case`input`:n?.write(e.data);break;case`gpu-init`:e.init?s(e.init):c(Error(e.error??`no renderer`));break;case`gpu-reply`:{let t=u.get(e.rid);u.delete(e.rid),t?.(e.reply);break}case`resize`:n?.resize(e.cols,e.rows);break;case`sync`:if(n){let{id:t}=e;P.add(t),n.sync({timeout:e.timeout}).then(e=>{P.delete(t)&&o({t:`synced`,id:t,ok:e})})}else o({t:`synced`,id:e.id,ok:!0});break;case`disk`:{let{id:t}=e;be(e.index,e.op).then(e=>o({t:`disk-result`,id:t,ok:!0,value:e}),e=>o({t:`disk-result`,id:t,ok:!1,error:e?.message??String(e)}));break}case`snapshot`:{let{id:t}=e;if(!n){o({t:`snapshot-result`,id:t,ok:!1,error:`snapshot: the kernel is not running`});break}if(A.has(t))break;let{kernel:r}=n,i=e.commit?(e,n)=>new Promise((i,a)=>{j.set(t,{resolve:i,reject:a}),n.addEventListener(`abort`,()=>{j.delete(t),a(n.reason)},{once:!0});try{o({t:`snapshot-held`,id:t,snapshot:ls(e),vsockIn:x-r.vsock.queued},cs(e.memory))}catch(e){j.delete(t),a(/* @__PURE__ */ Error(`the snapshot could not be posted: ${e?.message??e}`))}}):void 0,a=i&&e.hold?(e,n)=>new Promise(e=>{let r=M.get(t);r?.early?(M.delete(t),e(r.early)):(M.set(t,{decide:e}),n.addEventListener(`abort`,()=>M.delete(t),{once:!0}))}):void 0,s=i?{commit:i,commitTimeoutMs:e.commitTimeoutMs,...a?{hold:a}:{}}:{stop:e.stop};e.dropCaches!==void 0&&(s.dropCaches=e.dropCaches),A.set(t,n.snapshot(s).then(e=>i?N({t:`snapshot-result`,id:t,ok:!0}):N({t:`snapshot-result`,id:t,ok:!0,snapshot:ls(e)},cs(e.memory)),e=>N({t:`snapshot-result`,id:t,ok:!1,error:e?.message??String(e),...e instanceof Yo?{commitFailed:!0,timedOut:e.timedOut}:{}})));break}case`snapshot-commit`:{let t=j.get(e.id);j.delete(e.id),e.ok?t?.resolve():t?.reject(Error(e.error??`the commit failed`));break}case`snapshot-release`:{if(!A.has(e.id))break;let t=e.stop?`stop`:`continue`,n=M.get(e.id);n?.decide?(M.delete(e.id),n.decide(t)):M.set(e.id,{early:t});break}case`profile`:{let{id:t}=e;n?n.profile().then(e=>o({t:`profile-result`,id:t,report:e})):o({t:`profile-result`,id:t});break}case`stop`:n?n.stop({code:e.code,reason:e.reason}):a.abort();break;case`abort`:a.abort();break;case`evdev`:{let t=n?.evdev;if(!t)break;let r=e.ops;for(let e=0;e+2<r.length;e+=3)ic(t,r[e],r[e+1],r[e+2]);break}case`kick`:ce?.kicked();break;case`display-size`:re=e.size,n&&!n.kernel.result&&(n.kernel.display.setSize(()=>re),e.hotplug&&n.kernel.gpu?.displayChanged());break;case`frame-want`:!n||n.kernel.result?o({t:`frame`,id:e.id,mode:null,data:null}):(ue.push({id:e.id,buf:e.buf,now:!!e.now}),ve());break;case`sound-queued`:ae?.report(e.seq,e.frames,e.at);break;case`sound-in-pcm`:oe?.push(e.data,e.rate);break;case`camera-frame`:se?.push(e.gen,e.data,e.id);break;case`camera-chunk`:se?.pushChunk(e.gen,e.data,e.key,e.at);break;case`vsock`:if(n)for(let t of e.packets)S(n.kernel,t);ce?.vsockAck();break;case`tunnel`:r?.deliver(e.packets);break;case`tunnel-config`:r?.configure(e.config);break;case`serial`:if(n)for(let t of e.ops)n.kernel.serial.receive(t);break;case`bt`:if(n)for(let t of e.ops)n.kernel.bluetooth.receive(t);break;case`usb`:n?.usbWorker?.receive(e.m);break;case`shm`:{let{rid:t}=e,r=n?.kernel.shm;if(!r){o({t:`shm-result`,rid:t,ok:!1,code:`ENODEV`,message:`${e.call.op}: the kernel is not running`});break}ce?.drainShm(),r.run(e.call).then(e=>{let n=le&&e&&typeof e==`object`&&!(e instanceof Uint8Array)?le.place(e.id):void 0;o({t:`shm-result`,rid:t,ok:!0,value:e,...n&&{place:n}},e instanceof Uint8Array?[e.buffer]:void 0)},e=>o({t:`shm-result`,rid:t,ok:!1,code:e?.code??`EIO`,message:e?.message??String(e)}));break}}}),o({t:`ready`,jspi:typeof WebAssembly==`object`&&typeof WebAssembly.Suspending==`function`&&typeof WebAssembly.promising==`function`})}let yc;function bc(e){return yc=URL.createObjectURL(new Blob([e],{type:`text/javascript`})),new URL(yc)}function xc(e={}){if(typeof SharedArrayBuffer!=`function`||typeof crossOriginIsolated==`boolean`&&!crossOriginIsolated)return{reason:`not-isolated`,message:`shared memory needs a cross-origin isolated page (COOP same-origin and COEP require-corp, served over https or from localhost)`};if(typeof Worker!=`function`)return{reason:`unsupported`,message:`this thread cannot start Web Workers`};if(typeof Atomics.waitAsync!=`function`)return{reason:`unsupported`,message:`this engine has no Atomics.waitAsync (CPU 0's idle wait for the other CPUs)`};if(!e.worker)try{Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,1,0)}catch{return{reason:`not-worker`,message:`a CPU blocks while it waits for another (memory.atomic.wait32), which a browser's main thread may not: run the kernel in a worker (worker: true)`}}}function Sc(e){yc=void 0;let t=new Worker(bc(\"/*unkernel-worker:webcpu*/var e=class{readers=/* @__PURE__ */ new Map;counters;constructor(e=[],t,n){if(this.counters=n,t)for(let n of e){let e=t(n.spec);e&&this.readers.set(n.dev,{size:n.size,read:e})}}submit(e,t,n,r){let i=Number(n),a=e.getUint32(i,!0),o=this.readers.get(a);if(!o||e.getUint32(i+4,!0)!==0)return 2;let s=Number(e.getBigUint64(i+8,!0))*512,c=Number(e.getBigUint64(i+16,!0));if(s+c>o.size)return-5;let l=e.getUint32(i+24,!0),u=[];for(let n=0;n<l;n++){let r=Number(e.getBigUint64(i+32+16*n,!0)),a=Number(e.getBigUint64(i+32+16*n+8,!0));u.push(t.subarray(r,r+a))}this.counters&&(this.counters[0]++,this.counters[1]+=c);try{o.read(s,u)}catch(e){return r(`[host] block: wd${String.fromCharCode(97+a)} read @${s}+${c}: ${e?.message??e}`),-5}return 0}},t=class{buffer;ctl;#e;#t;#n;#r;#i;#a=-1;constructor(e){if(this.buffer=e,this.#n=e.byteLength-64,this.#n<=0||this.#n&this.#n-1)throw Error(`console ring: bad size ${e.byteLength}`);this.ctl=new Int32Array(e,0,16),this.#e=new Int32Array(e,64,this.#n/4),this.#t=new Uint8Array(e,64,this.#n),this.#r=this.#n>>2,this.#i=this.#n>>3}get closed(){return Atomics.load(this.ctl,4)!==0}get dropped(){return Atomics.load(this.ctl,8)}get used(){return this.ctl[0]-this.ctl[1]|0}get quiet(){let e=this.ctl;return Atomics.load(e,0)===Atomics.load(e,1)&&Atomics.load(e,7)===0}get pending(){return this.ctl[0]!==this.ctl[1]}tryWrite(e,t,n){let r=this.ctl,i=this.#n,a=4+(n+3&-4),o=Atomics.load(r,0),s;for(;;){if(s=(o-Atomics.load(r,1)|0)+a,s>i)return!1;let e=Atomics.compareExchange(r,0,o,o+a|0);if(e===o)break;o=e}let c=i-1,l=o+4&c,u=Math.min(n,i-l);this.#t.set(e.subarray(t,t+u),l),n>u&&this.#t.set(e.subarray(t+u,t+n),0),Atomics.store(this.#e,(o&c)>>2,n);let d=Atomics.load(r,2);return d!==0&&(d===1||s>=this.#i)&&this.kick(d),!0}committedAtTail(){let e=this.ctl,t=Atomics.load(e,1);return t!==Atomics.load(e,0)&&Atomics.load(this.#e,(t&this.#n-1)>>2)!==0}kick(e=Atomics.load(this.ctl,2)){e!==0&&Atomics.compareExchange(this.ctl,2,e,0)===e&&Atomics.notify(this.ctl,2)}write(e,t,n,r,i){if(Atomics.load(this.ctl,4))return n;for(let a=0;a<n;){let o=Math.min(n-a,this.#r);if(!this.tryWrite(e,t+a,o)&&!(r===`wait`?this.#o(e,t+a,o):this.#s(e,t+a,o,i,r===`post`)))return Atomics.add(this.ctl,8,n-a),n-a;a+=o}return 0}#o(e,t,n){let r=this.ctl;Atomics.add(r,3,1);try{for(;;){if(Atomics.load(r,4))return!1;let i=Atomics.load(r,1);if(this.tryWrite(e,t,n))return!0;this.kick(),Atomics.wait(r,1,i,100)}}finally{Atomics.sub(r,3,1)}}#s(e,t,n,r,i){let a=this.ctl;for(let o=0;;){if(Atomics.load(a,4))return!1;if(this.tryWrite(e,t,n))return!0;if(i&&Atomics.load(a,7)>=16){let e=Atomics.load(a,9);if(e===this.#a)return!1;let t=performance.now()+50,n=50;for(;Atomics.load(a,9)===e&&n>0&&!Atomics.load(a,4);)Atomics.wait(a,9,e,n),n=t-performance.now();if(Atomics.load(a,9)===e)return this.#a=e,!1;continue}let s=this.take(!0);if(s)i&&Atomics.add(a,7,1),r(s),o=0;else{if(++o>200)return!1;Atomics.wait(a,4,0,.1)}}}batchTaken(){Atomics.sub(this.ctl,7,1),Atomics.add(this.ctl,9,1),Atomics.notify(this.ctl,9)}take(e=!1){let t=this.ctl;for(let n=0;Atomics.compareExchange(t,5,0,1)!==0;n++){if(!e||n>100)return null;Atomics.wait(t,5,1,1)}try{let e=this.#n,n=e-1,r=this.#e,i=this.#t,a=Atomics.load(t,1),o=Atomics.load(t,0),s=a,c=0;for(;s!==o;){let e=Atomics.load(r,(s&n)>>2);if(!e)break;c+=e,s=s+4+(e+3&-4)|0}if(s===a)return null;let l=new Uint8Array(c);for(let t=a,o=0;t!==s;){let a=r[(t&n)>>2],s=t+4&n,c=Math.min(a,e-s);l.set(i.subarray(s,s+c),o),a>c&&l.set(i.subarray(0,a-c),o+c),o+=a,t=t+4+(a+3&-4)|0}let u=a&n,d=s-a|0;u+d<=e?i.fill(0,u,u+d):(i.fill(0,u),i.fill(0,0,u+d-e));let f=Atomics.add(t,6,1);return Atomics.store(t,1,s),Atomics.load(t,3)>0&&Atomics.notify(t,1),{seq:f,bytes:l}}finally{Atomics.store(t,5,0),Atomics.notify(t,5)}}close(){Atomics.store(this.ctl,4,1),Atomics.notify(this.ctl,1),Atomics.notify(this.ctl,9),this.kick()}};const n=[`compiled`,`live`,`maxLive`,`freed`,`failed`,`compileMs`,`bytes`,`collected`,`retained`,`maxRetained`,`gcNudges`,`refused`,`maxCompileMs`],r=2+n.length+1,i=new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]);function a(){try{return WebAssembly.validate(i)}catch{return!1}}function o(e,t){let n=e===124?20:19,r=[0,32,0,253,n,32,1,253,n,32,2,253,n,253,t,2,253,e===124?33:31,0,11];return[r.length,...r]}const s=new Uint8Array([0,97,115,109,1,0,0,0,1,15,2,96,3,124,124,124,1,124,96,3,125,125,125,1,125,3,5,4,0,0,1,1,7,17,4,1,97,0,0,1,98,0,1,1,99,0,2,1,100,0,3,10,85,4,...o(124,135),...o(124,136),...o(125,133),...o(125,134)]);function c(){try{let{a:e,b:t,c:n,d:r}=new WebAssembly.Instance(new WebAssembly.Module(s)).exports,i=1+2**-27,a=1+2**-26,o=1+2**-12,c=1+2**-11;return e(i,i,-a)===2**-54&&t(i,i,a)===-(2**-54)&&n(o,o,-c)===2**-24&&r(o,o,c)===-(2**-24)}catch{return!1}}const l=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,6,1,4,0,18,0,11]);function u(){let e=globalThis,t=e.navigator?.userAgent??``,n=globalThis.KW_JIT_TAIL??d(`KW_JIT_TAIL`);if(n===`0`||n!==`1`&&(e.Bun!==void 0||/AppleWebKit/.test(t)&&/Mobile\\\\//.test(t)&&!/Chrome\\\\/|Chromium\\\\/|Edg\\\\/|Firefox\\\\//.test(t)))return!1;try{return WebAssembly.validate(l)}catch{return!1}}function d(e){return globalThis.process?.env?.[e]}const f=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,20,1,18,0,66,0,66,0,252,21,26,26,66,0,66,0,252,22,26,26,11]);function p(){try{return WebAssembly.validate(f)}catch{return!1}}const m=2**32;function h(){return!/\\\\bFirefox\\\\//.test(globalThis.navigator?.userAgent??``)}var g=class{stats;#e;#t;#n=!1;#r=/* @__PURE__ */ new Map;#i=0;#a;#o;#s;#c=67108864;#l=h();#u=0;#d=0;#f;#p;#m;#h;#g;#_;#v;#y=!1;constructor(e){this.#e=e;let t=e.enabled!==!1&&typeof WebAssembly==`object`&&typeof WebAssembly.Module==`function`&&typeof WebAssembly.Instance==`function`,n=typeof FinalizationRegistry==`function`;this.stats={enabled:t,requested:!1,compiled:0,live:0,maxLive:0,freed:0,failed:0,compileMs:0,maxCompileMs:0,bytes:0,collected:n?0:-1,retained:n?0:-1,maxRetained:n?0:-1,gcNudges:0,refused:0},n&&(this.#a=new FinalizationRegistry(()=>this.#C())),this.#o=e.retainedNudge??256,this.#s=e.retainedLimit??2048,this.#b()}#b(){let e=this.#e.mirror;if(!e)return;let t=this.stats;e[0]=+!!t.enabled,e[1]=+!!t.requested,n.forEach((n,r)=>e[2+r]=t[n]),e[r-1]=this.#v??0}attach(e){let t=e.__indirect_function_table;this.#t=t instanceof WebAssembly.Table?t:void 0,this.#n=typeof this.#t?.length==`bigint`;let n=e.kw_debug_stats,r=e.kw_debug_cpu_of_jit_buf;this.#f=typeof n==`function`?n:void 0,this.#p=typeof r==`function`?r:void 0,this.#v=void 0}kwemuStats(e=this.#v){if(!this.#f||!this.#p||this.#v===void 0||e===void 0)return;let t=this.#p(BigInt(e));this.#f(t,BigInt(this.#v));let n=new DataView(this.#e.memory().buffer),r=[];for(let e=0;e<1269;e++)r.push(Number(n.getBigUint64(this.#v+8*e,!0)));return{icount:Number(n.getBigUint64(Number(t)+32,!0)),words:r}}imports(){return{kw_host_jit_caps:()=>this.caps(),kw_host_jit_compile:(e,t,n,r)=>this.compile(e,t,n,r??0),kw_host_jit_free:e=>this.free(e)}}caps(){if(this.stats.requested=!0,this.#b(),!this.stats.enabled)return 0;if(!this.#t)return this.#E(`the kernel exports no __indirect_function_table; JIT off`),0;let e=!(this.#e.memory().buffer instanceof ArrayBuffer);this.#m??=a(),this.#h??=this.#m&&c(),this.#g??=u(),this.#_??=p();let t=d(`KW_JIT_V2`)===`1`,n=this.#g&&d(`KW_JIT_CHAIN`)!==`0`;return 1|(this.#e.memory64()?0:2)|(e?8:0)|16|(this.#m?32:0)|(this.#h?64:0)|(this.#g?128:0)|(t?256:0)|(n?512:0)|(this.#_?1024:0)}compile(e,t,n,r=0){let i=this.stats;if(i.retained>=this.#o&&this.#w(),i.retained>=this.#s)return i.refused++===0&&this.#e.log?.(`[jit] ${i.retained} freed modules not collected by the engine yet; refusing compiles until it catches up`),this.#b(),-1;let a=performance.now();try{let a=this.#t;if(!i.enabled||!a)throw Error(`JIT not enabled`);if(!this.#T(n))throw Error(`bad slot ${n}`);let o=Number(e),s=Number(t);this.#v??=o;let c=this.#e.memory();if(!(s>0&&s<=1048576&&o>=0&&o+s<=c.buffer.byteLength))throw Error(`bad module range ${o}+${s}`);let l=new Uint8Array(c.buffer,o,s),u=new WebAssembly.Module(c.buffer instanceof ArrayBuffer?l:l.slice()),d=new WebAssembly.Instance(u,{env:{memory:c,table:a}}),f=d.exports.f;if(typeof f!=`function`)throw Error(`the module exports no function f`);r&1&&f(0n,0n,0n,0n);let p=this.#n?BigInt(n):n,m=a.get(p);return a.set(p,f),this.#a?.register(d,0),this.#r.has(n)?this.#S():this.#r.set(n,m),i.compiled++,i.bytes+=s,this.#x()}catch(e){return i.failed++,this.#E(`compile into slot ${n} failed: ${e?.message??e}`),-1}finally{let e=performance.now()-a;i.compileMs+=e,e>i.maxCompileMs&&(i.maxCompileMs=e),i.live=this.#r.size,i.live>i.maxLive&&(i.maxLive=i.live),this.#b()}}#x(){let e=d(`KW_JIT_COST`);if(e===`1`||e===`2`)return Number(e);let t=this.stats;if(t.compiled<64||t.bytes<=0)return 0;let n=t.compileMs*1e3/(t.bytes/1024);return this.#y=n>=(this.#y?54:68),this.#y?2:1}free(e){try{let t=this.#r.get(e);if(!this.#r.has(e)||!this.#t)throw Error(`free of slot ${e}, which holds no compiled block`);this.#t.set(this.#n?BigInt(e):e,t),this.#r.delete(e),this.#S()}catch(e){this.stats.failed++,this.#E(e?.message??String(e))}finally{this.stats.live=this.#r.size,this.#b()}}#S(){let e=this.stats;e.freed++,this.#a&&(e.retained=e.freed-e.collected,e.retained>e.maxRetained&&(e.maxRetained=e.retained))}#C(){let e=this.stats;e.collected++,e.retained=Math.max(0,e.freed-e.collected),this.#b()}#w(){let e=performance.now();this.stats.collected===this.#d?e-this.#u>=250&&(this.#u>0&&this.#c<m&&(this.#c*=2),this.#u=e):(this.#d=this.stats.collected,this.#u=e);try{let e=new ArrayBuffer(this.#c);this.#l&&e.transfer?.(0),this.stats.gcNudges++}catch{this.#c>1<<20&&(this.#c>>=1)}}#T(e){let t=this.#t;return!Number.isInteger(e)||e<=0||e>=Number(t.length)?!1:this.#r.has(e)||typeof t.get(this.#n?BigInt(e):e)==`function`}#E(e){this.#i>=5||(this.#i++,this.#e.log?.(`[jit] ${e}${this.#i===5?` (further JIT messages suppressed)`:``}`))}};const _={SUCCESS:0,AGAIN:6,BADF:8,INVAL:28,NOENT:44,NOTDIR:54,NOTSUP:58,ROFS:69};new TextEncoder,new TextDecoder;function v(){return new Promise(()=>{})}const y=Symbol(`unkernel stack dropped`);function b(){return Promise.reject(y)}function x(e,t){let n=e.get(t);n&&(e.delete(t),n(b()))}let S;const C=[];function w(){if(typeof setImmediate==`function`)return new Promise(e=>setImmediate(e));if(!S){let e=new MessageChannel,t=e.port1;t.onmessage=()=>{let e=C.shift();C.length||t.unref?.(),e?.()},t.unref?.(),e.port2.unref?.(),S=e}return new Promise(e=>{C.push(e)===1&&S.port1.ref?.(),S.port2.postMessage(0)})}function T(e){let t=e;if(typeof t!=`object`||!t)return String(e);let n=`${typeof t.name==`string`&&t.name?t.name:`Error`}: ${typeof t.message==`string`?t.message:``}`,r=typeof t.stack==`string`?t.stack:``;return r?typeof t.message==`string`&&t.message&&r.includes(t.message)?r:`${n}\\\\n${r}`:n}async function E(n,r,i={}){let{cpu:a,memory:o,module:s,clock:c}=n,l=new Int32Array(o.buffer),u=()=>{n.irqWord0&&(Atomics.or(l,n.irqWord0>>2,67108864),Atomics.notify(l,n.irqWord0>>2))},d=e=>{r.post({t:`fatal`,msg:`CPU ${a}: ${e}`}),n.go&&Atomics.compareExchange(n.go,0,0,2)===0||u()};if(typeof WebAssembly.Suspending!=`function`||typeof WebAssembly.promising!=`function`){d(`this thread has no JSPI (WebAssembly.Suspending / WebAssembly.promising)`);return}if(!n.initFlag||Atomics.load(l,n.initFlag>>2)!==2){d(`the data-segment flag at ${n.initFlag} is not 2: a new instance would initialise the memory again`);return}let f=new Uint8Array(o.buffer),p=new DataView(o.buffer),m=()=>f,h=()=>p,S=/* @__PURE__ */ new Map,C=new t(n.console),E=e=>r.post({t:`out`,seq:e.seq,bytes:e.bytes},[e.bytes.buffer]),D=!1,O,k=e=>{D||e===y||(D=!0,r.post({t:`trap`,error:`CPU ${a}: ${T(e)}`}),u())},A={clock_time_get(e,t,r){if(e===0)return h().setBigUint64(r,BigInt(Date.now())*1000000n,!0),_.SUCCESS;if(e>3)return _.INVAL;let i=Math.round((performance.timeOrigin+performance.now()-(c?c[0]:n.epochMs))*1e6),a=h();return a.setUint32(r,i>>>0,!0),a.setUint32(r+4,Math.floor(i/4294967296),!0),_.SUCCESS},random_get(e,t){let n=m();for(let r=0;r<t;r+=65536){let i=Math.min(t-r,65536);n.set(crypto.getRandomValues(new Uint8Array(i)),e+r)}return _.SUCCESS},fd_write(e,t,i,a){if(e!==1&&e!==2)return _.BADF;let o=h(),s=m(),c=0;for(let a=0;a<i;a++){let i=o.getUint32(t+8*a,!0),l=o.getUint32(t+8*a+4,!0);l&&(e===1?C.write(s,i,l,n.consoleFull,E):r.post({t:`err`,bytes:s.slice(i,i+l)}),c+=l)}return o.setUint32(a,c,!0),_.SUCCESS},sched_yield:new WebAssembly.Suspending(()=>D?v():w().then(()=>D?v():_.SUCCESS)),proc_exit:new WebAssembly.Suspending(e=>(D||(D=!0,r.post({t:`exit`,code:e}),u()),v()))},j=new e(n.blocks,i.openDirectRead,n.blockCounters),M=new g({enabled:n.jit,memory:()=>o,memory64:()=>n.memory64,mirror:n.jitMirror,log:e=>r.post({t:`log`,msg:`CPU ${a}: ${e}`})}),N={wasm_init_flag:()=>BigInt(n.initFlag),wasm_cpu_count:()=>n.cpus,wasm_cpu_start:()=>-38,...M.imports(),wasm_driver_block_submit:e=>j.submit(h(),m(),e,e=>r.post({t:`log`,msg:`CPU ${a}: ${e}`})),wasm_stack_drop(e){x(S,e)},wasm_dump_stacktrace(e,t){let n=new TextEncoder().encode((/* @__PURE__ */ Error()).stack??``),r=Math.min(n.length,Number(t)-1);m().set(n.subarray(0,r),Number(e)),m()[Number(e)+r]=0},wasm_switch_to:new WebAssembly.Suspending((e,t,n,r)=>{if(D)return v();let i=r?b():new Promise(t=>S.set(e,t));if(n)x(S,t),queueMicrotask(()=>{O(e,t).then(()=>k(/* @__PURE__ */ Error(`task returned from ret_from_fork`)),k)});else{let n=S.get(t);if(!n)return k(/* @__PURE__ */ Error(`switch to unknown task 0x${t.toString(16)}`)),v();S.delete(t),n(e)}return i})},P={env:{memory:o},unkernel:N,wasi_snapshot_preview1:A};for(let e of WebAssembly.Module.imports(s)){let t=P[e.module]??={};if(e.name in t)continue;let n=`${e.module}.${e.name}`;t[e.name]=()=>{throw d(`the kernel called ${n}, which only CPU 0's host serves`),Error(`${n} called on CPU ${a}`)}}let F;try{F=await WebAssembly.instantiate(s,P)}catch(e){d(`instantiation failed: ${e?.message??e}`);return}let I=F.exports,L=n.resume?`kw_secondary_resume`:`kw_secondary_entry`;if(typeof I[L]!=`function`){d(`this kernel has no ${L} export`);return}M.attach(I),O=WebAssembly.promising(I.ret_from_fork);let R=WebAssembly.promising(I[L]),z=n.idle;if(n.go){let e=n.go,t=setInterval(()=>{},1<<30);for(;Atomics.load(e,0)===0;){let t=Atomics.waitAsync(e,0,0);t.async&&await t.value}clearInterval(t),z=new BigInt64Array(e.buffer)[1]}r.post({t:`running`}),R(z).then(()=>k(/* @__PURE__ */ Error(`${L} returned`)),k)}const D=globalThis;D.addEventListener(`message`,e=>{let t=e.data,n=(e,t)=>D.postMessage(e,t);E(t,{post:n}).catch(e=>n({t:`fatal`,msg:`CPU ${t.cpu}: ${T(e)}`}))},{once:!0});\"),{type:`module`,name:`unkernel-cpu${e.cpu}`}),n=yc,r=()=>{n&&URL.revokeObjectURL(n)};return t.addEventListener(`message`,r,{once:!0}),t.addEventListener(`error`,r,{once:!0}),t.postMessage(e),{listen(n){t.addEventListener(`message`,e=>n.message(e.data)),t.addEventListener(`messageerror`,()=>n.error(/* @__PURE__ */ Error(`a message from CPU ${e.cpu}'s worker could not be read (structured clone failed)`))),t.addEventListener(`error`,t=>{t.preventDefault(),n.error(Error(t.message||`CPU ${e.cpu}'s worker failed to start (its script did not load, or threw before it ran)`))})},terminate:()=>t.terminate()}}var Cc=class extends Error{name=`OpfsUnavailableError`};function wc(){return typeof navigator>`u`||typeof navigator.storage?.getDirectory!=`function`?`this browser has no OPFS (navigator.storage.getDirectory)`:globalThis.isSecureContext===!1?`OPFS needs a secure context (https or localhost)`:null}function Tc(){let e=wc();if(e)return e;let t=globalThis.DedicatedWorkerGlobalScope;return typeof t!=`function`||!(globalThis instanceof t)?`an OPFS disk runs only in a dedicated worker (FileSystemSyncAccessHandle)`:null}async function Ec(){let e=wc();if(e)throw new Cc(e);try{return await navigator.storage.getDirectory()}catch(e){let t=e;throw new Cc(`the browser refused OPFS (${t?.name??`Error`}: ${t?.message??e})`,{cause:e})}}const Dc=e=>e?.name===`NotFoundError`,Oc=e=>e?.name===`NoModificationAllowedError`;async function kc(e,t){try{return await(await(await Ec()).getDirectoryHandle(`kwdisk`,{create:t})).getDirectoryHandle(e,{create:t})}catch(e){if(!t&&Dc(e))return null;throw e}}function Ac(e){return{async list(){let t=[];for await(let n of e.keys())t.push(n);return t},async open(t,n){let r=await e.getFileHandle(t,{create:n});if(typeof r.createSyncAccessHandle!=`function`)throw new Cc(`no FileSystemSyncAccessHandle here (it exists only in dedicated workers)`);try{return await r.createSyncAccessHandle()}catch(e){throw Oc(e)?new te(`${t}: open elsewhere`,{cause:e}):e}},async remove(t){try{await e.removeEntry(t)}catch(e){if(Dc(e))return;throw Oc(e)?new te(`${t}: open elsewhere`,{cause:e}):e}},async size(t){return(await(await e.getFileHandle(t)).getFile()).size}}}async function jc(e){let t=Tc();if(t)throw new Cc(t);return Ac(await kc(e,!0))}const Mc=4096,$=e=>new Promise((t,n)=>{e.onsuccess=()=>t(e.result),e.onerror=()=>n(e.error)}),Nc=/* @__PURE__ */ new Uint8Array,Pc=()=>Array.from(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16)),e=>e.toString(16).padStart(2,`0`)).join(``);var Fc=class e{name;log;durability;dbp=null;constructor(e,{log:t=null,durability:n=`strict`}={}){this.name=`kwdisk:${e}`,this.log=t??(e=>console.warn(e)),this.durability=n}#e(){if(this.dbp)return this.dbp;let e=new Promise((t,n)=>{let r=indexedDB.open(this.name,1);r.onupgradeneeded=()=>{r.result.createObjectStore(`blocks`),r.result.createObjectStore(`meta`)},r.onsuccess=()=>{let n=r.result;n.onversionchange=()=>{this.log(`[host] ${this.name}: closing the IndexedDB connection (version change requested elsewhere)`),n.close(),this.dbp===e&&(this.dbp=null)},n.onclose=()=>{this.dbp===e&&(this.dbp=null)},t(n)},r.onerror=()=>n(r.error),r.onblocked=()=>this.log(`[host] ${this.name}: waiting for another tab to release IndexedDB`)});return this.dbp=e,e.catch(()=>{this.dbp===e&&(this.dbp=null)}),e}static#t(e){return new Promise((t,n)=>{e.oncomplete=()=>t(),e.onerror=e.onabort=()=>n(e.error??new DOMException(`IndexedDB transaction aborted`,`AbortError`))})}async#n(t,n,r,i=!0){try{let i=(await this.#e()).transaction(t,n,n===`readwrite`?{durability:this.durability}:void 0),a=e.#t(i),o;try{o=Promise.resolve(r(i))}catch(e){throw a.catch(()=>{}),i.abort(),e}return o.catch(()=>{}),await a,await o}catch(e){let a=e;if(!i||a?.name===`QuotaExceededError`)throw e;if(this.log(`[host] ${this.name}: ${a?.name??`error`}: ${a?.message??e}; reopening and retrying once`),this.dbp){try{(await this.dbp).close()}catch{}this.dbp=null}return this.#n(t,n,r,!1)}}async open(e,{onMismatch:t=`refuse`,write:n=!0}={}){let r=await this.#n([`blocks`,`meta`],n?`readwrite`:`readonly`,async r=>{let i=r.objectStore(`blocks`),a=r.objectStore(`meta`),[o,s,c,l]=await Promise.all([$(a.get(`identity`)),$(a.get(`initialized`)),$(a.get(`gen`)),$(a.get(`uid`))]);if(await $(a.get(`reset`))){if(!n)return{keys:/* @__PURE__ */ new Set,initialized:!1,gen:0};i.clear(),a.clear(),o=s=c=l=void 0}if(o!==void 0&&o!==e){if(t!==`clear`||!n)return{keys:/* @__PURE__ */ new Set,initialized:!!s,mismatch:String(o)};i.clear(),a.delete(`initialized`),a.delete(`gen`);let r=Pc();return a.put(r,`uid`),a.put(e,`identity`),{keys:/* @__PURE__ */ new Set,initialized:!1,cleared:String(o),gen:0,uid:r}}o===void 0&&n&&a.put(e,`identity`);let u=typeof l==`string`?l:void 0;u===void 0&&n&&a.put(u=Pc(),`uid`);let d=await $(i.getAllKeys());return{keys:new Set(d),initialized:!!s,gen:typeof c==`number`?c:0,uid:u}});return r.cleared!==void 0&&this.log(`[host] ${this.name}: THE SAVED CHANGES WERE DROPPED: they belong to another image (\"${r.cleared}\", now \"${e}\")`),r}async getBlocks(e){if(!e.length)return/* @__PURE__ */ new Map;let t=1/0,n=-1/0;for(let r of e)r<t&&(t=r),r>n&&(n=r);let r=new Set(e);return this.#n(`blocks`,`readonly`,async e=>{let i=e.objectStore(`blocks`),a=/* @__PURE__ */ new Map;if(r.size===1){let e=await $(i.get(t));return e!==void 0&&a.set(t,e),a}let o=IDBKeyRange.bound(t,n),[s,c]=await Promise.all([$(i.getAllKeys(o)),$(i.getAll(o))]);for(let e=0;e<s.length;e++){let t=s[e];r.has(t)&&a.set(t,c[e])}return a})}async save(e,t=[],n){await this.#n(n?[`blocks`,`meta`]:`blocks`,`readwrite`,r=>{let i=r.objectStore(`blocks`);for(let[t,n]of e)i.put(n,t);for(let e of t)i.delete(e);n&&r.objectStore(`meta`).put(n.gen,`gen`)})}async seed(e,t){let n=Pc();return await this.#n([`blocks`,`meta`],`readwrite`,r=>{let i=r.objectStore(`blocks`),a=r.objectStore(`meta`);i.clear();for(let[t,n]of e)i.put(n,t);a.put(t,`identity`),a.put(!0,`initialized`),a.put(n,`uid`),a.delete(`gen`),a.delete(`reset`)}),n}async readAll(){return this.#n(`blocks`,`readonly`,async e=>{let t=e.objectStore(`blocks`),[n,r]=await Promise.all([$(t.getAllKeys()),$(t.getAll())]);return new Map(n.map((e,t)=>[e,r[t]]))})}async count(){return this.#n(`blocks`,`readonly`,e=>$(e.objectStore(`blocks`).count()))}async clear(){await this.#n(`meta`,`readwrite`,e=>{e.objectStore(`meta`).put(!0,`reset`)}),await this.#n([`blocks`,`meta`],`readwrite`,e=>{e.objectStore(`blocks`).clear(),e.objectStore(`meta`).clear()})}async identity(){return this.#n(`meta`,`readonly`,async e=>{let t=e.objectStore(`meta`),[n,r]=await Promise.all([$(t.get(`identity`)),$(t.get(`reset`))]);return r||n===void 0?void 0:String(n)})}async meta(){return this.#n(`meta`,`readonly`,async e=>{let t=e.objectStore(`meta`),[n,r,i,a,o,s]=await Promise.all([`identity`,`initialized`,`uid`,`gen`,`reset`,`fenced`].map(e=>$(t.get(e))));return{identity:n===void 0?void 0:String(n),initialized:!!r,uid:typeof i==`string`?i:void 0,gen:typeof a==`number`?a:0,reset:!!o,fenced:typeof s==`string`?s:void 0}})}async range(e,t,{keysOnly:n=!1}={}){return this.#n(`blocks`,`readonly`,async r=>{let i=r.objectStore(`blocks`),a=IDBKeyRange.lowerBound(e),[o,s]=await Promise.all([$(i.getAllKeys(a,t)),n?Promise.resolve([]):$(i.getAll(a,t))]);return o.map((e,t)=>[e,s[t]??Nc])})}async relabel(e,t,n={}){return this.#n(`meta`,`readwrite`,async r=>{let i=r.objectStore(`meta`);if(await $(i.get(`reset`))||await $(i.get(`identity`))!==e)return!1;i.put(t,`identity`);for(let[e,t]of Object.entries(n))t===void 0?i.delete(e):i.put(t,e);return!0})}async putMeta(e){await this.#n(`meta`,`readwrite`,t=>{let n=t.objectStore(`meta`);for(let[t,r]of Object.entries(e))r===void 0?n.delete(t):n.put(r,t)})}async removeBlocks(e,t){return this.#n([`blocks`,`meta`],`readwrite`,async n=>{let r=n.objectStore(`meta`),i=n.objectStore(`blocks`),[a,o]=await Promise.all([$(r.get(`identity`)),$(r.get(`reset`))]);if(o||!t(a===void 0?void 0:String(a)))return-1;let s=await $(i.getAllKeys(null,e));return s.length&&i.delete(IDBKeyRange.bound(s[0],s.at(-1))),s.length})}async close(){let e=this.dbp;if(this.dbp=null,e)try{(await e).close()}catch{}}};const Ic=`kwdata`;function Lc(e,{name:t=Ic,version:n=`v1`,log:r}={}){let i=`${t}-${n}`;return{store:new Fc(i,{log:r}),identity:`${i} size=${e} bs=${Mc}`}}const Rc=e=>e.endsWith(` moved=opfs`);function zc(e,t,n){let r=e?.match(/^(.*) size=(\\d+) bs=(\\d+)$/);return r&&r[1]===`${t}-${n}`&&Number(r[3])===Mc?Number(r[2]):void 0}function Bc(e){let t=Error(e);return t.name=`DataDiskFormatError`,t}function Vc(e){return e.backend===`opfs`?Kc(e):Wc(e)}async function Hc(e){let t=`indices`in e?e:c(await u(e));if(t.blockSize!==Mc)throw Error(`data disk template: block size ${t.blockSize}, need ${Mc}`);return t}const Uc=(e,t)=>t!==void 0&&t>0?Math.max(e.size,Math.floor(t/Mc)*Mc):void 0;async function Wc({name:e=Ic,version:t=`v1`,template:n,mode:r=`persistent`,snapshotLimit:i=67108864,size:a,log:o=e=>console.warn(e),onError:s}){let c=await Hc(n),l=typeof indexedDB<`u`,u=Uc(c,a),{store:d}=Lc(0,{name:e,version:t,log:o}),f=n=>Lc(n,{name:e,version:t}).identity;if(r!==`persistent`||!l){let n=new v(u??c.size,c.map()),r=`the template`;if(l&&i>=0)try{let a=zc(await d.identity(),e,t),o=a===void 0?null:await d.open(f(a),{onMismatch:`refuse`,write:!1});a!==void 0&&o?.initialized&&o.mismatch===void 0&&(i>0&&o.keys.size*Mc<=i?(n=new v(a,await d.readAll()),r=`a copy of the saved disk`):r=`the template (the saved disk, ${(o.keys.size*Mc/1048576).toFixed(0)} MiB, is too large to copy)`)}catch(e){o(`[host] data disk: cannot read the saved disk for a snapshot: ${e?.message??e}`)}finally{await d.close()}let a=new b(n,{log:o});return a.notice=`in memory only, started from ${r}`,a}await qc(e,t,o);let p=await d.identity();if(p!==void 0&&Rc(p))throw await d.close(),Bc(`the data disk now lives in OPFS (this browser's origin private file system, where the page keeps it in worker mode); IndexedDB ${d.name} only marks the move (its blocks are removed after it), and this page leaves it as it is`);let m=zc(p,e,t)??u??c.size;p!==void 0&&u!==void 0&&u>m&&await d.relabel(p,f(u))&&(o(`[host] data disk: grew from ${m/1073741824} GiB to ${u/1073741824} GiB (the guest grows its file system at boot)`),m=u);let h=f(m),g=await d.open(h,{onMismatch:`refuse`});if(g.mismatch!==void 0)throw await d.close(),Bc(`the saved data disk is \"${g.mismatch}\", this page expects \"${h}\"; it was left untouched`);let y=new b(new _(m),{store:d,log:o,onError:s});if(g.initialized)y.adoptStore(g,h);else{let e=await d.seed(c.indices.map((e,t)=>[e,c.block(t).slice()]),h);y.adoptStore({keys:new Set(c.indices),initialized:!0,gen:0,uid:e},h),y.seeded=!0,o(`[host] data disk: created from the template (${c.indices.length} blocks) in IndexedDB ${d.name}`)}return y.identity=h,y}async function Gc(e,t,{dir:n,log:r,onError:i,waitMs:a}){let o=`${e}-${t}`;return ie.open(n??await jc(o),{name:`kwdisk:${o}`,log:r,onError:i,waitMs:a})}async function Kc({name:e=Ic,version:t=`v1`,template:n,mode:r=`persistent`,size:i,log:a=e=>console.warn(e),onError:o,waitMs:s,dir:c}){if(r!==`persistent`)throw Error(`the OPFS data disk has no snapshot mode (use the IndexedDB backend for an in-memory copy)`);let l=await Hc(n),u=Uc(l,i),d=n=>Lc(n,{name:e,version:t}).identity,f=await Gc(e,t,{dir:c,log:a,onError:o,waitMs:s});try{if(f.complete){let n=zc(f.identity,e,t);if(n===void 0||n!==f.size)throw Bc(`the saved data disk is \"${f.identity}\", this page expects \"${d(u??f.size)}\"; it was left untouched`);u!==void 0&&u>n&&(f.grow(u,d(u)),a(`[host] data disk: grew from ${n/1073741824} GiB to ${u/1073741824} GiB (the guest grows its file system at boot)`))}else{f.header&&a(`[host] data disk: OPFS kwdisk/${e}-${t} was cut off while it was being made (${f.header.origin??`a format`}): made again from the template`);let n=u??l.size;await f.format({identity:d(n),size:n,image:l,origin:`template`}),f.seeded=!0,a(`[host] data disk: created from the template (${l.indices.length} blocks) in OPFS kwdisk/${e}-${t}`)}return f}catch(e){throw f.close(),e}}async function qc(e,t,n){if(typeof indexedDB?.databases==`function`)try{for(let r of await indexedDB.databases())r.name?.startsWith(`kwdisk:${e}-`)&&r.name!==`kwdisk:${e}-${t}`&&n(`[host] data disk: IndexedDB also has ${r.name}, saved by another format version; it is kept but not attached`)}catch{}}const Jc=Wt(Ut,{disks:{async http(e,t){let n={chunkSize:e.chunkSize,prefetch:e.prefetch,ignoreValidator:e.ignoreValidator,cacheTurns:e.cacheTurns??!0,log:t.log};return e.readOnly?new w(await C.open(e.url,{...n,strict:!0})):new b(await C.open(e.url,n),{store:e.persist&&typeof indexedDB<`u`?new Fc(e.persist,{log:t.log}):null,log:t.log,onError:e=>t.onDiskError(t.index,e)}).open({onMismatch:`clear`})},async data(e,t){let n=e.template===`bundled`?As(t.module).datadisk:e.template;if(!n)throw Error(`no template (the kernel has no unkernel.datadisk section)`);let r={template:n,name:e.name,version:e.version,size:e.size,log:t.log},i=e.backend===`opfs`;if(e.mode===`snapshot`){if(i)throw Error(`the OPFS data disk has no snapshot mode`);return Vc({...r,mode:`snapshot`,snapshotLimit:e.snapshotLimit})}try{return await Vc({...r,backend:i?`opfs`:`idb`,onError:e=>t.onDiskError(t.index,e)})}catch(e){let n=e;t.log(`[host] data disk: not attached persistently: ${n.name}: ${n.message}`);let a=await Vc({...r,mode:`snapshot`,snapshotLimit:i?-1:0});return a.notice=`${n.name===`DataDiskFormatError`||n.name===`DiskInUseError`||n.name===`OpfsUnavailableError`?n.message:`${i?`OPFS`:`IndexedDB`} failed (${n.name}: ${n.message})`}; this tab's /data is a fresh disk in memory (changes are not saved)`,a}}}});function Yc(){return globalThis.navigator?.usb??void 0}const Xc=e=>e.toString(16).padStart(4,`0`);function Zc(e){return e.deviceVersionMajor===void 0?void 0:`${e.deviceVersionMajor}.${e.deviceVersionMinor??0}.${e.deviceVersionSubminor??0}`}function Qc(e){return{vendorId:e.vendorId,productId:e.productId,serialNumber:e.serialNumber??void 0,manufacturerName:e.manufacturerName??void 0,productName:e.productName??void 0,deviceVersion:Zc(e)}}function $c(e,t){return e.vendorId===t.vendorId&&e.productId===t.productId&&e.serialNumber===t.serialNumber&&e.manufacturerName===t.manufacturerName&&e.productName===t.productName&&e.deviceVersion===t.deviceVersion}function el(e){return`USB ${Xc(e.vendorId)}:${Xc(e.productId)}${e.productName?` ${e.productName}`:``}`}const tl=e=>e?new Uint8Array(e.buffer,e.byteOffset,e.byteLength):void 0,nl=e=>e===`stall`||e===`babble`?e:`ok`,rl=e=>e.buffer instanceof ArrayBuffer?e:e.slice();var il=class{device;info;constructor(e){this.device=e,this.info={vendorId:e.vendorId,productId:e.productId,serialNumber:e.serialNumber??void 0,manufacturerName:e.manufacturerName??void 0,productName:e.productName??void 0,label:el(e)}}async open(){this.device.opened||await this.device.open()}async close(){this.device.opened&&await this.device.close()}reset(){return this.device.reset()}async selectConfiguration(e){this.device.configuration?.configurationValue!==e&&await this.device.selectConfiguration(e)}claimInterface(e){return this.device.claimInterface(e)}releaseInterface(e){return this.device.releaseInterface(e)}selectAlternateInterface(e,t){return this.device.selectAlternateInterface(e,t)}clearHalt(e,t){return this.device.clearHalt(e,t)}async controlTransferIn(e,t){let n=await this.device.controlTransferIn(e,t);return{status:nl(n.status),data:tl(n.data)}}async controlTransferOut(e,t){let n=await(t?.length?this.device.controlTransferOut(e,rl(t)):this.device.controlTransferOut(e));return{status:nl(n.status),bytesWritten:n.bytesWritten}}async transferIn(e,t){let n=await this.device.transferIn(e,t);return{status:nl(n.status),data:tl(n.data)}}async transferOut(e,t){let n=await this.device.transferOut(e,rl(t));return{status:nl(n.status),bytesWritten:n.bytesWritten}}async isochronousTransferIn(e,t){return{packets:(await this.device.isochronousTransferIn(e,t)).packets.map(e=>({status:nl(e.status),data:tl(e.data)}))}}async isochronousTransferOut(e,t,n){return{packets:(await this.device.isochronousTransferOut(e,rl(t),n)).packets.map(e=>({status:nl(e.status),bytesWritten:e.bytesWritten}))}}listen(e){let t=Yc();if(!t)return()=>{};let n=t=>{t.device===this.device&&e()};return t.addEventListener(`disconnect`,n),()=>t.removeEventListener(`disconnect`,n)}async workerKey(){let e=Yc();if(!e)return;let t=Qc(this.device);return(await e.getDevices()).filter(e=>$c(Qc(e),t)).length===1?t:void 0}};async function al(e){let t=Yc();if(!t)return;let n=(await t.getDevices()).filter(t=>$c(Qc(t),e));return n.length===1?new il(n[0]):void 0}const ol=globalThis;vc({post:(e,t)=>ol.postMessage(e,t??[]),listen:e=>ol.addEventListener(`message`,t=>e(t.data))},{devices:Jc,spawnCpu:Sc,whyNoCpus:()=>xc(),openUsb:al});"), {
		type: "module",
		name: "unkernel"
	});
	const url = blobUrl$1;
	const revoke = () => {
		if (url) URL.revokeObjectURL(url);
	};
	w.addEventListener("message", revoke, { once: true });
	w.addEventListener("error", revoke, { once: true });
	return {
		post: (msg, transfer) => w.postMessage(msg, transfer ?? []),
		listen(h) {
			w.addEventListener("message", (e) => h.message(e.data));
			w.addEventListener("messageerror", () => h.error(/* @__PURE__ */ new Error("a message from the kernel worker could not be read (structured clone failed)")));
			w.addEventListener("error", (e) => {
				e.preventDefault();
				h.error(new Error(e.message || "the kernel worker failed to start (its script did not load, or threw before it ran)"));
			});
		},
		terminate: () => w.terminate()
	};
}
function webPlatform(defaultKernel, gl, vk) {
	return {
		defaultKernel: () => defaultKernel,
		glModule: gl && (() => gl),
		vk: vk && (() => vk),
		defaultMemoryMiB: () => autoMemoryMiB().mib,
		defaultMemoryFallbackMiB: [...DEFAULT_MEMORY_FALLBACK_MIB],
		spawnWorker: spawnWebWorker,
		spawnCpu: spawnWebCpu,
		whyNoCpus: () => webCpuBlock(),
		absoluteUrl: (src) => new URL(src, location.href).href,
		devices: webDevices,
		distroSpec: (src) => ({
			kind: "http",
			url: new URL(src, location.href).href,
			readOnly: true
		}),
		tailscale: loadTailscale
	};
}
const TARGET_S = .06;
const MAX_S = .3;
const HOLD_S = 10;
const QUIET_S = .5;
const START_MS = 1e3;
const GESTURES$1 = [
	"keydown",
	"mousedown",
	"pointerup",
	"touchend",
	"click"
];
const AUDIO_WORKLET = `
const TARGET = ${TARGET_S}, MAX = ${MAX_S};
class KwPcm extends AudioWorkletProcessor {
	constructor() {
		super();
		this.q = []; this.off = 0; this.sec = 0; this.avg = TARGET;
		this.playing = false; this.ending = false;
		this.underruns = 0; this.dropped = 0; this.report = 0;
		this.port.onmessage = (e) => {
			const m = e.data;
			if (m.t === "pcm") {
				const frames = m.d.length / m.ch;
				this.q.push({ d: m.d, ch: m.ch, rate: m.rate, frames, keep: m.keep });
				this.sec += frames / m.rate;
				this.ending = false;
				if (!m.keep && this.sec > MAX) {
					const cut = this.q[0].keep;
					if (cut) this.playing = false;
					while (this.q.length > 1 && (cut ? this.q[0].keep : this.sec > TARGET)) {
						const c = this.q.shift();
						this.sec -= (c.frames - this.off) / c.rate;
						this.off = 0;
						this.dropped++;
					}
				}
			} else if (m.t === "start") this.ending = false;
			else if (m.t === "end") this.ending = true;
		};
	}
	process(inputs, outputs) {
		const out = outputs[0], L = out[0], R = out[1] || out[0], n = L.length;
		let i = 0;
		if (!this.playing && this.q.length && (this.sec >= TARGET || this.ending)) this.playing = true;
		if (this.playing) {
			if (this.q.length && this.q[0].keep) this.avg = TARGET;
			else this.avg += (this.sec - this.avg) * (n / sampleRate);
			const steer = 1 + Math.max(-0.01, Math.min(0.01, (this.avg - TARGET) * 0.1));
			for (; i < n; i++) {
				const c = this.q[0];
				if (!c) {
					this.playing = false;
					if (!this.ending) this.underruns++;
					break;
				}
				const f = Math.floor(this.off), t = this.off - f;
				const nx = f + 1 < c.frames ? c : this.q[1], g = f + 1 < c.frames ? f + 1 : 0;
				const l0 = c.d[f * c.ch], r0 = c.d[f * c.ch + c.ch - 1];
				const l1 = nx ? nx.d[g * nx.ch] : l0, r1 = nx ? nx.d[g * nx.ch + nx.ch - 1] : r0;
				L[i] = l0 + (l1 - l0) * t;
				R[i] = r0 + (r1 - r0) * t;
				const step = c.rate / sampleRate * steer;
				this.off += step;
				this.sec -= step / c.rate;
				while (this.q.length && this.off >= this.q[0].frames) {
					this.off -= this.q[0].frames;
					this.q.shift();
				}
			}
			if (!this.q.length) this.sec = 0;
		}
		for (; i < n; i++) L[i] = R[i] = 0;
		if ((this.report += n) >= sampleRate / 10) {
			this.report = 0;
			this.port.postMessage({ sec: this.sec, underruns: this.underruns, dropped: this.dropped });
		}
		return true;
	}
}
registerProcessor("kw-pcm", KwPcm);
`;
const secondsOf = (p) => p.d.length / p.ch / p.rate;
function isSilent(d) {
	for (let i = 0; i < d.length; i++) if (d[i] !== 0) return false;
	return true;
}
const audioContextClass$1 = () => globalThis.AudioContext ?? globalThis.webkitAudioContext;
const nav = () => globalThis.navigator;
function mayStart() {
	const n = nav();
	if (n?.userActivation?.hasBeenActive) return true;
	try {
		return n?.getAutoplayPolicy?.("audiocontext") === "allowed";
	} catch {
		return false;
	}
}
function createAudioOut(opts = {}) {
	const log = opts.log ?? (() => {});
	const holdS = opts.holdSeconds !== void 0 && opts.holdSeconds >= 0 ? opts.holdSeconds : HOLD_S;
	let state = "idle", told = "idle";
	let saidWaiting = false;
	let muted = opts.muted ?? false;
	let failed = false, closed = false;
	let ctx = null;
	let gain = null;
	let node = null;
	let mode = null;
	let wanted = false, heard = false, streaming = false;
	let quietS = 0, sinceSound = 1e400;
	let playing = false, toldPlaying = false;
	let ran = false;
	let starting = null;
	let held = [];
	let heldS = 0;
	let kept = false, keptUntil = 0;
	let queuedS = 0, underruns = 0, dropped = 0, workletDropped = 0;
	let nextTime = 0;
	const heldSources = /* @__PURE__ */ new Set();
	let armed = false;
	const running = () => ctx?.state === "running";
	const live = () => streaming && quietS < QUIET_S;
	const ready = () => running() && (mode === "buffers" || node !== null);
	const currentState = () => {
		if (closed) return "closed";
		if (failed) return "unavailable";
		if (running()) return heard ? "running" : "idle";
		if (starting !== null) return state;
		return held.length || streaming && heard ? "waiting" : "idle";
	};
	const notePlaying = () => {
		const next = streaming && sinceSound < QUIET_S;
		if (next === playing) return;
		playing = next;
		queueMicrotask(() => {
			if (toldPlaying === playing) return;
			toldPlaying = playing;
			try {
				opts.onPlaying?.(playing);
			} catch (e) {
				log(`[audio] onPlaying failed: ${e}`);
			}
		});
	};
	const onGesture = () => resume();
	const arm = (on) => {
		if (on === armed || typeof document === "undefined") return;
		armed = on;
		for (const ev of GESTURES$1) if (on) document.addEventListener(ev, onGesture, {
			capture: true,
			passive: true
		});
		else document.removeEventListener(ev, onGesture, { capture: true });
	};
	const update = () => {
		arm(!closed && !failed && !running() && (wanted || ctx !== null));
		const next = currentState();
		if (next === state) return;
		state = next;
		if (state === "running") {
			saidWaiting = false;
			log(`[audio] playing (${ctx.sampleRate} Hz, ${mode})`);
		}
		if (state === "waiting" && !saidWaiting) {
			saidWaiting = true;
			log("[audio] sound starts at the next tap, click or key press");
		}
		queueMicrotask(() => {
			if (told === state) return;
			told = state;
			try {
				opts.onChange?.(state);
			} catch (e) {
				log(`[audio] onChange failed: ${e}`);
			}
		});
	};
	const stopStarting = () => {
		if (starting !== null) clearTimeout(starting);
		starting = null;
	};
	const dropHeld = () => {
		held = [];
		heldS = 0;
	};
	const fail = (why) => {
		failed = true;
		stopStarting();
		dropHeld();
		log(`[audio] ${why}: no sound`);
		update();
	};
	const hold = (p) => {
		if (p.silent && (!held.length || quietS > QUIET_S)) return;
		const before = ran ? 0 : holdS;
		const limit = running() || starting !== null ? Math.max(before, MAX_S) : before;
		held.push(p);
		heldS += secondsOf(p);
		while (held.length && (heldS > limit || held[0].silent)) {
			heldS -= secondsOf(held.shift());
			dropped++;
		}
		if (!held.length) heldS = 0;
	};
	const play = (p, keep) => {
		const { d, ch, rate } = p;
		const seconds = secondsOf(p);
		ran = true;
		if (mode === "worklet") {
			node.port.postMessage({
				t: "pcm",
				d,
				ch,
				rate,
				keep
			}, [d.buffer]);
			queuedS += seconds;
			if (!keep && queuedS > MAX_S) queuedS = kept ? seconds : TARGET_S;
			kept = keep;
			return Math.round(queuedS * rate);
		}
		const c = ctx;
		const now = c.currentTime;
		if (!keep && kept && nextTime - now > MAX_S) {
			for (const s of heldSources) s.stop();
			nextTime = now;
		}
		kept = keep;
		if (nextTime < now + .005) {
			if (nextTime && !keep) underruns++;
			nextTime = now + TARGET_S;
		}
		if (!keep && nextTime - now > MAX_S) {
			dropped++;
			return Math.round((nextTime - now) * rate);
		}
		const frames = d.length / ch;
		const buf = c.createBuffer(ch, frames, rate);
		for (let k = 0; k < ch; k++) {
			const plane = new Float32Array(frames);
			for (let i = 0; i < frames; i++) plane[i] = d[i * ch + k];
			buf.copyToChannel(plane, k);
		}
		const src = c.createBufferSource();
		src.buffer = buf;
		src.connect(gain);
		src.start(nextTime);
		if (keep) {
			heldSources.add(src);
			src.onended = () => {
				heldSources.delete(src);
			};
		}
		nextTime += seconds;
		queuedS = nextTime - now;
		return Math.round(queuedS * rate);
	};
	const flush = () => {
		if (!held.length || !ready()) return;
		const keep = !live();
		if (!keep && (heldS > MAX_S || mode === "buffers")) {
			while (held.length > 1 && heldS > TARGET_S) {
				heldS -= secondsOf(held.shift());
				dropped++;
			}
			if (mode === "buffers") nextTime = Math.max(nextTime, ctx.currentTime + Math.max(.01, TARGET_S - heldS));
		}
		const list = held;
		if (keep) keptUntil = performance.now() + heldS * 1e3;
		dropHeld();
		for (const p of list) play(p, keep);
		if (keep) node?.port.postMessage({ t: "end" });
	};
	const onContextState = () => {
		if (closed) return;
		if (running()) {
			stopStarting();
			ran = true;
		}
		flush();
		update();
	};
	const create = () => {
		const AC = audioContextClass$1();
		if (!AC) return fail("no Web Audio in this browser");
		let c;
		try {
			c = new AC({ latencyHint: "interactive" });
		} catch (e) {
			return fail(`cannot create an AudioContext (${e})`);
		}
		ctx = c;
		c.addEventListener("statechange", onContextState);
		gain = c.createGain();
		gain.gain.value = muted ? 0 : 1;
		gain.connect(c.destination);
		mode = c.audioWorklet && globalThis.isSecureContext ? "worklet" : "buffers";
		log(`[audio] AudioContext ${c.sampleRate} Hz, ${mode === "worklet" ? "AudioWorklet" : "scheduled buffers (no AudioWorklet here)"}, base latency ${((c.baseLatency ?? 0) * 1e3).toFixed(0)} ms`);
		if (mode !== "worklet") return;
		const url = URL.createObjectURL(new Blob([AUDIO_WORKLET], { type: "text/javascript" }));
		c.audioWorklet.addModule(url).then(() => {
			if (closed) return;
			const n = new AudioWorkletNode(c, "kw-pcm", {
				numberOfInputs: 0,
				numberOfOutputs: 1,
				outputChannelCount: [2]
			});
			n.port.onmessage = (e) => {
				queuedS = e.data.sec;
				underruns = e.data.underruns;
				workletDropped = e.data.dropped;
			};
			n.connect(gain);
			node = n;
		}).catch((e) => {
			if (closed) return;
			log(`[audio] AudioWorklet failed (${e}); using scheduled buffers`);
			mode = "buffers";
		}).finally(() => {
			URL.revokeObjectURL(url);
			onContextState();
		});
	};
	const start = () => {
		if (!ctx) create();
		const c = ctx;
		if (!c || c.state === "running" || c.state === "closed") return;
		starting ??= setTimeout(() => {
			starting = null;
			update();
		}, START_MS);
		c.resume().catch(() => {});
		try {
			const src = c.createBufferSource();
			src.buffer = c.createBuffer(1, 1, c.sampleRate);
			src.connect(c.destination);
			src.start();
		} catch {}
	};
	const resume = () => {
		if (closed || failed) return;
		wanted = true;
		if (!nav()?.userActivation || mayStart()) start();
		update();
	};
	const want = () => {
		wanted = true;
		if (ctx) return;
		if (!audioContextClass$1()) fail("no Web Audio in this browser");
		else if (mayStart()) start();
	};
	return {
		rate: 48e3,
		onState(s, ev) {
			streaming = s.playing;
			if (ev === "open") sinceSound = 1e400;
			notePlaying();
			if (closed || failed) return;
			if (ev === "prepare" || ev === "start") want();
			if (ev === "start" && ctx && nextTime < ctx.currentTime) nextTime = 0;
			if (ev === "start") node?.port.postMessage({ t: "start" });
			if (ev === "drain" || ev === "stop") node?.port.postMessage({ t: "end" });
			if (ev === "close" && (underruns || dropped || workletDropped)) log(`[audio] stream closed: ${underruns} underruns, ${dropped + workletDropped} chunks dropped so far`);
			update();
		},
		onChunk(chunk) {
			if (closed || failed || !chunk.frames) return 0;
			const d = pcmToFloat32(chunk.data, chunk.format);
			const p = {
				d,
				ch: chunk.format.channels,
				rate: chunk.format.rate,
				silent: isSilent(d)
			};
			quietS = p.silent ? quietS + secondsOf(p) : 0;
			sinceSound = p.silent ? sinceSound + secondsOf(p) : 0;
			heard ||= !p.silent;
			notePlaying();
			want();
			let queued = 0;
			if (ready()) {
				flush();
				if (!(kept && p.silent && performance.now() < keptUntil)) queued = play(p, false);
			} else if (!failed) hold(p);
			update();
			return queued;
		},
		get state() {
			return state;
		},
		get playing() {
			return playing;
		},
		get muted() {
			return muted;
		},
		set muted(on) {
			muted = on;
			if (gain) gain.gain.value = on ? 0 : 1;
		},
		resume,
		stats: () => ({
			mode,
			state: ctx?.state ?? null,
			sampleRate: ctx?.sampleRate ?? 0,
			dropped: dropped + workletDropped,
			underruns,
			queuedS,
			heldS
		}),
		async close() {
			if (closed) return;
			closed = true;
			stopStarting();
			dropHeld();
			heldSources.clear();
			node?.disconnect();
			ctx?.removeEventListener("statechange", onContextState);
			update();
			if (ctx && ctx.state !== "closed") await ctx.close().catch(() => {});
		}
	};
}
async function requestUserMedia(constraints, what) {
	const md = globalThis.navigator?.mediaDevices;
	if (!md?.getUserMedia) return {
		error: "unavailable",
		message: `${what}: this browser offers no media devices to the page (getUserMedia needs a secure context: https or localhost)`
	};
	try {
		return { stream: await md.getUserMedia(constraints) };
	} catch (e) {
		const name = e?.name ?? "";
		const msg = e?.message || String(e);
		if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") return {
			error: "denied",
			message: `${what}: permission denied (${msg}); allow it in the site's settings, then start again`
		};
		if (name === "NotFoundError" || name === "OverconstrainedError" || name === "DevicesNotFoundError") return {
			error: "unavailable",
			message: `${what}: none found (${msg})`
		};
		return {
			error: "failed",
			message: `${what}: ${name || "error"}: ${msg}`
		};
	}
}
function stopUserMedia(stream) {
	for (const t of stream?.getTracks() ?? []) try {
		t.stop();
	} catch {}
}
const GESTURES = [
	"keydown",
	"mousedown",
	"pointerup",
	"touchend",
	"click"
];
const CAPTURE_WORKLET = `
const HEAD = 0, TAIL = 1, RATE = 2, GEN = 3, DROPPED = 4, HDR = 64;
class KwCapture extends AudioWorkletProcessor {
	constructor(o) {
		super();
		const ring = o && o.processorOptions && o.processorOptions.ring;
		if (ring) {
			this.ctrl = new Int32Array(ring, 0, HDR >> 2);
			this.data = new Float32Array(ring, HDR);
			this.mask = this.data.length - 1;
		}
		this.want = 0; this.gen = -1; this.x = 0; this.prev = 0;
		this.batch = null; this.n = 0; this.mono = new Float32Array(128); this.out = new Float32Array(1024);
		this.port.onmessage = (e) => { if (e.data.t === "rate") this.want = e.data.rate; };
	}
	emit(v, rate) {
		if (this.ctrl) {
			const head = Atomics.load(this.ctrl, HEAD);
			if (((head - Atomics.load(this.ctrl, TAIL)) | 0) > this.mask) { Atomics.add(this.ctrl, DROPPED, 1); return; }
			this.data[head & this.mask] = v;
			Atomics.store(this.ctrl, HEAD, (head + 1) | 0);
			return;
		}
		const size = Math.max(32, Math.round(rate / 100));
		if (!this.batch || this.batch.length !== size) { this.batch = new Float32Array(size); this.n = 0; }
		this.batch[this.n++] = v;
		if (this.n === size) {
			this.port.postMessage({ d: this.batch, rate }, [this.batch.buffer]);
			this.batch = null;
		}
	}
	process(inputs) {
		const rate = this.ctrl ? Atomics.load(this.ctrl, RATE) : this.want;
		const gen = this.ctrl ? Atomics.load(this.ctrl, GEN) : rate;
		if (gen !== this.gen) { this.gen = gen; this.x = 0; this.prev = 0; this.batch = null; }
		const inp = inputs[0];
		if (!rate || !inp || !inp.length) return true;
		const n = inp[0].length, ch = inp.length, m = this.mono.length === n ? this.mono : (this.mono = new Float32Array(n));
		for (let i = 0; i < n; i++) {
			let v = 0;
			for (let c = 0; c < ch; c++) v += inp[c][i];
			m[i] = v / ch;
		}
		// Linear from sampleRate to rate; x is the next output's position, -1 being the last block's last sample.
		const step = sampleRate / rate;
		let x = this.x;
		for (; x <= n - 1; x += step) {
			const f = Math.floor(x), t = x - f;
			const a = f < 0 ? this.prev : m[f], b = m[f + 1 < n ? f + 1 : n - 1];
			this.emit(f + 1 < n ? a + (b - a) * t : a, rate);
		}
		this.x = x - n;
		this.prev = m[n - 1];
		return true;
	}
}
registerProcessor("kw-capture", KwCapture);
`;
const audioContextClass = () => globalThis.AudioContext ?? globalThis.webkitAudioContext;
function createAudioIn(opts = {}) {
	const log = opts.log ?? (() => {});
	let state = "idle", told = "idle";
	let ring = null;
	const queue = new SoundInQueue();
	let stream = null;
	let ctx = null;
	let node = null;
	let src = null;
	let open = false, rate = 0;
	let epoch = 0;
	let asking = false, refused = false, closed = false, armed = false;
	let rateBuilt = 0;
	const set = (next) => {
		if (state === "closed" || next === state) return;
		state = next;
		queueMicrotask(() => {
			if (told === state) return;
			told = state;
			try {
				opts.onChange?.(state);
			} catch (e) {
				log(`[audio in] onChange failed: ${e}`);
			}
		});
	};
	const onGesture = () => {
		if (ctx && ctx.state !== "running") ctx.resume().catch(() => {});
	};
	const arm = (on) => {
		if (on === armed || typeof document === "undefined") return;
		armed = on;
		for (const ev of GESTURES) if (on) document.addEventListener(ev, onGesture, {
			capture: true,
			passive: true
		});
		else document.removeEventListener(ev, onGesture, { capture: true });
	};
	const onContextState = () => {
		const running = ctx?.state === "running";
		arm(!!ctx && !running && !closed);
		if (stream && ctx) set(running ? "running" : "waiting");
	};
	const dropContext = () => {
		arm(false);
		try {
			src?.disconnect();
			node?.disconnect();
		} catch {}
		node?.port.close();
		src = null;
		node = null;
		const c = ctx;
		ctx = null;
		c?.removeEventListener("statechange", onContextState);
		if (c && c.state !== "closed") c.close().catch(() => {});
	};
	const release = () => {
		epoch++;
		dropContext();
		if (stream) log("[audio in] microphone released");
		stopUserMedia(stream);
		stream = null;
		asking = false;
		refused = false;
		set("idle");
	};
	const build = async (s, want, my) => {
		const AC = audioContextClass();
		if (!AC) throw new Error("no Web Audio in this browser");
		let c;
		let input;
		try {
			c = new AC({
				sampleRate: want,
				latencyHint: "interactive"
			});
			input = c.createMediaStreamSource(s);
		} catch {
			if (c) c.close().catch(() => {});
			c = new AC({ latencyHint: "interactive" });
			input = c.createMediaStreamSource(s);
		}
		if (!c.audioWorklet) {
			c.close().catch(() => {});
			throw new Error("no AudioWorklet here (it needs a secure context)");
		}
		const url = URL.createObjectURL(new Blob([CAPTURE_WORKLET], { type: "text/javascript" }));
		try {
			await c.audioWorklet.addModule(url);
		} finally {
			URL.revokeObjectURL(url);
		}
		if (my !== epoch || closed) {
			c.close().catch(() => {});
			return;
		}
		const n = new AudioWorkletNode(c, "kw-capture", {
			numberOfInputs: 1,
			numberOfOutputs: 1,
			outputChannelCount: [1],
			processorOptions: ring ? { ring } : {}
		});
		n.port.onmessage = (e) => queue.push(e.data.d, e.data.rate);
		if (!ring) n.port.postMessage({
			t: "rate",
			rate
		});
		input.connect(n);
		n.connect(c.destination);
		ctx = c;
		rateBuilt = want;
		src = input;
		node = n;
		c.addEventListener("statechange", onContextState);
		log(`[audio in] recording the microphone: ${c.sampleRate} Hz context for a ${want} Hz stream, ${ring ? "through the capture ring" : "as messages"}`);
		if (c.state !== "running") c.resume().catch(() => {});
		onContextState();
		if (c.state !== "running") log("[audio in] the microphone starts at the next tap, click or key press");
	};
	const capture = (want) => {
		if (closed || state === "unavailable" || refused) return;
		if (stream) {
			if (!ring) node?.port.postMessage({
				t: "rate",
				rate: want
			});
			if (ctx && ctx.sampleRate !== want && ctx.sampleRate === rateBuilt && !asking) {
				const s = stream, my = ++epoch;
				dropContext();
				asking = true;
				build(s, want, my).catch((e) => fail(`${e?.message ?? e}`)).finally(() => {
					if (my === epoch) asking = false;
				});
			}
			return;
		}
		if (asking) return;
		asking = true;
		set("asking");
		const my = ++epoch;
		log("[audio in] a guest program records: asking for the microphone");
		requestUserMedia({
			audio: opts.constraints ?? { channelCount: { ideal: 1 } },
			video: false
		}, "microphone").then(async (r) => {
			if (my !== epoch || closed || !open) {
				if ("stream" in r) stopUserMedia(r.stream);
				return;
			}
			if (!("stream" in r)) {
				asking = false;
				log(`[audio in] ${r.message}; the guest records silence`);
				if (r.error === "denied") {
					refused = true;
					set("denied");
				} else set("unavailable");
				return;
			}
			stream = r.stream;
			try {
				await build(r.stream, rate || want, my);
			} catch (e) {
				fail(`${e?.message ?? e}`);
			} finally {
				if (my === epoch) asking = false;
			}
		});
	};
	const fail = (why) => {
		log(`[audio in] ${why}: the guest records silence`);
		release();
		set("unavailable");
	};
	return {
		onRing(r) {
			ring = r;
		},
		onState(s, ev) {
			if (closed) return;
			open = s.open;
			rate = s.playing && s.format ? s.format.rate : 0;
			if (ev === "start" && s.format) {
				queue.start(s.format.rate);
				capture(s.format.rate);
			} else if (ev === "close") {
				queue.stop();
				release();
			} else if (ev === "stop" || ev === "drain") {
				queue.stop();
				if (!ring) node?.port.postMessage({
					t: "rate",
					rate: 0
				});
			}
		},
		read(out, want) {
			return queue.read(out, want);
		},
		get state() {
			return state;
		},
		stats: () => ({
			mode: node ? ring ? "ring" : "messages" : null,
			sampleRate: ctx?.sampleRate ?? 0,
			rate,
			queued: queue.queued,
			device: stream?.getAudioTracks?.()[0]?.label ?? ""
		}),
		retry() {
			if (closed || !open || stream || asking || state !== "denied" && state !== "unavailable") return;
			refused = false;
			state = "idle";
			capture(rate || 48e3);
		},
		async close() {
			if (closed) return;
			release();
			closed = true;
			set("closed");
			state = "closed";
		}
	};
}
const CAMERA_SIZES = [
	[320, 240],
	[640, 480],
	[1280, 720]
];
const sizeKey = (w, h) => `${w}x${h}`;
const autoBitrate = (w, h, fps) => Math.max(5e4, Math.round(w * h * fps / 10));
function encoderConfig(f, rung) {
	const bitrate = f.bitrate || autoBitrate(f.width, f.height, f.fps);
	return {
		codec: h264Codec(rung.profile, f.width, f.height, f.fps, bitrate),
		width: f.width,
		height: f.height,
		bitrate,
		framerate: f.fps,
		latencyMode: "realtime",
		hardwareAcceleration: rung.acc,
		avc: { format: "annexb" }
	};
}
async function probeH264(wc, sizes = CAMERA_SIZES) {
	if (!wc?.VideoEncoder || typeof wc.VideoEncoder.isConfigSupported !== "function" || !wc.VideoFrame) return null;
	const out = /* @__PURE__ */ new Map();
	await Promise.all(sizes.map(async ([w, h]) => {
		const tries = [];
		for (const acc of ["prefer-hardware", "no-preference"]) for (const profile of H264_PROFILES) tries.push({
			profile,
			acc
		});
		const f = {
			pixelFormat: "H264",
			width: w,
			height: h,
			fps: 30,
			bytes: w * h * 3 / 2
		};
		const ok = await Promise.all(tries.map((r) => wc.VideoEncoder.isConfigSupported(encoderConfig(f, r)).then((s) => !!s?.supported, () => false)));
		out.set(sizeKey(w, h), tries.filter((_, i) => ok[i]));
	}));
	return [...out.values()].every((l) => l.length) ? out : null;
}
const RECOVER_MAX = 3;
const RETRY_MS = 1e3;
const STALL_MS = 2e3;
const CAMERA_IDLE_MS = 1e3;
const LATE = .75;
const TICKS = 4;
const DEFAULT_COLOUR = {
	primaries: "bt709",
	transfer: "bt709",
	matrix: "bt709",
	fullRange: false
};
function colourOf(f) {
	let cs;
	try {
		cs = f.colorSpace;
	} catch {
		return null;
	}
	if (!cs) return null;
	const c = {
		primaries: cs.primaries ?? null,
		transfer: cs.transfer ?? null,
		matrix: cs.matrix ?? null,
		fullRange: cs.fullRange ?? null
	};
	return c.primaries === null && c.transfer === null && c.matrix === null && c.fullRange === null ? null : c;
}
const sameColour = (a, b) => !!a && !!b && a.primaries === b.primaries && a.transfer === b.transfer && a.matrix === b.matrix && a.fullRange === b.fullRange;
const BACKLOG = 2;
var CameraEncoder = class {
	#f;
	#sink;
	#o;
	#now;
	#log;
	#enc = null;
	#configKey = "";
	#rung = 0;
	#everOutput = false;
	#fails = 0;
	#retryAt = 0;
	#needKey = true;
	#sinceKey = 0;
	#inflight = 0;
	#progressAt = 0;
	#t0;
	#toChunkClock;
	#lastTs = -1;
	#nextDue = -1e400;
	#live = false;
	#lastCameraAt = -1e400;
	#lastBlack = true;
	#last = null;
	#colour;
	#sets = null;
	#black = null;
	#blackY = -1;
	#timer;
	#closed = false;
	#warned = /* @__PURE__ */ new Set();
	#stats = {
		frames: 0,
		black: 0,
		repeated: 0,
		skipped: 0,
		chunks: 0,
		keyFrames: 0,
		bytes: 0,
		dropped: 0,
		errors: 0,
		reclaims: 0,
		encoders: 0,
		fallbacks: 0,
		setsAdded: 0,
		codec: null,
		hardwareAcceleration: null,
		colorSpace: DEFAULT_COLOUR
	};
	constructor(format, sink, opts) {
		this.#f = { ...format };
		this.#sink = sink;
		this.#o = opts;
		this.#now = opts.now ?? (() => performance.now());
		this.#log = opts.log ?? (() => {});
		this.#colour = { ...opts.colorSpace ?? DEFAULT_COLOUR };
		this.#t0 = this.#now();
		this.#toChunkClock = CHUNK_CLOCK() - this.#t0;
		const si = opts.setInterval ?? ((fn, ms) => setInterval(fn, ms));
		this.#timer = si(() => this.#tick(), 1e3 / format.fps / TICKS);
		this.#tick();
	}
	stats() {
		return {
			...this.#stats,
			colorSpace: { ...this.#colour }
		};
	}
	#once(key, msg) {
		if (this.#warned.has(key)) return;
		this.#warned.add(key);
		this.#log(msg);
	}
	live(on) {
		this.#live = on;
	}
	keyFrame() {
		this.#needKey = true;
	}
	controls(f) {
		if (f.bitrate) this.#f.bitrate = f.bitrate;
		if (f.keyInterval) this.#f.keyInterval = f.keyInterval;
		const enc = this.#enc;
		if (!enc || enc.state === "closed") return;
		const cfg = encoderConfig(this.#f, this.#o.ladder[this.#rung]), key = JSON.stringify(cfg);
		if (key === this.#configKey) return;
		try {
			enc.configure(cfg);
			this.#configKey = key;
			this.#stats.codec = cfg.codec;
		} catch (e) {
			this.#failed(enc, e);
		}
	}
	close() {
		if (this.#closed) return;
		this.#closed = true;
		this.#last = null;
		(this.#o.clearInterval ?? ((t) => clearInterval(t)))(this.#timer);
		this.#closeEncoder();
	}
	frame(vf) {
		if (this.#closed) return;
		const now = this.#now();
		this.#lastCameraAt = now;
		this.#last = vf;
		const c = colourOf(vf);
		if (c && !sameColour(c, this.#colour)) {
			this.#colour = c;
			try {
				this.#o.onColorSpace?.({ ...c });
			} catch {}
		}
		if (!this.#live) return;
		if (this.#lastBlack) this.#nextDue = -1e400;
		if (!this.#due(now)) return;
		this.#camera(vf, now);
	}
	#camera(vf, now) {
		const ts = this.#ts(now);
		let input = null;
		try {
			if (vf.displayWidth === this.#f.width && vf.displayHeight === this.#f.height) input = new this.#o.wc.VideoFrame(vf, { timestamp: ts });
			else {
				input = this.#o.fit?.(vf, this.#f.width, this.#f.height, ts) ?? null;
				if (!input) this.#once("fit", `[camera] a ${vf.displayWidth}x${vf.displayHeight} frame for a ${this.#f.width}x${this.#f.height} stream cannot be fitted: dropped`);
			}
		} catch (e) {
			this.#once("wrap", `[camera] a camera frame could not be taken for the encoder: ${e?.message ?? e}`);
		}
		if (!input) return;
		if (this.#lastBlack) this.#needKey = true;
		this.#lastBlack = false;
		this.#encode(input, ts);
	}
	#tick() {
		if (this.#closed) return;
		const now = this.#now();
		if (this.#enc && this.#inflight > 0 && now - this.#progressAt > STALL_MS) {
			this.#log(`[camera] the H.264 encoder gave nothing for ${STALL_MS} ms: made again`);
			this.#failed(this.#enc, /* @__PURE__ */ new Error("stalled"));
		}
		if (this.#live && now - this.#lastCameraAt < CAMERA_IDLE_MS) {
			const iv = 1e3 / this.#f.fps;
			if (this.#last && !this.#lastBlack && now >= this.#nextDue + LATE * iv && this.#due(now)) {
				this.#stats.repeated++;
				this.#camera(this.#last, now);
			}
			return;
		}
		if (!this.#due(now, false)) return;
		const f = this.#f, n = f.width * f.height, cs = this.#colour, y = cs.fullRange ? 0 : 16;
		if (!this.#black || this.#blackY !== y) {
			this.#black = new Uint8Array(n * 3 / 2);
			this.#black.fill(y, 0, n);
			this.#black.fill(128, n);
			this.#blackY = y;
		}
		const ts = this.#ts(now);
		let input;
		try {
			input = new this.#o.wc.VideoFrame(this.#black, {
				format: "I420",
				codedWidth: f.width,
				codedHeight: f.height,
				timestamp: ts,
				colorSpace: { ...cs }
			});
		} catch (e) {
			this.#once("black", `[camera] no black frame: ${e?.message ?? e}`);
			return;
		}
		if (!this.#lastBlack) this.#needKey = true;
		this.#lastBlack = true;
		this.#stats.black++;
		this.#encode(input, ts);
	}
	#due(now, camera = true) {
		const iv = 1e3 / this.#f.fps;
		if (now < this.#nextDue - iv / 4) {
			if (camera) this.#stats.skipped++;
			return false;
		}
		this.#nextDue = now - this.#nextDue > iv ? now + iv : this.#nextDue + iv;
		return true;
	}
	#ts(now) {
		const ts = Math.max(this.#lastTs + 1, Math.round((now - this.#t0) * 1e3));
		this.#lastTs = ts;
		return ts;
	}
	#encode(input, _ts) {
		try {
			const now = this.#now();
			if (this.#enc && this.#enc.state === "closed") this.#failed(this.#enc, Object.assign(/* @__PURE__ */ new Error("the encoder was closed"), { name: "QuotaExceededError" }));
			for (let i = 0; !this.#enc && now >= this.#retryAt && i < this.#o.ladder.length; i++) this.#make();
			if (!this.#enc) return;
			const enc = this.#enc;
			if (enc.encodeQueueSize > BACKLOG) {
				this.#stats.skipped++;
				return;
			}
			const ki = Math.max(1, this.#f.keyInterval || Math.round(this.#f.fps));
			const key = this.#needKey || this.#sinceKey >= ki;
			try {
				enc.encode(input, { keyFrame: key });
			} catch (e) {
				this.#failed(enc, e);
				return;
			}
			this.#needKey = false;
			this.#sinceKey = key ? 1 : this.#sinceKey + 1;
			if (this.#inflight++ === 0) this.#progressAt = now;
			this.#stats.frames++;
		} finally {
			try {
				input.close();
			} catch {}
		}
	}
	#make() {
		const ladder = this.#o.ladder;
		if (!ladder.length) {
			this.#once("ladder", "[camera] no H.264 configuration to try");
			return;
		}
		if (this.#rung >= ladder.length) this.#rung = 0;
		const rung = ladder[this.#rung], cfg = encoderConfig(this.#f, rung);
		const enc = new this.#o.wc.VideoEncoder({
			output: (chunk, meta) => this.#output(enc, chunk, meta),
			error: (e) => this.#failed(enc, e)
		});
		this.#enc = enc;
		this.#everOutput = false;
		this.#inflight = 0;
		this.#needKey = true;
		this.#stats.encoders++;
		try {
			enc.configure(cfg);
		} catch (e) {
			this.#failed(enc, e);
			return;
		}
		this.#configKey = JSON.stringify(cfg);
		this.#stats.codec = cfg.codec;
		this.#stats.hardwareAcceleration = rung.acc;
		if (this.#stats.encoders === 1) this.#log(`[camera] H.264 encoder: ${cfg.codec} ${this.#f.width}x${this.#f.height} at ${this.#f.fps} fps, ${cfg.bitrate} bit/s, ${rung.acc}`);
	}
	#output(enc, chunk, meta) {
		if (enc !== this.#enc || this.#closed) return;
		this.#everOutput = true;
		this.#fails = 0;
		this.#inflight = Math.max(0, this.#inflight - 1);
		this.#progressAt = this.#now();
		let data = new Uint8Array(chunk.byteLength);
		chunk.copyTo(data);
		const key = chunk.type === "key";
		if (key) {
			const desc = meta?.decoderConfig?.description;
			const sets = parameterSets(data) ?? (desc ? avccToAnnexB(desc instanceof Uint8Array ? desc : ArrayBuffer.isView(desc) ? new Uint8Array(desc.buffer, desc.byteOffset, desc.byteLength) : new Uint8Array(desc)) : null);
			if (sets) this.#sets = sets;
			const full = withParameterSets(data, this.#sets);
			if (!full) this.#once("sets", "[camera] the encoder's key frame has no SPS and PPS, and none came before: the guest gets it as it is");
			else if (full !== data) {
				this.#stats.setsAdded++;
				data = full;
			}
			if (constrainBaseline(data)) this.#once("cb", "[camera] the encoder's Baseline stream is marked Constrained Baseline for the guest's decoders");
		}
		this.#stats.chunks++;
		this.#stats.bytes += data.length;
		if (key) this.#stats.keyFrames++;
		if (!this.#sink.push(data, key, this.#t0 + chunk.timestamp / 1e3 + this.#toChunkClock)) this.#stats.dropped++;
	}
	#closeEncoder() {
		const enc = this.#enc;
		this.#enc = null;
		this.#inflight = 0;
		if (enc && enc.state !== "closed") try {
			enc.close();
		} catch {}
	}
	#failed(enc, err) {
		if (enc !== this.#enc || this.#closed) return;
		const reclaimed = err?.name === "QuotaExceededError";
		const ever = this.#everOutput;
		this.#closeEncoder();
		this.#needKey = true;
		if (reclaimed) {
			this.#stats.reclaims++;
			this.#log(`[camera] the browser reclaimed the H.264 encoder: made again, a key frame next`);
			return;
		}
		this.#stats.errors++;
		this.#log(`[camera] H.264 encoder error: ${err?.name ?? "Error"}: ${err?.message ?? err}`);
		if (!ever && this.#rung + 1 < this.#o.ladder.length) {
			this.#rung++;
			this.#stats.fallbacks++;
			return;
		}
		if (++this.#fails >= RECOVER_MAX) {
			this.#fails = 0;
			this.#rung = 0;
			this.#retryAt = this.#now() + RETRY_MS;
			this.#log(`[camera] the H.264 encoder failed ${RECOVER_MAX} times in a row: trying again in ${RETRY_MS} ms`);
		}
	}
};
function createCamera(opts = {}) {
	const log = opts.log ?? (() => {});
	let state = "idle", told = "idle";
	let want = null;
	let stream = null;
	let mode = null;
	let epoch = 0;
	let asking = false, refused = false, closed = false;
	let latest = null, latestKey = "", spare = null;
	let current = null;
	let latestFrame = null, readFrame = null, wantFrames = false;
	let busy = false, lastAt = 0;
	let canvas = null, ctx = null;
	let planar = null;
	let video = null, timer;
	const stats = {
		mode: null,
		trackWidth: 0,
		trackHeight: 0,
		converted: 0,
		scaled: 0,
		h264: false,
		colorSpace: opts.colorSpace ? { ...opts.colorSpace } : null,
		device: ""
	};
	const learn = (c) => {
		const k = stats.colorSpace;
		if (!c || k && k.primaries === c.primaries && k.transfer === c.transfer && k.matrix === c.matrix && k.fullRange === c.fullRange) return;
		stats.colorSpace = { ...c };
		try {
			opts.onColorSpace?.({ ...c });
		} catch (e) {
			log(`[camera] onColorSpace failed: ${e}`);
		}
	};
	const wc = opts.webCodecs ?? (globalThis.VideoEncoder ? globalThis : void 0);
	let ladders = null;
	let encoder = null;
	const probe = opts.h264 === false || !wc ? Promise.resolve() : probeH264(wc).then((l) => {
		ladders = l;
		stats.h264 = !!l;
		log(l ? `[camera] H.264 offered (${[...l.values()][0].map((r) => `${r.profile.name} ${r.acc}`).join(", ")} at 640x480)` : "[camera] the browser's encoder does not make H.264 at every size: not offered");
	}, (e) => log(`[camera] H.264 probe failed: ${e?.message ?? e}`));
	const keyOf = (f) => `${f.pixelFormat} ${f.width}x${f.height}`;
	const set = (next) => {
		if (state === "closed" || next === state) return;
		state = next;
		queueMicrotask(() => {
			if (told === state) return;
			told = state;
			try {
				opts.onChange?.(state);
			} catch (e) {
				log(`[camera] onChange failed: ${e}`);
			}
		});
	};
	const release = () => {
		epoch++;
		if (timer !== void 0) clearInterval(timer);
		timer = void 0;
		if (video) {
			video.pause();
			video.srcObject = null;
			video = null;
		}
		if (stream) log("[camera] camera released");
		if (encoder) stats.encoder = encoder.stats();
		encoder?.close();
		encoder = null;
		stopUserMedia(stream);
		stream = null;
		current?.close();
		current = null;
		latestFrame?.close();
		latestFrame = readFrame = null;
		wantFrames = false;
		latest = spare = null;
		latestKey = "";
		asking = refused = busy = false;
		set("idle");
	};
	const context2d = (w, h) => {
		if (!canvas) {
			canvas = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(w, h) : document.createElement("canvas");
			ctx = canvas.getContext("2d", { willReadFrequently: true });
			if (!ctx) throw new Error("no 2D canvas here");
		}
		if (canvas.width !== w || canvas.height !== h) {
			canvas.width = w;
			canvas.height = h;
		}
		return ctx;
	};
	const drawFit = (src, sw, sh, w, h) => {
		const c = context2d(w, h);
		const scale = Math.max(w / sw, h / sh);
		const cw = w / scale, ch = h / scale;
		c.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, w, h);
		return c;
	};
	const drawConvert = (src, sw, sh, f, out) => {
		const px = drawFit(src, sw, sh, f.width, f.height).getImageData(0, 0, f.width, f.height).data;
		rgbaTo(f.pixelFormat, px, f.width, f.height, out);
		stats.scaled++;
	};
	const fitFrame = (frame, w, h, timestamp) => {
		drawFit(frame, frame.displayWidth, frame.displayHeight, w, h);
		stats.scaled++;
		return new wc.VideoFrame(canvas, { timestamp });
	};
	const encodeFrame = (frame) => {
		const enc = encoder;
		if (!enc) return;
		enc.live(true);
		enc.frame(frame);
		stats.converted++;
		if (state !== "running") {
			set("running");
			log(`[camera] the guest gets the camera: ${stats.trackWidth}x${stats.trackHeight} as H.264 ${want?.width}x${want?.height} at ${want?.fps} fps (${mode})`);
		}
	};
	const take = async (frame, el, my) => {
		const f = want;
		const now = performance.now();
		if (!f || cameraCompressed(f.pixelFormat) || busy || now - lastAt < 1e3 / f.fps / 2) return;
		busy = true;
		lastAt = now;
		let exact = null;
		try {
			const out = spare && spare.length === f.bytes ? spare : new Uint8Array(f.bytes);
			const fmt = frame?.format;
			const vr = frame?.visibleRect;
			if (frame && vr && (fmt === "NV12" || fmt === "I420") && vr.width === f.width && vr.height === f.height) {
				if (wantFrames && f.pixelFormat === "NV12") try {
					exact = frame.clone();
				} catch {}
				if (fmt === f.pixelFormat && camera420(fmt)) await frame.copyTo(out, {
					rect: vr,
					layout: camera420Layout(fmt, f.width, f.height)
				});
				else {
					const size = frame.allocationSize({ rect: vr });
					if (!planar || planar.length < size) planar = new Uint8Array(size);
					const layout = await frame.copyTo(planar, { rect: vr });
					yuv420To(planar, layout, fmt, f.width, f.height, f.pixelFormat, out);
				}
			} else if (frame) drawConvert(frame, frame.displayWidth, frame.displayHeight, f, out);
			else if (el) drawConvert(el, el.videoWidth, el.videoHeight, f, out);
			else return;
			if (my !== epoch || want !== f) return;
			spare = latest && latest.length === f.bytes ? latest : null;
			latest = out;
			latestKey = keyOf(f);
			latestFrame?.close();
			latestFrame = exact;
			exact = null;
			stats.converted++;
			if (state !== "running") {
				set("running");
				log(`[camera] the guest gets the camera: ${stats.trackWidth}x${stats.trackHeight} as ${keyOf(f)} at ${f.fps} fps (${mode})`);
			}
		} catch (e) {
			log(`[camera] a frame failed: ${e?.message ?? e}`);
		} finally {
			exact?.close();
			busy = false;
		}
	};
	const keep = (frame) => {
		current?.close();
		current = frame;
		stats.trackWidth = frame.displayWidth;
		stats.trackHeight = frame.displayHeight;
		learn(colourOf(frame));
	};
	const runProcessor = async (track, my) => {
		const P = globalThis.MediaStreamTrackProcessor;
		const reader = new P({ track }).readable.getReader();
		try {
			while (my === epoch && !closed) {
				const { value, done } = await reader.read();
				if (done || !value) break;
				if (my !== epoch) {
					value.close();
					break;
				}
				keep(value);
				if (encoder) encodeFrame(value);
				else await take(value, null, my);
			}
		} finally {
			reader.cancel().catch(() => {});
		}
	};
	const runVideo = async (s, my) => {
		const v = document.createElement("video");
		v.muted = true;
		v.playsInline = true;
		v.srcObject = s;
		video = v;
		await v.play();
		const VF = globalThis.VideoFrame;
		const step = () => {
			if (my !== epoch || !v.videoWidth) return;
			stats.trackWidth = v.videoWidth;
			stats.trackHeight = v.videoHeight;
			let frame = null;
			try {
				if (VF) frame = new VF(v, { timestamp: Math.round(performance.now() * 1e3) });
			} catch {}
			if (frame) keep(frame);
			if (encoder) {
				if (frame) encodeFrame(frame);
			} else take(frame, frame ? null : v, my);
		};
		const rvfc = v.requestVideoFrameCallback;
		if (rvfc) {
			const loop = () => {
				if (my !== epoch) return;
				step();
				rvfc.call(v, loop);
			};
			rvfc.call(v, loop);
		} else timer = setInterval(step, 1e3 / (want?.fps ?? 30));
	};
	const start = (f) => {
		if (closed || refused || stream || asking) return;
		asking = true;
		set("asking");
		const my = ++epoch;
		log(`[camera] a guest program streams ${keyOf(f)} at ${f.fps} fps: asking for the camera`);
		requestUserMedia({
			video: {
				width: { ideal: f.width },
				height: { ideal: f.height },
				frameRate: { ideal: f.fps },
				...opts.constraints
			},
			audio: false
		}, "camera").then(async (r) => {
			asking = false;
			if (my !== epoch || closed || !want) {
				if ("stream" in r) stopUserMedia(r.stream);
				return;
			}
			if (!("stream" in r)) {
				log(`[camera] ${r.message}; the guest gets black frames`);
				if (r.error === "denied") {
					refused = true;
					set("denied");
				} else set("unavailable");
				return;
			}
			stream = r.stream;
			const track = r.stream.getVideoTracks()[0];
			if (!track) {
				log("[camera] the stream has no video track; the guest gets black frames");
				set("unavailable");
				return;
			}
			track.addEventListener("ended", () => {
				if (my !== epoch) return;
				log("[camera] the camera's track ended; the guest gets black frames");
				latest = null;
				encoder?.live(false);
				set("unavailable");
			});
			const s = track.getSettings();
			stats.trackWidth = s.width ?? 0;
			stats.trackHeight = s.height ?? 0;
			const hasProcessor = typeof globalThis.MediaStreamTrackProcessor === "function";
			mode = stats.mode = hasProcessor ? "processor" : "video";
			log(`[camera] the camera runs at ${s.width}x${s.height}, ${s.frameRate} fps; frames through ${hasProcessor ? "MediaStreamTrackProcessor" : "a video element"}`);
			try {
				await (hasProcessor ? runProcessor(track, my) : runVideo(r.stream, my));
			} catch (e) {
				if (my === epoch) {
					log(`[camera] ${e?.message ?? e}; the guest gets black frames`);
					set("unavailable");
				}
			}
		});
	};
	return {
		get compressed() {
			return ladders ? ["H264"] : [];
		},
		prepare: () => probe,
		onStream(f, chunks) {
			if (closed) return;
			if (encoder) stats.encoder = encoder.stats();
			encoder?.close();
			encoder = null;
			if (!f) {
				want = null;
				release();
				return;
			}
			want = { ...f };
			lastAt = 0;
			if (cameraCompressed(f.pixelFormat)) {
				const ladder = ladders?.get(`${f.width}x${f.height}`);
				if (!chunks || !wc || !ladder?.length) log(`[camera] an H.264 stream of ${f.width}x${f.height} without an encoder for it: the guest gets nothing`);
				else encoder = new CameraEncoder(want, chunks, {
					wc,
					ladder,
					log,
					fit: fitFrame,
					colorSpace: stats.colorSpace,
					onColorSpace: learn
				});
				if (encoder && stream && state === "running") encoder.live(true);
			}
			start(want);
		},
		keyFrame() {
			encoder?.keyFrame();
		},
		onControls(f) {
			if (want && f.bitrate) want.bitrate = f.bitrate;
			if (want && f.keyInterval) want.keyInterval = f.keyInterval;
			encoder?.controls(f);
		},
		read(out, f) {
			if (cameraCompressed(f.pixelFormat)) return false;
			if (!latest || latestKey !== keyOf(f) || latest.length !== out.length) return false;
			out.set(latest);
			readFrame = latestFrame;
			return true;
		},
		lastFrame() {
			wantFrames = true;
			return readFrame && readFrame === latestFrame ? readFrame : null;
		},
		currentFrame: () => current,
		get state() {
			return state;
		},
		stats: () => ({
			...stats,
			colorSpace: stats.colorSpace && { ...stats.colorSpace },
			...encoder ? { encoder: encoder.stats() } : {},
			device: stream?.getVideoTracks()[0]?.label ?? ""
		}),
		retry() {
			if (closed || !want || stream || asking || state !== "denied" && state !== "unavailable") return;
			refused = false;
			start(want);
		},
		async close() {
			if (closed) return;
			want = null;
			release();
			closed = true;
			set("closed");
			state = "closed";
		}
	};
}
let blobUrl;
function inlineWasiUrl(code) {
	blobUrl = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
	return new URL(blobUrl);
}
function spawnWebWasi() {
	blobUrl = void 0;
	const w = new Worker(inlineWasiUrl("/*unkernel-worker:webwasi*/const e=[`wasi_snapshot_preview1`,`wasi_unstable`],t={module:`wasi`,name:`thread-spawn`},n={module:`env`,name:`memory`},r=1<<20;function i(e,t){let n=64+t;if(n>67108936)return!1;if(e.byteLength<n){let t=e.byteLength;for(;t<n;)t*=2;e.grow(Math.min(t,67108936))}return!0}const a=Atomics.pause;function o(e,t){return e instanceof Promise?e.then(t):t(e)}const s=BigInt(Math.round(performance.timeOrigin*1e6));function c(){return s+BigInt(Math.round(performance.now()*1e6))}const l=(()=>{let e=globalThis.process,t=e?.threadCpuUsage;if(typeof t==`function`){try{t.call(e)}catch{return}return()=>{let n=t.call(e);return n.user+n.system}}})();let u;function d(){if(u===void 0){let e=[],t=performance.now(),n=t;for(;e.length<8;){let r=performance.now();if(r!==n&&(e.push(r-n),n=r),r-t>20)break}e.sort((e,t)=>e-t);let r=e.length?e[e.length>>1]:20;u=BigInt(Math.max(1,Math.round(r*1e6)))}return u}const f=1024,p=2048,m=4096,h=1052672,g={SUCCESS:0,BADF:8,FAULT:21,INVAL:28,IO:29,NAMETOOLONG:37,NOSYS:52,NOTSUP:58},_={1:63,2:44,3:71,4:27,5:29,6:60,7:1,8:45,9:8,10:12,11:6,12:48,13:2,14:21,16:10,17:20,18:75,19:43,20:54,21:31,22:28,23:41,24:33,25:59,26:74,27:22,28:51,29:70,30:69,31:34,32:64,33:18,34:68,35:16,36:37,37:46,38:52,39:55,40:32,42:49,43:24,61:29,67:47,71:65,72:36,74:9,75:61,84:25,88:57,89:17,90:35,91:67,92:50,93:66,94:58,95:58,97:5,98:3,99:4,100:38,101:40,102:39,103:13,104:15,105:42,106:30,107:53,110:73,111:14,112:23,113:23,114:7,115:26,116:72,122:19,125:11,130:62,131:56},v=e=>_[e]??g.IO;function y(e){switch(e&61440){case 24576:return 1;case 8192:return 2;case 16384:return 3;case 32768:return 4;case 49152:return 6;case 40960:return 7;default:return 0}}const b=(1n<<30n)-1n,x=1n<<1n,S=1n<<2n,C=1n<<5n,w=1n<<6n,T=1n<<1n|1n<<3n|1n<<6n|1n<<21n|1n<<27n|1n<<28n|1n<<29n;var E=class extends Error{code;constructor(e){super(`proc_exit(${e})`),this.code=e}},D=class{#e=/* @__PURE__ */ new Uint8Array(64);#t=new DataView(this.#e.buffer);#n=8;#r(e){if(this.#n+e<=this.#e.length)return;let t=this.#e.length*2;for(;t<this.#n+e;)t*=2;let n=new Uint8Array(t);n.set(this.#e.subarray(0,this.#n)),this.#e=n,this.#t=new DataView(n.buffer)}u32(e){return this.#r(4),this.#t.setUint32(this.#n,e>>>0,!0),this.#n+=4,this}u64(e){return this.#r(8),this.#t.setBigUint64(this.#n,BigInt.asUintN(64,e),!0),this.#n+=8,this}bytes(e){return this.#r(e.length),this.#e.set(e,this.#n),this.#n+=e.length,this}str(e){return this.u32(e.length).bytes(e)}frame(e,t=0){return this.#t.setUint32(0,e,!0),this.#t.setUint32(4,this.#n-8+t,!0),this.#e.subarray(0,this.#n)}};function O(e){let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=e=>t.getBigUint64(e*8,!0);return{dev:n(0),ino:n(1),nlink:n(2),size:n(3),atim:n(4),mtim:n(5),ctim:n(6),mode:t.getUint32(56,!0)}}function k(e){let t;e.listen(n=>{if(n.t===`start`&&!t){let r=t=new A(e,n.args,n.env,new Map(n.preopens),n.channel);r.run(n).finally(()=>{t===r&&(t=void 0)})}else n.t===`reply`&&t?.reply(n.body)})}var A=class{memory;#e;#t;#n;#r;#i;#a=0n;#o;#s;#c=0;#l={real:0n,mono:0n,start:0n};#u=0n;#d=0;#f=0n;#p=0;#m;#h;#g=0n;#_=-1/0;#v=0n;constructor(e,t,n,r,i){this.#e=e,this.#t=t,this.#n=n,this.#r=r,this.#o=i,this.#s=i&&new Int32Array(i,0,16),this.#y=i&&new BigInt64Array(i,0,8)}#y;#b(){this.#y&&Atomics.store(this.#y,6,c())}#x(){let e=this.#y;if(!e)return;let t=Atomics.load(e,6);t&&Atomics.add(e,5,c()-t),Atomics.store(e,6,0n)}#S(e,t=``,n=!1){this.#e.post({t:`exit`,code:e,msg:t,failed:n})}async run(e){let{module:t,name:n,thread:r}=e;this.#l=e.clock,this.#u=s+e.clock.real,this.#d=Number(s+e.clock.mono),this.#f=c(),this.#p=Math.round(l?.()??0),e.cpu&&(this.#m=new BigInt64Array(e.cpu,0,1),this.#h=new Int32Array(e.cpu,8,1),this.#o&&l&&Atomics.store(new BigInt64Array(this.#o,0,8),4,BigInt(this.#p)));let i;try{this.memory=e.memory??(e.memoryType&&new WebAssembly.Memory(e.memoryType)),i=await WebAssembly.instantiate(t,this.imports(t))}catch(e){return this.#S(126,`kwwasi: ${n}: ${e?.message??e}`)}if(!this.memory){let e=i.exports.memory;if(!(e instanceof WebAssembly.Memory))return this.#S(126,`kwwasi: ${n}: exports no memory`);this.memory=e}try{if(r){i.exports.wasi_thread_start(r.tid,r.arg),this.#e.post({t:`done`,cpu:l?this.#G():void 0});return}let e=i.exports._start;this.#o?e():await WebAssembly.promising(e)(),this.#S(0)}catch(e){if(e instanceof E)return this.#S(e.code);let t=e instanceof WebAssembly.RuntimeError?`wasm trap: ${e.message}`:`${e?.message??e}`;this.#S(134,`kwwasi: ${n}: ${t}${r?` (in thread ${r.tid})`:``}`,!0)}}reply(e){let t=this.#i;this.#i=void 0,t?.(e)}get#C(){return new Uint8Array(this.memory.buffer)}get#w(){return new DataView(this.memory.buffer)}#T(e,t,n){let r=e=>{let t=new DataView(e.buffer,e.byteOffset,e.byteLength).getInt32(0,!0);return{err:t?v(t):0,data:e.subarray(4)}},o=this.#o,s=this.#s;if(!o||!s){if(n)for(let e of n)t.bytes(e);let i=t.frame(e);return new Promise(e=>{this.#i=e,this.#e.post({t:`request`,frame:i,at:c(),slept:this.#a},[i.buffer])}).then(r)}let l=n?n.reduce((e,t)=>e+t.length,0):0,u=t.frame(e,l);if(!i(o,u.length+l))return{err:g.NAMETOOLONG,data:/* @__PURE__ */ new Uint8Array};let d=new Uint8Array(o,64,u.length+l);if(d.set(u),n){let e=u.length;for(let t of n)d.set(t,e),e+=t.length}Atomics.store(s,2,d.length);let f=++this.#c|0;if(Atomics.store(s,0,f),Atomics.notify(s,0),Atomics.load(s,1)!==f){let e=performance.now();for(;Atomics.load(s,1)!==f&&performance.now()-e<.2;)a?.()}if(Atomics.load(s,1)!==f){this.#b();for(let e;(e=Atomics.load(s,1))!==f;)Atomics.wait(s,1,e);this.#x()}return r(new Uint8Array(o,64,Atomics.load(s,2)))}#E(e){if(!this.#s){let t=c();return new Promise(n=>setTimeout(()=>{this.#a+=c()-t,n()},Math.ceil(e)))}this.#b(),Atomics.wait(this.#s,3,0,e),this.#x()}#D(e,t){return this.#C.slice(e,e+t)}#O(e,t){let n=this.#w;return Array.from({length:t},(t,r)=>[n.getUint32(e+r*8,!0),n.getUint32(e+r*8+4,!0)])}#k(e,t,n){let r=this.#w;r.setBigUint64(e,t.dev,!0),r.setBigUint64(e+8,t.ino,!0),r.setUint8(e+16,y(t.mode));let i=e+24;n?r.setUint32(e+20,t.nlink>4294967295n?4294967295:Number(t.nlink),!0):(r.setBigUint64(i,t.nlink,!0),i+=8),r.setBigUint64(i,t.size,!0),r.setBigUint64(i+8,t.atim,!0),r.setBigUint64(i+16,t.mtim,!0),r.setBigUint64(i+24,t.ctim,!0)}#A(e,t,n){let r=this.#C,i=this.#w;return e.forEach((e,a)=>{i.setUint32(t+a*4,n,!0),r.set(e,n),r[n+e.length]=0,n+=e.length+1}),g.SUCCESS}#j(e,t,n){return this.#w.setUint32(t,e.length,!0),this.#w.setUint32(n,e.reduce((e,t)=>e+t.length+1,0),!0),g.SUCCESS}#M(e){return new DataView(e.data.buffer,e.data.byteOffset,e.data.byteLength).getUint32(0,!0)}#N(e){return new DataView(e.data.buffer,e.data.byteOffset,e.data.byteLength).getBigUint64(0,!0)}#P(e,t){return Math.min(r,this.#O(e,t).reduce((e,[,t])=>e+t,0))}#F(e,t,n){let r=this.#C,i=0;for(let[a,o]of this.#O(e,t)){if(i>=n.length)break;let e=Math.min(o,n.length-i);r.set(n.subarray(i,i+e),a),i+=e}return i}#I(e,t,n,r,i){let a=new D().u32(e).u32(this.#P(t,n));return i!==void 0&&a.u64(i),o(this.#T(i===void 0?16:17,a),e=>e.err?e.err:(this.#w.setUint32(r,this.#F(t,n,e.data),!0),g.SUCCESS))}#L(e,t,n,r,i,a){return r&-4?g.INVAL:o(this.#T(40,new D().u32(e).u32(this.#P(t,n)).u32(r)),e=>e.err?e.err:(this.#w.setUint32(i,this.#F(t,n,e.data.subarray(4)),!0),this.#w.setUint16(a,this.#M(e)&1,!0),g.SUCCESS))}#R(e,t,n,i,a,s){let c=new D().u32(e);a!==void 0&&c.u64(a),s===41&&c.u32(0);let l=0,u=this.#C,d=[];for(let[e,i]of this.#O(t,n)){let t=Math.min(i,r-l);if(d.push(u.subarray(e,e+t)),l+=t,l>=r)break}return o(this.#T(s??(a===void 0?18:19),c,d),e=>e.err?e.err:(this.#w.setUint32(i,this.#M(e),!0),g.SUCCESS))}#z(e,t,n,r){return o(this.#T(e,t),e=>e.err?e.err:(this.#k(n,O(e.data),r),g.SUCCESS))}#B(e,t,n){return[n&2?-1n:n&1?e:-2n,n&8?-1n:n&4?t:-2n]}#V(e,t){return o(this.#T(e,t),e=>e.err)}#H(e,t,n,r){return o(this.#T(e,t),e=>e.err?e.err:(r?this.#w.setBigUint64(n,this.#N(e),!0):this.#w.setUint32(n,this.#M(e),!0),g.SUCCESS))}#U(e,t,n,r,i){return o(this.#T(e,t),e=>{if(e.err)return e.err;let t=Math.min(r,e.data.length);return this.#C.set(e.data.subarray(0,t),n),this.#w.setUint32(i,t,!0),g.SUCCESS})}#W(e){switch(e){case 0:return BigInt(Math.round(performance.now()*1e6))+this.#u;case 1:return BigInt(Math.round(performance.now()*1e6+this.#d));case 2:return this.#K();case 3:return this.#G()}}#G(){return l?BigInt(Math.round((l()-this.#p)*1e3)):c()-this.#f}#K(){if(!l)return c()-this.#l.start;let e=this.#h;if(!e)return this.#G();let t;if(Atomics.load(e,0)<=1)t=Atomics.load(this.#m,0);else{if(performance.now()-this.#_>=5){let e=this.#T(256,new D);e.err||(this.#g=this.#N(e),this.#_=performance.now())}t=this.#g}let n=this.#G()+t;return n>this.#v&&(this.#v=n),this.#v}#q(e,t,n,r,i){if(n===0)return g.INVAL;let a=this.#w,s=i?56:48,c=i?24:16,l=[],u=[];for(let t=0;t<n;t++){let n=e+t*s,r=a.getUint8(n+8),i={userdata:a.getBigUint64(n,!0),tag:r,fd:0,timeout:1/0};if(r===0){let e=a.getUint32(n+c,!0),t=this.#W(e),r=a.getBigUint64(n+c+8,!0);if(t===void 0){u.push({sub:i,flags:0,error:g.INVAL});continue}a.getUint16(n+c+24,!0)&1&&(r=r>t?r-t:0n),i.timeout=Number(r)/1e6}else i.fd=a.getUint32(n+16,!0);l.push(i)}u.length&&(l.length=0);let d=Math.min(...l.map(e=>e.timeout)),f=l.filter(e=>e.tag!==0),p=()=>{if(!u.length)for(let e of l)e.tag===0&&e.timeout<=d&&u.push({sub:e,flags:0,error:0});let e=this.#w;return u.forEach((n,r)=>{let i=t+r*32;for(let t=0;t<32;t+=8)e.setBigUint64(i+t,0n,!0);e.setBigUint64(i,n.sub.userdata,!0),e.setUint16(i+8,n.error,!0),e.setUint8(i+10,n.sub.tag),e.setUint16(i+24,n.flags,!0)}),e.setUint32(r,u.length,!0),g.SUCCESS};if(f.length){let e=new D().u32(d===1/0?-1:Math.ceil(d)).u32(f.length);for(let t of f)e.u32(t.fd).u32(t.tag===1?1:4);return o(this.#T(37,e),e=>{if(e.err)return e.err;let t=new DataView(e.data.buffer,e.data.byteOffset,e.data.byteLength);return f.forEach((e,n)=>{let r=t.getUint32(n*4,!0);r&8?u.push({sub:e,flags:0,error:g.IO}):r&32?u.push({sub:e,flags:0,error:g.BADF}):r&&u.push({sub:e,flags:r&16?1:0,error:0})}),p()})}return d>0&&d!==1/0?o(this.#E(d),p):p()}imports(r){let i=this,a={fd_read:(e,t,n,r)=>this.#I(e,t,n,r),fd_pread:(e,t,n,r,i)=>this.#I(e,t,n,i,r),fd_write:(e,t,n,r)=>this.#R(e,t,n,r),fd_pwrite:(e,t,n,r,i)=>this.#R(e,t,n,i,r),fd_seek:(e,t,n,r)=>n>2?g.INVAL:this.#H(20,new D().u32(e).u32(n).u64(t),r,!0),fd_tell:(e,t)=>this.#H(20,new D().u32(e).u32(1).u64(0n),t,!0),fd_close:e=>o(this.#V(21,new D().u32(e)),t=>(t||i.#r.delete(e),t)),fd_renumber:(e,t)=>o(this.#V(38,new D().u32(e).u32(t)),n=>{if(!n&&e!==t){let n=i.#r.get(e);i.#r.delete(e),i.#r.delete(t),n&&i.#r.set(t,n)}return n}),fd_filestat_get:(e,t)=>this.#z(22,new D().u32(e),t,!1),fd_fdstat_get:(e,t)=>o(this.#T(23,new D().u32(e)),e=>{if(e.err)return e.err;let n=new DataView(e.data.buffer,e.data.byteOffset,e.data.byteLength),r=n.getUint32(0,!0),a=n.getUint32(4,!0),o=n.getUint32(8,!0),s=n.getUint32(12,!0),c=0;a&f&&(c|=1),a&m&&(c|=2),a&p&&(c|=4),(a&h)==h&&(c|=16);let l=i.#w,u=y(r);l.setUint8(t,u===6&&s===2?5:u),l.setUint16(t+2,c,!0);let d=u===6?T:o?b&~(S|C):b;return l.setBigUint64(t+8,d,!0),l.setBigUint64(t+16,u===6?T:b,!0),g.SUCCESS}),fd_fdstat_set_flags:(e,t)=>t&-32?g.INVAL:this.#V(24,new D().u32(e).u32((t&1?f:0)|(t&4?p:0)|(t&24?h:t&2?m:0))),fd_allocate:(e,t,n)=>this.#V(44,new D().u32(e).u64(t).u64(n)),fd_filestat_set_size:(e,t)=>this.#V(33,new D().u32(e).u64(t)),fd_filestat_set_times(e,t,n,r){let[a,o]=i.#B(t,n,r);return i.#V(35,new D().u32(e).u32(0).u64(a).u64(o))},fd_sync:e=>this.#V(34,new D().u32(e).u32(0)),fd_datasync:e=>this.#V(34,new D().u32(e).u32(1)),fd_readdir:(e,t,n,r,i)=>this.#U(27,new D().u32(e).u32(n).u64(r),t,n,i),path_open(e,t,n,r,a,o,s,c,l){let u=0;return a&2?u|=65536:o&w&&(u|=o&x?2:1),a&1&&(u|=64),a&4&&(u|=128),a&8&&(u|=512),c&1&&(u|=f),c&2&&(u|=m),c&4&&(u|=p),c&24&&(u|=h),t&1||(u|=131072),i.#H(25,new D().u32(e).u32(u).bytes(i.#D(n,r)),l,!1)},path_filestat_get:(e,t,n,r,i)=>this.#z(26,new D().u32(e).u32(t&1?0:256).bytes(this.#D(n,r)),i,!1),path_filestat_set_times(e,t,n,r,a,o,s){let[c,l]=i.#B(a,o,s),u=i.#D(n,r);return u.length?i.#V(35,new D().u32(e).u32(t&1?0:256).u64(c).u64(l).bytes(u)):44},path_create_directory:(e,t,n)=>this.#V(28,new D().u32(e).bytes(this.#D(t,n))),path_remove_directory:(e,t,n)=>this.#V(29,new D().u32(e).u32(512).bytes(this.#D(t,n))),path_unlink_file:(e,t,n)=>this.#V(29,new D().u32(e).u32(0).bytes(this.#D(t,n))),path_rename:(e,t,n,r,i,a)=>this.#V(30,new D().u32(e).u32(r).str(this.#D(t,n)).str(this.#D(i,a))),path_link:(e,t,n,r,i,a,o)=>this.#V(36,new D().u32(e).u32(i).u32(t&1?1024:0).str(this.#D(n,r)).str(this.#D(a,o))),path_symlink:(e,t,n,r,i)=>this.#V(32,new D().u32(n).str(this.#D(e,t)).str(this.#D(r,i))),path_readlink:(e,t,n,r,i,a)=>this.#U(31,new D().u32(e).bytes(this.#D(t,n)),r,i,a),poll_oneoff:(e,t,n,r)=>this.#q(e,t,n,r,!1),sock_accept:(e,t,n)=>t&-5?g.INVAL:this.#H(39,new D().u32(e).u32(t&4?p:0),n,!1),sock_recv:(e,t,n,r,i,a)=>this.#L(e,t,n,r,i,a),sock_send:(e,t,n,r,i)=>this.#R(e,t,n,i,void 0,41),sock_shutdown:(e,t)=>t<1||t>3?g.INVAL:this.#V(42,new D().u32(e).u32(t))},s=[1,2,0],c={...a,fd_seek:(e,t,n,r)=>a.fd_seek(e,t,s[n]??3,r),fd_filestat_get:(e,t)=>this.#z(22,new D().u32(e),t,!0),path_filestat_get:(e,t,n,r,i)=>this.#z(26,new D().u32(e).u32(t&1?0:256).bytes(this.#D(n,r)),i,!0),poll_oneoff:(e,t,n,r)=>this.#q(e,t,n,r,!0)};delete c.sock_accept;let u={args_sizes_get:(e,t)=>this.#j(this.#t,e,t),args_get:(e,t)=>this.#A(this.#t,e,t),environ_sizes_get:(e,t)=>this.#j(this.#n,e,t),environ_get:(e,t)=>this.#A(this.#n,e,t),fd_prestat_get(e,t){let n=i.#r.get(e);return n?(i.#w.setUint32(t,0,!0),i.#w.setUint32(t+4,n.length,!0),g.SUCCESS):g.BADF},fd_prestat_dir_name(e,t,n){let r=i.#r.get(e);return r?(i.#C.set(r.subarray(0,n),t),g.SUCCESS):g.BADF},fd_advise:()=>g.SUCCESS,fd_fdstat_set_rights:()=>g.SUCCESS,clock_res_get(e,t){return e<0||e>3?g.INVAL:(i.#w.setBigUint64(t,e>=2&&l?1000n:d(),!0),g.SUCCESS)},clock_time_get(e,t,n){let r=i.#W(e);return r===void 0?g.INVAL:(i.#w.setBigUint64(n,r,!0),g.SUCCESS)},random_get(e,t){let n=i.#C,r=typeof SharedArrayBuffer<`u`&&n.buffer instanceof SharedArrayBuffer;for(let i=0;i<t;i+=65536){let a=n.subarray(e+i,e+Math.min(t,i+65536));r?a.set(crypto.getRandomValues(new Uint8Array(a.length))):crypto.getRandomValues(a)}return g.SUCCESS},sched_yield:()=>g.SUCCESS,proc_raise:()=>g.NOSYS,proc_exit(e){throw new E(e)}},_={};for(let i of WebAssembly.Module.imports(r)){if(i.module===n.module&&i.name===n.name&&i.kind===`memory`){(_[i.module]??={})[i.name]=this.memory;continue}if(i.module===t.module&&i.name===t.name&&i.kind===`function`){(_[i.module]??={})[i.name]=e=>{if(!this.#o)return-g.NOTSUP;let t=this.#T(43,new D().u32(e));return t.err?-t.err:this.#M(t)|0};continue}if(!e.includes(i.module)||i.kind!==`function`)continue;let r=_[i.module]??={},o=(i.module===`wasi_unstable`?c:a)[i.name],s=u[i.name];o?r[i.name]=this.#o?o:new WebAssembly.Suspending(o):s?r[i.name]=s:(this.#e.post({t:`log`,msg:`[wasi] ${i.module}.${i.name} is not implemented (ENOSYS)`}),r[i.name]=()=>g.NOSYS)}return _}};const j=globalThis;k({post:(e,t)=>j.postMessage(e,t??[]),listen:e=>j.addEventListener(`message`,t=>e(t.data))});"), {
		type: "module",
		name: "unkernel-wasi"
	});
	const url = blobUrl;
	const revoke = () => {
		if (url) URL.revokeObjectURL(url);
	};
	w.addEventListener("message", revoke, { once: true });
	w.addEventListener("error", revoke, { once: true });
	let onExit;
	return {
		post: (msg, transfer) => w.postMessage(msg, transfer ?? []),
		listen(h) {
			onExit = h.exit;
			w.addEventListener("message", (e) => h.message(e.data));
			w.addEventListener("messageerror", () => h.error(/* @__PURE__ */ new Error("a message from a WASI program's worker could not be read (structured clone failed)")));
			w.addEventListener("error", (e) => {
				e.preventDefault();
				h.error(new Error(e.message || "a WASI program's worker failed to start (its script did not load, or threw before it ran)"));
			});
		},
		terminate: () => {
			w.terminate();
			const exit = onExit;
			onExit = void 0;
			exit?.();
		}
	};
}
function serveWasiPrograms(vsock, opts = {}) {
	return serveWasiProgramsWith(vsock, {
		...opts,
		spawn: spawnWebWasi
	});
}
function webSerial() {
	return globalThis.navigator?.serial ?? void 0;
}
function webSerialBlocker() {
	const g = globalThis;
	if (g.isSecureContext === false) return "Web Serial needs a secure context (https, or http://localhost)";
	if (!webSerial()) return "this browser has no Web Serial (Chrome, Edge and other Chromium-based desktop browsers have it)";
	const policy = g.document?.permissionsPolicy ?? g.document?.featurePolicy;
	try {
		if (policy && !policy.allowsFeature("serial")) return "the page's permissions policy does not allow serial";
	} catch {}
}
function serialPortLabel(info) {
	const hex = (n) => n.toString(16).padStart(4, "0");
	if (info.usbVendorId !== void 0) return `USB ${hex(info.usbVendorId)}:${info.usbProductId !== void 0 ? hex(info.usbProductId) : "????"}`;
	if (info.bluetoothServiceClassId !== void 0) return "Bluetooth serial port";
	return "serial port";
}
const named = (name, message) => Object.assign(new Error(message), { name });
var WebSerialBackend = class {
	port;
	info;
	#bufferSize;
	#log;
	#open = false;
	#closing = false;
	#reader = null;
	#writer = null;
	#writing = 0;
	#warned = false;
	constructor(port, opts = {}) {
		this.port = port;
		const i = port.getInfo();
		this.info = {
			usbVendorId: i.usbVendorId,
			usbProductId: i.usbProductId,
			label: serialPortLabel(i)
		};
		this.#bufferSize = opts.bufferSize ?? 16384;
		this.#log = opts.log ?? ((m) => console.warn(m));
	}
	async open(c) {
		let dataBits = c.dataBits;
		if (dataBits !== 7 && dataBits !== 8) {
			if (!this.#warned) this.#log(`[serial] ${this.info.label}: Web Serial opens 7 or 8 data bits only; ${dataBits} opens as 8`);
			this.#warned = true;
			dataBits = 8;
		}
		this.#closing = false;
		await this.port.open({
			baudRate: c.baudRate,
			dataBits,
			stopBits: c.stopBits,
			parity: c.parity,
			flowControl: c.flowControl,
			bufferSize: this.#bufferSize
		});
		this.#open = true;
	}
	async read() {
		for (;;) {
			if (!this.#open || this.#closing) return null;
			if (!this.#reader) {
				const r = this.port.readable;
				if (!r) throw named("NetworkError", "the port has no readable stream (the device is gone)");
				this.#reader = r.getReader();
			}
			const reader = this.#reader;
			try {
				const { value, done } = await reader.read();
				if (done) {
					this.#release(reader);
					continue;
				}
				if (value?.length) return value;
			} catch (e) {
				this.#release(reader);
				if (!this.#open || this.#closing) return null;
				throw e;
			}
		}
	}
	#release(reader) {
		try {
			reader.releaseLock();
		} catch {}
		if (this.#reader === reader) this.#reader = null;
	}
	async write(data) {
		if (!this.#open) throw named("InvalidStateError", "the port is not open");
		if (!this.#writer) {
			const w = this.port.writable;
			if (!w) throw named("NetworkError", "the port has no writable stream (the device is gone)");
			this.#writer = w.getWriter();
		}
		const writer = this.#writer;
		this.#writing++;
		try {
			await writer.write(data);
		} catch (e) {
			try {
				writer.releaseLock();
			} catch {}
			if (this.#writer === writer) this.#writer = null;
			throw e;
		} finally {
			this.#writing--;
		}
	}
	setSignals(s) {
		return this.port.setSignals({
			dataTerminalReady: s.dataTerminalReady,
			requestToSend: s.requestToSend,
			break: s.break
		});
	}
	async getSignals() {
		const s = await this.port.getSignals();
		return {
			clearToSend: !!s.clearToSend,
			dataSetReady: !!s.dataSetReady,
			dataCarrierDetect: !!s.dataCarrierDetect,
			ringIndicator: !!s.ringIndicator
		};
	}
	async close() {
		this.#closing = true;
		const reader = this.#reader;
		if (reader) {
			await reader.cancel().catch(() => {});
			this.#release(reader);
		}
		const writer = this.#writer;
		this.#writer = null;
		if (writer) {
			const flushed = this.#writing ? Promise.reject(/* @__PURE__ */ new Error("a write is pending")) : writer.close();
			if (!await Promise.race([flushed.then(() => true, () => false), new Promise((r) => setTimeout(() => r(false), 1e3))])) await writer.abort().catch(() => {});
			try {
				writer.releaseLock();
			} catch {}
		}
		if (this.#open || this.port.readable || this.port.writable) try {
			await this.port.close();
		} catch (e) {
			if (e?.name !== "InvalidStateError") throw e;
		}
		this.#open = false;
	}
	listen(lost) {
		const on = () => lost();
		this.port.addEventListener("disconnect", on);
		return () => this.port.removeEventListener("disconnect", on);
	}
};
function webSerialBackend(port, opts) {
	return new WebSerialBackend(port, opts);
}
function webBluetooth() {
	return globalThis.navigator?.bluetooth ?? void 0;
}
function webBluetoothBlocker() {
	const g = globalThis;
	if (g.isSecureContext === false) return "Web Bluetooth needs a secure context (https, or http://localhost)";
	if (!webBluetooth()) return "this browser has no Web Bluetooth (Chrome, Edge and other Chromium-based browsers have it)";
	const policy = g.document?.permissionsPolicy ?? g.document?.featurePolicy;
	try {
		if (policy && !policy.allowsFeature("bluetooth")) return "the page's permissions policy does not allow bluetooth";
	} catch {}
}
async function webBluetoothAvailable() {
	const b = webBluetooth();
	if (!b) return false;
	try {
		return b.getAvailability ? await b.getAvailability() : true;
	} catch {
		return true;
	}
}
const WEB_BLUETOOTH_BLOCKLIST = /* @__PURE__ */ new Set([
	canonicalUuid(6162),
	canonicalUuid(65533),
	canonicalUuid(65113),
	"00001530-1212-efde-1523-785feabcd123",
	"f000ffc0-0451-4000-b000-000000000000",
	"00060000-f8ce-11e4-abf4-0002a5d5c51b"
]);
const WEB_BLUETOOTH_SERVICES = [
	...Array.from({ length: 96 }, (_, i) => canonicalUuid(6144 + i)),
	"6e400001-b5a3-f393-e0a9-e50e24dcca9e",
	canonicalUuid(65504),
	canonicalUuid(65520)
].filter((u) => !WEB_BLUETOOTH_BLOCKLIST.has(u));
function gattErrorFromDom(e, op) {
	if (e instanceof GattError) return e;
	const name = e?.name ?? "";
	const msg = String(e?.message ?? e);
	const m = msg.toLowerCase();
	const denied = op === "read" ? "read-not-permitted" : op === "write" ? "write-not-permitted" : "not-supported";
	if (m.includes("server is disconnected") || m.includes("no longer in range") || name === "NetworkError" && m.includes("disconnected")) return new GattError("disconnected", msg);
	if (name === "SecurityError") {
		if (m.includes("exclude-reads")) return new GattError("read-not-permitted", msg);
		if (m.includes("exclude-writes")) return new GattError("write-not-permitted", msg);
		if (m.includes("not authorized")) return new GattError("insufficient-authorization", msg);
		return new GattError(denied, msg);
	}
	if (m.includes("not permitted")) return new GattError(denied, msg);
	if (m.includes("encrypt")) return new GattError("insufficient-encryption", msg);
	if (m.includes("not paired") || m.includes("authenticat")) return new GattError("insufficient-authentication", msg);
	if (m.includes("not authorized") || m.includes("authoriz")) return new GattError("insufficient-authorization", msg);
	if (name === "InvalidModificationError" || m.includes("invalid attribute length") || m.includes("can't exceed")) return new GattError("invalid-length", msg);
	if (m.includes("invalid offset")) return new GattError("invalid-offset", msg);
	if (name === "NotSupportedError" || m.includes("not supported")) return new GattError("not-supported", msg);
	return new GattError("failed", msg);
}
const copy = (v) => new Uint8Array(v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength));
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const notFound = (e) => e?.name === "NotFoundError";
function uuidOf(u) {
	try {
		return canonicalUuid(u);
	} catch {
		return;
	}
}
function propertyBits(p) {
	return (p.broadcast ? 1 : 0) | (p.read ? 2 : 0) | (p.writeWithoutResponse ? 4 : 0) | (p.write ? 8 : 0) | (p.notify ? 16 : 0) | (p.indicate ? 32 : 0) | (p.authenticatedSignedWrites ? 64 : 0) | (p.reliableWrite || p.writableAuxiliaries ? 128 : 0);
}
var WebBluetoothCentral = class {
	label;
	services;
	#log;
	#known = /* @__PURE__ */ new Map();
	#onDevice = /* @__PURE__ */ new Set();
	#onRemove = /* @__PURE__ */ new Set();
	#scanning = false;
	#watchWarned = false;
	constructor(opts = {}) {
		this.label = opts.label ?? "Web Bluetooth";
		this.services = opts.services ?? [];
		this.#log = opts.log ?? ((m) => console.warn(m));
	}
	async init() {
		const b = webBluetooth();
		if (!b?.getDevices || webBluetoothBlocker()) return this.#known.size;
		try {
			for (const d of await b.getDevices()) this.#add(d);
		} catch (e) {
			this.#log(`[bluetooth] getDevices(): ${e?.message ?? e}`);
		}
		return this.#known.size;
	}
	optionalServices(extra = []) {
		const out = new Set(WEB_BLUETOOTH_SERVICES);
		for (const u of [...this.services, ...extra]) {
			let c;
			try {
				c = canonicalUuid(u);
			} catch {
				this.#log(`[bluetooth] not a service UUID: ${u}`);
				continue;
			}
			if (WEB_BLUETOOTH_BLOCKLIST.has(c)) this.#log(`[bluetooth] ${c} is on Web Bluetooth's blocklist: a page cannot use it`);
			else out.add(c);
		}
		return [...out];
	}
	requestDevice(opts = {}) {
		const b = webBluetooth();
		const why = webBluetoothBlocker();
		if (!b || why) return Promise.reject(new Error(why ?? "no Web Bluetooth"));
		return b.requestDevice({
			acceptAllDevices: true,
			optionalServices: this.optionalServices(opts.optionalServices)
		}).then((d) => this.#add(d).info);
	}
	#add(device) {
		let k = this.#known.get(device.id);
		if (k) {
			if (k.device !== device) {
				this.#unwatch(k);
				k.device = device;
			}
			if (device.name) k.info = {
				...k.info,
				name: device.name
			};
		} else {
			k = {
				device,
				info: {
					id: device.id,
					name: device.name ?? void 0,
					seen: false
				}
			};
			this.#known.set(device.id, k);
		}
		if (this.#scanning) this.#watch(k);
		this.#emit(k.info);
		return k;
	}
	#emit(d) {
		for (const l of this.#onDevice) try {
			l(d);
		} catch {}
	}
	devices() {
		return [...this.#known.values()].map((k) => k.info);
	}
	connected(id) {
		return !!this.#known.get(id)?.conn?.open;
	}
	onDevice(listener) {
		this.#onDevice.add(listener);
		return () => this.#onDevice.delete(listener);
	}
	onRemove(listener) {
		this.#onRemove.add(listener);
		return () => this.#onRemove.delete(listener);
	}
	scan(on) {
		if (on === this.#scanning) return;
		this.#scanning = on;
		for (const k of this.#known.values()) if (on) this.#watch(k);
		else {
			this.#unwatch(k);
			k.info = {
				...k.info,
				seen: false
			};
		}
	}
	#watch(k) {
		const dev = k.device;
		if (k.watch || !dev.watchAdvertisements) return;
		const ac = new AbortController();
		k.watch = ac;
		k.onAdvert = (e) => this.#advert(k, e);
		dev.addEventListener("advertisementreceived", k.onAdvert);
		dev.watchAdvertisements({ signal: ac.signal }).catch((e) => {
			if (ac.signal.aborted || e?.name === "AbortError") return;
			if (!this.#watchWarned) this.#log(`[bluetooth] watchAdvertisements(): ${e?.message ?? e} (devices are reported without their advertisements)`);
			this.#watchWarned = true;
			if (k.watch === ac) this.#unwatch(k);
		});
	}
	#unwatch(k) {
		k.watch?.abort();
		k.watch = void 0;
		if (k.onAdvert) k.device.removeEventListener("advertisementreceived", k.onAdvert);
		k.onAdvert = void 0;
	}
	#advert(k, e) {
		if (!this.#scanning || this.#known.get(k.info.id) !== k) return;
		const uuids = (e.uuids ?? []).map(uuidOf).filter((u) => !!u);
		const info = {
			...k.info,
			seen: true,
			uuids: uuids.length ? uuids : k.info.uuids
		};
		const name = e.name ?? e.device?.name;
		if (name) info.name = name;
		if (typeof e.rssi === "number") info.rssi = e.rssi;
		if (typeof e.txPower === "number") info.txPower = e.txPower;
		if (e.manufacturerData?.size) info.manufacturerData = new Map([...e.manufacturerData].map(([id, v]) => [id, copy(v)]));
		if (e.serviceData?.size) {
			const sd = /* @__PURE__ */ new Map();
			for (const [u, v] of e.serviceData) {
				const c = uuidOf(u);
				if (c) sd.set(c, copy(v));
			}
			info.serviceData = sd;
		}
		k.info = info;
		this.#emit(info);
	}
	async forget(id) {
		const k = this.#known.get(id);
		if (!k) return;
		this.#unwatch(k);
		k.conn?.end(true);
		this.#known.delete(id);
		for (const l of this.#onRemove) try {
			l(id);
		} catch {}
		try {
			await k.device.forget?.();
		} catch (e) {
			this.#log(`[bluetooth] forget(): ${e?.message ?? e}`);
		}
	}
	async connect(id) {
		const k = this.#known.get(id);
		if (!k) throw new GattError("failed", `no device ${id}`);
		const gatt = k.device.gatt;
		if (!gatt) throw new GattError("not-supported", "the device has no GATT server");
		let server;
		try {
			server = await gatt.connect();
		} catch (e) {
			throw gattErrorFromDom(e, "other");
		}
		if (this.#known.get(id) !== k) {
			try {
				gatt.disconnect();
			} catch {}
			throw new GattError("failed", "the device was forgotten");
		}
		k.conn?.end(true);
		const conn = new WebGattConnection(k.device, server, () => {
			if (k.conn === conn) k.conn = void 0;
		});
		k.conn = conn;
		return conn;
	}
};
var WebGattConnection = class {
	open = true;
	#device;
	#server;
	#done;
	#svcs = [];
	#notify = /* @__PURE__ */ new Set();
	#disc = /* @__PURE__ */ new Set();
	#subscribed = /* @__PURE__ */ new Set();
	#reading = /* @__PURE__ */ new Map();
	#off = [];
	constructor(device, server, done) {
		this.#device = device;
		this.#server = server;
		this.#done = done;
		const lost = () => this.end(true);
		device.addEventListener("gattserverdisconnected", lost);
		this.#off.push(() => device.removeEventListener("gattserverdisconnected", lost));
	}
	async #op(op, run) {
		if (!this.open) throw new GattError("disconnected", "GATT Server is disconnected");
		try {
			return await run();
		} catch (e) {
			if (!this.open) throw new GattError("disconnected", "GATT Server is disconnected");
			throw gattErrorFromDom(e, op);
		}
	}
	#char(path) {
		const c = this.#svcs[path.service]?.chars[path.char];
		if (!c) throw new GattError("failed", "no such characteristic");
		return c;
	}
	#desc(path) {
		const d = this.#svcs[path.service]?.descs[path.char]?.[path.desc ?? -1];
		if (!d) throw new GattError("failed", "no such descriptor");
		return d;
	}
	discover() {
		return this.#op("other", async () => {
			const primaries = await this.#server.getPrimaryServices().catch((e) => {
				if (notFound(e)) return [];
				throw e;
			});
			const svcs = [];
			const index = /* @__PURE__ */ new Map();
			const queue = [...primaries];
			const includes = [];
			for (const s of primaries) index.set(s, index.size);
			for (let i = 0; i < queue.length; i++) {
				const service = queue[i];
				const chars = await service.getCharacteristics().catch((e) => {
					if (notFound(e)) return [];
					throw e;
				});
				const descs = [];
				for (const c of chars) descs.push(await c.getDescriptors().catch((e) => {
					if (notFound(e)) return [];
					throw e;
				}));
				let inc = [];
				if (service.getIncludedServices) try {
					inc = await service.getIncludedServices();
				} catch {}
				for (const s of inc) {
					if (index.has(s)) continue;
					const byUuid = queue.findIndex((q) => q.uuid === s.uuid);
					if (byUuid >= 0) index.set(s, byUuid);
					else {
						index.set(s, queue.length);
						queue.push(s);
					}
				}
				svcs.push({
					service,
					chars,
					descs
				});
				includes.push(inc);
			}
			if (!this.open) throw new GattError("disconnected", "GATT Server is disconnected");
			this.#listen(svcs);
			return svcs.map((s, i) => {
				const out = {
					uuid: uuidOf(s.service.uuid) ?? s.service.uuid,
					primary: s.service.isPrimary ?? true,
					characteristics: s.chars.map((c, j) => ({
						uuid: uuidOf(c.uuid) ?? c.uuid,
						properties: propertyBits(c.properties),
						descriptors: s.descs[j].map((d) => ({ uuid: uuidOf(d.uuid) ?? d.uuid }))
					}))
				};
				const inc = includes[i].map((x) => index.get(x)).filter((n) => n !== void 0 && n !== i);
				if (inc.length) out.includes = inc;
				return out;
			});
		});
	}
	#listen(svcs) {
		for (const s of this.#svcs) for (const c of s.chars) this.#subscribed.delete(c);
		this.#svcs = svcs;
		svcs.forEach((s, si) => s.chars.forEach((c, ci) => {
			const path = {
				service: si,
				char: ci
			};
			const on = () => {
				const v = c.value;
				if (!v || !this.open) return;
				const bytes = copy(v);
				const held = this.#reading.get(c);
				if (held) held.push(bytes);
				else if (this.#subscribed.has(c)) this.#emit(path, bytes);
			};
			c.addEventListener("characteristicvaluechanged", on);
			this.#off.push(() => c.removeEventListener("characteristicvaluechanged", on));
		}));
	}
	#emit(path, value) {
		for (const l of this.#notify) try {
			l(path, value.slice());
		} catch {}
	}
	read(path) {
		return this.#op("read", async () => {
			if (path.desc !== void 0) return copy(await this.#desc(path).readValue());
			const c = this.#char(path);
			this.#reading.set(c, []);
			let value;
			try {
				value = copy(await c.readValue());
				return value;
			} finally {
				const held = this.#reading.get(c) ?? [];
				this.#reading.delete(c);
				let skipped = false;
				for (const v of held) if (!skipped && value && same(v, value)) skipped = true;
				else if (this.#subscribed.has(c) && this.open) this.#emit({
					service: path.service,
					char: path.char
				}, v);
			}
		});
	}
	write(path, value, withResponse) {
		return this.#op("write", async () => {
			const data = value.slice();
			if (path.desc !== void 0) return this.#desc(path).writeValue(data);
			const c = this.#char(path);
			const w = withResponse ? c.writeValueWithResponse ?? c.writeValue : c.writeValueWithoutResponse ?? c.writeValue;
			if (!w) throw new GattError("not-supported", "the browser cannot write characteristics");
			await w.call(c, data);
		});
	}
	subscribe(path, on) {
		return this.#op("other", async () => {
			const c = this.#char(path);
			if (on) {
				await c.startNotifications();
				this.#subscribed.add(c);
			} else {
				this.#subscribed.delete(c);
				await c.stopNotifications();
			}
		});
	}
	onNotify(listener) {
		this.#notify.add(listener);
		return () => this.#notify.delete(listener);
	}
	onDisconnect(listener) {
		this.#disc.add(listener);
		return () => this.#disc.delete(listener);
	}
	end(remote) {
		if (!this.open) return;
		this.open = false;
		for (const off of this.#off) try {
			off();
		} catch {}
		this.#off = [];
		this.#subscribed.clear();
		this.#reading.clear();
		this.#done();
		if (remote) for (const l of this.#disc) try {
			l();
		} catch {}
		this.#disc.clear();
		this.#notify.clear();
	}
	disconnect() {
		if (!this.open) return;
		this.end(false);
		try {
			this.#device.gatt?.disconnect();
		} catch {}
	}
};
function webUsb() {
	return globalThis.navigator?.usb ?? void 0;
}
function webUsbBlocker() {
	const g = globalThis;
	if (g.isSecureContext === false) return "WebUSB needs a secure context (https, or http://localhost)";
	if (!webUsb()) return "this browser has no WebUSB (Chrome, Edge and other Chromium-based browsers have it)";
	const policy = g.document?.permissionsPolicy ?? g.document?.featurePolicy;
	try {
		if (policy && !policy.allowsFeature("usb")) return "the page's permissions policy does not allow usb";
	} catch {}
}
const hex = (n) => n.toString(16).padStart(4, "0");
function versionOf(d) {
	return d.deviceVersionMajor === void 0 ? void 0 : `${d.deviceVersionMajor}.${d.deviceVersionMinor ?? 0}.${d.deviceVersionSubminor ?? 0}`;
}
function webUsbKey(d) {
	return {
		vendorId: d.vendorId,
		productId: d.productId,
		serialNumber: d.serialNumber ?? void 0,
		manufacturerName: d.manufacturerName ?? void 0,
		productName: d.productName ?? void 0,
		deviceVersion: versionOf(d)
	};
}
function sameKey(a, b) {
	return a.vendorId === b.vendorId && a.productId === b.productId && a.serialNumber === b.serialNumber && a.manufacturerName === b.manufacturerName && a.productName === b.productName && a.deviceVersion === b.deviceVersion;
}
function usbDeviceLabel(d) {
	return `USB ${hex(d.vendorId)}:${hex(d.productId)}${d.productName ? ` ${d.productName}` : ""}`;
}
const view = (v) => v ? new Uint8Array(v.buffer, v.byteOffset, v.byteLength) : void 0;
const status = (s) => s === "stall" || s === "babble" ? s : "ok";
const source = (d) => d.buffer instanceof ArrayBuffer ? d : d.slice();
var WebUsbBackend = class {
	device;
	info;
	constructor(device) {
		this.device = device;
		this.info = {
			vendorId: device.vendorId,
			productId: device.productId,
			serialNumber: device.serialNumber ?? void 0,
			manufacturerName: device.manufacturerName ?? void 0,
			productName: device.productName ?? void 0,
			label: usbDeviceLabel(device)
		};
	}
	async open() {
		if (!this.device.opened) await this.device.open();
	}
	async close() {
		if (this.device.opened) await this.device.close();
	}
	reset() {
		return this.device.reset();
	}
	async selectConfiguration(value) {
		if (this.device.configuration?.configurationValue !== value) await this.device.selectConfiguration(value);
	}
	claimInterface(n) {
		return this.device.claimInterface(n);
	}
	releaseInterface(n) {
		return this.device.releaseInterface(n);
	}
	selectAlternateInterface(n, alt) {
		return this.device.selectAlternateInterface(n, alt);
	}
	clearHalt(direction, endpoint) {
		return this.device.clearHalt(direction, endpoint);
	}
	async controlTransferIn(setup, length) {
		const r = await this.device.controlTransferIn(setup, length);
		return {
			status: status(r.status),
			data: view(r.data)
		};
	}
	async controlTransferOut(setup, data) {
		const r = await (data?.length ? this.device.controlTransferOut(setup, source(data)) : this.device.controlTransferOut(setup));
		return {
			status: status(r.status),
			bytesWritten: r.bytesWritten
		};
	}
	async transferIn(endpoint, length) {
		const r = await this.device.transferIn(endpoint, length);
		return {
			status: status(r.status),
			data: view(r.data)
		};
	}
	async transferOut(endpoint, data) {
		const r = await this.device.transferOut(endpoint, source(data));
		return {
			status: status(r.status),
			bytesWritten: r.bytesWritten
		};
	}
	async isochronousTransferIn(endpoint, packetLengths) {
		return { packets: (await this.device.isochronousTransferIn(endpoint, packetLengths)).packets.map((p) => ({
			status: status(p.status),
			data: view(p.data)
		})) };
	}
	async isochronousTransferOut(endpoint, data, packetLengths) {
		return { packets: (await this.device.isochronousTransferOut(endpoint, source(data), packetLengths)).packets.map((p) => ({
			status: status(p.status),
			bytesWritten: p.bytesWritten
		})) };
	}
	listen(lost) {
		const usb = webUsb();
		if (!usb) return () => {};
		const on = (e) => {
			if (e.device === this.device) lost();
		};
		usb.addEventListener("disconnect", on);
		return () => usb.removeEventListener("disconnect", on);
	}
	async workerKey() {
		const usb = webUsb();
		if (!usb) return void 0;
		const key = webUsbKey(this.device);
		return (await usb.getDevices()).filter((d) => sameKey(webUsbKey(d), key)).length === 1 ? key : void 0;
	}
};
function webUsbBackend(device) {
	return new WebUsbBackend(device);
}
async function openWebUsbByKey(key) {
	const usb = webUsb();
	if (!usb) return void 0;
	const same = (await usb.getDevices()).filter((d) => sameKey(webUsbKey(d), key));
	return same.length === 1 ? new WebUsbBackend(same[0]) : void 0;
}
const bundledKernelUrl = new URL("./unkernel.wasm", import.meta.url);
const bundledGlUrl = new URL("./virgl.mjs", import.meta.url);
const bundledGlWasmUrl = new URL("./virgl.wasm", import.meta.url);
const bundledVkShaderUrl = new URL("./kwvk-naga.wasm", import.meta.url);
const platform = webPlatform(bundledKernelUrl, {
	module: bundledGlUrl,
	wasm: bundledGlWasmUrl
}, {
	shaderWasm: bundledVkShaderUrl,
	load: async () => {
		const [host, shader] = await Promise.all([import("./_chunks/vk-host.mjs"), import("./_chunks/vk-shader.mjs")]);
		return {
			VkRenderer: host.VkRenderer,
			loadVkShader: shader.loadVkShader
		};
	}
});
function createKernel(opts = {}) {
	return createKernelOn(platform, opts);
}
export { ABS_MAX, ABS_X, ABS_Y, ANSI, ATT_MTU, BTN_LEFT, BTN_MIDDLE, BTN_RIGHT, BT_RX_WINDOW, BT_TX_WINDOW, BaseDisk, BluetoothDevice, BluetoothHost, BootError, CAMERA_CODECS, CAMERA_FOURCC_H264, CAMERA_FOURCC_I420, CAMERA_FOURCC_NV12, CAMERA_FOURCC_YUYV, CAMERA_MAX_FRAME_BYTES, CAPTURE_MAX_S, CAPTURE_TARGET_S, CHUNK_CLOCK, CHUNK_QUEUE_BYTES, CHUNK_QUEUE_MAX, CMD_PORT, CameraChunkQueue, CameraFrameStore, CameraFramesReader, CameraFramesWriter, CameraHost, ChunkGate, ChunkRingReader, ChunkRingWriter, CommandError, ConsoleRouter, CowDisk, DATA_DISK_FENCE, DATA_DISK_NAME, DATA_DISK_VERSION, DEFAULT_DISPLAY_SIZE, DEFAULT_MEMORY_FALLBACK_MIB, DEVICE_SPEC_VERSION, DOM_CODE_TO_LINUX, DataDiskSpaceError, Deframer, DiskInUseError, DisplayHost, DistroDisk, EV_ABS, EV_KEY, EV_REL, EV_SYN, FAKE_LOOPBACK_CHAR, FAKE_LOOPBACK_SERVICE, FOURCC_ARGB8888, FOURCC_XRGB8888, FS_DEFAULT_OWNER, F_DISCARD, F_FLUSH, F_RO, F_WRITE_ZEROES, FakeGattCentral, FakeSerialBackend, FakeUsbBackend, FlushTracker, FsError, GATT_PROP_BROADCAST, GATT_PROP_EXTENDED, GATT_PROP_INDICATE, GATT_PROP_NOTIFY, GATT_PROP_READ, GATT_PROP_SIGNED_WRITE, GATT_PROP_WRITE, GATT_PROP_WRITE_NO_RESPONSE, GL_FORWARDER, GL_PORT, GattError, GlHost, H264Pattern, H264_PROFILES, H4Framer, H4StreamController, HOLD_CLOCK_LAG_MS, HTTP_MAX_HEADER_BYTES, HttpBase, IMPORTANT, INPUT_KEYBOARD, INPUT_MOUSE, INPUT_TABLET, IRQ_BT, IRQ_SERIAL, IRQ_SYNC, IRQ_USB, IdbStore, InputHost, JitHost, KSTAMP, KWSPARSE_MAGIC, Kernel, KernelInstance, MAX_CPUS, MUX, MemoryFs, MountError, NetStack, OPFS_EXTENT, OpfsDisk, OpfsUnavailableError, PROFILE_ANON, PROFILE_UNKNOWN, PtyError, REL_WHEEL, REL_X, REL_Y, RemoteTunnel, SCAN_REPEAT_MS, SERIAL_MAX_PORTS, SHM_PAGE_SIZE, SNAPSHOT_COMMIT_TIMEOUT_MS, SOUND_FORMAT_S16_LE, SOUND_FORMAT_U8, SerialDevice, SerialHost, ShmClient, ShmDevice, ShmError, ShmInPlace, ShmShareServer, SnapshotCommitError, SoundHost, SoundInQueue, SoundInRingReader, SoundInRingWriter, SoundRingReader, SoundRingWriter, SparseBase, StreamHost, TTY_DETACH_TIMEOUT, TTY_FEATURE_CONNECT, TTY_FEATURE_DETACH, TTY_FEATURE_PIPES, TTY_FEATURE_USER, TTY_PORT, TTY_SIGNALS, TTY_VERSION, TUNNEL_MTU, TtyFrameParser, USB_DEFAULT_PORTS, USB_MAX_PORTS, USB_PROTECTED_CLASSES, UsbDevice, UsbHost, VA_PORT, VK_PORT, VSOCK_GUEST_CID, VSOCK_HEADER_SIZE, VSOCK_HOST_CID, VaHost, VirtualLeController, VkHost, VsockDevice, VsockError, VsockHost, WASI_EXEC_PORT, WEB_BLUETOOTH_BLOCKLIST, WEB_BLUETOOTH_SERVICES, WebBluetoothCentral, WebSerialBackend, WebUsbBackend, WorkerKernel, ZERO_BLOCK, ZeroBase, advertisingData, attachPty, autoMemoryMiB, avccToAnnexB, blackFrame, bundledBoot, bundledGlUrl, bundledGlWasmUrl, bundledKernelUrl, bundledVkShaderUrl, cameraCompressed, cameraFourcc, cameraFrameBytes, cameraInitBits, cameraPixelFormat, canonicalUuid, checkJspi, checkSupport, clearMovedDataDisk, connectGuest, convertPcm, createAudioIn, createAudioOut, createCamera, createCameraFrames, createChunkRing, createKernel, createSoundInRing, createSoundRing, createTailscaleClient, dataDiskInfo, dataDiskStore, decodeKwsparse, decodeSerialConfig, decodeSnapshot, decodeVsockHeader, deriveSpeed, deviceAddress, domButtonToLinux, domCodeToLinux, download, encodeKwsparse, encodeSerialConfig, encodeSnapshot, encodeTtyAttach, encodeTtyFrame, encodeTtyOpen, encodeTtyResize, encodeVsockPacket, execSubprocess, fakeDemoPeripheral, fenceDataDisk, fetchOver, fetchRoutes, filterConfig, floatToPcm, formatAddress, formatProfile, frame, frameToPpm, gattErrorFromDom, gunzipIfNeeded, gzipBlob, h264Codec, h264Level, h4Length, importDataDisk, inlineShm, ip4, ip4str, isDiskSpec, isMobile, isNetSpec, isZeroBlock, jitFma, jitSimd, jitTail, jitWideMul, kwsparseHeader, loadBytes, loadKernelModule, loadTailscale, migrateDataDisk, moduleIsMemory64, nalTypes, nalUnits, openDataDisk, openDistroDisk, openHttpDisk, openWebUsbByKey, opfsAvailable, opfsBlocker, opfsDiskBlocker, parameterSets, parseAddress, parseConfig, patternSource, pcmToFloat32, policyBackend, probeDistro, randomControllerAddress, readDistroHeader, readKwsparse, requestUserMedia, resetDataDisk, resetHttpDisk, rgbaToI420, rgbaToNv12, rgbaToYuyv, serialPortLabel, serveWasiPrograms, sharedMemoryAvailable, shortUuid, snapshotCpuMismatch, snapshotDeviceMismatch, snapshotDiskMismatch, spawnPty, spawnSubprocess, stopUserMedia, symbolizeProfile, testPattern, usbDeviceLabel, wavHeader, webBluetooth, webBluetoothAvailable, webBluetoothBlocker, webCpuBlocker, webSerial, webSerialBackend, webSerialBlocker, webUsb, webUsbBackend, webUsbBlocker, webUsbKey, wispBackend, withParameterSets, xrgbToRgba, yuv420To };
