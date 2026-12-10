# SOUPIR: The Bastion — v0.2.154 · Pègre et Conseil, reprise des voix humaines

**Source de départ intégrale** : v0.2.153, préservée. **Version livrée** : v0.2.154. Travail ciblé sur les scènes et réponses de la pègre et du Conseil. La vérification narrative reste distincte de la validation technique.

## Portée réelle de la passe

- **64 clés de dialogues et conclusions de la pègre**, **49 du Conseil** : **113 clés réécrites dans chacune des quatre langues FR/EN/ES/HU, soit 452 textes localisés**.
- **69 fichiers JavaScript de traduction modifiés**, plus le marqueur de version. Huit contrôles éditoriaux historiques ont été étendus uniquement pour reconnaître la version 0.2.154 ; leurs critères n'ont pas changé.
- Toute la logique de jeu, les choix, les règles, les montants, les calculs de réputation, les cibles et les états sont **inchangés**. Aucun fichier de logique JavaScript n'a été modifié.
- Cette passe porte sur des **passages dramatiques choisis et relus** ; elle **n'atteste pas que chaque phrase des carrières ait été réécrite**. Les nombreux textes de menu, instructions et biographies déjà solides sont préservés. Le relevé `AVANT_APRES.json` permet de vérifier précisément ce qui a changé.

## Détail éditorial

### Pègre (64 clés)

Les premiers contacts et l'entrée dans le réseau ne ressemblent plus à une simple fiche de carrière. Un recruteur peut provoquer un dilemme sans pouvoir prouver une dette. Des collecteurs rencontrent des personnes qui refusent, hésitent ou négocient, plutôt que des cibles uniformes. Des coéquipiers montrent des rancunes et des fidélités divergentes ; les sanctions, la gestion du casino, le partage des branches « Affaires » et « Rue » et la succession du chef font apparaître des désaccords entre membres.

### Conseil (49 clés)

Les conseillers ne partagent pas une voix interchangeable : l'un s'inquiète d'abord des personnes qui subiront les décisions, un autre exige des garanties d'application, un troisième cherche un compromis viable. Leurs positions dans les candidatures, le lobbying et les anciennes alliances ont été individualisées. Les débats et votes séparent persuasion, accord de principe, opposition, refus de corruption et décision effective. Le parrain consulté n'acquiert **pas** un vote : le Conseil conserve ses sept sièges.

## Contrat de rédaction

1. L'univers intervient dans des préoccupations matérielles (dettes, nourriture, réputation, familles, sécurité) plutôt que dans des monologues d'exposition.
2. Un personnage peut désapprouver ses propres alliés ; une famille ou un gang n'a pas une opinion collective obligatoire.
3. Aucune promesse de récompense, de suite, d'influence politique ou d'événement non codé.
4. Les quatre langues gardent les mêmes variables dynamiques et la même structure de macros de genre que la base.
5. Les biographies persistantes et les textes déjà convaincants sont conservés lorsqu'une réécriture n'apporterait rien.

## Vérifications exécutées

- **Tweego** : deux compilations bit-pour-bit identiques, HTML SHA-256 `0cffeed2c3453aa2ef06e2824d3fcf382aec02140afb62c7022e4a3193f02038`.
- **QA gate : 6/6** (manifest des modules, routes, livres, droits audio, contrats moteur de base et mémoire sociale).
- **i18n : 51 268 valeurs, 12 817 clés par langue**, parité des variables et rendu dynamique PASS.
- **9 audits historiques éditoriaux** : PASS.
- **Tests spécifiques aux carrières v069–v082 et v088–v101 : 468/468 réussis.** Les quatre lots ont été exécutés ; à la dernière exécution, le lot 3 s'est interrompu après 64 tests réussis, puis son test bloqué a réussi isolément et ses 52 suivants ont réussi dans un passage séparé. Tous les résultats sont conservés dans le dossier QA, sans masquer l'interruption.
- **8 scripts de régression d'affichage** : PASS.
- **Tests généraux complets (2 821)** : non relancés. Tests navigateur Chromium / F5 natif / Android : non validés.
- **Archive source** : audit de différence avec v0.2.153 : 69 modules de texte, 8 allowlists d'audits et `version.json` ; aucune modification du code de règles.

## Réserve / reprise future

Le changement de style est appréciable en lisant les scènes, pas en additionnant les clés. Cette version fournit une base de comparaison et un registre exact des 113 interventions, et **ne doit pas être déclarée une refonte littéraire exhaustive** des deux carrières. Les menus et les scènes non sélectionnées conservent le texte de v0.2.153. Pour poursuivre, reprendre EXCLUSIVEMENT l'archive source complète v0.2.154, pas des extraits ou des versions plus anciennes.
