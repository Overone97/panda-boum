// Le duel amical en direct : deux joueurs, deux téléphones, le même duel (demande d'Alan, 2 janvier 2027). Règles dans 47b, scène dans 47c.
// Chaque téléphone calcule tout le duel. On n'échange que les gestes, datés. Un geste de l'autre arrive un peu en retard : on repart alors du dernier
// moment sûr (S) et on rejoue jusqu'à maintenant, ce qui prend moins d'une milliseconde. Nos propres gestes répondent donc tout de suite.
const DIR={att:null,at:0,vu:{},busy:false},DABS=20;
const copieB=B=>{const {ev,...r}=B;return {...JSON.parse(JSON.stringify(r)),ev:[]}};
// L'heure du serveur, lue sur la réponse la plus rapide : les deux téléphones partent ensemble même si leurs horloges diffèrent
function dirHeure(l,now,t0){const t1=Date.now(),r=t1-t0;if(l.rtt===undefined||r<=l.rtt*1.1){l.rtt=Math.min(r,l.rtt===undefined?r:l.rtt);l.off=now-(t0+t1)/2}}
function dirLance(r,t0,p){
  const foe={...r.foe,lg:ligDe(r.foe.pts),pts:undefined,skin:r.foe.skins[0]},lg=ligDe(r.moi.pts),l={id:r.id,hote:r.hote,go:r.go,L:[[],[]],J:[0,0],JS:[0,0],env:0,nl:0,ok:Date.now(),abs:0};dirHeure(l,r.now,t0);
  const moi={...r.moi,lg,skins:arDivers(r.moi.skins)};DIR.att=null;dirPlusRien();$('#modal').classList.remove('on','garde');if(SAI.on)return;
  const regle=pvpRegle(pvpSem(r.go));
  arCombat({foe,moi,regle,ami:p,live:l,B:pvpNeuf(moi,foe,{regle,graine:r.graine,ordre:r.hote?[0,1]:[1,0],ia:[null,null],direct:1})});
  // Les gestes partent et reviennent même pendant le chargement des images : l'autre sait que je suis là
  dirBoucle(l);
}
// Mon geste : joué tout de suite chez moi, noté avec son moment pour l'autre
function arGeste(a,k,x,y){const A=[a.B.di?a.B.di.k:0,k];if(x!==undefined)A.push(x);if(y!==undefined)A.push(y);if(!pvpActe(a.B,0,A))return false;if(a.live){a.live.L[0].push(A);a.live.J[0]++}return true}
function dirPas(a){
  const l=a.live,B=a.B;if(!l.S)l.S=copieB(B);a.t0=0;
  if(!l.sur){const K=Math.floor((Date.now()+l.off-l.go)/1000/B.g.pas);if(!B.over)pvpVers(B,Math.min(K,B.di.k+4000),l.L,l.J)}
  // Le décompte affiché vient du duel lui-même
  const n=B.c.some(c=>c.choix)?0:Math.ceil(B.di.pz);if(B.di.pz>0&&B.t<1){a.t0=B.di.pz;if(n!==l.cpt)emit('pvpCompte',{n})}else if(l.cpt===1&&B.t<1)emit('pvpCompte',{n:0});l.cpt=n;
  if(a.main&&!B.c[0].u[a.main.i])a.main=null;if(a.sel>=0&&!B.c[0].u[a.sel])a.sel=-1;
  const seul=Date.now()-l.ok;if(!l.sur&&seul>DABS*1000){B.over={win:false,nul:true,t:B.t,h:[B.c[0].h,B.c[1].h],temps:false,coupure:1};l.sur=true}
}
// Ce que l'autre a fait : le moment sûr avance, et si un geste nouveau tombe dans le passé, on rejoue depuis là
function dirRecu(a,r){
  const l=a.live,B=a.B,neufs=[];if(l.sur)return;if(!l.S)l.S=copieB(B);
  if(r.v===l.L[1].length&&Array.isArray(r.acts))for(const A of r.acts)if(Array.isArray(A)&&Number.isInteger(A[0])){neufs.push(A);l.L[1].push(A)}
  l.nl=Math.max(l.nl,+r.n||0);l.abs=+r.abs||0;
  const avant=l.JS[1];pvpVers(l.S,Math.min(l.nl,B.di.k+(B.over?1:0)),l.L,l.JS);l.S.ev=[];
  if(neufs.length||l.S.over){
    const K=Math.max(B.di.k,l.S.di.k),N=copieB(l.S),J=[...l.JS],F=[],d=l.L[1].length-neufs.length;
    // Les fusions, invocations et pouvoirs de l'autre se voient, même rejoués ; le reste a déjà été montré
    pvpVers(N,K,l.L,J,(m,E,j)=>{if(m===1&&j>d)F.push(...E)});N.ev=[...B.ev,...F];
    if(!l.S.over&&B.over&&!N.over)a.fin=0;Object.assign(B,N);l.J=J;
  }
  if(l.S.over){l.sur=true;return}
  if(r.st==='fin'){B.over={win:false,nul:false,t:B.t,h:[0,Math.max(1,B.c[1].h)],temps:false,coupure:2};l.sur=true}
  else if(l.abs>DABS){B.over={win:true,nul:false,t:B.t,h:[Math.max(1,B.c[0].h),0],temps:false,parti:1};l.sur=true}
}
async function dirBoucle(l){
  const ici=()=>G.ar&&G.ar.live===l,t00=Date.now();let fin=false;
  while(!fin){
    const a=ici()?G.ar:null;if(!a&&(l.vu||Date.now()-t00>9000))l.quitte=true;if(a)l.vu=true;
    let rec=null;const t0=Date.now(),B=a&&a.B,i=l.env,A=l.L[0].slice(i,i+150);fin=!!l.sur||!!l.quitte;
    if(l.quitte&&!l.sur&&!A.some(x=>x[1]==='q'))A.push([l.nm||0,'q']);
    if(B)l.nm=B.di.k+(B.over?1:0);const tout=i+A.length>=l.L[0].length;
    try{
      const r=await rpc('live_sync',{p_id:l.id,p_n:tout?(l.nm||0)+(l.quitte&&!l.sur?1:0):0,p_i:i,p_acts:A,p_v:l.L[1].length,p_fin:fin});l.ok=Date.now();
      if(!fin){dirHeure(l,r.now,t0);l.env=Math.max(l.env,Math.min(+r.k||0,l.L[0].length));if(r.st==='non')l.ok=0;rec=r}
    }catch(e){if(fin)break}
    if(rec&&ici())dirRecu(G.ar,rec);
    await new Promise(q=>setTimeout(q,fin?0:l.env<l.L[0].length?90:240));
  }
}
// Ce qui se passe de l'autre côté, en une ligne : il choisit, ou sa connexion traîne
function dirMot(a){
  const l=a.live,B=a.B,s=l.sur?'':Date.now()-l.ok>3500?'Ta connexion est lente…':l.abs>3.5?'On attend ton ami…':B.over?'Fin du duel…':Date.now()+l.off<l.go&&!B.c[0].choix?'Le duel commence…':!B.c[0].choix&&B.c[1].choix?'Ton ami choisit un atout…':'';
  if(l.mot===s)return;l.mot=s;const e=a.q.c;cls(e,'on',!!s);if(s)e.innerHTML=trHTML(icon('sablier')+`<span>${s}</span>`);
}

