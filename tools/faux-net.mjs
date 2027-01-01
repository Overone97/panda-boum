// Faux Supabase pour les essais : la connexion est simulée, les vraies migrations tournent sur Postgres.
import {createRequire} from 'node:module';import {createServer} from 'node:http';import {readFileSync,existsSync,mkdirSync} from 'node:fs';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {join,extname} from 'node:path';
const {chromium}=createRequire('/')('playwright'),docs=fileURLToPath(new URL('../docs/',import.meta.url)),out=process.argv[2]||'/tmp/compte';mkdirSync(out,{recursive:true});
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=createServer((q,r)=>{const f=join(docs,new URL(q.url,'http://x').pathname.replace(/\/$/,'/index.html').slice(1));if(!f.startsWith(docs)||!existsSync(f)){r.writeHead(404).end();return}r.writeHead(200,{'content-type':TY[extname(f)]||'text/plain'}).end(readFileSync(f))}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));const HOME=`http://localhost:${srv.address().port}/`,SB='https://faux.supabase.co',URL0=HOME+'?test=1&api='+SB;
const lit=v=>Array.isArray(v)&&typeof v[0]!=='object'?`'{${v}}'`:v===null||v===undefined?'null':`'${(typeof v==='object'?JSON.stringify(v):String(v)).replace(/'/g,"''")}'`;
const sql=(uid,q)=>{const s=`${uid?`set role authenticated;select set_config('request.jwt.claim.sub','${uid}',false) \\g /dev/null\n`:''}${q}`;return execFileSync('su',['postgres','-c',`psql -q -d ${process.env.BASE||'panda'} -tA -v ON_ERROR_STOP=1`],{input:s,stdio:['pipe','pipe','pipe']}).toString().trim()};
const users={},b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');let seq=1;const calls=[];
const mk=(google,via='google')=>{const id=`00000000-0000-4000-8000-${String(seq++).padStart(12,'0')}`;users[id]={id,aud:'authenticated',role:'authenticated',is_anonymous:!google,identities:google?[{id:'1',provider:via,identity_data:{}}]:[],app_metadata:{},user_metadata:{},created_at:new Date().toISOString()};sql(null,`insert into auth.users values('${id}',${!google});`);return users[id]};
const sess=u=>({access_token:`${b64({alg:'HS256',typ:'JWT'})}.${b64({sub:u.id,role:'authenticated',aud:'authenticated',exp:Math.floor(Date.now()/1000)+3600})}.c2ln`,token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:'r-'+u.id,user:u});
const classement=p=>p.evaluate(()=>{T.UI.ftab=1;T.closeSheet();T.openSheet('rang')});
const uidOf=q=>{try{return JSON.parse(Buffer.from(q.headers().authorization.split(' ')[1].split('.')[1],'base64url')).sub}catch{return null}};
export const N={regles:true,offline:false,demande:'',gUser:null,known:false,discord:false,via:''};// compte Google de l'essai ; N.known : déjà utilisé dans un autre jeu
async function api(rt){
  const q=rt.request(),u=new URL(q.url()),m=q.method(),H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
  const json=(b,s=200)=>rt.fulfill({status:s,contentType:'application/json',headers:H,body:b===undefined?'':JSON.stringify(b)}),go=l=>rt.fulfill({contentType:'text/html',body:`<script>location.replace(${JSON.stringify(l)})</script>`});
  if(N.offline)return rt.abort();if(m==='OPTIONS')return json(undefined,204);
  const body=q.postData()?JSON.parse(q.postData()):{},uid=uidOf(q);
  if(u.pathname==='/auth/v1/signup')return json(sess(mk(false)));
  if(u.pathname==='/auth/v1/user')return users[uid]?json(users[uid]):json({msg:'non'},401);
  if(u.pathname==='/auth/v1/logout')return json(undefined,204);
  if(u.pathname==='/auth/v1/token')return json(sess(users[body.refresh_token.slice(2)]));
  if(u.pathname==='/auth/v1/user/identities/authorize')return json({url:SB+'/lien?u='+uid+'&via='+u.searchParams.get('provider')+'&redirect_to='+encodeURIComponent(u.searchParams.get('redirect_to'))});
  if(u.pathname==='/lien'){const back=u.searchParams.get('redirect_to');if(N.known)return go(back+'#error=server_error&error_code=identity_already_exists&error_description=x');
    const x=users[u.searchParams.get('u')];x.is_anonymous=false;x.identities=[...x.identities,{id:'1',provider:N.via=u.searchParams.get('via'),identity_data:{}}];N.gUser=x;const s=sess(x);return go(`${back}#access_token=${s.access_token}&refresh_token=${s.refresh_token}&expires_in=3600&token_type=bearer`)}
  if(u.pathname==='/auth/v1/settings')return json({external:{google:true,discord:N.discord}});
  if(u.pathname==='/auth/v1/authorize'){N.via=u.searchParams.get('provider');N.demande=u.searchParams.get('prompt');const s=sess(N.gUser=N.gUser||mk(true,N.via));return go(`${u.searchParams.get('redirect_to')}#access_token=${s.access_token}&refresh_token=${s.refresh_token}&expires_in=3600&token_type=bearer`)}
  try{
    if(u.pathname.startsWith('/rest/v1/rpc/')){const f=u.pathname.slice(13);calls.push(f);const r=sql(uid,`select to_jsonb(${f}(${Object.entries(body).map(([k,v])=>`${k}=>${/^p_(deck|skins)$/.test(k)?lit({v}).replace(/^'\{"v":(.*)\}'$/,"'$1'"):lit(v)}`).join(',')}));`);return json(r===''?null:JSON.parse(r))}
    if(u.pathname==='/rest/v1/panda_saves'){const r=sql(uid,`select coalesce(jsonb_agg(jsonb_build_object('data',data,'rev',rev,'updated_at',updated_at)),'[]') from panda_saves where user_id='${u.searchParams.get('user_id').slice(3)}';`);return json(JSON.parse(r))}
  }catch(e){return json({message:String(e.stderr||e)},400)}
  return json({},404);
}
const errs=[],br=await chromium.launch();
const phone=async(save)=>{const c=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,locale:'fr-BE'});await c.route(SB+'/**',api);
  if(N.regles)await c.addInitScript(()=>localStorage.setItem('panda-boum.regles','1'));
  if(save)await c.addInitScript(s=>{if(location.hostname==='localhost'&&!localStorage.getItem('panda-boum.save'))localStorage.setItem('panda-boum.save',JSON.stringify(s))},save);
  c.setDefaultTimeout(9000);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/Bamboo Brigade en ligne/.test(m.text()))errs.push(m.text())});return p};
