// Framed streams confined to the worker's virtual socket. No system TCP port.
import abi from './abi.mjs'
import {check} from './boot.mjs'
const AsyncOps=new Set(abi.allowed),AsyncScalars=new Set(abi.scalars)
const MAX=16*1024*1024, MAGIC=0x52474c31, EMPTY=new Uint8Array(0)
const view=bytes=>new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
function allowed(op,x,n){
 return AsyncOps.has(op)||(op===57&&n>1&&x[1]===1)||(op===56&&n>0&&AsyncScalars.has(x[0]))
}
function frameInt(data,o) {
 const hi=data.getUint32(o+4,true)
 return hi===0?data.getUint32(o,true):hi<0x200000?hi*4294967296+data.getUint32(o,true):data.getBigUint64(o,true)
}
export function formatReply(id,value=0,data=EMPTY){
 check(data instanceof Uint8Array&&data.length<=MAX,'reply size')
 check(typeof value==='bigint'||Number.isSafeInteger(value),'reply type')
 const r=new Uint8Array(24+data.length)
 const d=view(r)
 d.setUint32(0,MAGIC,true)
 d.setUint32(4,id,true)
 d.setUint32(12,data.length,true)
 d.setBigUint64(16,BigInt(value),true)
 r.set(data,24)
 return r
}
class Inbound {
 constructor(reader){this.reader=reader;this.data=EMPTY;this.start=0;this.size=0;this.traffic=0}
 async fill(n){
  const next=new Uint8Array(n)
  next.set(this.data.subarray(this.start,this.start+this.size))
  let copied=this.size
  this.start=0;this.size=0
  while(copied<n){
   const {done,value}=await this.reader.read()
   if(done){
    if(copied===0)return null
    throw Error('graphics truncated')
   }
   check(value?.byteLength>0,'empty transport packet')
   this.traffic+=value.byteLength
   const take=Math.min(n-copied,value.length)
   next.set(value.subarray(0,take),copied)
   copied+=take
   this.data=value;this.start=take;this.size=value.length-take
  }
  return next
 }
 take(n){
  if(!n)return EMPTY
  if(n>this.size)return this.fill(n)
  this.start+=n;this.size-=n
  return this.data.subarray(this.start-n,this.start)
 }
}
class NativeSound{
 constructor(){this.buffer=null;this.received=0;this.closed=false}
 send(op,args,blob){
  const k=args[0]
  check(!this.closed&&Number.isSafeInteger(k),'audio state')
  if(op===74){
   check(!this.buffer&&!blob.length&&k>=44&&k<=128*1024*1024,'audio header')
   this.buffer=new Uint8Array(k)
  }else if(op===75){
   check(this.buffer&&k===this.received&&blob.length>0&&blob.length<=1048576&&k+blob.length<=this.buffer.length,'audio chunk')
   this.buffer.set(blob,k);this.received+=blob.length
  }else{
   check(this.buffer&&!blob.length&&k===this.buffer.length&&this.received===k,'incomplete native audio')
   this.closed=true
  }
 }
}
export async function transport(connection,{gpu,onTrace=()=>{},onSwap,expected=8000}){
 const reader=connection.readable.getReader(),writer=connection.writable.getWriter()
 const rpc=new Inbound(reader),audio=new NativeSound()
 let id=0,swaps=0,frames=0,draws=0,origin=-1,end=-1,wait=0
 let op=0,x=[],n=0
 const hold=[]
 const started=performance.now()
 const metrics=()=>({id,swaps,frames,draws,origin,end,wait,traffic:rpc.traffic,ms:Math.round(performance.now()-started)})
 const last=()=>hold.slice(-8)
 try{
  for(;;){
   let header=rpc.take(88)
   if(header instanceof Promise)header=await header
   if(!header)break
   const d=view(header)
   const flags=d.getUint32(8,true)
   op=flags&0x7fffffff
   const async=(flags>>>31)===1
   const len=d.getUint32(16,true),argc=d.getUint32(20,true)
   check(d.getUint32(0,true)===MAGIC&&d.getUint32(4,true)===1&&
    d.getUint32(12,true)===++id&&id<=120000000&&op>=1&&op<=abi.names.length&&argc<=8&&len<=MAX,'graphics header')
   n=len
   x=[0,0,0,0,0,0,0,0]
   for(let j=0;j<argc;j++)x[j]=frameInt(d,24+j*8)
   check(!async||allowed(op,x,argc),'graphics sync')
   let blob=rpc.take(len)
   if(blob instanceof Promise)blob=await blob
   check(blob!==null,'missing graphics payload')
   if(hold.length===8)hold.shift()
   hold.push(op)
   if(id===1||id===10||id===100||id===1000||(!frames&&id%5000===0)||id%200000===0)onTrace({op:abi.names[op-1],...metrics()})
   let result
   if(op>=74&&op<=76)audio.send(op,x,blob)
   else if(op!==53){
    if(op===9){
     check(!len&&(argc===2||argc===6),'swap format')
     swaps++
     if(argc===6){
      if(!frames)origin=x[4]
      check(x[2]===++frames&&frames<=expected&&x[3]===frames&&Number.isSafeInteger(origin)&&origin>=0&&
       x[4]===origin+(frames-1)*2400&&x[5]===origin+frames*2400,'swap clock')
      end=x[5]
     }
    }
    if(op===45||op===65)draws++
    result=gpu.execute(op,x,blob)
    if(op===9&&argc===6){
      check(result?.value,'native swap')
      if(onSwap)await onSwap(metrics())
    }
   }
   if(!async){
    wait++
    await writer.write(formatReply(id,result?.value,result?.bytes))
   }
   if(op===53||audio.closed)break
  }
  check(audio.closed&&draws>0&&frames===expected,'incomplete graphics or audio')
  return {...metrics(),audio:audio.buffer}
 }catch(err){
  const detail=Object.assign(new Error(String(err.message||err).slice(0,288)),
    {context:{id,op:abi.names[op-1]||op,x:x.map(String),n,frames,swaps,last:last()}})
  onTrace({failure:detail.message,...detail.context})
  throw detail
 }finally{
  reader.releaseLock()
  writer.releaseLock()
 }
}
