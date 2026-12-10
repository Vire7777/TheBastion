# Manuel de validation - v0.2.042

Tests reproduits automatiquement dans `tests/suites/world-discoveries-042.test.mjs` et `tests/browser-world-discoveries-042.mjs`.

1. Aller dans un passage du monde, puis provoquer une interruption physique du Bourdon. Le son continu du Bourdon et toutes les pistes musicales actives doivent être suspendus. Les réglages sauvegardés ne doivent pas changer.
2. Avancer le temps au-delà de la durée de silence (180 minutes). Le son du Bourdon et la musique autorisée par les réglages et la scène doivent pouvoir reprendre.
3. Parler à un habitant pendant le silence ou pendant les jours suivants. L'option de question sur l'arrêt du Bourdon n'est disponible que si le personnage joueur a réellement perçu une interruption. Chaque habitant peut parler d'un espoir, d'une peur, d'un avis rationnel ou de son culte ; l'option disparaît pour ce témoignage après écoute.
4. Faire revenir une expédition de chasse ayant réellement trouvé un insecte. Vérifier les détails du rapport, attendre l'examen par un éleveur présent, puis noter la conclusion plusieurs jours plus tard. Le résultat ne doit jamais affirmer qu'une espèce inédite a été scientifiquement établie.
5. Faire revenir une expédition de récupération portant une carte. Un second convoi de récupération effectivement planifié peut examiner un site extérieur possible. Avant son retour, aucun site n'est confirmé ; après son retour, le résultat est durable et consultable, sans ouvrir de district fictif sur la carte du Bastion.
6. Après l'interruption du Bourdon, avancer plusieurs journées sans parler au joueur. Une interprétation peut rassembler quelques habitants de croyances existantes ; d'autres s'y opposent, les discussions peuvent s'éteindre. Aucun culte ni habitant extérieur ne doit être créé artificiellement.
7. Tester les quatre langues, les disparitions des PNJ, les changements d'heure, la sauvegarde de l'etat en JSON et les rechargements isolés. Ne pas prendre une simulation isolée pour une certification de persistance F5 sous HTTP ni pour un test Android.
