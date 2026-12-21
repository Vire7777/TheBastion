"use strict";

/* Npc Dialogue — ES. */

setup.NPC = setup.NPC || {};
setup.NPC.CONVERSATION_LINES = setup.NPC.CONVERSATION_LINES || {};

setup.NPC.CONVERSATION_LINES.es = {
    openingRejecting: [
        "\"¿Qué?\" Y nada más. Te toca a ti ver por dónde empezar.",
        "Te mira, aparta la vista a propósito y vuelve a ti a falta de algo mejor. \"¿Sí?\"",
        "\"Date prisa.\" No hay saludo previo.",
        "\"¿De qué va esto? Para saber en qué momento suspirar.\"",
        "Un paso atrás, para guardar las distancias. \"¿Qué quieres de mí?\"",
        "\"Llegas en mal momento.\" Una pausa. \"Bueno. Di.\"",
        "Un gesto de barbilla te invita a hablar. El resto de la cara no hace ningún esfuerzo.",
        "\"Di lo que tengas que decir.\" Se cruza de brazos.",
        "\"Si vendes algo, ya tengo todos los remordimientos que necesito.\"",
        "Suspira antes de tu primera frase. \"Adelante.\"",
        "\"No tengo muchas ganas de hablar.\" Pero no se mueve de su sitio.",
        "Levanta un dedo. \"Sin discursos.\"",
        "\"No tan cerca.\" Tienes que dar un paso atrás antes de que diga nada más.",
        "\"Ah. Una conversación. Lo que me faltaba.\" Un gesto seco de la mano te invita de todos modos a empezar.",
        "Una mirada te repasa de las botas a la cara, sin prisa. \"¿Qué pasa?\"",
        "\"Te oigo.\" Su cara no dice nada más.",
        "\"Vamos a hacerlo sencillo. ¿Qué quieres?\"",
        "\"No es buen momento... Bueno, si es importante, habla.\"",
        "Abre la boca para echarte y la cierra. \"Bueno. Te escucho.\"",
        "Un silencio lo bastante largo para hacerte dudar. \"¿Ibas a decir algo?\""
    ],
    openingWary: [
        "\"¿Querías preguntarme algo?\" Todavía sin sonrisa. Quizá luego.",
        "Un gesto de cabeza. Te deja elegir las primeras palabras.",
        "Una mirada detrás de ti, luego a cada lado, antes de responder. \"¿Sí?\"",
        "\"Te escucho. No prometo estar de acuerdo.\"",
        "\"¿Sí?\" El tono espera una explicación, no una disculpa.",
        "No dice nada para ayudarte. Simplemente espera a que empieces.",
        "\"Adelante. Ya te diré si puedo responder.\"",
        "\"¿Me hablas a mí?\" Sin ironía: no debe de venir mucha gente a hablarle.",
        "\"¿La pregunta es gratis?\" Una media sonrisa prueba la broma y se retira.",
        "Fija la mirada en ti. \"¿Qué te trae por aquí?\"",
        "\"No hablo mucho.\" Una pausa. \"No significa que no escuche.\"",
        "\"Hola.\" La sonrisa es prudente, pero está ahí.",
        "\"Si tienes algo que decir, dilo.\"",
        "\"No tan alto.\" Un paso hacia ti, lo justo para oír, ni uno más.",
        "La primera mirada te atraviesa sin verte. La segunda se detiene. \"Perdona. ¿Decías?\"",
        "\"Espero que no quieras mi opinión, nunca sirve de nada.\" Lo cual no le impide esperar tu pregunta.",
        "Un cuarto de vuelta hacia ti, nada más. \"¿Sí?\"",
        "\"Podemos hablar.\" El tono no promete nada más.",
        "\"Espera, estaba pensando en otra cosa. Ahora sí, dime.\"",
        "Mira tu cara y luego tus manos. Después: \"Te escucho.\""
    ],
    openingAcceptable: [
        "\"Ah, hola.\" Un paso a un lado, para hacerte sitio.",
        "\"Ven. ¿Qué me cuentas?\" La sonrisa llega por adelantado, aunque las noticias sean malas.",
        "\"Llegas a tiempo. Estaba pensando y empezaba a ser peligroso.\"",
        "Una pequeña sonrisa y un gesto para que empieces.",
        "\"Hola. ¿Querías hablar conmigo?\" Deja a un lado lo que tenía entre las manos.",
        "\"¿Qué tal?\" Se le ha escapado. \"Bueno, perdona, te dejo hablar.\"",
        "\"Me queda algo de buen humor. Aprovecha, no garantizo las existencias.\"",
        "\"Sí, dime.\" Se vuelve hacia ti con todo el cuerpo.",
        "Te ve desde lejos. Duda un momento y luego te saluda con la mano, antes de que digas nada.",
        "\"Te escucho.\" No mira por encima de tu hombro buscando algo mejor.",
        "\"Me alegra que hayas venido a hablar.\" Parece sorprenderle un poco haberlo dicho.",
        "\"¿Una pregunta fácil para empezar? Quiero causar buena impresión.\"",
        "Te acercas y una cara se alza hacia ti. \"Hola. ¿Qué necesitas?\" No suena a obligación.",
        "Una sonrisa rápida, disimulada enseguida. \"¿Sí?\"",
        "\"Ahora tengo un rato. Venga, habla.\"",
        "\"¡Eh!\" Te hace sitio y espera a saber qué te trae por aquí.",
        "\"¿Nada grave, espero?\" La sonrisa llega igual, un poco antes de tiempo.",
        "\"Ven, a lo mejor hablando resolvemos todos nuestros problemas. O al menos los hacemos más interesantes.\"",
        "Las manos se detienen en lo que estaban haciendo. \"Sí, sí, aquí estoy.\"",
        "\"¿Qué pasa?\" Y la pregunta espera de verdad una respuesta."
    ],
    nameFull: [
        "Me llamo {fullName}.",
        "{fullName}. ¿Y a ti cómo te llamo?",
        "{fullName}. Eso es todo.",
        "{fullName}. Ahora dime qué te trae por aquí.",
        "{fullName}. El nombre va gratis. Lo demás ya veremos.",
        "¿Mi nombre? {fullName}.",
        "{fullName}. ¿Por qué? ¿Alguien te ha hablado de mí?",
        "{fullName}. Una cosa menos que preguntar la próxima vez.",
        "Puedes llamarme {fullName}.",
        "{fullName}. Intentaré acordarme del tuyo. No prometo nada.",
        "{fullName}. No hace falta susurrarlo.",
        "Es {fullName}.",
        "{fullName}. Ah, ¿era solo eso lo que querías saber?",
        "{fullName}. ¿Qué vas a hacer con mi nombre?",
        "{fullName}. Empecemos por ahí.",
        "{fullName}. ¿Ves? Una respuesta fácil. Aprovéchala.",
        "Yo soy {fullName}.",
        "{fullName}. Querías el nombre completo: ahí lo tienes.",
        "{fullName}. Mejor que saludarnos sin saber a quién saludamos.",
        "{fullName}. Es todo lo que vas a sacar hoy."
    ],
    nameFirst: [
        "{firstName}.",
        "{firstName}. Prefiero dejarlo ahí.",
        "Llámame {firstName}. ¿Y tú?",
        "Con el nombre basta: {firstName}.",
        "{firstName}. Lo demás no te diría gran cosa.",
        "{firstName}. ¿De verdad necesitas el nombre completo?",
        "Mi nombre es {firstName}.",
        "De momento puedes llamarme {firstName}.",
        "{firstName}. Por algo se empieza, ¿no?",
        "{firstName}. El apellido me lo guardo.",
        "{firstName}. Un dato cada vez, que te va a doler la cabeza.",
        "Solo {firstName}, por favor.",
        "{firstName}. No vas a apuntarlo en ningún sitio, ¿verdad?",
        "Es {firstName}, mi nombre.",
        "{firstName}. Lo demás es cosa mía.",
        "{firstName}. No hace falta contárnoslo todo de golpe.",
        "{firstName}. Para llamarme, te sirve.",
        "El nombre, vale: {firstName}.",
        "{firstName}. No es por ti. Voy con cuidado.",
        "Quédate con {firstName}. Con eso basta."
    ],
    workFull: [
        "Aquí soy {job}.",
        "{job}. ¿Te interesa el oficio o preguntas por conocerme?",
        "{job}. No tengo mucho más que contar sobre eso.",
        "{job}. Esa es la versión corta. La larga cansa más.",
        "{job}. ¿Tienes alguna pregunta concreta?",
        "{job}. ¿Por qué? ¿Te han dicho algo de mi trabajo?",
        "Trabajo de {job}.",
        "Soy {job}. Si tienes preguntas, adelante. No prometo explicarlo bien, pero lo intento.",
        "{job}. Dicen que trabajar es bueno. Sigo comprobándolo.",
        "{job}. Hablar de ello es como seguir trabajando.",
        "{job}. ¿Y tú? ¿A qué te dedicas aquí?",
        "{job}. A eso me dedico aquí.",
        "{job}. ¿Conoces un poco el oficio?",
        "{job}. Sí, dicho en voz alta impresiona menos.",
        "{job}. Intento hacerlo bien. Luego, lo que piense la gente...",
        "El trabajo de {job}. ¿Luego hablamos de otra cosa?",
        "{job}, respondiendo a tu pregunta.",
        "{job}. No voy a soltarte un discurso sobre ello.",
        "{job}. Es más fácil enseñarlo que explicarlo, pero puedo intentarlo.",
        "{job}. No me pongas esa cara. Alguien tiene que hacerlo."
    ],
    workVague: [
        "Hago mi parte.",
        "El trabajo lo dejo en el trabajo.",
        "Muevo cosas pesadas de un sitio donde no sirven a otro donde tampoco.",
        "No voy a darte detalles.",
        "Bah, nada emocionante, créeme. Cuéntame otra cosa.",
        "¿Por qué quieres saber dónde trabajo?",
        "Lo que me den por la mañana. Cambia. La paga, no.",
        "No lejos de aquí. No lo bastante lejos, algunos días.",
        "¿De verdad quieres hablar de trabajo? Ya puestos, hablemos de la Lista.",
        "Lo que hago no te incumbe por ahora.",
        "¿Es por conversar o hay algún motivo?",
        "Quizá lo hablemos cuando nos conozcamos mejor.",
        "No me apetece que me resuman en mi trabajo.",
        "Arreglo lo que rompen los demás. Siempre hay trabajo.",
        "Lo bastante para romperme la espalda. No lo bastante para comer.",
        "Sobre eso, nada de preguntas.",
        "No me gusta que se sepa tan fácilmente dónde encontrarme.",
        "Me levanto antes de la campana y vuelvo después. Lo demás no importa.",
        "Podemos hablar sin que te cuente todos mis asuntos, ¿no?",
        "Voy a quedarme en lo general, si no te importa."
    ],
    wellbeingPositive: [
        "Bastante bien, ahora mismo.",
        "Bien. Y me alegra que lo preguntes.",
        "Podría quejarme, pero tendría que inventarme algo.",
        "Bien. He dormido de un tirón. No me pasa a menudo.",
        "Bien, sí. Siempre me da cosa decirlo muy alto.",
        "Bien. Me han pagado entero, por una vez.",
        "Por una vez me apetece hablar. Llegas a tiempo.",
        "Hasta la gente me parece soportable. Ya es decir.",
        "Esta mañana he comido caliente. Ayuda.",
        "No está mal. ¿Podemos dejar la respuesta así?",
        "Bien. ¿Tú también, espero?",
        "Bien. Intento no estropearlo pensando en todo lo que podría pasar.",
        "De momento no me apetece morder a nadie. Ese es mi criterio.",
        "Bien. Mientras dure, lo aprovecho.",
        "Bien. La espalda me ha dejado en paz toda la mañana.",
        "Me encuentro bien. Así es más fácil conversar, ¿no?",
        "Mejor de lo que parece por mi cara.",
        "Si digo «bien», ¿me vas a preguntar qué escondo?",
        "Todo en calma. Si lo miro muy de cerca, se me escapa.",
        "¿Sinceramente? Bien. Te deseo lo mismo."
    ],
    wellbeingNeutral: [
        "Voy tirando. No hay mucho más que decir.",
        "Regular. ¿Y tú?",
        "¿Quieres una nota? No sé ni sobre cuánto.",
        "Bien. Trabajo, sopa, cama. Nada nuevo.",
        "Nada que me impida trabajar. Me basta con eso.",
        "Iba a decir «bien». Ahora que preguntas, me lo estoy pensando.",
        "Podría ir peor. Mejor también, supongo.",
        "Sin grandes novedades. Eso no impide charlar.",
        "Busco una respuesta original, pero no: bien.",
        "He dormido mal. Los vecinos, otra vez. Aparte de eso, nada.",
        "Bien. Esperando la paga de la semana, como todos.",
        "Aguanto. Ya es algo.",
        "Lo bastante bien como para escuchar tu respuesta. ¿Y tú?",
        "He hecho cola una hora por una pastilla de jabón. ¿De verdad quieres saber el resto?",
        "Diré que bien. No es mentira, solo poco preciso.",
        "No me apetece mucho hacer balance.",
        "Me apaño.",
        "Bien de momento. De mañana no respondo.",
        "No tengo nada muy emocionante que contar. Puedes quedarte igual.",
        "Te respondo sin complicaciones: no está mal."
    ],
    wellbeingLow: [
        "No muy bien. No quiero entrar en detalles.",
        "No muy allá. Quédate un poco, si tienes tiempo.",
        "Es una de esas veces en que preferiría otra pregunta.",
        "Me preocupa que se note. Por lo visto, sí.",
        "Mal. No voy a decirte lo contrario por educación.",
        "Sigo en pie. Tómalo como respuesta.",
        "Gracias por preguntar. La respuesta no es muy agradable, pero gracias.",
        "Todo me cuesta. Hasta explicarlo.",
        "Me gustaría decir «bien» sin preguntarme si me crees.",
        "No he comido desde ayer. No lo digo para que me ayudes. Tú preguntabas.",
        "Necesito que me dejen respirar.",
        "¿Podemos hablar de otra cosa? Quizá eso ayude más.",
        "Hoy no me quedan muchas fuerzas para hablar.",
        "No hace falta que encuentres algo que decir. Yo tampoco puedo.",
        "No bien. Ya sé que es poca respuesta para una pregunta grande.",
        "No me molesta que estés aquí. Solo no esperes mucho de mí.",
        "Preferiría que no me dijeran que se pasará. Ahora no.",
        "Una cosa cada vez. La sopa, luego el día, y luego ya veremos.",
        "No tomes mi silencio por mala voluntad.",
        "Prefiero estar un rato sin hablar."
    ],
    wellbeingTense: [
        "Pienso en demasiadas cosas a la vez. Ninguna espera su turno.",
        "Me cuesta desconectar.",
        "Me prometieron un puesto, y ahora nadie habla de ello. Estoy atento.",
        "¿Puedes repetir? Te miraba sin escucharte. Perdona.",
        "Mi cabeza está trabajando. No sé si apruebo los resultados.",
        "Espero una respuesta del Consejo. Ya van tres días. Duermo mal.",
        "Es como antes de la Lista, ¿sabes? Solo que ni siquiera sé qué estoy esperando.",
        "No me apetece mucho tener que explicarme.",
        "Te escucho, pero ve a lo sencillo.",
        "Intento prestar atención. Si te hago repetir, no es por ti.",
        "Iría mejor si mis pensamientos dejaran de interrumpirse.",
        "No termino de estar a gusto.",
        "Me gustaría decir que son imaginaciones mías. Sería un alivio.",
        "¿Podemos ser breves?",
        "Miro las cosas de frente. No es ningún placer.",
        "¿Tienes algún tema que me despeje un poco?",
        "Escucho demasiado mis propios pensamientos. Doy vueltas a lo mismo.",
        "No consigo dejar las cosas a un lado. Vuelven solas.",
        "Podría hacerte una lista de mis preocupaciones. ¿Tienes dónde sentarte?",
        "Mis razones me las guardo. El humor, en cambio, se nota."
    ],
    wellbeingGuarded: [
        "Bien. Es todo lo que quiero decir.",
        "¿Por qué te interesa?",
        "¿Lo preguntas por amabilidad o buscas algo?",
        "La respuesta educada es «bien». Quédate con esa.",
        "Prefiero no responder.",
        "No es una conversación que me apetezca tener.",
        "Mis problemas no son asunto tuyo.",
        "Cuanto menos cuento, menos tengo que preguntarme dónde acabará.",
        "¿Estás haciendo una encuesta de ánimos? Para el mío, apunta «nada que decir».",
        "Bien. ¿Buscas a alguien en concreto?",
        "Hay cosas que me guardo. Esta es una.",
        "Eso lo dejamos aparte.",
        "No me gusta que se me note en la cara, vaya bien o mal.",
        "Quizá dependa de lo que dure esta conversación.",
        "Pregúntale a quien te envía. Yo estoy bien.",
        "No tienes que saberlo todo.",
        "No he pedido que nadie se ocupe de mi humor.",
        "Mis razones me las guardo. Es más sencillo.",
        "¿Aceptarías una falta de respuesta? Es la que tengo a mano.",
        "He oído la pregunta. Ahí la dejo."
    ],
    smallTalkWarm: [
        "«¿Prefieres a la gente que habla demasiado o a la que no dice nada? Cuidado, que me ofendo en los dos casos.» La sonrisa estropea un poco el efecto.",
        "Empieza una explicación, se detiene y se ríe. «No, he perdido el hilo. Haz como si fuera muy inteligente.»",
        "Empezáis por una tontería, la mejor forma de partir una ración en dos, y acabáis debatiéndolo con una seriedad ridícula. Nadie quiere parar.",
        "«¿Has visto al crío que reparte las raciones? Cuenta con los dedos y siempre se equivoca a nuestro favor. No lo digas.»",
        "«Me gusta hablar de cosas inútiles. Al menos ahí nadie me pide que lo haga bien.»",
        "«Imagínate que pudiéramos elegir el menú. ¿Qué pedirías? Y no digas «algo bueno», eso ya se me ha ocurrido.»",
        "Se le nota la objeción en la cara, pero te deja terminar. «Bueno. Ahora espera, porque ahí no estoy de acuerdo.»",
        "«¿Hablo demasiado?» No te da tiempo a contestar: «Buena señal, ¿eh? Normalmente nunca sé qué decir.»",
        "Os reís los dos de un detalle tonto. «Deberíamos hablar de cosas serias.» Nadie se pone a ello.",
        "«Ahí te equivocas.» Sin maldad. Sigue una explicación y luego un silencio que espera tu respuesta.",
        "«Esta mañana había un hueco en la cola de las raciones. Nadie se atrevía a avanzar. Acabamos riéndonos todos, como tontos.»",
        "«Deberíamos tener respuestas hechas. Ahorraríamos tiempo.» Con voz de pregonero: «Todo va mal, salvo cuando va bien.»",
        "«¿Te acuerdas de lo que me dijiste la última vez? Lo he pensado. Tenías razón, y me fastidia.»",
        "Discutís en broma sobre si la sopa del martes era peor que la del jueves. Nadie cede.",
        "Empieza una disculpa por un comentario torpe y se corta en seco al ver tu sonrisa. «Bueno. Eran imaginaciones mías.»",
        "«Sigue, te escucho.» Esta vez no es una manera educada de pensar en otra cosa.",
        "Un argumento se enreda tanto que acaba levantando las manos. «Vale, ya ni yo me entiendo. Ganas tú, pero por abandono.»",
        "«Cuéntame tu día. No la versión educada. La de la gente pesada.»",
        "«Prefiero hablar así. Sin buscar qué hay detrás de cada palabra.»",
        "Un tema se agota y otro llega solo. El Zumbido sigue rugiendo en algún lugar debajo; por una vez, casi no lo oyes."
    ],
    smallTalkReserved: [
        "«Sí. Ya veo lo que quieres decir.» Nada más, pero sigue mirándote.",
        "Unas frases sobre las raciones de la semana, la ceniza que vuelve a caer. Ni incomodidad ni gran complicidad.",
        "«Ah, ¿me pides mi opinión? Creía que me lo estabas contando.» Se lo piensa un momento, y la respuesta es sincera.",
        "«¿Hablamos del tiempo? Primero habría que acordar qué es buen tiempo aquí.»",
        "«Los guardias han cambiado de turno en la puerta. Lo digo por decir.» Se encoge de hombros, y ahí se queda la cosa.",
        "«No tengo mucha opinión sobre eso.» El tema se agota, pero no te da la espalda.",
        "«No sé qué contestarte. Pero puedo escuchar.» Y eso hace, sin interrumpirte ni una vez.",
        "Habláis un rato de la fuga junto a las cisternas: quién la vio, quién debería arreglarla. Nadie, claro.",
        "«Hablo poco. No significa que me parezca tonto lo que dices.»",
        "Empieza un comentario, lo corrige, se pierde por el camino. «Bueno. Ya me entiendes.»",
        "«Al menos, de momento, nadie intenta venderle nada al otro.» Una pequeña sonrisa, nada más.",
        "Os quedáis en temas sin peligro: la sopa, el frío, la cola de las raciones. Lo demás puede esperar.",
        "«¿Y tú qué piensas?» No hay trampa: la pregunta solo espera una respuesta.",
        "«El viejo del tercero tose más fuerte estos días. Se le oye a través de la pared.» Un gesto con la cabeza, y nada más.",
        "«No es un tema que me apasione, pero cuenta.» La voz acoge más que las palabras.",
        "Un silencio. «Busco qué decir después de eso. No encuentro nada.» Os hace sonreír a los dos, y el silencio pesa menos.",
        "«Es una forma de verlo. Seguro que hay otras, pero no tengo fuerzas para llevarte la contraria.»",
        "Comentáis el precio del pan de micelio, los turnos de guardia, la hora de la sopa. Nada personal, y a todos les va bien así.",
        "«No había pensado en eso.» Algo le da vueltas por la cabeza unos segundos y luego cambia de tema.",
        "«Ya está todo dicho, ¿no?» Difícil saber si es una forma de despedirte."
    ],
    smallTalkCold: [
        "«¿Qué respuesta esperas?» La mirada ya está en otra parte.",
        "«¿La sopa? Como siempre. ¿El tiempo? Como siempre. ¿Algo más?»",
        "«¿Necesitas una opinión o un público?»",
        "Respuestas, sí. Preguntas de vuelta, nunca. Siempre te toca a ti seguir.",
        "«¿Adónde quieres llegar?» Hasta hablar de la ceniza suena sospechoso en tu boca.",
        "«No tengo ganas de hablar. Con nadie, si te sirve de consuelo.»",
        "«Sí. No. Quizá.» Cambian las palabras, no el esfuerzo.",
        "«Hay temas que se pueden guardar para siempre, sin más.»",
        "La mirada sigue a alguien al otro lado de la plaza, no a ti. «¿Hm? Sí. Seguramente.»",
        "«Tú preguntas mucho, ¿no?» Y no suena a cumplido.",
        "«No vamos a forzarlo, ¿vale?» Lo demás te toca entenderlo a ti.",
        "Esperas una pregunta de vuelta. No llega.",
        "«¿Quieres mi opinión sincera? Cambia de tema. O de persona.»",
        "«Estás bloqueando el paso.» Sin maldad. Solo es verdad.",
        "«Prefiero callarme. Lo entenderías mal.»",
        "«¿Me has oído? No tengo nada que añadir.»",
        "«Tengo una cola esperándome. ¿Quieres hacerla tú por mí? ¿No? Pues eso.»",
        "«¿Hacemos una pausa? Puedes decir que sí.»",
        "Un desacuerdo de nada y el tono se endurece. Lo dejas estar.",
        "«Bueno. Ya te he escuchado.» Por lo visto, ya es pedir mucho."
    ],
    refusalPolite: [
        "Prefiero no responder.",
        "Gracias por preguntar. Aun así, me lo voy a guardar.",
        "Esta vez no.",
        "Hablar de eso me incomoda. ¿Lo dejamos?",
        "Te digo que no, sin rodeos.",
        "Voy a ser breve. No, pero con educación.",
        "La última vez que hablé de eso, lo supo toda la cola de las raciones. Así que no.",
        "Me parece bien hablar contigo. De eso no.",
        "Aquí no. Demasiadas orejas.",
        "No te lo tomes a mal, ¿eh? Es un no, pero no es contra ti.",
        "Eso me lo guardo. Perdona.",
        "No tengo una explicación bonita. Solo un no, en bastante buen estado.",
        "Dejémoslo ahí, por favor.",
        "Mejor te lo digo ya: no vas a tener respuesta.",
        "No. Podemos hablar de otra cosa.",
        "Si empiezo, voy a hablar de más. Me conozco.",
        "Pregúntame mejor el precio del pan. Eso sí te lo contesto.",
        "Y no busques un sí escondido debajo. No lo hay.",
        "No hace falta que lo digas de otra forma. No hablo de eso, y ya está.",
        "Ya veo lo que preguntas. Aun así me voy a callar, si no te importa."
    ],
    refusalHarsh: [
        "No. No insistas.",
        "¿Es una pregunta o compruebas cuánta paciencia me queda?",
        "Guarda tu curiosidad para otra persona.",
        "No es asunto tuyo.",
        "No te doy nada que puedas volver contra mí.",
        "No necesitas una explicación para dejarme en paz.",
        "Una pregunta excelente. Hazla lejos de mí.",
        "Haces la misma pregunta que el inspector la semana pasada. Se llevó la misma respuesta.",
        "Ve a preguntar a los guardias, les encanta contestar.",
        "No te debo una respuesta.",
        "No sé a quién le repites las cosas. Me basta para callarme.",
        "Puedes preguntarlo con otras palabras. Te llevarás el mismo no.",
        "Yo me callo. Deberías probarlo.",
        "Deja de apretar.",
        "No, y ahora no tampoco significa luego.",
        "Sobrevivirás sin ese dato. Me arriesgo.",
        "No me fío. Puedes llamarlo injusto; no cambia nada.",
        "Hasta aquí.",
        "Mi silencio debería bastarte.",
        "¿Te empeñas en hacer desagradable esta conversación?"
    ],
    convinceSuccess: [
        "Una pausa y luego un gesto de cabeza. «De acuerdo.»",
        "«Bueno. Al menos eso puedo decirte.» Mantiene la voz baja.",
        "«Ahí tienes razón. No te acostumbres.»",
        "«Ah. Dicho así, lo veo mejor.» Los hombros se relajan un poco.",
        "«Me voy a arrepentir, lo presiento.» Pero la respuesta llega igual.",
        "«Bueno. Tú te has esforzado en explicarlo, yo me esfuerzo en contestar.»",
        "Una inspiración, como antes de meter las manos en agua fría. Esta vez, sin rodeos.",
        "«En eso. Ni en una cosa más.» Un dedo en alto, para que quede claro.",
        "«Qué fastidio, un argumento que se sostiene.» Un suspiro, y llega la respuesta.",
        "«Ah, no lo había entendido así. Espera.» La mirada se pierde un momento, buscando cómo decirlo sin mentir.",
        "Busca tu mirada un momento. «Tendrás cuidado con lo que te diga, ¿verdad?»",
        "«Bueno. Mejor te lo digo claro, antes de que te llegue torcido.»",
        "Un momento más sopesándolo, con los labios apretados. Luego un suspiro: «Bueno.»",
        "«Puedes parar el discurso. Te lo voy a decir.»",
        "«Bueno, vale. Ahí va.» Una vez que empieza, lo demás sale casi solo.",
        "«Me pides una respuesta, no toda mi vida. Eso puedo hacerlo.»",
        "«Esto queda entre nosotros, ¿vale?» Una mirada alrededor, y llega la respuesta.",
        "«En esto voy a fiarme de ti.»",
        "Un gesto de asentimiento, como quien salta desde un muro no muy alto. Y llega la respuesta.",
        "«Si respondo, ¿me dejas terminar la frase? Bien.»"
    ],
    convinceFailure: [
        "Te escucha hasta el final. Luego niega con la cabeza, despacio.",
        "«Lo entiendo. Sigue siendo no.»",
        "«Ya he visto lo que cuesta hablar aquí. No.»",
        "«Es más largo, pero es la misma petición.»",
        "«Si sale mal, no eres tú quien paga.» Fin de la conversación.",
        "«Que lo dices de verdad, me lo creo. No basta.»",
        "No hay respuesta. Solo una mirada que espera a que cambies de tema.",
        "«No. Te toca escuchar a ti, para variar.»",
        "Un pequeño gesto con el dorso de la mano, como quien aparta ceniza. Tema cerrado.",
        "«Hablas bien. Mira, puedo hacerte un cumplido sin decir que sí.»",
        "«Quizá. Pero para mí un quizá no basta.»",
        "«Podemos no estar de acuerdo sin llegar a las manos.» Alza una mano, con la palma abierta. Sigue siendo no.",
        "Tu argumento resbala sin agarrar, como agua sobre chapa.",
        "«Eso no lo negocio.»",
        "«Te he escuchado hasta el final. Es todo lo que vas a sacar.»",
        "«Buen intento. Público equivocado.»",
        "Cuanto más insistes, más entorna los ojos, como si leyera lo que hay debajo de tus palabras.",
        "Un largo momento de reflexión, en serio, que te da esperanzas. Luego: «No.»",
        "«Eres la tercera persona esta semana que me lo pregunta. Eso no me suelta la lengua.»",
        "«Dale todas las vueltas que quieras. Sigues siendo tú quien pide y yo quien dice que no.»"
    ],
    ambientLore: [
        "Se frota los dedos, como para quitarse una ceniza que ya no está. Al final, la palabra llega.",
        "La mirada pasa por encima de tu hombro y vuelve a la conversación.",
        "Una mirada alrededor y la voz baja un tono. Sin explicaciones.",
        "Un pequeño paso a un lado te deja algo más de sitio.",
        "Sus ojos siguen en ti. No buscan la salida.",
        "Cambia el peso de pie, una mueca, las rodillas seguramente, y la frase sigue.",
        "Una respuesta sube y se queda en la punta de la lengua. Mejor seguir escuchando.",
        "Un dedo recorre una línea en la palma de la otra mano, una y otra vez, sin darse cuenta.",
        "Un pequeño gesto de cabeza te invita a seguir.",
        "Asoma una sonrisa, enseguida contenida. No hace falta preguntar.",
        "En algún sitio da un portazo. Los dos esperáis a que se apague el eco para seguir.",
        "La mirada se detiene un instante en tus manos antes de volver a tu cara.",
        "Endereza los hombros antes del siguiente tema, como quien va a levantar una caja.",
        "Entre dos frases solo se oye el Zumbido. El silencio dura un poco más de lo previsto.",
        "Cuando hablas, no te quita los ojos de encima, y sus labios no se adelantan a la respuesta.",
        "Una palabra no sale. Una mano la dibuja en el aire, qué más da, y la frase sigue.",
        "Las manos dejan de moverse unos segundos.",
        "Se alza una ceja. Tú verás si iba por ti.",
        "Descruza los brazos y los deja caer. El silencio ya no incomoda tanto.",
        "Un suspiro discreto precede a la siguiente frase."
    ]
};


