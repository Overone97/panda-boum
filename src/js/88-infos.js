// Page « Infos » (Menu) : nouveautés, astuces, vidéos et Discord. Demande d'Alan, 31 décembre 2026.
// Pour ajouter une nouveauté ou une vidéo : une ligne EN HAUT de la liste, et sa traduction plus bas.
// Le Discord des joueurs : le bouton reste caché tant que l'adresse est vide
const DISCORD='https://discord.gg/FAa6JX8dfH';
const YT=id=>'https://youtube.com/shorts/'+id;
// [version, date, icône, titre, texte]
const NOUV=[
 ['0.70','01/01','rang','Tes messages en un toucher','Quand un ami ou ta guilde t\'écrit, une bulle apparaît à droite de l\'écran de jeu, aussi en saison. Touche-la : la conversation s\'ouvre. Quand tu as tout lu, elle disparaît.'],
 ['0.69','01/01','boost','Le Phénix vient t\'aider','En saison, un bébé phénix remplace le panda roux : 30 secondes de renfort toutes les 10 minutes, aussi fort que ta bande. Son bouton Renfort est à droite.'],
 ['0.69','01/01','skins','La boutique de saison','Six skins de saison t\'attendent derrière le bouton Skins, pendant la saison. Ils se paient avec le jade gagné dans la saison. À la fin, tu en gardes 3 pour toujours dans ta partie normale.'],
 ['0.68','31/12','rang','Tes amis te suivent en saison','Le Menu est là aussi pendant la saison : ton profil, tes amis, tes messages et ta guilde. Et la fringale marche de nouveau quand tu changes de partie.'],
 ['0.67','31/12','coupe','La roue grandit avec ton rang','Plus ton rang de saison est haut, plus les lots de la Grande Roue sont gros : jusqu\'au double de jade et 3 coffres au rang Légende. Les chances ne changent pas.'],
 ['0.66','31/12','skins','Ton profil, clair et complet','Ouvre « Mon profil » en haut du Menu. Ton niveau, ton étape normale, ton étape de saison et ton équipe y sont réunis. Touche un joueur du classement pour voir son profil et l\'ajouter en ami.'],
 ['0.65','31/12','infos','Saison : plus de bambou venu d\'ailleurs','En entrant dans la saison, le bambou de ta partie normale pouvait te suivre. C\'est corrigé. Une saison gonflée par ce bug repart à zéro, et ta partie normale n\'est pas touchée.'],
 ['0.64','31/12','infos','Saison corrigée','Une sauvegarde en retard pouvait mettre ta partie normale dans la saison. C\'est réparé : les parties mélangées reprennent sur leur dernière bonne copie, et ta partie normale n\'est pas touchée.'],
 ['0.64','31/12','coupe','Un bouton pour changer de partie','En haut à droite, le bouton Saison t\'emmène dans la saison, et le même bouton te ramène dans ta partie normale. La coupe, en haut à gauche, est toujours le classement. En saison, tes pandas repartent sans skin et tout l\'écran change de couleur.'],
 ['0.64','31/12','passe','Saison : les cartes de pouvoir','Après chaque monde de la saison, choisis 1 carte sur 3. L\'arbre est le même pour tous : regarde ce que tu as laissé, touche un joueur du classement pour voir son arbre, et donnez-vous des conseils. Les mondes déjà finis comptent.'],
 ['0.64','31/12','coupe','Saison : la route et ton rival','La route du Phénix a 30 buts, avec un cadeau connu à chacun. Et chaque jour, tu peux dépasser 3 rivaux pour gagner du jade de saison. Tout se trouve dans la page Saison.'],
 ['0.64','31/12','sablier','Saison : la règle de la semaine','Dès le lundi 4 janvier, une arme ou un pouvoir devient plus fort pour tout le monde. La règle change chaque lundi.'],
 ['0.63','31/12','coupe','La Saison du Phénix','Touche le bouton Saison, en haut à droite, dès l\'étape 10-1 : tout le monde repart de zéro pendant un mois. Bats le Phénix pour tourner la Grande Roue, jusqu\'à 3 fois par jour, et cherche le Panda Doré. À la fin, ton rang te donne une relique qui rend ta partie normale plus forte pour toujours.'],
 ['0.63','31/12','menu','Des menus plus courts','Missions, passe et fêtes sont réunis dans « Cadeaux », avec un bouton pour tout prendre. Cuisine et copains sont dans « Équipe », Jouer et la mine dans « Jade ». La veille se lance depuis les réglages.'],
 ['0.62','31/12','infos','La page Infos','Les nouveautés, les astuces et nos vidéos sont réunies ici, dans le Menu.'],
 ['0.61','30/12','bambou','Une nouvelle ouverture','Le jeu commence par un petit film en pâte à modeler, avec le thème musical de la Brigade. Si tu avais masqué Pousse, tu peux le rappeler tout en haut du Menu.'],
 ['0.57','30/12','missions','Pousse te conseille','Le mini panda Pousse te dit quoi faire, une seule chose à la fois, au meilleur moment. Les menus sont plus clairs, et ta guilde a maintenant sa cité, qui grandit avec elle.'],
 ['0.56','30/12','boss','Mondes 9 à 11 et embuscades','Découvre la Vallée d\'automne, le Royaume des sucreries et la Cité mécanique, avec trois nouveaux boss. Des petits dragons te tendent aussi des embuscades en chemin.'],
 ['0.55','30/12','titan','Le Titan des guildes','Un géant de pierre défie chaque guilde. Tous les membres le frappent, il reste blessé entre les essais, et il revient plus fort après chaque victoire. Les guildes ont un niveau et leur classement.'],
 ['0.53','30/12','amis','Des compagnons plus vivants','Les 12 compagnons ont été resculptés, et chacun a sa propre démarche. Tu peux les déplacer, les échanger et les retirer librement.'],
 ['0.52','30/12','rang','Maître et Disciple','Invite un ami et deviens son maître : tu gagnes du jade quand il progresse. Lui reçoit 200 jades et l\'aide de ton panda, 30 minutes par jour pendant 7 jours.'],
 ['0.49','30/12','armes','Tu choisis ton arme','Fini le hasard : tu choisis le type de chaque arme que tu achètes. Quand tu fusionnes deux armes différentes, tu gardes le type de celle que tu glisses.'],
 ['0.40','29/12','raid','Les boss contre-attaquent','Les dragons de raid et les boss éveillés chargent une boule avant de frapper. Casse-la en la touchant, esquive du doigt, ou libère tes pandas pris au piège.'],
 ['0.32','29/12','renaissance','Super et Ultra Renaître','Une fois par jour, le Super Renaître multiplie tes graines par 4. Finis tes missions du jour 5 jours dans la même semaine pour gagner un Ultra Renaître, qui les multiplie par 10.'],
 ['0.21','28/12','boss','Mondes 6 à 8 et boss éveillés','Trois nouveaux mondes : le Marais aux champignons, le Lagon de corail et la Cité des nuages. Les boss déjà battus reviennent plus forts, et chaque victoire te renforce pour toujours.'],
 ['0.19','28/12','skins','Tout le jeu en pâte à modeler','Pandas, armes, boss, décors et menus ont été entièrement resculptés. Le rayon de jade est devenu un vrai laser, et le panda roux vient en renfort.'],
 ['0.17','27/12','coupe','Amis, guildes et vrais sons','Ajoute tes amis, écris-leur et emprunte leur panda 15 minutes par jour. Les guildes accueillent 20 joueurs. Le jeu a aussi de vrais bruitages et de vraies musiques.'],
 ['0.14','27/12','passe','La Fête de la neige','Une fête de saison est ouverte jusqu\'au 10 janvier. Tout ce que tu fais en jouant rapporte des flocons, à échanger contre des cadeaux connus d\'avance.']];
