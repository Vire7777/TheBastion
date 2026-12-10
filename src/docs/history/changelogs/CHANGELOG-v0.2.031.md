# SOUPIR: The Bastion — v0.2.031

Retrospective changelog based on the verified v0.2.031 delivery report.

# SOUPIR: The Bastion — livraison v0.2.031

**Base:** v0.2.030. **Date:** 31 octobre 2026.
**Objectif:** consequences proportionnelles des aides et de l'effacement de dettes, souvenirs plausibles et notoriete strictement locale, sans troisieme moteur narratif.

## Modifications effectuees

1. `SocialFabric021.assessMaterialHelp` evalue une intervention selon les ressources, le minimum vital, la reserve, le montant/solde reel de la dette et le changement apporte. Trois poids : `minor`, `material`, `turning`. Une dette importante mais supportable pour un habitant aise ne vaut pas automatiquement une dette qui lui enleve son logement.
2. L'action `NarrativeOpportunities.redeem` regle desormais autant de dette reelle que possible selon les jetons du joueur et la capacite du portefeuille du creancier, au lieu d'une limite rigide de six jetons. Les fonds partent du joueur et vont au vrai creancier. Le statut `indebted` est retire quand le solde atteint zero. Un solde restant est distingue d'une dette soldee dans le compte rendu. Les autres actions ne voient pas leur cout change.
3. Les aides et remboursements donnent des variations de confiance/affinite/familiarite proportionnelles. Un petit cadeau n'impose plus d'episode de solidarite differe; une intervention reelle et substantielle peut conserver l'ancien mecanisme, de facon contingente. Le superieur n'apprend pas automatiquement une aide privee : observation physique plausible et test deterministe.
4. Seules les aides d'importance `material` ou `turning` peuvent produire une nouvelle locale. La victime doit etre l'emetteur direct (tirage deterministe ; ce n'est pas garanti). La nouvelle est transmise a au plus deux connaissances adultes existantes selon leurs vrais liens sociaux, pas a l'ensemble du quartier. Les temoins initiaux ne prennent pas la place des nouveaux destinataires.
5. Chaque destinataire croit ou doute selon sa relation avec le narrateur. Sa reaction depend aussi de son lien avec le beneficiaire : ami favorable, ennemi hostile, voisin indifferent. Cela affecte son opinion individuelle du joueur, pas un bonus uniforme de reputation dans le Bastion. Un etranger sans lien n'apprend rien.
6. `NPCLivedReactions` conserve la trace personnelle des interventions significatives et propose des dialogues sur des periodes distantes (au lieu de les repeter a chaque rencontre). Un proche peut rapporter un evenement **deja appris**. Une reponse preparee n'est jamais une reponse entendue : le dialogue doit etre reellement affiche au bon interlocuteur pour consommer le recu et enregistrer le nom prononce.
7. Ajout de textes FR/EN/ES/HU (remerciements durables, propos de tiers favorables/hostiles/reserves) et adaptation d'un ancien test qui supposait qu'un petit don devait necessairement provoquer un effet differe meme sans detresse.

## Exemple controle reproduit

Le scenario `qa031/proportional-example.mjs` construit cinq habitants fictifs pour isoler le phenomene (ce ne sont **pas** des habitants ajoutes au Bastion distribue). Le joueur regle au jour 2 une dette existante de 40 jetons pour un habitant qui possede 5 jetons. La dette est soldee, le creancier recoit bien 40 jetons, la victime conserve son portefeuille et son souvenir est juge determinant.

- **J2 :** dette soldee ; -40 jetons au joueur ; souvenir durable du beneficiaire.
- **J3 :** un ami et un ennemi, relies au beneficiaire par des liens preexistants, apprennent le remboursement. L'ami lui donne une interpretation favorable ; l'ennemi une interpretation hostile. Un cinquieme habitant sans relation reste ignorant.
- **J4 :** une reponse de l'ami est preparee, puis effectivement affichee : `victim told me you settled their debt...`. La preparation seule et le mauvais locuteur ne valident rien.
- **J33 :** le beneficiaire declare en dialogue valide `I thought that debt would keep growing until I had nothing left. You settled it... I have not forgotten.`

Les tirages aleatoires et les rencontres sont **forces pour ce test controle**. Cela prouve la capacite causale du systeme, **pas** une frequence garantie en partie libre. Le resultat JSON et le script reproductible figurent dans l'archive QA.

Un **second controle Chromium reel** (`qa031/browser-social-031.mjs`) conserve la population initiale de 180 habitants, met cinq habitants existants dans les conditions controlees du scenario et fait ouvrir les vraies fenetres de conversation du jeu. Le journal confirme que les paroles de l'ami favorable et du voisin hostile sont presentes dans des paragraphes DOM connectes et que leurs recus ne sont engages qu'apres affichage. La victime rappelle sa dette au jour 33, via la meme interface; un habitant exterieur n'a pas appris le fait. C'est un test controle de rendu, pas une partie libre naturellement emergente.

## Verification

| Test | Resultat |
|---|---|
| Campagne fonctionnelle | **1 502 / 1 502**, 69 lots, aucun echec/doublon/manquant |
| Nouveaux tests proportionnels | **10 / 10** |
| Validation statique | **378 modules JavaScript**, 98 ressources, aucune erreur |
| Compilation commerciale Tweego/SugarCube | **PASS**, controle des licences OGG |
| Chromium headless isole | **BROWSER SMOKE PASSED**, version 0.2.031, code 0 |
| Chromium cible : 180 habitants et trois dialogues apres aide | **SOCIAL V031 REAL DOM BROWSER PASSED** (ami, ennemi, beneficiaire J33) |
| Parite narrative 60 jours | **Identique octet par octet a v0.2.030** (73 faits adultes, 28 episodes jeunes) |
| Etat global normalise 30 jours | **Identique sur 62 sections**, meme empreinte complete |
| Test causal controle J2-J33 | **PASS**, chaine aide -> entourage contradictoire -> dialogues affiches |

Les deux comparaisons deterministes sans action ne couvrent pas les nouvelles interventions : leur comportement change **volontairement** et est teste separement.

## Perimetre et limites

- Architecture inchangee : `EventLedger` est la source des faits et des connaissances ; `SocialFabric021` demeure l'etat social commun ; les politiques adultes et jeunes restent des producteurs specialises. Aucun nouvel etat racine et aucune population fictive ajoutee au jeu.
- Une dette peut n'etre payee que partiellement si le joueur ou le creancier manque de capacite. L'interface de ce dossier ne permet pas necessairement une suite de versements sur la meme action : ce n'est pas une banque complete.
- Les propos de tiers ne sont pas obligatoires : il faut une divulgation plausible, un vrai lien social et une rencontre avec le joueur. Meme un grand acte peut rester inconnu hors du cercle proche.
- Les reactions d'un ami/ennemi sont fondees sur les liens actuels, pas une prediction psychologique exhaustive. Le systeme n'ajoute pas de nouvelle quete pour chaque aide.
- Le test Chromium utilise une injection HTML isolee et ne certifie ni le rechargement F5 sur HTTP avec stockage persistant ni l'APK Android.

## Integrite et archive

L'archive source conserve exclusivement le dossier `src/` avec les assets et livres. Les 66 OGG, les huit references de livres et les trois couvertures conservent leurs octets originaux. Les empreintes completes et le differentiel sont fournis dans l'archive QA. Aucun fichier precedent n'a ete supprime. Les sauvegardes historiques ne sont pas migrees pendant le developpement.

**v0.2.031** devient la nouvelle base de travail, sous les limites de validation indiquees.
