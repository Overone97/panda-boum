// Vérifie que le duel amical donne exactement le même résultat dans le jeu et sur le serveur, puis les refus du serveur.
// Avant : base « panda » locale avec les migrations 013 et suivantes. Usage : node tools/duel.mjs
import vm from 'node:vm';import {readFileSync,readdirSync} from 'node:fs';import {execFileSync} from 'node:child_process';
const dir=new URL('../src/js/',import.meta.url),src=readdirSync(dir).filter(f=>f<'50').sort().map(f=>readFileSync(new URL(f,dir),'utf8')).join('\n');
const X=vm.createContext({console,Math,Date,localStorage:{getItem(){return null},setItem(){}},document:{documentElement:{}},navigator:{language:'fr'}});vm.runInContext(src+'\n;globalThis.J={duel,duelHp,guard,WTYPES,SKINS,teamForce}',X);const J=X.J;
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
t('rejoint',`select panda_guild_join('${ca.toLowerCase()} ')`,U[2]);t('table',`select * from panda_titan`);t('interne',`select panda_titan_sum(1)`);t('mouvement',`update panda_wars set pa=999`);
for(const u of U.slice(0,3))sql('select panda_guild()',u);
// ── La Chasse au Titan ──
const W=()=>JSON.parse(sql(`select row_to_json(w) from panda_wars w order by id desc limit 1`)),gu=u=>JSON.parse(sql('select panda_guild()',u)),recule=(s,u)=>sql(`update panda_titan set start_at=start_at-interval '${s} seconds' where user_id='${u}' and start_at is not null`),ref=JSON.parse(sql(`select panda_titan_ref(panda_team(data,null)) from panda_saves where user_id='${U[0]}'`));
t('avant','select panda_titan_go()');t('chasse','select panda_titan_start()',U[2]);t('encore','select panda_titan_start()');const w0=W();R.depart=[w0.npc,w0.top,w0.ga,w0.gb,ref,w0.weak];
t('sansPartir','select panda_titan_hit(5)');t('go','select panda_titan_go()');t('tropVite','select panda_titan_hit(2000000000)');t('go2','select panda_titan_go()');recule(31,U[0]);t('honnete',`select panda_titan_hit(${ref})`);t('go3','select panda_titan_go()');recule(31,U[0]);t('plafond','select panda_titan_hit(2000000000)');t('go4','select panda_titan_go()');
t('negatif','select panda_titan_go()',U[1]);recule(31,U[1]);t('negatif2','select panda_titan_hit(-50)',U[1]);t('nul','select panda_titan_go()',U[1]);recule(31,U[1]);t('nul2','select panda_titan_hit(null)',U[1]);t('vieux','select panda_titan_go()',U[1]);recule(1000,U[1]);t('vieux2',`select panda_titan_hit(${ref})`,U[1]);
// Triche : une sauvegarde gonflée pendant la chasse ne donne que 6 niveaux de plus
sql(sv({...base,inv:{dragon_11:4},eq:['dragon_11','dragon_11','dragon_11','dragon_11'],wear:['celeste','celeste','celeste','celeste'],skins:['celeste'],star:[10,10,99,1e9]}),U[2]);sql('select panda_titan_go()',U[2]);recule(31,U[2]);const gf=JSON.parse(sql('select panda_titan_hit(2000000000)',U[2]));R.gonfle=[gf.dmg,'sans borne',JSON.parse(sql(`select panda_titan_ref(panda_team(data,null)) from panda_saves where user_id='${U[2]}'`))*6];sql(sv(base),U[2]);
sql(`select panda_guild_join('${ca}')`,U[3]);t('tard','select panda_titan_go()',U[3]);const v=gu(U[0]).titan;R.ecran={...v,tops:v.tops.length,log:v.log.length};R.adverse=(({pts,foe_pts,goal,late})=>({pts,foe_pts,goal,late}))(gu(U[1]).titan);R.tardif=gu(U[3]).titan.late;
sql(`update panda_wars set ends=now()-interval '3 minutes'`);t('fini','select panda_titan_go()',U[1]);R.bilan=[U[0],U[1],U[3]].map(u=>{const g=gu(u);return [g.titan||null,g.chasses]});R.trophees=sql(`select string_agg(name||' '||trophies||' '||wins,', ' order by name) from panda_guilds`);
t('revanche','select panda_titan_start()');sql(`update panda_wars set ends=now()-interval '1 second' where win is null`);gu(U[0]);
sql('select panda_guild_leave()',U[1]);t('seul','select panda_titan_start()');sql(`update panda_wars set ends=ends-interval '10 hours' where win is null`);const v2=gu(U[0]).titan;R.vieuxBambou=[v2.npc,v2.foe,v2.foe_pts/v2.goal];
R.vieillesPages=[sql(`select panda_war_start('X')`,U[0]),sql('select panda_attack(0,0,null)',U[0])];
t('depart2','select panda_guild_leave()');R.garde=gu(U[0]).chasses.length;R.chef=sql(`select name from panda_members join panda_players using(user_id) where chief and guild_id=(select id from panda_guilds where name='Alpha')`);sql('select panda_forget()',U[2]);R.efface=sql(`select count(*) from panda_titan where user_id='${U[2]}'`);sql('select panda_guild()',U[3]);sql('select panda_guild_leave()',U[3]);R.vide=sql(`select count(*) from panda_guilds where name='Alpha'`);
console.log(JSON.stringify(R));