/* Consolidated npc interface text (ES). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};
Object.assign(setup.translations.es, {
    "conversation.category.discussion": "Conversación",
    "conversation.category.common": "Acciones cotidianas",
    "conversation.category.friendly": "Amistoso",
    "conversation.category.romantic": "Romántico",
    "conversation.category.devious": "Solapado",
    "conversation.category.hostile": "Hostil",
    "conversation.title": "Conversación",
    "conversation.personMissing": "Esta persona ya no está aquí.",
    "conversation.askName": "Preguntar su nombre",
    "conversation.askFullName": "Preguntar su nombre completo",
    "conversation.askWork": "Preguntar a qué se dedica",
    "conversation.askWorkDetails": "Pedir más detalles sobre su trabajo",
    "conversation.askBastion": "Preguntar por la vida en el Bastión",
    "conversation.askWellbeing": "Preguntar cómo está",
    "conversation.smallTalk": "Intercambiar unas palabras",
    "conversation.leave": "Despedirte",
    "conversation.category.departure": "Fin de la conversación",
    "conversation.convince.persuasion": "Tranquilizarle [Persuasión {value}]",
    "conversation.convince.empathy": "Mostrar empatía [Empatía {value}]",
    "conversation.convince.deception": "Inventar una razón convincente [Engaño {value}]",
    "conversation.convince.intimidation": "Presionarle con una amenaza [Intimidación {value}]",
    "conversation.doNotInsist": "No insistir",
    "conversation.response.notInsist": "No insistes. Enfrente, los hombros se relajan un poco, y la pregunta se queda sin respuesta.",
    "conversation.response.bastion.guard": "Aprende las normas. Incluso las tontas; sobre todo esas. Se nota enseguida cuando alguien se las salta.",
    "conversation.response.bastion.medic": "No esperes a tener que arrastrarte hasta la enfermería. «Ya se pasará» es una frase, no un tratamiento.",
    "conversation.response.bastion.outside": "Los muros ayudan. No lo arreglan todo, ya lo habrás notado. Pero fuera... prefiero tener muros de los que quejarme.",
    "conversation.response.bastion.worker": "Trabajo y luego algo que comer. Lo demás intentamos encajarlo alrededor. No es un gran plan, ya lo sé.",
    "conversation.response.bastion.generic": "La gente mira lo que haces. Luego se forma una idea. Luego tarda una eternidad en cambiarla. Por suerte funciona en ambos sentidos.",
    "profession.unknown": "Desconocida",
    "profession.hunter": "Cazador",
    "profession.rondeRunner": "Corredor de Rondes",
    "profession.pharmacist": "Farmacéutico",
    "profession.artist": "Artista",
    "profession.smuggler": "Contrabandista",
    "profession.fence": "Perista",
    "profession.unemployed": "Desempleado",
    "profession.apprentice": "Aprendiz",
    "profession.child": "Niño",
    "conversation.mentor.category": "Formación",
    "conversation.mentor.friendlyReveal": "Baja un poco la voz. «Sobre {skill} podría enseñarte unas cosas. No todo de golpe. Pregúntame y vemos.»",
    "conversation.mentor.request": "¿Puede entrenarme?",
    "conversation.mentor.skillPrompt": "«Sí, pero ¿aprender qué? Dime por dónde empiezas.»",
    "conversation.mentor.skillChoice": "Pedir formación en {skill}",
    "conversation.mentor.pitchPrompt": "«Te escucho. ¿Por qué habría de dedicarle tiempo?»",
    "conversation.mentor.reason.money": "¿Por dinero?",
    "conversation.mentor.reason.learn": "Porque quiero aprender.",
    "conversation.mentor.reason.whyNot": "¿Por qué no?",
    "conversation.mentor.cancel": "Déjelo.",
    "conversation.mentor.offer.money": "«{cost} fichas. Así al menos sabemos de qué hablamos. Si te parece bien, empezamos.»",
    "conversation.mentor.offer.learn": "«Tener ganas es un comienzo. También tendrás que soportar equivocarte. {cost} fichas por la lección; ¿te va bien?»",
    "conversation.mentor.offer.whyNot": "«Por qué no... ¿Porque tengo otras cosas que hacer? En fin. {cost} fichas y te enseño.»",
    "conversation.mentor.offer.free": "«Guarda tus fichas. Pero si no entiendes, dilo. Fingir nos hace perder el tiempo a los dos.»",
    "conversation.mentor.take": "Aceptar — {cost} fichas — {minutes} min",
    "conversation.mentor.takeFree": "Aceptar — gratis — {minutes} min",
    "conversation.mentor.notNow": "Ahora no.",
    "conversation.mentor.refusal.busy": "«Ahora no. Acabaría enseñándolo deprisa y enfadándome porque no me sigues. Mala lección para todos.»",
    "conversation.mentor.refusal.unwell": "«Hoy no. Ya me cuesta mantener mis propias ideas en orden. Encima no quiero acabar enseñándote algo mal.»",
    "conversation.mentor.refusal.dislike": "«No. Prefiero decirlo ya que hacernos pasar un mal rato. Pregunta a otra persona.»",
    "conversation.mentor.refusal.moneyAltruist": "«Me hablas de fichas. Yo quiero saber si quieres aprender, no solo comprar mi tiempo. No, así no.»",
    "conversation.mentor.refusal.generic": "«No, esta vez no. Ya sé que no es lo que esperabas oír.»",
    "conversation.mentor.cancelled": "«De acuerdo. Lo dejamos aquí.»",
    "conversation.mentor.declined": "Pospones la lección. «Como quieras. Si te vuelven las ganas, ya sabes dónde encontrarme.»",
    "profession.guard": "Guardia",
    "profession.clerk": "Empleado de admisión",
    "profession.scout": "Explorador",
    "profession.scavenger": "Carroñero",
    "profession.driver": "Conductor de carro",
    "profession.medic": "Sanitario",
    "profession.orderly": "Auxiliar",
    "profession.patient": "Paciente",
    "profession.vendor": "Vendedor",
    "profession.courier": "Mensajero",
    "profession.priest": "Sacerdote",
    "profession.preacher": "Predicador",
    "profession.insectKeeper": "Criador de insectos",
    "profession.repairer": "Reparador de jaulas",
    "profession.myceliumWorker": "Trabajador del micelio",
    "profession.rondeCutter": "Cortador de Rondes",
    "profession.chemist": "Procesador",
    "profession.porter": "Porteador",
    "profession.storekeeper": "Almacenero",
    "profession.blacksmith": "Herrero",
    "profession.mechanic": "Mecánico",
    "profession.cook": "Cocinero",
    "profession.server": "Camarero",
    "profession.resident": "Residente",
    "profession.dealer": "Traficante",
    "profession.escort": "Acompañante",
    "profession.escort.male": "Acompañante",
    "profession.adviser": "Consejero del Consejo",
    "profession.secretary": "Secretario",
    "profession.caretaker": "Encargado",
    "profession.official": "Funcionario",
    "profession.servant": "Sirviente doméstico",
    "mood.sad": "triste",
    "mood.relaxed": "relajado",
    "mood.suffering": "dolorido",
    "mood.sick": "indispuesto",
    "mood.grieving": "de luto",
    "mood.distracted": "distraído",
    "mood.wary": "receloso",
    "mood.neutral": "tranquilo",
    "mood.watchful": "vigilante",
    "mood.impatient": "impaciente",
    "mood.tired": "cansado",
    "mood.anxious": "ansioso",
    "mood.busy": "ocupado",
    "mood.cheerful": "alegre",
    "mood.irritated": "irritado",
    "mood.focused": "concentrado",
    "mood.exhausted": "agotado",
    "mood.nervous": "nervioso",
    "mood.suspicious": "sospechoso",
    "mood.calm": "extrañamente tranquilo",
    "mood.proud": "seguro de sí mismo",
    "mood.bored": "aburrido",
    "mood.hurried": "con prisa",
    "npc.activity.working": "trabaja como {job}",
    "npc.activity.guardDuty": "vigila el barrio",
    "npc.activity.treatingPatients": "se mueve entre pacientes y mesas de tratamiento",
    "npc.activity.waitingTreatment": "espera a ser examinado",
    "npc.activity.recovering": "descansa bajo supervisión médica",
    "npc.activity.eating": "come una comida comunal",
    "npc.activity.sleeping": "duerme en casa",
    "npc.activity.resting": "descansa cerca de casa",
    "npc.activity.socialising": "pasa tiempo con otros residentes",
    "npc.activity.shopping": "mira lo que hay en los puestos",
    "npc.activity.listeningGossip": "se demora junto a un puesto y escucha los últimos rumores",
    "npc.activity.gossiping": "intercambia rumores con otros residentes",
    "npc.activity.sellingGoods": "vocea precios y atiende a los clientes",
    "npc.activity.preparingDeparture": "comprueba el equipo antes de abandonar el Bastión",
    "npc.activity.headingOutside": "espera a que se abra la puerta exterior",
    "npc.activity.outsideBastion": "está en algún lugar más allá de los muros",
    "npc.activity.returningFromOutside": "regresa de más allá de los muros",
    "npc.activity.unloadingExpedition": "descarga el equipo traído del exterior",
    "npc.activity.checkingGate": "vigila la puerta y el movimiento de las patrullas",
    "npc.activity.quietMeeting": "habla en voz baja con alguien cerca de la puerta",
    "npc.activity.visitingPatient": "vela junto a un familiar herido o enfermo",
    "npc.activity.accompanyingPatient": "permanece cerca de un paciente joven",
    "npc.activity.receivingNewArrival": "organiza las admisiones y dirige a los pacientes que esperan",
    "npc.activity.praying": "asiste a una reunión",
    "npc.activity.wandering": "camina sin un destino evidente",
    "npc.activity.apprenticeWork": "ayuda con tareas sencillas bajo supervisión",
    "npc.activity.playing": "juega cerca de casa",
    "npc.activity.learning": "participa en una lección comunitaria",
    "npc.age.child": "niño",
    "npc.age.adolescent": "adolescente",
    "npc.age.youngAdult": "adulto joven",
    "npc.age.adult": "adulto",
    "npc.age.olderAdult": "adulto mayor",
    "npc.sex.man": "hombre",
    "npc.sex.woman": "mujer",
    "npc.sex.person": "persona",
    "npc.sex.boy": "chico",
    "npc.sex.girl": "chica",
    "npc.sex.youngPerson": "persona joven",
    "npc.height.veryShort": "muy bajo",
    "npc.height.short": "bajo",
    "npc.height.average": "de estatura media",
    "npc.height.tall": "alto",
    "npc.height.veryTall": "muy alto",
    "npc.body.underweight": "demacrado",
    "npc.body.slim": "delgado",
    "npc.body.average": "de complexión media",
    "npc.body.plump": "regordete",
    "npc.body.heavy": "corpulento",
    "npc.hair.black": "negro",
    "npc.hair.darkBrown": "castaño oscuro",
    "npc.hair.brown": "castaño",
    "npc.hair.auburn": "castaño rojizo",
    "npc.hair.red": "rojo",
    "npc.hair.blond": "rubio",
    "npc.hair.grey": "gris",
    "npc.hair.white": "blanco",
    "npc.hairLength.shaved": "rapado",
    "npc.hairLength.veryShort": "muy corto",
    "npc.hairLength.short": "corto",
    "npc.hairLength.ears": "hasta las orejas",
    "npc.hairLength.shoulders": "hasta los hombros",
    "npc.hairLength.long": "largo",
    "npc.feature.none": "ningún rasgo distintivo visible de inmediato",
    "npc.feature.burnScar": "una vieja cicatriz de quemadura",
    "npc.feature.missingFinger": "un dedo amputado",
    "npc.feature.crookedNose": "una nariz torcida",
    "npc.feature.facialScar": "una cicatriz que cruza el rostro",
    "npc.feature.limp": "una cojera visible",
    "npc.feature.tattoo": "un tatuaje descolorido",
    "npc.feature.acidScars": "cicatrices irregulares de ácido",
    "npc.feature.damagedEar": "una oreja desgarrada",
    "npc.feature.birthmark": "una gran marca de nacimiento",
    "npc.description.known": "{age}; {height}, {build}. Pelo {hair} {hairLength}. Rasgo distintivo: {feature}.",
    "npc.description.unknown": "{person}, {height}, {build}, con pelo {hair} {hairLength}",
    "relation.stranger": "Desconocido",
    "relation.wary": "Receloso",
    "relation.disliked": "Antipatía",
    "relation.friend": "Amigo",
    "relation.closeFriend": "Amigo íntimo",
    "relation.enemy": "Enemigo",
    "relation.unknown": "Desconocida",
    "relation.acquaintance": "Conocido",
    "relation.neutral": "Neutral",
    "relation.friendly": "Amistosa",
    "relation.hostile": "Hostil",
    "people.ageGroup": "Edad",
    "people.physicalDescription": "Apariencia",
    "people.populationGenerated": "Esta persona vive en el Bastión. Seguramente volverás a cruzártela.",
    "people.title": "Personas presentes",
    "people.empty": "No hay nadie visible actualmente en esta zona.",
    "people.profession": "Profesión",
    "people.apparentState": "Estado aparente",
    "people.activity": "Actividad",
    "people.relation": "Relación",
    "people.available": "Disponible",
    "people.clickToTalk": "Haz clic para hablar",
    "people.unavailable": "No disponible",
    "people.unavailable.sleeping": "Duerme profundamente.",
    "people.unavailable.treatment": "Está recibiendo tratamiento.",
    "people.unavailable.medicalEmergency": "Atiende una urgencia médica.",
    "people.unavailable.urgentTask": "No tiene tiempo de detenerse ahora.",
    "people.unavailable.working": "Está trabajando y no puede parar.",
    "people.unavailable.guardDuty": "No puede abandonar la guardia actual.",
    "people.unavailable.unwell": "No se encuentra lo bastante bien para conversar.",
    "people.unavailable.unwilling": "No desea hablar contigo en este momento.",
    "people.talkAria": "Hablar con {name}",
    "conversation.category.workplace": "Trabajo",
    "npc.activity.debatingDoctrine": "discute doctrina con predicadores rivales",
    "npc.activity.leadingAssembly": "dirige la asamblea nocturna",
    "npc.activity.attendingAssembly": "asiste a la reunión de su culto",
    "npc.activity.secretAssembly": "ha desaparecido en una reunión nocturna secreta",
    "npc.activity.listeningPreachers": "escucha a predicadores rivales",
    "npc.activity.preachingSquare": "predica a los transeúntes en la plaza central",
    "npc.activity.visitingSick": "visita a los enfermos y habla en voz baja junto a sus camas",
    "npc.activity.privateMeeting": "mantiene una cita pastoral privada",
    "npc.activity.councilBusiness": "defiende un asunto doctrinal o administrativo ante el Consejo",
    "npc.activity.preparingProcession": "prepara los estandartes, los oradores y la ruta de una procesión",
    "npc.activity.blessingConvoy": "bendice un convoy antes de que se abra la puerta exterior",
    "npc.activity.accompanyingConvoy": "acompaña un convoy más allá de los muros del Bastión",
    "npc.activity.returningWithConvoy": "regresa con un convoy y atiende a sus supervivientes conmocionados",
    "npc.activity.clergyResting": "descansa en privado entre sus obligaciones religiosas",
    "marek.train.title": "La estación",
    "marek.train.person.unknown": "La persona mayor",
    "marek.train.firstIntro": "Una persona mayor se detiene a unos pasos de ti, con el abrigo mal abotonado. Mira a un lado, al otro y después a quienes pasan. Alguien pregunta: «¿Cómo te llamas?» La respuesta sale sin vacilar: «Marek.»",
    "marek.train.familiarIntro.0": "Reconoces a {name} casi de inmediato.",
    "marek.train.familiarIntro.1": "Ahí está {name} otra vez, mirando a su alrededor mientras los demás siguen con lo suyo.",
    "marek.train.familiarIntro.2": "Ahí está {name} de nuevo, en medio del paso, mirando las caras de quienes pasan.",
    "marek.train.familiarIntro.3": "Otra vez {name}. Ya te imaginas qué va a preguntar.",
    "marek.train.familiarIntro.4": "A estas alturas reconocerías esa figura encorvada desde lejos. {name}, claro.",
    "marek.train.familiarIntro.5": "Ves a {name}. Una vez más, parece estar buscando su estación.",
    "marek.train.familiarIntro.6": "Esta vez no necesitas preguntar cómo se llama: es {name}.",
    "marek.train.familiarIntro.7": "Te cruzas otra vez con {name}. Sigue con esa misma expresión terca, como si la estación fuera a aparecer a fuerza de buscarla.",
    "marek.train.scene.1": "{name} se detiene junto a la puerta del cuartel y pregunta a un guardia si la estación está detrás de la gran puerta exterior. El guardia no responde y aparta la vista. Marek te ve. «Tú lo sabes, ¿verdad? ¿Dónde está la estación?»",
    "marek.train.scene.2": "{name} pregunta a la gente que regresa de una expedición. «¿Qué convoy va hasta la estación? Necesito el tren, no un camión.» Le responden sin detenerse. Al final, Marek se vuelve hacia ti. «¿Conoces el camino?»",
    "marek.train.scene.3": "{name} está junto a la entrada de la enfermería preguntando a un auxiliar por los horarios de los trenes. Le dicen que no hay ninguno. Marek frunce el ceño y se vuelve hacia ti. «Entonces quizá tú sepas dónde está la estación.»",
    "marek.train.scene.4": "{name} va de puesto en puesto preguntando dónde se venden los billetes. Un vendedor le ordena que deje libre el mostrador. Marek se acerca a ti. «La estación. ¿Por qué calle se va?»",
    "marek.train.scene.5": "{name} observa a unos obreros mover cajas de larvas. El traqueteo metálico de las máquinas le arranca una sonrisa. «Un tren», murmura. Luego se dirige a ti: «La entrada de la estación, ¿por dónde queda?»",
    "marek.train.scene.6": "{name} ha detenido a dos obreros de las prensas para preguntar por dónde pasan los raíles de la fábrica de micelio. Se ríen sin responder. Marek te mira. «Ellos ya no se acuerdan. ¿Tú sí?»",
    "marek.train.scene.7": "{name} pregunta a un mozo si los almacenes eran antes la consigna de equipajes. El mozo le hace un gesto para que se aparte. Marek señala al fondo del distrito. «Los andenes tienen que estar por allí. ¿Verdad?»",
    "marek.train.scene.8": "{name} pregunta a un herrero si aquí reparan locomotoras. El herrero sonríe, pero la pregunta se repite, palabra por palabra. La sonrisa desaparece. Marek te ve. «¿Dónde reparan ahora los trenes?»",
    "marek.train.scene.9": "{name} ha acorralado a un camarero y le pregunta, por tercera vez, a qué hora sale el tren después de la cena. «Antes había un horario», insiste. Cuando el camarero por fin se escabulle, Marek se vuelve hacia ti. «Tú sí sabes dónde está la estación, ¿verdad?»",
    "marek.train.scene.10": "{name} se ha perdido entre los callejones y pregunta a los transeúntes cuál lleva a la estación. Casi nadie responde. Busca tu mirada. «¿Vives por aquí? Entonces tienes que saberlo.»",
    "marek.train.scene.11": "{name} intenta convencer a un empleado de que alguna oficina de la Casa del Consejo debe guardar los horarios ferroviarios. El empleado corta la conversación y le señala la salida. Marek se vuelve hacia ti. «Quizá pregunté en la oficina equivocada. ¿Dónde está la estación?»",
    "marek.train.scene.12": "{name} espera cerca de la Casa de las Asambleas y pregunta a los fieles si el último tren espera a que termine el sermón. «Eso no tiene sentido», murmura alguien. Marek te pregunta: «Todavía no se ha ido, ¿verdad?»",
    "marek.train.scene.13": "{name} pregunta a un sirviente del Distrito Alto qué avenida limpia lleva a la estación. El sirviente se niega a responder. Marek te mira con esperanza. «Pareces conocer el camino.»",
    "marek.train.choice.lie": "Mentir y darle una dirección falsa",
    "marek.train.choice.cruel": "Responder con dureza que no hay estación y decirle que deje de molestar a la gente",
    "marek.train.choice.leave": "Marcharse y dejarlo solo",
    "marek.train.choice.kind": "Explicarle con delicadeza que ya no hay estación",
    "marek.train.result.lie": "Señalas con seguridad una dirección al azar y añades dos cruces inventados. Marek te escucha con toda seriedad, te da las gracias y se marcha por allí. No sabes hasta dónde le llevará tu mentira.",
    "marek.train.result.cruel": "Cortas a Marek en seco. «No hay ninguna estación. Deja de molestar a todo el mundo con eso.» Marek baja la mirada. Nadie dice nada.",
    "marek.train.result.cruel.defended": "Le dices a Marek que deje de molestar a la gente. {defender} se pone en medio. «Vale, no hay estación. Pero ¿no ves que Marek ya no sabe adónde ir? ¿Eso te da derecho a tratar a alguien como una mierda?» Algunas personas se han parado a escuchar. Marek se aleja, pero las miradas siguen puestas en ti.",
    "marek.train.result.leave": "Sigues tu camino sin responder. Marek se queda allí, buscando entre los demás a alguien que quiera contestar.",
    "marek.train.result.kind": "Le explicas con calma a Marek que aquí ya no hay estación. Desapareció con el viejo mundo. Marek te mira un buen rato, asiente y se aleja sin rumbo.",
    "marek.train.result.kind.final": "Vuelves a explicarle a Marek, con calma, que no hay estación. Esta vez Marek no se marcha. Le tiemblan los labios y rompe a llorar. «Lo sé. Ya sé que no hay ninguna.» Se seca la cara con las dos manos. «Pero eso no es motivo para perder la esperanza.» Al principio las palabras salen a trompicones; luego los recuerdos se vuelven precisos: máquinas de acero más largas que casas, vagones llenos de desconocidos, ruedas que cruzaban países, silbidos que se oían desde muy lejos. Durante unos instantes, habla sin vacilar. «Tienes razón. Ya no hay estación.» Mira hacia la puerta del Bastión. «Entonces habrá que construir una.» Se marcha antes de que puedas preguntar cómo."
});

/* v0.4.0: small talk drawn from what the resident is living through (mourning, injury, debt, sanction, a city crisis, the night)
 * and from what they know of the player (what was done to them, favours owed, the player's work). */
