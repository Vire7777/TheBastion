"use strict";

/* Spanish texts for 57c-story-bridge.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const sb247Copy = {
        es: {
            "bastion.gossip": "Últimamente también se comenta esto:",
            "plush.search": "¿No habrá encontrado una vieja peluche? Mi hija perdió la suya y todavía la buscamos.",
            "plush.quarrel": "Mi hija pierde todo lo que le confían. Perdí la paciencia con ella y eso no ayudó a ninguna de las dos.",
            "plush.moneyNeed": "Casi no me quedan fichas. Si pudiera prestarme algo, no lo olvidaría.",
            "plush.care": "¿Conoce a {helper}? Me ayudó cuando apenas podía mantenerme en pie. No lo olvidaré.",
            "plush.child": "Perdí mi peluche. Mamá está enfadada. No me atrevo a volver sin él.",
            "plush.ad": "OBJETO PERDIDO — {mother} busca el peluche viejo de su hija. Se ruega devolverlo a quien lo encuentre."
        }
    };
    for (const [lang, copies] of Object.entries(sb247Copy))
        for (const [key, value] of Object.entries(copies))
            setup.translations[lang][`story247.${key}`] = value;
}

for (const [lang, texts] of Object.entries({
    es: {
        "gossip.1":"Alguien me contó esto:", "gossip.2":"No estuve allí. Esto es lo que dicen:", "gossip.3":"No puedo asegurar que sea cierto. He oído esto:", "gossip.4":"Los vecinos siguen hablando de esto:",
        "bastion.quiet.0":"«Solo oigo a la gente contar sus raciones. No tengo otras noticias». ",
        "bastion.quiet.1":"«Los talleres trabajan y los guardias hacen rondas. Poco más sé». ",
        "bastion.quiet.2":"«Pregunte a alguien en el mercado. Yo estoy ocupado». ",
        "bastion.quiet.3":"«Cuesta saber qué es cierto. Hoy no tengo nada concreto que contar». ",
        "wellbeing.0":"«He tenido días mejores. Pero sigo aquí». ",
        "wellbeing.1":"«Algo cansado. Es todo lo que quiero decir por ahora». ",
        "wellbeing.2":"«Depende de la hora. Quizá mañana sea distinto». ",
        "wellbeing.3":"«Voy aguantando. Quizá volvamos a hablar». "
    }
})) for (const [key,value] of Object.entries(texts)) setup.translations[lang][`story248.${key}`]=value;
