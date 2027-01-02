# Bamboo Brigade

Ancien nom : Panda Boum. L'adresse et les clés de sauvegarde (`panda-boum`) ne changent pas, pour ne perdre aucune partie.

Jeu de tir incrémental en portrait : une bande de pandas récolte des bambous géants.

- `node tools/build.mjs` : construit `dist/index.html`, une page autonome.
- `node tools/shots.mjs <dossier>` : joue au format iPhone, vérifie les menus et fait des captures.
- `node tools/shots2.mjs <dossier>` : vérifie cuisine, arène, compagnons, chasse, boosts, contrôle au doigt et textes anglais manquants.
- `node tools/stable.mjs <dossier>` : mesure que l'écran et les pandas ne tremblent pas pendant le tir.
- `node tools/balance.mjs [minutes] [touchers/s]` : joue sans affichage pour régler la difficulté.
- `node tools/site.mjs` : après build, construit la page web publique dans `docs/` (icônes et aperçu : `tools/images.mjs`).
- `node tools/compte.mjs` : essaie la sauvegarde Google et le classement avec la vraie base sur un Postgres local.

`src/js` : langues (05), volumes et dessins (06, 10 à 14), chiffres du jeu (20), sauvegarde et économie (30), simulation (40), affichage (50), sons (60), menus (70), compte et classement (75), démarrage (90).
Police Lilita One (licence OFL). Aucun autre élément externe.

## Panda leader (v0.11)

`src/js/46-leader.js` : chaque joueur partage un de ses pandas (`S.lead`). Un ami l'appelle comme cinquième panda, 15 minutes par jour (`GUEST.time`), avec une force ramenée entre 60 % et 110 % de celle de son meilleur panda. Le serveur lit le leader dans la sauvegarde (migration orbiluce `014_panda_leader.sql`).

## Guildes et guerre de territoire (v0.12)

`src/js/76-guilde.js` (écrans), `src/js/47-duel.js` (combat 4 contre 4 et sa mise en scène), migration orbiluce `015_panda_guildes.sql`. Une guerre dure 24 heures : 5 zones par guilde, les dégâts restent d'une attaque à l'autre. Le téléphone n'envoie que la zone et l'ordre des pandas ; le serveur lit l'équipe dans la sauvegarde, calcule le combat et compte les points. La force d'un membre ne peut pas dépasser de plus de 6 celle du début de la guerre. Règles modifiées dans `47-duel.js` : modifier aussi le SQL, puis `node tools/duel.mjs` (compare les deux calculs et essaie les triches). La guerre d'essai se joue sans guilde ni réseau.

## Décorations et coffres (v0.13)

`src/js/26-deco.js` (liste, chances, coffres), `52-deco.js` (dessin en jeu), `77-deco.js` (écran). 41 pièces en 7 familles, sans aucun bonus. Un coffre ne s'achète jamais, avec aucune monnaie : il se gagne en jouant. Un doublon donne des éclats, qui permettent de choisir n'importe quelle pièce. Environ 18 coffres en une semaine pour un joueur simulé. Le cadre et le titre sont montrés aux amis (migration orbiluce `016_panda_deco.sql`).

## Fêtes de saison (v0.14)
`27-fete.js` (dates, paliers, récompenses) et `78-fete.js` (écran). Quatre fêtes par an ; les points viennent des mêmes actions que le passe. Récompenses fixes, sans hasard ni achat, et la décoration de chaque fête sort aussi des coffres toute l'année. Test : `node tools/fete.mjs`.

## Amis et messages (v0.16)
Chaque ami prête son panda 15 minutes par jour (`S.gT` = temps utilisé par ami). `79-messages.js` : conversations entre amis et discussion de guilde, lues toutes les 4 secondes quand elles sont ouvertes. Base : migration 017 (`panda_say`, `panda_chat`, `panda_talks`, `panda_block`, `panda_flag`). Tests : `node tools/compte.mjs` et `node tools/leader.mjs`.

Bulle de message (v0.70) : `79b-bulle.js`, sur l'écran de jeu en partie normale et en saison ; nouveaux messages lus toutes les 30 secondes. Test : `BASE=<base> node tools/bulle.mjs`.

