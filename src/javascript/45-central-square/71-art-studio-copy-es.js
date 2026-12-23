"use strict";

/* Spanish texts for 71-art-studio-copy.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

(() => {
    const messages = {
    "es": {
        "social.offer": "Proponer crear una obra juntos",
        "social.unavailable": "No puedes proponer una colaboración aquí.",
        "social.collabAlready": "Hoy ya habéis creado una obra juntos. {name} todavía tiene trabajo.",
        "social.toolsNeeded": "{name} propone empezar cuando tengas tus herramientas.",
        "social.partsNeeded": "{name} examina el proyecto y cuenta con los dedos lo que todavía te falta: {parts}.",
        "social.feeNeeded": "Necesitas {fee} fichas para los adhesivos y acabados antes de trabajar con {name}.",
        "social.storageFull": "Tienes demasiadas obras pendientes para empezar otra con {name}.",
        "home.limit": "En casa solo puedes hacer las dos obras pequeñas: el móvil y el mosaico. Para las otras cuatro, busca el taller de artistas en el barrio bajo.",
        "studio.allRecipes": "Las mesas y herramientas compartidas permiten hacer las seis obras aquí. También puedes encontrar a artistas trabajando.",
        "demand": "Demanda local: {percent} %",
        "social.heading": "Habituales del taller",
        "social.empty": "Hoy no trabaja aquí ninguno de los artistas habituales. También tienen vida fuera del taller.",
        "social.working": "{name} trabaja en su mesa, entre fragmentos recuperados.",
        "social.talk": "Hablar con {name}",
        "social.exchange": "Intercambiar ideas (30 min)",
        "social.done": "Ya habéis intercambiado ideas hoy.",
        "social.good": "{name} se inclina sobre tu idea y mueve dos piezas con la punta del dedo. \"Ahí. No, ahí. ¿Lo ves? Ahora respira.\" Lo ves, y da un poco de rabia.",
        "social.bad": "{name} te escucha a medias, con las manos ocupadas. \"Mmm. Sí. Pásame el hilo.\" Le pasas el hilo. Es todo lo que se esperaba hoy de ti.",
        "social.collabTitle": "Obra en colaboración",
        "social.collabDesc": "Una pieza hecha entre dos con tela, vidrio y alambre. Necesita confianza, materiales y tiempo. {name} recibirá el 30 % de los ingresos netos cuando se venda.",
        "social.collab": "Crear una obra con {name}",
        "social.collabLocked": "Antes tenéis que conoceros mejor y coincidir aquí, en su mesa.",
        "social.collabSuccess": "Habéis terminado una obra juntos. {name} te deja organizar la venta a cambio de su parte.",
        "recipe.jointAssemblage": "Ensamblaje a cuatro manos"
    }
};
    for (const [lang, dict] of Object.entries(messages)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key,value] of Object.entries(dict)) setup.translations[lang][`art117.${key}`] = value;
    }
})();

(() => {
    const copy = {
        es: {
            "title": "Materiales compartidos del taller",
            "open": "Reserva común",
            "intro": "La reserva pertenece a todo el taller. Los artistas dejan materiales y también los usan para sus obras. Los aportes se ganan su respeto poco a poco; si solo coges, acabarán llamándote la atención.",
            "status": "Reserva común: {count}/{capacity} piezas. Tu aportación al grupo: {balance}.",
            "row": "En tu bolsa: {held} · Compartidas: {shared}",
            "depositAll": "Dejar todos mis materiales (15 min)",
            "depositOne": "Aportar una pieza (15 min)",
            "takeOne": "Coger una pieza (15 min)",
            "leave": "Salir del taller",
            "group": "los artistas del taller",
            "deposited": "Dejas tus hallazgos en la reserva común. El gesto no pasa desapercibido.",
            "taken": "Coges una pieza de la reserva común.",
            "warning": "«Últimamente coges más de lo que traes», te dice {name}. «Los materiales son de todos. Piensa también en los demás».",
            "expelled": "«Ya te avisamos», sentencia {name}. «No volverás a usar estos bancos de trabajo. Regresa dentro de una semana y cambia de actitud».",
            "denied": "Los artistas te han prohibido entrar al taller. Podrás volver dentro de {duration}.",
            "oneDay": "un día",
            "days": "{days} días",
            "return": "Una semana después, los artistas te permiten volver, aunque todavía desconfían."
        }
    };
    for (const [lang, texts] of Object.entries(copy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, text] of Object.entries(texts)) setup.translations[lang][`art139.${key}`] = text;
    }
})();
