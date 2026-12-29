# Applis iPhone et Android (essai)
Le jeu de `docs/` est copié DANS l'appli (version des magasins, `SORTIE=1`). Aucun Mac n'est nécessaire : le Mac gratuit de GitHub Actions construit l'appli à chaque changement ici (`.github/workflows/appli.yml`), la lance sur un iPhone simulé et en garde des captures, puis fabrique `BambooBrigade.ipa` **sans signature**.
- Appli non signée : elle ne s'installe que re-signée (compte Apple gratuit : 7 jours) ou, plus tard, par TestFlight avec le compte payant.
- Reste à faire : connexion Apple/Google/Discord native, achats et pubs par les outils d'Apple, fiche de confidentialité (`PrivacyInfo.xcprivacy`), identifiant définitif de l'appli.

## Android
`appli/android/` et `.github/workflows/android.yml` font de même : `BambooBrigade-essai.apk` s'installe directement sur un téléphone Android. C'est une appli d'essai, à part de la future vraie appli (identifiant en `.essai`, clé `essai.p12` publique). La clé de la sortie ne doit jamais entrer dans ce dépôt.
