# QA v0.3.79

- Compilation Tweego commerciale et validation du manifeste : PASS, 576 modules, 0 erreur.
- Registre i18n : PASS, 53 084 valeurs, 13 271 clés dans les quatre langues.
- Node : 9/9 tests historiques ciblés (confirmation d'âge, détection de langue, modales, etc.).
- Chromium : `node src/tests/browser-welcome-feedback-379.mjs build/SoupirTheBastion.html qa/browser379` : PASS. Affichage automatique, quatre langues à 1440x900, 390x844 et 360x640 ; lien mailto ; quatre modes de fermeture ; pas de répétition ; confirmation d'âge intacte ; état de campagne inchangé y compris le journal bêta.
- Chromium utilise une page compilée injectée et des stockages simulés. Le client de messagerie externe n'a pas été lancé ; le lien a été vérifié sans envoyer d'e-mail. Suite intégrale, stockage natif et Android physique non rejoués.
