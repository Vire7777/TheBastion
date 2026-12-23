# v0.4.3 — Des caractères qui répondent

Suite de la retouche des dialogues commencée en v0.4.0.

- **Réactions selon le caractère.** Pour 27 réactions (compliment, salut, accolade, flirt, rendez-vous, baiser, blagues, insulte, crachat, menace, extorsion, arnaque, vol à la tire, cadeaux), un habitant dur et un habitant doux ont maintenant leurs propres répliques : deux chacun, en 4 langues (108 répliques par langue). Elles sortent environ deux fois sur trois ; les autres habitants gardent les répliques habituelles. Le résultat de l'action ne change pas. Un habitant endeuillé, malade ou épuisé garde aussi les répliques habituelles, et les enfants également.
  Code : `setup.SocialActions.toneLine` ; textes : `setup.SocialActions.TONE_LINES`, dans `60-social/10` à `13-social-dialogue-*.js`.
- **Scènes où personne ne parlait.** 18 scènes réécrites avec des répliques : ration partagée, chantier du logement, bar des bas quartiers, rendez-vous, vols et sabotages aux ateliers et aux presses, incidents de la caserne, atelier d'art. Quatre d'entre elles ont en plus une version dure ou douce.
- **« La personne ».** Retirée de 28 répliques sociales françaises.
- **Habitants inconnus.** Leur description ne prend plus de majuscule au milieu d'une phrase (« devant une femme… »), dans les 4 langues.
- Tests : `tests/suites/human-voices.test.mjs`.
