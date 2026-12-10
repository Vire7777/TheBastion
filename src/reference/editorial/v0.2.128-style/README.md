# Passe stylistique v0.2.128 — réécritures de clés figées

Les suites `human-voices-044` et `specialised-voices-045` comparent certaines clés de dialogue à un corpus figé : `v0.2.044/dialogue-corpus.json` et `v0.2.045/specialised-corpus.json`.

La passe stylistique a réécrit une partie de ces clés pour rendre les répliques plus naturelles. `dialogue-overrides.json` recense ces réécritures, clé par clé et langue par langue. Les tests prennent ce fichier en priorité, puis `v0.2.104/dialogue-overrides.json`, puis le corpus d'origine.

Les corpus d'origine ne sont pas modifiés : ils restent la trace historique. Les contrats de placeholders (`text-contracts.json`) restent vérifiés.
