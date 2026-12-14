"use strict";

/* Spanish texts for 74-adult-relationship-copy.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

(() => {
    const copy={
        es:{
            "ask":"¿Cómo te van las cosas últimamente?",
            "taken.heard":"Lo que alguien contó sobre una persona llevada por los Quemadores",
            "rift.heard":"Lo que alguien contó sobre una relación difícil",
            "taken.first.missing":"«Cuando dijeron el nombre de {other}, me quedé esperando un segundo de más. Como si alguien fuera a decir que se habían equivocado. Una tontería, ya lo sé». ",
            "taken.first.relieved":"«Los Quemadores se llevaron a {other}. Y sentí alivio. Sí. Uno puede estar mejor sin alguien y aun así temer lo que eso dice de uno».",
            "taken.first.conflicted":"«{other}... Los Quemadores dijeron ese nombre y pensé dos cosas a la vez. No se llevaban muy bien entre sí, la verdad». ",
            "taken.first.unfinished":"«Tenía algo pendiente que decirle a {other}. No necesariamente para arreglarlo. Solo para decirlo a la cara. Ahora ya es tarde». ",
            "taken.first.distant":"«Se llevaron a {other}. Nos conocíamos, sí. No voy a inventarme una gran historia para quedar bien».",
            "taken.later.missing":"«Todavía busco a {other} con la mirada cuando entro en algún sitio. Sé que no voy a encontrarle allí. El cuerpo va a veces más lento que la cabeza».",
            "taken.later.relieved":"«Hay días en que respiro mejor desde que se llevaron a {other}. Me da vergüenza decirlo. Y aquí estoy, diciéndolo». ",
            "taken.later.conflicted":"«Ayer me reí al recordar algo de {other}. Después me pregunté si tenía derecho. No encontré una respuesta muy convincente». ",
            "taken.later.unfinished":"«Repaso en mi cabeza lo que le habría dicho a {other}. Ahí siempre encuentro las palabras justas. Claro, así cualquiera». ",
            "taken.later.distant":"«Me preguntan si echo de menos a {other}. No sé qué responder. No hay que inventarse una pena para ser buena persona, ¿no?». ",
            "taken.final.missing":"«Ya no espero encontrarme a {other} en cada esquina. Bueno, casi nunca. Digamos que pasa menos». ",
            "taken.final.relieved":"«Sigue sin dolerme como los demás esperan. Los Quemadores se llevaron a {other}, lo sé. También sé lo que me costaba esa relación».",
            "taken.final.conflicted":"«Puedo seguir enfadado con {other}. Y desear que estuviera aquí delante. Parece que esas dos cosas caben juntas». ",
            "taken.final.unfinished":"«Tenía preparada una respuesta para {other}. Muy buena, además. Creo que me tocará guardármela». ",
            "taken.final.distant":"«{other} formaba parte del paisaje de mis días. Ahora hay un hueco. ¿Pena? No necesariamente. Un hueco, nada más».",
            "rift.first.missing":"«{other} y yo nos hemos distanciado. Lo tonto es que todavía me importa lo que {other} piense de mí».",
            "rift.first.relieved":"«{other} y yo ya no nos entendemos. Al menos vuelvo a casa sin preparar otra discusión. Algo es algo». ",
            "rift.first.conflicted":"«{other} me saca de quicio. Y lo primero que quise hacer después de nuestra discusión fue contárselo. A ver quién entiende eso». ",
            "rift.first.unfinished":"«Debería habérselo dicho de otra forma a {other}. O no. ¿Ves? Sigo preparando el discurso». ",
            "rift.first.distant":"«{other} y yo no estamos de acuerdo. Suele pasar. No pienso hacer de esto una tragedia». ",
            "rift.later.missing":"«Podría volver a hablar con {other}. Lo sé. Quizás por eso encuentro tantas excusas para no hacerlo». ",
            "rift.later.relieved":"«Pensé que lamentaría alejarme de {other}. De momento, duermo mejor. Ya veremos». ",
            "rift.later.conflicted":"«Me crucé con {other} y casi sonreí. Entonces recordé por qué estábamos distanciados. Demasiadas cuentas para una sonrisa». ",
            "rift.later.unfinished":"«Creo que {other} espera una disculpa. Puede que yo también. Así podemos esperar sentados». ",
            "rift.later.distant":"«{other} y yo seguimos cada cual con lo nuestro. Si algún día hablamos con normalidad, bien. Si no... trabajo no falta». "
        }
    };
    for(const [lang,dict] of Object.entries(copy)){
        const translations=setup.translations[lang];
        for(const [key,text] of Object.entries(dict))translations[`adult049.${key}`]=text.trim();
    }
})();
