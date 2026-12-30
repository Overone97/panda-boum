// Vérifie que le duel amical donne exactement le même résultat dans le jeu et sur le serveur, puis les refus du serveur.
// Avant : base « panda » locale avec les migrations 013 et suivantes. Usage : node tools/duel.mjs
import vm from 'node:vm';import {readFileSync,readdirSync} from 'node:fs';import {execFileSync} from 'node:child_process';
const dir=new URL('../src/js/',import.meta.url),src=readdirSync(dir).filter(f=>f<'50').sort().map(f=>readFileSync(new URL(f,dir),'utf8')).join('\n');
const X=vm.createContext({console,Math,Date,localStorage:{getItem(){return null},setItem(){}},document:{documentElement:{}},navigator:{language:'fr'}});vm.runInContext(src+'\n;globalThis.J={titanPV,duel,duelHp,guard,WTYPES,SKINS,teamForce}',X);const J=X.J;
const sql=(q,u)=>execFileSync('su',['postgres','-c',`psql -q -d ${process.env.BASE||'panda'} -tA -v ON_ERROR_STOP=1`],{input:(u?`set role authenticated;select set_config('request.jwt.claim.sub','${u}',false) \\g /dev/null\n`:'')+q,maxBuffer:1e9,stdio:['pipe','pipe','pipe']}).toString().trim();
const pick=a=>a[Math.floor(Math.random()*a.length)],team=()=>Array.from({length:1+Math.floor(Math.random()*4)},()=>({w:pick(Object.keys(J.WTYPES))+'_'+Math.floor(Math.random()*12),s:'dj',l:Math.floor(Math.random()*150)}));
const N=400,L=[];for(let i=0;i<N;i++){const a=team(),b=team(),h=J.duelHp(b).map((x,i)=>Math.random()<.3?Math.floor(x*Math.random()):x);if(h.every(x=>!x))h[0]=1;L.push([a,b,h])}
const out=sql(L.map(([a,b,h])=>`select panda_duel('${JSON.stringify(a)}','${JSON.stringify(b)}','${JSON.stringify(h)}');`).join('\n')).split('\n').map(JSON.parse);
let bad=0;L.forEach(([a,b,h],i)=>{const j=JSON.parse(JSON.stringify(J.duel(a,b,h))),o=out[i];if(JSON.stringify([j.log,j.won,j.hp])!==JSON.stringify([o.log,o.won,o.hp]))bad++});
let g=0;for(let f=0;f<150;f+=7)for(let z=0;z<5;z++)for(let n=0;n<4;n++){const s=JSON.parse(sql(`select panda_guard(${f},${z},${n})`)),j=J.guard(f,z,n);if(s.some((x,i)=>x.w!==j[i].w||x.s!==j[i].s||x.l!==j[i].l))g++;if(f>20)break}
console.log(`combats comparés : ${N}, différents : ${bad} ; gardiens différents : ${g}`);
// Refus et bornes
sql('truncate auth.users cascade;truncate panda_guilds cascade;');
const U=[1,2,3,4].map(i=>`00000000-0000-4000-9000-00000000000${i}`),sv=(o)=>`select panda_push('${JSON.stringify({v:1,max:40,...o})}',0,true);`,base={inv:{riz_2:1,patate_2:1},eq:['riz_2','patate_2'],wear:['classique','classique'],skins:['classique'],star:[0,0,0,0]};
sql(U.map(u=>`insert into auth.users values('${u}',true);`).join(''));U.forEach((u,i)=>sql(sv(base)+`select panda_join('Joueur ${i}')`,u));
const R={};const t=(k,q,u=U[0])=>{try{R[k]=sql(q,u)}catch(e){R[k]='refus : '+String(e.stderr).split('\n')[0].slice(0,90)}};
t('creer',`select panda_guild_new('Alpha',1)`);t('deux',`select panda_guild_new('Autre',1)`);t('nomPris',`select panda_guild_new('ALPHA',1)`,U[1]);t('insulte',`select panda_guild_new('Conn4rd s',1)`,U[1]);t('html',`select panda_guild_new('<b>x</b>',1)`,U[1]);
t('beta',`select panda_guild_new('Beta',9)`,U[1]);const cb=sql(`select code from panda_guilds where name='Beta'`),ca=sql(`select code from panda_guilds where name='Alpha'`);
t('rejoint',`select panda_guild_join('${ca.toLowerCase()} ')`,U[2]);t('table',`select * from panda_gt`);t('interne',`select panda_gt_open(1,1)`);t('mouvement',`update panda_wars set pa=999`);
for(const u of U.slice(0,3))sql('select panda_guild()',u);sql('delete from panda_gt');
// ── Le Titan à niveaux (migration 025) ──
const gu=u=>JSON.parse(sql('select panda_guild()',u)),recule=(s,u)=>sql(`update panda_gt_day set start_at=start_at-interval '${s} seconds' where user_id='${u}' and start_at is not null`),neuf=()=>sql('update panda_gt_day set n=0');
const coup=(u,d)=>{const g=JSON.parse(sql('select panda_gt_go()',u));if(g.no)return g;recule(31,u);return JSON.parse(sql(`select panda_gt_hit(${d})`,u))};
const V={},ok=(k,v)=>{V[k]=v;if(!v)console.log('RATÉ',k)};
const g0=gu(U[0]).gt,ref=+sql(`select tref from panda_members where user_id='${U[0]}'`),refs=sql(`select string_agg(tref::text,',') from panda_members where guild_id=(select id from panda_guilds where name='Alpha')`).split(',').map(Number);
ok('un seul essai ne suffit jamais',g0.hp>=6*Math.max(...refs));ok('depart = 6 essais du plus fort + 3 des autres',g0.hp>=3*Math.max(...refs)+3*refs.reduce((a,b)=>a+b)&&g0.hp<=1.1001*(3*Math.max(...refs)+3*refs.reduce((a,b)=>a+b))+60000);
t('sansPartir','select panda_gt_hit(5)');ok('pas de coup sans partir',/fini/.test(R.sansPartir));
sql('select panda_gt_go()',U[0]);const vite=JSON.parse(sql('select panda_gt_hit(2000000000)',U[0]));ok('trop vite : borné',vite.dmg<=ref*6*.12+1);
const plein=coup(U[0],2e9);ok('borne de 6 essais',plein.dmg===Math.min(6*ref,g0.hp-vite.dmg));const h=coup(U[0],ref);ok('coup normal',h.dmg===Math.min(ref,h.hp-(h.dealt-h.dmg)));ok('3 essais par jour',coup(U[0],1).no==='essais');
ok('les dégâts des membres s\'ajoutent',(()=>{const a=gu(U[2]).gt,b=coup(U[2],1000);return b.dealt===a.dealt+1000||b.kill})());
ok('négatif et vide',coup(U[1],-50).dmg===0&&coup(U[1],'null').dmg===0);
// Vaincre
neuf();let k=null,n=0;while(!(k&&k.kill)&&n++<30){neuf();k=coup(U[0],2e9)}const g1=gu(U[0]);ok('vaincu, le suivant est plus fort',k.kill&&g1.gt.lv>k.lv&&g1.gt.dealt===0&&g1.gt.hp>k.hp);ok('niveau de guilde',g1.guild.level===1+ +sql(`select count(*) from panda_gt where won and guild_id=(select id from panda_guilds where name='Alpha')`)&&g1.guild.best===k.lv);ok('premier du classement',g1.gt.pos===1&&gu(U[1]).gt.next.name==='Alpha');
ok('cadeaux pour tous',gu(U[2]).titans.some(x=>x.won&&x.done&&x.since===0));
const hp=l=>+sql(`select panda_gt_hp(${l})`);ok('échelle du jeu = serveur',[1,2,17,60,200].every(l=>Math.abs(hp(l)-J.titanPV(l))<=hp(l)*1e-9+1));ok('niveau et points de vie se répondent',[2,17,60].every(l=>+sql(`select panda_gt_lv(${hp(l)-5})`)===l));
// Arrivé en route
neuf();coup(U[0],1000);sql(`select panda_guild_join('${ca}')`,U[3]);let q=gu(U[3]).titans;ok('arrivé en route : rien sans frapper',q.length===1&&q[0].since===q[0].hp);ok('il peut frapper tout de suite',coup(U[3],500).dmg===500);q=gu(U[3]).titans;ok('puis il a sa part',q[0].since===1000);
// Fuite après 7 jours
const av=gu(U[0]).gt;sql(`update panda_gt set at=now()-interval '8 days' where done is null`);const ap=gu(U[0]);ok('fuite : il revient plus faible',ap.gt.lv<av.lv&&ap.gt.dealt===0&&ap.titans.find(x=>x.id===av.id).done&&!ap.titans.find(x=>x.id===av.id).won);ok('le classement reste acquis',ap.guild.best===k.lv);
// Une petite bande arrive toujours à avancer, même dans une guilde devenue vide
sql(`update panda_members set tref=tref*50 where user_id='${U[2]}'`);sql(`update panda_gt set lv=60,hp=panda_gt_hp(60),at=now()-interval '8 days',dealt=${ref*20} where done is null and guild_id=(select id from panda_guilds where name='Alpha')`);const pf=gu(U[0]).gt;ok('le retour suit les dégâts réels',pf.hp<ref*20);
ok('vieilles pages',sql('select panda_titan_start()',U[0])==='encours'&&/fini/.test(sql('select panda_titan_go()',U[0]))&&/fini/.test(sql('select panda_titan_hit(5)',U[0])));
const top=JSON.parse(sql('select panda_guild_top()',U[0]));ok('classement',top.length===2&&top[0].me&&top[0].best===k.lv);
sql('select panda_guild_leave()',U[0]);ok('parti : plus de Titan, cadeaux gardés',!gu(U[0]).gt&&gu(U[0]).titans.length>0);sql('select panda_forget()',U[2]);ok('effacé',+sql(`select count(*) from panda_gt_m where user_id='${U[2]}'`)===0);
t('interdit',`select panda_gt_strike(1,'${U[0]}',99)`);ok('fonctions internes fermées',/denied/.test(R.interdit)&&/denied/.test(R.table)&&/denied/.test(R.interne));
console.log(JSON.stringify(V));console.log(JSON.stringify(R));
