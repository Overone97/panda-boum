// Attaques des boss en vrai navigateur : contrer, esquiver, libérer, fin propre, FR et EN. Usage : node tools/raids.mjs
import {createRequire} from 'module';const {chromium}=createRequire('/')('playwright');
const url=new URL('../dist/index.html?test=1',import.meta.url).href,b=await chromium.launch(),R={},er=[];
const p=await (await b.newContext({viewport:{width:440,height:956},locale:'en-US',hasTouch:true})).newPage();p.on('pageerror',e=>er.push(e.message));
await p.goto(url);await p.waitForSelector('#boot',{state:'detached',timeout:30000});
await p.evaluate(()=>{const S=T.S;S.g.on=0;S.g.skip=1;S.s=30;S.max=45;S.tuto=99;S.bossVus=[];for(let n=0;n<6;n++)S.bossVus.push('dg_'+n);S.open=T.NEWS.map(n=>n[0]);S.inv={riz_4:1,patate_5:1,dragon_6:1,jaderay_4:1};S.eq=Object.keys(S.inv);T.RULES.raidHp=()=>1e30;T.EV.hp=()=>1e30});
const st=(f,a)=>p.evaluate(f,a),until=(f,t=30000)=>p.waitForFunction(f,null,{timeout:t,polling:16});
const vise=()=>st(()=>{const q=T.R.k*T.Z,a=T.G.atk,[x,y]=T.orbePX(a.b);return [x*q,y*q]});
// 1. Casser la boule par de vrais touchers
await st(()=>{T.S.raid=4;T.S.raidN=0;T.startRaid()});await until(()=>T.G.atk?.st==='charge');
for(let i=0;i<9;i++){const [x,y]=await vise();await p.touchscreen.tap(x,y);if(await st(()=>T.G.atk.st==='sonne'))break}
R.contre=await st(()=>T.G.atk.st==='sonne'&&T.G.pandas.every(q=>!q.ko));
// 2. Laisser tomber, puis libérer à la main
await until(()=>T.G.atk?.st==='charge');await until(()=>T.G.pandas.some(q=>q.ko));R.pris=true;
await st(()=>{T.G.pandas.find(q=>q.ko).ko.t=30});
for(let i=0;i<6;i++){const c=await st(()=>{const o=T.G.pandas.find(q=>q.ko);if(!o)return null;const q=T.R.k*T.Z;return [T.toX(o.u)*q,(T.toY(o.u,o.v)-45)*q]});if(!c)break;await p.touchscreen.tap(...c)}
R.libre=await st(()=>T.G.pandas.every(q=>!q.ko));
// 3. Esquiver : la bande suit le doigt pendant le vol
await st(()=>{T.G.timer=60});await until(()=>T.G.atk?.st==='charge');await until(()=>T.G.atk.st==='charge'&&T.G.atk.t<.6);
await p.mouse.move(120,470);await p.mouse.down();await p.waitForTimeout(150);await p.mouse.move(125,475);await until(()=>T.G.atk.st==='vol');for(let i=1;i<9;i++)await p.mouse.move(125+i*16,475+i*16)
await until(()=>T.G.atk.st==='attend');R.esquive=await st(()=>T.G.pandas.every(q=>!q.ko));await p.mouse.up();
// 4. Un panda pris au moment où le boss tombe est libéré, et rien ne reste en aventure
for(const k of [0,1,2,3,4,5]){await st(k=>{T.S.raidN=0;T.S.raid=k*4+4;T.startRaid();T.G.lvl=k*4+1;T.G.trees[0].lvl=k*4+1},k);await until(()=>T.G.pandas.some(q=>q.ko)||T.G.atk&&T.G.atk.st==='attend'&&T.G.atk.t>7.9)}
await st(()=>{T.G.trees.find(t=>t.boss).hp=0});await p.waitForTimeout(300);R.finBoss=await st(()=>!T.G.atk&&T.G.pandas.every(q=>!q.ko));
await st(()=>T.startStage());await p.waitForTimeout(500);R.aventure=await st(()=>!T.G.atk&&T.G.pandas.every(q=>!q.ko));
// 5. Les huit boss éveillés attaquent aussi
R.eveil=0;for(let i=0;i<8;i++){await st(i=>{T.S.ev=[0,0,0,0,0,0,0,0];T.startStage();T.startEveil(i);T.G.atk=null},i);await until(()=>T.G.atk?.st==='charge');const [x,y]=await vise();if(x>40&&x<430&&y>70&&y<600)R.eveil++;else er.push('boule hors écran '+[i,x,y])}
R.eveil=R.eveil===8;R.textes=(await st(()=>[...T.MISS])).join()||true;console.log(R,er);await b.close();process.exit(er.length||Object.values(R).some(v=>v!==true)?1:0);
