// Classement en partie normale, avec la vraie base : Menu, puis Amis, puis l'onglet Classement (0.76). Usage : BASE=<base d'essai> node tools/classement.mjs [dossier]   (après build et site)
import {out,URL0,sql,errs,br,phone,ready,wire,game,classement,click} from './faux-net.mjs';
sql(null,"delete from auth.users u where not exists(select 1 from panda_bots b where b.user_id=u.id)");const R={},ok=(n,v,x)=>{R[n]=!!v;if(!v)console.log('ÉCHEC',n,JSON.stringify(x))};
const p=await phone(game(50,5));await wire(p);await p.goto(URL0);await ready(p);const ferme=()=>p.evaluate(()=>document.querySelector('#modal').classList.remove('on'));
await p.evaluate(()=>{T.S.open=T.NEWS.map(n=>n[0]);for(const k of T.STEPS)T.S.tu[k[0]]=1});await ferme();await classement(p);await p.waitForSelector('#nom');await p.fill('#nom','Alan');await click(p,'Valider');await p.waitForFunction(()=>T.NET.board&&T.NET.board.length);
await ferme();await p.evaluate(()=>{T.UI.ftab=0;T.closeSheet();T.hud(true)});
await p.evaluate(()=>{T.showGroup('menu');document.querySelector('#b-rang').click();document.querySelector('[data-a=ftab][data-v="1"]').click()});
await p.waitForFunction(()=>T.LAD.d&&T.LAD.d.l&&T.LAD.d.l.length,null,{timeout:9000});await p.waitForTimeout(500);await ferme();await p.screenshot({path:out+'/classement.png'});
ok('lignes',await p.evaluate(()=>T.UI.sheet==='rang'&&T.UI.ftab===1&&T.LAD.d.l.some(r=>r.me)));await p.evaluate(()=>{T.closeSheet();T.hud(true)});await p.screenshot({path:out+'/coupe.png'});ok('coupe',await p.evaluate(()=>{const e=document.querySelector('#b-coupe');return !!e.offsetWidth&&/^#\d+$/.test(e.textContent.trim())&&e.textContent.trim()==='#'+T.LAD.rk}),await p.textContent('#b-coupe'));ok('erreurs',!errs.length,errs);
console.log(JSON.stringify(R));await br.close();process.exit(Object.values(R).every(Boolean)?0:1);
