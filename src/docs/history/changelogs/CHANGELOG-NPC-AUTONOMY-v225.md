# SOUPIR: The Bastion — v0.1.225

## Livraison

- Base précédente : **v0.1.224**. Nouvelle base : **v0.1.225**.
- Livrer le ZIP contenant le dossier **`src/` intégral**, sans `build/` compilé.
- Version unique dans `src/version.json` ; sauvegardes **v3** conservées.
- Aucune suppression des romans, couvertures, images, musiques ou sons de la base.

## Des décisions entre habitants, indépendantes du joueur

Le nouveau moteur `setup.NPCAutonomy`, activé par `WorldTimeHooks`, sélectionne chaque jour entre un et trois actes significatifs parmi les **habitants adultes existants** et leurs liens sociaux. Les jours les plus nombreux sont volontairement rares afin de ne pas noyer le joueur de bruit et de ne pas agrandir les sauvegardes. Les mêmes personnes ne sont pas mobilisées deux fois dans la même passe. Un couple d'habitants a un délai de huit jours avant une nouvelle scène dans ce moteur.

Six actes sont possibles :

1. **Prêt** d'un habitant disposant d'une marge réelle à un autre en difficulté ; jetons transférés et dette entre PNJ durable.
2. **Aide offerte** sans remboursement ni obligation cachée automatique ; les jetons changent réellement de mains.
3. **Refus** quand la misère rencontre la peur, la méfiance ou l'égoïsme ; rancune et souvenir enregistré.
4. **Dispute** entre collègues, rivaux ou proches ; défiance réciproque.
5. **Réconciliation** ; amélioration bilatérale des liens, sans effacer le passé.
6. **Remboursement** partiel ou total d'une dette existante, dans la limite des revenus réellement disponibles.

Le choix dépend des besoins, du portefeuille individuel, des liens et du comportement préexistant. Il n'invente ni nouveau figurant, ni nouveau porte-monnaie. Les effets passent par le journal commun, les biographies et le vrai graphe de relations, qui restent utilisables par les autres récits et le casting.

## Ce que peut apprendre le joueur

- Les actes ne sont pas **connus automatiquement** : une partie alimente les rumeurs locales et peut être entendue dans la rue.
- Une rumeur reste un **ouï-dire**, pas une vérité révélée. Elle ne dévoile les noms qu'après son écoute et enregistre une version incertaine.
- Un participant rencontré peut raconter son propre rôle dans un acte récent ; le bouton de conversation est disponible en FR, EN, ES et HU. Le témoignage passe alors d'une connaissance indirecte à une parole entendue directement.
- Le temps est facturé **à la fermeture de la conversation**, conformément au comportement normal de la fenêtre. Pas de changement de quartier pendant l'affichage de la réponse.
- La mémoire personnelle reste visible au jour 30 après sa découverte, sans divulguer les événements privés encore inconnus.

## Taille des sauvegardes

- Les événements ont une entrée compacte dans `EventLedger.archive` ; les effets appliqués ne sont pas stockés une deuxième fois.
- Les publications de rumeurs sociales encore inaudibles ne créent pas de double entrée permanente dans `EventLedger`. Leur enregistrement a lieu lors de l'écoute réelle.
- Les traces personnelles sont plafonnées selon `NPCLife` ; les couples récemment sollicités sont plafonnés à 60 entrées.
- Les actes **privés et jamais appris** sont élagués après **32 jours** de la partie détaillée du journal ; leur effet sur le porte-monnaie, les liens et les biographies persiste. Les faits connus du joueur et les prêts toujours ouverts ne sont pas élagués. Ce mécanisme évite que les milliers d'actes invisibles d'une longue partie saturent les sauvegardes.
- Aucun tick rétroactif massif n'est effectué lorsqu'une ancienne sauvegarde v3 est chargée très tard dans la partie.

## Canon

Sources d'inspiration : vie matérielle, travail, soupçons, dettes et entraide dans le premier roman *SOUPIR*. Les scènes originales citent le Bourdon et la nourriture insipide d'insectes ; les mécanismes n'attribuent pas de capacités biologiques erronées à la Mange-Douce, aux Verriers, aux Ignifères ni aux Crocheuses. Aucune dette, violence ou intrigue sociale de ce moteur ne vise un mineur.

## Vérifications

- Validation du manifeste JavaScript et compilation complète Tweego réussies.
- Tests automatisés spécifiques de l'autonomie : transferts, crédits, liens, privacy, témoignages, rumeurs, absence de mineurs, unicité du tick, compatibilité sauvegarde v3 et mémoire sur 30/90 jours.
- Test de navigation réel Chromium/SugarCube : ouverture de la conversation, réponse effectivement affichée, durée à la fermeture, connaissance au jour 30 et déclenchement quotidien sans doublon.
- Simulation ciblée 130 habitants, jours 2 à 90, avec budget de 1 à 3 actes par jour, conservation des jetons et contrôle de croissance de l'état (objectif inférieur ou égal à 10 % dans ce **test isolé du moteur social**).
- La grande suite historique globale et le comportement en APK Android ne sont pas déclarés validés tant qu'ils n'ont pas été testés intégralement.
