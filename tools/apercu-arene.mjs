// Aperçu privé de l'Arène : une seule page, entraînement seulement, sans compte ni partie en ligne. node tools/apercu-arene.mjs <dossier>
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),out=process.argv[2]||'/tmp/apar',d=join(root,'dist'),PATE=JSON.parse(readFileSync(join(root,'src/js/01-carte.js'),'utf8').match(/PATE=(.*);/)[1]);
const VIDE='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',url=k=>/^(b_|dg_|m_|ov_|cite|sa_|salle)/.test(k)?VIDE:'data:image/webp;base64,'+readFileSync(join(d,'pate',k+'.webp')).toString('base64');
let h=readFileSync(join(d,'index.html'),'utf8').replace(/url\(pate\/(\w+)\.webp\?v=\w+\)/g,(_,k)=>`url(${url(k)})`);
const sub=(a,b)=>{if(!h.includes(a))throw new Error('introuvable : '+a);h=h.replace(a,()=>b)};
sub('const pateUrl=k=>`pate/${k}.webp?v=${PATE[k][4]}`;','const PATE_IMG='+JSON.stringify(Object.fromEntries(Object.keys(PATE).map(k=>[k,url(k)])))+',pateUrl=k=>PATE_IMG[k];');
sub('/[?&]test=1/.test(location.search))window.T=','true)window.T=');sub("if(!OUV.actif||","if(true||!OUV.actif||");
h=h.replace(/<title>[^<]*<\/title>/,'<title>Arène, aperçu privé</title><meta name="claude:search" content="Aperçu jouable de l\'Arène de Bamboo Brigade : compose une bande de quatre pandas en pâte à modeler, place-la sur la piste et affronte six maîtres en combats de trente secondes.">');
h=h.replace(/<\/body>/,()=>`<script>(()=>{const t=setInterval(()=>{if(!window.T||document.querySelector('#boot'))return;clearInterval(t);const S=T.S;
if(!S.essaiArene){Object.assign(S,{essaiArene:1,max:70,s:36,tuto:99,taps:99,don:1,jade:500});S.g={on:0,v:{},n:{}};S.skins=Object.keys(T.SKIN).filter(k=>!T.SKIN[k].saison);S.wear=['samourai','ninja','chef','pirate'];for(const k of T.STEPS)S.tu[k[0]]=1}
S.open=T.NEWS.map(n=>n[0]);T.arMoi().ec=5;T.startStage();document.querySelector('#modal').classList.remove('on');T.openSheet('duel')},200)})()</script></body>`);
mkdirSync(out,{recursive:true});writeFileSync(join(out,'index.html'),h);console.log(`${out}/index.html ${(Buffer.byteLength(h)/1048576).toFixed(1)} Mo`);
