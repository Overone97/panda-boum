// Boutique À BLANC : écrans, prix et effets, sans aucun paiement ni aucune pub réelle. Règles d'Alan :
// l'argent ne fait que gagner du temps, tout s'obtient aussi en jouant, et rien de payé ne passe par un tirage au hasard.
// BOU.on ne s'allume que dans l'essai (86-boutique.js), qui joue sur une copie de la partie.
const BOU={on:false};
const PRIX={2:'2,99',3:'4,99',4:'9,99',passe:'4,99',force:'2,99',confort:'9,99',suite:'6,99',x4:'8,99',auto:'2,99',ultra:'0,99'};
// Un skin acheté se porte tout de suite. Son bonus de dégâts dort jusqu'à l'étape où un joueur gratuit peut l'avoir
const EVEILSKIN={2:50,3:100,4:150};
const FUSIONGRATUITE=70;                       // étape 15-1 : fusion automatique offerte à tous
const skinDort=id=>S.bou.dort.includes(id)&&S.max<EVEILSKIN[SKIN[id].t];
const skinActif=id=>S.skins.includes(id)&&!skinDort(id);
function acheteSkin(id){const s=SKIN[id];if(!BOU.on||s.t<2||S.skins.includes(id))return false;S.skins.push(id);S.bou.dort.push(id);return true}
function achetePasse(){if(!BOU.on||S.pass.pay)return false;S.pass.pay=true;return true}
// Packs définitifs, sur les idées d'Alan : force (plus de pub automatique), conf (zéro pub), x4p (boost ×4), autop (améliorations et fusion)
function achetePack(k){if(!BOU.on||S.bou[k])return false;S.bou[k]=true;if(k==='autop')S.autoUp=true;return true}
const sansForce=()=>S.bou.conf||S.bou.force;
// Améliorations automatiques : 30 minutes contre une pub, ou pour toujours avec le pack
// Alan : 30 minutes, deux fois par jour au plus
const AUTOJOUR=2,autoReste=()=>AUTOJOUR-(S.bou.jour===today()?S.bou.pub.filter(k=>k==='auto').length:0);
const autoLibre=()=>S.bou.autoT<Date.now()+60000&&autoReste()>0,prendAuto=()=>{S.bou.autoT=Date.now()+18e5;S.autoUp=true};
const autoUpOpen=()=>!BOU.on||S.bou.autop||S.bou.autoT>Date.now();
const ultraLibre=()=>S.bou.sem!==weekKey();
function acheteUltra(){if(!BOU.on||!ultraLibre())return false;S.bou.sem=weekKey();S.ultra++;return true}
// Pubs au choix du joueur : une par jour et par emplacement
const pubLibre=k=>BOU.on&&(k==='x4'?x4Libre():k==='auto'?autoLibre():!(S.bou.jour===today()&&S.bou.pub.includes(k)));
// Dosage voulu par Alan : une pub automatique à la fin d'une partie de « Jouer » sur trois, jamais ailleurs, jamais chez un débutant
const PUBAUTO={parties:3,des:15};
function pubDue(){if(!BOU.on||sansForce()||S.max<PUBAUTO.des)return false;if(++S.bou.parties<PUBAUTO.parties)return false;S.bou.parties=0;return true}
// Boost ×4 : 30 minutes contre une pub, à reprendre quand il est fini. Sans pub, chaque boost reste à ×2
const x4On=()=>S.bou.x4p||S.bou.x4>Date.now(),x4Libre=()=>!S.bou.x4p&&S.bou.x4<Date.now()+60000;
const prendX4=()=>{S.bou.x4=Date.now()+18e5};
function pubVue(k){if(S.bou.jour!==today()){S.bou.jour=today();S.bou.pub=[]}S.bou.pub.push(k)}
// Décorations de la voie Premium : fixes et visibles, différentes à chaque saison. Déjà possédée, elle vaut son prix en éclats
function passDeco(n){const [y,m]=(S.pass.k||seasonKey()).split('-').map(Number);return DECO[((y*12+m)*12+n)*7%DECO.length]}
function giveDeco(d){if(S.deco.includes(d.id))S.shard+=RARE[d.r][5];else S.deco.push(d.id)}
