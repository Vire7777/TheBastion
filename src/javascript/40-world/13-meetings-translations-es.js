"use strict";

/* Spanish texts for 13-meetings-translations.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const meetingCopy = {
        es: {
            "task.investigation.title": "Investigación en curso",
            "task.investigation.description": "Has empezado a investigar {name}. El expediente sigue abierto: continúa las pesquisas en el despacho del Consejo o presenta tu informe.",
            "chronicle.investigation.closed.title": "Un informe presentado al Consejo",
            "chronicle.investigation.advancedFiled.text": "Conclusión presentada para {name}. La oficina ha pagado {pay} fichas. Lo que haya cambiado el informe se verá más adelante. O nunca.",
            "task.meeting.fightClub.title": "Próxima velada del círculo de lucha",
            "task.meeting.fightClub.description": "Conoces el círculo clandestino del cuartel. Próxima reunión: {date}, entrada de 21:00 a 22:00 en la sala de entrenamiento. La asistencia es voluntaria.",
            "task.meeting.insectPit.title": "Próximos combates en el foso",
            "task.meeting.insectPit.description": "Conoces el foso bajo los criaderos. Próxima velada: {date}, de 18:00 a 02:00. Puedes mirar o apostar; nadie espera que acudas necesariamente.",
            "insect.pit.closedScheduled": "Esta noche no hay combates en el foso. Próxima velada: {meeting} (18:00–02:00).",
            "insect.pit.finishedTonight": "Por esta noche se acabaron tus combates. Próxima velada: {meeting}.",
            "chronicle.fightClub.invitation.title": "La invitación del círculo clandestino",
            "chronicle.fightClub.invitation.text": "Aceptaste entrar en el círculo de lucha oculto del cuartel. La próxima reunión está prevista para el {date}, a las 22:00.",
            "chronicle.expedition.enrolled.title": "Una plaza en una expedición",
            "chronicle.expedition.enrolled.text": "Te has apuntado para {name}. La salida será el {date} a las {time}; tendrás que presentarte en el Patio de Expediciones.",
            "chronicle.expedition.returned.title": "Regreso de la expedición",
            "chronicle.expedition.returned.text": "Has regresado de {name}. En el registro pone: {outcome}. Una línea muy corta para toda la salida.",
            "chronicle.expedition.missed.title": "Una salida perdida",
            "chronicle.expedition.missed.text": "{name} partió sin ti. Tu nombre figuraba en el registro de salida; alguien lo tachó, apretando fuerte.",
            "chronicle.romance.date.title": "Una cita acordada",
            "chronicle.romance.date.text": "Acordaste encontrarte con {name} en {place}, el {date} a las {time}.",
            "chronicle.romance.completed.title": "Una cita vivida",
            "chronicle.romance.completed.text": "El encuentro con {name} sí ha tenido lugar. Esta vez ya no es solo una fecha anotada para más adelante.",
            "chronicle.romance.missed.title": "Una cita que no tuvo lugar",
            "chronicle.romance.missed.text": "No te encontraste con {name} como estaba previsto. La cita sigue anotada, pero no tuvo lugar."
        }
    };
    for (const [lang, copy] of Object.entries(meetingCopy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        Object.assign(setup.translations[lang], copy);
    }

}
