// Panda leader : chaque joueur partage un de ses pandas, et peut appeler celui de chaque ami 15 minutes par jour.
// Un ami très avancé ne porte personne : la force de l'invité reste proche de celle du meilleur panda du joueur.
const GUEST={time:900,min:.6,max:1.1,friends:50};
const WKEY=/^(sarbacane|riz|baguettes|patate|jaderay|fusee|dragon|yin|yang)_(\d|1[01])$/;
const eqOf=i=>G.ar?(G.ar.f[i]||{}).w:G.duel?duelF(i).w:i<4?S.eq[i]:G.guest?G.guest.w:null,wearOf=i=>G.ar?(G.ar.f[i]||{}).s||'classique':G.duel?duelF(i).s:i<4?S.tenue&&i===chefI()?S.tenue:S.wear[i]:G.guest?G.guest.skin:'classique';
// Le panda d'un maître aide son disciple deux fois plus longtemps la première semaine
const guestMax=c=>{const m=typeof window!=='undefined'&&NET.sp&&NET.sp.m;return GUEST.time*(m&&m.code===c&&Date.now()/1000-m.at<604800?2:1)};
const guestLeft=c=>Math.max(0,guestMax(c)-(S.gT[c]||0));
const okLead=l=>!!l&&typeof l.w==='string'&&WKEY.test(l.w)&&!!SKIN[l.skin];
const leadSlot=()=>S.eq[S.lead]?S.lead:Math.max(0,S.eq.findIndex(Boolean));
function callGuest(f){
  if(!guestLeft(f.code)||!okLead(f.lead))return false;
  S.guest={code:f.code,name:f.name,skin:f.lead.skin,w:f.lead.w};joinGuest();return true;
}
function joinGuest(){
  G.pandas=G.pandas.filter(p=>p.i<4);G.guest=S.guest&&guestLeft(S.guest.code)>0&&okLead(S.guest)?S.guest:null;
  if(G.guest)G.pandas.push({i:4,cd:.5,kick:0,stun:0,born:G.time});
}
function dropGuest(){S.guest=null;joinGuest()}
function guestStep(dt){const c=G.guest.code;S.gT[c]=(S.gT[c]||0)+dt;if(!guestLeft(c)){dropGuest();emit('guestEnd',{})}}
function guestMult(){
  const own=Math.max(...S.eq.map((k,i)=>k?weaponPower(k,i):0)),raw=weaponPower(G.guest.w,-1);
  return clamp(raw,own*GUEST.min,own*GUEST.max)/raw;
}
