# Applis iPhone et Android (essai)
Le jeu de `docs/` est copié DANS l'appli (version des magasins, `SORTIE=1`). Aucun Mac n'est nécessaire : le Mac gratuit de GitHub Actions construit l'appli à chaque changement ici (`.github/workflows/appli.yml`), la lance sur un iPhone simulé et en garde des captures, puis fabrique `BambooBrigade.ipa` **sans signature**.
- Appli non signée : elle ne s'installe que re-signée (compte Apple gratuit : 7 jours) ou, plus tard, par TestFlight avec le compte payant.
- Reste à faire : connexion Apple/Google/Discord native, achats et pubs par les outils d'Apple, fiche de confidentialité (`PrivacyInfo.xcprivacy`), identifiant définitif de l'appli.

## Android
`appli/android/` et `.github/workflows/android.yml` font de même : `BambooBrigade-essai.apk` s'installe directement sur un téléphone Android. C'est une appli d'essai, à part de la future vraie appli (identifiant en `.essai`, clé `essai.p12` publique). La clé de la sortie ne doit jamais entrer dans ce dépôt.

## Versions des magasins
`.github/workflows/magasins.yml`, lancée à la main (Actions, « Applis des magasins », Run workflow) : paquet `.aab` pour le Play Store, archive iPhone signée par Apple à distance puis envoyée à TestFlight si la case est cochée. Secrets à créer dans Settings, Secrets and variables, Actions. Ils ne doivent jamais entrer dans ce dépôt, qui est public.
- Android : `ANDROID_CLE` (fichier .p12 en base64), `ANDROID_MOT` (mot de passe), `ANDROID_ALIAS`.
- Apple : `APPLE_CLE` (texte du fichier .p8, clé App Store Connect au rôle Admin), `APPLE_CLE_ID`, `APPLE_EMETTEUR` (Issuer ID), `APPLE_EQUIPE` (Team ID).

Captures et bannière : `node tools/build.mjs`, puis `node tools/magasins.mjs <dossier> iphone|android fr|en`. Collecte déclarée à Apple : `appli/ios/PrivacyInfo.xcprivacy`, à tenir d'accord avec `confidentialite.html`.
