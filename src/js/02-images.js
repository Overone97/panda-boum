// Adresse et cadre SVG d'une image en pâte (01-carte.js donne sa boîte)
const pateUrl=k=>`pate/${k}.webp?v=${PATE[k][4]}`;
const pateImg=k=>{const b=PATE[k];return b?`<image href="${pateUrl(k)}" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" preserveAspectRatio="none"/>`:''};
// Une image absente de la carte est remplacée par sa cousine : jamais de sol vide ni de boss invisible
const cousin=k=>PATE[k]?k:/^sol/.test(k)?'sol0':/^rond/.test(k)?'rond0':/^(b_|dg_)/.test(k)?'b_sanglier':k;
