// Français et anglais : les textes sont écrits en français, puis traduits juste avant l'affichage.
// Dans les clés, # remplace un nombre. Les phrases composées sont découpées sur leurs séparateurs.
const LANGKEY='panda-boum.lang';
let LANG=(()=>{try{const l=localStorage.getItem(LANGKEY);if(l)return l}catch(e){}return typeof navigator!=='undefined'&&!/^fr/i.test(navigator.language||'fr')?'en':'fr'})();
const EN=Object.fromEntries(`Réglages|Settings
Défier le boss|Fight the boss
Cuisine|Kitchen
Passe|Pass
Passe du bambou|Bamboo pass
Fin de la saison dans # j|Season ends in # d
Terminé !|Complete!
Gratuit|Free
Premium|Premium
Avance avec les missions du jour, la clairière, la mine, les raids et la chasse.|Level up with daily missions, the clearing, the mine, raids and hunts.
Mine|Mine
Économie de batterie|Battery saver
# images par seconde au lieu de #|# frames per second instead of #
Renfort|Backup
s'ouvre à l'étape|opens at stage
Nouveau !|New!
Prochaine nouveauté|Next unlock
Voir|Show me
Le mode Jouer|Play mode
Nettoie la clairière en une minute pour gagner du jade. Le jade sert à obtenir de nouvelles armes.|Clear the clearing in one minute to earn jade. Jade gets you new weapons.
Les missions|Missions
Un cadeau chaque jour, et du jade pour chaque mission réussie.|A gift every day, and jade for each mission you complete.
Les skins|Skins
Chaque skin rend toute la bande plus forte, même si tu ne le portes pas.|Each skin makes the whole squad stronger, even when nobody wears it.
La cuisine|The kitchen
Prépare des plats : ils augmentent les dégâts et les coups critiques. Un plat est offert régulièrement.|Cook dishes: they raise damage and critical hits. You regularly get a free one.
La chasse|The hunt
Défends le château contre les vagues d'ennemis, autant de fois que tu veux.|Defend the castle against waves of enemies, as often as you like.
La mine|The mine
Elle ouvre # fois par jour. Plus tu es fort en entrant, plus tu gagnes de jade.|It opens # times a day. The stronger you are when you enter, the more jade you earn.
Les boosts|Boosts
Des bonus gratuits de quelques minutes. Les trois ensemble sont encore plus forts.|Free bonuses that last a few minutes. All three together are even stronger.
Les raids|Raids
Bats le dragon pour gagner des sceaux. Ils améliorent tes armes et ouvrent les plus beaux skins.|Beat the dragon to earn seals. They upgrade your weapons and unlock the finest skins.
Les copains|Pals
Adopte de petits compagnons : trois peuvent te suivre et t'aider.|Adopt little pals: three can follow and help you.
La Pagode|The Pagoda
Grimpe le plus haut possible. Des armes uniques t'attendent en chemin.|Climb as high as you can. Unique weapons await on the way.
Les amis et la guilde|Friends and guild
Choisis ton pseudo, ajoute tes amis, emprunte leur panda et rejoins une guilde.|Pick your nickname, add your friends, borrow their panda and join a guild.
Le passe|The pass
Tout ce que tu fais le remplit. Chaque niveau donne une récompense.|Everything you do fills it. Each level gives a reward.
La renaissance|Rebirth
Quand tu bloques, repars de l'étape # beaucoup plus fort. Tes armes, tes skins et ton jade restent.|When you're stuck, restart from stage # much stronger. You keep your weapons, skins and jade.
Quitter le raid ?|Leave the raid?
Tu gardes les sceaux déjà gagnés. Ce raid compte dans tes # du jour.|You keep the seals you've earned. This raid counts toward your # for today.
Quitter|Leave
Coupe tous les bambous pour passer à l'étape suivante|Cut all the bamboo to reach the next stage
Vitesse : tes pandas tirent plus vite|Speed: your pandas shoot faster
Récolte : chaque bambou rapporte plus|Harvest: each bamboo pays more
Chaque arme équipée amène un panda dans ta bande|Each equipped weapon adds a panda to your squad
Renfort !|Backup!
Le panda roux arrive, aussi fort que ta bande|The red panda is here, as strong as your squad
Atteins l'étape # pour appeler le renfort|Reach stage # to call for backup
Renfort activé : # secondes toutes les # minutes|Backup on: # seconds every # minutes
Renfort coupé : il attend en stock|Backup off: it waits in stock
Stock #|Stock #
Jade retrouvé !|Jade recovered!
Un bug pouvait faire perdre le jade gagné à la mine. Il est corrigé, et voici de quoi te rattraper.|A bug could make you lose jade earned in the mine. It's fixed, and here's something to make up for it.
Merci !|Thanks!
Coupé|Off
Une arme gratuite t'attend !|A free weapon is waiting!
Nettoie une clairière pour gagner du jade|Clear a clearing to earn jade
Échange ton jade contre une arme|Trade your jade for a weapon
Glisse une arme sur une autre du même palier pour les fusionner|Drag a weapon onto another of the same tier to merge them
Un boss ! Touche « Renfort » : le panda roux vient t'aider|A boss! Tap "Backup": the red panda comes to help
Renfort ×#|Backup ×#
Viens défendre le château|Come defend the castle
La mine ouvre # fois par jour : choisis ton moment|The mine opens # times a day: pick your moment
Bloqué ? Renais pour repartir plus fort|Stuck? Be reborn to come back stronger
Défendre le château|Defend the castle
Défendre|Defend
Vague #|Wave #
Meilleure vague de la semaine : #|Best wave this week: #
Les ennemis arrivent de partout. Si un seul touche le château, c'est fini, et tu reprendras à la même vague. Joue autant que tu veux. Comme en raid, les améliorations en bambou ne comptent pas.|Enemies come from every side. If a single one touches the castle, it is over, and you will restart at the same wave. Play as much as you like. As in raids, bamboo upgrades do not count.
Vague # : # ambres|Wave #: # amber
une seule fois par vague|only once per wave
Première vague du jour : # de plus|First wave of the day: # extra
Chef à la vague #|Chief at wave #
Améliorer le château|Upgrade the castle
Tour de guet|Watchtower
Tire sur l'ennemi le plus proche|Shoots the nearest enemy
Pièges|Traps
Ralentissent les ennemis près des murs|Slow enemies near the walls
Bouclier|Shield
Pardonne une touche par partie et par niveau|Forgives one hit per run and per level
Au maximum|Maxed
Ton ambre : #|Your amber: #
Pas assez d'ambre|Not enough amber
Le château est touché !|The castle was hit!
Vagues repoussées : #.|Waves repelled: #.
Vagues repoussées : #. Tu reprendras à la vague #.|Waves repelled: #. You will restart at wave #.
Aucune vague repoussée cette fois. Tu reprendras à la vague #.|No wave repelled this time. You will restart at wave #.
Aucune vague repoussée cette fois.|No wave repelled this time.
Tu reprendras à la vague #.|You will restart at wave #.
Fusionne tes armes et achète des skins pour aller plus loin.|Merge weapons and buy skins to go further.
Réessayer|Try again
Un chef arrive, protège le château !|A chief is coming, protect the castle!
Aucun ennemi ne doit toucher le château !|No enemy may touch the castle!
Bouclier !|Shield!
Bonus de fidélité : #|Loyalty bonus: #
Chaque semaine terminée ajoute # aux cadeaux. Un jour raté ne fait rien perdre.|Every finished week adds # to the gifts. Missing a day loses nothing.
Fusion auto|Auto merge
Tes armes du sac fusionnent toutes seules|Weapons in your bag now merge by themselves
Fusion à la main|Merging by hand
Mine de jade|Jade mine
Galerie #|Gallery #
Atteins l'étape # pour ouvrir la mine|Reach stage # to open the mine
Avec ta force actuelle : galerie #|At your current strength: gallery #
Record : galerie #|Best: gallery #
# jades et plus|# jade or more
# de plus à chaque galerie nettoyée|# more for every gallery cleared
Beaucoup de bambou doré|Plenty of golden bamboo
chaque galerie en donne plus que la précédente|each gallery gives more than the last
Choisis bien ton moment : tes armes, tes améliorations, tes boosts et la fringale comptent tous. Vas-y quand tu es au plus fort, et avant de renaître.|Pick your moment: your weapons, upgrades, boosts and frenzy all count. Go when you are at your strongest, and before rebirth.
Creuser|Dig
Reviens demain pour creuser encore|Come back tomorrow to dig again
Remontée de la mine !|Back from the mine!
Dernière galerie nettoyée : #.|Last gallery cleared: #.
Aucune galerie nettoyée cette fois.|No gallery cleared this time.
Nouveau record !|New record!
Descends le plus bas possible !|Dig as deep as you can!
Le jade Premium sert aux skins, jamais aux invocations.|Premium jade buys skins, never summons.
Premium : bientôt|Premium: coming soon
La voie Premium n'est pas encore en vente|The Premium track is not on sale yet
Pas encore débloqué|Not unlocked yet
Sortir|Exit
# s|# s
Glisse une arme en haut pour l'équiper.|Drag a weapon to the top to equip it.
Deux armes du même palier = une arme du palier au-dessus.|Two weapons of the same tier = one weapon of the next tier.
Le sac est plein : fusionne des armes.|The bag is full: merge some weapons.
Le sac est plein : fusionne des armes|The bag is full: merge some weapons
Invocation|Summon
Il faut deux armes du même palier|You need two weapons of the same tier
Glisse une arme du sac ici|Drag a weapon from the bag here
Neuf : |New: 
Glisse-le où tu veux : en haut pour l'équiper, en bas pour le retirer, sur son jumeau pour fusionner.|Drag it anywhere: up to equip, down to remove, onto its twin to merge.
Où veux-tu le mettre ?|Where do you want it?
Place #|Slot #
Récolte # · Marche #|Harvest # · Walk #
Recettes|Recipes
Retirer|Remove
Retour à la cuisine|Back to the kitchen
Première victoire !|First win!
Première victoire ! |First win! 
Jouer|Play
Clairière # : #/#|Clearing #: #/#
Clairière #|Clearing #
# bambous en # secondes|# bamboos in # seconds
# jades|# jade
si tu coupes tout avant la fin du temps|if you cut everything before time runs out
Points de vie d'un bambou : #|Bamboo health: #
Ta bande est prête !|Your crew is ready!
Ta bande est encore juste : récolte du bambou et améliore-la|Your crew is a bit weak: farm bamboo and upgrade it
Rejouer la clairière #|Replay clearing #
Reviens demain, ou passe à la clairière suivante|Come back tomorrow, or try the next clearing
Atteins l'étape # pour ouvrir la cuisine|Reach stage # to open the kitchen
Atteins l'étape # pour ouvrir la clairière|Reach stage # to open the clearing
Clairière nettoyée !|Clearing cleared!
La clairière # est ouverte : ses bambous sont plus solides.|Clearing # is open: its bamboos are tougher.
Temps écoulé !|Time's up!
Il restait # bambou. Récolte dans l'aventure, renforce ta bande, puis reviens.|# bamboo left. Farm in the adventure, power up your crew, then come back.
Il restait # bambous. Récolte dans l'aventure, renforce ta bande, puis reviens.|# bamboos left. Farm in the adventure, power up your crew, then come back.
Clairière suivante|Next clearing
Retour à l'aventure|Back to adventure
Coupe tout avant la fin du temps !|Cut everything before time runs out!
Nettoie une clairière|Clear a clearing
Glisse un plat sur son jumeau pour cuisiner le plat au-dessus.|Drag a dish onto its twin to cook the next one up.
Livre de recettes|Recipe book
La cuisine est pleine : fusionne des plats|The kitchen is full: merge some dishes
Prochain plat gratuit bientôt|Next free dish soon
Nouvelle recette !|New recipe!
C'est prêt !|Order up!
À table !|Let's eat!
Boulette de riz|Rice ball
Pousses grillées|Grilled shoots
Brioche vapeur|Steamed bun
Raviolis dorés|Golden dumplings
Rouleaux croustillants|Crispy rolls
Soupe de nouilles|Noodle soup
Riz sauté|Fried rice
Brochettes laquées|Glazed skewers
Crabe au gingembre|Ginger crab
Fondue du dragon|Dragon hot pot
Tofu de jade|Jade tofu
Rôti laqué|Glazed roast
Gâteau de lune|Moon cake
Lotus sculpté|Carved lotus
Bouillon céleste|Celestial broth
Festin impérial|Imperial feast
Missions|Missions
Boosts|Boosts
Boost|Boost
Armes|Weapons
Skins|Skins
Copains|Pals
Raid|Raid
Chasse|Hunt
Renaître|Rebirth
Auto|Auto
Max|Max
Améliorations automatiques|Automatic upgrades
Améliorations à la main|Manual upgrades
Pagode|Pagoda
Pagode des # étages|Pagoda of # floors
Étage #|Floor #
Étage # · Difficile|Floor # · Hard
Normal|Normal
Difficile|Hard
Sommet atteint !|Top reached!
Faiblesse|Weakness
Faiblesse : Simple|Weakness: Simple
Faiblesse : Pompe|Weakness: Pump
Faiblesse : Perçant|Weakness: Piercing
Faiblesse : Explosif|Weakness: Explosive
Faiblesse : Laser|Weakness: Laser
Faiblesse : Missile|Weakness: Missile
Faiblesse : Explosif perçant|Weakness: Piercing blast
Résiste|Resists
Record : #|Record: #
Grimper|Climb
Grimpe d'une traite jusqu'à l'étage qui te résiste, autant de fois que tu veux. Comme en raid, les améliorations en bambou ne comptent pas. Dans # j, tout le monde repart de l'étage # et les gains reviennent.|Climb in one go until a floor stops you, as often as you like. As in raids, bamboo upgrades do not count. In # d, everyone restarts from floor # and rewards come back.
Armes Yin et Yang|Yin and Yang weapons
Leur palier suit toujours ta meilleure arme.|Their tier always follows your best weapon.
Les deux ensemble : dégâts # pour toute la bande.|Both together: damage # for the whole squad.
Croissant Yin|Yin Crescent
Soleil Yang|Yang Sun
Croissant Yin !|Yin Crescent!
Soleil Yang !|Yang Sun!
Yin|Yin
Yang|Yang
Rebondit d'un ennemi à l'autre|Bounces from foe to foe
Éclate en grande lumière|Bursts into bright light
Rebondit d'un ennemi à l'autre. Son palier suit toujours ta meilleure arme.|Bounces from foe to foe. Its tier always follows your best weapon.
Éclate en grande lumière. Son palier suit toujours ta meilleure arme.|Bursts into bright light. Its tier always follows your best weapon.
Tes perles : #|Your pearls: #
Chaque niveau : dégâts #|Each level: damage #
Atteins l'étape # pour ouvrir la Pagode|Reach stage # to open the Pagoda
Atteins l'étage # pour ouvrir le mode difficile|Reach floor # to open hard mode
Sommet atteint ! Reviens le mois prochain|Top reached! Come back next month
Pas assez de perles : bats les gardiens de la Pagode|Not enough pearls: beat the Pagoda guardians
La Pagode est ouverte : grimpe le plus haut possible|The Pagoda is open: climb as high as you can
Yin et Yang ne fusionnent pas : ils grandissent avec tes autres armes|Yin and Yang do not merge: they grow with your other weapons
Niveau # sur #. Son palier suit toujours ta meilleure arme.|Level # of #. Its tier always follows your best weapon.
Yin et Yang ensemble : dégâts # pour toute la bande.|Yin and Yang together: damage # for the whole squad.
Tu es au sommet !|You reached the top!
Étages montés : #|Floors climbed: #
L'étage résiste…|This floor holds…
La Pagode n'a plus aucun secret pour toi.|The Pagoda has no secrets left for you.
Le mode difficile t'attend.|Hard mode awaits.
Magnifique !|Beautiful!
Gardien Yin|Yin Guardian
Gardien Yang|Yang Guardian
Raid niveau #|Raid level #
Vague #|Wave #
Étape #|Stage #
Puissance #|Power #
Vitesse #|Speed #
Récolte #|Harvest #
FRINGALE ! #|MUNCHIES! #
FRINGALE !|MUNCHIES!
Tape l'écran : fringale|Tap to fill: munchies
Tir # pendant # secondes|# fire rate for # seconds
Inactif|Inactive
Gratuit #|Free #
Gratuit !|Free!
Gratuit|Free
Tape l'écran pour tirer plus vite !|Tap the screen to shoot faster!
Garde le doigt appuyé pour diriger ta bande|Hold your finger down to steer your crew
Rends ton panda plus fort|Make your panda stronger
Achète ton premier skin !|Buy your first skin!
Atteins l'étape # pour adopter des compagnons|Reach stage # to adopt pals
Atteins l'étape # pour ouvrir la chasse|Reach stage # to open the hunt
Bats le boss # pour ouvrir les raids|Beat boss # to open raids
Atteins l'étape # pour renaître|Reach stage # to be reborn
Termine d'abord ton défi|Finish your challenge first
Fermer|Close
Gourmands|Foodies
Aventuriers|Adventurers
Guerriers|Warriors
Légendes|Legends
Bonus de tous tes skins : dégâts #, récolte #|All skin bonuses: damage #, harvest #
Il compte même sans porter le skin.|It counts even when the skin is not worn.
Voir les synergies|See synergies
Possède les # skins Guerriers pour ouvrir ce palier.|Own all # Warrior skins to open this tier.
Possède les # skins Guerriers pour l'acheter.|Own all # Warrior skins to buy it.
Possédé|Owned
Collection|Collection
Découvre les # armes d'un palier : bonus de dégâts permanent|Discover all # weapons of a tier: permanent damage bonus
dégâts #|damage #
Dégâts #|Damage #
Retour aux armes|Back to weapons
Pose une arme ici|Place a weapon here
Glisse une arme sur une autre du même palier : tu obtiens le palier au-dessus. Deux identiques gardent leur famille, sinon elle est au hasard.|Drag a weapon onto another of the same tier to get the next tier. Two identical ones keep their family, otherwise it is random.
Palier #|Tier #
# armes = # Pierre|# weapons = # Stone
# armes = # Bronze|# weapons = # Bronze
# armes = # Fer|# weapons = # Iron
# armes = # Argent|# weapons = # Silver
# armes = # Or|# weapons = # Gold
# armes = # Jade|# weapons = # Jade
# armes = # Rubis|# weapons = # Ruby
# armes = # Saphir|# weapons = # Sapphire
# armes = # Dragon|# weapons = # Dragon
# armes = # Céleste|# weapons = # Celestial
# armes = # Divin|# weapons = # Divine
oui|on
non|off
Oui|On
Non|Off
Meilleures|Best
Meilleurs|Best
Dégâts|Damage
Vitesse|Speed
Récolte|Harvest
Chance critique|Crit chance
Dégâts critiques|Crit damage
Chances de tirage|Draw odds
Épique|Epic
Compagnons|Companions
Place libre|Free spot
Marche #|Walk #
Chances d'invocation|Summon odds
Invoquer|Summon
pour invoquer des compagnons|to summon companions
# aujourd'hui|# today
Les # sont actifs : # !|All # active: #!
Un boost : #. Les trois ensemble : # !|One boost: #. All three together: #!
# min|# min
Gratuits, jusqu'à # minutes d'avance. Ils ne comptent pas dans les raids et la chasse.|Free, up to # minutes stored. They do not count in raids or the hunt.
Synergies|Synergies
Réunis une série complète : tous tes dégâts sont multipliés.|Complete a set: all your damage is multiplied.
Total actuel : #|Current total: #
Collection d'armes|Weapon collection
Raid du dragon|Dragon raid
Niveau #|Level #
Points de vie : #|Health: #
# sceaux du dragon|# dragon seals
pour les étoiles d'armes, et avec du jade pour les skins Guerriers et Légendes|for weapon stars, and together with jade for Warrior and Legend skins
# sceaux par nouveau dragon|# seals per new dragon
À battre : niveau #|To beat: level #
# dragons vaincus !|# dragons defeated!
Le dragon de niveau # t'a résisté : il lui restait # de vie.|The level # dragon held out: it had # health left.
Il faut les deux ensemble. Tu as :|You need both. You have:
Offert|Free
Dragon de jade|Jade dragon
Dragon de feu|Fire dragon
Dragon d'orage|Storm dragon
Dragon de l'ombre|Shadow dragon
Dragon d'or|Golden dragon
Dragon céleste|Celestial dragon
Niveau #|Level #
Chaque dragon vaincu revient plus fort, sans relancer le raid. Tu as une minute pour chacun, et tu repars du niveau #. Ici, tes améliorations en bambou ne comptent pas : seules tes armes, tes skins, ta cuisine, tes synergies et tes renaissances font la différence.|Each dragon you beat comes back stronger, in the same raid. You get one minute for each, and you start from level #. Your bamboo upgrades do not count here: only weapons, skins, kitchen, synergies and rebirths make the difference.
Défier|Fight
Missions de la semaine|Weekly missions
Missions du jour|Daily missions
Cadeau de connexion|Login gift
Jour #|Day #
Touche le cadeau du jour pour le prendre.|Tap today's gift to take it.
Reviens demain pour le suivant. Un jour manqué ne fait rien perdre.|Come back tomorrow for the next one. Missing a day loses nothing.
Les # missions finies : # sceaux du dragon en plus|All # missions done: # extra dragon seals
# minute chrono|# minute on the clock
pour les skins et les coffres d'armes|for skins and weapon chests
Chaque tir retire # point, quelle que soit ta puissance. Le secret : tape l'écran le plus vite possible !|Each shot removes # point, whatever your power. The secret: tap as fast as you can!
Renaissance|Rebirth
# graines|# seeds
À ton étape record : #|At your best stage: #
De quoi acheter # niveaux|Enough for # levels
De quoi acheter # niveau|Enough for # level
Record battu : # de graines|Record beaten: # seeds
Tout acheter : # niveaux|Buy all: # levels
Tout acheter : # niveau|Buy all: # level
# paliers à franchir !|# milestones to reach!
Un palier à franchir !|One milestone to reach!
Au palier : Dégâts #|At the milestone: Damage #
Au palier : Vitesse #|At the milestone: Speed #
Au palier : Récolte #|At the milestone: Harvest #
Palier atteint !|Milestone reached!
Ce bonus est à toi pour toujours.|This bonus is yours forever.
Dégâts par seconde|Damage per second
Renaître maintenant en donne #|Being reborn now gives #
Tu repars de l'étape # sans bambou ni améliorations. Tu gardes tes armes, tes skins, ton jade, tes sceaux et ces bonus permanents :|You restart from stage # with no bamboo or upgrades. You keep your weapons, skins, dishes, companions, jade, seals and these permanent bonuses:
Niveau #, puis #|Level #, then #
Bruitages|Sound effects
Musique|Music
Grands effets|Big effects
Coupe-les si le jeu rame ou si ça clignote trop|Turn them off if the game lags or flashes too much
Langue|Language
Ta partie|Your game
Bambous coupés : #|Bamboo cut: #
Étape la plus loin : #|Furthest stage: #
Renaissances : #|Rebirths: #
Skins : # sur #|Skins: # of #
Ta partie est gardée sur cet appareil.|Your game is saved on this device.
Tout effacer|Erase everything
Reçu|Claimed
Prendre|Take
Déjà au maximum|Already at the maximum
Pas assez de jade gagné|Not enough earned jade
Gagne de l'ambre à la chasse|Earn amber in the hunt
Nouveau compagnon !|New companion!
Encore lui !|You again!
Récolte #, marche #|Harvest #, walk #
récolte #|harvest #
Bienvenue !|Welcome!
Cadeau du jour !|Today's gift!
Merci !|Thanks!
Choisis d'abord une arme en dessous|First pick a weapon below
Prochain coffre gratuit dans #|Next free chest in #
Pas assez de jade|Not enough jade
Pas assez de sceaux|Not enough seals
Meilleure arme obtenue :|Best weapon obtained:
Super !|Great!
Reviens demain pour # nouveaux raids|Come back tomorrow for # new raids
Tape le plus vite possible !|Tap as fast as you can!
Reviens à l'étape # pour gagner des graines|Get back to stage # to earn seeds
Renaître ?|Be reborn?
Tu repars de l'étape #. Tes armes, skins, jade et sceaux restent.|You restart from stage #. Weapons, skins, jade and seals stay.
Pas encore|Not yet
Tout effacer ?|Erase everything?
Tu perdras tes skins, tes armes et ta progression. C'est définitif.|You will lose your skins, weapons and progress. This is final.
Garder ma partie|Keep my game
Effacer|Erase
# armes !|# weapons!
Nouvelle arme !|New weapon!
Neuf|New
Dégâts # · un tir toutes les # s|Damage # · one shot every # s
Deux identiques donnent|Two identical ones give
Le palier au-dessus fait environ # de dégâts.|The next tier deals about # damage.
Palier maximal !|Top tier!
Palier maximal|Top tier
Emplacement #|Slot #
L'étoile renforce la case, quelle que soit l'arme posée dessus.|The star boosts the slot, whatever weapon is on it.
Actuel|Now
Après|Next
Étoile maximale !|Top star!
Chance de réussite : #|Success chance: #
Un échec garde ton étoile et ajoute # au prochain essai.|A failure keeps your star and adds # to the next try.
Améliorer|Upgrade
Pas assez de sceaux : gagne-les dans les raids|Not enough seals: earn them in raids
Réussi !|Success!
Raté… la chance augmente|Missed… your odds go up
complète|complete
Synergie|Synergy
Génial !|Awesome!
Panda #|Panda #
Qui le porte ?|Who wears it?
Continuer|Continue
dégâts|damage
: dégâts|: damage
: dégâts #|: damage #
# s|# s
Français|Français
English|English
Tu peux invoquer un compagnon !|You can summon a companion!
Dragon vaincu !|Dragon defeated!
Le prochain sera plus coriace : niveau #.|The next one will be tougher: level #.
Le dragon s'envole…|The dragon flies away…
Il lui restait # de vie.|It had # health left.
Fusionne tes armes et achète des skins pour le battre.|Merge weapons and buy skins to beat it.
Puissance|Power
Bon retour !|Welcome back!
Tout améliorer|Upgrade all
Garder|Keep it
, le maximum|, the maximum
Tes pandas ont récolté pendant #|Your pandas harvested for #
Miam !|Yum!
CRIT #|CRIT #
PAF !|POW!
Aïe !|Ouch!
Esquivé !|Dodged!
Raid : dragon ancien|Raid: ancient dragon
Éclate ses noix de coco !|Smash its coconuts!
Trop costaud !|Too tough!
Renforce tes pandas, puis retente le boss|Power up, then try the boss again
Nouveau monde !|New world!
Nouveau panda !|New panda!
Une arme de plus = un panda de plus|One more weapon = one more panda
Butin repris !|Loot recovered!
Défie le raid # fois|Fight the raid # time
Raid : bats le niveau #|Raid: beat level #
Coupe # bambous|Cut # bamboo
Bats # boss|Beat # bosses
Fusionne # armes|Merge # weapons
Déclenche # fringales|Trigger # munchies
Forêt de bambous|Bamboo forest
Marché de nuit|Night market
Montagne enneigée|Snowy mountain
Temple oublié|Forgotten temple
Volcan|Volcano
Combats|Battles
Menu|Menu
Version #|Version #
Marais aux champignons|Mushroom Marsh
Lagon de corail|Coral Lagoon
Cité des nuages|City of Clouds
Renard aux neuf feuilles|Nine-Leaf Fox
Ogre Guimauve|Marshmallow Ogre
Taureau à vapeur|Steam Bull
Vent d'automne|Autumn Wind
Sirop collant|Sticky Syrup
Jet de vapeur|Steam Jet
Embuscade !|Ambush!
Papier déchiré !|Wrapper torn!
Crapaud des marais|Marsh Toad
Kraken des profondeurs|Kraken of the Deep
Phénix de l'orage|Storm Phoenix
Boss éveillés|Awakened bosses
Les boss éveillés|Awakened bosses
Les boss que tu as vaincus reviennent plus forts, dans les Raids. Chaque niveau gagné renforce ta bande pour toujours.|Bosses you have beaten return stronger, in Raids. Each level won makes your crew stronger forever.
Dragon|Dragon
Éveil #|Awakening #
Éveils vaincus : #|Awakenings beaten: #
Éveils vaincus : #/#|Awakenings beaten: #/#
Dégâts de toute la bande|Whole crew damage
Bats-le à l'étape #|Beat it at stage #
Vaincu pour de bon !|Beaten for good!
Défier|Challenge
Il résiste encore…|It still holds out…
Il lui reste #% de sa vie. Étoiles, skins, cuisine et renaissances t'aideront à passer.|It has #% health left. Stars, skins, cooking and rebirths will help you through.
Autant d'essais que tu veux, # secondes par niveau. Chaque niveau gagné paie une seule fois et ajoute # de dégâts pour toujours. Comme en raid, les améliorations en bambou ne comptent pas.|Try as often as you like, # seconds per level. Each level won pays once and adds # damage forever. As in raids, bamboo upgrades do not count.
Bambou|Bamboo
Pierre|Stone
Bronze|Bronze
Fer|Iron
Argent|Silver
Or|Gold
Jade|Jade
Rubis|Ruby
Saphir|Sapphire
Dragon|Dragon
Céleste|Celestial
Divin|Divine
Sarbacane|Blowpipe
Sarbacane en bambou|Bamboo blowpipe
Simple|Simple
Une fléchette à la fois, très vite|One dart at a time, very fast
Lance-riz|Rice blaster
Pompe|Shotgun
Plusieurs grains d'un coup, sur plusieurs cibles|Many grains at once, on several targets
Arbalète à baguettes|Chopstick crossbow
Perçant|Piercing
Traverse les cibles alignées|Goes through lined-up targets
Lance-patate|Potato launcher
Explosif|Explosive
Une patate qui explose en zone|A potato that blows up an area
Rayon de jade|Jade ray
Laser|Laser
Rayon continu qui brûle tout sur sa ligne|Continuous ray that burns everything in line
Fusées d'artifice|Firework rockets
Missile|Missile
Vise le groupe et fait une énorme explosion|Aims at the pack for a huge explosion
Tête de dragon|Dragon head
Explosif perçant|Piercing blast
Explose, puis continue sa route|Explodes, then keeps going
Menu du jour|Today's special
Pause fraîcheur|Cool break
Nuit de fête|Party night
Grands voyageurs|Great travellers
Lames d'Orient|Eastern blades
Armures d'acier|Steel armours
Trio légendaire|Legendary trio
Classique|Classic
Glouton|Glutton
Chef riz|Rice chef
Sushi saumon|Salmon sushi
Bubble tea|Bubble tea
Pastèque|Watermelon
Kung-fu|Kung fu
Lanterne|Lantern
DJ de nuit|Night DJ
Pirate|Pirate
Sorcier|Wizard
Astronaute|Astronaut
Ninja|Ninja
Samouraï|Samurai
Viking|Viking
Chevalier|Knight
Cyborg|Cyborg
Gardien du dragon|Dragon guardian
Roi doré|Golden king
Sanglier blindé|Armoured boar
Roi des voleurs|King of thieves
Yéti grognon|Grumpy yeti
Gardien de pierre|Stone guardian
Démon de lave|Lava demon
Dragon ancien|Ancient dragon
Pousse|Sprout
Gyoza|Gyoza
Grenouille|Frog
Canard|Duck
Lapin de lune|Moon rabbit
Panda roux|Red panda
Grue|Crane
Renard|Fox
Bébé tigre|Tiger cub
Phénix|Phoenix
Bébé dragon|Baby dragon
Lion gardien|Guardian lion
, environ # de dégâts|, about # damage
 rejoint la bande !| joins the crew!
 !|!
 : |: 
 « | “
 » |” 
 ✓| ✓
 · | · `.split('\n').map(l=>{const i=l.indexOf('|');return [l.slice(0,i),l.slice(i+1)]}));