const ready=async p=>{await p.waitForFunction(()=>window.T&&!document.querySelector('#boot')&&T.NET.cfg&&T.NET.state!=='attente',null,{timeout:30000,polling:200});await p.evaluate(()=>{for(const n of T.NEWS)if(T.S.max>=n[1]&&!T.S.open.includes(n[0]))T.S.open.push(n[0]);const m=document.querySelector('#modal');if(m.querySelector('.neuf'))m.classList.remove('on')});await p.waitForTimeout(300)};
// Google renvoie sans les paramètres d'essai : on les remet en gardant la réponse
const wire=p=>p.context().route(u=>u.origin+'/'===HOME&&u.pathname==='/online-config.json',r=>r.fulfill({json:{url:SB,key:'test',google:true}}));
const click=(p,t)=>p.locator(`#modal button:has-text("${t}")`).click(),st=p=>p.evaluate(()=>({etat:T.NET.state,max:T.S.max,huntW:T.S.huntW,rang:T.NET.board&&T.NET.board.map(r=>[r.name,r.wave,r.me])}));
const week=(()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()})();
const game=(max,h,skins=['classique'])=>({v:1,bal:2,castle:{t:0,p:0,b:0},max,s:max,hunt:h+1,huntW:h,week,skins,cut:max*20,last:Date.now(),tuto:9,tu:{tir:1,force:1,coffre:1,doigt:1,arene:1,invoque:1,fusion:1,renfort:1,skin:1,chateau:1,mine:1,renaitre:1}});
export {chromium,docs,out,HOME,SB,URL0,lit,sql,users,mk,sess,classement,errs,br,phone,ready,wire,click,st,week,game,calls,srv};