setup.NPC.LIVED_LINES = setup.NPC.LIVED_LINES || {};
setup.NPC.LIVED_LINES.es = {
    "bereaved": [
        "«Perdona. Te escucho a medias.» Una pausa. «Esta semana enterramos a alguien. Todavía no sé dónde poner eso.»",
        "«Háblame de lo que sea. Mientras me haga pensar en otra cosa que en el sitio vacío de la mesa.»",
        "La mirada se queda en un punto detrás de tu hombro. «Todo el mundo me dice que se pasa. Tú no dices nada. Mejor.»"
    ],
    "bereavedClosed": [
        "«Hoy no. Hemos perdido a alguien.» La conversación termina ahí.",
        "«Llegas en mal momento. Muy malo.» No explica nada, pero tiene los ojos rojos."
    ],
    "injured": [
        "Una mueca al cambiar de apoyo. «No me hagas caso. Me tira al moverme, desde el otro día.»",
        "«¿Sabes qué es lo más caro aquí? No la herida. Los días que no puedes trabajar por culpa de ella.»",
        "«Me dicen que descanse. ¿Con qué? El descanso también se paga.»"
    ],
    "injuredClosed": [
        "«Me duele todo y no tengo ganas de charlar.»",
        "Una mano aprieta el vendaje. «Otro día.»"
    ],
    "indebted": [
        "«¿Conoces a alguien que preste sin pedir el doble? ¿No? Yo tampoco.»",
        "«Cuento. Todo el rato. Las fichas, los días, lo que queda. Hasta hablando contigo, cuento.»",
        "«Si alguien viene preguntando por mí, no me has visto.» Una sonrisa que no aguanta. «Es broma. A medias.»"
    ],
    "indebtedClosed": [
        "«Si es por dinero, no tengo. Lo debo, que no es lo mismo.»",
        "«Ya me busca bastante gente. No necesito a nadie más.»"
    ],
    "sanctioned": [
        "«Ya te habrás enterado. Se ha enterado todo el mundo.» Se encoge de hombros. «Por lo menos tú sigues viniendo a hablarme.»",
        "«Desde la sanción me miran de reojo. ¿Tú también, o todavía no?»"
    ],
    "sanctionedClosed": [
        "«Ve a hablar con alguien bien visto. Te ahorrarás problemas.»"
    ],
    "night": [
        "«¿Tú tampoco duermes?» Una mirada a los tejados. «De noche, el Bastión hace ruidos que de día no se oyen.»",
        "«A estas horas, o se trabaja o se huye de algo. ¿Lo tuyo qué es?»",
        "«Habla bajo. Las paredes son finas y los guardias se aburren.»"
    ],
    "nightClosed": [
        "«Es tarde. Lo que quieras puede esperar a mañana.»"
    ],
    "crisisClosed": [
        "«Con lo que está pasando ahora, no tengo la cabeza para charlas.»"
    ],
    "crisis_water": [
        "«¿Has visto la cola de la cisterna? Dos horas por el fondo de un cubo. Y encima nos dicen que no malgastemos.»",
        "«Anoche soñé con agua clara. Me desperté con la garganta de cartón.»"
    ],
    "crisis_fever": [
        "«¿Tú no toses? Mejor. Aléjate de la enfermería, faltan camas.»",
        "«Mi vecina lleva tres días con fiebre. Le dejamos agua delante de la puerta. Nadie entra.»"
    ],
    "crisis_cold": [
        "«Hace días que no sale el sol. Quemamos todo lo que arde, hasta lo que deberíamos guardar.»",
        "«¿Tú todavía sientes los dedos? Yo, ya no mucho.»"
    ],
    "crisis_riot": [
        "«¿Estabas fuera anoche? Rompían cosas por la zona de las raciones. Nadie sabe quién empezó; todos saben quién va a pagar.»",
        "«Cuidado con quién te escucha. Ahora mismo, una frase torcida y estás en el lado equivocado.»"
    ],
    "crisis_ashstorm": [
        "«Otra vez la boca llena de ceniza. ¿Cuántos días lleva el cielo así de gris?»",
        "«Tápate la cara antes de salir. Los que no tienen máscara escupen negro por la noche.»"
    ],
    "crisis_ironEater": [
        "«La forja está cerrada, ¿lo sabías? Esos bichos se comen el metal. Una herramienta cuesta ya lo de una semana.»",
        "«Vi un Come-Hierro en una bisagra. Mientras buscaba un palo, ya no quedaba bisagra.»"
    ],
    "crisis_locusts": [
        "«Las langostas se lo han llevado todo. ¿Has visto el precio de las raciones?»",
        "«Por la noche se las oye. Como papel arrugándose, por todas partes.»"
    ],
    "crisis_rondes": [
        "«Las prensas están cerradas por las Rondas. Sin micelio, a la enfermería le va a faltar de todo.»",
        "«Mi primo trabaja en las galerías. Dice que las Rondas royeron un puntal entero en una noche.»"
    ],
    "crisis_hornets": [
        "«Dos picaduras más esta mañana en la enfermería. Dicen que hay una casa llena de nidos.»",
        "«Si oyes un zumbido grave, corres. No discutes, corres.»"
    ],
    "crisis_vipers": [
        "«La manufactura de insectos está cerrada. Las víboras de hollín se comían la cría. ¿Y nosotros qué comemos?»",
        "«Mira dónde pisas. En el hollín, una víbora no se ve.»"
    ],
    "crisis_weavers": [
        "«Los almacenes están cerrados, llenos de telarañas grises. Los Tejedores lo han cubierto todo.»",
        "«¿Has visto las telas de los almacenes? Parece que alguien ha envuelto el barrio para tirarlo.»"
    ],
    "you_kind": [
        "«¿Sabes? El otro día…» Un gesto vago. «Todavía lo pienso. Aquí la gente no hace eso. Tú sí.»",
        "«Guardé lo que me diste. Bueno, no todo. Lo demás me lo comí.» Una sonrisa. «Pero pensé en ti mientras comía.»"
    ],
    "you_affection": [
        "La mirada se queda un poco más de lo necesario. «Me preguntaba si volverías a pasar. Pues nada. Aquí estás.»",
        "«Hablamos de cualquier cosa, pero yo pienso en la otra vez. ¿Tú también, o solo yo?»"
    ],
    "you_friend": [
        "«¿Te acuerdas de tu chiste del otro día? Lo conté en el trabajo. Nadie se rio. Lo contaré mal.»",
        "«Contigo por lo menos puedo decir cualquier tontería. Descansa.»"
    ],
    "you_humiliated": [
        "«¿Tienes la cara de venir a darme conversación después de lo que me dijiste delante de todos?» La voz sigue baja, y eso es peor.",
        "«Te hablo por educación. No porque lo haya olvidado.»"
    ],
    "you_humiliatedClosed": [
        "«¿Después de lo que me soltaste el otro día? Ni hablar.»"
    ],
    "you_feared": [
        "Un paso atrás, casi sin querer. «Yo… sí. Podemos hablar. Mientras te quedes ahí.»",
        "Los ojos buscan la salida antes de volver a ti. «¿Qué quieres ahora? Yo no te he hecho nada.»"
    ],
    "you_fearedClosed": [
        "«Déjame en paz. Por favor.» El «por favor» le cuesta, se nota."
    ],
    "you_cheated": [
        "«¿Quieres charlar? Vale. Pero no suelto la bolsa. Ya entiendes por qué.»",
        "«Dicen que eres buena gente. Yo sé lo que me faltaba en los bolsillos el otro día.»"
    ],
    "you_cheatedClosed": [
        "«No hablo con quien me ha robado. Ni para saludar.»"
    ],
    "owesYou": [
        "«No olvido que te debo una. El día que lo necesites, vienes a buscarme.»",
        "«Hasta que no te devuelva el favor, no me quedo en paz. Dime si puedo hacer algo.»"
    ],
    "youOwe": [
        "«Por cierto…» El tono sigue ligero; los ojos no. «¿Te acuerdas de que me debes algo? Lo digo por decir.»",
        "«Charlamos y charlamos. Pero sigo esperando que me devuelvas lo que te adelanté.»"
    ],
    "job_guard": [
        "«Con el uniforme, la gente no te habla igual. ¿Te habías dado cuenta?»",
        "«Dime, en el cuartel, ¿sabéis quién roba las raciones o hacéis como que no?»"
    ],
    "job_inspector": [
        "«Un inspector del Consejo dando conversación. ¿Me tengo que preocupar o de verdad es solo hablar?»",
        "«¿Apuntas todo lo que digo? ¿No? Lástima. Por una vez que tenía cosas que contar.»"
    ],
    "job_infirmary": [
        "«¿Trabajas en la enfermería? Entonces dime con franqueza: esta tos, ¿es grave o no?»",
        "«Mi hermana dice que fuisteis amables con ella en la enfermería. Dale las gracias de mi parte a quien la atendió.»"
    ],
    "job_forge": [
        "«Hueles a metal caliente. Y se nota, hablas más alto que los demás. La forja deja sordo a cualquiera.»",
        "«Si tengo una hoja que enderezar, ¿puedo pasarme a verte? Barato, eh.»"
    ],
    "job_market": [
        "«Tú, en el mercado, sabes cuándo van a subir los precios antes que nadie. Venga, dímelo.»",
        "«La semana pasada me vendiste una cosa. Aguantó. Me sorprendió.»"
    ],
    "job_courier": [
        "«¿Sigues corriendo por todo el Bastión? Algo oirás en las puertas.»",
        "«Si llevas una carta para alguien que conozco, ¿me dirás qué pone? No, claro.»"
    ],
    "job_restaurant": [
        "«¿Eres tú quien hace la sopa en el comedor? Entonces es a ti a quien me tengo que quejar.»",
        "«La sopa de ayer estaba buena. No sé si fuiste tú, pero te lo digo igual.»"
    ],
    "job_insect": [
        "«¿Trabajas con los insectos? ¿No te da asco, a la larga? Yo no podría.»",
        "«Traes encima el olor de la manufactura. Da igual. Aquí todo el mundo huele a algo.»"
    ],
    "job_mycelium": [
        "«¿En las prensas? Cuidado con las manos. Conocí a uno de allí. Le faltan dos dedos.»",
        "«¿Es verdad que el micelio se te mete en la piel? Algo de color tienes.»"
    ],
    "job_warehouse": [
        "«En los almacenes sabéis lo que queda de verdad en las reservas. ¿Aguantará el invierno?»",
        "«Dicen que en tu trabajo desaparecen cajas. Tú no ves nada, me imagino.»"
    ],
    "job_none": [
        "«¿Sigues sin trabajo? Yo que tú probaría en el cuartel. Cogen a cualquiera.»",
        "«¿Sigues buscando sitio? Ya llegará. Aquí los sitios se quedan libres. No siempre por buenas razones.»"
    ],
    "you_kindClosed": [
        "«Por lo del otro día. Gracias.» La palabra sale con esfuerzo, y es todo lo que vas a sacar."
    ],
    "you_affectionClosed": [
        "«Aquí no. Delante de todos, no.»"
    ],
    "you_friendClosed": [
        "«Hoy no estoy para risas. Ni contigo.»"
    ],
    "owesYouClosed": [
        "«Te debo una, ya lo sé. No hace falta que me lo recuerdes.»"
    ],
    "youOweClosed": [
        "«¿Vienes a charlar? Primero devuélveme lo que me debes.»"
    ]
};

