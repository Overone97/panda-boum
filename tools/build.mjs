// Construit dist/index.html : une seule page autonome (style, police et code inclus)
import {readFileSync,writeFileSync,readdirSync,mkdirSync,cpSync,rmSync,statSync,existsSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';import vm from 'node:vm';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),src=join(root,'src');
// Bruitages en base64 ; les musiques restent des fichiers à part
const snd=JSON.stringify(Object.fromEntries(readdirSync(join(src,'snd')).filter(f=>f.endsWith('.mp3')).map(f=>[f.slice(0,-4),readFileSync(join(src,'snd',f)).toString('base64')])));
const js=readdirSync(join(src,'js')).filter(f=>f.endsWith('.js')).sort().map(f=>`// ── ${f}\n`+readFileSync(join(src,'js',f),'utf8')).join('\n').replaceAll('@@FILM@@',existsSync(join(src,'web/film/ouverture.mp4'))?statSync(join(src,'web/film/ouverture.mp4')).size:0).replace('/*@@SND@@*/{}',()=>snd).replace('/*@@MUS@@*/{}',()=>readFileSync(join(src,'snd/mus.json'),'utf8'));
const code=`(()=>{\n'use strict';\n${js}\n})();`;new vm.Script(code,{filename:'bundle.js'});
const PATE=JSON.parse(readFileSync(join(src,'js/01-carte.js'),'utf8').match(/PATE=(.*);/)[1]);
const css=(readFileSync(join(src,'style.css'),'utf8')+readFileSync(join(src,'pate.css'),'utf8').replace(/@@(\w+)@@/g,(_,k)=>{if(!PATE[k])throw new Error('image '+k);return `url(pate/${k}.webp?v=${PATE[k][4]})`})).replace('@@FONT@@','data:font/woff2;base64,'+readFileSync(join(src,'lilita.woff2')).toString('base64'));
const html=readFileSync(join(src,'index.html'),'utf8').replace('/*@@CSS@@*/',()=>css).replace('/*@@JS@@*/',()=>code);
mkdirSync(join(root,'dist'),{recursive:true});rmSync(join(root,'dist/pate'),{recursive:true,force:true});cpSync(join(src,'pate'),join(root,'dist/pate'),{recursive:true});cpSync(join(src,'web/mus'),join(root,'dist/mus'),{recursive:true});rmSync(join(root,'dist/film'),{recursive:true,force:true});if(existsSync(join(src,'web/film')))cpSync(join(src,'web/film'),join(root,'dist/film'),{recursive:true});writeFileSync(join(root,'dist/index.html'),html);console.log(`dist/index.html ${(html.length/1024).toFixed(0)} Ko`);
