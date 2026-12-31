// Page « Infos » (Menu) : nouveautés, astuces, vidéos et Discord. Demande d'Alan, 31 décembre 2026.
// Pour ajouter une nouveauté ou une vidéo : une ligne EN HAUT de la liste, et sa traduction plus bas.
// Le Discord des joueurs : le bouton reste caché tant que l'adresse est vide
const DISCORD='';
const YT=id=>'https://youtube.com/shorts/'+id;
// [version, date, icône, titre, texte]
const NOUV=[
 ['0.62','31/12','infos','La page Infos','Les nouveautés, les astuces et nos vidéos sont réunies ici, dans le Menu.'],
 ['0.61','30/12','bambou','Une vraie ouverture','La Brigade traverse la forêt au lancement du jeu, avec sa propre musique. Et si tu as masqué Pousse, un bouton du Menu le rappelle.'],
 ['0.57','30/12','missions','Pousse te conseille','Pousse te propose la chose la plus utile à faire, une seule à la fois. Les membres de ta guilde vivent aussi ensemble dans une cité qui grandit avec elle.'],
 ['0.56','30/12','boss','Trois nouveaux mondes','Les mondes 9, 10 et 11 arrivent avec leurs bambous, leurs ennemis, leurs embuscades et leurs boss.'],
 ['0.55','30/12','titan','Le Titan des Guildes','Un géant de pierre à battre avec ta guilde. Il gagne un niveau à chaque victoire, et les guildes ont leur classement.'],
 ['0.53','30/12','amis','Les copains en pâte à modeler','Les 12 copains ont été resculptés, et chacun a sa propre démarche.'],
 ['0.52','30/12','coupe','Maître et Disciple','Invite un ami avec ton code : vous avancez ensemble et vous gagnez tous les deux des récompenses.'],
 ['0.49','30/12','armes','Choisis ton arme','Tu décides du type de chaque arme que tu achètes. Le hasard ne choisit plus pour toi.'],
 ['0.40','29/12','raid','Les dragons contre-attaquent','Les boss de raid chargent et lancent des attaques : dirige ta bande pour les éviter.'],
 ['0.32','29/12','renaissance','Super et Ultra Renaître','Deux renaissances encore plus fortes, à garder pour le bon moment.']];
// [famille, à quoi elle sert]
const ARMINFO=[
 ['sarbacane','Une cible à la fois, très vite. Simple et sûre pour débuter. Elle devient plus tard les Fusées d\'artifice.'],
 ['riz','La meilleure contre un boss seul : tous ses grains le touchent. Elle devient plus tard la Tête de dragon.'],
 ['baguettes','Traverse les cibles alignées. Un bon choix partout, même contre un boss.'],
 ['patate','Une grosse explosion, mais des tirs lents. Idéale contre les groupes, faible contre un boss seul.'],
 ['jaderay','Brûle tout ce qui est sur sa ligne. Plus il y a de bambous, plus il est efficace.'],
 ['fusee','Vise le groupe le plus serré et le fait exploser. Une des meilleures pour nettoyer une étape.'],
 ['dragon','Explose, puis continue sa route. La plus forte contre les groupes, et très bonne contre les boss.']];
// [icône, titre, texte, mode qui doit être ouvert pour l'afficher]
const ASTUCES=[
 ['armes','Fusionne sans attendre','Deux armes du même palier en donnent une plus forte. Un palier de plus compte presque toujours davantage que le type d\'arme.','armes'],
 ['synergie','Mélange les types','Une arme contre les groupes, une arme contre les boss. Et chaque palier complété avec ses 5 types augmente tes dégâts pour toujours.','armes'],
 ['renfort','Garde le Renfort pour le boss','Il frappe fort pendant 30 secondes et revient toutes les 10 minutes.'],
 ['renaissance','Renais quand un boss te bloque','Si tu n\'avances plus, renaître te rend plus fort pour toujours. Tu gardes tes armes et tes skins.','renaissance'],
 ['mine','La mine et les raids chaque jour','La mine donne beaucoup de jade, les raids donnent les sceaux qui renforcent tes emplacements d\'armes.','raid'],
 ['pagode','Regarde la faiblesse','Dans la Pagode et contre le Titan, le type d\'arme indiqué fait plus de dégâts. Change ton équipe avant d\'entrer.','pagode'],
 ['amis','Emprunte le panda d\'un ami','Un ami peut te prêter son panda leader chaque jour, et ta guilde t\'aide contre le Titan.','rang']];