Ajouter un ami (0.80) : `87-ajout.js`, un champ pour le pseudo ou le code. Le code ajoute tout de suite (`panda_add`), le pseudo envoie une demande (`panda_find`, migration 039 d'orbiluce, puis `panda_ask`). Le pseudo entier trouve tout vrai joueur ; un début de pseudo, seulement ceux qui participent au classement général. Même bouton dans la fiche du concepteur. Test : `BASE=<base> node tools/ajout.mjs`.

## Sons et musiques (v0.17)
`tools/sons.py DOSSIER` prépare les enregistrements CC0 listés dans `src/snd/LICENCE.md` : bruitages dans `src/snd` (intégrés à la page), musiques en boucle dans `src/web/mus` (chargées à la première écoute, gardées par `sw.js`). `60-audio.js` les joue. Test : `node tools/audio.mjs`.

## Communauté (v0.17)
`80-communaute.js` : profil, demandes d'ami, duel amical, classement général et des guildes. Migration 018 : 100 joueurs fictifs dans 8 guildes, toujours marqués « Fictif » (`panda_players.bot`). Ils avancent selon le temps écoulé quand un joueur regarde (`panda_tick`), sans tâche planifiée. Pour les retirer : `select public.panda_bots_remove();`. Le code ami reste secret, `pid` est l'identifiant public. Test : `node tools/communaute.mjs`.

## Nouveautés pas à pas (v0.18)
`69-etapes.js` : liste `NEWS`, l'étape où chaque bouton apparaît et sa phrase d'explication. `S.open` garde ce qui est ouvert ; une partie d'avant la v0.18 garde tout ce qu'elle avait. Le lien d'un ami ou d'une guilde ouvre « Amis » tout de suite. Raid : le bouton « Sortir » passe par `raidEnd()`, comme la fin du temps. Mine : `mineJade` et `mineStep` dans `20-data.js`.

## Pâte à modeler (v0.19)
Toutes les images sont sculptées avec Blender (`pip install bpy`), scripts dans `art/`. `lib.py` : boîte à outils ; `panda.py`, `skins.py`, `armes.py`, `tirs.py`, `boss.py`, `monde.py`, `autres.py` : modèles ; `icones.mjs` puis `pate.py` : anciennes icônes passées en pâte ; `emballe.py` : coupe, écrit `src/pate/*.webp` et la carte `src/js/01-carte.js`. Ne pas modifier un script pendant qu'il calcule.
`49-pate.js` : tirs, explosions, laser (seule vraie lumière du jeu). `src/pate.css` : habillage des menus. Vérifier : `node tools/pate.mjs /tmp/pt m0,b0,raid`. Aperçu en une page : `node tools/apercu.mjs`.
Renfort : case `S.allyOn`, stock `S.allyS` (3 au plus), test `node tools/renfort.mjs`.
Retour en arrière : la branche `sauvegarde-v0.18` contient la version d'avant, les parties sont compatibles.

## Mondes 6 à 8 et boss éveillés (v0.21)
`WORLDS` compte 11 mondes ; après la Cité mécanique le voyage recommence avec les boss éveillés (`nightLap`). Les images des mondes 6 à 8 portent les numéros 7 à 9 (`LANDS`), 5 et 6 restant à la mine et à la Pagode.
Mondes 9 à 11 (images 10 à 12) : `art/mondes3.py` (terrains, bambous, boss, petits dragons ; formes de bambou 4 à 6 de tous les mondes) ; attaques des petits dragons : `art/ennemis_att.py` (planches `m_*_a_p`, `mord` dans `41-ennemis.js`). Embuscades en aventure à l'étape 3 de chaque monde : `EMB`, `moveEmbuscade`. Tests : `node tools/mondes3.mjs`, `node tools/ennemis.mjs`. Décor qui défile : `tools/defile.mjs` et `tools/flot.py`.
`48-eveil.js` : 11 boss x 10 niveaux (`EV`), essais illimités, gains uniques, +3 % de dégâts permanents par niveau (`S.ev`). Ouvert à l'étape 6-1, dans les Raids. Images : `art/boss2.py [eveil]`. Test : `node tools/eveil.mjs /tmp/ev`.
La version affichée en bas des réglages est `VERSION` dans `00-core.js`.

## Écran de jeu (v0.22)
Six boutons permanents ; le reste est rangé dans deux groupes, `#g-combats` et `#g-menu` (`70-ui.js`, `showGroup`, `groups`). La pastille d'un groupe reprend celles de ses boutons. Mise en page à la fin de `pate.css`.
`node tools/ecran.mjs DOSSIER` relève ce qui se chevauche sur 4 tailles d'iPhone, en FR et EN : à relancer après tout changement de l'écran.
Mise à jour automatique : `docs/version.json` est relu au retour dans le jeu (`neuf`), test `node tools/maj.mjs`.

## Dessin et fluidité (v0.26)
- `src/js/48-gl.js` : dessin par la puce graphique (WebGL2), même langue que le canvas 2D pour la partie utilisée. Le canvas 2D reste en secours (`moteur()` dans `50-render.js`), et sert toujours quand la page est ouverte en `file://`. Choix gardé dans `localStorage` `panda-boum.dessin`.
- `cx.clip()` ne découpe qu'un rectangle et `cx.fill()` ne remplit que des formes étoilées : un dessin plus riche passe par `once()`.
- Pas de `filter` CSS sur ce qui reste affiché au-dessus du jeu : Safari le recalcule à chaque image.
- Une image part en une douzaine d'envois : huit images par lot, bords des formes unies adoucis dans le shader (pas d'antialias de la page), fond posé par `cx.aplat()`. Ne jamais interroger la puce graphique pendant une image.
- Qualité automatique : `QUAL` et `pace()` (`50-render.js`), test `tools/qualite.mjs`.
- God mode PROVISOIRE : `src/js/85-dieu.js`, `tools/dieu.mjs` et le bouton `data-a="dieu"` des Réglages. À retirer d'un bloc.
- Chargement, mémoire, fuites : `node tools/charge.mjs`.

