// Poissons de l'étang et compagnons, dessinés en SVG
// Poisson : [nom, corps, ventre, nageoires, forme, détail]
const FISH=[['Gardon','#b9c6d6','#eef4fa','#e8534f',0],['Poisson rouge','#ff8a2a','#ffd08a','#ff6a1f',0],['Guppy','#4fc3d9','#c9f4fb','#ff6fae',1],['Carpe koï','#fff3e6','#ffffff','#ff7043',0,'koi'],
 ['Combattant','#7a4fd0','#c4a6ff','#e8534f',1],['Poisson-coffre','#ffd84a','#fff3b0','#d9962a',2,'pois'],['Poisson-chat','#7d8799','#d5dce8','#5b6b8c',0,'mous'],['Brochet','#6fae4a','#d5f0b0','#3f7d3a',3,'raie'],
 ['Esturgeon','#5f86ad','#cfe3f7','#2f4f80',3,'dos'],['Poisson-lanterne','#3b3170','#7b6bd0','#ffe066',2,'lamp'],['Poisson de jade','#2fb87a','#a4ffd3','#17845a',0,'gem'],['Poisson de feu','#e8334f','#ffb36b','#ffc93a',1,'raie'],
 ['Poisson-dragon','#d63b4a','#ffe9a8','#f7c948',3,'drag'],['Poisson céleste','#4f5fe0','#bcd0ff','#cfe9ff',1,'star'],['Poisson royal','#ffc93a','#fff3b0','#b3263e',0,'roi'],['Roi de l\'étang','#fff1b8','#ffffff','#8d5cf0',1,'roi']];
function fishArt(r){
  const [,b,v,f,sh,d]=FISH[r],W=[44,36,38,54][sh],H=[28,24,35,20][sh],T=sh===1?1.5:1;
  return P(`M${-W+8} 0Q${-W-14*T} ${-26*T} ${-W-30*T} ${-24*T}Q${-W-20*T} 0 ${-W-30*T} ${24*T}Q${-W-14*T} ${26*T} ${-W+8} 0Z`,f)+P(`M-14 ${-H+5}Q-4 ${-H-22*T} 20 ${-H-8*T}L18 ${-H+7}Z`,f)+P(`M-6 ${H-5}Q-6 ${H+16} 14 ${H+10}L14 ${H-6}Z`,f)
  +P(`M${W} 0Q${W*.6} ${-H} 0 ${-H}Q${-W*.8} ${-H} ${-W} 0Q${-W*.8} ${H} 0 ${H}Q${W*.6} ${H} ${W} 0Z`,b)+`<path d="M${W-8} ${H*.28}Q0 ${H*.55} ${-W+12} ${H*.2}Q${-W*.6} ${H-4} 0 ${H-4}Q${W*.55} ${H-5} ${W-8} ${H*.28}Z" fill="${v}"/>`
  +(d==='koi'?`<ellipse cx="4" cy="${-H*.45}" rx="15" ry="9" fill="#ff7043"/><ellipse cx="-24" cy="-3" rx="9" ry="8" fill="#ff7043"/>`:'')+(d==='pois'?[[-18,-14],[0,-20],[-6,0],[-26,4],[12,-10]].map(([x,y])=>C(x,y,3.5,'#8a5836',0)).join(''):'')
  +(d==='raie'?L(`M-24 ${-H*.6}V${H*.3}M-10 ${-H*.75}V${H*.4}M4 ${-H*.8}V${H*.4}`,f,5):'')+(d==='dos'?[-26,-10,6].map(x=>P(`M${x} ${-H+4}l6 -11l7 10z`,f,3)).join(''):'')
  +(d==='gem'?P('M-14 -8L-4 -18L8 -8L-3 8Z','#d5ffe9',3):'')+(d==='star'?`<path d="M-8 -14l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#fff"/>`:'')
  +(d==='lamp'?L(`M14 ${-H}Q26 -66 48 -50`,INK,4)+C(50,-46,9,'#ffe066',4):'')+(d==='mous'?L(`M${W-4} 6Q${W+18} 8 ${W+16} 24M${W-8} 10Q${W+4} 22 ${W-4} 32`,INK,4):'')
  +(d==='drag'?P(`M12 ${-H}L4 ${-H-24}L28 ${-H+2}Z`,'#f7c948',4)+L(`M${W-6} 4Q${W+20} -2 ${W+18} -20`,'#f7c948',5):'')+(d==='roi'?P(`M4 ${-H+4}L0 ${-H-24}L12 ${-H-12}L20 ${-H-28}L28 ${-H-10}L40 ${-H-18}L34 ${-H+10}Z`,'#ffe066',4):'')
  +P(`M-4 4Q-18 14 -22 8Q-18 -4 -4 -2Z`,f,3.5)+C(W*.52,-H*.2,7.5,'#fff',3.5)+C(W*.56,-H*.18,3.8,'#1c1426',0)+L(`M${W-6} ${H*.22}Q${W-13} ${H*.36} ${W-18} ${H*.22}`,INK,3);
}
const fishPic=(r,w=90)=>`<svg viewBox="-92 -68 164 124" style="width:${w}%;height:auto" aria-hidden="true">${fishArt(r)}</svg>`;

