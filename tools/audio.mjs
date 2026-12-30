// Vérifie les sons : tout se décode, chaque boucle se referme sans coupure, la musique suit le mode de jeu, le volume reste sain
import {createRequire} from 'node:module';import {createServer} from 'node:http';import {readFileSync,existsSync} from 'node:fs';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire('/')('playwright'),dist=fileURLToPath(new URL('../dist/',import.meta.url));
const srv=createServer((q,r)=>{const f=dist+(q.url.split('?')[0].slice(1)||'index.html');existsSync(f)?r.end(readFileSync(f)):r.writeHead(404).end()}).listen(0);await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),p=await b.newPage({viewport:{width:390,height:844}}),E=[];p.on('pageerror',e=>E.push(e.message));
await p.goto(`http://localhost:${srv.address().port}/?test=1`);await p.waitForFunction(()=>window.T,null,{timeout:8000}).catch(()=>{console.log('ERREUR',E);process.exit(1)});await p.waitForTimeout(800);
const R=await p.evaluate(async()=>{
  const {A,S,G}=T,w=t=>new Promise(r=>setTimeout(r,t)),R={};S.max=Math.max(S.max,30);S.tuto=9;T.audioOn();await w(1500);
  const src=T.sfx.toString(),used=[...new Set([...src.matchAll(/'((?:hurle|grogne|pop|bam|riz|bois|craque|boum|jeton|jade|gong|j_)\w*|tir|canon|fuite|feu|fusee|pieces|gemme|valide|goutte|non|magie|rugit|drone|coffre|metal|ressort|tissu)'/g)].map(m=>m[1]))].filter(k=>!['jade','boss','riz','hurle'].includes(k));
  R.decodes=Object.keys(A.buf).length+' sur '+Object.keys(T.SND).length;R.absents=used.filter(k=>!A.buf[k]);R.inutiles=Object.keys(T.SND).filter(k=>!used.includes(k));
  const an=A.ctx.createAnalyser();an.fftSize=32768;A.out.connect(an);const d=new Float32Array(32768),lvl=()=>{an.getFloatTimeDomainData(d);let s=0,m=0;for(const x of d){s+=x*x;m=Math.max(m,Math.abs(x))}return [+(20*Math.log10(Math.sqrt(s/d.length)+1e-9)).toFixed(1),+m.toFixed(2)]};
  R.boucles={};for(const n in T.MUS){const buf=await fetch('mus/'+n+'.mp3').then(r=>r.arrayBuffer()).then(x=>A.ctx.decodeAudioData(x)),x=buf.getChannelData(0),sr=buf.sampleRate,[d,l]=[T.MUS[n]].flat().length>1?T.MUS[n]:[0,T.MUS[n]],a=Math.round((.05+d)*sr),e=Math.round((.05+d+l)*sr);let q=0,z=0;for(let i=0;i<1800;i++){q+=(x[a+i]-x[e+i])**2;z+=x[a+i]**2}R.boucles[n]=+(Math.sqrt(q/(z+1e-9))*100).toFixed(0)}
  R.modes={};for(const [k,f] of Object.entries({aventure:()=>{S.s=1;T.startStage()},boss:()=>{S.s=4;T.startStage()},arene:()=>T.startArena(),raid:()=>{S.raidN=0;T.startRaid()},pagode:()=>T.startPagode(0),retour:()=>{S.s=6;T.startStage()}})){f();for(let i=0;i<30&&!(A.cur&&A.cur.n===T.track());i++)await w(100);await w(900);R.modes[k]=[A.cur&&A.cur.n,...lvl()]}
  S.opt.mus=false;T.volumes();T.startStage();await w(900);R.sfx={};for(const [k,o] of [['shot','sarbacane'],['shot','riz'],['cut'],['coin'],['ui'],['buy'],['no'],['merge'],['win'],['fail'],['boss'],['chest'],['boom',3],['boom',10],['hurle',0],['hurle',1],['hurle',2]]){G.mode='x';T.sfx(k,o);await w(260);R.sfx[k+(o||'')]=lvl()[1];await w(500)}
  return R});
console.log(JSON.stringify(R),E);await b.close();srv.close();
