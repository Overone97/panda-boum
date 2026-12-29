// Règles du jeu en ligne (regles.html) : acceptées une fois avant d'écrire quoi que ce soit que d'autres liront.
// Google Play demande cet accord avant tout contenu de joueur ; Apple demande filtre, signalement, blocage et contact.
const REGLES=1;                                        // à augmenter si les règles changent : l'accord est redemandé
function regles(f){
  if(box.get('regles')===REGLES){f();return}
  sfx('ui');modal(`<h2>Jouer ensemble</h2><p>Reste gentil : pas d'insulte, de haine, de contenu sexuel, de menace ni d'arnaque. Ne donne pas d'information personnelle, ni la tienne ni celle d'un autre.</p><p>Tu peux signaler ou bloquer n'importe quel joueur. L'équipe peut effacer un message ou suspendre un compte.</p><a class="lien" href="regles.html" target="_blank" rel="noopener">Lire toutes les règles</a>`,[['Non merci',''],['J\'accepte','g',()=>{box.set('regles',REGLES);f()}]]);
}
// Supprimer son compte (migration 022). Le compte de connexion est commun aux jeux du studio :
// le serveur ne l'efface que s'il ne sert à aucun autre jeu, et le joueur est prévenu sinon.
const FINI={ok:'Compte et données supprimés',autre:'Données supprimées. Ton compte de connexion sert encore à un autre jeu du studio',banni:'Données supprimées. La suspension reste enregistrée'};
async function finCompte(){
  let r;try{r=await rpc('account_end')}catch(e){if(!/account_end/.test((e&&e.message)||''))throw e;await rpc('forget');r='autre'}
  box.set('sync',null);await NET.sb.auth.signOut({scope:'local'}).catch(()=>{});Object.assign(NET,{state:'off',user:null,board:null,adm:false});$('#b-admin').style.display='none';box.set('compte',null);return r;
}
Object.assign(ACT,{forget(){modal('<h2>Supprimer mon compte ?</h2><p>Ta sauvegarde en ligne, ton nom, tes amis, tes messages et ton compte de connexion seront effacés pour de bon. Ta partie reste sur cet appareil.</p>',[['Garder','g'],['Supprimer','r',async()=>{
  try{toast(FINI[await finCompte()]||FINI.ok)}catch(e){toast('Connexion impossible, réessaie plus tard')}redrawNet()}]])}});
Object.assign(EN,{
 'Jouer ensemble':'Playing together','Reste gentil : pas d\'insulte, de haine, de contenu sexuel, de menace ni d\'arnaque. Ne donne pas d\'information personnelle, ni la tienne ni celle d\'un autre.':'Be kind: no insults, hate, sexual content, threats or scams. Never share personal information, yours or anyone else\'s.',
 'Tu peux signaler ou bloquer n\'importe quel joueur. L\'équipe peut effacer un message ou suspendre un compte.':'You can report or block any player. The team can delete a message or suspend an account.','Lire toutes les règles':'Read all the rules','Non merci':'No thanks','J\'accepte':'I accept','Règles du jeu en ligne':'Online rules',
 'Supprimer mon compte':'Delete my account','Supprimer mon compte ?':'Delete my account?','Ta sauvegarde en ligne, ton nom, tes amis, tes messages et ton compte de connexion seront effacés pour de bon. Ta partie reste sur cet appareil.':'Your online save, name, friends, messages and sign-in account will be erased for good. Your game stays on this device.',
 'Compte et données supprimés':'Account and data deleted','Données supprimées. Ton compte de connexion sert encore à un autre jeu du studio':'Data deleted. Your sign-in account is still used by another of the studio\'s games','Données supprimées. La suspension reste enregistrée':'Data deleted. The suspension stays on record'
});
// Dans l'appli, les pages d'information s'ouvrent dans le navigateur, à leur adresse publique. Google refuse aussi
// la connexion dans une page embarquée : ses boutons y restent cachés (viaOn) tant que la connexion native n'existe pas.
if(APPLI)addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a.lien');if(a){e.preventDefault();window.open(SITE+a.getAttribute('href').replace(/^.*\//,''),'_blank')}},true);
// Bouton « retour » d'Android (appli/android) : ferme le panneau ouvert ; sur l'écran de jeu, le téléphone met l'appli de côté.
if(APPLI)window.retour=()=>{if($('#modal').classList.contains('on'))return true;if(UI.sheet){sfx('ui');closeSheet();return true}return false};
