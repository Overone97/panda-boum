// Outils communs : nombres, hasard, sauvegarde
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const rand=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0];
const UNITS=['','K','M','B','T'];
// Virgule en français, point en anglais
const vir=t=>typeof LANG!=='undefined'&&LANG==='en'?t:t.replace('.',',');
function fmt(n){
  if(!isFinite(n))return '∞';
  if(n<1000)return n<10&&n%1?vir(n.toFixed(1)):String(Math.floor(n));
  let e=Math.floor(Math.log10(n)/3+1e-9),m=n/Math.pow(1000,e);
  if(m>=999.5){m=1;e++}
  const u=e<5?UNITS[e]:String.fromCharCode(97+Math.floor((e-5)/26),97+(e-5)%26);
  return vir(m<10?m.toFixed(2):m<100?m.toFixed(1):m.toFixed(0))+u;
}
// Au-delà de +1000 %, un multiplicateur se lit mieux : « ×12,5 » au lieu de « +1.15K % »
const pct=x=>x>=10?'×'+fmt(1+x):'+'+fmt(Math.round(x*100))+'\u00a0%';
// Une longue attente se lit en jours
const jours=s=>s>129600?Math.round(s/86400)+' jours':clock(s);
const clock=s=>{s=Math.max(0,Math.ceil(s));return s>=3600?Math.floor(s/3600)+' h '+String(Math.floor(s%3600/60)).padStart(2,'0'):Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const KEY='panda-boum.save',OLDKEY='bambou-baston.save';
const store={
  load(){try{return JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(OLDKEY))}catch(e){return null}},
  save(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true}catch(e){return false}},
  clear(){try{localStorage.removeItem(KEY);localStorage.removeItem(OLDKEY)}catch(e){}}
};
const VERSION='0.55.2';                                 // affichée en bas des réglages
const SORTIE=typeof window!=='undefined'&&window.SORTIE===true; // version des magasins (SORTIE=1 node tools/site.mjs) : ni mode test, ni « bientôt », refusés par Apple
const APPLI=typeof window!=='undefined'&&!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()); // vraie appli iPhone ou Android (dossier appli/)
const SITE='https://overone97.github.io/panda-boum/';
