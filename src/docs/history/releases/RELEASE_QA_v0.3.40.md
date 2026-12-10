# SOUPIR: The Bastion — QA v0.3.40 CANDIDATE

- Base intégrale : v0.3.39 candidate, laissée intacte.
- Suite Node complète : **2 889/2 889 tests validés**, 0 échec, 16 groupes / 25 journaux.
- Régressions ciblées : achats au marché/bar, consommation directe, stock en sauvegarde, fournisseurs clandestins, cadeaux, sac plein, mineurs, vieux systèmes d'alcool, carrières/outils : **6 jeux ciblés indépendants réussis**.
- Chromium : **9/9** parcours isolés réussis (`tools332`, `skilltools334`, `inventory326`, `itemhints328`, `hintplace329`, `alcohol337`, `alcohol338`, `substances039`, `cigarettes340`).
- Deux compilations Tweego 2.1.1 indépendantes identiques à l'octet ; version HTML SHA256 `6bf6d45fad078a1563291b024e8c5c7a2cd8a62cfa1c39508a9e467f08925ff2`.
- Validation JavaScript : 570 modules, 0 erreur, 103/103 assets ; licences audio précontrôlées.
- Localisations : 52 840 valeurs pour 13 210 clés, quatre langues FR/EN/ES/HU ; 0 erreur.
- Catalogue : 83 objets ; 25 outils professionnels ordinaires et les reliques inchangés.
- Tests d'interface réels : achat cigarette au bar et au marché, et cigarette fumée sur place. Acheter à emporter utilise un emplacement d'inventaire ; fumer sur place n'en utilise pas.
- Deux tests initiaux ont dû être actualisés car ils supposaient que les cigarettes n'étaient vendues que clandestinement ; les tests ont été revalidés après mise à jour. Le test Chromium du marché a été corrigé pour reconnaître la présence de l'icône d'aide dans le titre.
- Android physique et vraie ancienne sauvegarde de joueur non testés : statut **CANDIDATE**.