// Compagnons : une silhouette ronde, des oreilles et des détails propres à chacun
const PETS=['Pousse','Gyoza','Grenouille','Canard','Lapin de lune','Panda roux','Grue','Renard','Bébé tigre','Phénix','Bébé dragon','Lion gardien'];
const pE=(x=13,y=-34)=>C(-x,y,4.5,'#1c1426',0)+C(x,y,4.5,'#1c1426',0)+C(-x+1.5,y-1.5,1.6,'#fff',0)+C(x+1.5,y-1.5,1.6,'#fff',0);
const pM=y=>L(`M-6 ${y}q3 5 6 0q3 5 6 0`,INK,3);
const pC=y=>C(-24,y,5,'#ff8fa0',0)+C(24,y,5,'#ff8fa0',0);
const pB=(c,h=62,w=36)=>P(`M${-w} -8Q${-w-4} ${-h} 0 ${-h}Q${w+4} ${-h} ${w} -8Q${w-6} 4 0 4Q${-w+6} 4 ${-w} -8Z`,c);
const belly=c=>`<path d="M-20 -4Q-22 -24 0 -24Q22 -24 20 -4Q10 0 0 0Q-10 0 -20 -4Z" fill="${c}"/>`;
const PETART=[
 ()=>pB('#a5e66b',54)+P('M0 -54Q-26 -58 -24 -80Q-2 -80 0 -54Q4 -78 26 -76Q24 -56 0 -54Z','#5fa532',4)+pE(12,-28)+pM(-20)+pC(-20),
 ()=>P('M-46 0Q-48 -50 0 -52Q48 -50 46 0Q0 10 -46 0Z','#ffe9c4')+L('M-26 -38q4 -10 8 -12M-9 -44v-10M9 -44v-10M26 -38q-4 -10 -8 -12','#c99a5b',4)+pE(13,-22)+pM(-14)+pC(-14),
 ()=>C(-20,-56,14,'#6fbf44')+C(20,-56,14,'#6fbf44')+pB('#6fbf44',56,40)+belly('#d5f5c0')+C(-20,-57,5,'#1c1426',0)+C(20,-57,5,'#1c1426',0)+L('M-18 -34Q0 -22 18 -34',INK,4)+pC(-30),
 ()=>pB('#ffe066')+P('M-34 -22Q-54 -30 -52 -10Q-42 0 -28 -8Z','#f5b52e',4)+P('M34 -22Q54 -30 52 -10Q42 0 28 -8Z','#f5b52e',4)+pE(13,-42)+P('M-12 -34Q0 -42 12 -34Q8 -24 0 -24Q-8 -24 -12 -34Z','#ff8a2a',4)+P('M-4 -61Q-6 -78 8 -78Q4 -70 6 -61Z','#ffe066',4),
 ()=>P('M-24 -52Q-34 -100 -16 -102Q-4 -96 -8 -56Z','#fff')+P('M24 -52Q34 -100 16 -102Q4 -96 8 -56Z','#fff')+L('M-17 -90V-66M17 -90V-66','#ffb3c4',7)+pB('#fff')+pE(13,-36)+pM(-26)+pC(-26),
 ()=>L('M30 -10Q66 -14 58 -48',INK,24)+L('M30 -10Q66 -14 58 -48','#d9622a',15)+P('M-34 -48L-36 -76L-10 -62ZM34 -48L36 -76L10 -62Z','#d9622a')+pB('#d9622a')+belly('#3b3147')+P('M-30 -40Q-18 -48 -8 -38Q-12 -24 -26 -24Z','#fff3e6',0.01)+P('M30 -40Q18 -48 8 -38Q12 -24 26 -24Z','#fff3e6',0.01)+pE(14,-38)+pM(-28),
 ()=>L('M-10 0V-14M10 0V-14','#3b3147',5)+P('M-36 -20Q-30 -48 0 -46Q36 -44 40 -18Q10 -4 -36 -20Z','#fff')+P('M14 -40Q48 -42 50 -16Q30 -16 14 -40Z','#3b3147',4)+L('M-20 -34Q-36 -56 -20 -80',INK,17)+L('M-20 -34Q-36 -56 -20 -80','#fff',9)+C(-16,-84,15,'#fff')+P('M-28 -92Q-16 -104 -4 -92Q-16 -88 -28 -92Z','#e8334f',4)+C(-18,-83,3.5,'#1c1426',0)+P('M-2 -86L20 -80L-2 -76Z','#f7c948',4),
 ()=>L('M30 -10Q70 -10 62 -50',INK,28)+L('M30 -10Q70 -10 62 -50','#ff9640',19)+C(62,-52,9,'#fff',0)+P('M-34 -46L-42 -86L-6 -62ZM34 -46L42 -86L6 -62Z','#ff9640')+pB('#ff9640')+belly('#fff')+pE(14,-40)+P('M-5 -34H5L0 -28Z',INK,1)+pM(-26)+pC(-28),
 ()=>C(-26,-58,12,'#ffc04a')+C(26,-58,12,'#ffc04a')+pB('#ffc04a')+belly('#fff')+L('M0 -60V-50M-10 -58V-51M10 -58V-51M-34 -30l10 3M-35 -18l10 1M34 -30l-10 3M35 -18l-10 1',INK,5)+pE(14,-38)+P('M-5 -32H5L0 -27Z','#ff8fa0',2)+pM(-25),
 ()=>P('M-28 -20Q-80 -30 -74 -76Q-54 -62 -44 -66Q-40 -46 -24 -44Z','#ff6a1f')+P('M28 -20Q80 -30 74 -76Q54 -62 44 -66Q40 -46 24 -44Z','#ff6a1f')+pB('#ffc93a')+P('M-10 -60Q-16 -84 -2 -80Q2 -98 10 -80Q20 -82 10 -60Z','#e8334f',4)+pE(13,-40)+P('M-7 -34H7L0 -22Z','#ff8a2a',4)+belly('#fff0a0'),
 ()=>P('M-30 -30Q-66 -48 -58 -70Q-40 -66 -24 -48Z','#d9484f',4)+P('M30 -30Q66 -48 58 -70Q40 -66 24 -48Z','#d9484f',4)+P('M-18 -56L-26 -84L-4 -62ZM18 -56L26 -84L4 -62Z','#f7c948',4)+pB('#2ea58c')+belly('#ffe9a8')+pE(14,-40)+C(-5,-28,2,INK,0)+C(5,-28,2,INK,0)+pM(-23)+pC(-28),
 ()=>[0,1,2,3,4,5,6,7].map(i=>C(Math.cos(i*.785)*32,-36+Math.sin(i*.785)*30,15,'#f5b52e')).join('')+pB('#fff1b8',58,32)+pE(12,-38)+P('M-7 -33H7L0 -25Z','#e8334f',3)+pM(-23)+P('M-10 -62L0 -82L10 -62Z','#e8334f',4)+pC(-26)];
const petSVG=r=>`<ellipse cx="0" cy="3" rx="36" ry="7" fill="${INK}" opacity=".18"/>`+PETART[r]();
const petPic=(r,w=80)=>`<svg viewBox="-82 -108 164 120" style="width:${w}%;height:auto" aria-hidden="true">${petSVG(r)}</svg>`;
Object.assign(ICONS,{
 etang:`<g transform="translate(3 2) scale(.56)">${fishArt(1)}</g>`,
 amis:`<g transform="translate(-3 24) scale(.62)">${PETART[5]()}</g>`,
 chasse:`<g transform="translate(-4 28) scale(.6)">${THIEF}</g>`,
 ambre:P('M-14 -22H14L24 -4L10 22H-10L-24 -4Z','#ff9a2a',4)+P('M-8 -12H8L13 -3L5 11H-5L-13 -3Z','#ffd08a',2),
 boost:P('M0 -28L22 -4H10V24H-10V-4H-22Z','#7be08a',4)});
