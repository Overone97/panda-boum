# Appli iPhone (essai)
Le jeu de `docs/` est copié DANS l'appli (version des magasins, `SORTIE=1`). Aucun Mac n'est nécessaire : le Mac gratuit de GitHub Actions construit l'appli à chaque changement ici (`.github/workflows/appli.yml`), la lance sur un iPhone simulé et en garde des captures, puis fabrique `BambooBrigade.ipa` **sans signature**.
- Appli non signée : elle ne s'installe que re-signée (compte Apple gratuit : 7 jours) ou, plus tard, par TestFlight avec le compte payant.
- Reste à faire : connexion Apple/Google/Discord native, achats et pubs par les outils d'Apple, fiche de confidentialité (`PrivacyInfo.xcprivacy`), identifiant définitif de l'appli.
