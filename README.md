# Panda Boum

Jeu de tir incrémental en portrait : une bande de pandas récolte des bambous géants.

- `node tools/build.mjs` : construit `dist/index.html`, une page autonome.
- `node tools/shots.mjs <dossier>` : joue au format iPhone, vérifie les menus et fait des captures.
- `node tools/shots2.mjs <dossier>` : vérifie étang, compagnons, chasse, boosts, contrôle au doigt et textes anglais manquants.
- `node tools/balance.mjs [minutes] [touchers/s]` : joue sans affichage pour régler la difficulté.

`src/js` : langues (05), dessins (10 à 12), chiffres du jeu (20), sauvegarde et économie (30), simulation (40), affichage (50), sons (60), menus (70), démarrage (90).
Police Lilita One (licence OFL). Aucun autre élément externe.
