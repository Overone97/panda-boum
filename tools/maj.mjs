// Au retour dans le jeu, une version plus récente en ligne se charge toute seule, une fois, sans perdre la partie. Usage : node tools/maj.mjs (après site.mjs)
import {createRequire} from 'node:module';import {createServer} from 'node:http';import {readFileSync,existsSync} from 'node:fs';import {fileURLToPath} from 'node:url';import {extname} from 'node:path';
const {chromium}=createRequire('/')('playwright'),root=fileURLToPath(new URL('../docs/',import.meta.url));let v=JSON.parse(readFileSync(root+'version.json','utf8')).v,pages=0;
const M={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const s=createServer((q,r)=>{let f=q.url.split('?')[0];if(f==='/'){f='/index.html';pages++}if(f==='/version.json'){r.setHeader('content-type','application/json');return r.end(JSON.stringify({v}))}if(f==='/online-config.json')return r.writeHead(404).end();
  if(!existsSync(root+f))return r.writeHead(404).end();r.setHeader('content-type',M[extname(f)]||'application/octet-stream');r.end(readFileSync(root+f))}).listen(0);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}}),u=`http://localhost:${s.address().port}/?test=1`,errs=[];p.on('pageerror',e=>errs.push(e.message));
const back=async()=>{await p.evaluate(()=>{const h=x=>{Object.defineProperty(document,'hidden',{value:x,configurable:true});document.dispatchEvent(new Event('visibilitychange'))};h(true);h(false)});await p.waitForTimeout(2500);await p.waitForSelector('#boot',{state:'detached'})};
await p.goto(u);await p.waitForSelector('#boot',{state:'detached'});await p.evaluate(()=>{T.S.jade=4321;T.S.tuto=99});const o=[pages];
await back();o.push(pages);v='nouvelle';await p.reload();await p.waitForSelector('#boot',{state:'detached'});await back();o.push(pages,await p.evaluate(()=>T.S.jade));await back();o.push(pages);
const ok=o.join()==='1,1,3,4321,3'&&!errs.length;console.log(ok?'mise à jour : OK':'ÉCHEC',JSON.stringify(o),errs);await b.close();s.close();
