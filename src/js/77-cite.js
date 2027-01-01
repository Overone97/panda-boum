// La cité de guilde : vue de face, elle grandit avec la force de tous les membres, et chacun s'y promène avec son panda leader.
// Purement visuelle. Images : art/cite.py. Le décor, puis les pandas de chaque étage, puis le parapet qui passe devant eux.
const CITES=['Campement','Village','Bourg','Citadelle','Cité de jade','Cité céleste'],CSEUIL=[0,120,350,700,1200,2000],
 // Hauteur du rempart, de la terrasse et du sommet, par palier (mêmes valeurs que art/cite.py)
 CHM=[1.5,2.1,2.6,3,3.2,3.4],CHT=[2.7,3.8,4.8,5.6,6.1,6.5],CSOM=[8.6,11.6,14.6,17.6,20.6,23.4],
 // Qui va où : le chef au balcon, puis en alternant pour que chaque étage soit vivant même dans une petite guilde
 CPLACE=['chef','sol1','mur','sol0','haut','mur','sol1','mur','haut','sol0','mur','sol1','mur','haut','sol0','mur','sol1','mur','haut','sol0'],
 CIT={};
const cnb=n=>(''+n).replace(/(\d)(?=(\d{3})+$)/g,LANG==='fr'?'$1\u00a0':'$1,');
const citeTier=f=>CSEUIL.filter(s=>f>=s).length,
 // Statues de dragon : or pour la première guilde, argent pour le podium, bronze pour les dix premières (moitié haute du classement seulement)
 citeRang=d=>!d.best?0:d.pos===1?1:d.pos<=3?2:d.pos<=10&&d.pos*2<=d.total?3:0,
 citeDe=id=>CIT[id||'moi'];
