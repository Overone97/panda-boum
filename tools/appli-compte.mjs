// Connexion dans l'appli (fausse appli : Capacitor simulé), avec les vraies migrations. Apple par jeton, Google par le navigateur du téléphone.
// Avant : même base que tools/compte.mjs. Usage : node tools/build.mjs && node tools/site.mjs && node tools/appli-compte.mjs [captures]
import {N,out,HOME,SB,sql,mk,sess,users,errs,br,phone,ready,click,game,srv} from './faux-net.mjs';import {createHash} from 'node:crypto';
sql(null,'truncate auth.users,panda_guilds cascade;');
const R={},X={apple:true,appli:true,annule:false,nonce:'',pages:[],codes:{},defi:{},jeton:null},H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
const ok=(n,v)=>{R[n]=v};
// Téléphone : l'appli répond comme les extensions Connexion.swift et Connexion.java
const tel=async(os,save)=>{
  const p=await phone(save),c=p.context(),json=(rt,b,s=200)=>rt.fulfill({status:s,contentType:'application/json',headers:H,body:JSON.stringify(b)});
  await c.route(u=>u.origin+'/'===HOME&&u.pathname==='/online-config.json',r=>r.fulfill({json:{url:SB,key:'test',google:true,...(X.appli?{appli:true}:{})}}));
  await c.route(u=>u.origin===SB&&(u.pathname==='/auth/v1/settings'||u.pathname==='/auth/v1/token'),async rt=>{
    const q=rt.request(),u=new URL(q.url());if(q.method()==='OPTIONS')return rt.fallback();
    if(u.pathname.endsWith('settings'))return json(rt,{external:{google:true,discord:false,apple:X.apple}});
    const g=u.searchParams.get('grant_type'),b=JSON.parse(q.postData()||'{}');
    if(g==='pkce'){const k=X.codes[b.auth_code];delete X.codes[b.auth_code];return k&&createHash('sha256').update(b.code_verifier).digest('base64url')===k.defi?json(rt,sess(k.u)):json(rt,{code:'bad_code_verifier',msg:'x'},400)}
    if(g==='id_token'){if(b.id_token!=='jeton-'+b.nonce||b.nonce!==X.nonce||b.provider!=='apple')return json(rt,{code:'bad_jwt',msg:'x'},400);
      if(b.link_identity){if(X.jeton)return json(rt,{code:'identity_already_exists',error_code:'identity_already_exists',msg:'x'},422);
        const id=JSON.parse(Buffer.from(q.headers().authorization.split('.')[1],'base64url')).sub,x=users[id];x.is_anonymous=false;x.identities.push({id:'a',provider:'apple',identity_data:{}});X.jeton=x;return json(rt,sess(x))}
      return json(rt,sess(X.jeton=X.jeton||mk(true,'apple')))}
    return rt.fallback();
  });
  await c.exposeFunction('NATIF',(f,o)=>{
    if(f==='reponse')return {};
    if(X.annule)return {__ko:'annule'};
    if(f==='apple'){X.nonce=o.nonce;return {token:'jeton-'+o.nonce}}
    const u=new URL(o.url);X.pages.push(u.pathname);const q=u.searchParams,back=q.get('redirect_to');if(back!=='bamboobrigade://connexion')return {__ko:'echec'};
    const lien=u.pathname==='/lien';if(lien&&N.known)return {url:back+'?error=server_error&error_code=identity_already_exists#error_code=identity_already_exists'};
    const x=lien?users[q.get('u')]:N.gUser=N.gUser||mk(true);if(lien){x.is_anonymous=false;x.identities.push({id:'g',provider:'google',identity_data:{}});N.gUser=x}
    const k='code'+X.pages.length;X.codes[k]={u:x,defi:lien?X.defi.v:q.get('code_challenge')};return {url:back+'?code='+k}});
  // Le faux serveur ne recopie pas le défi PKCE dans l'adresse du lien : on le relève au passage
  await c.route(u=>u.origin===SB&&u.pathname==='/auth/v1/user/identities/authorize',rt=>{X.defi.v=new URL(rt.request().url()).searchParams.get('code_challenge');return rt.fallback()});
  await c.addInitScript(os=>{window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>os,nativePromise:async(n,f,o)=>{if(n!=='Connexion')throw new Error(n);const r=await window.NATIF(f,o);if(r.__ko){const e=new Error(r.__ko);e.code=r.__ko;throw e}return r}}},os);
  await p.goto(HOME+'?test=1');await ready(p);return p};
