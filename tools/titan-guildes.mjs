// Rythme des Titans selon la guilde : jours par Titan, niveau atteint, jade par membre. Mêmes règles que la migration 025. node tools/titan-guildes.mjs
const hp=l=>Math.round(60000*1.1**(l-1)),lv=x=>Math.max(1,Math.ceil(1+Math.log(Math.max(x,1)/60000)/Math.log(1.1))),pow=l=>{let p=1000;for(let i=0;i<Math.floor(l/10);i++)p=Math.floor(p*1.2);return p+Math.floor(p*2*(l%10)/100)};
const J=[10,15,25,40,60,90],F=[.12,.26,.42,.58,.75,.9];
// n membres, part active, force au départ, adresse moyenne, croissance de force par jour
function sim(nom,n,actif,force,adr,crois,jours=60){
  let ref=pow(force-10)*40,T=null,kills=0,best=0,fuites=0,jade=0,L=[];const a=Math.max(1,Math.round(n*actif)),place=()=>lv(ref*3+ref*n*3);let l=place(),dealt=0,at=0;const l0=l;
  for(let j=0;j<jours;j++){jade+=40;for(let k=0;k<a*3;k++){if(j-at>=7){fuites++;at=j;l=Math.max(1,Math.min(l-1,dealt>0?lv(dealt*.6)-1:place()));dealt=0}
      const d=ref*adr*(.7+Math.random()*.6),h=hp(l),x=Math.min(d,h-dealt),av=dealt;dealt+=x;F.forEach((f,i)=>{if(av<f*h&&dealt>=f*h)jade+=[10,10,15,15,20,30][i]});
      if(dealt>=h){kills++;best=Math.max(best,l);jade+=100;l=Math.max(l+1,lv(ref*6));dealt=0;at=j}}
    ref*=1.2**(crois/10);if([6,29,59].includes(j))L.push(`J${j+1} : Titan ${best}, ${kills} vaincus, ${Math.round(jade/(j+1))} jades/jour`)}
  console.log(nom.padEnd(34),'départ',l0,'|',L.join(' | '),'| fuites',fuites);
}
sim('Seul, fort (force 105), habitué',1,1,105,2.4,.5);sim('Seul, fort, expert',1,1,105,3,.5);sim('Seul, débutant (force 12)',1,1,12,1.3,2);sim('Seul, sans aucun progrès',1,1,60,1.3,0);
sim('5 membres, 3 actifs',5,.6,60,1.8,.7);sim('10 membres, 6 actifs',10,.6,80,1.8,.6);sim('20 membres, 14 actifs',20,.7,90,2,.5);sim('20 membres, 1 seul actif',20,.05,60,1.8,.5);sim('20 membres, tous experts',20,1,110,3,.5);
