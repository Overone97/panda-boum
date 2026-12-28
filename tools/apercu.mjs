// Aperçu privé : une seule page, avec les images en pâte rangées dedans (les musiques restent à part)
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),out=process.argv[2]||'/tmp/apercu',d=join(root,'dist'),PATE=JSON.parse(readFileSync(join(root,'src/js/01-carte.js'),'utf8').match(/PATE=(.*);/)[1]);
const url=k=>'data:image/webp;base64,'+readFileSync(join(d,'pate',k+'.webp')).toString('base64');
let h=readFileSync(join(d,'index.html'),'utf8').replace(/url\(pate\/(\w+)\.webp\?v=\w+\)/g,(_,k)=>`url(${url(k)})`);
const a='const pateUrl=k=>`pate/${k}.webp?v=${PATE[k][4]}`;';if(!h.includes(a))throw new Error('pateUrl introuvable');
h=h.replace(a,()=>'const PATE_IMG='+JSON.stringify(Object.fromEntries(Object.keys(PATE).map(k=>[k,url(k)])))+',pateUrl=k=>PATE_IMG[k];');
mkdirSync(out,{recursive:true});writeFileSync(join(out,'index.html'),h);console.log(`${out}/index.html ${(h.length/1048576).toFixed(1)} Mo`);