function chemins(t){
  const v=(y,z)=>-(y*.2756+z*.9613)*55,n=t-1,zb=CHT[n]+(t>1?1.6:1.15);
  return {chef:[v(2.55,zb),(1+.1*t)*55],haut:[v(1.75,CHT[n]),4.5*55],mur:[v(-1.35,CHM[n]),6.6*55],sol0:[v(-4,0),6.1*55],sol1:[v(-5.7,0),6.3*55]};
}
async function loadCite(id){
  try{const d=await rpc('city',id?{p_id:id}:{});if(d){d.at=Date.now();CIT[id||'moi']=d;if(d.mine)CIT.moi=d}
    // Un palier de plus : on le fête une seule fois
    if(d&&d.mine){const S=mainS(),t=citeTier(d.force);if(S.citeT&&t>S.citeT&&S.citeG===d.id){sfx('win');toast(`<b>${CITES[t-1]}</b> <span>La cité de ta guilde a grandi !</span>`)}S.citeT=t;S.citeG=d.id}
    return d}catch(e){return null}
}
const cimg=(k,s='')=>{const b=PATE[k];return b?`<img src="${pateUrl(k)}" alt="" draggable="false" style="left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;height:${b[3]}px;${s}">`:''};
// La scène, en unités du jeu puis mise à l'échelle de l'écran. haut : hauteur montrée, en partant du bas
function citeScene(d,tout){
  const t=citeTier(d.force),C=chemins(t),r=citeRang(d),H=tout?Math.max(1060,(CSOM[t-1]+3.6)*55+30):720,av='cite_'+t+'_av',b=PATE[av];
  const rang=k=>{const [y]=C[k];return b?`<div class="crang" data-k="${k}"></div>`+cimg(av,`clip-path:inset(${Math.max(0,y-82-b[1])}px 0 ${Math.max(0,b[1]+b[3]-y-36)}px 0)`):`<div class="crang" data-k="${k}"></div>`};
  const st=r?[-1,1].map(s=>`<div class="cstat" style="transform:translate(${s*196}px,${C.sol0[0]-20}px) scaleX(${-s})">${cimg('cite_r'+r)}</div>`).join(''):'';
  return `<div class="cite t${t} ${tout?'':'vue'}" data-cite="${d.id||0}" data-h="${H}" style="aspect-ratio:1023/${H}"><div class="cz"><div class="co" style="top:${H-198}px">
   ${cimg('cite_fond')}${r===1?'<div class="crays"></div>':''}${cimg('cite_'+t)}${rang('chef')}${rang('haut')}${rang('mur')}<div class="cflag" style="top:${-(CHM[t-1]*.9613-.35)*55}px">${flagPic(d.flag)}</div>${st}<div class="crang" data-k="sol0"></div><div class="crang" data-k="sol1"></div><div class="cnoms"></div></div></div></div>`;
}
// Les pandas : chacun flâne autour de sa place, s'arrête, regarde ailleurs, sautille. Un toucher ouvre le profil
function citeVit(){
  for(const el of document.querySelectorAll('#sheet .cite')){
    if(el._v)continue;el._v=1;const d=Object.values(CIT).find(c=>(c.id||0)==el.dataset.cite);if(!d)continue;
    const z=el.querySelector('.cz'),C=chemins(citeTier(d.force)),M=d.members.slice(0,GMAX),L=M.map((m,i)=>[m,CPLACE[i]]),P=[];
    for(const k in C){
      const l=L.filter(x=>x[1]===k),box=el.querySelector(`.crang[data-k=${k}]`),[y,w]=C[k];
      l.forEach(([m],i)=>{
        const ok=okLead(m.lead),sk=ok?m.lead.skin:'classique',g=ok?cimg('w_'+m.lead.w):'',e=document.createElement('div'),x=l.length>1?-w+2*w*(i+.5)/l.length:0;
        e.className='cp'+(m.me?' moi':'')+(m.chief?' chef':'');const vrai=!!MAR[sk];e.innerHTML=vrai?'<div class="cf"><canvas></canvas></div>':`<div class="cf">${cimg('p_'+sk)}<div class="cg">${g}</div></div>`;box.append(e);
        const b=document.createElement('b');b.className=(m.me?'moi':'')+(m.chief?' chef':'')+(m.bot?' fic':'');b.textContent=m.name||'';el.querySelector('.cnoms').append(b);
        const p={sk,c:vrai&&e.querySelector('canvas'),w_:ok&&m.lead.w,yaw:0,e,b,bas:k==='sol1',nv:0,L:0,f:e.firstChild,x,x0:x,w:Math.min(w-10,l.length>1?w/l.length*1.7:w*.7),W:w,y,to:x,t:Math.random()*3,s:Math.random()<.5?-1:1,ph:Math.random()*6,run:0,k:34+Math.random()*16};P.push(p);
        if(m.pid)on(e,ev=>{ev.stopPropagation();p.saut=.45;openProfile(m.pid)});
      });
    }
    let last=performance.now(),noms=0,tic=0;const ech=el.clientWidth/1023,dq=Math.min(2,ech*.68*Math.min(3,window.devicePixelRatio||1)*1.15);
    // Un panda articulé : il marche, se retourne pour de vrai et porte son arme
    const vit=(p,i,dt)=>{
      const but=p.s*MYAW,d=but-p.yaw,m=dt*7;p.yaw+=Math.abs(d)<m?d:Math.sign(d)*m;const bouge=p.run>.02||Math.abs(d)>.01;if(p.vu&&!bouge&&(tic+i)%4)return;
      const c=p.c,W=Math.round(270*dq),H=Math.round(236*dq);if(c.width!==W){c.width=W;c.height=H}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.setTransform(dq,0,0,dq,128*dq,206*dq);
      surToile(g,()=>{if(!marPlanche(p.sk))return;p.vu=1;const o=marRepos(),w=p.w_&&pate('w_'+p.w_);o.yaw=p.yaw;p.pa=((p.pa||p.ph)+dt*p.k/.68/56)%1;marMarche(o,p.pa,p.run,p.s,0);const r=1-p.run,t=last/1e3+p.x0;o.sq*=1+.012*r*Math.sin(t*2.6);o.hy=r*.35*Math.sin(t*.7)*(Math.sin(t*.23)>0?1:0);
        if(!w){marDessine(p.sk,o,0,0,1);return}const [S,hy]=marTient(o,-.12);marDessine(p.sk,o,0,0,1,()=>{cx.save();cx.translate(HOLD[0]*S,hy);cx.scale(Math.abs(S)<.12?(S<0?-.12:.12):S,1);cx.rotate(-.12);cx.drawImage(w.c,...w.vb.slice(0,4));cx.restore()})},.55);
    };
    // Tous les pseudos restent affichés : chacun prend la première hauteur libre, au-dessus de la tête (sous les pieds pour la rangée de devant)
    const pose=()=>{
      const pris=[],N=P.filter(p=>p.b.textContent);for(const p of N){p.L=p.b.offsetWidth+10;p.X=clamp(p.x,-505+p.L/2,505-p.L/2)}
      const y=(p,n)=>p.bas?p.y+34+n*30:p.y-116-n*30,libre=(p,n)=>pris.every(q=>Math.abs(q.X-p.X)>(q.L+p.L)/2||Math.abs(y(q,q.nv)-y(p,n))>29);
      for(const p of N){if(!libre(p,p.nv)||p.nv&&libre(p,p.nv-1)){let n=0;while(n<(p.bas?2:6)&&!libre(p,n))n++;p.nv=n}pris.push(p);p.b.style.transform=`translate(${(p.X-p.L/2+5).toFixed(1)}px,${y(p,p.nv)-14}px)`}
    };
    const pas=now=>{
      if(!el.isConnected){for(const k in UIM)if(k.includes('@'))delete UIM[k];return}requestAnimationFrame(pas);const dt=Math.min(.1,(now-last)/1e3);if(dt<.03||document.hidden)return;last=now;
      if((noms-=dt)<0){noms=.12;pose()}tic++;
      P.forEach((p,n)=>{
        const l=p.to-p.x;if(Math.abs(l)<3){p.t-=dt;if(p.t<0){p.t=1+Math.random()*4.5;const r=Math.random();if(r<.16)p.s=-p.s;else if(r<.28)p.saut=.45;else p.to=clamp(p.x0+(Math.random()*2-1)*p.w,-p.W,p.W)}}
        else{p.s=l<0?-1:1;p.x+=Math.sign(l)*Math.min(Math.abs(l),p.k*dt)}
        p.run+=((Math.abs(l)<3?0:1)-p.run)*Math.min(1,dt*9);p.ph+=dt*8.5;if(p.saut>0)p.saut-=dt;
        if(p.c)vit(p,n,dt);const h=Math.abs(Math.sin(p.ph))*7*(p.c?0:p.run)+(p.saut>0?Math.sin(p.saut/.45*Math.PI)*30:0),e=Math.sin(now/430+p.x0)*.012*(1-p.run);
        p.e.style.transform=`translate3d(${p.x.toFixed(1)}px,${p.y}px,0)`;p.f.style.transform=`translateY(${-h.toFixed(1)}px) scale(${(.68*(p.c?1:p.s*(1-e))).toFixed(4)},${(.68*(p.c?1:1+e)).toFixed(4)})`;
      })
    };
    z.style.transform=`scale(${el.clientWidth/1023})`;requestAnimationFrame(pas);
  }
}
const citePrets=()=>!!PATE.cite_1;
// Sur la page de la guilde : le bas de la cité, vivant, qui ouvre la grande vue
function citeCarte(){
  const d=citePrets()&&citeDe();if(!d)return '';const t=citeTier(d.force);
  return `<div class="citec" data-a="cite">${citeScene(d)}<div class="cbas"><b>${CITES[t-1]}</b><button class="btn g" data-a="cite">Voir la cité</button></div></div>`;
}
function citeHtml(){
  const d=citeDe(UI.cite);if(!d)return `<p>${UI.citeKo?'Connexion impossible, réessaie plus tard':'Connexion…'}</p>`;
  const t=citeTier(d.force),a=CSEUIL[t-1],b=CSEUIL[t],r=citeRang(d);
  return `${citeScene(d,1)}
   <div class="row gl big2">${flagPic(d.flag)}<div><b data-n="cnom"></b>${d.bot?BOT:''}${CITES[t-1]} · Force totale ${cnb(d.force)}<br>${d.pos} sur ${d.total} au classement</div></div>
   ${d.members.some(m=>m.bot)?'<div class="stat">Pseudos en bleu : pandas fictifs, animés par le jeu.</div>':''}
   ${b?`<div class="cprog"><i style="width:${(d.force-a)/(b-a)*100}%"></i></div><div class="stat">Encore ${cnb(b-d.force)} de force avant le palier « ${CITES[t]} ».</div>`:'<div class="stat">Le plus haut palier est atteint !</div>'}
   ${r?`<div class="stat">${['Dragons d\'or : première guilde du classement','Dragons d\'argent : guilde sur le podium','Dragons de bronze : parmi les dix meilleures guildes'][r-1]}</div>`:''}
   <h3>Les six paliers</h3><div class="cpal">${CITES.map((n,i)=>`<div class="${i<t?'ok':''}"><span>${cimg('cite_'+(i+1)).replace(/left:[^;]*;top:[^;]*;width:[^;]*;height:[^;]*;/,'')}</span><b>${n}</b><small>Force ${cnb(CSEUIL[i])}</small></div>`).join('')}</div>
   <p>La cité grandit avec la force de tous les membres. Ton panda leader s'y promène : tu le choisis dans l'onglet Amis.</p><p>Les meilleures guildes du classement reçoivent des dragons d'or, d'argent ou de bronze.</p>`;
}
const fillCite=()=>{const d=citeDe(UI.sheet==='cite'?UI.cite:0),e=$('#sheet [data-n=cnom]');if(e&&d)e.textContent=d.name;citeVit()};
Object.assign(SHEETS,{cite:()=>['Cité de guilde',`<div class="body">${citeHtml()}<div style="text-align:center"><button class="btn" data-a="citeret">Retour</button></div></div>`]});
Object.assign(ACT,{
 async cite(v){if(UI.citeOn)return;UI.citeOn=true;sfx('ui');UI.cite=+v||0;UI.citeKo=false;const mien=!UI.cite;UI.citeDe=mien?2:1;
  if(!citeDe(UI.cite)||Date.now()-citeDe(UI.cite).at>60000){const d=await loadCite(UI.cite);UI.citeKo=!d}
  UI.citeOn=false;if(UI.sheet!=='rang')return;UI.sheet='cite';drawSheet();$('#sheet .body').scrollTop=0},
 citeret(){sfx('ui');UI.ftab=UI.citeDe||2;UI.sheet='rang';drawSheet()}
});
Object.assign(EN,{
 'Campement':'Camp','Village':'Village','Bourg':'Town','Citadelle':'Citadel','Cité de jade':'Jade City','Cité céleste':'Celestial City','Cité de guilde':'Guild city','Voir la cité':'See the city','La cité de ta guilde a grandi !':'Your guild\'s city has grown!',
 'Citadelle · Force totale #':'Citadel · Total strength #','Campement · Force totale #':'Camp · Total strength #','Village · Force totale #':'Village · Total strength #','Bourg · Force totale #':'Town · Total strength #','Cité de jade · Force totale #':'Jade City · Total strength #','Cité céleste · Force totale #':'Celestial City · Total strength #',
 '# sur # au classement':'# of # on the leaderboard','Encore # de force avant le palier « Village ».':'# more strength to reach “Village”.','Encore # de force avant le palier « Bourg ».':'# more strength to reach “Town”.','Encore # de force avant le palier « Citadelle ».':'# more strength to reach “Citadel”.','Encore # de force avant le palier « Cité de jade ».':'# more strength to reach “Jade City”.','Encore # de force avant le palier « Cité céleste ».':'# more strength to reach “Celestial City”.',
 'Le plus haut palier est atteint !':'Highest tier reached!','Dragons d\'or : première guilde du classement':'Golden dragons: top guild on the leaderboard','Dragons d\'argent : guilde sur le podium':'Silver dragons: guild on the podium','Dragons de bronze : parmi les dix meilleures guildes':'Bronze dragons: among the ten best guilds',
 'Pseudos en bleu : pandas fictifs, animés par le jeu.':'Blue names: bots, run by the game.','Les six paliers':'The six tiers','La cité grandit avec la force de tous les membres. Ton panda leader s\'y promène : tu le choisis dans l\'onglet Amis.':'The city grows with the strength of all members. Your leader panda strolls there: choose it in the Friends tab.','Les meilleures guildes du classement reçoivent des dragons d\'or, d\'argent ou de bronze.':'The best guilds on the leaderboard receive golden, silver or bronze dragons.'
});
