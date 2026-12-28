// Sort les anciens dessins (icônes, compagnons, plats, décors) en PNG, à passer ensuite dans pate.py
// node art/icones.mjs /tmp/v18.html : la page de la version 0.18, qui contient tous les dessins d'origine
import {createRequire} from 'module';import {readFileSync,writeFileSync} from 'node:fs';const {chromium}=createRequire('/')('playwright');
let h=readFileSync(process.argv[2],'utf8');const z='\nboot();\n';if(h.split(z).length!==2)throw new Error('boot');h=h.replace(z,()=>`\nwindow.X={ICONS,petSVG,PETART,DISHART,STEAMER,DECOSVG,rich,defsOf,GRADS,CASTLE_SVG};\n`);writeFileSync('/tmp/x18.html',h);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:900,height:900}});await p.goto('file:///tmp/x18.html');await p.waitForTimeout(500);
await p.evaluate(()=>{document.body.innerHTML='<div id="z"></div>';document.documentElement.style.background=document.body.style.background='transparent';document.body.style.cssText='background:transparent;display:block;position:static';const l=[];
 for(const k in X.ICONS)l.push(['i_'+k,[-38,-38,76,76],1,X.ICONS[k],3.4]);X.PETART.forEach((f,i)=>l.push(['pet'+i,[-86,-112,172,124],.62,f(),2.2]));X.DISHART.forEach((f,i)=>l.push(['d'+i,[-70,-64,140,120],1,f(),2.2]));l.push(['steamer',[-72,-42,144,96],1,X.STEAMER.replace(/^<svg[^>]*>|<\/svg>$/g,''),2.2]);for(const k in X.DECOSVG)l.push(['dc_'+k,[-175,-300,350,350],.98,X.DECOSVG[k](),1.6]);window.L=l});
const n=await p.evaluate(()=>L.length);
for(let i=0;i<n;i++){const [k,v,s,w,hh]=await p.evaluate(i=>{const [k,v,s,a,q]=L[i],w=Math.round(v[2]*q),h=Math.round(v[3]*q),t=X.rich(a);document.querySelector('#z').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.join(' ')}" width="${w}" height="${h}" style="position:absolute;left:0;top:0">${X.defsOf(t)}${t}</svg>`;return [k,v,s,w,h]},i);
 await p.screenshot({path:`/home/user/raw/svg_${k}.png`,omitBackground:true,clip:{x:0,y:0,width:w,height:hh}});writeFileSync(`/home/user/raw/${k}.json`,JSON.stringify({x:v[0]*s,y:v[1]*s,w:v[2]*s,h:v[3]*s}))}
console.log(n);await b.close();
