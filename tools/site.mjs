// Construit la page web publique dans docs/ (GitHub Pages) à partir de dist/index.html
import {readFileSync,writeFileSync,cpSync,rmSync} from 'node:fs';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url)),SITE='https://overone97.github.io/panda-boum/';
const DESC='Une bande de pandas, des bambous géants et des armes à fusionner. Défends le château et bats tes amis !';
const head=`<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-180.png">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="description" content="${DESC}">
<meta property="og:title" content="Bamboo Brigade : Idle Panda"><meta property="og:description" content="${DESC}"><meta property="og:type" content="website"><meta property="og:url" content="${SITE}"><meta property="og:image" content="${SITE}apercu.jpg"><meta name="twitter:card" content="summary_large_image">
</head>`;
const page=readFileSync(root+'dist/index.html','utf8'),BUILD=createHash('sha1').update(page).digest('hex').slice(0,10);
const html=page.replace('</head>',()=>`<script>window.BUILD='${BUILD}'</script>`+head).replace('</body></html>',()=>`<script>if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})</script></body></html>`);
rmSync(root+'docs/pate',{recursive:true,force:true});cpSync(root+'src/pate',root+'docs/pate',{recursive:true});cpSync(root+'src/web',root+'docs',{recursive:true});writeFileSync(root+'docs/index.html',html);writeFileSync(root+'docs/.nojekyll','');writeFileSync(root+'docs/version.json',JSON.stringify({v:BUILD}));
writeFileSync(root+'docs/sw.js',readFileSync(root+'src/web/sw.js','utf8').replace('@@VERSION@@',createHash('sha1').update(html).digest('hex').slice(0,10)));
console.log('docs/ prêt');
