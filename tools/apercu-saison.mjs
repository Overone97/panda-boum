// Aperçu privé de la saison classée, sans serveur : petites images d'abord, grandes planches ensuite. node tools/apercu-saison.mjs dossier
import {readFileSync,writeFileSync,mkdirSync,cpSync,rmSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),out=process.argv[2]||'/tmp/apercu-saison',d=join(root,'dist'),PATE=JSON.parse(readFileSync(join(root,'src/js/01-carte.js'),'utf8').match(/PATE=(.*);/)[1]);
const url=k=>'data:image/webp;base64,'+readFileSync(join(d,'pate',k+'.webp')).toString('base64');
let h=readFileSync(join(d,'index.html'),'utf8').replace(/url\(pate\/(\w+)\.webp\?v=\w+\)/g,(_,k)=>`url(${url(k)})`);
const a='const pateUrl=k=>`pate/${k}.webp?v=${PATE[k][4]}`;';if(!h.includes(a))throw new Error('pateUrl introuvable');
h=h.replace(a,()=>'const pateUrl=k=>PI[k]||"data:,";').replace('<body>','<body><p id="attend" style="position:fixed;inset:45% 0 auto;text-align:center;font:20px sans-serif;color:#fff">L\'aperçu se charge, 15 Mo…</p><script src="petit.js"></script><script>attend.remove()</script>').replace('</head>','<script>window.SAISON_ESSAI=1;window.PI={}</script><meta name="claude:search" content="Aperçu privé d\'un jeu de pandas en pâte à modeler : la saison classée, ses rangs, le Nid du Phénix, le Panda Doré et le niveau de compte. Jeu de tir incrémental en portrait."></head>')
 .replace('</body>','<script>addEventListener("load",async()=>{for(const n of [1,2,3])await new Promise(r=>{const s=document.createElement("script");s.src=`gros${n}.js`;s.onload=s.onerror=r;document.body.append(s)})})</script></body>');
if(!h.includes('petit.js'))throw new Error('body introuvable');
const K=Object.keys(PATE),g=k=>/^(b_phenix|b_sanglier|b_singe|b_yeti)/.test(k)?1:/^b_/.test(k)?2:/^(dg_|cite|ov_|tt_|salle)/.test(k)?3:0;
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});const put=(n,l)=>writeFileSync(join(out,n),'Object.assign(PI,'+JSON.stringify(Object.fromEntries(l.map(k=>[k,url(k)])))+')');
put('petit.js',K.filter(k=>!g(k)));for(const n of [1,2,3])put(`gros${n}.js`,K.filter(k=>g(k)===n));cpSync(join(d,'mus'),join(out,'mus'),{recursive:true});writeFileSync(join(out,'index.html'),h);
