"use strict";

/* Spanish texts for 78-resident-stories-unified.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const lines091={
        es:{ask:"Preguntarle cómo le han afectado los últimos acontecimientos",
            racket:["«Vinieron y se llevaron lo que teníamos guardado. Desde entonces comemos menos. ¿Quién los manda? No lo sé».",
                "«Nos las arreglamos. Hemos aprendido a elegir qué se queda en la mesa. ¿Nombres? No tengo»."],
            loss:["«Nos robaron. No sé quién. Desde entonces cuento nuestras cosas cada noche. Es una tontería, ya lo sé».",
                "«No era gran cosa lo que nos quitaron. Pero cuando ya casi no tienes nada… En fin. Dejémoslo»."],
            grief:["«Desde que los Quemadores se llevaron a uno de los nuestros, hay una silla en casa que nadie se atreve a ocupar».",
                "«Antes de la Lista todavía hacía planes. Ahora cuento los días que faltan para la siguiente»."],
            conflict:["«En casa ya no nos hablamos. Solo para pasarnos la sopa. Los vecinos creen saber por qué. Se equivocan».",
                "«Cosas de familia. No se ha arreglado, y no tengo ganas de contarlo»."],
            workChoice:["«Cambié de trabajo. Sí, fue idea mía, digan lo que digan».",
                "«¿Mi nuevo trabajo? Es asunto mío. Dudé, lo reconozco. Pero nadie me obligó»."],
            workDecline:["«Vinieron a ofrecerme otro trabajo. Dije que no. Espero que ahí se quede».","«¿Ese trabajo que me ofrecieron? Es que no. La primera vez también fue que no»."],
            crimeGrief:["«Mataron a alguien de nuestra familia. Aun así nos levantamos por la mañana. No sé cómo».","«Mataron a alguien de los nuestros. No quiero hablar de ello. Hoy no»."],
            pressure:["«Alguien vino a llamar a nuestra puerta para exigir fichas. No teníamos nada que dar. Desde entonces, me sobresalto cada vez que llaman».","«Nos dejaron claro que había que pagar. ¿Quién? No voy a soltar nombres a la ligera»."],
            injury:["«Un accidente en el trabajo. Voy recuperando fuerzas, despacio. Las manos ya no me aprietan como antes».","«Un accidente de trabajo. Pasa. Ahora miro dónde pongo las manos»."]}
    };
    for (const [lang,item] of Object.entries(lines091)) {
        setup.translations[lang]["resident091.ask"]=item.ask;
        for(const kind of ["racket","loss","grief","conflict","workChoice",
            "workDecline","crimeGrief","pressure","injury"])
        for(const mood of ["ordinary","guarded"])
            setup.translations[lang][`resident091.${kind}.${mood}`]=item[kind][mood==="guarded"?1:0];
    }
}
