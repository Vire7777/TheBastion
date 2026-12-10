# SOUPIR: The Bastion — v248 | Histoires qui se croisent

## Périmètre

Version de consolidation narrative et de sûreté de l'interface, au-dessus de v247. Le catalogue historique des 50 Living Stories, la simulation sociale, le taux global de 5 % par action achevée, les sauvegardes v3 et les 57 ressources ne sont pas remplacés.

### Des personnes, pas des fiches isolées

- `50-npc/57d-biography-crossings-248.js` : nouvelle passerelle en lecture seule vers EventLedger. Un même PNJ peut juxtaposer deux histoires réellement vécues et connues de lui, issues de fils différents. Les faits disposent d'une date dans sa propre parole ; les répliques présentent cette accumulation sans attribuer à tort une causalité à une autre histoire.
- Les témoignages n'entrent dans les connaissances du joueur qu'après rendu effectif. Un même couple de fils ne peut pas être répété mécaniquement ; sa réapparition est temporisée. Les dialogues sont disponibles en FR/EN/ES/HU.
- Les histoires de peluche, carnet, accusations et Living Stories peuvent faire partie du rapprochement si le personnage en a personnellement été témoin. Le moteur ne fabrique aucune nouvelle histoire au moment où le joueur lui parle.
- « Parler de la vie au Bastion » et « Comment allez-vous ? » peuvent remplacer le texte ordinaire par cette confidence ou par une nouvelle/réponse neutre, au lieu de toujours ajouter un préambule répétitif. Variations des réponses évasives face aux rumeurs et des confidences nominatives.

### Sécurité des scènes

- `10-core/15-district-ui.js` : verrou transactionnel après un véritable clic consommant du temps, pour empêcher le second clic de refaire une action et de retirer deux fois des ressources ou tirer deux fois les 5 %.
- `40-world/35-context-events-system.js` : une scène contextuelle déjà sélectionnée n'est pas affichée par-dessus une autre fenêtre. Les événements restent dans la file d'attente et reprennent après fermeture. Une scène sélectionnée ne fait pas l'objet d'un second tirage. Le taux nominal à 5 % reste inchangé.
- `40-world/38-public-social-244.js` : échos publics issus de faits autonomes avérés jusqu'à dix jours plus tôt, lorsque les deux personnes sont effectivement présentes au même lieu PUBLIC, même s'il diffère du lieu original. Aucune révélation de secrets.

### Objets et autres découvertes

- `40-world/32-debt-notebook-244.js` : un carnet préexistant détenu par les racketteurs peut être égaré physiquement dans les quartiers bas, sans exiger une victoire contre le gang. Les sommes nouvellement inscrites sont explicitement des prétentions contestables, jamais des prêts fictivement consentis.
- `40-world/31-story-objects.js` : après une semaine, une peluche toujours oubliée à la forge peut être déplacée matériellement vers un autre lieu plausible. Sa découverte utilise un tirage spécifique aux objets, indépendant du 5 %. L'inventaire et le détenteur restent uniques.
- Corrections ciblées de plusieurs accords et problèmes d'élision FR/HU et de la répétition systématique de certains textes. Le contrôle des âges et les restrictions de sécurité des scènes intimes avec mineurs ne sont pas modifiés.

### Validation et limitations

Consulter `TEST-RESULTS-v248.md`. Une suite de tests avec témoins synthétiques ne démontre pas l'occurrence réelle de trois croisements par partie. Il faudra les mesurer sur cinq parties de nouvel arrivant (45 jours) et quatre mondes (60 jours), ainsi que la stabilité des actes, la variation des dialogues et l'absence de double-tirage.

La Liste des Brûleurs demeure hors de cette livraison et en attente de la validation narrative. Deux licences audio encore incertaines interdisent de présenter ce paquet de développement comme prêt pour diffusion commerciale.