// [identifiant YouTube, image, titre, phrase, langue de la vidéo] : le joueur voit celles de sa langue, et celles sans langue
const VIDEOS=[
 ['rtvWBdl10oA','short-1-fr','1 panda contre ça ?','Le vrai jeu, en 15 secondes','fr'],
 ['91v2EPTTN-Q','short-1-en','1 panda contre ça ?','Le vrai jeu, en 15 secondes','en'],
 ['_fNBsICmpFo','annonce','La bande-annonce','La Brigade se présente','']];
ICONS.discord='<g transform="translate(-28 -28) scale(2.34)"><path fill="#5865f2" d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></g>';
const vaVers=u=>{const w=window.open(u,'_blank','noopener');return w};
const pageInfos={
 nouv:()=>NOUV.map((n,i)=>`<div class="row nouv ${i?'':'neuve'}">${icon(n[2],58)}<div><b>${n[3]}</b><span>${n[4]}</span><em>Version ${n[0]}, ${n[1]}</em></div></div>`).join(''),
 astu:()=>`<h3>Avancer plus vite</h3>${ASTUCES.filter(a=>!a[3]||a[3]==='armes'||isOpen(a[3])).map(a=>`<div class="row nouv">${icon(a[0],58)}<div><b>${a[1]}</b><span>${a[2]}</span></div></div>`).join('')}
  <h3>Quelle arme pour quoi faire ?</h3>${ARMINFO.map(([t,d])=>`<div class="row nouv arme">${weaponPic(t+'_'+(t==='fusee'?4:t==='dragon'?8:0),19)}<div><b>${WTYPES[t].n}</b><span>${d}</span></div></div>`).join('')}`,
 vid:()=>`<div class="vids">${VIDEOS.filter(v=>!v[4]||v[4]===LANG).map(v=>`<button class="vid" data-a="video" data-v="${v[0]}"><span class="mini"><img src="videos/${v[1]}.jpg" alt="" loading="lazy" decoding="async"><i></i></span><b>${v[2]}</b><small>${v[3]}</small></button>`).join('')}</div><p>Les vidéos s'ouvrent sur YouTube. Un pouce ou un partage aide beaucoup la Brigade !</p>`};
SHEETS.infos=()=>{const t=UI.info||'nouv',b=(k,n)=>`<button data-a="infot" data-v="${k}" class="${t===k?'on':''}">${n}</button>`;
 return ['Infos',`<div class="tabs">${b('nouv','Nouveautés')}${b('astu','Astuces')}${b('vid','Vidéos')}</div><div class="body infos">${DISCORD?`<div class="row disc">${icon('discord',58)}<div><b>Le Discord de la Brigade</b>Tutos, annonces et entraide</div><button class="btn" data-a="discorde">Ouvrir</button></div>`:''}${pageInfos[t]()}</div>`]};
