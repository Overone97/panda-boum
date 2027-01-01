// Danses originales de la Brigade : des poses clés, et le squelette fait le reste. Aucune chorégraphie reprise d'un autre jeu ni d'une vidéo.
// Une pose : t = temps (en battements), puis ce qui change par rapport au repos. L et R : mains ; l et r : pieds. e : 'sec' arrive net, 'bond' dépasse puis revient
const DANSES={
 // Il se fait graine, pousse d'un coup, et se balance comme un bambou dans le vent
 pousse:{bpm:118,n:8,K:[
  {t:0,sq:.8,z:0,L:[.35,-.72,1.0],R:[-.35,-.72,1.0],hz:-.1,yaw:0},{t:.5,sq:.74,L:[.2,-.8,.95],R:[-.2,-.8,.95],hz:-.14,hr:.08},{t:1,sq:.72,L:[.15,-.8,.92],R:[-.15,-.8,.92],hz:-.15,hr:-.08},
  {t:1.5,e:'bond',sq:1.14,z:.35,L:[1.25,-.25,2.35],R:[-1.25,-.25,2.35],hz:.1},{t:2,sq:.95,z:0,L:[1.35,-.25,2.2],R:[-1.35,-.25,2.2]},
  {t:3,roll:.24,hr:.14,x:.12,sq:1.02,L:[1.35,-.3,1.9],R:[-1.15,-.3,2.5],r:[-.38,-.14,.3,.3],yaw:12},{t:4,roll:-.24,hr:-.14,x:-.12,L:[1.15,-.3,2.5],R:[-1.35,-.3,1.9],l:[.38,-.14,.3,-.3],yaw:-12},
  {t:5,roll:.24,hr:.14,x:.12,L:[1.35,-.3,1.9],R:[-1.15,-.3,2.5],r:[-.38,-.14,.3,.3],yaw:12},{t:5.5,roll:0,sq:.84,L:[.7,-.6,.6],R:[-.7,-.6,.6],hz:-.06},
  {t:6.25,e:'sec',z:.95,sq:1.1,yaw:200,L:[1.3,-.1,1.5],R:[-1.3,-.1,1.5],l:[.3,-.05,.3,0],r:[-.3,-.05,.3,0]},{t:6.9,z:0,yaw:360,sq:.84,L:[1.1,-.6,1.0],R:[-1.1,-.6,1.0]},{t:7.3,e:'bond',yaw:360,sq:1.04,hr:.16,L:[1.25,-.3,2.3],R:[-.5,-.72,.82]},{t:7.75,yaw:360,sq:1,hr:.16,L:[1.25,-.3,2.3],R:[-.5,-.72,.82]}]},
 // Le ventre pour tambour : deux frappes à gauche, deux à droite, roulement, puis il claque des mains en l'air
 tambour:{bpm:126,n:8,K:[
  {t:0,yaw:-22,sq:.95,roll:-.08,x:-.1,L:[.2,-.84,.78],R:[-.95,-.5,1.55],l:[.36,-.14,.3,-.2]},{t:.5,yaw:-22,sq:1.03,roll:-.02,x:-.1,L:[.95,-.5,1.55],R:[-.2,-.84,.78]},
  {t:1,yaw:-22,sq:.95,roll:-.08,x:-.1,L:[.2,-.84,.78],R:[-.95,-.5,1.55],l:[.36,-.14,.3,-.2]},{t:1.5,yaw:-8,sq:1.04,L:[.95,-.5,1.6],R:[-.95,-.5,1.6]},
  {t:2,yaw:22,sq:.95,roll:.08,x:.1,R:[-.2,-.84,.78],L:[.95,-.5,1.55],r:[-.36,-.14,.3,.2]},{t:2.5,yaw:22,sq:1.03,roll:.02,x:.1,R:[-.95,-.5,1.55],L:[.2,-.84,.78]},
  {t:3,yaw:22,sq:.95,roll:.08,x:.1,R:[-.2,-.84,.78],L:[.95,-.5,1.55],r:[-.36,-.14,.3,.2]},{t:3.5,yaw:8,sq:1.04,L:[.95,-.5,1.6],R:[-.95,-.5,1.6]},
  {t:4,yaw:0,sq:.93,hr:.1,L:[.22,-.84,.78],R:[-.6,-.7,1.2]},{t:4.25,sq:.96,hr:.05,L:[.6,-.7,1.2],R:[-.22,-.84,.78]},{t:4.5,sq:.92,hr:0,L:[.22,-.84,.78],R:[-.6,-.7,1.2]},{t:4.75,sq:.95,hr:-.05,L:[.6,-.7,1.2],R:[-.22,-.84,.78]},{t:5,sq:.9,hr:-.1,L:[.22,-.84,.78],R:[-.6,-.7,1.2]},{t:5.5,sq:.78,L:[.8,-.4,.5],R:[-.8,-.4,.5],hz:-.08},
  {t:6,e:'bond',z:1.0,sq:1.12,L:[1.3,-.1,2.45],R:[-1.3,-.1,2.45],l:[.62,-.1,.34,-.5],r:[-.62,-.1,.34,.5]},{t:6.6,z:0,sq:.82,L:[1.1,-.5,1.3],R:[-1.1,-.5,1.3]},{t:7,e:'bond',sq:1.05,hr:-.14,yaw:-16,L:[1.1,-.5,1.5],R:[-1.25,-.3,2.3]},{t:7.6,sq:1,hr:-.14,yaw:-16,L:[1.1,-.5,1.5],R:[-1.25,-.3,2.3]}]},
 // Le coup de wok : il remue, fait sauter la poêle, tourne sur lui-même et rattrape
 wok:{bpm:112,n:8,K:[
  {t:0,yaw:28,x:-.08,sq:.96,roll:-.06,L:[.5,-1.0,1.15],R:[-.35,-.85,.95]},{t:.5,yaw:28,x:0,sq:1.02,roll:.02,L:[.15,-1.1,1.0],R:[-.2,-.9,1.0],l:[.34,-.3,.28,.2]},{t:1,yaw:28,x:.1,sq:.95,roll:.07,L:[.4,-1.1,.85],R:[-.35,-.85,.95]},{t:1.5,yaw:28,x:.05,sq:1.02,roll:0,L:[.7,-1.0,1.0],R:[-.2,-.9,1.0],r:[-.34,-.3,.28,.2]},
  {t:2,yaw:28,x:-.08,sq:.95,roll:-.06,L:[.5,-1.0,1.15],R:[-.35,-.85,.95]},{t:2.5,yaw:28,sq:.84,roll:-.1,hz:-.06,L:[.35,-.95,.62],R:[-.25,-.9,.62]},
  {t:3,e:'bond',yaw:22,sq:1.12,z:.18,hr:-.1,L:[.95,-.7,2.1],R:[-.4,-1.0,1.7]},{t:3.6,yaw:10,sq:.9,hr:-.12,L:[1.1,-.5,1.3],R:[-1.1,-.5,1.3]},{t:4.4,z:.3,yaw:190,sq:1.05,L:[1.2,-.2,1.25],R:[-1.2,-.2,1.25],l:[.25,0,.3,0]},{t:5.1,yaw:360,sq:.86,L:[.7,-.9,.8],R:[-.7,-.9,.8]},
  {t:5.5,e:'sec',yaw:360,sq:.8,x:.05,hz:-.06,L:[.35,-1.05,.8],R:[-.35,-1.05,.8]},{t:6.2,e:'bond',yaw:345,sq:1.05,hr:.15,roll:.06,L:[.3,-1.05,1.15],R:[-1.3,-.2,1.9],r:[-.55,-.2,.16,0]},{t:7,yaw:345,sq:.97,hr:-.08,roll:.06,L:[.3,-1.05,1.1],R:[-1.3,-.2,1.95],r:[-.55,-.2,.16,0]},{t:7.5,yaw:345,sq:1.02,hr:.12,roll:.06,L:[.3,-1.05,1.15],R:[-1.3,-.2,1.9],r:[-.55,-.2,.16,0]}]}
};
// Chaque danse est préparée une fois : toutes les poses en listes de nombres
const DCH=['x','z','yaw','roll','sq','hy','hr','hx','hz','rot'];
function danseListe(d){
  if(d.P)return d.P;const o=marRepos();
  return d.P=d.K.map(k=>[k.t,[...DCH.map(c=>k[c]===undefined?o[c]:c==='yaw'||c==='hy'?k[c]*MD:k[c]),...(k.L||o.hL),...(k.R||o.hR),...(k.l||o.fL),...(k.r||o.fR)],k.e]);
}
// La pose au battement b. La dernière rejoint la première : la danse boucle sans à-coup
function dansePose(id,b){
  const d=DANSES[id],P=danseListe(d),n=P.length;b=(b%d.n+d.n)%d.n;let i=n-1;while(i>0&&P[i][0]>b)i--;
  const A=P[i],B=P[(i+1)%n],t1=i===n-1?d.n:B[0],u=clamp((b-A[0])/(t1-A[0]||1),0,1);
  const e=B[2]==='bond'?1+2.2*Math.pow(u-1,3)+1.2*Math.pow(u-1,2):B[2]==='sec'?1-Math.pow(1-u,3):u*u*(3-2*u);
  const tour=i===n-1?Math.round((A[1][2]-B[1][2])/6.2832)*6.2832:0,V=A[1].map((v,j)=>v+(B[1][j]+(j===2?tour:0)-v)*e),o={};
  DCH.forEach((c,j)=>o[c]=V[j]);const q=DCH.length;o.hL=V.slice(q,q+3);o.hR=V.slice(q+3,q+6);o.fL=V.slice(q+6,q+10);o.fR=V.slice(q+10,q+14);
  // Le corps vit toujours un peu sur le rythme ; les pieds ne passent jamais sous le sol
  const g=Math.sin(b*6.2832-1.2);o.sq*=1+.012*g;o.hz+=.014*Math.sin(b*6.2832-2.4);o.z=Math.max(0,o.z);return o;
}
