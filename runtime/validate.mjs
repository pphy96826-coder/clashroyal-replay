// The drawing runtime and the independent WASM simulator must agree before mux.
import {check, digest} from './boot.mjs'
const utf8=new TextDecoder('utf-8',{fatal:true})
const view=raw=>new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
const chars=(d,i,n)=>String.fromCharCode(...d.subarray(i,i+n))
const crcTable=Uint32Array.from({length:256},(_,i)=>{
 for(let j=0;j<8;j++)i=(i>>>1)^((i&1)?0xedb88320:0)
 return i>>>0
})
function crc32(data){
 let c=0xffffffff
 for(let i=0;i<data.length;i++)c=crcTable[(c^data[i])&255]^(c>>>8)
 return (c^0xffffffff)>>>0
}
export class StateDifference extends Error {
 constructor(field,tick){
   super('渲染与战斗计算在第 '+tick+' 刻出现差异（'+field+'）')
   this.field=field;this.tick=tick
 }
}
function compare(a,b,field,tick){
 if(a===b&&a!==undefined)return
 if(Array.isArray(a)&&Array.isArray(b)&&a.length===b.length){
   for(let i=0;i<a.length;i++)compare(a[i],b[i],field,tick)
   return
 }
 throw new StateDifference(field,tick)
}
const playerFields=['elixir','hand','queue','progress','forms','abilities']
const handFields=['slot','card','cost','parameter','form_card']
function verifyFrame(a,b,t){
 check(b&&b.build===172612006&&b.schema==='native-battle-basic.v1'&&b.tick===t&&a.tick===t,'原生时钟或数据版本不符')
 check((b.finished===0||b.finished===1)&&a.finished===(b.finished===1),'终局标记不符 @'+t)
 for(const key of ['winner','objects','units'])compare(a[key],b[key],key,t)
 check(a.native_players.length===2&&b.players.length===2,'对战双方信息不足')
 for(let i=0;i<2;i++){
   const x=a.native_players[i], y=b.players[i]
   for(const key of playerFields)compare(x[key],y[key],key,t)
   for(const key of ['spent','leaked'])compare(x[key],y.elixir_stats[key],key,t)
   compare(x.hand_info,y.hand_info.map(h=>handFields.map(k=>h[k])),'hand_info',t)
 }
 check(b.towers.length===6,'缺少防御塔状态')
 for(let i=0;i<6;i++){
   const z=b.towers[i],oid=5000000+i
   check(z.object===oid&&z.side===Math.floor(i/3)&&z.king===(i%3===0),'塔位不一致')
   const live=a.objects.find(o=>o[0]===oid)
   const death=z.destructor_seen===true&&Number.isInteger(z.death_hp)&&z.death_hp<=0
   const gone=death&&((z.present===false&&z.hp===0&&z.evidence==='destroyed')||
     (z.present===true&&z.hp===null&&z.evidence==='unknown'))
   if(live){
     check(!gone&&z.present===true&&z.evidence==='alive'&&z.id===live[1]&&z.hp===live[6]&&z.max_hp===live[7],
        '原生塔血证据不一致 @'+t)
   }else check(gone&&(a.removed_crowns&(1<<i)),'缺少防御塔摧毁证据 @'+t)
 }
}
export async function stateCheck({states,frames:n,origin,end},frames,rawCheck){
 check(states instanceof Uint8Array&&states.length<=128*1024*1024&&Number.isInteger(n)&&
   n>=1&&n<=8000&&frames.length===n+1&&frames[n].finished,'状态流大小、终局或长度不符')
 const d=view(states)
 let i=0,seq=0,done=null
 while(i<states.length){
   check(!done&&i+24<=states.length&&chars(states,i,8)==='RSTATE1\n','原生状态头不完整')
   const kind=d.getUint32(i+8,true),k=d.getUint32(i+12,true),len=d.getUint32(i+16,true),crc=d.getUint32(i+20,true)
   i+=24
   check(k===seq&&(kind===1||kind===2)&&len>0&&len<=1048576&&i+len<=states.length,'原生状态顺序或大小错误')
   const data=states.subarray(i,i+len)
   i+=len
   check(crc32(data)===crc,'原生状态校验和不符')
   const row=JSON.parse(utf8.decode(data))
   if(kind===1){
     check(k<=n,'多余的战斗状态')
     verifyFrame(frames[k],row,k)
     rawCheck?.(row,k)
     seq++
   }else{
     check(k===n+1&&Object.keys(row).length===5&&row.tick===n&&row.frames===n&&row.terminal===true&&
       row.audio_origin===origin&&row.audio_end===end&&Number.isSafeInteger(origin)&&origin>=0&&end-origin===n*2400,
       '原生状态终局或音画时钟不符')
     done=row
   }
 }
 check(done,'缺少原生终局')
 return {ticks:seq,terminal:done.tick,stateHash:await digest(states)}
}
export function soundCheck({audio,origin,end,frames}){
 check(audio instanceof Uint8Array&&audio.length>=44&&audio.length<=128*1024*1024&&
   chars(audio,0,4)==='RIFF'&&chars(audio,8,4)==='WAVE','缺少游戏原声')
 const d=view(audio)
 check(d.getUint32(4,true)===audio.length-8,'原声音轨长度不正确')
 let pcm,fmt=false,i=12
 while(i+8<=audio.length){
   const tag=chars(audio,i,4),len=d.getUint32(i+4,true)
   i+=8;check(i+len<=audio.length,'原声音轨截断')
   if(tag==='fmt '){
     check(!fmt&&len>=16&&d.getUint16(i,true)===1&&d.getUint16(i+2,true)===2&&
       d.getUint32(i+4,true)===48000&&d.getUint32(i+8,true)===192000&&d.getUint16(i+12,true)===4&&
       d.getUint16(i+14,true)===16,'原声采样格式异常')
     fmt=true
   }else if(tag==='data'){
     check(!pcm&&len%4===0,'重复或无效的原声音轨')
     pcm=audio.subarray(i,i+len)
   }
   i+=len+(len&1)
 }
 check(i===audio.length&&fmt&&pcm&&Number.isSafeInteger(origin)&&origin>=0&&Number.isSafeInteger(end)&&
   end>origin&&end-origin===frames*2400&&end<=pcm.length/4&&pcm.length/4-end<=1920,'原声音画区间异常')
 const samples=pcm.subarray(origin*4,end*4)
 const s=view(samples)
 let peak=0,sum=0
 for(let j=0;j<samples.length;j+=2){
   const v=s.getInt16(j,true)
   peak=Math.max(peak,Math.abs(v));sum+=v*v
 }
 check(sum>0&&peak>0,'未收到有效的游戏原声')
 return {pcm:samples,levels:{peak:peak/32768,rms:Math.sqrt(sum/(samples.length/2))/32768,tail:pcm.length/4-end}}
}
