# Applis iPhone et Android (essai)
Le jeu de `docs/` est copié DANS l'appli (version des magasins, `SORTIE=1`). Aucun Mac n'est nécessaire : le Mac gratuit de GitHub Actions construit l'appli à chaque changement ici (`.github/workflows/appli.yml`), la lance sur un iPhone simulé et en garde des captures, puis fabrique `BambooBrigade.ipa` **sans signature**.
- Appli non signée : elle ne s'installe que re-signée (compte Apple gratuit : 7 jours) ou, plus tard, par TestFlight avec le compte payant.
- Reste à faire : achats et pubs par les outils d'Apple, identifiant définitif de l'appli.

## Android
`appli/android/` et `.github/workflows/android.yml` font de même : `BambooBrigade-essai.apk` s'installe directement sur un téléphone Android. C'est une appli d'essai, à part de la future vraie appli (identifiant en `.essai`, clé `essai.p12` publique). La clé de la sortie ne doit jamais entrer dans ce dépôt.

## Versions des magasins
`.github/workflows/magasins.yml`, lancée à la main (Actions, « Applis des magasins », Run workflow) : paquet `.aab` pour le Play Store, archive iPhone signée par Apple à distance puis envoyée à TestFlight si la case est cochée. Secrets à créer dans Settings, Secrets and variables, Actions. Ils ne doivent jamais entrer dans ce dépôt, qui est public.
- Android : `ANDROID_CLE` (fichier .p12 en base64), `ANDROID_MOT` (mot de passe), `ANDROID_ALIAS`.
- Apple : `APPLE_CLE` (texte du fichier .p8, clé App Store Connect au rôle Admin), `APPLE_CLE_ID`, `APPLE_EMETTEUR` (Issuer ID), `APPLE_EQUIPE` (Team ID).

Captures et bannière : `node tools/build.mjs`, puis `node tools/magasins.mjs <dossier> iphone|android fr|en`. Collecte déclarée à Apple : `appli/ios/PrivacyInfo.xcprivacy`, à tenir d'accord avec `confidentialite.html`.

## Connexion dans l'appli
`signVia` (`src/js/75-compte.js`) appelle la petite extension `Connexion` (`ios/Connexion.swift`, `android/Connexion.java`). Apple : feuille du système sur iPhone, jeton vérifié par Supabase. Google et Discord : navigateur du téléphone, retour par `bamboobrigade://connexion` (PKCE). Sur iPhone, aucun autre compte n'est proposé sans Apple (règle 4.8). Test : `node tools/appli-compte.mjs` (serveurs simulés).
À régler avant que les boutons apparaissent, dans cet ordre :
1. Apple Developer, Identifiers : l'identifiant de l'appli avec « Sign in with Apple » coché.
2. Supabase, Authentication, Providers, Apple : activer, et mettre l'identifiant de l'appli dans « Client IDs ». Aucun secret n'est nécessaire pour l'appli iPhone.
3. Supabase, Authentication, URL Configuration, Redirect URLs : ajouter `bamboobrigade://connexion`.
4. `docs/online-config.json` : ajouter `"appli": true`, puis reconstruire les applis.
5. Base : migration 040 (dépôt orbiluce), pour que le parrainage compte un compte Apple comme relié.
Encore à faire : à la suppression d'un compte, Apple demande de révoquer aussi son jeton (API REST « revoke tokens »). Il faut pour cela une clé « Sign in with Apple » et une petite fonction serveur.
