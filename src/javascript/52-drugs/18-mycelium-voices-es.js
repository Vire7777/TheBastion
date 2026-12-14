"use strict";

/* Spanish texts for 18-mycelium-voices.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const translations = {
        es: {
            "voice.dealerShortage": "«No queda nada. Vendí mi último lote. ¿La próxima entrega? Cuando llegue. Si llega».",
            ask: "Preguntarle cómo lo lleva estos últimos días",
            noNews: "«Hoy no. Ya he dicho bastante por ahora».",
            "voice.firstUse": "«Probé el agua de micelio hace unos días. Todavía no sé qué me va a hacer. Nadie parece saberlo, la verdad».",
            "voice.continuedUse": "«Me dije: un frasco, solo uno. Ahora es más rápido contar los días sin».",
            "voice.dependence": "«Creía que podía pasar sin ella. Ahora solo pensar en que se acabe me encoge el estómago».",
            "voice.withdrawal": "«No quedan frascos. La abstinencia no me suelta desde que me desperté, y aun así hay que ir a trabajar. Comer. Hacer como si nada».",
            "voice.household": "«Alguien de mi casa lo está pasando mal. Lo he visto, pero no me toca contar su vida».",
            "voice.caregiver": "«Hace poco vino a verme alguien en mal estado. Los síntomas los veo. De dónde vienen, eso no lo voy a adivinar».",
            "voice.preacher": "«Vi a alguien sufrir. Lo que esa alma está pasando, no lo sé. A veces, callar y escuchar es la única oración que sirve».",
            "voice.artist": "«El otro día me crucé con alguien agotado. Lo miré mucho rato. Me pregunto si llegué a verlo de verdad».",
            "voice.scout": "«Los ojos hundidos, las manos que no se están quietas… conozco esas señales. Qué llevó a esa persona hasta ahí, ni idea».",
            "voice.supportPractical": "«Me quedé con su idea para organizar mis días. El ansia no se va por eso. Pero por la mañana, al menos, sé por dónde empezar».",
            "voice.supportArtistic": "«He pensado en lo que me dijo. Hablarlo sin tener que explicarlo todo… ayuda un poco. El ansia sigue ahí, eso sí».",
            "help.inventive": "Inventivo: ayudarle a organizar sus tareas",
            "help.artisticMind": "Mente artística: ofrecerle hablar sin juicios",
            "support.inventive": "«Empezar por lo que todavía consigo hacer, ¿no?» Una pausa. «De acuerdo. Lo intentaré».",
            "support.artistic": "«No suelo contar esto… Déjeme pensar por dónde empezar»."
        }
    };
    for (const [lang, lines] of Object.entries(translations)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(lines)) setup.translations[lang][`mycelium106.${key}`] = value;
    }

}
