// Volume et lumière : les dessins sont écrits en couleurs simples, puis rich() leur donne
// un dégradé (lumière chaude en haut, ombre violette en bas) et un contour fin dans leur teinte.
const GRADS={};let gradBox=null;
const gset=(id,xml)=>{if(!GRADS[id]){GRADS[id]=xml;if(gradBox)gradBox.insertAdjacentHTML('beforeend',xml)}return `url(#${id})`};
const gv=(a,b,c)=>{const id='g'+[a,b,c].filter(Boolean).map(x=>x.slice(1)).join('_');return gset(id,`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c?`<stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>`:`<stop offset="1" stop-color="${b}"/>`}</linearGradient>`)};
const gr=(a,b,o='')=>{const id='r'+a.slice(1)+'_'+b.slice(1)+(o?'o':'');return gset(id,`<radialGradient id="${id}" ${o?'':'cx=".38" cy=".28" r=".85"'}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}" ${o?'stop-opacity="0"':''}/></radialGradient>`)};
const hex=c=>{c=c.slice(1);if(c.length===3)c=[...c].map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(c.slice(i,i+2),16))};
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return '#'+A.map((x,i)=>Math.round(x+(B[i]-x)*t).toString(16).padStart(2,'0')).join('')};
const lum=c=>{const [r,g,b]=hex(c);return (r*.3+g*.59+b*.11)/255};
const lite=(c,t=.28)=>mix(c,'#fffbe6',t),deep=(c,t=.26)=>mix(c,'#3c1f63',t),line=c=>mix(mix(c,'#1d1026',.68),'#4a1c2c',.15);
const volume=c=>gv(lite(c,lum(c)<.3?.2:.3),c,deep(c,lum(c)>.85?.2:.3));
const rich=s=>s.replace(/fill="(#[0-9a-fA-F]{3,6})" stroke="#2a2035" stroke-width="([\d.]+)"/g,(m,f,w)=>+w<1?`fill="${volume(f)}"`:`fill="${volume(f)}" stroke="${line(f)}" stroke-width="${(w*.72).toFixed(1)}"`);
const defsOf=s=>{const u=new Set([...s.matchAll(/url\(#(\w+)\)/g)].map(m=>m[1]));return `<defs>${[...u].map(k=>GRADS[k]||'').join('')}</defs>`};
