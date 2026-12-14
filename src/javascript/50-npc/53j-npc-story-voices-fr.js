"use strict";

/* French texts for 53j-npc-story-voices.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const voiceCopy = {
        fr: {
            "spontaneous.lead": "Le regard se détourne vers la porte. Sans que vous demandiez quoi que ce soit, une phrase vient :",
            "spontaneous.date": "« Cette affaire nous pesait déjà à cette époque. »",
            "spontaneous.chain3": "« Au début, ça paraissait presque simple. Puis nous en avons reparlé. Et aujourd’hui, nous n’en sommes toujours pas sortis. »",
            "rumour.cause": "À entendre les gens d'ici, cette affaire remonterait au jour {day}. Personne ne raconte toute l'histoire.",
            "chronicle.title": "Paroles de {speaker}",
            "chronicle.link": "{speaker} m'a raconté comment une affaire commencée au jour {firstDay} avec {other} avait eu des suites au jour {lastDay}. C'est son récit, pas une preuve.",
            "chronicle.chain": "{speaker} a relié trois épisodes de son histoire avec {other} : les jours {firstDay}, {middleDay} et {lastDay}. Ce sont ses paroles, pas un verdict."
        }
    };
    for (const [lang, terms] of Object.entries(voiceCopy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(terms)) setup.translations[lang][`npc.voices.${key}`] = value;
    }
}

{
    const voice241Copy = {
        "fr": {
            "lead.hard.0": "Un doigt cogne deux fois contre le bois. Puis :",
            "lead.hard.1": "La réponse arrive sans détour :",
            "lead.hard.2": "Un bref haussement d’épaules précède ces mots :",
            "lead.wary.0": "Sa voix baisse au milieu de la phrase :",
            "lead.wary.1": "Après avoir regardé derrière vous :",
            "lead.wary.2": "Un silence, puis ces mots :",
            "lead.warm.0": "Le bol est posé avec soin, et la confidence vient :",
            "lead.warm.1": "Les mots sortent doucement :",
            "lead.warm.2": "Un moment passe. Puis la voix reprend :",
            "deed.rationTheft.actor": "J’ai pris une ration à {other}.",
            "deed.rationTheft.target": "{other} m’a volé une ration.",
            "deed.theftConfrontation.actor": "J’ai demandé des comptes à {other}.",
            "deed.theftConfrontation.target": "{other} m’a demandé des comptes.",
            "deed.theftRestitution.actor": "J’ai récupéré une ration.",
            "deed.theftRestitution.target": "J’ai rendu ce que j’avais pris.",
            "deed.theftRift.actor": "C’était cassé. {other} ne me salue plus.",
            "deed.theftRift.target": "Depuis, je ne partage plus la table de {other}.",
            "deed.theftTruce.actor": "Nous avons reparlé, sans pardon.",
            "deed.theftTruce.target": "J’ai accepté de reparler. Ce n’est pas oublier.",
            "deed.rankChallenge.actor": "J’ai tenu tête à {other} devant l’équipe.",
            "deed.rankChallenge.target": "{other} m’a [[speaker|défié|défiée]] devant l’équipe.",
            "deed.rankReprisal.actor": "J’ai retenu une partie de sa paie.",
            "deed.rankReprisal.target": "Une partie de ma paie a disparu.",
            "deed.rankConcession.actor": "J’ai reculé plutôt que de punir.",
            "deed.rankConcession.target": "{other} a finalement reculé.",
            "deed.rankPact.actor": "Je pouvais encore ouvrir la bouche sans le payer.",
            "deed.rankPact.target": "Je n’avais pas repris la sanction.",
            "deed.withdrawalCare.actor": "J’ai aidé {other} à traverser le manque.",
            "deed.withdrawalCare.target": "{other} m’a apporté de l’aide contre le manque.",
            "deed.recoveryStrain.actor": "Le manque m’a repris malgré les soins.",
            "deed.recoveryStrain.target": "J’ai vu {other} lutter contre le manque.",
            "deed.recoveryProgress.actor": "J’ai tenu plus longtemps que la veille.",
            "deed.recoveryProgress.target": "{other} a commencé à retrouver des forces.",
            "deed.recoveryRelapse.actor": "J’ai vu la rechute de {other}.",
            "deed.recoveryRelapse.target": "Le manque est revenu.",
            "deed.recoveryResolve.actor": "Les mains de {other} tremblaient moins.",
            "deed.recoveryResolve.target": "J’ai pu garder mon bol sans le renverser.",
            "deed.reportPressure.actor": "J’ai porté plainte contre {other}.",
            "deed.reportPressure.target": "Une plainte contre moi a été déposée.",
            "deed.sanctionAftermath.actor": "La sanction pesait encore sur moi.",
            "deed.sanctionAftermath.target": "La sanction n’avait pas effacé ma peur."
        }
    };
    for (const [lang, copy] of Object.entries(voice241Copy)) {
        for (const [key, value] of Object.entries(copy)) {
            setup.translations[lang][`npc.voices.${key}`] = value;
        }
    }
}

for (const [language, copy] of Object.entries({
    fr: "Vous alliez partir. Derrière vous, une voix :"})) setup.translations[language]["npc.leave242.hesitation"] = copy;