const NUM=/\d+-\d+|[+×-]?\d(?:[\d.,:/]*\d)?(?: h \d\d)?(?:(?:[KMBT]|[a-z]{2})(?![A-Za-zÀ-ÿ]))?(?:[\u00a0 ]%)?/g;
const SEP=/(, environ # de dégâts| rejoint la bande !| « | » | : | · | ✓| !$| #$)/;
const MISS=new Set();
function trKey(k){
  if(EN[k]!==undefined)return EN[k];if(!/[A-Za-zÀ-ÿ]/.test(k))return k;
  const p=k.split(SEP);
  if(p.length>1&&p.some(x=>x&&x!==k))return p.map(x=>!x||x===' #'?x:x.trim()===''?x:trKey(x)).join('');
  MISS.add(k);return k;
}
function tr(s){
  if(LANG==='fr'||typeof s!=='string'||!/[A-Za-zÀ-ÿ%,]/.test(s))return s;
  const [,a,m,z]=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),n=[];
  const k=m.replace(/’/g,"'").replace(NUM,x=>{n.push(x.replace(/[\u00a0 ]%/,'%').replace(',','.'));return '#'});
  return a+trKey(k).replace(/#/g,()=>n.shift()??'')+z;
}
const trHTML=h=>LANG==='fr'?h:h.replace(/(^|>)([^<>]+)/g,(m,a,b)=>a+tr(b)).replace(/aria-label="([^"]+)"/g,(m,a)=>`aria-label="${tr(a)}"`);
function setLang(l){LANG=l;try{localStorage.setItem(LANGKEY,l)}catch(e){}document.documentElement.lang=l}
