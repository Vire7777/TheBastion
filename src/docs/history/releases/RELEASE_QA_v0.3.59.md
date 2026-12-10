# SOUPIR: The Bastion — rapport de corrections v0.3.59 CANDIDAT

25 novembre 2026 — stabilisation, sans extension de contenu. Base unique : `SOUPIR_The_Bastion_src_v0.3.58_CANDIDAT.zip`, SHA-256 `e5739af31c0472a9a6d4aa49f2d5105ca7907e7db0adf7f41b99db4ec16efdd2`.

## Portée et suivi des trois audits

| ID | Correction | Preuve |
|---|---|---|
| E01 | Cibles obligatoires sur les cartes pédestres, avec terrain compatible | 4 800 cartes, zéro cible absente, zéro carte invalide ou non connexe |
| E02 | Voilard : compétence réelle `trapping` (Piégeage et collecte) et libellé dans les quatre langues | `lab.json` |
| E03 | Mouvement calculé sans modifier la graine des rencontres | 250 paires, zéro divergence |
| E04 | Bonus outil actif lu dans le prototype sans appeler l'initialisation des substances | Boussole +2 en prototype et en jeu, parcours d'isolation Chromium |
| E05 | Noms des terrains et catégories ES/HU ajoutés | contrôle de substitution FR/EN/ES/HU |
| E06 | Drapeau ressource retiré du camion | zéro métadonnée de ressource sur les 4 800 cases camion |
| O01 | Durée effective d'occupation ; réservations des équipages, revalidation au départ | 3 calendriers × 60 jours, 4 299 contrôles horaires : zéro double affectation, zéro incohérence de l'état absent, zéro chevauchement des rapports |
| O02/X01 | Le temps cesse à l'état terminal, la navigation normale ne peut écraser l'écran terminal. Fabrication, soins et récompenses d'expédition contrôlés à la fin | Arrêt à +15 min : attente de 30 min, avance de 120 min, fabrication et soin, écran déplacement ; aucune œuvre ni guérison attribuée dans les reproductions interrompues |
| O03 | Chaque fiole générique possède une entrée par copie ; acquisitions réelles explicitement affectées à la dernière fiole. Retrait physique + données en une seule opération ; prise en compte des cas de lots initialisés en série | récompense puis acquisition d'une fiole contaminée et rechargement ; 12 permutations supplémentaires, stockage et 47 tests ciblés |
| O04 | Départ réel mémorisé et utilisé pour le rapport | départ anticipé de 60 min : retour et visibilité concordants à 2 625 min |
| O05 | Plancher de durée 60 min, non 60 h | deux missions de 2 h éloignées non chevauchantes ; mission de 61 h qui se prolonge à 78 h détectée |
| O06 | Indisponibilité temporaire et départ définitif filtrés ; équipages réévalués | sélecteur direct et trois calendriers, zéro recrutement en indisponibilité détecté |
| D03 | Refus : attente 60 min de jeu pour la même mission, nouveau tirage interdit pendant le délai | deux refus rejoués : deuxième tentative sans tirage, `retryLater` |
| F01 | Splice des métadonnées de réserve en même temps que les composants ; annulation à leur index d'origine | 3 permutations de rangement + contrôles inventaire et déménagement : bouteille 3 doses, fiole contaminée clean intactes |
| F02 | Ferme le bail lors de la propriété et préserve les arriérés existants dans la dette locative. Répare un propriétaire encore attribué avec un bail incohérent | 4 modes, achat 144 jetons, aucun ancien prélèvement à J2, propriété conservée à J17 |
| F03 | Receleur conserve les métadonnées du lot et les portions de bouteille | vente/rachat d'une fiole pure contaminée : identité, qualité, contamination, provenance identiques |
| F04 | Stock ancien : remappage des identifiants remplacés et exclusion de ceux retirés sans remplacement ; pas de rachat puis conversion | musicBox : aucun débit/crédit, retiré du stock ; repairKit : toolRoll effectivement reçu |
| Q01 | Le contrôle des assets exige les ressources obligatoires et interdit les références non déclarées, autorise l'asset camion historique facultatif | suite Node complète verte, 117 ressources déclarées, 116 référencées |
| Q02 | Contrats de version corrigés dans les vérificateurs applicables | tests v358, v348, anciens contrôles de paysage, bestiaire, camion ; test historique v354 du camion antérieur non applicable |

