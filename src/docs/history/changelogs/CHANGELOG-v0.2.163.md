# v0.2.163 — passe littéraire incrémentale

# SOUPIR: The Bastion — bilan de livraison v0.2.163

## Base / limites

**Base intégrale :** archive source officielle `SOUPIR_The_Bastion_src_v0.2.162.zip`, SHA256 `cf4b13b853be60e07f45358302610bdbcce3175c7dc8eb473facba106cb9476e`. Aucune version antérieure n'a remplacé ce socle. Les trois romans et les ressources du jeu demeurent intégralement présents.

La nouvelle campagne littéraire est **partielle**, non terminée. Les nouveaux checkpoints numérotés 020 à 032 ont été sauvegardés séparément dans la bibliothèque après chaque intervention ; le checkpoint de livraison 033 est cumulatif et contient aussi les références de vérification.

## Nouveaux événements narratifs intégralement repris (9)

| Checkpoint | Identifiant | Situation / principe littéraire |
|---|---|---|
| 020 | `arc_small_debt_repay` | Les réactions du débiteur ne sont pas uniformément reconnaissantes, variantes d'argent, pardon et service |
| 021 | `arc_small_debt_shark` | Faux garant face à un prêteur tatillon, dettes et échecs sans paiement inventé |
| 022 | `story_newcomer_price` | Vendeur, client et public dans une petite injustice de marché |
| 023 | `barracks_spilled_bucket` | Seau renversé, accusations, excuses et dédommagement seulement si acquis |
| 024 | `barracks_guard_provocation` | Garde provocateur ; peur, orgueil, intervention et violence selon les branches |
| 025 | `long_dying_wants_out_after` | Distinguer corps identifié, vêtements sans décès prouvé, et message écrit après le départ |
| 027 | `long_flour_sacks_news` | Destin des familles et compromission du réseau de sacs, quatre conclusions humaines |
| 028 | `long_hard_expedition_after` | Gratitude embarrassée et blessure ; somme supplémentaire seulement si versée |
| 029 | `barracks_dormitory_smell` | Des plaisanteries domestiques à la découverte macabre, sans effacer l'indice du cordon |

Le checkpoint 026 retravaille 8 variantes réelles de débats de campagne du Conseil, plus la réplique générique de secours ; sujet ordre/entraide, réaction accord/désaccord et présence de témoins réels. Les checkpoints 030–032 corrigent des hypothèses narratives non garanties par les conditions de déclenchement et un défaut de l'analyseur de traduction.

Les variantes et conséquences déjà prévues par le moteur sont préservées ; seules les chaînes traduites ont changé. Les champs {name}, {amount} et les autres champs encore nécessaires restent paramétrés. Certains des 50 récits persistants révisés précédemment ont été conservés à l'identique.

## Couverture réelle

**19 des 46 événements contextuels ciblés** sont désormais traités : 10 hérités de la v0.2.162, 9 nouveaux. Il en reste **27**, dont la réécriture profonde de `npc_spontaneous_approach`. La pègre de carrière et le Conseil hors des 8 débats de campagne plus la scène générique demeurent largement à traiter ; ne pas fusionner ces estimations de fragments avec les unités d'événements.

Les 104 entrées du registre comportent 4 passerelles vers les 50 histoires persistantes. Elles ne sont pas recomptées comme de nouveaux événements contextuels autonomes.

## Vérification

- Contrôle d'intégrité source et aucun changement de mécanique hors tables de traduction et `src/version.json` : **PASS**.
- Validation des 563 modules JS, dépendances, routes, droits audio et compilation Tweego 2.1.1 : **PASS**.
- Audit des 4 langues : **12 877 clés chacune** / **51 508 valeurs** : **PASS**.
- Tests Node ciblés : **233/233 politiques + 73/73 campagne/expéditions/autres**, aucun échec ; selections qui peuvent se recouper. Suite Node intégrale non exécutée.
- Chromium isolé : scénarios `politics099` et `street080`, version affichée 0.2.163 : **PASS**.
- Tentative de sélection Node trop large : **interrompue par limite de durée** après des cas réussis ; pas de bilan sur cette sélection.

**Non validés** : suite intégrale des 2 852 tests, toutes les nouvelles scènes parcourues individuellement dans Chromium, rechargement navigateur natif après F5, appareil Android physique, compatibilité exhaustive avec toute sauvegarde historique.

Les tests prouvent la stabilité de la compilation et la cohérence des langues, pas la perfection littéraire. Le document avant/après FR permet de relire chaque scène et ses conclusions.

## Reprendre le travail

La nouvelle base est `SOUPIR_The_Bastion_src_v0.2.163.zip` intégrale. Le checkpoint 033 est une sauvegarde **cumulative indépendante des checkpoints 020–032** à appliquer sur une source complète v0.2.162. Son script de restauration compare les empreintes et refuse d'écraser une source inconnue. Chaque histoire du lot possède son historique sous `history/` ; conserver les checkpoints indépendants pour les reprises intermédiaires.
