// Le bon moment. La mine, le raid et le Titan ont peu d'essais par jour et paient selon la force à l'entrée : quand la bande grandit vite,
// attendre un peu rapporte plus (remarque d'Alan, 30 décembre 2026). Mais un joueur qui passe une fois par jour ne doit jamais perdre ses essais
const MO={t:0,at:0,l:[]};
// À appeler souvent : le temps de jeu de cette visite, et la force minute par minute
function moment(){
  const n=Date.now(),d=(n-(MO.at||n))/1000;MO.at=n;if(d>600){MO.t=0;MO.l=[];MO.pT=0}else MO.t+=Math.min(60,Math.max(0,d));
  const m=Math.floor(MO.t/60);if(MO.m!==m||!MO.l.length){MO.m=m;MO.l.push(mineStart());if(MO.l.length>6)MO.l.shift()}
}
const minuit=()=>{const d=new Date(Date.now());return 24-d.getHours()-d.getMinutes()/60};
// La force ne bouge plus : cinq minutes sans gagner deux galeries de mine
const plafond=()=>MO.l.length>5&&mineStart()-MO.l[0]<2;
// reste : essais encore là. Le premier part au plus tard après dix minutes de jeu, tous dans les trois dernières heures du jour
const bonMoment=(reste,total)=>reste>0&&(plafond()||minuit()<3||reste===total&&MO.t>600);
// Renaître : quatre minutes sans dépasser son étape la plus loin de cette vie, avec un vrai gain. Les essais contre le boss ne remettent
// pas le compteur à zéro. Mesuré sur une semaine simulée : attendre plus longtemps fait perdre jusqu'à trois mondes
const bonRenaitre=()=>{if(S.s>(MO.p||-1)||S.s<MO.p-3){MO.p=S.s;MO.pT=MO.t}const g=MO.t-MO.pT>=240&&S.s>=RULES.rebirthAt&&seedsNow();return !!g&&seedsBuy(g)[1]>1.1};
// Les trois boosts multiplient les dégâts : utiles au moment où ils font passer le boss
const forceBoss=()=>bandDps()*RULES.bossTime/RULES.bossHp(S.s+1-(isBoss()?1:0));