// Points sur 5 mesurés par combats simulés (fil Discord, panda/discord/nouvelles.json) : [famille, boss, arène, conseil]
const ARMINFO=[
 ['riz',5,4,'La plus polyvalente. Devient la Tête de dragon au palier 9.'],
 ['baguettes',4,3,'Solide contre les boss, correcte partout.'],
 ['sarbacane',3,1,'Une seule cible à la fois. Devient les Fusées au palier 5.'],
 ['patate',2,3,'Explose en zone : pour les bambous serrés.'],
 ['jaderay',2,1,'Brûle tout sur sa ligne : bien sur le chemin de l\'aventure.'],
 ['fusee',3,5,'Énorme explosion : la reine de l\'arène avant la Pagode. Dès le palier 5.'],
 ['dragon',4,4,'Forte partout. Dès le palier 9.'],
 ['yin',5,5,'Offerte à l\'étage 20 de la Pagode.'],
 ['yang',5,5,'Offerte à l\'étage 40 de la Pagode.']];
// [icône, titre, texte, mode qui doit être ouvert pour l'afficher]
const ASTUCES=[
 ['passe','Suis ton arbre de cartes','Une carte a 5 niveaux et revient tous les 4 mondes. Choisis tes cartes selon tes armes : Double explosion ne sert qu\'aux patates, aux fusées et au dragon.','saison'],
 ['coupe','Avance plus vite dans la saison','Prends les cadeaux de la route du Phénix dès qu\'ils sont prêts : le jade de saison achète des armes. Une carte à reprendre te laisse corriger un choix.','saison'],
 ['armes','Fusionne sans attendre','Le palier compte plus que le type : une arme d\'un palier au-dessus bat presque toujours une arme mieux choisie.','armes'],
 ['synergie','Découvre les 5 armes d\'un palier','Chaque palier complété te donne un bonus de dégâts permanent.','armes'],
 ['boss','Reste actif contre un boss','Touche les noix de coco qu\'il lance : elles éclatent et lui font mal. Des touchers rapides remplissent la fringale : cadence ×3 pendant 8 secondes.',''],
 ['skins','Achète vite les premiers skins','Leur bonus compte même sans les porter. Glouton et Chef coûtent 120 jades à deux, complètent le Menu du jour avec le panda de départ et font presque doubler tes dégâts.',''],
 ['boost','Lance les trois boosts ensemble','Seuls, ils font ×2. Actifs en même temps, chacun fait ×4. Garde-les pour un boss qui résiste, l\'arène ou la mine.',''],
 ['mine','Va à la mine quand tu es fort','Tu as 2 descentes par jour, et le jade dépend de ta force en entrant. Monte d\'abord tes améliorations, lance tes boosts, puis descends.','raid'],
 ['renaissance','Renais quand tu bloques','Tu gardes tes armes, tes skins, ton jade et tes plats. Fais-le à ton étape la plus loin, car les graines baissent si tu pars plus tôt.','renaissance'],
 ['cuisine','Passe plusieurs fois par jour','Un plat est offert toutes les 30 minutes, avec 5 en réserve au maximum. L\'arme gratuite revient toutes les 7 minutes et ne s\'accumule pas.','cuisine'],
 ['sceau','Monte tes étoiles ensemble','Les premières étoiles sont les moins chères et réussissent le plus souvent. Un échec garde ton étoile et ajoute 10 % de chance au prochain essai.','raid'],
 ['pagode','Regarde la faiblesse','Dans la Pagode et contre le Titan, le type d\'arme indiqué fait plus de dégâts. Change ton équipe avant d\'entrer.','pagode']];
