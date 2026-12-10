# Reprise de développement — v0.3.26

Source : v0.3.25 officielle, non une reconstruction depuis un HTML compilé.

Corrections ciblées : `src/javascript/40-world/30-inventory-system.js`,
`src/tests/browser-smoke-isolated.mjs`, `src/version.json`.

Le résultat de consommation, autrefois réimprimé en bas de l’inventaire
à chaque ouverture, est maintenant confié exclusivement à la fenêtre
commune des résultats d’action. Les consommations répétées restent
distinctes même si leur texte est identique.

Conserver l’ordre : action consommée une seule fois -> fenêtre de résultat
-> fermeture -> éventuel événement différé. Ne pas remettre de banner
`inventory-consume-result` dans `Inventory.render`.
