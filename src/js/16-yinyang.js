// Pagode : armes Yin et Yang, perles, gardiens et icône. Noir et blanc, comme les pandas.
const YYC=(x,y,r,o='#1d1026')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fffaf0" stroke="${o}" stroke-width="${Math.max(1.4,r*.12)}"/><path d="M${x} ${y-r}A${r} ${r} 0 0 1 ${x} ${y+r}A${r/2} ${r/2} 0 0 1 ${x} ${y}A${r/2} ${r/2} 0 0 0 ${x} ${y-r}Z" fill="#2a2140"/><circle cx="${x}" cy="${y-r/2}" r="${r*.16}" fill="#2a2140"/><circle cx="${x}" cy="${y+r/2}" r="${r*.16}" fill="#fffaf0"/>`;
const isYY=k=>k==='yin'||k==='yang'||/^(yin|yang)_/.test(k);
Object.assign(ICONS,{
 perle:O(0,0,27,gr('#ffffff','#b9a7ff'),'#33205c')+YYC(0,0,21,'#33205c')+W('M-20 -9Q-15 -19 -5 -22',.9,3),
 pagode:V('M-19 27V12H19V27Z',gv('#ffe9c4','#d9a765'),'#5a2b0c')+V('M-5 27V18Q0 13 5 18V27Z','#4a1d10','#2e0f06',1.6)+V('M-31 14Q-22 11 -18 4H18Q22 11 31 14L27 17H-27Z',gv('#ff7a6b','#b3152b'),'#4c0614')+V('M-14 4V-4H14V4Z',gv('#ffe9c4','#d9a765'),'#5a2b0c')+V('M-25 -3Q-17 -5 -13 -12H13Q17 -5 25 -3L22 0H-22Z',gv('#ff7a6b','#b3152b'),'#4c0614')+V('M-9 -12V-18H9V-12Z',gv('#ffe9c4','#d9a765'),'#5a2b0c')+V('M-19 -16Q-8 -19 0 -30Q8 -19 19 -16L16 -13H-16Z',gv('#ff7a6b','#b3152b'),'#4c0614')+O(0,-29,3,GOLDR,GO,1.6)+W('M-22 11.500H20M-16 -5.500H14',.4,1.8)});
Object.assign(WEAPONS,{
 // Croissant Yin : laque noire, grande lame en lune
 yin:r=>{const k=gunKit(r),B=met('#4a3f78'),L='#160d28';return k.stock()+k.grip()+halo(88,0,36,'#9a5cff',.8)+RR(24,-7,44,14,4,B,L)+k.band(26,10)
  +V('M56 -38Q106 -30 106 0Q106 30 56 38Q82 20 82 0Q82 -20 56 -38Z',gv('#c9a8ff','#6a3fd0','#2b1660'),L)+W('M70 -28Q95 -20 97 -2',.8,2.6)+RR(-38,-13,66,26,7,B,L)+V('M-34 -13H14L22 -3H-28Z',k.m,k.o,1.8)+W('M-30 -10H10',.6,2)+k.band(46,9,5)+k.vent(8,6)+YYC(-10,3,9.5,k.to)+k.fin(-24,-13,.8)+k.glow(100,0,18,'#e6d0ff')},
 // Soleil Yang : laque blanche, disque d'or à rayons
 yang:r=>{const k=gunKit(r),B=met('#f3ead6'),L='#6b4a1e',S8=Array.from({length:10},(_,i)=>`<path d="M84 -27L89 -17H79Z" fill="#ffb81f" stroke="${L}" stroke-width="1.6" stroke-linejoin="round" transform="rotate(${i*36} 84 0)"/>`).join('');return k.stock()+k.grip()+halo(84,0,40,'#ffd75e',.85)+RR(24,-9,46,18,5,B,L)+k.band(26,12)
  +S8+O(84,0,18.5,GOLD,GO)+O(84,0,12.5,gr('#ffffff','#ffe27a'),GO,1.6)+W('M74 -8Q78 -14 86 -14',.9,2.4)+RR(-38,-13,66,26,7,B,L)+V('M-34 -13H14L22 -3H-28Z',k.m,k.o,1.8)+W('M-30 -10H10',.6,2)+k.band(52,11,5)+k.vent(8,6)+YYC(-10,3,9.5,k.to)+k.fin(-24,-13,.8)}});
Object.assign(SHOTS,{
 yin:V('M-14 -20Q22 -16 22 0Q22 16 -14 20Q4 9 4 0Q4 -9 -14 -20Z',gv('#e6d0ff','#6a3fd0'),'#1d0f3a',3),
 yang:Array.from({length:8},(_,i)=>`<path d="M0 -23L5 -13H-5Z" fill="#ffb81f" stroke="#8a4a08" stroke-width="2" transform="rotate(${i*45})"/>`).join('')+O(0,0,14,gr('#ffffff','#ffe27a'),'#8a4a08',2.6)});
// Les gardiens de la Pagode : deux lions de pierre, l'un noir, l'autre blanc
const recolor=(s,m)=>Object.keys(m).reduce((a,c)=>a.replaceAll(c,m[c]),s);
BOSS.gyin=['Gardien Yin',recolor(BOSS.lion[1],{'#5f9e7e':'#7d52e0','#a9b3c4':'#3d3560','#c3ccd9':'#51477d','#7d8799':'#2b2447','#d63b4a':'#f4efff','#f7c948':'#2b2447'})];
BOSS.gyang=['Gardien Yang',recolor(BOSS.lion[1],{'#5f9e7e':'#ffc94a','#a9b3c4':'#f6ecd6','#c3ccd9':'#fffaf0','#7d8799':'#d9a94e','#d63b4a':'#2b2447','#f7c948':'#fffaf0'})];
