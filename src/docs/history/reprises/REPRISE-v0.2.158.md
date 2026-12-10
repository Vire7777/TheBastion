# SOUPIR: The Bastion - reprise narrative du Conseil v0.2.158

**Base : source intégrale v0.2.157.** Le présent lot prolonge la première passe sur les fondateurs et les candidatures. L'archive v0.2.157 reste intacte.

## Choix littéraires

La v0.2.158 corrige surtout la répétition dans les audiences, les résultats de guichet, les réponses diplomatiques et les conclusions politiques. Elle n'impose ni longueur uniforme, ni dialogue systématique, ni bienveillance obligatoire. On conserve le ton administratif lorsqu'il correspond à un registre; on introduit des détails humains lorsqu'ils font naître un personnage, une tension ou une conséquence crédible.

- **Audiences et greffe** : 10 conclusions d'appel, d'amende, d'avertissement et de sanction, auxquelles s'ajoutent une plainte, une description d'audience et deux descriptions du bâtiment. Le personnel n'est plus uniformément cynique.
- **Vie civique** : le récit de l'écoute au guichet dispose de trois variantes suivant la sociabilité du PNJ (réservé, volubile, ordinaire). Les anciennes clés restent disponibles. Deux refus de recommandation et deux comptes rendus de responsabilité politique ont été repris.
- **Pénuries** : 10 nouvelles conclusions distinguent l'eau de la nourriture et les foyers sans logement des retenues de salaire. Les résultats mentionnent les interventions réellement exécutées, distinguent une approbation sans exécution du refus, et ne promettent ni logement construit ni salaire versé.
- **Coalitions** : 6 nouvelles formulations croisent trois attitudes de conseiller avec le soutien ou l'opposition. L'accord apparaît une seule fois dans l'interface, après que l'action a réussi. Le texte n'invente pas de séance tenue en présence du conseiller et n'engage pas ses prochains votes.
- **Diplomatie, autonomie et rupture d'accord** : 5 textes accordent une place à l'ambiguïté, aux silences ou à l'absence réelle de transfert de ressources.

**Total exact : 46 clés ou variantes distinctes, dont 27 réécrites et 19 nouvelles, x quatre langues (FR / EN / ES / HU) = 184 valeurs.** Le fichier externe `SOUPIR_v0.2.158_AVANT_APRES.json` détaille chaque ancienne et nouvelle valeur localisée.

## Contrats techniques

- Aucun nouveau métier, siège, PNJ, ressource, vote ni action de jeu.
- Les règles de distribution, les coûts, les durées, les calculs de vote et de relation restent ceux de la v0.2.157.
- Seules trois branches applicatives ont été adaptées : sélection de la clé de résultat de pénurie, sélection de la variante d'écoute selon un trait existant, et retour textuel éphémère après une coalition existante.
- Aucune nouvelle propriété persistante dans les sauvegardes. Les clés historiques des conclusions restent traduites pour les anciennes sauvegardes et les anciens journaux.
- Pour chacune des 46 clés, les quatre traductions possèdent le même ensemble de variables de substitution.
- Les romans et les assets d'origine ne sont pas modifiés.

## Contrôles reproduits

- Manifeste de code : 563 modules JavaScript valides, aucun doublon de clé de traduction, aucune erreur de syntaxe.
- QA général : 6/6.
- Tests Conseil + vie civique : 152/152 (dont 7 nouveaux tests v158).
- Tests de langues et narrations étendus : 170/172. Les deux tests en échec sont d'anciens contrôles de chaîne exacte, portant sur `council.investigator.aftermath.supervisorApprove.text` et `underworld082.delivered`, et ne résultent pas de cette version. Ne pas les compter comme réussis.
- Tweego 2.1.1 + SugarCube : deux compilations HTML bit à bit identiques.

**Non réalisés / non certifiés :** suite générale de 2 831 tests et parcours interactif Chromium, F5 Windows, Android. L'archive ne doit pas être annoncée comme validée sur ces environnements.

## Suite éditoriale possible

Examiner les séquences de destitution, les enquêtes complexes, les confrontations privées et la mémoire que chaque conseiller conserve des décisions. Évaluer chaque scène avant de l'allonger. Vérifier ce que le moteur connaît réellement (présence, liens, témoignages) afin de ne pas transformer des comptes rendus indirects en scènes vécues par le joueur.
