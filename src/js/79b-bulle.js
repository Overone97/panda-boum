// Bulle de message sur l'écran de jeu (demande d'Alan, 1er janvier 2027) : un toucher ouvre la conversation, elle part quand tout est lu.
// Même bulle en partie normale et en saison ; pendant un combat chronométré elle attend le retour à l'aventure.
const nonLus=()=>{
  if(NET.state!=='ok')return [];const s=seenMsg(),l=Object.keys(TALK.f).filter(c=>unread(c,s)).map(c=>({c,id:TALK.f[c]}));
  if(unread(null,s))l.push({c:null,id:TALK.g});
  // Un ami passe avant la guilde, puis le message le plus récent
  return l.sort((a,b)=>(a.c===null)-(b.c===null)||b.id-a.id);
};
const nomConv=c=>{if(c===null)return GU&&GU.guild?GU.guild.name:tr('Ma guilde');const f=(NET.board||[]).find(r=>r.code===c);return f?f.name:tr('Un ami')};
const bullePeut=()=>G.mode==='stage'&&!G.nid&&!UI.sheet&&!UI.grp&&avecMain(()=>isOpen('rang'));
function bulleHud(){
  const l=bullePeut()?nonLus():[];let e=$('#bulle');if(!e&&!l.length)return;
  if(!e){
    e=document.createElement('button');e.id='bulle';
    e.innerHTML='<svg viewBox="0 0 48 44" aria-hidden="true"><path d="M8 3H40Q46 3 46 10V25Q46 32 40 32H23L12 41V32H8Q2 32 2 25V10Q2 3 8 3Z" fill="#5fae3a" stroke="#2f6a1c" stroke-width="3" stroke-linejoin="round"/><circle cx="14" cy="18" r="3.6" fill="#fff8e6"/><circle cx="24" cy="18" r="3.6" fill="#fff8e6"/><circle cx="34" cy="18" r="3.6" fill="#fff8e6"/></svg><b></b><i></i>';
    $('#hud').append(e);on(e,()=>{const m=nonLus()[0];if(m)regles(()=>{openChat(m.c,nomConv(m.c));CHAT.jeu=true})});
  }
  cls(e,'on',l.length>0);if(!l.length)return;
  // Le nom vient d'un joueur : jamais traduit, jamais lu comme du code
  const n=nomConv(l[0].c),b=e.querySelector('b'),i=e.querySelector('i');if(b.textContent!==n){b.textContent=n;e.setAttribute('aria-label',tr('Ouvrir le message')+' : '+n)}
  const k=l.length>1?'+'+(l.length-1):'';if(i.textContent!==k)i.textContent=k;
}
Object.assign(EN,{'Ma guilde':'My guild','Un ami':'A friend','Ouvrir le message':'Open the message'});
