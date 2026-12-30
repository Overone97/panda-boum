// Décors, armes, boss et icônes, dessinés en SVG
const weaponArt=k=>{const [t,r]=k.split('_');return `<g transform="translate(100 168) rotate(-12.6)">${WEAPONS[t](+r||0)}</g>`};
const wrap=(vb,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}">${s}</svg>`;
// Images en pâte dans les menus : même cadre SVG qu'avant, l'image sculptée dedans
const icon=(k,size=40)=>`<svg viewBox="-32 -32 64 64" width="${size}" height="${size}" aria-hidden="true">${pateImg('i_'+k)||ICONS[k]}</svg>`;
const weaponIcon=(k,size=76)=>{const b=PATE['w_'+k]||PATE.w_sarbacane_0,x=b[0]+b[2]/2,y=b[1]+b[3]/2;return `<svg viewBox="${x-66} ${y-41.6} 132 83.2" style="overflow:visible" width="${size}" height="${size*.63}" aria-hidden="true">${pateImg('w_'+k)}</svg>`};
const pandaIcon=(k,size=80,w)=>`<svg viewBox="-98 -186 196 208" width="${size}" height="${size*1.06}" aria-hidden="true">${pateImg('p_'+k)}${w?`<g transform="translate(6 -36) rotate(-12)">${pateImg('w_'+w)}</g>`:''}</svg>`;

