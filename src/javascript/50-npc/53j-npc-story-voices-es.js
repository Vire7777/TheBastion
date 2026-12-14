"use strict";

/* Spanish texts for 53j-npc-story-voices.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const voiceCopy = {
        es: {
            "spontaneous.lead": "Aparta la mirada hacia la puerta. Sin que preguntes nada, añade:",
            "spontaneous.date": "«Ya entonces nos pesaba aquel asunto».",
            "spontaneous.chain3": "«Al principio casi parecía sencillo. Luego volvimos a hablarlo. Y aquí seguimos, sin resolverlo».",
            "rumour.cause": "Por aquí dicen que el asunto se remonta al día {day}. Nadie cuenta toda la historia.",
            "chronicle.title": "Palabras de {speaker}",
            "chronicle.link": "{speaker} me contó cómo un asunto con {other} empezó el día {firstDay} y tuvo consecuencias el día {lastDay}. Es su versión, no una prueba.",
            "chronicle.chain": "{speaker} relacionó tres episodios con {other}: los días {firstDay}, {middleDay} y {lastDay}. Es su relato, no una sentencia."
        }
    };
    for (const [lang, terms] of Object.entries(voiceCopy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(terms)) setup.translations[lang][`npc.voices.${key}`] = value;
    }
}

{
    const voice241Copy = {
        "es": {
            "lead.hard.0": "Un dedo golpea dos veces la madera. Luego:",
            "lead.hard.1": "La respuesta llega sin rodeos:",
            "lead.hard.2": "Un encogimiento de hombros precede a estas palabras:",
            "lead.wary.0": "Baja la voz a mitad de frase:",
            "lead.wary.1": "Mira por encima de tu hombro y dice:",
            "lead.wary.2": "Primero, silencio. Después:",
            "lead.warm.0": "Deja el cuenco con cuidado antes de hablar:",
            "lead.warm.1": "Habla en voz baja:",
            "lead.warm.2": "Necesita un momento antes de seguir:",
            "deed.rationTheft.actor": "Le quité una ración a {other}.",
            "deed.rationTheft.target": "{other} me robó una ración.",
            "deed.theftConfrontation.actor": "Exigí explicaciones a {other}.",
            "deed.theftConfrontation.target": "{other} vino a pedirme cuentas.",
            "deed.theftRestitution.actor": "Recuperé una ración.",
            "deed.theftRestitution.target": "Devolví lo que había robado.",
            "deed.theftRift.actor": "Algo se había roto. {other} ya no me saluda.",
            "deed.theftRift.target": "Desde entonces, no comparto mesa con {other}.",
            "deed.theftTruce.actor": "Volvimos a hablar, sin perdonarnos.",
            "deed.theftTruce.target": "Acepté hablar. Eso no es olvidar.",
            "deed.rankChallenge.actor": "Me enfrenté a {other} ante todo el turno.",
            "deed.rankChallenge.target": "{other} me desafió ante todo el turno.",
            "deed.rankReprisal.actor": "Retuve parte de su salario.",
            "deed.rankReprisal.target": "Me retuvieron parte del salario.",
            "deed.rankConcession.actor": "Cedí en lugar de castigar.",
            "deed.rankConcession.target": "{other} acabó cediendo.",
            "deed.rankPact.actor": "Aún podía abrir la boca sin pagarlo.",
            "deed.rankPact.target": "Aún no había vuelto a castigar.",
            "deed.withdrawalCare.actor": "Ayudé a {other} a soportar la abstinencia.",
            "deed.withdrawalCare.target": "{other} me ayudó con la abstinencia.",
            "deed.recoveryStrain.actor": "La abstinencia volvió pese a los cuidados.",
            "deed.recoveryStrain.target": "Vi a {other} luchar contra la abstinencia.",
            "deed.recoveryProgress.actor": "Aguanté más que antes.",
            "deed.recoveryProgress.target": "{other} empezaba a recuperar fuerzas.",
            "deed.recoveryRelapse.actor": "Vi recaer a {other}.",
            "deed.recoveryRelapse.target": "Volvieron los temblores.",
            "deed.recoveryResolve.actor": "{other} temblaba menos.",
            "deed.recoveryResolve.target": "Pude sostener el cuenco sin derramarlo.",
            "deed.reportPressure.actor": "Denuncié a {other}.",
            "deed.reportPressure.target": "Presentaron una denuncia contra mí.",
            "deed.sanctionAftermath.actor": "Aún pesaba sobre mí la sanción.",
            "deed.sanctionAftermath.target": "La sanción no me había quitado el miedo."
        }
    };
    for (const [lang, copy] of Object.entries(voice241Copy)) {
        for (const [key, value] of Object.entries(copy)) {
            setup.translations[lang][`npc.voices.${key}`] = value;
        }
    }
}

for (const [language, copy] of Object.entries({
    es: "Estás a punto de marcharte. Detrás de ti, una voz:"})) setup.translations[language]["npc.leave242.hesitation"] = copy;
