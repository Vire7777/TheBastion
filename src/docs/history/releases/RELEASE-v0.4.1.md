# v0.4.1 — Corrections remontées en jouant

Corrections des problèmes signalés sur téléphone en version 0.4.0.

## Fenêtres bloquées
- Après une mise en veille du téléphone, tous les clics étaient pris pour des clics trop anciens et ignorés, y compris la croix des fenêtres : le jeu semblait figé jusqu'au redémarrage. L'heure d'un clic se calcule maintenant sur une horloge que la veille ne décale pas.
- Une scène qui échoue en s'affichant ne laisse plus une fenêtre verrouillée sans bouton : elle affiche un message et un bouton « Fermer ».

## Un seul résultat par action
- Un vote du Conseil tenu pendant que le joueur dort ou travaille ailleurs ne s'affiche plus comme résultat de son action ; il reste consultable à la Maison du Conseil.
- Cambriolage, livraison, recouvrement et contrat : la ligne générique (« L'affaire est réglée… », « La tentative tourne mal… ») ne s'ajoute plus à la scène. Après un cambriolage réussi, la consigne de rapport apparaît sous la scène.

## Pègre
- L'entretien avec le patron n'affiche plus le grade et les compteurs au milieu de son texte.
- « Écouter discrètement » est rangé dans le cadre de la pègre, avec « Suivre le contact ».

## Gazette et rumeurs
- Le climat social a ses propres formulations (calme, tension, bord de l'émeute) au lieu d'une « pénurie critique du climat social ».

## Textes anglais et marqueurs `[[name|Il|Elle]]`
- Cause : deux compilations différentes portaient le même numéro 0.4.0 (avant et après le commit 934d6d5 du 21 décembre 2026). Un ancien programme lisait un pack français plus récent : les clés inconnues retombaient sur l'ancien anglais et les nouveaux marqueurs restaient bruts. Le contrôle ne comparait que le numéro de version.
- Le programme et les packs portent maintenant l'empreinte de leur compilation. Un mélange est signalé sous le numéro de version, dans la barre latérale.
- `package-game.bat` refuse d'emballer un jeu et des packs qui ne viennent pas de la même compilation.
- Une compilation interrompue ne remplace plus les packs à côté de l'ancien jeu.

## Divers
- Fichiers source en fins de ligne LF, avec un `.gitattributes`.
- Tests de non-régression : `tests/suites/player-reported-fixes.test.mjs` et `tests/suites/language-packs.test.mjs`.
