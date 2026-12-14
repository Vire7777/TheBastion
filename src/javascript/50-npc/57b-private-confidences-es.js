"use strict";

/* Spanish texts for 57b-private-confidences.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const pc245Copy = {
        es: {
            "request.warm": "Ibas a marcharte cuando, tras dudar un momento, alguien te llama en voz baja: «Espera… ¿Puedo preguntarte algo?»",
            "request.wary": "Una mano se apoya en la mesa. «¿Te vas? Yo… espera. Necesito hablar con alguien». ",
            "request.hard": "«Quédate un momento». La voz es dura, pero la mano tiembla. «Necesito consejo». ",
            "account.debt": "«Todavía debo {amount} fichas. Me presionan y ya casi no me queda nada. No sé si debería contártelo». ",
            "account.wagePressure": "«Me retienen parte del sueldo. Así me recuerdan quién decide si como». ",
            "account.bedThreat": "«Me amenazan con quitarme la cama. Cada noche me pregunto dónde dormiré mañana». ",
            "account.secretThreat": "«Alguien sabe algo de mí. Basta con que me lo recuerden y obedezco. Aquí no. Aquí no puedo hablar de eso». ",
            "account.serviceDemand": "«Debía fichas. Ahora me piden favores a cambio. Intenté negarme. Me recordaron lo que debo». ",
            "detail": "«Es {other}. Ya no sé de quién fiarme». ",
            "account.heard": "Relato privado de una persona implicada.",
            "chronicle.title": "Confidencia de {name}",
            "chronicle.entry": "El día {day}, {name} me contó: {speech} Es su versión, no una prueba.",
            "choice.listen": "Escuchar toda la historia", "choice.askWho": "Preguntar quién está detrás",
            "choice.help": "Dar unas fichas para ayudar", "choice.support": "Prometer apoyo",
            "choice.sideHolder": "Ponerse del lado de quien ejerce la presión",
            "choice.demandMoney": "Exigir fichas a cambio de silencio",
            "choice.demandIntimate": "Exigir un favor íntimo bajo amenaza de divulgarlo",
            "choice.decline": "No involucrarse", "noMoney": "No tienes fichas suficientes o la persona no puede recibir más.",
            "unavailable": "Ya no se puede seguir la conversación de esa manera.",
            "result.help": "Le entregas {amount} fichas. «No has comprado mi confianza, pero lo recordaré». ",
            "result.support": "«Tal vez lo dices en serio. Ya veremos». ",
            "result.sideHolder": "La cara se cierra de golpe. «No debería habértelo contado». ",
            "result.decline": "«Está bien. Tendría que haberlo sabido». La conversación termina.",
            "result.moneyTaken": "Bajo amenaza, {amount} fichas se deslizan por la mesa hacia ti, una a una. Ni una mirada las acompaña.",
            "result.moneyRefused": "«No tengo nada que darte». Le tiemblan las manos, pero la mandíbula sigue apretada.",
            "result.coerced": "Bajo amenaza, la persona cede a una exigencia íntima. La coacción no es consentimiento. Ahora te evita.",
            "result.rejectedCoercion": "«No. Aunque se lo cuentes a todos». La persona se aparta, asustada y furiosa.",
            "echo.playerSupportedPrivate.warm": "«Intentaste ayudarme. Cuesta creer que alguien lo haga sin exigir nada». ",
            "echo.playerSupportedPrivate.wary": "«No olvido lo que hiciste. Ni lo que me juego». ",
            "echo.playerSupportedPrivate.hard": "«Acepto tu gesto. No vengas a hablarme de rescates». ",
            "echo.playerExploitedPrivate.warm": "«Te conté mi miedo y le pusiste precio. Lo recuerdo». ",
            "echo.playerExploitedPrivate.wary": "«No me hables de confianza. Miro las salidas antes de responder». ",
            "echo.playerExploitedPrivate.hard": "«Me amenazaste. Cuento los días, no tus disculpas». ",
            "echo.playerBetrayedPrivate.warm": "«Entre los dos, creíste al más fuerte. Ahora lo sé». ",
            "echo.playerBetrayedPrivate.wary": "«No volveré a confiarte nada». ",
            "echo.playerBetrayedPrivate.hard": "«Has elegido tu bando. Yo también». ",
            "echo.playerRefusedPrivate.warm": "«No debería habértelo pedido. Pero tenía que intentarlo». ",
            "echo.playerRefusedPrivate.wary": "«Los rechazos se acumulan. Aprendo a callar». ",
            "echo.playerRefusedPrivate.hard": "«No prometiste nada. No esperaba más». "
        }
    };
    for (const [lang, copies] of Object.entries(pc245Copy)) {
        for (const [part, value] of Object.entries(copies))
            setup.translations[lang][`npc.private245.${part}`] = value;
    }
}

for (const [lang,lines] of Object.entries({
    es:["«Es {other}. Ya no sé en quién confiar». ","«El nombre que busca es {other}. Preferiría no repetirlo». ","«{other}. Ya está. Ahora sabe quién me ha puesto en esta situación». ","«Hablo de {other}. No le diga aún que lo he mencionado». "]
})) lines.forEach((text,index)=>{setup.translations[lang][`story248.private.detail.${index}`]=text;});