// Bambou géant d'un monde : [tige, reflet, nœud, feuille]
function bambooSVG(c,extra){
  const lf=(x,y,r,s)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${P('M0 0Q10 -18 34 -14Q24 6 0 0Z',c[3],4)}</g>`;
  return `<ellipse cx="0" cy="2" rx="62" ry="15" fill="${INK}" opacity=".2"/>`+[[-27,-138,-6],[25,-158,7],[0,-200,0]].map(([dx,h,a])=>
   `<g transform="translate(${dx} 0) rotate(${a})">${P(`M-15 0V${h}H15V0Z`,c[0])}${L(`M-7 -6V${h+8}`,c[1],6)}${[.25,.5,.75].map(k=>P(`M-18 ${h*k}h36v9h-36z`,c[2],4)).join('')}${lf(8,h+6,-10,1.45)}<g transform="scale(-1 1)">${lf(8,h+16,-4,1.35)}</g>${lf(0,h,-62,1.25)}</g>`).join('')+(extra||'');
}
const snow=P('M-46 -134Q-28 -152 -10 -136Q-4 -128 -14 -124Q-24 -130 -30 -120Q-44 -120 -46 -134Z','#fff',4)+P('M-18 -196Q0 -216 18 -196Q22 -180 10 -184Q0 -190 -8 -180Q-22 -182 -18 -196Z','#fff',4);
const lamp=`<g transform="translate(34 -92)">${L('M0 -22V-14',INK,4)}${P('M-15 -10Q0 -20 15 -10Q22 4 15 18Q0 26 -15 18Q-22 4 -15 -10Z','#ff5a4a',4)}${L('M-5 -12Q-9 4 -5 20M5 -12Q9 4 5 20','#ffc36b',3)}</g>`;
const ember=[[-26,-60],[6,-110],[24,-70],[0,-40]].map(([x,y])=>L(`M${x} ${y}l7 12l-9 9l6 13`,'#ff8a2a',5)).join('');
const seal=`<g transform="translate(0 -92)">${P('M-15 -26H15V26H-15Z','#fff3d6',4)}${L('M-7 -14H7M0 -14V14M-7 0H7','#d63b4a',4)}</g>`;

const eyes=(x,y,g,c='#fff')=>[-1,1].map(k=>C(x+k*g,y,13,c,4)+C(x+k*(g-3),y+2,6,'#1c1426',0)+L(`M${x+k*(g+15)} ${y-17}L${x+k*(g-13)} ${y-7}`,INK,7)).join('');
const FOOT=(c)=>P('M62 214Q58 240 90 240Q112 238 106 212Z',c)+P('M178 214Q182 240 150 240Q128 238 134 212Z',c);
const shadow='<ellipse cx="120" cy="238" rx="96" ry="14" fill="#2a2035" opacity=".22"/>';
const BOSS={
 crapaud:['Crapaud des marais',''],kraken:['Kraken des profondeurs',''],phenix:['Phénix de l\'orage',''],renard:['Renard aux neuf feuilles',''],guimauve:['Ogre Guimauve',''],vapeur:['Taureau à vapeur',''],
 sanglier:['Sanglier blindé',shadow+FOOT('#5b3a33')+P('M120 40Q206 40 212 138Q210 226 120 226Q30 226 28 138Q34 40 120 40Z','#9a6350')+P('M50 60Q24 34 44 16Q70 22 76 48ZM190 60Q216 34 196 16Q170 22 164 48Z','#7a4a3e')+P('M52 70Q58 16 120 14Q182 16 188 70Q120 46 52 70Z','#93a4c2')+C(80,46,5,'#f7c948',3)+C(120,34,5,'#f7c948',3)+C(160,46,5,'#f7c948',3)+eyes(120,98,34)+P('M82 138Q120 116 158 138Q164 176 120 178Q76 176 82 138Z','#e39a86')+C(105,148,7,INK,0)+C(135,148,7,INK,0)+P('M78 166Q54 162 52 128Q72 134 90 156ZM162 166Q186 162 188 128Q168 134 150 156Z','#fff3df')+P('M44 184Q120 214 196 184L190 206Q120 236 50 206Z','#93a4c2')],
 singe:['Roi des voleurs',shadow+L('M196 200Q250 190 236 140Q226 116 210 132',INK,20)+L('M196 200Q250 190 236 140Q226 116 210 132','#b0703f',11)+FOOT('#b0703f')+P('M120 118Q186 118 188 172Q186 226 120 226Q54 226 52 172Q54 118 120 118Z','#b0703f')+P('M120 140Q156 142 156 178Q152 212 120 212Q88 212 84 178Q84 142 120 140Z','#ffdca8')+C(34,84,24,'#ffdca8')+C(206,84,24,'#ffdca8')+P('M120 22Q198 24 198 86Q194 142 120 142Q46 142 42 86Q42 24 120 22Z','#b0703f')+P('M120 58Q136 38 164 50Q186 66 172 96Q172 132 120 132Q68 132 68 96Q54 66 76 50Q104 38 120 58Z','#ffdca8')+eyes(120,80,28)+P('M88 106Q120 118 152 106Q148 130 120 130Q92 130 88 106Z','#8c2b45',4)+P('M100 110l6 9 6 -8M128 111l6 8 6 -9','#fff',3)+P('M74 30L66 -14L94 8L120 -20L146 8L174 -14L166 30Q120 14 74 30Z','#ffd84a')+C(120,10,7,'#e8334f',4)+P('M22 150Q-6 160 4 196Q24 220 50 196Q58 168 40 150Z','#d9a441')+L('M14 176q14 -10 26 2','#8a5a1c',5)],
 yeti:['Yéti grognon',shadow+FOOT('#7fb6dd')+P('M120 26Q140 14 150 32Q176 26 180 52Q206 58 200 84Q222 100 208 124Q224 150 204 168Q206 200 178 206Q164 230 120 226Q76 230 62 206Q34 200 36 168Q16 150 32 124Q18 100 40 84Q34 58 60 52Q64 26 90 32Q100 14 120 26Z','#eaf6ff')+P('M62 52Q34 34 40 2Q60 10 82 36ZM178 52Q206 34 200 2Q180 10 158 36Z','#6b7fae')+P('M120 62Q174 60 172 102Q168 146 120 146Q72 146 68 102Q66 60 120 62Z','#7fb6dd')+eyes(120,92,28)+P('M84 118Q120 108 156 118Q152 140 120 140Q88 140 84 118Z','#2b3a63',4)+P('M94 117l7 11 7 -13M132 115l7 13 7 -11','#fff',3)+L('M84 178l10 12 10 -12M112 190l10 12 10 -12M140 176l10 12 10 -12','#b9d9ee',6)],
 lion:['Gardien de pierre',shadow+FOOT('#7d8799')+[[60,60],[90,36],[120,28],[150,36],[180,60],[196,94],[194,130],[44,94],[46,130]].map(([x,y])=>C(x,y,27,'#5f9e7e')).join('')+P('M120 128Q186 126 190 178Q188 226 120 226Q52 226 50 178Q54 126 120 128Z','#a9b3c4')+P('M120 46Q184 48 184 102Q180 152 120 152Q60 152 56 102Q56 48 120 46Z','#c3ccd9')+eyes(120,88,30,'#ffe066')+P('M104 104Q120 96 136 104Q132 118 120 118Q108 118 104 104Z','#7d8799',4)+P('M80 124Q120 134 160 124Q154 148 120 148Q86 148 80 124Z','#4a3346',4)+P('M88 126l8 12 8 -10M136 128l8 10 8 -12','#fff',3)+P('M84 176H156V212H84Z','#d63b4a')+L('M104 184V204M120 184V204M136 184V204','#f7c948',5)+L('M66 70l10 12l-8 10M170 150l-10 10l8 10','#7d8799',4)],
 lave:['Démon de lave',shadow+P('M120 6Q140 -30 134 -2Q166 -16 156 16Q196 10 182 48H58Q44 10 84 16Q74 -16 106 -2Q100 -30 120 6Z','#ff8a2a')+FOOT('#3a2a3a')+P('M120 30Q210 32 210 134Q208 226 120 226Q32 226 30 134Q30 32 120 30Z','#4a3346')+L('M52 90l20 16l-10 22l16 18M188 90l-20 16l10 22l-16 18M96 206l12 -18l18 10l16 -16','#ff8a2a',8)+P('M54 58Q14 50 14 6Q38 14 78 40ZM186 58Q226 50 226 6Q202 14 162 40Z','#f1e2c8')+eyes(120,96,32,'#ffe066')+P('M70 136Q120 152 170 136Q164 180 120 180Q76 180 70 136Z','#ff8a2a')+P('M80 140l10 16 11 -12M139 144l11 12 10 -16M100 178l9 -13 10 14M122 179l9 -14 10 12','#fff3df',3)],
 dragon:['Dragon ancien',shadow+P('M50 150Q-24 140 -20 56Q4 70 18 62Q20 84 40 82Q40 104 66 108Z','#d9484f')+P('M190 150Q264 140 260 56Q236 70 222 62Q220 84 200 82Q200 104 174 108Z','#d9484f')+FOOT('#1f7a68')+P('M120 104Q190 104 194 168Q190 228 120 228Q50 228 46 168Q50 104 120 104Z','#2ea58c')+P('M120 128Q158 130 158 180Q154 222 120 222Q86 222 82 180Q82 130 120 128Z','#ffe9a8')+L('M90 160H150M88 180H152M94 200H146','#e5b95c',5)+P('M64 42Q28 26 32 -20Q60 -4 90 28ZM176 42Q212 26 208 -20Q180 -4 150 28Z','#f7c948')+P('M120 14Q196 16 192 74Q200 134 120 136Q40 134 48 74Q44 16 120 14Z','#2ea58c')+P('M106 20Q110 -10 120 -16Q130 -10 134 20Q120 30 106 20Z','#ff7043',4)+eyes(120,68,34,'#ffe066')+P('M78 100Q120 82 162 100Q166 130 120 132Q74 130 78 100Z','#49c9ad')+C(106,102,5,INK,0)+C(134,102,5,INK,0)+P('M88 120l7 12 8 -9M137 123l8 9 7 -12','#fff',3)+L('M80 104Q46 100 40 126M160 104Q194 100 200 126','#f7c948',6)]};
// En raid, le dragon change de forme tous les 4 niveaux : [nom, corps, pattes, museau, ailes, cornes, ventre]
const DRAGONS=[['Dragon de jade'],['Dragon de feu','#e0532f','#97301c','#ff8a5c','#ffb02e','#ffe27a','#ffe0a0'],['Dragon d\'orage','#3f7fe0','#26509c','#7db4ff','#ffd83d','#eaf4ff','#dff0ff'],
 ['Dragon de l\'ombre','#54458c','#33285c','#8a76c9','#d63bb0','#b9ff5a','#cdbcf5'],['Dragon d\'or','#f0b429','#a86d12','#ffd866','#c8202f','#fff3c4','#fff6d8'],['Dragon céleste','#eef1ff','#a9b2dd','#ffffff','#6fd6ff','#ff9ad5','#ffe6f6']];
const dragonForm=n=>Math.floor((n-1)/4)%DRAGONS.length;
const dragonSVG=n=>{const D=DRAGONS[dragonForm(n)];return ['#2ea58c','#1f7a68','#49c9ad','#d9484f','#f7c948','#ffe9a8'].reduce((s,c,i)=>D[i+1]?s.replaceAll(c,D[i+1]):s,BOSS.dragon[1])};
const THIEF=`<ellipse cx="0" cy="2" rx="34" ry="8" fill="${INK}" opacity=".2"/>`+L('M20 -20Q46 -22 40 -48',INK,12)+L('M20 -20Q46 -22 40 -48','#b0703f',6)+P('M-22 -4Q-26 -40 0 -42Q26 -40 22 -4Z','#b0703f')+C(-26,-62,9,'#ffdca8',4)+C(26,-62,9,'#ffdca8',4)+P('M0 -92Q32 -90 30 -62Q26 -38 0 -38Q-26 -38 -30 -62Q-32 -90 0 -92Z','#b0703f')+P('M-22 -70Q0 -82 22 -70Q24 -44 0 -43Q-24 -44 -22 -70Z','#ffdca8',4)+P('M-28 -74H28V-58H-28Z','#2f3352',4)+C(-10,-66,4,'#fff',0)+C(10,-66,4,'#fff',0)+P('M4 -46Q34 -52 40 -24Q40 0 14 0Q-6 -4 0 -28Z','#ffd84a',4)+L('M10 -28q10 -6 18 4','#b8861c',4);
// Le château fort des pandas : donjon, deux tours rondes, toits de feuilles et bannière
const CASTLE_SVG=(()=>{
  const cren=(x,w,y,n,c)=>Array.from({length:n},(_,i)=>P(`M${x+i*(w/(n-.4))} ${y}h${w/(n-.4)*.6}v-15h-${w/(n-.4)*.6}z`,c,4)).join('');
  const brick=l=>l.map(([x,y])=>P(`M${x} ${y}h17v8h-17z`,'#a99fb4',0)).join('');
  const slit=(x,y)=>P(`M${x-6} ${y}V${y-20}Q${x} ${y-30} ${x+6} ${y-20}V${y}Z`,'#33283f',3);
  const roof=(x,y,w,h)=>P(`M${x-w} ${y}Q${x-w*.35} ${y-h*.45} ${x} ${y-h}Q${x+w*.35} ${y-h*.45} ${x+w} ${y}Q${x} ${y+16} ${x-w} ${y}Z`,'#4fa548')+L(`M${x-w*.5} ${y-2}Q${x-w*.22} ${y-h*.5} ${x} ${y-h+12}M${x+w*.5} ${y-2}Q${x+w*.22} ${y-h*.5} ${x} ${y-h+12}`,'#2f7a34',4);
  const tower=x=>P(`M${x-31} 0V-112H${x+31}V0Q${x} 13 ${x-31} 0Z`,'#c9c0d2')+P(`M${x-38} -108h76v-17h-76z`,'#b3a8c0')+brick([[x-22,-34],[x+4,-52],[x-18,-88],[x+6,-16]])+slit(x,-58)+roof(x,-122,47,64);
  return `<ellipse cx="0" cy="6" rx="142" ry="30" fill="${INK}" opacity=".25"/>`
   +P('M-52 -8V-172H52V-8Z','#d8d0de')+P('M-60 -166h120v-19h-120z','#b9aec6')+cren(-60,120,-184,5,'#d8d0de')+brick([[-40,-150],[14,-138],[-30,-112],[24,-104]])
   +L('M0 -196V-272','#7a4a24',7)+P('M3 -271Q30 -282 48 -268Q66 -258 84 -268V-222Q66 -212 48 -223Q30 -234 3 -224Z','#e0474f',4)+C(43,-246,14,'#fff',3)+C(33,-258,5,INK,0)+C(53,-258,5,INK,0)+C(38,-246,3.6,INK,0)+C(48,-246,3.6,INK,0)
   +slit(-20,-140)+slit(20,-140)
   +P('M-98 6V-80H98V6Q0 24 -98 6Z','#cbc2d4')+cren(-66,132,-79,6,'#cbc2d4')+brick([[-58,-60],[40,-58],[-60,-28],[46,-26]])
   +P('M-31 11V-34Q-31 -66 0 -66Q31 -66 31 -34V11Q0 16 -31 11Z','#8a7f97',4)+P('M-23 11V-32Q-23 -57 0 -57Q23 -57 23 -32V11Q0 15 -23 11Z','#8a5a2c',4)+L('M-9 -52V12M8 -52V12','#5f3a17',3)+C(13,-18,3.5,'#ffd84a',2)
   +tower(-96)+tower(96);
})();
const SHOOT=P('M-10 15Q-15 -14 0 -27Q15 -14 10 15Z','#ffd23f',4)+L('M-4 6Q-7 -8 0 -16','#fff3a8',4);
const SHOTS={
 sarbacane:L('M-22 0H8',INK,9)+L('M-22 0H8','#8ed04b',4)+P('M4 -8L20 0L4 8Z','#e8534f',3)+P('M-28 -7L-14 0L-28 7Z','#fff3d6',3),
 riz:P('M-12 0Q-8 -8 2 -7Q13 -5 13 0Q12 7 0 7Q-9 7 -12 0Z','#fff',3.5),
 baguettes:L('M-32 -4L26 -3M-32 5L26 3',INK,9)+L('M-32 -4L26 -3M-32 5L26 3','#e8534f',4),
 patate:P('M-22 2Q-24 -15 -4 -15Q10 -19 20 -8Q28 8 10 14Q-16 20 -22 2Z','#d9a45b',4)+C(-8,-4,2.5,'#8a5836',0)+C(6,-6,2.5,'#8a5836',0)+C(2,6,2.5,'#8a5836',0)+L('M-14 -7Q-8 -11 0 -11','#f5d09a',3),
 jaderay:C(0,0,12,'#3fd68f',4),
 fusee:P('M-20 -7H8V7H-20Z','#d63b4a',4)+P('M8 -10L24 0L8 10Z','#f7c948',4)+P('M-36 0L-20 -6V6Z','#ff8a2a',0.01),
 dragon:C(0,0,15,'#ff8a2a',4)+C(3,-2,7,'#ffe066',0)+P('M-36 0L-13 -11V11Z','#ff8a2a',3),
 coco:C(0,0,19,'#8a5836')+C(-6,-5,3.5,INK,0)+C(5,-6,3.5,INK,0)+C(0,4,3.5,INK,0)};
const ICONS={
 etoile:P('M0 -27L8 -10L27 -8L13 5L17 24L0 14L-17 24L-13 5L-27 -8L-8 -10Z','#ffe066',4),
 missions:P('M-20 -20H20V26H-20Z','#fff3d6',4)+P('M-10 -27H10V-14H-10Z','#f7c948',4)+L('M-11 -2l4 4 7 -8M4 0H12M-11 13l4 4 7 -8M4 15H12','#4fae4a',4),
 bambou:SHOOT,
 jade:P('M-22 -8L-10 -22H10L22 -8L0 24Z','#3fd68f',4)+L('M-22 -8H22M-10 -22L-6 -8L0 24L6 -8L10 -22','#b9ffdc',3)+P('M-22 -8L-10 -22H10L22 -8L0 24Z','none',4),
 sceau:C(0,0,23,'#d63b4a',4)+C(0,0,16,'#f7c948',3)+L('M-8 6Q-10 -10 2 -9Q12 -6 5 1Q-2 6 8 8','#a3261f',4.5),
 graine:P('M0 24Q-22 12 -16 -6Q-8 -22 0 -26Q8 -22 16 -6Q22 12 0 24Z','#b56be0',4)+L('M-7 6Q-9 -6 -2 -14','#ecc6ff',4),
 puissance:P('M0 -28L8 -11L26 -16L16 1L28 14L10 13L4 28L-6 13L-24 18L-15 2L-28 -10L-9 -11Z','#ff6b5a',4),
 vitesse:P('M6 -28L-18 4H-3L-8 28L18 -6H3Z','#ffe066',4),
 recolte:P('M-24 -4H24L18 24H-18Z','#c98d56',4)+L('M-22 8H22M-8 -2L-6 22M8 -2L6 22','#8a5836',3)+`<g transform="translate(-9 -12) scale(.6)">${SHOOT}</g><g transform="translate(9 -12) scale(.6) rotate(14)">${SHOOT}</g>`,
 skins:C(-17,-15,10,'#3b3147',4)+C(17,-15,10,'#3b3147',4)+C(0,4,24,'#fff',4)+`<ellipse cx="-10" cy="2" rx="7" ry="9" fill="#3b3147"/><ellipse cx="10" cy="2" rx="7" ry="9" fill="#3b3147"/><circle cx="-9" cy="1" r="3" fill="#fff"/><circle cx="11" cy="1" r="3" fill="#fff"/>`+P('M-3 11h6l-3 4z',INK,1),
 armes:`<g transform="rotate(-28)">${P('M-28 -7H26V7H-28Z','#8ed04b',4)}${[-14,8].map(x=>P(`M${x} -10h6v20h-6z`,'#5fa532',3)).join('')}${P('M24 -11h7v22h-7z','#e8534f',4)}</g>`,
 raid:P('M-22 -6L-28 -28L-8 -19ZM22 -6L28 -28L8 -19Z','#f7c948',4)+P('M0 -22Q28 -22 26 4Q22 26 0 26Q-22 26 -26 4Q-28 -22 0 -22Z','#2ea58c',4)+C(-10,-2,6,'#ffe066',3)+C(10,-2,6,'#ffe066',3)+C(-9,-1,2,INK,0)+C(9,-1,2,INK,0)+L('M-10 14Q0 20 10 14',INK,4),
 renaissance:P('M0 -2Q-26 -30 -28 -4Q-28 12 -4 10ZM0 -2Q26 -30 28 -4Q28 12 4 10Z','#d9a5ff',4)+`<g transform="translate(0 4) scale(.8)">${P('M0 24Q-22 12 -16 -6Q-8 -22 0 -26Q8 -22 16 -6Q22 12 0 24Z','#b56be0',4)}</g>`,
 synergie:P('M-26 -18Q-10 -24 0 -14Q10 -24 26 -18V18Q10 12 0 22Q-10 12 -26 18Z','#fff3d6',4)+L('M0 -14V20',INK,4)+L('M-19 -8l12 2M-19 2l12 2M19 -8l-12 2M19 2l-12 2','#b98050',3),
 coffre:P('M-26 -2Q-26 -22 0 -22Q26 -22 26 -2Z','#c98d56',4)+P('M-26 -2H26V22H-26Z','#a8693b',4)+P('M-6 -8H6V8H-6Z','#f7c948',4),
 reglages:P('M-6 -28H6L8 -19L17 -24L24 -17L19 -8L28 -6V6L19 8L24 17L17 24L8 19L6 28H-6L-8 19L-17 24L-24 17L-19 8L-28 6V-6L-19 -8L-24 -17L-17 -24L-8 -19Z','#c3ccd9',4)+C(0,0,9,INK,0),
 cadenas:L('M-10 -4V-14Q0 -30 10 -14V-4',INK,9)+L('M-10 -4V-14Q0 -30 10 -14V-4','#c3ccd9',4)+P('M-18 -6H18V20H-18Z','#f7c948',4)+C(0,6,4,INK,0),
 boss:P('M-20 -8L-28 -28L-6 -20ZM20 -8L28 -28L6 -20Z','#e8534f',4)+C(0,2,23,'#e8534f',4)+L('M-15 -6l10 5M15 -6l-10 5',INK,4)+C(-8,3,3,INK,0)+C(8,3,3,INK,0)+L('M-9 15Q0 9 9 15',INK,4)};