/* v0.4.0: one follow-up question on what the resident just brought up: [label, answer, answer without a known name]. */
setup.NPC.LIVED_FOLLOWUPS = setup.NPC.LIVED_FOLLOWUPS || {};
setup.NPC.LIVED_FOLLOWUPS.es = {
    "bereaved": [
        "Preguntar a quién ha perdido",
        "«{dead}.» Una pausa. «Cenábamos juntos. Ahora como de pie, para no ver la silla.»",
        "«A alguien cercano. Todavía no he dicho el nombre en voz alta. Hoy no.»"
    ],
    "injured": [
        "Preguntar cómo pasó",
        "«En el trabajo. Un segundo de despiste, y ya está. Lo peor es que me descontaron el día.»"
    ],
    "indebted": [
        "Preguntar a quién le debe dinero",
        "«A {creditor}. {amount} fichas. Dicho así parece poco. Búscalas tú.»",
        "«¿A quién? A demasiada gente. Déjalo.»"
    ],
    "sanctioned": [
        "Preguntar de qué le acusan",
        "«¿Oficialmente? Una falta. En realidad, le dije que no a alguien acostumbrado a oír que sí.»"
    ],
    "crisis": [
        "Preguntar qué más se dice",
        "«Dicen que va a durar. Dicen que el Consejo lo sabía. Dicen muchas cosas. Yo hago reservas.»"
    ],
    "night": [
        "Preguntar qué no le deja dormir",
        "«Las cuentas. Siempre las cuentas. Y un ruido en la pared que nadie más oye.»"
    ],
    "apology": [
        "Pedir perdón",
        "«Una disculpa.» Una mirada larga. «La acepto. No te perdono por eso. Pero la acepto.»"
    ],
    "thanks": [
        "Decir que a ti también te alegró",
        "«Entonces ya somos dos.» Una sonrisa, rápida, pero de verdad."
    ],
    "release": [
        "Decir que no te debe nada",
        "«¿Nada?» Un silencio sorprendido. «Aquí nadie me había dicho eso nunca. Por eso no lo voy a olvidar.»"
    ],
    "promise": [
        "Prometer que se lo devolverás pronto",
        "«Pronto.» Repite la palabra despacio. «Apuntado. Yo también sé contar días.»"
    ]
};
setup.translations.es["conversation.category.followUp"] = "Seguir el hilo";

