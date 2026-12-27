// Enregistre la musique sans haut-parleur et mesure le niveau. Usage : node tools/son.mjs [dossier]
import {createRequire} from 'module';import fs from 'fs';const {chromium}=createRequire('/')('playwright');
const dir=process.argv[2]||'/tmp',b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(new URL('../dist/index.html?test=1',import.meta.url).href);await p.waitForTimeout(2000);
for(const [n,w,boss] of [['foret',0,false],['volcan-boss',4,true],['mine',5,true]]){
 const r=await p.evaluate(async([w,boss])=>{const R=44100,d=60/(boss?126:100)/2,L=d*16*8+1.5,off=new OfflineAudioContext(1,Math.ceil(L*R),R);T.A.ctx=null;const C=window.AudioContext;window.AudioContext=function(){return off};off.resume=async()=>{};T.audioOn();window.AudioContext=C;
  for(let i=0;i<128;i++)T.musicStep(i,.05+i*d,d,w,boss);const x=(await off.startRendering()).getChannelData(0);T.A.ctx=null;let pk=0,s=0;for(const v of x){pk=Math.max(pk,Math.abs(v));s+=v*v}
  const o=new Int16Array(x.length);for(let i=0;i<x.length;i++)o[i]=Math.max(-1,Math.min(1,x[i]))*32767;let q='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=32768)q+=String.fromCharCode(...u.subarray(i,i+32768));return {pk,rms:20*Math.log10(Math.sqrt(s/x.length)),b:btoa(q)}},[w,boss]);
 const pcm=Buffer.from(r.b,'base64'),h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+pcm.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(44100,24);h.writeUInt32LE(88200,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);
 fs.writeFileSync(`${dir}/musique-${n}.wav`,Buffer.concat([h,pcm]));console.log(n,'crête',r.pk.toFixed(2),'niveau',r.rms.toFixed(1)+' dB');
}
console.log(errs);await b.close();