Les chiffres concernent les reproductions décrites, non une certification de tous les états du jeu. La simulation des calendriers avance l'horloge directement et appelle les API d'expédition, sans simuler tous les autres systèmes. Le test de déplacement terminal vérifie l'absence de réouverture du district (la localisation cible avait été fixée avant le trajet, contrat historique préservé). L'interruption des actions est renforcée au niveau du moteur et des parcours reproduits, pas une preuve formelle que chaque producteur d'effets est transactionnel. Le délai D03 de 60 minutes est une décision de conception ciblée ; il ne modifie pas les chances d'acceptation ni les prix.

## Validations réellement exécutées

- 16 lots Node : **2921/2921 PASS, 0 FAIL**. Les premiers essais intermédiaires de la correction O03 ont révélé des régressions de l'enregistrement de lots initialisés en série. La correction définitive a été reprise et la suite intégrale relancée avec succès. Les logs finaux sont distincts des logs intermédiaires.
- 47/47 tests ciblés des substances ; 12 permutations supplémentaires de retrait et acquisition avec contrôle de sauvegarde, plus deux assertions autonomes (stockage, interruption).
- Rejeu des preuves des audits et assertions sur les fichiers JSON : 5 groupes PASS ; contrôle des 60 transferts de bouteilles, migration idempotente, rejet atomique d'un historique invalide et 400 tirages identiques après rechargement.
- Chromium isolé : 7 scénarios distincts PASS (lab exploration/convoi, expédition avec catastrophe 24h et besoins préservés, inventory326, survival083, tasks325, art141, fence080). Emulation de stockage, pas de garantie du F5 natif.
- Deux builds commerciaux Tweego 2.1.1 byte-à-byte identiques : HTML SHA-256 `82ae0a05943a4502e87fe7dea711d2be3f1a7aa683603f85b739150fe6601a47` ; 573 modules ; 0 erreur JS ; 1432 dépendances d'ordre ; 117 assets déployés ; 68/68 licences audio documentées ; 44 chapitres EN.
- I18n : 13215 clés × 4 = 52860 valeurs, placeholders et rendu vérifiés. Une nouvelle clé de refus temporaire dans les quatre langues ; les noms du prototype sont dans son dictionnaire propre.

## Limites et choix non arbitrés

D01 (100/100 convois prudents parfaits dans le laboratoire), D02 (distinction objectif matériel / pertes humaines), D04 (spirale des dettes médicales), D05 (pénuries de professionnels, répétitions narratives) sont des signaux de conception ou d'équilibrage ; aucune modification arbitraire de taux de blessure, salaire, tarifs médicaux ou résultat de mission. Ces sujets restent ouverts pour le prochain travail sur les expéditions et l'équilibrage.

Q03, Q04, Q05, Q06 : pas de validation native HTTP/F5 ou Android ; couverture effective des 26 carrières sur 100 jours et révision du banc démographique historique encore à faire. La simulation d'une année complète n'a pas été certifiée. Aucun changement de format de sauvegarde. Les anciennes données déjà altérées (qualités, anciens paiements, anciennes attributions) ne peuvent pas toutes être reconstruites : pas de remboursement automatique, ni modification rétrospective des rapports. L'état d'un propriétaire toujours attribué est corrigé à la normalisation ; l'attribution d'un logement déjà perdu n'est pas réinventée.

## Reproduction

Le paquet QA contient les trois rapports d'origine, `proof/replay` (scripts d'audit et assertions), `proof/new` (résultats), `proof/final` (build, Node et contrôles), `proof/browser-parallel` (preuves Chromium). Le kit séparé contient Tweego, ses storyformats, les licences et les scripts de reconstruction. Dans un dossier où les sources et le dossier `proof` sont extraits :

```bash
mkdir -p proof/new
for s in cross-system-cases cross-custody transactions overlap-units official-expedition-invariants independent-expedition-audit; do
  node proof/replay/$s.mjs
done
python3 proof/replay/check-results.py
node src/tests/regressions/audit-corrections-v0359.mjs
```

Le kit exige Node 22 et Chromium installés sur Linux x64. L'archive source précédente n'est pas modifiée.
