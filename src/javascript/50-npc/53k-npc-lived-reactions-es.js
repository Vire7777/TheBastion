"use strict";

/* Spanish texts for 53k-npc-lived-reactions.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const lived240Copy = {
        es: {
            "help.target.warm": "«Aquel día, me diste {amount} fichas. Recuerdo tu mano, no un discurso bonito. Aún queda mañana»." ,
            "help.target.warm.alt1": "«Esas {amount} fichas me permitieron aguantar cuando más lo necesitaba. No digo que todo esté bien, pero lo recuerdo»." ,
            "help.target.wary": "«Tu dinero, aquel día... {amount} fichas. Lo acepté porque tenía que hacerlo. No te pertenezco»." ,
            "help.target.wary.alt1": "«Entonces necesitaba esas {amount} fichas. Eso no significa que confíe en ti»." ,
            "help.target.hard": "«Me diste {amount} fichas aquel día. No esperes que agache la cabeza cuando entres»." ,
            "help.target.hard.alt1": "«No he olvidado esas {amount} fichas. Me ayudaste, pero no compraste mi voz»." ,
            "help.actor.warm": "«Aquel día ayudaste a alguien a quien yo presionaba. Mis cuentas siguen existiendo»." ,
            "help.actor.wary": "«Me enteré de la ayuda que prestaste. No creas que tus monedas te permiten darme órdenes»." ,
            "help.actor.hard": "«Tomaste partido aquel día. Recuerdo los nombres de los entrometidos»." ,
            "redeem.target": "«Aquel día pagaste por mí. Una deuda cambia de manos más deprisa de lo que se borra de la memoria»." ,
            "redeem.actor": "«Aquel día saldaste una deuda ajena. Aquí nada sale gratis»." ,
            "mediate.mended": "«Aquel día nos sentamos juntos. Dejamos de echarnos las cuentas en cara, al menos por ahora»." ,
            "mediate.failed": "«Aquel día quisiste que habláramos. Nos levantamos sin resolver nada»." ,
            "report.target": "«Aceptaron tu denuncia aquel día. Está en el registro. Yo sigo mirando quién lo guarda»." ,
            "report.actor.upheld": "«El Consejo me castigó por tu denuncia. ¿Crees que con eso van a olvidarlo?»." ,
            "report.actor.innocent": "«Tu denuncia acabó en mi castigo. Bastó una firma; nadie pidió mi versión»." ,
            "confront.ended": "«Me enfrentaste aquel día. Retrocedí. No por eso somos amigos»." ,
            "confront.unresolved": "«Aquel día quisiste obligarme a ceder. No prometí nada»." ,
            "pressure.paid": "«Pagué por tu silencio aquel día. Sabías lo que podía comprarse con una amenaza»." ,
            "pressure.refused": "«Aquel día me exigiste algo. Te fuiste sin mi palabra»." ,
            "memory.gift": "«Aquel día te portaste bien conmigo. Puede que entonces no dijera gran cosa. Así que... gracias.»" ,
            "memory.gift.alt1": "«Lo que hiciste aquel día me sorprendió. Sigo pensando qué esperabas a cambio. ¿Nada? Esa respuesta es la que me cuesta creer.»" ,
            "memory.insult": "«Me humillaste aquel día. ¿Y ahora de qué hablamos? ¿De la comida? No sé fingir que no pasó nada.»" ,
            "memory.insult.alt1": "«Aquel día te oí perfectamente. Puedes decir que no era tu intención. Lo dijiste de todas formas.»" ,
            "memory.threat": "«Desde que me amenazaste aquel día, miro las salidas antes de contestarte. Sí, ahora también. ¿Te parece ridículo?»" ,
            "memory.defiance": "«Aquel día vi que no cedías. Sinceramente, pensaba que ibas a hacerlo. ¿Fue valor o tenías demasiada rabia?»" ,
            "memory.betrayal": "«Sigo pensando en aquel día. Puede que tú ya lo hayas dejado atrás. Yo todavía no.»" ,
            "child.gift": "«Recuerdo aquel día. Guardé lo que me diste»." ,
            "child.insult": "«Te burlaste de mí aquel día. Todavía lo oigo»." ,
            "child.threat": "«Sé lo que hiciste aquel día. No quiero quedarme a solas contigo»." ,
            "child.defiance": "«Aquel día te planté cara. Puedo volver a hacerlo»." ,
            "child.betrayal": "«Desde entonces escondo mis cosas cuando estás cerca»." ,
            "bio.food.warm": "«Me quejo de esta pasta y luego dejo el cuenco limpio. Una protesta poco convincente, ¿no?»" ,
            "bio.food.wary": "«La palabra «compartir» me gusta. Solo quisiera saber quién tiene el cucharón.»" ,
            "bio.food.hard": "«Háblame de generosidad después de comer. Ahora puede que te conteste bastante mal.»" ,
            "bio.food.family": "«Cuando tienes que pensar en los tuyos, vuelves a contar. Aunque sepas contar. Sobre todo si sabes.»" ,
            "bio.rank.warm": "«Me gustaría hablar de trabajo sin que alguien pregunte enseguida quién paga. Ya, lo sé. Yo también lo pregunto.»" ,
            "bio.rank.wary": "«Te piden que entiendas los problemas del servicio. Para los tuyos, que vuelvas otro día. ¿Te has fijado?»" ,
            "bio.rank.hard": "«Que me den una orden clara. No una sonrisa hoy y una bronca mañana porque debería haberlo adivinado.»" ,
            "bio.care.warm": "«Me gustaría saber qué decirle a alguien que está mal. Algo útil. No «todo irá bien» cuando no tengo ni idea.»" ,
            "bio.care.wary": "«Me dicen que no me preocupe antes de tiempo. Vale. ¿Y cuándo tengo permiso para empezar?»" ,
            "bio.care.hard": "«'Descansa'. Eso es fácil de recetar. Luego necesitas dónde hacerlo y qué comer después.»" ,
            "bio.debt.warm": "«Prefiero que me digan de frente qué me reprochan. Las cuentas que no tienen nada escrito no sé cómo saldarlas.»" ,
            "bio.debt.wary": "«'Ya nos arreglaremos'. Odio esa frase. Arreglémoslo ahora, mientras todavía podemos hablarnos.»" ,
            "bio.debt.hard": "«Una cantidad, una fecha. Eso se puede discutir. 'Algo me debes' no es una cuenta. No firmo hojas en blanco.»" ,
            "bio.survive.warm": "«Seguimos aquí, hablando. Ya sé, no es un gran proyecto. De momento, me vale.»" ,
            "bio.survive.wary": "«Me gustaría aburrirme sin preguntarme de qué me he olvidado de tener miedo. ¿Tú puedes?»" ,
            "bio.survive.hard": "«No me pidas que confíe en todo el mundo. Una persona cada vez. Ya es bastante trabajo.»" ,
            "bio.food.warm.alt1": "«El día que alguien consiga que esto sepa bien, le aplaudo. Aunque me caiga mal.»",
            "bio.food.wary.alt1": "«Cuéntame lo que quieras. Pero si miras mi cuenco mientras hablas, me cuesta prestarte atención.»",
            "bio.food.hard.alt1": "«Si las buenas intenciones se comieran, yo sería bastante más amable.»",
            "bio.food.family.alt1": "«Por los míos hago cuentas que no haría por mí. No siempre son cuentas bonitas.»",
            "bio.rank.warm.alt1": "«Me gusta que me expliquen las cosas antes de ponerse a gritar. Se ahorra tiempo. Y voz.»",
            "bio.rank.wary.alt1": "«Escucho las instrucciones. Y lo que se cuidan mucho de poner por escrito, lo escucho dos veces.»",
            "bio.rank.hard.alt1": "«Que me digan que trabajo mal, si hace falta. Pero que me enseñen dónde. Una mala cara no la puedo corregir.»",
            "bio.care.warm.alt1": "«Quiero ayudar y luego me preocupa estorbar. Así que pregunto. Parece obvio, pero no siempre se me ocurre.»",
            "bio.care.wary.alt1": "«Una buena noche es una buena noche. Déjame disfrutarla sin que me pregunten si ya se acabó para siempre.»",
            "bio.care.hard.alt1": "«Cuando duele, no siempre quieres ser valiente. Quieres que pare.»",
            "bio.debt.warm.alt1": "«Intento no hablar de dinero todo el rato. Perdona. Volvemos pronto al tema, ¿eh?»",
            "bio.debt.wary.alt1": "«Quien anota tus deudas termina por anotar tus ausencias».",
            "bio.debt.hard.alt1": "«Una cuenta saldada merece un recibo. No necesariamente una amistad.»",
            "bio.survive.warm.alt1": "«Yo también dejo cosas para mañana. Me molesta que me lo echen en cara. Y más cuando tienen razón.»",
            "bio.survive.wary.alt1": "«Duermo con un oído abierto. El Zumbido nunca duerme».",
            "bio.survive.hard.alt1": "«No pido que me quieran. Que me dejen un rato en paz ya estaría bien.»",
            "chronicle.title": "Palabras de {name}",
            "chronicle.account": "Aquel día, esta persona vivió un asunto del que me ha hablado después: {speech} Es su relato, no una prueba."
        }
    };
    for (const [lang, copy] of Object.entries(lived240Copy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(copy)) setup.translations[lang][`npc.lived.${key}`] = value;
    }

}
