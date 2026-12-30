// Fait défiler le décor à vitesse constante et garde 24 images, puis tools/flot.py mesure le mouvement de chaque morceau.
// Usage : mkdir -p /tmp/defile ; node tools/defile.mjs $PWD/dist gl|2d /tmp/defile/nom 2|1 [monde] ; python3 tools/flot.py nom 2|1
import {createRequire} from 'node:module';import {writeFileSync} from 'node:fs';import {spawn} from 'node:child_process';const {chromium}=createRequire('/')('playwright');
const [,,dir,mot,out,dpr='2',sol='0']=process.argv;const port=8100+Math.floor(Math.random()*800),sv=spawn('python3',['-m','http.server',String(port),'-d',dir],{stdio:'ignore'});await new Promise(r=>setTimeout(r,900));
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:440,height:956},deviceScaleFactor:+dpr});// SAFARI=1 : imite l'arrondi de Safari sur la place donnée à drawImage
if(process.env.SAFARI)await p.addInitScript(()=>{const P=CanvasRenderingContext2D.prototype,O=P.drawImage;P.drawImage=function(i,...m){const t=this.getTransform(),a=Math.hypot(t.a,t.b),d=Math.hypot(t.c,t.d),k=m.length>4?4:0,r=(v,s)=>Math.round(v*s)/s;if(m.length===2)m.push(i.width,i.height);const x=r(m[k],a),y=r(m[k+1],d),X=r(m[k]+m[k+2],a),Y=r(m[k+1]+m[k+3],d);m[k]=x;m[k+1]=y;m[k+2]=X-x||1/a;m[k+3]=Y-y||1/d;return O.call(this,i,...m)}});
p.on('pageerror',e=>console.log(e.message));
await p.goto(`http://localhost:${port}/index.html?test=1`);await p.waitForSelector('#boot',{state:'detached',timeout:60000});
await p.evaluate(([m,s])=>{T.moteur(m);T.resize();T.S.s=T.S.max=s*5;T.startStage()},[mot,+sol]);await p.waitForTimeout(5000);
const r=await p.evaluate(async ([n,C0])=>{const {G,R}=T,F=[];window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,200));R.amb=[];G.pandas.length=0;G.pets=[];
  const tr=G.trees.slice();for(let i=0;i<n;i++){G.cam=C0+i*2.3;G.trees=i<n?tr.map((t,j)=>(t.u=1000+j*37,t.v=t.v,t)):[];R.amb.forEach(a=>a.x=-999);T.render(0);const c=document.querySelector('#c');const k=document.createElement('canvas');k.width=c.width;k.height=c.height;k.getContext('2d').drawImage(c,0,0);F.push(k.toDataURL('image/png').slice(22))}return [R.moteur,R.k*R.dpr*T.Z,F]},[24,+(process.env.C0||1080)]);
console.log(r[0],r[1]);r[2].forEach((f,i)=>writeFileSync(`${out}_${String(i).padStart(2,'0')}.png`,Buffer.from(f,'base64')));await b.close();sv.kill();
