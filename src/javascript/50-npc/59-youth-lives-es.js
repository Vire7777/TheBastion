"use strict";

/* Spanish texts for 59-youth-lives.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const COPY = {
        es: {
            ask: "Preguntarle cómo se lleva con los otros jóvenes",
            noNews: "«¿Sobre los demás? Hoy nada nuevo. O nada que contarle».",
            "none.0": "«Hacemos las tareas y nos vamos a casa. No hay mucho que contar».",
            "none.1": "«Hay días en los que cada uno va por su lado. Hoy prefiero eso».",
            "none.2": "«A veces nos juntamos entre nosotros. Eso es nuestro».",
            "account.begin.sharedWork.actor": "«{when}, {other} no veía el final, así que me quedé con la mitad de las tareas. Entre dos fue rápido».",
            "account.begin.sharedWork.target": "«{when}, me estaba quedando atrás. {other} me echó una mano sin que se lo pidiera. Eso no se me olvida».",
            "account.begin.welcome.actor": "«{when} le hice sitio a {other}, que acababa de llegar. Los demás pusieron mala cara. Peor para ellos».",
            "account.begin.welcome.target": "«Acababa de llegar, no conocía a nadie. {when}, {other} me hizo sitio en el banco. Es una tontería, pero cuenta».",
            "account.begin.blame.actor": "«{when}, una tarea salió mal y dije que era culpa de {other}. Sé lo que dije, no hace falta repetirlo».",
            "account.begin.blame.target": "«{when}, {other} le dijo a todo el mundo que yo había hecho mal la tarea. No es verdad. Pero claro, siempre escuchan a {other}».",
            "account.begin.exclude.actor": "«{when} dije que no cuando {other} quiso entrar en nuestro grupo de tareas. Ya éramos suficientes. Bueno, eso dije».",
            "account.begin.exclude.target": "«Acababa de llegar, fue {whenLower}. {other} me dejó claro que el grupo estaba completo. Para mí, por lo menos».",
            "account.outcome.returnedHelp.actor": "«Una vez ayudé a {other}. Desde entonces funciona en los dos sentidos: un día yo, otro día al revés».",
            "account.outcome.returnedHelp.target": "«Desde aquella primera tarea, {other} y yo hacemos equipo. Entre dos se refunfuña menos».",
            "account.outcome.reconcile.actor": "«Me porté mal con {other}. Ahora volvemos a hablarnos. No mucho, pero algo es algo».",
            "account.outcome.reconcile.target": "«Después de lo que {other} me hizo, pensé que no le volvería a dirigir la palabra. Y ahora hablamos. Quién lo entiende».",
            "account.outcome.resisted.actor": "«{other} me plantó cara. No me lo esperaba. Todavía me acuerdo».",
            "account.outcome.resisted.target": "«Después de lo de {other}, dejé de agachar la cabeza. Más de uno se ha sorprendido».",
            "account.outcome.worsened.actor": "«Con {other} está peor que antes. Vigilo mis cosas cuando estamos en la misma sala».",
            "account.outcome.worsened.target": "«Desde aquello, {other} y yo ni nos saludamos».",
            "account.taken.actor": "«Los Quemadores se llevaron a {other}. Teníamos nuestra historia. Nadie más la conoce de verdad».",
            "account.taken.target": "«Los Quemadores se llevaron a {other}. Y yo sigo dándole vueltas a lo que pasó entre nosotros, como si aún pudiera cambiar».",
            "rumour.blame": "Dicen que, en las tareas, {actor} le cargó un error a {target}.",
            "rumour.exclude": "Se rumorea que {actor} apartó a {target} del grupo de trabajo.",
            "account.heard": "Testimonio de una persona joven",
            "choice.support": "Ofrecer apoyo en la próxima tarea",
            "choice.leaveAlone": "No intervenir",
            "decision.support": "«Gracias. A lo mejor no cambia nada. Pero al menos alguien se tomó el tiempo de escuchar».",
            "decision.leaveAlone": "«Me las arreglaré».",
            unavailable: "«Ya es tarde para resolverlo así»."
        }
    };
    for (const [lang, strings] of Object.entries(COPY))
        for (const [key, value] of Object.entries(strings)) setup.translations[lang][`youth209.${key}`] = value;
}

{
    const driftCopy = {
        es: ["« Le eché una mano a {other} una vez. Después, cada uno siguió por su lado. Nada grave. »",
            "« {other} me tendió la mano una vez. Luego dejamos de vernos. Sin pelea, sin motivo. Así son las cosas. »"]
    };
    for (const [lang, lines] of Object.entries(driftCopy)) {
        setup.translations[lang]["youth209.account.outcome.drifted.actor"] = lines[0];
        setup.translations[lang]["youth209.account.outcome.drifted.target"] = lines[1];
    }
}

{
    const aftershockCopy = {
        es: {
            "bond.actor": "«Todavía busco a {other} con la mirada al salir de las tareas. Sé que los Quemadores se llevaron a {other}. Parece que mis ojos no se han enterado». ",
            "bond.target": "«{other} me echó una mano una vez. Desde entonces, cuando alguien más se ofrece, desconfío. No tiene sentido, ya lo sé».",
            "conflict.actor": "«{other} y yo estábamos enfadados. Pensé que tendríamos tiempo para hablar. Los Quemadores también nos quitaron eso». ",
            "conflict.target": "«Le tenía rabia a {other}. No sé si habría llegado a perdonar lo ocurrido. Ahora ni siquiera puedo decidirlo». "
        }
    };
    for (const [lang,copy] of Object.entries(aftershockCopy))
        for (const [key,line] of Object.entries(copy))
            setup.translations[lang][`youth209.account.aftershock.${key}`] = line.trim();
}
