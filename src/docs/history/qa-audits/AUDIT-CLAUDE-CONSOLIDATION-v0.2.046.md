# SOUPIR — Consolidation des constats de Claude, v0.2.046

Base officielle : v0.2.045. Objectif : réparer les défauts vécus en jeu, pas ajouter une seconde architecture sociale.

| Audit Claude | Action dans la v046 | Garantie / limite |
|---|---|---|
| B1 Carnet `[life041.prank]` | Module `72-notebook-perceptions-046.js` : libellés FR/EN/ES/HU + repli neutre | Ne révèle jamais une vérité secrète pour pallier une traduction absente |
| B2 Expédition = rupture fictive | `PrivateLives041.next` suspend l'horloge tant que l'acteur est absent | Le véritable départ peut interrompre une histoire sans prétendre qu'une rupture a eu lieu |
| B3 Même « je » pour deux rôles | 40 variantes « autre participant » par langue + 8 variantes mineur/mentor | Chacune ancrée au rôle réel des protagonistes |
| Leçons adultes/mineurs | Mineur autorisé seulement dans un atelier commun; transmission racontée comme visible et pédagogique | Aucun contenu romantique/sexuel avec mineurs; pas de pacte de secret personnel |
| B9 Histoires inaccessibles | Accès direct au travail, domicile et espaces publics selon présence réelle du témoin | Aucune téléportation ni divulgation sans clic et affichage |
| P1 Journal croissant | Plus d'archive des conversations ordinaires; purge conservatrice des vieux récits non appris | Aucune suppression des faits connus du joueur ou des conséquences structurelles; IDs conservés pour dédup |
| D1/D2 Articles lieux/cultes | `dateVars` + textes publics adaptés dans quatre langues | Les phrases publiques FR ne concatènent plus « à » avec « Place centrale » |
| A2/A3 Pénuries sans effet | Prix majoré d'au moins un jeton en pénurie locale; dons possibles d'une unité si le donneur n'est pas lui-même affecté | Les stocks restent conservés et les pénuries localisées |
| A5/A6 Sélection malade/réparateur | Tirages déterministes sur habitants réels | Répartition n'est plus systématiquement « un enfant + un adulte », réparateurs diversifiés |
| C-a Ancien Bourdon silencieux | `openHumStops` passe par `HumActivity.applyShift('silence')` | Coupe piste du Bourdon et musique, sans changer préférences audio |
| Tests navigateur 040/041/045 | Garde de version dynamique, test 045 attend le rendu et maintient le témoin convoqué sur place | Ne modifie pas l'enquête : vrai bouton, 30 minutes, indices uniquement au succès |
| Y1–Y3 répétitions de jeunes | Introduction du témoignage ordinaire selon personnalité et blocage de secondes versions le même jour | La variété globale et la mémorabilité des biographies de jeunes restent à approfondir |
| D6 et D9 guillemets | Correction « déçus » et réécriture typographique de 365 lignes de dialogue FR | D'autres accords et harmonisations historiques restent possibles |

**Limites de validation** : Les tests automatiques ne démontrent pas que toutes les histoires ont été entendues sur une partie humaine. Il faut surveiller les événements rares, les fuites de connaissance dans les circonstances atypiques et les performances sur Android. Pas de garantie artificielle de silence du Bourdon au J30 : c'est un choix de rythme narratif non décidé par l'auteur.
