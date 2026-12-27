# Panda Boum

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
