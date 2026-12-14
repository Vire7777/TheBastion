"use strict";

/* Spanish texts for 58-burner-population.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const copy={
        es:{conversationClosed:"Cerrar",read:"Leer la Lista de nombres",list:"La Lista de nombres",name:"{name}, {age} años",appeal:"Pedir una exención para {name}",closed:"No hay ninguna lista publicada.",already:"Ya has pedido una exención para esta persona.",accepted:"Se concede la exención. Otro nombre ocupa su lugar en la Lista.",refused:"Han rechazado la petición.",noReplacement:"El Consejo se niega: no han aceptado a ningún sustituto.",arrival:"De pasada, entiendes que llegó al Bastión hace muy poco.",notice:"Los nombres ya están expuestos."}
    };
    Object.entries(copy).forEach(([lang,strings])=>Object.entries(strings).forEach(([key,text])=>{setup.translations[lang][`burner200.${key}`]=text;}));
}

{
    const originStories={
        es:{askOrigin:"¿Dónde vivía antes del Bastión?",rationDebt:"Dejamos atrás una deuda de raciones. Las deudas viajan más rápido que la gente.",lostHome:"Teníamos una casa. Con una puerta que cerraba. Ni siquiera sé si sigue en pie.",quarrel:"Nos fuimos por una pelea. Cada uno de nosotros lo cuenta a su manera.",formerTrade:"Allí teníamos un oficio y nos pagaban por él. Aquí volvemos a cargar cajas, como aprendices.",brokenPromise:"Nos habían prometido un paso seguro. El día que hubo que marcharse, nadie recordaba haber prometido nada.",separatedFamily:"Una parte de la familia tomó otro camino. Debíamos encontrarnos aquí. Sigo esperando.",sickRelative:"Buscábamos a alguien que curara a un familiar. El viaje costó mucho más de lo previsto, y no solo en fichas.",mutualAid:"Llegamos hasta aquí gracias a gente que no tenía casi nada. Aun así, compartieron. Ni siquiera sé cómo se llamaban."}
    };
    Object.entries(originStories).forEach(([lang,strings])=>Object.entries(strings).forEach(([key,text])=>{
        setup.translations[lang][`burner200.${key==='askOrigin'?'askOrigin':`origin.${key}`}`]=text;
    }));
}

Object.entries({
    es:{convoyTooLate:"La recogida ya se produjo. Estos cautivos ya no están en el convoy; la intervención llega demasiado tarde.",convoyNoCaptives:"No quedan cautivos identificados de la Lista que puedan ser liberados en este convoy."}
}).forEach(([lang,copies])=>Object.entries(copies).forEach(([key,text])=>{
    setup.translations[lang][`burner200.${key}`]=text;
}));

{
    const familyVoices={
        es:{askFamily:"¿Cómo está su familia?",notFamily:"Prefiero no hablar de ello.",privateFamily:"Aquí no. No puedo hablar de esto delante de todos.",
            "voice.child.parent":"Se llevaron a {name}. A mi criatura. Su sitio sigue en la mesa. No soy capaz de mirarlo.",
            "voice.child.other":"Se llevaron a {name}, una criatura de la familia. Desde entonces nadie se atreve a hacer ruido en casa.",
            "voice.adolescent.parent":"Se llevaron a {name} con la Lista. Sigo yendo a trabajar. No sabría decirle qué hago allí.",
            "voice.adolescent.other":"Desde que se llevaron a {name}, en casa comemos sin mirarnos.",
            "voice.adult.parent":"Los Quemadores se llevaron a {name}. Me dicen que me acostumbre. No pienso hacerlo.",
            "voice.adult.other":"Los Quemadores se llevaron a {name}. Hacemos como si nada. No nos sale bien."}
    };
    Object.entries(familyVoices).forEach(([lang,strings])=>Object.entries(strings).forEach(([key,text])=>{
        setup.translations[lang][`burner200.${key}`]=text;
    }));
}

{
    const extraVoices={"es":{"voice.childRelative":"Se llevaron a {name}, una persona de mi familia. No sé a quién preguntar.","voice.spouse":"{name} estaba en la Lista. Por las noches todavía hablo en voz alta, y luego me doy cuenta de que ya no hay nadie para contestar.","voice.sibling":"Desde que se llevaron a {name}, busco su voz por los pasillos.","voice.repeat.parent.1":"Desde que se llevaron a {name}, no sé en qué día vivo. Me lo dicen y se me olvida.","voice.repeat.parent.2":"Conservo las cosas de {name}. No puedo decidirme a moverlas.","voice.repeat.spouse.1":"Todavía pongo dos cuencos en la mesa. Nadie sabe decirme adónde se llevaron los Quemadores a {name}.","voice.repeat.spouse.2":"Todos me dicen que siga adelante. ¿Adelante hacia dónde? Todo lo que tenía, lo tenía con {name}.","voice.repeat.sibling.1":"Ni siquiera me despedí de {name}. La última vez discutimos por una manta.","voice.repeat.sibling.2":"Cre\u00eda que {name} siempre estar\u00eda aqu\u00ed. Hasta echo de menos nuestros juegos.","voice.repeat.childRelative.1":"Por la noche todavía vigilo la puerta esperando a {name}. Nadie me explica nada.","voice.repeat.childRelative.2":"Cuando entro, los demás dejan de hablar de {name}. Solo quiero que alguien me diga lo que sabe.","voice.repeat.other.1":"En casa decíamos el nombre de {name} veinte veces al día. Ahora lo esquivamos.","voice.repeat.other.2":"Pienso en {name} y en todo lo que nos falt\u00f3 por decir."}};
    Object.entries(extraVoices).forEach(([lang,texts])=>Object.entries(texts).forEach(([key,value])=>{
        setup.translations[lang][`burner200.${key}`]=value;
    }));
}

for (const [lang,line] of Object.entries({
    es:"Los Quemadores se llevaron a {name}. Sus familiares siguen preguntando qué ocurrió."})) setup.translations[lang]["burner200.rumourLoss"]=line;

{
    const voices008={
      es:{
        "voice.childRelative.male":"Se llevaron a {name}. Mi padre. Pregunto adónde y la gente se mira los pies.",
        "voice.childRelative.female":"Se llevaron a {name}. Mi madre. Pregunto adónde y la gente se mira los pies.",
        "voice.sibling.male":"Los Quemadores se llevaron a {name}. Mi hermano. Todavía me giro cuando alguien se ríe como él.",
        "voice.sibling.female":"Los Quemadores se llevaron a {name}. Mi hermana. Todavía me giro cuando alguien se ríe como ella.",
        "voice.guardian":"Los Quemadores se llevaron a {name}. Me habían confiado a esa criatura. Tenía que cuidarla y no pude hacer nada.",
        "voice.ward":"Se llevaron a {name}, que cuidaba de mí. Ahora, cuando tengo una pregunta, me la guardo.",
        "voice.repeat.guardian.1":"Sigo preguntando por {name} a todo el que vuelve de las puertas. Siempre me dicen lo mismo: nada.",
        "voice.repeat.guardian.2":"La cama de {name} sigue hecha. La vuelvo a hacer cada mañana. No sirve de nada, ya lo sé.",
        "voice.repeat.ward.1":"Desde que se llevaron a {name}, la casa hace ruidos que antes no oía.",
        "voice.repeat.ward.2":"Quisiera preguntarle a {name} qué hacer, pero no hay respuesta.",
        "rumourLoss.0":"dicen que los Quemadores se llevaron a {name}. La familia todavía vigila la puerta.",
        "rumourLoss.1":"unos vecinos vieron cómo los Quemadores se llevaban a {name}. Sus allegados preguntan a todo el mundo, sin respuesta.",
        "rumourLoss.2":"desde que los Quemadores se llevaron a {name}, sus allegados llaman a todas las puertas para saber adónde."}
    };
    for (const [lang,table] of Object.entries(voices008))
        for (const [key,value] of Object.entries(table)) setup.translations[lang][`burner200.${key}`]=value;
}

{
    const orphanVoices={"es":{"lostHome":"Ya no teníamos dónde dormir. Los mayores nos trajeron aquí.","brokenPromise":"Nos prometieron que nos mantendr\u00edan juntos. Espero que sea verdad.","separatedFamily":"Perdimos a los mayores durante el viaje. Miro a cada grupo que llega, por si acaso.","mutualAid":"En el camino, había gente que nos daba de comer. Una señora me dio su parte. Ella también tenía hambre, se le notaba."}};
    Object.entries(orphanVoices).forEach(([lang,stories])=>Object.entries(stories).forEach(([key,text])=>{
        setup.translations[lang][`burner200.origin.orphan.${key}`]=text;
    }));
}