// ── Inviter ──
const DNON={non:'Ton ami ne peut pas jouer maintenant',ferme:'Ton ami n\'a pas encore ouvert le Duel (étape 6-3)',version:'Vous n\'avez pas la même version du jeu. Fermez-le tous les deux, puis rouvrez-le.',saison:'Ton ami joue sa partie de saison',trop:'Tu l\'as déjà beaucoup invité. Réessaie dans dix minutes.',equipe:'Cette bande n\'est pas permise',autre:'Cette invitation n\'est plus valable'};
async function arInvite(p){
  if(DIR.busy)return;DIR.busy=true;let r;const t0=Date.now();
  try{if(!await push())await syncSave();const b=arBande(),t=Date.now();r=await rpc('live_ask',{p_id:p.pid,p_deck:b.deck,p_pow:b.pow,p_skins:b.skins,p_ver:VERSION});DIR.busy=false;if(r&&r.st==='on')return dirLance(r,t,p)}catch(e){DIR.busy=false;return arPasPret()}
  if(!r||r.no)return r&&r.no!=='lien'?dirNon(p,r.no):arAmi(p);
  const w=DIR.att={id:r.id,p,t:Date.now()};
  modal(`<h2>Invitation envoyée</h2><div class="dirv">${pandaPic(p.lead&&SKIN[p.lead.skin]?p.lead.skin:'classique',92)}<b data-t="${encodeURIComponent(p.name)}"></b></div><p>On attend sa réponse. Ton ami doit avoir le jeu ouvert.</p>`,[['Affronter sa bande','',()=>{dirStop(w);arAmi(p)}],['Annuler','',()=>dirStop(w)]]);
  while(DIR.att===w){
    await new Promise(q=>setTimeout(q,1300));if(DIR.att!==w)return;const t=Date.now();
    try{const x=await rpc('live_wait',{p_id:w.id});if(DIR.att!==w){return}if(x&&x.st==='on')return dirLance(x,t,p);if(!x||x.st==='non'){DIR.att=null;dirFerme();return dirNon(p,x?x.mot:'non')}}catch(e){}
    if(Date.now()-w.t>75000){dirStop(w);dirFerme();return dirNon(p,'')}
  }
}
const dirPlusRien=()=>{for(let i=modalQ.length-1;i>=0;i--)if(modalQ[i][0].includes('dirv'))modalQ.splice(i,1)};
const dirFerme=()=>{dirPlusRien();const m=$('#modal');if(m.querySelector('.dirv')){m.classList.remove('on','garde');if(modalQ.length)modal(...modalQ.shift())}};
function dirStop(w){if(DIR.att===w)DIR.att=null;rpc('live_wait',{p_id:w.id,p_stop:true}).catch(()=>{})}
function dirNon(p,m){sfx('no');modal(`<h2>Pas de duel en direct</h2><p>${DNON[m]||'Ton ami n\'a pas répondu. Il n\'a peut-être pas le jeu ouvert.'}</p><p>Tu peux quand même affronter sa bande, jouée par le jeu.</p>`,[['Affronter sa bande','g',()=>arAmi(p)],['Retour','']])}
// ── Être invité ── Regardé toutes les 6 secondes quand le joueur est actif, sinon toutes les 30
function dirVeille(){
  if(NET.state!=='ok'||document.hidden||G.ar||DIR.att||DIR.look||!myRow()||!(mates().some(r=>!r.bot)||GU&&GU.guild&&GU.guild.members.some(m=>!m.me&&!m.bot)))return;
  if(Date.now()-DIR.at<(performance.now()-VEI.last<120000&&!VEI.on?6000:30000))return;DIR.at=Date.now();DIR.look=true;
  rpc('live_look').then(r=>{DIR.look=false;if(r&&!DIR.vu[r.id])dirAsk(r)}).catch(()=>{DIR.look=false;DIR.at=Date.now()+60000});
}
const dirRep=(r,mot)=>{DIR.vu[r.id]=1;rpc('live_rep',{p_id:r.id,p_mot:mot}).catch(()=>{})};
function dirAsk(r){
  if(!avecMain(()=>isOpen('duel')))return dirRep(r,'ferme');
  if(r.ver!==VERSION){dirRep(r,'version');toast('Un ami t\'invite en duel : ferme le jeu, puis rouvre-le pour la mise à jour');return}
  if(SAI.on){dirRep(r,'saison');toast(`${icon('duel',26)} ${nomJ(r.name,'span')} <span>t'invite en duel : reviens dans ta partie normale</span>`);return}
  // En plein combat ou devant une autre fenêtre : l'invitation attend, et s'affiche dès que possible
  if(G.mode!=='stage'||$('#modal').classList.contains('on')||$('#boot')||UI.sheet==='chat')return;
  DIR.vu[r.id]=1;sfx('gong');wake();
  modal(`<h2>Duel en direct !</h2><div class="dirv">${pandaPic(SKIN[r.skin]?r.skin:'classique',92)}<b data-t="${encodeURIComponent(r.name)}"></b></div><p>Ton ami t'attend pour un duel, l'un contre l'autre. Sans points ni ticket.</p>`,[['Accepter','g',()=>dirOui(r)],['Plus tard','',()=>dirRep(r,'non')]],500);
}
async function dirOui(r){
  const p={name:r.name,pid:r.pid,lead:{skin:r.skin}};
  try{if(!await push())await syncSave();const b=arBande(),t=Date.now(),x=await rpc('live_rep',{p_id:r.id,p_mot:null,p_deck:b.deck,p_pow:b.pow,p_skins:b.skins,p_ver:VERSION});if(x&&x.st==='on')return dirLance(x,t,p);dirNon(p,x&&x.no==='parti'?'autre':x&&x.no)}catch(e){arPasPret()}
}
Object.assign(EN,{'Duel en direct':'Live duel','Duel en direct !':'Live duel!','Inviter':'Invite','Sa bande':'Their squad','En ligne':'Online','Invitation envoyée':'Invitation sent','On attend sa réponse. Ton ami doit avoir le jeu ouvert.':'Waiting for an answer. Your friend needs to have the game open.','Affronter sa bande':'Fight their squad','Annuler':'Cancel',
 'Pas de duel en direct':'No live duel','Ton ami n\'a pas répondu. Il n\'a peut-être pas le jeu ouvert.':'Your friend did not answer. Maybe the game is not open.','Tu peux quand même affronter sa bande, jouée par le jeu.':'You can still fight their squad, played by the game.',
 'Ton ami ne peut pas jouer maintenant':'Your friend cannot play right now','Ton ami n\'a pas encore ouvert le Duel (étape #)':'Your friend has not unlocked Duels yet (stage #)','Vous n\'avez pas la même version du jeu. Fermez-le tous les deux, puis rouvrez-le.':'You are not on the same game version. Both of you, close the game and open it again.','Ton ami joue sa partie de saison':'Your friend is playing their season game','Tu l\'as déjà beaucoup invité. Réessaie dans dix minutes.':'You have invited them many times already. Try again in ten minutes.','Cette invitation n\'est plus valable':'This invitation is no longer valid',
 'Un ami t\'invite en duel':'A friend invites you to a duel','ferme le jeu, puis rouvre-le pour la mise à jour':'close the game and open it again to update','t\'invite en duel':'invites you to a duel','reviens dans ta partie normale':'go back to your normal game',
 'Ton ami t\'attend pour un duel, l\'un contre l\'autre. Sans points ni ticket.':'Your friend is waiting for a duel, one against the other. No points, no ticket.','Accepter':'Accept','Plus tard':'Later',
 'Ta connexion est lente…':'Your connection is slow…','On attend ton ami…':'Waiting for your friend…','Fin du duel…':'End of the duel…','Le duel commence…':'The duel is starting…','Ton ami choisit un atout…':'Your friend is choosing a boon…',
 'Ton ami a quitté le duel.':'Your friend left the duel.','La connexion a été coupée. Ce duel ne compte pas.':'The connection was lost. This duel does not count.','Duel interrompu':'Duel interrupted','Revanche':'Rematch',
 'Invite un ami ou un membre de ta guilde : vous jouez l\'un contre l\'autre, chacun sur son téléphone. Sans points ni ticket.':'Invite a friend or a guild member: you play against each other, each on your own phone. No points, no ticket.'});