Object.assign(ACT,{infot(k){UI.info=k;sfx('ui');drawSheet();const b=$('#sheet .body');if(b)b.scrollTop=0},video(id){sfx('ui');vaVers(YT(id))},discorde(){sfx('ui');if(DISCORD)vaVers(DISCORD)}});
Object.assign(EN,{
 'Infos':'Info','Nouveautés':'News','Astuces':'Tips','Vidéos':'Videos',
 'La page Infos':'The Info page','Les nouveautés, les astuces et nos vidéos sont réunies ici, dans le Menu.':'News, tips and our videos all live here, in the Menu.',
 'Une vraie ouverture':'A real opening','La Brigade traverse la forêt au lancement du jeu, avec sa propre musique. Et si tu as masqué Pousse, un bouton du Menu le rappelle.':'The Brigade crosses the forest when the game starts, with its own music. And if you hid Sprout, a Menu button calls them back.',
 'Pousse te conseille':'Sprout gives advice','Pousse te propose la chose la plus utile à faire, une seule à la fois. Les membres de ta guilde vivent aussi ensemble dans une cité qui grandit avec elle.':'Sprout suggests the most useful thing to do, one at a time. Your guild mates also live together in a city that grows with the guild.',
 'Trois nouveaux mondes':'Three new worlds','Les mondes #, # et # arrivent avec leurs bambous, leurs ennemis, leurs embuscades et leurs boss.':'Worlds #, # and # arrive with their own bamboo, enemies, ambushes and bosses.',
 'Un géant de pierre à battre avec ta guilde. Il gagne un niveau à chaque victoire, et les guildes ont leur classement.':'A stone giant to beat with your guild. It gains a level with every win, and guilds have their own leaderboard.',
 'Les copains en pâte à modeler':'Clay buddies','Les # copains ont été resculptés, et chacun a sa propre démarche.':'All # buddies were resculpted, each with its own way of walking.',
 'Maître et Disciple':'Master and Disciple','Invite un ami avec ton code : vous avancez ensemble et vous gagnez tous les deux des récompenses.':'Invite a friend with your code: you progress together and both earn rewards.',
 'Tu décides du type de chaque arme que tu achètes. Le hasard ne choisit plus pour toi.':'You decide the type of every weapon you buy. Luck no longer picks for you.',
 'Les dragons contre-attaquent':'The dragons strike back','Les boss de raid chargent et lancent des attaques : dirige ta bande pour les éviter.':'Raid bosses now charge and launch attacks: steer your squad to dodge them.',
 'Deux renaissances encore plus fortes, à garder pour le bon moment.':'Two even stronger rebirths, to save for the right moment.',
 'Version #.#, #/#':'Version #.#, #/#',
 'Avancer plus vite':'Progress faster','Quelle arme pour quoi faire ?':'Which weapon for what?',
 'Une cible à la fois, très vite. Simple et sûre pour débuter. Elle devient plus tard les Fusées d\'artifice.':'One target at a time, very fast. Simple and safe to start with. It later becomes the Firework rockets.',
 'La meilleure contre un boss seul : tous ses grains le touchent. Elle devient plus tard la Tête de dragon.':'The best against a lone boss: every grain hits it. It later becomes the Dragon head.',
 'Traverse les cibles alignées. Un bon choix partout, même contre un boss.':'Goes through lined-up targets. A good pick everywhere, even against a boss.',
 'Une grosse explosion, mais des tirs lents. Idéale contre les groupes, faible contre un boss seul.':'A big blast, but slow shots. Ideal against groups, weak against a lone boss.',
 'Brûle tout ce qui est sur sa ligne. Plus il y a de bambous, plus il est efficace.':'Burns everything in its line. The more bamboo, the better it gets.',
 'Vise le groupe le plus serré et le fait exploser. Une des meilleures pour nettoyer une étape.':'Aims at the tightest group and blows it up. One of the best to clear a stage.',
 'Explose, puis continue sa route. La plus forte contre les groupes, et très bonne contre les boss.':'Explodes, then keeps going. The strongest against groups, and very good against bosses.',
 'Fusionne sans attendre':'Merge right away','Deux armes du même palier en donnent une plus forte. Un palier de plus compte presque toujours davantage que le type d\'arme.':'Two weapons of the same tier make a stronger one. One more tier almost always matters more than the weapon type.',
 'Mélange les types':'Mix the types','Une arme contre les groupes, une arme contre les boss. Et chaque palier complété avec ses # types augmente tes dégâts pour toujours.':'One weapon for groups, one for bosses. And every tier completed with its # types raises your damage forever.',
 'Garde le Renfort pour le boss':'Save the Backup for the boss','Il frappe fort pendant # secondes et revient toutes les # minutes.':'It hits hard for # seconds and comes back every # minutes.',
 'Renais quand un boss te bloque':'Rebirth when a boss stops you','Si tu n\'avances plus, renaître te rend plus fort pour toujours. Tu gardes tes armes et tes skins.':'If you are stuck, rebirth makes you stronger forever. You keep your weapons and skins.',
 'La mine et les raids chaque jour':'Mine and raids every day','La mine donne beaucoup de jade, les raids donnent les sceaux qui renforcent tes emplacements d\'armes.':'The mine gives a lot of jade, raids give the seals that strengthen your weapon slots.',
 'Regarde la faiblesse':'Check the weakness','Dans la Pagode et contre le Titan, le type d\'arme indiqué fait plus de dégâts. Change ton équipe avant d\'entrer.':'In the Pagoda and against the Titan, the listed weapon type deals more damage. Change your team before you go in.',
 'Emprunte le panda d\'un ami':'Borrow a friend\'s panda','Un ami peut te prêter son panda leader chaque jour, et ta guilde t\'aide contre le Titan.':'A friend can lend you their lead panda every day, and your guild helps you against the Titan.',
 '# panda contre ça ?':'# panda vs this?','Le vrai jeu, en # secondes':'The real game, in # seconds','La bande-annonce':'The trailer','La Brigade se présente':'Meet the Brigade',
 'Les vidéos s\'ouvrent sur YouTube. Un pouce ou un partage aide beaucoup la Brigade !':'Videos open on YouTube. A like or a share helps the Brigade a lot!',
 'Le Discord de la Brigade':'The Brigade\'s Discord','Tutos, annonces et entraide':'Guides, announcements and help'
});
