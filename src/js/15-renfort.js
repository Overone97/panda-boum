// Renfort : un panda roux accroché à son drone. Même famille de dessin que la bande, silhouette et couleurs à lui
const ROTORS=[[22,-104],[178,-104]];
const allyArt=()=>{
  const O='#e0702f',D='#8f3410',W='#fff3e2';
  const tail=`<path d="M136 190Q196 206 204 150Q206 118 184 116" fill="none" stroke="#5c1d05" stroke-width="37" stroke-linecap="round"/><path d="M136 190Q196 206 204 150Q206 118 184 116" fill="none" stroke="${O}" stroke-width="30" stroke-linecap="round"/><path d="M136 190Q196 206 204 150Q206 118 184 116" fill="none" stroke="${D}" stroke-width="30" stroke-dasharray="13 17" stroke-dashoffset="-14"/>`;
  const ear=k=>`<g transform="${k<0?'translate(200 0) scale(-1 1)':''}">${V('M30 62Q18 22 34 12Q60 14 74 34Z',gv('#f08a48','#b8481a'),'#5c1d05',3.2)}${V('M38 48Q32 28 40 23Q54 26 60 36Z',gv('#ffffff','#f3d9c0'),'#c98a5a',1.4)}</g>`;
  const cheek=k=>`<g transform="${k<0?'translate(200 0) scale(-1 1)':''}"><path d="M28 88Q42 92 52 112Q60 128 78 134Q50 136 36 118Q28 104 28 88Z" fill="${W}"/><ellipse cx="66" cy="54" rx="13" ry="7.500" transform="rotate(-22 66 54)" fill="${W}"/></g>`;
  // Le drone : coque blindée, bras, moteurs. Les hélices tournent, elles sont dessinées en direct
  const drone=`<path d="M62 126L84 -82M138 126L116 -82" stroke="#2a2035" stroke-width="7"/><path d="M62 126L84 -82M138 126L116 -82" stroke="#ffcf5a" stroke-width="3"/>`
   +ROTORS.map(([x])=>V(`M100 -92L${x} -98V-88L100 -76Z`,gv('#8c94b8','#3f4566'),'#1d1a33',3)+V(`M${x-9} -104h18v20h-18z`,gv('#ffd76a','#c9791a'),'#5c2d05',3)).join('')
   +V('M62 -92Q66 -116 100 -118Q134 -116 138 -92Q134 -70 100 -68Q66 -70 62 -92Z',gv('#7fe0b4','#1f8f66','#0c5a42'),'#04382a',3.4)+W1('M74 -100Q82 -110 104 -111',.6)
   +`<circle cx="100" cy="-89" r="11" fill="#12202e" stroke="#04382a" stroke-width="3"/><circle cx="100" cy="-89" r="6" fill="#ff5a4a"/><circle cx="97.500" cy="-91.500" r="2" fill="#fff"/>`;
  const goggles=V('M34 50Q100 22 166 50L163 66Q100 40 37 66Z',gv('#6b4a34','#33201a'),'#1a0e0a',3)+[74,126].map(x=>V(`M${x-19} 44Q${x} 30 ${x+19} 44Q${x+20} 62 ${x} 63Q${x-20} 62 ${x-19} 44Z`,gv('#ffe9a0','#d98a1a'),'#5c2d05',3)+`<ellipse cx="${x}" cy="48" rx="12.500" ry="9.500" fill="${gv('#d6fbff','#3aa6d8')}"/>`+W1(`M${x-7} 45q4 -5 9 -5`,.85)).join('');
  return panda({fur:O,black:'#3a2226',hi:'#7a4a48',iris:'#2f8f5a',eye:'fier',noEars:1,back:tail,headIn:cheek(1)+cheek(-1),mouth:'open',over:ear(1)+ear(-1),hat:goggles,bodyOver:L('M66 134L128 200M134 134L72 200','#ffcf5a',6),weapon:'jaderay_6'}).replace(/<ellipse cx="100" cy="224"[^>]*\/>/,'')+drone;
};
const W1=(d,o)=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="${o}"/>`;