## Ouverture du jeu
`src/js/89-ouverture.js` : forêt et panneau du studio, pandas, panda roux qui emporte la caméra, looping de la fusée, titre, langue, compte, descente sur la partie. Le minutage est dans les constantes `POSE`, `ROUX`, `PRISE`, `ENVOL`, `FIN` et le tableau `BANDE`.
- Le film : `tools/film.sh video.mp4` le prépare (il coupe la première image, où Kling peut laisser la planche de références) et `node tools/film-ouverture.mjs` vérifie le raccord avec l'écran titre. La scène de la forêt dessinée par le jeu sert de secours quand la lecture est refusée.
- `OUV.actif=false` : visible seulement par `?ouverture=1` (première visite) et `?ouverture=2` (joueur connu, version courte).
- Vol en fusée : `art/vol.py vol` (79 images en volume, 20 par seconde) et `croisiere` (boucle de 16), puis `art/vol.py range` (planches et `01-vol.js`). La trajectoire est écrite deux fois, `chemin()` et `volChemin()` : changer les deux, puis recalculer, sinon le panda n'est plus filmé sous le bon angle. Jeu de l'acteur : `jeu()`, poses clés par seconde.
- Bande sur le nuage : `art/marionnette.py ninja ouv` (visages souriants, vues de face, paupières à part), puis `art/marionnette_emballe.py ov_ninja`. Gestes et regards : `geste()` et `bande()`. Nuages et fumée : `art/nuages.py`, puis `emballe_un.py`.
- Images : `python art/foret.py [essai] [noms]` et `python art/ouverture.py`, puis `python art/emballe_un.py ov_foret ov_roux_p …`.
- Film à pas fixe : `node tools/ouverture.mjs 1 dossier largeur hauteur échelle` (`PAS=6` : une photo sur six, pour un essai rapide), puis `ffmpeg -framerate 30`.

## Paliers de renaissance (v0.71)
`30-state.js` : tous les 10 niveaux d'un bonus de graines, `RULES.rbBonus` s'ajoute (`rbPalier`, calculé depuis `S.rb`, donc valable pour les parties existantes). `renPlus` : +5 % de graines par étape gagnée depuis la dernière renaissance (`S.renMax`), 50 % au plus. Ni l'un ni l'autre dans la saison classée. Test : `node tools/renaitre.mjs`.

## Le Duel de châteaux, joueur contre joueur (0.72)
Force égale pour tous : l'avancée n'ouvre que du choix (armes et pouvoirs). On invoque et on fusionne des pandas sur 12 cases ; chaque ennemi battu part chez l'autre ; 5 cœurs, 100 secondes environ, 1 min 50 au plus.
- `src/js/47b-arene.js` : les règles, sans affichage, à pas fixes (armes, pouvoirs, atouts, règle de la semaine, ligues, adversaire joué par le jeu selon la façon de jouer enregistrée). Changer un chiffre, puis `node tools/chateaux.mjs` (équilibre) et `node tools/chateaux-meta.mjs <pouvoir>` (bandes dominantes). `node tools/chateaux-vagues.mjs` mesure, par tranche de 10 s, la part d'ennemis battus et le nombre d'ennemis présents : un joueur ordinaire doit vider ses vagues jusqu'à 70 s (`foule` borne les envois présents, `elan` rend un ennemi battu loin du château plus fort chez l'autre, `ork` durcit la fin).
- `47c-arene-jeu.js` : la scène (`G.ar`), le doigt, la garde du duel pour le reprendre. `56-arene.js` : le dessin. `80b-arene.js` : accueil, bande, classement, ligues, tickets, premier duel expliqué, résultat.
- Les étapes d'ouverture sont aussi dans la migration 037 du dépôt orbiluce (`panda_ar_deck`), et les points dans `panda_ar_gain` : changer les deux côtés ensemble.
- Images : `art/chateaux.py`, puis `python3 art/emballe_un.py chateaux …`.
- Essais : `tools/chateaux-doigts.mjs` (vrais touchers), `tools/chateaux-serveur.mjs` (vraie migration sur Postgres), `tools/chateaux-ecran.mjs` (captures), `tools/film-chateaux.mjs` (film).
- Duel amical en direct (0.77) : `80c-direct.js`, migration 038 d'orbiluce (`panda_live`). Chaque téléphone calcule tout le duel ; seuls les gestes datés s'échangent, trois fois par seconde environ. Les règles de 47b doivent donc donner exactement le même résultat partout : pas de `Math.pow`, `Math.random` ou `Math.sin` dedans, tirages séparés par camp (`gi`, `gr`, `gb`), ordre des camps `B.o`. Les deux joueurs doivent avoir la même `VERSION`. Essais : `tools/direct-calcul.mjs` (42 duels avec retards, sans écran), `tools/chateaux-direct.mjs` (deux téléphones, vraie migration).
- Le duel se joue dans le téléphone de l'attaquant. Le serveur choisit les adversaires, compte les tickets (5 en réserve, un toutes les 2 heures, jamais vendus), vérifie la bande et la durée, et compte les points ; il ne rejoue pas le duel. Un château défié pendant l'absence du joueur ne perd jamais de points.

