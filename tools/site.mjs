// Construit la page web publique dans docs/ (GitHub Pages) à partir de dist/index.html
// Version des magasins, sans mode test : SORTIE=1 OUT=<dossier> node tools/site.mjs
import {readFileSync,writeFileSync,cpSync,rmSync} from 'node:fs';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url)),OUT=process.env.OUT?process.env.OUT.replace(/\/?$/,'/'):root+'docs/',SORTIE=process.env.SORTIE==='1',SITE='https://overone97.github.io/panda-boum/';
const DESC='Une bande de pandas, des bambous géants et des armes à fusionner. Défends le château et bats tes amis !';
const head=`<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-180.png">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="description" content="${DESC}">
<meta property="og:title" content="Bamboo Brigade : Idle Panda"><meta property="og:description" content="${DESC}"><meta property="og:type" content="website"><meta property="og:url" content="${SITE}"><meta property="og:image" content="${SITE}apercu.jpg"><meta name="twitter:card" content="summary_large_image">
</head>`;
const page=readFileSync(root+'dist/index.html','utf8'),BUILD=createHash('sha1').update(page).digest('hex').slice(0,10);
const html=page.replace('</head>',()=>`<script>window.BUILD='${BUILD}'${SORTIE?';window.SORTIE=true':''}</script>`+head).replace('</body></html>',()=>`<script>if('serviceWorker' in navigator&&!window.Capacitor&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})</script></body></html>`);
rmSync(OUT+'pate',{recursive:true,force:true});cpSync(root+'src/pate',OUT+'pate',{recursive:true});cpSync(root+'src/web',OUT,{recursive:true});writeFileSync(OUT+'index.html',html);writeFileSync(OUT+'.nojekyll','');writeFileSync(OUT+'version.json',JSON.stringify({v:BUILD}));
writeFileSync(OUT+'sw.js',readFileSync(root+'src/web/sw.js','utf8').replace('@@VERSION@@',createHash('sha1').update(html).digest('hex').slice(0,10)));
console.log((process.env.OUT||'docs/')+' prêt');
