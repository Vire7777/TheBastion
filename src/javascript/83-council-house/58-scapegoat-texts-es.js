"use strict";

/* Spanish texts for 58-scapegoat-texts.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const S = {
        es: {
            "choice.defendSelf": "Exige el derecho a responder. El escribano le deja hablar y luego apunta su nombre entre los sospechosos.",
            "choice.endorseSelf": "Se entrega a los guardias. Anotan su rendición como confesión, aunque usted no ha reconocido nada.",
            "targetSelf": "Su nombre figura en el tablón, subrayado dos veces.",
            "defendSelf": "Rechazar la acusación contra usted (30 min)",
            "endorseSelf": "Entregarse a los guardias (30 min)",
            "you": "usted", "unknown": "una persona desconocida", "board": "Nombres escritos con tiza", "action": "Consultar las acusaciones públicas",
            "squareNote": "La pasta de insectos se seca bajo la lista de nombres. El Zumbido hace vibrar los clavos.",
            "intro": "La multitud necesita una cara. El Consejo aún no tiene pruebas.",
            "event.myceliumCollapse": "En las prensas se vino abajo una gran plancha cortada de micelio. Un turno se quedó sin ración mientras buscaban culpables.",
            "event.sabotage": "Ha habido daños cerca de {place}. Los guardias hablan de sabotaje. Nadie ha visto quién lo hizo.",
            "target": "El nombre escrito: {name}.", "alternate": "La multitud también murmura sobre {name}.",
            "deadline": "El escribano cerrará la lista el día {day}. Hasta entonces, los nombres se borran y se vuelven a escribir con tiza según quién grite más.",
            "examine": "Examinar registros y rastros (45 min)", "evidence": "Los registros no prueban que la persona señalada sea culpable.",
            "foundEvidence": "Falta una firma y los horarios se contradicen. Basta para demostrar que la acusación se hizo a la ligera. Sobre quién lo hizo, en cambio, nada.",
            "noEvidence": "El guardia cierra el registro. Han desaparecido las hojas útiles. No hay pruebas ni de inocencia ni de culpa.",
            "defend": "Defender a {name} (30 min)", "endorse": "Acusar públicamente a {name} (30 min)",
            "redirect": "Señalar a {name} en su lugar (30 min)", "silent": "Callar y dejar decidir a la multitud (30 min)",
            "choice.defend": "Defiende a la persona acusada. El escribano anota su nombre, no sus razones.",
            "choice.endorse": "Su voz se suma a quienes exigen castigo. Los guardias le dejan sitio.",
            "choice.redirect": "Pronuncia otro nombre. La multitud se vuelve sin preguntar por qué.",
            "choice.silent": "Cruza las manos. El Consejo toma su silencio por consentimiento.",
            "redirected": "Otro nombre se ofrece a la multitud. Sigue sin haber pruebas.",
            "await": "Su parte ha terminado. Queda por ver qué harán con el nombre.",
            "past": "Decisiones recientes", "pastLine": "Día {day} — {name}: {result}", "none": "Por ahora no hay acusaciones públicas.",
            "result.punished": "Castigado sin pruebas", "result.marked": "Libre, pero marcado por la sospecha", "result.released": "Acusación retirada",
            "verdict.punished": "Los escribanos han firmado. Alguien pierde trabajo, o sus fichas si es usted. La causa real sigue desconocida.",
            "verdict.marked": "Ninguna sanción escrita, solo un nombre murmurado y puertas que se cierran.",
            "verdict.released": "Una voz con más autoridad interrumpió la acusación antes de que los escribanos firmaran. Nadie pidió perdón y el nombre sigue en la lista vieja.",
            "conversation.punished": "{name} le mira. «El Consejo me quitó turnos. Quienes gritaron mi nombre siguen comiendo en la misma mesa». ",
            "conversation.marked": "{name} calla cuando se acercan dos vecinos. En el registro no consta nada, pero en sus miradas sí.",
            "conversation.released": "{name} mira sus manos. «Han tachado mi nombre. No de sus cabezas». ",
            "rumour.accusation": "Tras los daños en {place} acusan a {name}. Aún no hay testimonios firmes.",
            "rumour.punished": "El Consejo castigó a {name} después de los daños en {place}, sin pruebas públicas.",
            "rumour.marked": "Desde el asunto de {place}, todavía se baja la voz al hablar de {name}. El Consejo no le impuso nada; los vecinos, sí.",
            "rumour.released": "Los escribanos retiraron la acusación contra {name} en el asunto de {place}."
        }
    };
    for (const lang of Object.keys(S)) {
        setup.translations[lang] = setup.translations[lang] || {};
        Object.entries(S[lang]).forEach(([key, value]) => { setup.translations[lang][`scapegoat.${key}`] = value; });
    }

}