// [identifiant YouTube, image, titre, phrase, langue de la vidéo] : le joueur voit celles de sa langue, et celles sans langue
const VIDEOS=[
 ['rtvWBdl10oA','short-1-fr','1 panda contre ça ?','Le vrai jeu, en 15 secondes','fr'],
 ['91v2EPTTN-Q','short-1-en','1 panda contre ça ?','Le vrai jeu, en 15 secondes','en'],
 ['_fNBsICmpFo','annonce','La bande-annonce','La Brigade se présente','']];
ICONS.discord='<g transform="translate(-28 -28) scale(2.34)"><path fill="#5865f2" d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></g>';
const vaVers=u=>{const w=window.open(u,'_blank','noopener');return w};
const note=(n,v)=>`<u>${n}<i role="img" aria-label="${v}/5">${'<s class="on"></s>'.repeat(v)}${'<s></s>'.repeat(5-v)}</i></u>`;
const pageInfos={
 nouv:()=>NOUV.map((n,i)=>`<div class="row nouv ${i?'':'neuve'}">${icon(n[2],58)}<div><b>${n[3]}</b><span>${n[4]}</span><em>Version ${n[0]}, ${n[1]}</em></div></div>`).join(''),
 astu:()=>`<button class="btn" data-a="ouq">Où est passé quoi ?</button><h3>Avancer plus vite</h3>${ASTUCES.filter(a=>!a[3]||a[3]==='armes'||(a[3]==='saison'?saiVue():isOpen(a[3]))).map(a=>`<div class="row nouv">${icon(a[0],58)}<div><b>${a[1]}</b><span>${a[2]}</span></div></div>`).join('')}
  <h3>Quelle arme pour quoi faire ?</h3>${ARMINFO.filter(a=>!isYY(a[0]+'_0')||isOpen('pagode')).map(([t,b,a,d])=>`<div class="row nouv arme">${weaponPic(t+'_'+(t==='fusee'?4:t==='dragon'?8:0),19)}<div><b>${WTYPES[t].n}</b><span>${d}</span><div class="notes">${note('Boss',b)}${note('Arène',a)}</div></div></div>`).join('')}`,
 vid:()=>`<div class="vids">${VIDEOS.filter(v=>!v[4]||v[4]===LANG).map(v=>`<button class="vid" data-a="video" data-v="${v[0]}"><span class="mini"><img src="videos/${v[1]}.jpg" alt="" loading="lazy" decoding="async"><i></i></span><b>${v[2]}</b><small>${v[3]}</small></button>`).join('')}</div><p>Les vidéos s'ouvrent sur YouTube. Un pouce ou un partage aide beaucoup la Brigade !</p>`};