## Pandas articulés, danses et décorations
Chaque panda est rendu en pièces (tête, corps, pieds, bras) sous une trentaine d'angles, puis assemblé sur un squelette 3D dans le jeu : marche réelle, vrai demi-tour, mains sur l'arme, danses sans aucune image de plus.
- Images : `python3 art/marionnette.py skin` (environ 3 minutes par panda sur une machine libre), puis `python3 art/marionnette_emballe.py skin`. Deux planches par skin : `mr_<skin>` (marche) et `mr_<skin>_d` (vues de dos, chargées seulement si le joueur porte une danse). Un skin sans planche garde son image fixe : tout nouveau skin doit donc passer par ces deux commandes.
- Un skin à longue cape ou robe s'ajoute à `MCAPE` (`51-marionnette.js`), sinon son pied levé passe par-dessus quand il danse de dos.
- Renfort : `python3 art/renforts.py roux` (ou `phx`), puis `python3 art/renforts.py range`. Boucles entières en volume (20 et 12 images, 5 angles), dessinées par `52b-renfort.js`, chargées à l'arrivée et libérées au départ.
- Cité de guilde (`77-cite.js`) : les pandas marchent avec des planches réduites (0,55) pour montrer 17 joueurs sans remplir la mémoire. Profil et podiums gardent l'image fixe.
- `51-marionnette.js` : squelette, marche, demi-tour (aussi pour le Duel). `51b-danses.js` : les 8 danses en poses clés, originales (ne jamais reprendre une chorégraphie existante).
- `52-deco.js` : auras (une fonction du temps, derrière puis devant le panda), traînées (marques posées au sol, en coordonnées du monde), explosions, vie autour du château. Petites pièces : `python3 art/eclats.py`, puis `… eclats.py range`. Cadres de profil : `python3 art/cadres.py`.
- `77-deco.js` : écran des décorations et cabine d'essai. `surToile(g, f)` dessine avec les fonctions du jeu sur un canvas ordinaire de la page.
- Ne jamais retirer ni renommer un identifiant de `DECO` : les joueurs les possèdent.

## Sceaux de saison (0.78)

Les raids n'existent pas en saison : chaque gardien battu donne 10 sceaux (`SAIS.sceaux`), 3 par jour au plus, pour les étoiles des armes. Ceux battus avant la 0.78 sont payés une fois (`sceauxDus`, `S.sg`). La vie du gardien suit les étoiles. Mesuré avec `SCEAUX=10 node tools/saison.mjs` : 1 à 3 mondes de plus en 30 jours. Essai : `node tools/sceaux.mjs`.

## Écrans épurés (0.76)
Accord d'Alan du 1er janvier 2027 : moins de boutons et moins de texte, aucun mode retiré.
- `FOYER` : « Équipe » réunit Skins, Cuisine et Copains (bouton `#b-skins`). En saison, il reste « Skins ».
- Fusée du Boost et coupe avec la place du joueur : toujours visibles à gauche (demande d'Alan, 0.79). Sceaux : classe `sceaux` du `#hud`.
- Combats : `reste()` affiche les essais du jour de la mine et du raid. Missions de la semaine des raids : dans Cadeaux.
- Textes longs : `AIDE` et `aideBtn()` dans 70-ui.js. Un nouveau mode garde une image, un gain, un gros bouton, et met le reste là. Textes anglais : 89b-epure.js.
- Essais : `node tools/onglets.mjs`, et `node tools/classement.mjs` avec la base d'essai.
