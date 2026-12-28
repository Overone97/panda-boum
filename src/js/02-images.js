// Adresse et cadre SVG d'une image en pâte (01-carte.js donne sa boîte)
const pateUrl=k=>`pate/${k}.webp?v=${PATE[k][4]}`;
const pateImg=k=>{const b=PATE[k];return b?`<image href="${pateUrl(k)}" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" preserveAspectRatio="none"/>`:''};