SHEETS.infos=()=>{const t=UI.info||'nouv',b=(k,n)=>`<button data-a="infot" data-v="${k}" class="${t===k?'on':''}">${n}</button>`;
 return ['Infos',`<div class="tabs">${b('nouv','Nouveautés')}${b('astu','Astuces')}${b('vid','Vidéos')}</div><div class="body infos">${DISCORD?`<div class="row disc">${icon('discord',58)}<div><b>Le Discord de la Brigade</b>Tutos, annonces et entraide</div><button class="btn" data-a="discorde">Ouvrir</button></div>`:''}${pageInfos[t]()}</div>`]};
Object.assign(ACT,{infot(k){UI.info=k;sfx('ui');drawSheet();const b=$('#sheet .body');if(b)b.scrollTop=0},video(id){sfx('ui');vaVers(YT(id))},discorde(){sfx('ui');if(DISCORD)vaVers(DISCORD)}});
Object.assign(EN,{'Le Phénix vient t\'aider':'The Phoenix comes to help','En saison, un bébé phénix remplace le panda roux : # secondes de renfort toutes les # minutes, aussi fort que ta bande. Son bouton Renfort est à droite.':'During the season, a baby phoenix replaces the red panda: # seconds of backup every # minutes, as strong as your crew. Its Backup button is on the right.',
 'La boutique de saison':'The season shop','Six skins de saison t\'attendent derrière le bouton Skins, pendant la saison. Ils se paient avec le jade gagné dans la saison. À la fin, tu en gardes # pour toujours dans ta partie normale.':'Six season skins await you behind the Skins button, during the season. You pay for them with jade earned in the season. At the end, you keep # forever in your normal game.',
 'Tes amis te suivent en saison':'Your friends follow you into the season','Le Menu est là aussi pendant la saison : ton profil, tes amis, tes messages et ta guilde. Et la fringale marche de nouveau quand tu changes de partie.':'The Menu is now there during the season too: your profile, friends, messages and guild. And the frenzy works again when you switch games.',
 'Tes messages en un toucher':'Your messages in one tap','Quand un ami ou ta guilde t\'écrit, une bulle apparaît à droite de l\'écran de jeu, aussi en saison. Touche-la : la conversation s\'ouvre. Quand tu as tout lu, elle disparaît.':'When a friend or your guild writes to you, a bubble appears on the right of the game screen, in the season too. Tap it to open the chat. Once you have read everything, it disappears.','Tes amis te suivent en saison':'Your friends follow you into the season','Le Menu est là aussi pendant la saison : ton profil, tes amis, tes messages et ta guilde. Et la fringale marche de nouveau quand tu changes de partie.':'The Menu is now there during the season too: your profile, friends, messages and guild. And the frenzy works again when you switch games.',
 'Ton profil, clair et complet':'Your profile, clear and complete','Ouvre « Mon profil » en haut du Menu. Ton niveau, ton étape normale, ton étape de saison et ton équipe y sont réunis. Touche un joueur du classement pour voir son profil et l\'ajouter en ami.':'Open “My profile” at the top of the Menu. Your level, normal stage, season stage and team are all there. Tap a player on the leaderboard to see their profile and add them as a friend.',
 
 'Infos':'Info','Arène':'Arena','Nouveautés':'News','Astuces':'Tips','Vidéos':'Videos',
 'La page Infos':'The Info page','Les nouveautés, les astuces et nos vidéos sont réunies ici, dans le Menu.':'News, tips and our videos all live here, in the Menu.',
 'Une nouvelle ouverture':'A new opening',
 'Le jeu commence par un petit film en pâte à modeler, avec le thème musical de la Brigade. Si tu avais masqué Pousse, tu peux le rappeler tout en haut du Menu.':'The game starts with a little clay film and the Brigade\'s own theme. If you had hidden Sprout, you can call them back at the very top of the Menu.',
 'Pousse te conseille':'Sprout gives advice',
 'Le mini panda Pousse te dit quoi faire, une seule chose à la fois, au meilleur moment. Les menus sont plus clairs, et ta guilde a maintenant sa cité, qui grandit avec elle.':'Sprout the mini panda tells you what to do, one thing at a time, at the best moment. Menus are clearer, and your guild now has its own city, which grows with it.',
 'Mondes # à # et embuscades':'Worlds # to # and ambushes',
 'Découvre la Vallée d\'automne, le Royaume des sucreries et la Cité mécanique, avec trois nouveaux boss. Des petits dragons te tendent aussi des embuscades en chemin.':'Discover the Autumn Valley, the Candy Kingdom and the Clockwork City, with three new bosses. Little dragons also ambush you along the way.',
 'Le Titan des guildes':'The Guild Titan',
 'Un géant de pierre défie chaque guilde. Tous les membres le frappent, il reste blessé entre les essais, et il revient plus fort après chaque victoire. Les guildes ont un niveau et leur classement.':'A stone giant challenges every guild. All members strike it, it stays hurt between tries, and it comes back stronger after every win. Guilds have a level and their own leaderboard.',
 'Des compagnons plus vivants':'Livelier pals',
 'Les # compagnons ont été resculptés, et chacun a sa propre démarche. Tu peux les déplacer, les échanger et les retirer librement.':'All # pals were resculpted, and each has its own way of walking. You can move, swap and remove them freely.',
 'Maître et Disciple':'Master and Disciple',
 'Invite un ami et deviens son maître : tu gagnes du jade quand il progresse. Lui reçoit # jades et l\'aide de ton panda, # minutes par jour pendant # jours.':'Invite a friend and become their master: you earn jade as they progress. They get # jade and your panda\'s help, # minutes a day for # days.',
 'Tu choisis ton arme':'You choose your weapon',
 'Fini le hasard : tu choisis le type de chaque arme que tu achètes. Quand tu fusionnes deux armes différentes, tu gardes le type de celle que tu glisses.':'No more luck: you choose the type of every weapon you buy. When you merge two different weapons, you keep the type of the one you drag.',
 'Les boss contre-attaquent':'Bosses strike back',
 'Les dragons de raid et les boss éveillés chargent une boule avant de frapper. Casse-la en la touchant, esquive du doigt, ou libère tes pandas pris au piège.':'Raid dragons and awakened bosses charge a ball before they strike. Break it by tapping it, dodge with your finger, or free your trapped pandas.',
 'Super et Ultra Renaître':'Super and Ultra Rebirth',
 'Une fois par jour, le Super Renaître multiplie tes graines par #. Finis tes missions du jour # jours dans la même semaine pour gagner un Ultra Renaître, qui les multiplie par #.':'Once a day, Super Rebirth multiplies your seeds by #. Finish your daily missions on # days of the same week to earn an Ultra Rebirth, which multiplies them by #.',
 'Mondes # à # et boss éveillés':'Worlds # to # and awakened bosses',
 'Trois nouveaux mondes : le Marais aux champignons, le Lagon de corail et la Cité des nuages. Les boss déjà battus reviennent plus forts, et chaque victoire te renforce pour toujours.':'Three new worlds: the Mushroom Marsh, the Coral Lagoon and the City of Clouds. Bosses you already beat come back stronger, and every win makes you stronger forever.',
 'Tout le jeu en pâte à modeler':'The whole game in clay',
 'Pandas, armes, boss, décors et menus ont été entièrement resculptés. Le rayon de jade est devenu un vrai laser, et le panda roux vient en renfort.':'Pandas, weapons, bosses, scenery and menus were fully resculpted. The jade ray became a real laser, and the red panda comes as backup.',
 'Amis, guildes et vrais sons':'Friends, guilds and real sounds',
 'Ajoute tes amis, écris-leur et emprunte leur panda # minutes par jour. Les guildes accueillent # joueurs. Le jeu a aussi de vrais bruitages et de vraies musiques.':'Add your friends, write to them and borrow their panda # minutes a day. Guilds welcome # players. The game also got real sound effects and music.',
 'La Fête de la neige':'Snow Festival',
 'Une fête de saison est ouverte jusqu\'au # janvier. Tout ce que tu fais en jouant rapporte des flocons, à échanger contre des cadeaux connus d\'avance.':'A seasonal festival is open until January #. Everything you do in the game earns snowflakes, to swap for gifts you can see in advance.',
 'Fusionne sans attendre':'Merge right away',
 'Le palier compte plus que le type : une arme d\'un palier au-dessus bat presque toujours une arme mieux choisie.':'Tier matters more than type: a weapon one tier higher almost always beats a better-chosen one.',
 'Découvre les # armes d\'un palier':'Discover the # weapons of a tier',
 'Chaque palier complété te donne un bonus de dégâts permanent.':'Every completed tier gives you a permanent damage bonus.',
 'Reste actif contre un boss':'Stay active against a boss',
 'Touche les noix de coco qu\'il lance : elles éclatent et lui font mal. Des touchers rapides remplissent la fringale : cadence # pendant # secondes.':'Tap the coconuts it throws: they burst and hurt it. Quick taps fill the munchies: fire rate # for # seconds.',
 'Achète vite les premiers skins':'Buy the first skins early',
 'Leur bonus compte même sans les porter. Glouton et Chef coûtent # jades à deux, complètent le Menu du jour avec le panda de départ et font presque doubler tes dégâts.':'Their bonus counts even when not worn. Glutton and Chef cost # jade together, complete Today\'s special with the starting panda and almost double your damage.',
 'Lance les trois boosts ensemble':'Start all three boosts together',
 'Seuls, ils font #. Actifs en même temps, chacun fait #. Garde-les pour un boss qui résiste, l\'arène ou la mine.':'Alone, they give #. Running at the same time, each gives #. Save them for a stubborn boss, the arena or the mine.',
 'Va à la mine quand tu es fort':'Go to the mine when you are strong',
 'Tu as # descentes par jour, et le jade dépend de ta force en entrant. Monte d\'abord tes améliorations, lance tes boosts, puis descends.':'You have # trips a day, and the jade depends on your strength when you enter. Buy your upgrades first, start your boosts, then go down.',
 'Renais quand tu bloques':'Rebirth when you are stuck',
 'Tu gardes tes armes, tes skins, ton jade et tes plats. Fais-le à ton étape la plus loin, car les graines baissent si tu pars plus tôt.':'You keep your weapons, skins, jade and dishes. Do it at your furthest stage, because you get fewer seeds if you leave earlier.',
 'Passe plusieurs fois par jour':'Come back several times a day',
 'Un plat est offert toutes les # minutes, avec # en réserve au maximum. L\'arme gratuite revient toutes les # minutes et ne s\'accumule pas.':'A free dish arrives every # minutes, with # in reserve at most. The free weapon comes back every # minutes and does not pile up.',
 'Monte tes étoiles ensemble':'Raise your stars together',
 'Les premières étoiles sont les moins chères et réussissent le plus souvent. Un échec garde ton étoile et ajoute # de chance au prochain essai.':'The first stars are the cheapest and succeed most often. A failure keeps your star and adds # chance to the next try.',
 'Regarde la faiblesse':'Check the weakness',
 'Dans la Pagode et contre le Titan, le type d\'arme indiqué fait plus de dégâts. Change ton équipe avant d\'entrer.':'In the Pagoda and against the Titan, the listed weapon type deals more damage. Change your team before you go in.',
 'La plus polyvalente. Devient la Tête de dragon au palier #.':'The most versatile. Becomes the Dragon head at tier #.',
 'Solide contre les boss, correcte partout.':'Solid against bosses, decent everywhere.',
 'Une seule cible à la fois. Devient les Fusées au palier #.':'One target at a time. Becomes the Firework rockets at tier #.',
 'Explose en zone : pour les bambous serrés.':'Explodes in an area: for packed bamboo.',
 'Brûle tout sur sa ligne : bien sur le chemin de l\'aventure.':'Burns everything in its line: good on the adventure path.',
 'Énorme explosion : la reine de l\'arène avant la Pagode. Dès le palier #.':'Huge explosion: the queen of the arena before the Pagoda. From tier #.',
 'Forte partout. Dès le palier #.':'Strong everywhere. From tier #.',
 'Offerte à l\'étage # de la Pagode.':'A gift on floor # of the Pagoda.',
 'Version #.#, #/#':'Version #.#, #/#',
 'Avancer plus vite':'Progress faster','Quelle arme pour quoi faire ?':'Which weapon for what?',
 '# panda contre ça ?':'# panda vs this?','Le vrai jeu, en # secondes':'The real game, in # seconds','La bande-annonce':'The trailer','La Brigade se présente':'Meet the Brigade',
 'Les vidéos s\'ouvrent sur YouTube. Un pouce ou un partage aide beaucoup la Brigade !':'Videos open on YouTube. A like or a share helps the Brigade a lot!',
 'Le Discord de la Brigade':'The Brigade\'s Discord','Tutos, annonces et entraide':'Guides, announcements and help'
});

