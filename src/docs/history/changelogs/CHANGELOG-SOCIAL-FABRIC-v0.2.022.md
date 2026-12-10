# SOUPIR: The Bastion — v0.2.022

## Première réduction effective des moteurs sociaux parallèles

Base : v0.2.021. Cette livraison **ne crée pas de nouveau générateur social**. Elle étoffe le `SocialFabric021` qui existait déjà et y transfère des mécanismes dupliqués de `NPCAutonomy` (adultes) et `YouthLives209` (enfants et adolescents).

### Désormais commun aux deux générations de récits

- **Disponibilité d'un PNJ** : vie, départ, expédition et disparition ; les exclusions spécifiques aux adultes (interdiction professionnelle, indisponibilité narrative) restent configurables, et non imposées aux enfants.
- **Éligibilité d'une paire** : identité réelle, présence, bornes d'âge, écart d'âge, parenté, lieux partagés, avec filtres propres au type d'incident.
- **Identification des paires et délais** : un algorithme unique prend en charge l'ancienne structure des adultes (tableau de couples récemment actifs) et celle des jeunes (dictionnaire des dates). Les deux formats de sauvegarde existants restent inchangés.
- **Choix pondéré** : une fonction commune pour les couples de jeunes (tirage pondéré) et les choix des candidats adultes (poids égaux après sélection du type d'événement). Les graines et canaux de hasard historiques sont conservés.
- **Date d'impulsion et idempotence** : un contrôle partagé évite la répétition d'incidents au même jour, tout en conservant le comportement historique au premier jour simulé.
- **Programmation des producteurs** : les deux callbacks du temps passent par le même registre du noyau social, avec leurs **identifiants et priorités historiques inchangés**. L'ordre par rapport à l'arrivée des familles et aux autres systèmes demeure identique.
- **EventLedger** et mutation des liens étaient déjà communs depuis v0.2.021 et restent inchangés.

### Ce qui reste spécifique, volontairement

- La génération d'événements adultes (argent, rapports de pouvoir, dettes, conflits professionnels, etc.) n'est jamais admissible aux mineurs par accident.
- Les enfants et adolescents conservent les initiatives entre pairs, l'accueil, les exclusions et leur propre chronologie. Ils continuent à travailler, subir des violences et être emmenés selon le canon ; aucune mécanique sexuelle ne concerne les mineurs.
- Les calendriers de simulation ne changent pas : il ne s'agit pas de doubler la production d'événements ou de transformer automatiquement toute confidence en quête.
- La découverte par dialogues, les rumeurs et la résolution de certains scénarios restent pour l'instant divisées entre plusieurs fournisseurs. L'unification n'est **pas** achevée.

### Trajectoire de réduction (versions suivantes)

1. **Convergence de la découverte** : un même mécanisme de validation *après affichage* pour les récits adultes et jeunes, sans fuite de vérité cachée ni changement de connaissance lors d'une simple prévisualisation.
2. **Convergence des suites d'événements** : une même gestion des conséquences et délais, avec des politiques d'âge et de métiers, puis des tests de parité déterministes.
3. **Suppression des anciennes fonctions redondantes** une par une, après migration et validation, et non par ajout d'un troisième moteur.

### Validation à documenter avant toute publication

Les tests doivent contrôler l'éligibilité, les tirages, les délais, la non-duplication des hooks et des événements, les limites d'âge, les sauvegardes, les simulations de plusieurs mois, le dialogue et Chromium. Les tests du véritable rechargement F5 avec stockage natif et ceux d'Android restent des vérifications propres aux plateformes, et ne sont pas couverts par un Chromium isolé à stockage simulé.
