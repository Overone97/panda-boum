// Écran de la fête de saison
// Le symbole de la fête, en boudins de pâte : ombre, corps, puis la lumière
const feteIcon=(f,z=1.6)=>[['#1d1430',2.2,7,.4],[mix(f.c[0],'#3a2418',.38),.9,7,1],[f.c[0],-.5,5,1],[lite(f.c[0],.45),-1.4,1.2,.9]].map(([c,d,w,o])=>`<path d="${SHAPE[f.s]}" transform="translate(${d} ${d}) scale(${z})" fill="${c}" stroke="${c}" stroke-width="${w/z}" stroke-linejoin="round" opacity="${o}"/>`).join('');
const fetePic=f=>`<svg viewBox="-32 -32 64 64" aria-hidden="true">${feteIcon(f)}</svg>`;
Object.assign(SHEETS,{fete(){
  const f=feteNow();if(!f)return ['Fête','<div class="body"><p>La fête est finie. À la prochaine saison !</p></div>'];
  const p=fetePts(),max=FPRIZE.length*FSTEP;
  return [f.n,`<div class="body"><div class="hero fetb" style="background:linear-gradient(${f.bg})">${[0,1,2,3,4,5].map(i=>`<svg class="fl${i}" viewBox="-16 -18 32 36" aria-hidden="true"><path d="${SHAPE[f.s]}" fill="${f.c[i%2]}"/></svg>`).join('')}${decoPic(DEC[f.deco])}<b class="o">${p} / ${max}</b><span class="o">Fin dans ${feteLeft(f)} j</span></div>
  <p>Missions, clairière, mine, raids, Pagode et château : tout ce qui remplit ton passe fait aussi avancer la fête.</p>
  ${FPRIZE.map(([k,v],i)=>{const got=S.fete.g.includes(i),need=(i+1)*FSTEP,can=feteCan(i),own=k==='deco';return `<div class="row ${got?'done':''}">${fetePic(f)}<div><b>${own?DEC[f.deco].n:k==='box'?'Coffre surprise':k==='shard'?`<span class="price">${shardI}${v}</span>`:cur(k,v)}</b>${got?'':`<span class="pb"><i style="width:${clamp((p-need+FSTEP)/FSTEP,0,1)*100}%"></i><em>${Math.min(p,need)}/${need}</em></span>`}</div>${got?'<span>Reçu ✓</span>':`<button class="btn ${can?'g':'no'}" data-a="fete" data-v="${i}">Prendre</button>`}</div>`}).join('')}
  <p>Tu la manques ? Cette décoration sort aussi des coffres, toute l'année.</p></div>`]}});
Object.assign(ACT,{fete(i){const g=claimFete(+i);if(!g){sfx('no');toast('Continue à jouer pour avancer dans la fête');return}sfx('win');if(g[0]==='deco')toast(`${DEC[feteNow().deco].n} !`);save();drawSheet();hud(true)}});
Object.assign(EN,{
 'Fête':'Festival','Fête de la neige':'Snow festival','Fête des cerisiers':'Cherry blossom festival','Fête du soleil':'Sun festival','Fête de la moisson':'Harvest festival','La fête est finie. À la prochaine saison !':'The festival is over. See you next season!','Fin dans # j':'Ends in # d',
 'Missions, clairière, mine, raids, Pagode et château : tout ce qui remplit ton passe fait aussi avancer la fête.':'Missions, clearing, mine, raids, Pagoda and castle: everything that fills your pass also moves the festival forward.','Coffre surprise':'Surprise chest','Reçu':'Received','Tu la manques ? Cette décoration sort aussi des coffres, toute l\'année.':'Missed it? This decoration also comes from chests, all year round.','Continue à jouer pour avancer dans la fête':'Keep playing to move the festival forward',
 'Blizzard':'Blizzard','Pluie de pétales':'Petal rain','Plein soleil':'Full sun','Feuilles d\'or':'Golden leaves','Rejoins la fête de saison':'Join the seasonal festival'
});