const regl=async p=>{await p.evaluate(()=>{document.querySelector('#modal').classList.remove('on');T.closeSheet();T.openSheet('reglages')});await p.waitForTimeout(900)},boutons=p=>p.evaluate(()=>['apple','google','discord'].filter(k=>document.querySelector(`#sheet [data-a=${k}]`)));
// Le rechargement perd « test=1 » : on le remet pour lire l'état
const suite=async p=>{await p.waitForTimeout(2200);await p.goto(HOME+'?test=1');await ready(p)};
const etat=p=>p.evaluate(()=>({etat:T.NET.state,via:(T.NET.user&&T.NET.user.identities||[]).map(i=>i.provider),max:T.S.max,nom:T.NET.board&&(T.NET.board.find(r=>r.me)||{}).name,url:location.search+location.hash}));
const nom=async(p,n)=>{const id=await p.evaluate(async()=>{await T.connect(true);return T.NET.user.id});sql(id,`select panda_join('${n}')`)};
const scenes=[
async()=>{ // 1. iPhone : annuler ne change rien, puis Apple relié à l'invité, puis Google ajouté
  const A=await tel('ios',game(32,17));await regl(A);ok('boutonsIphone',await boutons(A));await A.locator('[data-a=apple]').scrollIntoViewIfNeeded();await A.screenshot({path:out+'/iphone.jpg',type:'jpeg'});
  X.annule=true;await A.locator('[data-a=apple]').click();await A.waitForTimeout(700);await A.locator('[data-a=google]').click();await A.waitForTimeout(700);ok('annule',[await etat(A),await A.evaluate(()=>[T.box.get('compte'),T.box.get('move'),document.querySelector('#toast')?.classList.contains('on')])]);X.annule=false;
  await nom(A,'Alan');await regl(A);X.annule=true;await A.locator('[data-a=google]').click();await A.waitForTimeout(700);X.annule=false;ok('annuleInvite',[await etat(A),await A.evaluate(()=>[T.box.get('compte'),T.box.get('move')])]);
  await A.locator('[data-a=apple]').click();await suite(A);ok('apple',await etat(A));await regl(A);ok('boutonsApres',await boutons(A));ok('texte',await A.evaluate(()=>[...document.querySelectorAll('#sheet p')].map(x=>x.innerText).find(t=>/Apple/.test(t))));
  await A.locator('[data-a=google]').click();await suite(A);ok('google',await etat(A));
  // 2. Autre iPhone, autre partie nommée, même compte Apple : sa fiche suit ou le jeu demande, rien n'est perdu
  const B=await tel('ios',game(12,3));await B.evaluate(()=>T.openSheet('reglages'));await B.waitForTimeout(900);await B.locator('[data-a=apple]').click();await B.waitForTimeout(3500);ok('choix',await B.locator('#modal h2').innerText());await click(B,'Celle du compte');await suite(B);ok('deuxieme',await etat(B));
  // 3. Supprimer
  await regl(B);await B.locator('[data-a=forget]').click();await click(B,'Supprimer');await B.waitForTimeout(1200);ok('supprime',[(await etat(B)).etat,sql(null,"select count(*) from panda_players where name='Alan'"),sql(null,'select count(*) from auth.users where not is_anonymous')]);
  ok('manquants',await B.evaluate(()=>{T.setLang('en');T.closeSheet();T.openSheet('reglages');return [...T.MISS]}));await A.context().close();await B.context().close()},
async()=>{ // 4. Apple éteint sur le serveur : ni Apple ni Google sur iPhone ; Google seul sur Android ; rien tant que « appli » manque
  X.apple=false;const C=await tel('ios',game(12,3));await regl(C);ok('appleEteint',await boutons(C));await C.context().close();
  X.apple=true;const D=await tel('android',game(20,5));await regl(D);ok('android',await boutons(D));N.gUser=null;N.known=false;await D.locator('[data-a=google]').click();await suite(D);ok('androidGoogle',await etat(D));await D.context().close();
  // Invité nommé dont le compte Google a déjà servi dans un autre jeu : sa fiche suit
  const F=await tel('android',game(25,6));await nom(F,'Femi');N.known=true;N.gUser=mk(true);await regl(F);await F.locator('[data-a=google]').click();await F.waitForTimeout(3500);await suite(F);ok('googleConnu',await etat(F));await F.context().close();
  X.appli=false;const E=await tel('android',game(12,3));await regl(E);ok('sansAppli',await boutons(E));await E.context().close()}];
for(const f of scenes)await f();
console.log(JSON.stringify(R,null,1),'pages :',X.pages,'erreurs :',errs);await br.close();srv.close();
