# QA v0.3.61 CANDIDAT

- Suite générale : 2 921/2 921, 16 lots ; lancée avant la dernière retouche de compte rendu du soin profond (ne constitue pas une exécution intégrale sur la dernière révision).
- Final : 13/13 nouveaux tests autonomes `audit-corrections-v0361.mjs`, couvrant aussi le dernier changement de résultat de soin ; Chromium `browser-infirmary-care-361.mjs` réussi, sans exception JS ; 52 880 traductions, 13 220 clés x 4, plus 148 clés narratives contrôlées.
- Pendant le développement : régressions autonomes v0359 et v0360 (dont 1 600 simulations de convois), 5 contrôles statiques, et 2 parcours Chromium expéditions réussis. Tous précèdent la dernière retouche de texte.
- Final : deux compilations Tweego 2.1.1 mode commercial identiques ; 573 modules, 117 assets déclarés / 116 référencés, aucune erreur syntaxique ou de route événementielle. HTML SHA-256 `9459be145f3069bc54d86023c8148e535612b39f990c71b5342170778a8445d0` ; JS SHA-256 `ac5be591d94e07fa06abf6f7eef43b6061b01962cb12ca7c027d9bf42ce27981`.
- Les tests Chromium utilisent un stockage émulé et des assets de substitution ; sauvegardes natives F5 et Android non certifiées. Pas de nouvelle matrice de carrières ni de simulation démographique longue. Les tarifs et la stratégie générale d'équilibrage restent à étudier.

Reproduction : extraire source et kit Linux x64, puis `bash kit_v0361/rebuild-and-test.sh .` et `bash kit_v0361/run-full-suite.sh .` avec Node 22 et Chromium installés.
