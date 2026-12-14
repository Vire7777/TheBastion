"use strict";

/* Spanish texts for 62-discovery-opportunities.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const messages = {
        es: {
            "ask.youth": "Preguntarle qué ha ocurrido con los demás",
            "ask.mentor": "Preguntarle quién sigue haciendo falta aquí",
            "ask.bystander": "Preguntarle qué le ha llamado la atención",
            unavailable: "«Ahora no.»",
            "cue.youth.work.a": "«Las tareas pesan menos cuando alguien te ayuda.»",
            "cue.youth.work.b": "«Ayer alguien cogió el otro extremo de mi caja sin que se lo pidiera. Todo el día fue más ligero.»",
            "cue.youth.strain.a": "«Algunos días vuelvo a casa por el otro lado. Es más largo, pero te cruzas con menos gente.»",
            "cue.youth.strain.b": "«A los que siempre deciden por todos, ahora los dejo hablar y hago lo que quiero.»",
            "cue.youth.loss.a": "«Somos uno menos en las tareas. Lo pienso más de lo que digo.»",
            "cue.youth.loss.b": "«A veces me quedo mirando un sitio vacío hasta que alguien me sacude para que siga.»",
            "cue.mentor.loss.a": "«El trabajo sigue. Pero hay un banco de trabajo donde nadie se sienta.»",
            "cue.mentor.loss.b": "«Las clases han vuelto, sí. Pero en cada gesto alguien dice: “antes se hacía así”.»",
            "cue.bystander.work.a": "«Después de las tareas, algunos jóvenes se quedan a ayudar a los demás. Eso es nuevo.»",
            "cue.bystander.work.b": "«Veo a dos o tres que se quedan trabajando juntos después de la hora. Y no para hacer tonterías, por una vez.»",
            "cue.bystander.strain.a": "«Hay jóvenes que ya no se miran a la cara.»",
            "cue.bystander.strain.b": "«En las tareas el ambiente ya no es el mismo. Se nota enseguida.»",
            "cue.bystander.loss.a": "«Últimamente hay una cara que ya no se ve.»",
            "cue.bystander.loss.b": "«Entre los jóvenes hay un sitio que nadie ocupa.»",
            "observer.work": "«Veo sus costumbres, no sus conversaciones. Preguntadles a ellos.»",
            "observer.strain": "«Los veo evitarse, sí. Lo que pasó entre ellos, no lo sé, y no pregunto.»",
            "observer.loss": "«Hay un sitio vacío. Para lo demás, pregúntele a otra persona.»"
        }
    };
    for (const [language, copy] of Object.entries(messages))
        for (const [key, value] of Object.entries(copy))
            setup.translations[language][`discovery019.${key}`] = value;
}
