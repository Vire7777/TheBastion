"use strict";

/* Spanish texts for 38-public-social.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const public244Texts={
      "es": {
        "title": "Tensión en el barrio",
        "quarrel": "En la plaza, {actor} y {target} discuten tan fuerte que los demás tienen que rodearlos para pasar.\n\n— ¿Me vas a dejar terminar una frase?\n— Cuando digas algo nuevo.\n\nUn vecino les recuerda que hay gente intentando cruzar. Los dos contestan «un minuto» exactamente a la vez. Varios curiosos aseguran saber lo que pasó antes, pero ninguno cuenta lo mismo. A los dos que discuten parece enfurecerlos sobre todo que les lleven la contraria delante de todos.",
        "theftConfrontation": "En mitad del paso, {actor} exige explicaciones a {target} por una ración desaparecida.\n\n— Estabas allí cuando la dejé.\n— También estaba cuando la buscaste. Eso no me convierte en ladrón.\n\nUna mujer con una cesta se detiene.\n— ¿Cortáis toda la calle por una ración?\n— ¡Por saber adónde ha ido!\n\nNadie muestra prueba alguna. No presenciaste el robo, si es que lo hubo. Pero ambos hablan como si ceder delante de los testigos fuera ya imposible.",
        "rankChallenge": "{actor} se planta delante de {target}, lo bastante cerca para obligar a la otra persona a alzar la vista.\n\n— Me hablas como si tuviera que agachar la cabeza. ¿Hace falta montar un espectáculo?\n— ¿Y qué estás haciendo ahora?\n\nAlguien del público suelta una carcajada y enseguida se calla. Quien ha protestado mira alrededor y vuelve a mirar a la otra persona.\n\n— Solo te pido que me hables de otra manera.\n— Pues pídelo de otra manera.\n\nLa gente espera. Ninguno quiere ser el primero en bajar la voz.",
        "watch": "Observar sin intervenir",
        "sideA": "Ponerse de parte de {name}",
        "sideB": "Ponerse de parte de {name}",
        "mediate": "Intentar calmar los ánimos",
        "leave": "Seguir tu camino",
        "departed": "Cuando llegas, la discusión ha terminado. Sigues tu camino.",
        "result": {
          "watch": "Te quedas a unos pasos. Alguien te pregunta en voz baja de parte de quién estás. Dices que solo miras. Se encoge de hombros y vuelve a escuchar. La discusión sigue sin tu ayuda.",
          "sideA": "Tomas partido delante de todos. La persona a la que apoyas aprovecha para repetir su argumento, esta vez más alto. Enfrente te sueltan: «Ah, ahora sois dos. ¿Y eso qué demuestra?» Has ganado un aliado en la discusión y molestado a la otra parte.",
          "sideB": "Das la razón a la otra parte. Apenas tiene tiempo de darte las gracias: ya te están preguntando por qué te metes. Ahora hay tres voces discutiendo y ninguna parece escuchar a las otras dos.",
          "mediate": "Intentas que hablen de uno en uno. Te miran como si acabaras de encargarles más trabajo. Falta saber si quieren escucharte.",
          "mediationAccepted": "Consigues que se turnen. En el tercer intercambio, uno reconoce por fin que había entendido mal una frase. El otro no aprovecha para burlarse; eso casi sorprende más. Se separan sin ponerse de acuerdo, pero dejan de gritarse delante de los transeúntes.",
          "mediationRejected": "— ¿Tú estabas allí? —pregunta uno.\n— Déjalo —dice el otro—. Tampoco sabe nada.\n\nLo intentas una vez más. Te apartan y siguen discutiendo, ahora con una queja adicional: que te hayas metido.",
          "leave": "Sigues caminando. Detrás, alguien pide que lo dejen pasar con su cesta. Ni siquiera interrumpen la discusión para contestarle."
        }
      }
    };
    for (const [lang, group] of Object.entries(public244Texts)) {
        for (const [key,value] of Object.entries(group)) {
            if (key==="result") for(const [suffix,line] of Object.entries(value))
                setup.translations[lang][`story244.public.result.${suffix}`]=line;
            else setup.translations[lang][`story244.public.${key==='quarrel'||key==='theftConfrontation'||key==='rankChallenge'?'scene.':''}${key}`]=value;
        }
    }

}
