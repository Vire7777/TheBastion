# Validation v0.3.70 CANDIDAT

Base exacte : SOUPIR_The_Bastion_src_v0.3.69_CANDIDAT.zip. Sources finales compilees avec Tweego 2.1.1, 576 modules JS, 0 erreur de syntaxe ni d'audit des routes.

- Chromium : 4 langues, 6 onglets, 32 competences, 7 emplacements, 7 filtres. Aux resolutions 1440 x 900, 1280 x 720, 768 x 1024 et 390 x 844, aucune exception JS ni debordement horizontal detecte. Les dimensions du profil et de la zone de competences restent identiques entre onglets. Les cas de defilement local ont ete verifies sans mouvement du conteneur externe. A 1440 x 900 et 1280 x 720, le profil du scenario teste n'a aucun debordement vertical general. Sur tablette et mobile, un defilement externe est conserve pour l'acces aux sections.
- Sac a 1440 x 900 : ecart des deux bords haut et bas de colonnes egal a 0 pixel; liste longue 75 pixels de debordement, liste filtree courte 0 pixel; le panneau Examiner ne bouge pas durant le defilement et la fenetre conserve sa hauteur lorsque le filtre reduit le contenu. Verification supplementaire avec peu d'objets, sans blessure ni maladie, aligne et sans defilement de la liste. Selection et filtres sans mutation du monde. Tests d'utilisation de la bonne bouteille, de la bonne fiole, d'une ration, d'equipement/retrait et de lecture des livres conserves.
- Suite Node ciblee : 60/60, selection de 2921 tests.
- Trois regressions autonomes : garde/competences 367, expedition 366 et infobulles 329, toutes reussies.
- La suite generale complete, Android natif et la persistance native ne sont pas certifies. Le parcours navigateur utilise Chromium en mode test, stockage emule et etats controles. Les captures montrent le build reel, avec les ressources pilotes originales; elles ne sont pas des images generees.

Commandes depuis le projet extrait :
```
TEST_FILTER='inventory|bottle|spirit|mycelium.*quality|purchased book|dossier|personal record|skill XP|mentor|purchased Council books' node src/tests/run-tests.mjs
node src/tests/regressions/upper-gate-record-367.mjs
node src/tests/regressions/expedition-polish-366.mjs
node src/tests/regressions/inventory-tooltip-viewport-v0329.mjs
node src/tests/browser-ui-pilot-370.mjs build/SoupirTheBastion.html qa/browser370
```
