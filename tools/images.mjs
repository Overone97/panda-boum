// Dessine les icônes de l'appli et l'image d'aperçu des liens à partir des images en pâte
import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';import {readFileSync} from 'node:fs';
const {chromium}=createRequire('/')('playwright'),root=fileURLToPath(new URL('..',import.meta.url)),b=await chromium.launch();
const im=k=>`data:image/webp;base64,${readFileSync(`${root}src/pate/${k}.webp`).toString('base64')}`,font=readFileSync(root+'src/lilita.woff2').toString('base64');
const shot=async(w,h,html,out)=>{const q=await b.newPage({viewport:{width:w,height:h}});await q.setContent(`<style>@font-face{font-family:Lilita;src:url(data:font/woff2;base64,${font})}*{margin:0;box-sizing:border-box}body{width:${w}px;height:${h}px;overflow:hidden;position:relative;font-family:Lilita;background:#6a9a3f}img{position:absolute}</style>${html}`);await q.evaluate(()=>Promise.all([document.fonts.load('40px Lilita'),...[...document.images].map(i=>i.decode())]));await q.screenshot({path:root+out,...(out.endsWith('jpg')?{type:'jpeg',quality:88}:{})});await q.close()};
const sol=(w,x,y)=>`<img src="${im('sol0')}" style="width:${w}px;left:${x}px;top:${y}px">`;
// Icône : tête entière rendue par « python art/autres.py icone », gardée dans art/icone.webp
const tete=`data:image/webp;base64,${readFileSync(root+'art/icone.webp').toString('base64')}`;
for(const [n,out] of [[180,'src/web/icons/icon-180.png'],[192,'src/web/icons/icon-192.png'],[512,'src/web/icons/icon-512.png'],[1024,'appli/ios/icone.png']])await shot(n,n,`${sol(n*3.4,-n*1.2,-n*4.35)}<img src="${tete}" style="width:${n*1.04}px;left:${-n*.03}px;bottom:${-n*.05}px">`,out);
const P=[['p_glouton',40,300],['p_chef',300,330],['p_samourai',590,330],['p_dragon',880,340]];
await shot(1200,630,`${sol(1800,-300,-2560)}${P.map(([k,x,h])=>`<img src="${im(k)}" style="height:${h}px;left:${x}px;bottom:30px">`).join('')}<div style="position:absolute;top:34px;width:100%;text-align:center;font-size:150px;line-height:1;color:#fff6e4;-webkit-text-stroke:20px #3a2418;paint-order:stroke fill">Bamboo Brigade</div><div style="position:absolute;top:186px;width:100%;text-align:center;font-size:58px;color:#ffd257;-webkit-text-stroke:12px #3a2418;paint-order:stroke fill">Idle Panda</div>`,'src/web/apercu.jpg');
await b.close();