Object.assign(EN,{'Cadeaux':'Gifts','Équipe':'Team','Des défis d\'une minute':'One-minute challenges','Missions, passe et fêtes':'Missions, pass and festivals','Tes plats et tes copains':'Your dishes and buddies','Tout prendre (#)':'Claim all (#)','Tout est pris':'All claimed','Il reste des plats':'Some dishes are left','fais de la place en cuisine.':'make room in the kitchen.','Il reste des armes':'Some weapons are left','fais de la place dans ton sac.':'make room in your bag.','Pose ton téléphone, tes pandas travaillent':'Put your phone down, your pandas keep working','Lancer':'Start'});
Object.assign(EN,{'Saison : plus de bambou venu d\'ailleurs':'Season: no more outside bamboo','En entrant dans la saison, le bambou de ta partie normale pouvait te suivre. C\'est corrigé. Une saison gonflée par ce bug repart à zéro, et ta partie normale n\'est pas touchée.':'Entering the season could bring bamboo from your normal game along. This is fixed. A season inflated by this bug restarts from zero, and your normal game is untouched.',
 'Ta saison repart à zéro':'Your season restarts','Un bug avait versé le bambou de ta partie normale dans ta saison : tu avançais sans effort. C\'est corrigé, et tu repars avec les mêmes chances que tout le monde.':'A bug had poured bamboo from your normal game into your season, so you moved up without effort. It is fixed, and you restart with the same chances as everyone.','Ta partie normale n\'a pas bougé.':'Your normal game has not changed.','Ta saison repart à zéro : rouvre-la avec le bouton Saison':'Your season restarts: open it again with the Season button',
 'Saison corrigée':'Season fixed','Une sauvegarde en retard pouvait mettre ta partie normale dans la saison. C\'est réparé':'A late save could put your normal game into the season. It is fixed','les parties mélangées reprennent sur leur dernière bonne copie, et ta partie normale n\'est pas touchée.':'mixed games resume from their last good copy, and your normal game is untouched.','Un bouton pour changer de partie':'One button to switch games','En haut à droite, le bouton Saison t\'emmène dans la saison, et le même bouton te ramène dans ta partie normale. La coupe, en haut à gauche, est toujours le classement. En saison, tes pandas repartent sans skin et tout l\'écran change de couleur.':'At the top right, the Season button takes you to the season, and the same button brings you back to your normal game. The cup at the top left is always the ranking. In the season, your pandas start without skins and the whole screen changes color.','La Saison du Phénix':'The Phoenix Season','Touche le bouton Saison, en haut à droite, dès l\'étape #':'Tap the Season button at the top right, from stage #','tout le monde repart de zéro pendant un mois. Bats le Phénix pour tourner la Grande Roue, jusqu\'à # fois par jour, et cherche le Panda Doré. À la fin, ton rang te donne une relique qui rend ta partie normale plus forte pour toujours.':'everyone starts from zero for a month. Beat the Phoenix to spin the Great Wheel, up to # times a day, and look for the Golden Panda. At the end, your rank gives you a relic that makes your normal game stronger forever.','Des menus plus courts':'Shorter menus','Missions, passe et fêtes sont réunis dans « Cadeaux », avec un bouton pour tout prendre. Cuisine et copains sont dans « Équipe », Jouer et la mine dans « Jade ». La veille se lance depuis les réglages.':'Missions, pass and festivals now live in "Gifts", with a button to claim everything. Kitchen and buddies are in "Team", Play and the mine in "Jade". Standby starts from the settings.'});
Object.assign(EN,{'La roue grandit avec ton rang':'The wheel grows with your rank','Plus ton rang de saison est haut, plus les lots de la Grande Roue sont gros':'The higher your season rank, the bigger the Great Wheel prizes','jusqu\'au double de jade et # coffres au rang Légende. Les chances ne changent pas.':'up to double jade and # chests at Legend rank. The odds do not change.'});
