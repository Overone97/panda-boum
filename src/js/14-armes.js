// Armes : dessinées couchées vers la droite, canon sur l'axe y = 0, crosse à gauche.
// La matière du palier colore les plaques ; les ornements changent tous les quatre paliers.
const met=c=>{const id='m'+c.slice(1);return gset(id,`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lite(c,.35)}"/><stop offset=".16" stop-color="${lite(c,.72)}"/><stop offset=".3" stop-color="${lite(c,.12)}"/><stop offset=".58" stop-color="${c}"/><stop offset=".84" stop-color="${deep(c,.52)}"/><stop offset="1" stop-color="${deep(c,.28)}"/></linearGradient>`)};
const halo=(x,y,r,c,a=.9)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${gr(c,c,1)}" opacity="${a}"/>`;
const RR=(x,y,w,h,q,f,o,s=2.2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" stroke="${o}" stroke-width="${s}"/>`;
const ST='#4b5170',STO='#161324',WD='#7d4a26',WDO='#2e160a';
function gunKit(r){
  const c=RAR[r][2],e=Math.floor(r/4),k={c,e,r,m:met(c),o:line(c),st:met(ST),wood:gv('#b57a45',WD,'#4a2711'),
    tr:met(['#a8683a','#f2b632','#ffd34d'][e]),to:['#3d1d0b','#6b3a05','#7a3d05'][e]};
  // Pièces communes : crosse, poignée, bague, vis, gemme, rainures
  k.stock=(y=0)=>V(`M-34 ${y-9}L-62 ${y-7}Q-70 ${y-5} -69 ${y+3}L-67 ${y+17}Q-65 ${y+22} -59 ${y+20}L-34 ${y+9}Z`,k.e?k.m:k.wood,k.e?k.o:WDO)+V(`M-62 ${y-7}Q-70 ${y-5} -69 ${y+3}L-67 ${y+17}Q-65 ${y+22} -59 ${y+20}L-60 ${y-7}Z`,k.st,STO)+W(`M-55 ${y-4}L-38 ${y-6}`,.55,2.2);
  k.grip=(x=-20)=>V(`M${x} 7H${x+15}L${x+10} 30Q${x+8} 35 ${x+2} 34L${x-6} 32Q${x-9} 30 ${x-7} 26Z`,k.e===2?k.st:k.wood,k.e===2?STO:WDO)+`<path d="M${x-1} 15H${x+11}M${x-3} 21H${x+9}M${x-5} 27H${x+7}" stroke="${k.e===2?STO:WDO}" stroke-width="1.8" opacity=".6"/><path d="M${x+15} 9Q${x+30} 9 ${x+27} 19Q${x+22} 24 ${x+12} 21" fill="none" stroke="${STO}" stroke-width="3"/><path d="M${x+19} 10Q${x+18} 15 ${x+21} 18" fill="none" stroke="#c9d2e8" stroke-width="2.2" stroke-linecap="round"/>`;
  k.band=(x,h,w=6)=>RR(x,-h,w,h*2,2,k.tr,k.to,1.9);
  k.bolt=(x,y)=>O(x,y,2.1,'#dfe5f5',STO,1.2);
  k.gem=(x,y,q=5,col='#ff4b5c')=>e?O(x,y,q+2.4,k.tr,k.to,1.6)+O(x,y,q,gr(lite(col,.7),deep(col,.35)),k.to,1.2)+O(x-q*.3,y-q*.35,q*.28,'#fff'):k.bolt(x,y);
  k.vent=(x,y,n=3)=>Array.from({length:n},(_,i)=>`<path d="M${x+i*6} ${y-3.5}l-2.5 7" stroke="${STO}" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>`).join('');
  k.scope=(x,y,col='#59d8ff')=>RR(x+5,y+7,4,6,1,k.st,STO,1.6)+RR(x+19,y+7,4,6,1,k.st,STO,1.6)+RR(x,y-1,28,9.5,4,k.st,STO,2)+V(`M${x+26} ${y-3}H${x+33}V${y+10.5}H${x+26}Z`,k.tr,k.to,1.8)+EL(x+33,y+3.7,2,5.4,gv(lite(col,.6),col),STO);
  k.fin=(x,y,q=1)=>e===2?V(`M${x} ${y}L${x-13*q} ${y-15*q}L${x+15*q} ${y}Z`,k.tr,k.to,1.8):'';
  k.glow=(x,y,q,col)=>e===2?halo(x,y,q,col,.85):'';
  return k;
}
Object.assign(WEAPONS,{
 // Fusil à fléchettes : long canon fin, chargeur de fléchettes
 sarbacane:r=>{const k=gunKit(r);return k.stock()+k.grip()+V('M10 9H34L31 27H7Z',k.st,STO)+[13,20,27].map(x=>V(`M${x} 9V-3L${x+2} -7L${x+4} -3V9Z`,'#ff5a5f','#5c0a1c',1.2)).join('')
  +RR(22,-6.5,66,13,3,k.m,k.o)+[40,60].map(x=>RR(x,-8.2,5,16.4,2,k.m,k.o,1.8)).join('')+RR(-38,-11,62,21,5,k.st,STO)+V('M-34 -11H14L20 -2H-28Z',k.m,k.o,1.8)+k.vent(-6,4)+k.band(24,9)+k.fin(70,-6,.8)
  +V('M84 -10H97Q101 0 97 10H84Q81 0 84 -10Z',k.tr,k.to)+EL(98,0,2.6,6.6,'#1a0c14',k.to)+k.scope(-20,-23)+k.gem(-26,3)+k.glow(98,0,22,'#ffe27a')+W('M28 -3.500H80',.6,1.8)},
 // Fusil à pompe : deux gros canons, réservoir de riz vitré
 riz:r=>{const k=gunKit(r);return k.stock()+k.grip(-22)+RR(16,-13,66,13.5,4,k.m,k.o)+RR(16,1,66,13.5,4,k.m,k.o)+RR(34,-1,26,19,6,k.e?k.st:k.wood,k.e?STO:WDO)+`<path d="M40 5V14M46 5V14M52 5V14" stroke="${STO}" stroke-width="2.2" opacity=".6"/>`
  +V('M80 -16H94L98 -13V15L94 18H80Z',k.tr,k.to)+EL(97,-6.5,2.8,5.6,'#1a0c14',k.to)+EL(97,8,2.8,5.6,'#1a0c14',k.to)
  +RR(-38,-13,58,26,6,k.st,STO)+V('M-34 -13H12L18 -3H-26Z',k.m,k.o,1.8)+RR(-22,-39,38,25,9,gv('#eaf4ff','#a9c8ee'),STO)+V('M-19 -29Q-10 -35 -2 -30Q7 -35 13 -29V-22Q13 -17 8 -17H-14Q-19 -17 -19 -22Z',gv('#ffffff','#e6dfcf'),'#a99d86',1.2)+`<path d="M-14 -26l4 -2M-6 -22l4 1M2 -27l4 1M-10 -20l3 0M6 -21l4 -2" stroke="#b9ab8e" stroke-width="1.8" stroke-linecap="round"/>`+W('M-18 -34Q-17 -37 -12 -37',.95,2.6)+RR(-24,-19,42,6,2,k.tr,k.to,1.8)
  +k.gem(-26,4,5,'#3f9bff')+k.vent(0,5)+k.fin(66,-13,.9)+k.glow(98,1,26,'#ffd84a')+W('M22 -9.500H76',.6,1.8)},
 // Arbalète : branches recourbées, deux baguettes laquées à pointe d'or
 baguettes:r=>{const k=gunKit(r);return k.stock()+k.grip()+`<path d="M44 -40L0 -5L44 42" fill="none" stroke="#fff3d6" stroke-width="2.4"/><path d="M44 -40L0 -5L44 42" fill="none" stroke="#8c7a5c" stroke-width=".8"/>`
  +V('M40 -4Q66 -14 60 -30Q56 -40 42 -44Q38 -42 42 -37Q50 -33 49 -25Q47 -15 32 -9Z',k.m,k.o)+V('M40 6Q66 16 60 32Q56 42 42 46Q38 44 42 39Q50 35 49 27Q47 17 32 11Z',k.m,k.o)+W('M54 -28Q53 -36 46 -40M55 24Q56 18 48 12',.6,2.2)+O(43,-41,3.6,k.tr,k.to,1.6)+O(43,43,3.6,k.tr,k.to,1.6)
  +RR(-38,-9,86,19,5,k.st,STO)+V('M-34 -9H28L36 0H-28Z',k.m,k.o,1.8)+[-13.5,-8].map((y,i)=>V(`M-14 ${y-2.2}L86 ${y-1.2}L96 ${y+.4}L86 ${y+1.8}L-14 ${y+2.4}Z`,gv('#ff7a6b','#b3152b'),'#4c0614',1.5)+V(`M78 ${y-1.4}L98 ${y+.4}L78 ${y+2}Z`,k.tr,k.to,1.3)).join('')
  +RR(34,-14,14,30,5,k.tr,k.to)+k.gem(41,2,4.5,'#38d98a')+k.scope(-26,-29)+k.bolt(-28,5)+k.vent(-4,5)+k.glow(96,-10,20,'#ff8a5a')},
 // Lance-patate : barillet apparent, canon très large
 patate:r=>{const k=gunKit(r);const sp=(x,y,a,b)=>EL(x,y,a,b,gr('#ffdf9a','#b87a35'),'#5a300c')+O(x-2,y-1,1,'#7a4a1c')+O(x+2.5,y+2,1,'#7a4a1c');
  return k.stock()+k.grip(-24)+RR(34,-16,48,32,6,k.m,k.o)+W('M38 -10H76',.6,2.4)+RR(-38,-12,40,24,6,k.st,STO)+V('M-34 -12H-4L0 -3H-26Z',k.m,k.o,1.8)
  +RR(-2,-23,40,46,11,k.st,STO)+RR(2,-20,32,11,5,'#1c1730',STO,1.4)+RR(2,-5.5,32,12,5,'#1c1730',STO,1.4)+RR(2,10,32,10.5,5,'#1c1730',STO,1.4)+sp(18,-14.5,12,4.5)+sp(18,.5,12.5,5)+sp(18,15,12,4.4)+k.band(-5,17,6)+k.band(35,21,6)
  +V('M78 -20H92L97 -16V16L92 20H78Z',k.tr,k.to)+EL(95.5,0,5,14.5,'#1a0c14',k.to)+sp(95,1,4,9)+k.gem(-24,3,4.6)+V('M46 -16V-25H50L54 -16Z',k.st,STO,1.8)+k.fin(66,-16,1)+k.vent(52,7)+k.glow(98,0,28,'#ff9a3a')},
 // Rayon de jade : deux mâchoires magnétiques autour d'un cristal
 jaderay:r=>{const k=gunKit(r),J='#38f0a4';return k.stock()+k.grip()+halo(74,0,34,J,.55+k.e*.2)+V('M58 0L68 -11L98 0L68 11Z',gv('#dcfff0','#3be8a0','#0d8a5a'),'#04492f')+W('M66 -7L90 -1L68 0Z',.75)
  +V('M26 -10L48 -21H82L92 -13L78 -12H56L42 -4H26Z',k.m,k.o)+V('M26 10L48 21H82L92 13L78 12H56L42 4H26Z',k.m,k.o)+W('M48 -18H80',.7,2)+RR(-38,-12,66,24,6,k.st,STO)+V('M-34 -12H16L24 -3H-26Z',k.m,k.o,1.8)
  +RR(-14,-1.5,34,9,4.5,'#0c2a24',STO,1.6)+RR(-11,.8,28,4.4,2.2,gv('#dcfff0',J),J,.5)+`<path d="M-4 0V6.500M4 0V6.500M12 0V6.5" stroke="#0c2a24" stroke-width="1.8"/>`+k.band(24,14)+k.band(58,0,0)+V('M52 -22L60 -29L68 -22Z',k.tr,k.to,1.8)+V('M52 22L60 29L68 22Z',k.tr,k.to,1.8)+k.gem(-26,3,4.6,J)+k.scope(-22,-25,J)+k.fin(38,-16,.8)},
 // Lance-fusées : tube d'épaule, fusée prête à partir, tuyère à l'arrière
 fusee:r=>{const k=gunKit(r);return k.grip(-6)+k.grip(26)+V('M-52 -14L-70 -21V23L-52 16Z',k.tr,k.to)+EL(-69.5,1,3.4,17,'#1a0c14',k.to)+V('M76 -11H86Q102 -8 107 1Q102 10 86 13H76Z',gv('#ff8a78','#c8202f'),'#4c0614')+V('M90 -9.500Q102 -7 107 1Q102 9 90 11.500Z',gv('#fff6dc','#e2b978'),'#5a2b0c',1.8)
  +RR(-54,-16,132,33,7,k.m,k.o)+W('M-46 -10.500H70',.65,2.8)+RR(-30,-16,26,33,2,k.st,STO)+RR(38,-16,12,33,2,k.st,STO)+k.band(-56,19,7)+k.band(72,19,8)
  +V('M16 -9L19 -2.500L26 -2L20.5 2.500L22.5 9.500L16 5.500L9.5 9.500L11.5 2.500L6 -2L13 -2.500Z',GOLD,GO,1.6)+k.vent(-24,1)+RR(-26,-32,30,15,4,k.st,STO)+RR(-1,-30,7,11,2,gv('#c9f6ff','#2a8fd6'),STO,1.6)+k.gem(44,1,4)+k.fin(60,-16,1)+k.fin(-42,-16,1)+k.glow(-72,1,26,'#ff8a2a')+k.glow(104,1,20,'#ffe27a')},
 // Gueule de dragon : canon écaillé, mâchoires ouvertes sur le feu
 dragon:r=>{const k=gunKit(r);return k.stock()+k.grip()+halo(86,2,30,'#ff7a1a',.95)+V('M44 6L58 12L90 11L98 17L80 25Q58 29 42 18Z',k.m,k.o)+V('M62 13L65 5L69 12ZM75 12L78 4.500L82 11.500Z','#fff8e6','#5a2b0c',1.2)
  +V('M52 -4L88 0L84 9L54 11Z',gv('#fff3a0','#ff7a1a'),'#a8300a',1)+RR(-38,-13,84,26,6,k.st,STO)+[-30,-16,-2,12,26].map(x=>V(`M${x} -13H${x+16}V-4Q${x+8} 6 ${x} -4Z`,k.m,k.o,1.7)).join('')
  +V('M38 -16Q50 -28 68 -25L84 -19Q100 -17 103 -7L100 -1L88 -4L62 0L40 14Q34 0 38 -16Z',k.m,k.o)+W('M50 -20Q60 -23 72 -19',.7,2.4)+V('M70 -2L73 7L77 -3ZM84 -4L87 5L91 -3.500Z','#fff8e6','#5a2b0c',1.2)
  +V('M52 -23Q40 -28 34 -46Q50 -42 64 -25Z',k.tr,k.to)+V('M42 -18Q28 -20 18 -32Q34 -32 48 -23Z',k.tr,k.to)+V('M60 -15L78 -11Q73 -4 66 -6Q60 -9 60 -15Z',gv('#fff6b0','#ffb020'),STO,1.6)+EL(69,-10,1.7,3.6,'#1a0c14')+O(97,-10,1.8,'#1a0c14')
  +k.band(34,15,6)+k.band(-41,14,6)+[-22,-4].map(x=>V(`M${x} -13L${x-5} -25L${x+13} -13Z`,k.tr,k.to,1.7)).join('')+k.gem(-29,7,3.8)+k.glow(100,4,24,'#ffe27a')}
});