/* v0.4.0: verbal habits, see 40b-npc-speech-tics.js. */
setup.NPC.SPEECH_TICS = setup.NPC.SPEECH_TICS || {};
setup.NPC.SPEECH_TICS.es = {
    "swearer": [
        "Joder. ",
        "Mierda. ",
        "Me cago en la ceniza. "
    ],
    "elder": [
        "Escúchame bien. ",
        "Te voy a decir una cosa. "
    ],
    "child": [
        " Un pie rasca el polvo.",
        " Las manos siguen hundidas en los bolsillos."
    ],
    "cynic": [
        " Eso sí, en el cementerio nadie se queja.",
        " Bah. Todos vamos a palmarla. Pero hoy no.",
        " En fin. Podría ser peor. Podríamos estar en el Consejo."
    ],
    "seeker": [
        " ¿Ves?",
        " En fin, ya me entiendes."
    ],
    "suspicious": [
        " ¿Por qué lo preguntas?",
        " ¿Quién quiere saberlo, exactamente?"
    ],
    "counter": [
        "Unos dedos cuentan algo sobre el borde más cercano. ",
        "Primero, un vistazo a una libreta. "
    ],
    "nervous": [
        " Le sigue una risita nerviosa.",
        " La mirada se escapa hacia la puerta y vuelve."
    ],
    "sigher": [
        "Primero, un suspiro. ",
        "Un largo resoplido por la nariz. "
    ]
};
