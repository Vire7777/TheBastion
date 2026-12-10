# SOUPIR: The Bastion — v0.2.111 — protocole de simulation V2

**Base officielle :** v0.2.110. **Incrément :** +0.0.1. **Portée :** outils de validation, sans changement des règles du jeu.

## Six profils de référence

L'ancien jeu de profils est remplacé **dans le protocole actif V2 uniquement** par six parcours :
**Habitué**, **Explorateur fidèle**, **À l'écoute**, **Artiste**, **Mafieux** et **Politique**.
Les profils **Isolé**, **Travailleur discret**, **Explorateur** (non fidèle) et **Mixte** ne sont pas actifs dans V2.
Les fichiers du **protocole V1 restent inchangés**, avec leurs empreintes SHA-256 historiques, afin de ne pas réécrire les audits existants.

## Tests de carrières (actions réelles)

- **Artiste** : choix légal du trait *Esprit artistique*, récupération de rebuts, atelier, fabrication, vente/consignation chez le revendeur, achats d'objets réellement présents à la cour des expéditions.
- **Mafieux** : contact réel au bar, épreuves de recrutement, escorte vers le parrain au quartier haut, audience, adhésion par le véritable service du jeu, mission de livraison et échec possible si le destinataire est absent ou si la mission rate.
- **Politique** : admission civique, achat ordinaire de fournitures, service auprès d'habitants présents, demandes de soutien et candidature seulement si les conditions réelles du Conseil sont réunies.
- **Habitué / Explorateur fidèle / À l'écoute** : comportements sociaux et conversations tirés des mécaniques V1 éprouvées, sans écrire de connaissance dans le carnet avant le rendu d'une conversation.

Les refus et absences comptent comme des **blocages**, jamais comme des promotions réussies ; aucun grade, siège, lot de marchandises, sujet de confidence ou résultat de test n'est accordé gratuitement par le simulateur.

## Reproductibilité, analyses et garde-fous

Le V2 dispose de ses propres chemins `tests/benchmark-standard-v2`, d'un identifiant de protocole indépendant, de cinq mondes déterministes, des horizons **30 / 100 / 300 jours**, d'un analyseur de vrais épisodes narratifs et de contrôles d'intégrité V1+V2.

**Limite déterminante :** le couloir *social-careers* observe un vrai monde et déclenche les vrais services de carrières, mais avance une horloge d'observation ; **il ne représente pas une partie de survie complète**. Ses résultats ne prouvent ni la viabilité économique à 100 jours, ni l'équilibrage de la faim, du sommeil et de l'hébergement. Les simulations de survie doivent rester un volet séparé.

Il n'y a aucun changement aux romans, aux langues, au rythme des Brûleurs, aux offres du marché ni aux règles des carrières dans cette version.
