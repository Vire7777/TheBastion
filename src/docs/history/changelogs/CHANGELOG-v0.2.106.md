# SOUPIR: The Bastion — v0.2.106

Base officielle : v0.2.105. Objet : **rendre les conséquences du circuit de l'eau de mycélium perceptibles au joueur dans les conversations**, sans omniscience ni nouvelles quêtes obligatoires.

## Modifications

1. Nouveau fournisseur `DrugSocialVoices106`, branché sur `ConversationProviders` et l'unique `EventLedger`. Les faits sont d'abord privés ; ils ne deviennent connus du joueur qu'après affichage effectif des mots du PNJ.
2. Une première prise réelle et une sixième prise effectivement consommée peuvent créer une confidence personnelle. Un manque, une dépendance, une détresse constatée dans le foyer ou une rupture de stock chez un vendeur connu peuvent aussi être abordés.
3. Des professionnels adultes **physiquement présents** (soignants, pharmaciens, prédicateurs, artistes et éclaireurs) peuvent commenter une détresse réellement observée, selon leur métier, sans diagnostic imaginaire ni désignation d'un fournisseur secret.
4. Les traits **Inventif** et **Esprit artistique** donnent des réponses facultatives à une confidence déjà entendue ; elles font une petite différence relationnelle bornée et créent un souvenir évoqué lors d'un échange ultérieur. Aucun soin ou rétablissement médical n'est inventé.
5. Les ruptures de stocks ne sont racontées qu'après épuisement réel d'un lot hebdomadaire ; le joueur doit déjà connaître le vendeur et bénéficier de sa confiance. Les noms des circuits et vendeurs restent privés autrement.
6. Répliques et choix localisés en français, anglais, espagnol et hongrois ; révision de la version espagnole d'une confidence de soutien.

## Contraintes respectées

- Pas de révélation automatique des fournisseurs ; pas de rumeur inventée ; la confidence est associée à la personne qui sait effectivement ce qu'elle raconte.
- Pas de mineur dans le circuit des ventes ou des témoignages liés à la consommation.
- Pas de fiction dans laquelle la compassion ou une aptitude du joueur guérirait instantanément une addiction.
- Les romans, les 66 pistes audio, la Liste des Brûleurs, le canon politique, l'économie de v105 et le protocole de benchmark V1 ne sont pas modifiés.

Voir `MYCELIUM-VISIBLE-CONSEQUENCES-v0.2.106.md` pour les voies de parole, les limites et les preuves.
