"use strict";

/* Social Dialogue — ES. */

setup.SocialActions = setup.SocialActions || {};
setup.SocialActions.LINES = setup.SocialActions.LINES || {};

setup.SocialActions.LINES.es = {
    giftToolWelcomed: [
        "«Te has acordado de mi trabajo». Se queda mirando la herramienta y luego te busca con los ojos. «Eso vale más de lo que imaginas. Gracias».",
        "Prueba su peso, el equilibrio y el agarre. «Ah, sí. A esto sabré sacarle partido». Sonríe sin disimulo.",
        "«Me conoces mejor que algunos de mis compañeros». Guarda la herramienta con una risa de auténtica alegría.",
        "«¿Para mí?» Tras un segundo de sorpresa, la recibe con cuidado. «La voy a usar. Y recordaré quién me la dio».",
        "Examina cada defecto del regalo. «No es nueva, pero aguanta. Eso es lo importante». Sonríe con timidez. «Gracias»."
    ],
    giftToolPuzzled: [
        "«¿Me regalas {gift}?» Mira el objeto, luego tu cara. «Vaya... no me lo esperaba». Acepta la herramienta con educado desconcierto.",
        "Da vueltas a la herramienta entre las manos. «Espera. ¿Tú qué crees que hago todo el día?» Termina sonriendo y se la queda.",
        "Un largo silencio. «No sé muy bien qué hacer con esto, pero... gracias, supongo». Lo guarda sin mucho entusiasmo.",
        "«Podría servirle a alguien. A otra persona, sobre todo». Un poco de ironía, un encogimiento de hombros y acepta el regalo.",
        "Levanta tanto las cejas que casi te arrepientes de la idea. «Bueno. Intentaré encontrarle algún uso»."
    ],
    giftToolRejected: [
        "«¿Por quién me tomas?» Te devuelve la herramienta. «Quédatela».",
        "Mira el regalo como si fuera una broma de mal gusto. «¿Me has visto hacer ese oficio alguna vez? ¿No? Entonces, ¿a qué viene esto?» No lo acepta.",
        "«¿Y qué se supone que haga yo con eso?» La voz se endurece. «No. No lo quiero».",
        "«Gracias, pero no. No voy a cargar con eso solo por hacerte un favor». Rechaza el regalo.",
        "Aprieta la mandíbula. «Si esto es una broma, no me hace ninguna gracia». No acepta la herramienta."
    ],
    giftExcellent: [
        "\"Espera. ¿Esto es para mí? ¿De verdad?\" El regalo queda un momento entre los dos; luego lo recoge con ambas manos.",
        "Acepta el regalo. \"Yo... Gracias.\" Sigue mirándolo cuando ya no encuentra qué más decir.",
        "\"Vaya. Me has estropeado el discurso de que aquí nadie regala nada.\" Acepta el regalo sin molestarse en disimular la sonrisa.",
        "\"No podías haber elegido mejor momento. Gracias, de verdad.\" Cierra los dedos sobre el regalo y vuelve a mirarte.",
        "\"¿Seguro?\" Vuelve a preguntarlo mientras acepta el regalo. \"Está bien. Lo cuidaré.\""
    ],
    giftGood: [
        "\"Gracias. Me va a venir bien.\" Acepta el regalo sin discutir.",
        "Recoge el regalo y asiente apenas. \"Qué detalle que te hayas acordado.\"",
        "\"¿Un regalo? ¿Sin rellenar papeles? Vamos mejorando.\" La sonrisa acompaña un agradecimiento sincero.",
        "\"¡Oh, gracias!\" Acepta el regalo, lo mira y lo sostiene contra el pecho mientras te sonríe.",
        "\"¿Y tú no lo necesitas?\" Vacila antes de aceptar. \"Gracias.\""
    ],
    giftNeutral: [
        "\"Gracias.\" Guarda el regalo. Esperas alguna otra reacción, pero no llega.",
        "Un breve gesto con la cabeza y acepta el regalo. Luego nada: está claro que espera que cambies de tema.",
        "\"Bueno. Ahora tengo esto.\" Guarda el regalo con sus cosas, sin más comentarios.",
        "\"Me lo quedo. Gracias.\" Lo guarda y da el asunto por cerrado."
    ],
    giftRejected: [
        "\"No. Quédatelo.\" El regalo sigue en tus manos.",
        "Levanta una mano antes de que puedas entregarle el regalo. \"Prefiero no aceptarlo.\"",
        "\"¿Y luego qué te debo? No. Quédatelo.\" El regalo no cambia de manos.",
        "\"No lo quiero.\" Empuja el regalo de vuelta hacia ti.",
        "Mira el regalo y luego tu cara. \"No. No sé por qué haces esto.\" No acepta nada."
    ],
    complimentGood: [
        "\"¿Tú crees? Gracias.\" La sonrisa llega justo cuando ibas a cambiar de tema.",
        "\"Ah.\" Aparta la mirada un instante. \"Gracias.\"",
        "\"Para, que me vas a volver insoportable.\" La risa dice más bien: sigue.",
        "\"Se agradece oírlo.\" Los hombros le bajan un poco, como a quien deja en el suelo una bolsa pesada.",
        "\"¿No lo dices solo por quedar bien?\" Luego una sonrisa que intenta esconder, sin conseguirlo."
    ],
    complimentBad: [
        "\"Ya.\" El cumplido no llega más lejos.",
        "Te mira de reojo. \"¿Podemos hablar de otra cosa?\"",
        "\"Eso es el calentamiento. ¿Y ahora qué me vas a pedir?\"",
        "\"Eso suena falso.\" Te mira como buscando dónde está la trampa."
    ],
    friendlyGood: [
        "Te devuelve el saludo. \"Hola.\" Esta vez no parece que molestes.",
        "Un pequeño gesto de vuelta, discreto, pero sin duda dirigido a ti.",
        "\"Vaya, un gesto amable. ¿Seguro que era para mí?\" La sonrisa te dice que no te lo tomes en serio.",
        "Te devuelve el gesto con una sonrisa. \"Se agradece. De verdad.\"",
        "Tu gesto le pilla por sorpresa. Luego relaja los hombros y te devuelve el saludo."
    ],
    friendlyBad: [
        "Tu gesto no recibe respuesta. Lo ha visto perfectamente.",
        "Un paso atrás basta para frenarte. \"Ahora no.\"",
        "\"¿Ya estamos en ese punto? Debo de haberme perdido algo.\" No te devuelve el gesto.",
        "\"Eso no.\" Corta el gesto de raíz."
    ],
    hugGood: [
        "Te devuelve el abrazo, breve. Al soltarte, una mano se queda en tu hombro un segundo más.",
        "Un leve asentimiento te permite acercarte. El abrazo es torpe, pero te lo devuelve.",
        "\"Cuidado, que tengo una reputación.\" Aun así te devuelve el abrazo, y no a medias.",
        "\"Ven aquí.\" Los brazos se cierran a tu alrededor y aprietan un buen rato."
    ],
    hugBad: [
        "\"No, eso no.\" Te detienes antes de tocarle.",
        "Los brazos se quedan pegados al cuerpo. Un paso atrás, y asunto zanjado.",
        "\"Vamos a dejar un poco de aire entre nosotros, ¿vale?\" Y medio paso atrás, para que quede claro.",
        "Todo su cuerpo se tensa y retrocede. \"No quiero. Por favor.\" No vuelves a acercar las manos."
    ],
    flirtGood: [
        "\"Ah, ¿vamos por ahí?\" Se demora mirándote. Esta vez la sonrisa no deja mucho que adivinar.",
        "\"No pensaba que tú...\" La frase termina en una sonrisa, sin apartar la mirada.",
        "\"Sutilísimo. A ver, repítelo.\" Su sonrisa te invita a reír.",
        "\"Tú también me gustas.\" Lo dice sin rodeos, con las mejillas algo más rojas."
    ],
    flirtBad: [
        "\"No. Prefiero dejarlo aquí.\" La sonrisa que esperabas no llega.",
        "Aparta la mirada. \"Lo he entendido. Y no.\"",
        "\"Lo has intentado. Ahora podemos pasar a otra cosa.\"",
        "\"No me interesa.\" No levanta la voz, pero la negativa es clara."
    ],
    dateGood: [
        "\"Sí.\" Ni siquiera habías terminado la frase. \"Me gustaría volver a verte.\"",
        "\"¿A solas?\" Pasa un segundo. \"Sí. Me gustaría.\"",
        "\"Por una vez me proponen algo que no es una tarea. Sí.\"",
        "La sonrisa llega antes que las palabras. \"Esperaba que lo preguntaras.\""
    ],
    dateBad: [
        "\"No, gracias.\" Ni una excusa amable, ni un 'quizá otro día'.",
        "\"Prefiero que no.\" Baja la voz, pero la respuesta no cambia.",
        "\"Voy a ahorrarnos las malas excusas: no.\"",
        "\"Gracias por preguntar. Pero no me apetece.\" Una pausa, lo justo para que lo asimiles."
    ],
    kissGood: [
        "\"Sí.\" Se acerca y te besa. Al separaros se le escapa una sonrisa.",
        "Un sí casi susurrado. El beso es breve y ninguno sabe muy bien qué decir después.",
        "\"¿Vas a seguir preguntando?\" Tras ese sí disfrazado, se acerca a besarte.",
        "La respuesta es sí, y el beso no tiene prisa. Después seguís cerca, sin necesidad de hablar enseguida."
    ],
    kissBad: [
        "\"No.\" Retrocede. No habrá beso.",
        "Aparta la cara. \"No quiero.\" Te detienes.",
        "\"No te acerques.\" Mantienes la distancia.",
        "\"No, por favor.\" La negativa es suave, no dudosa. No insistes."
    ],
    jokeGreat: [
        "Se ríe tan pronto que se pierde tu última frase. \"Espera, espera...\" No puede acabar sin volver a reírse.",
        "Se tapa la boca, demasiado tarde para ocultar la risa. La mirada te pide que no te aproveches.",
        "\"Qué tontería.\" El ataque de risa que viene después no ayuda mucho. \"De verdad, qué tontería.\"",
        "\"¡Ay, no!\" Se ríe, para, y vuelve a empezar cuando se cruzan vuestras miradas."
    ],
    jokeMild: [
        "Una risita y un gesto de cabeza: esa ha funcionado.",
        "La comisura de la boca tiembla. Tarda un segundo en atreverse a mirarte otra vez.",
        "\"Vale. Esa te la concedo.\" Con un resoplido que casi pasa por risa.",
        "\"No está mal.\" La sonrisa dura un poco más que la broma."
    ],
    jokeFlat: [
        "Has terminado. Al otro lado, sigue esperando la parte graciosa.",
        "\"Ah.\" Nada más. La conversación busca otro camino con cuidado.",
        "\"¿Ya había acabado?\" Parece una pregunta sincera, lo cual no ayuda.",
        "Una sonrisa educada sale a tu rescate, pero no una risa."
    ],
    jokeHurt: [
        "\"No me hace gracia.\" Le cambia la voz. Explicar la broma no va a conseguir que se ría.",
        "Se le borra la sonrisa. \"Déjalo.\" Y aparta la mirada.",
        "\"¿Y se supone que tengo que reírme?\" Te sostiene la mirada para que entiendas la pregunta.",
        "Intenta sonreír y lo deja. \"No. Por favor, eso no.\""
    ],
    badJokeDismissed: [
        "Te ha oído, eso seguro: la mirada que te devuelve es fría. Luego retoma lo que estaba haciendo, sin ti.",
        "\"Si eso es todo...\" Un cuarto de giro, y te quedas mirando un hombro.",
        "\"Te habrá costado pensarla, ¿eh?\" No mueve ni un músculo de la cara.",
        "\"¿Ya?\" Su mirada no invita a seguir."
    ],
    badJokeOffended: [
        "\"¿Me estás tomando el pelo?\" Ya es tarde para decir que era broma.",
        "Enfrente, todo se queda inmóvil. Luego, muy bajo: \"¿De verdad hacía falta?\"",
        "\"No lo repitas.\" Separa cada palabra.",
        "\"Para ti es fácil reírte.\" La voz le tiembla un poco al final."
    ],
    insult: [
        "Aprieta la mandíbula. \"Vale. Así que eso piensas.\"",
        "Empieza a responder y se calla. La mirada se va a otra parte, pero las palabras se han quedado.",
        "\"¿Siempre hablas así o es un esfuerzo especial para mí?\" La sonrisa no le llega a los ojos.",
        "\"Vete a la mierda.\" Ni se molesta en buscar una respuesta mejor."
    ],
    spit: [
        "Se pasa la manga despacio por la mejilla. Cuando vuelve a levantar la vista, ya no hay nada que decir.",
        "Retrocede y se limpia el escupitajo con la mano. No te dedica una palabra más.",
        "\"Lárgate.\" Se limpia el escupitajo sin quitarte los ojos de encima ni un segundo.",
        "El primer gesto es protegerse la cara, demasiado tarde. Luego un paso al lado, y ni una palabra más para ti."
    ],
    intimidateSuccess: [
        "\"Vale. De acuerdo. ¿Qué quieres?\" La voz ha perdido fuerza, no hostilidad.",
        "Baja la mirada un instante. \"Entendido.\" Espera tu exigencia.",
        "\"No hace falta que sigas. Di lo que quieres.\" La voz aguanta. Las manos, menos.",
        "\"Espera. No lo hagas.\" Ahora habla más deprisa. \"Podemos arreglarlo.\""
    ],
    intimidateFailure: [
        "\"¿Se supone que eso debe asustarme?\" No retrocede.",
        "Tarda en responder. \"No.\" Te queda todo el discurso y ningún resultado.",
        "\"¿Te escuchas cuando hablas?\" La amenaza acaba de volverse vergonzosa.",
        "\"Inténtalo.\" No aparta la mirada. No has conseguido que ceda."
    ],
    extortSuccess: [
        "Te entrega {amount} fichas. \"Toma.\" Retira la mano enseguida.",
        "{amount} fichas, contadas una a una sin decir palabra. La última se queda un instante entre dos dedos antes de caer con las demás en tu mano.",
        "\"Tómalo. Y déjame en paz.\" {amount} fichas, y una mirada que tardarás en olvidar.",
        "\"¿Con esto basta?\" Te tiende las {amount} fichas antes de que respondas."
    ],
    extortFailure: [
        "\"No.\" Te deja esperar un momento, para que quede claro. \"Sigue siendo no.\"",
        "Mantiene las manos lejos de los bolsillos. \"No vas a sacar nada.\"",
        "\"¿Es una exigencia o un chiste? En ambos casos, no.\"",
        "\"Busca las fichas en otra parte.\" Nadie abre la mano para ti."
    ],
    scamSuccess: [
        "\"Vale, te creo.\" Las {amount} fichas pasan a tu mano. No sigue ninguna acusación.",
        "Vuelve a contar sus fichas y te entrega {amount}. \"¿Era lo acordado?\" Tu historia sigue en pie.",
        "\"De acuerdo. {amount} fichas.\" Te paga y luego asiente mientras terminas tu explicación. Ha funcionado.",
        "\"Voy a confiar en ti.\" Cuenta las {amount} fichas dos veces antes de ponértelas en la mano. No las suficientes."
    ],
    scamFailure: [
        "\"Espera. Hace un momento decías otra cosa.\" Te falta una explicación que se sostenga.",
        "\"No. No te creo.\" Lo dice en voz baja. Las fichas no se mueven.",
        "\"Bonita historia. Prueba con alguien que no escuche.\"",
        "\"¿Por quién me tomas?\" La voz sube, y tu explicación se ahoga en ella."
    ],
    rumorSuccess: [
        "Sueltas la historia como un detalle sin importancia. Te devuelven una pregunta. Luego otra. Ha encontrado oyentes.",
        "No hace falta alzar la voz. Se acercan para oírte; tu historia empieza a circular.",
        "\"Yo no digo nada.\" Pero has dicho bastante. La historia se va sin pedirte permiso.",
        "Te piden que lo repitas, no que lo pruebes. Basta con esa diferencia para que arranque el rumor."
    ],
    rumorFailure: [
        "\"¿De dónde has sacado eso?\" Abres la boca y no sale nada creíble. La historia muere ahí.",
        "Apartan la mirada antes de que termines. La historia se queda contigo.",
        "\"¿Y tú te lo crees?\" Nadie te facilita el resto.",
        "Insistes en el detalle que debía convencerles. Solo provoca preguntas que no sabes responder."
    ],
    pickpocketTokens: [
        "Tus dedos vuelven con {amount} fichas. Cierras la mano antes de que tintineen. Nadie parece haberlo notado.",
        "{amount} fichas cambian de bolsillo mientras la atención está en otra parte. Tu víctima sigue como si nada.",
        "Palpas el borde de las fichas, coges {amount} y retiras la mano. Nadie grita detrás de ti.",
        "{amount} fichas al fondo del bolsillo. Ahora son tuyas, y tu mano sale como si no hubiera hecho nada."
    ],
    pickpocketItem: [
        "Tus dedos encuentran {item}, que se desliza a tu bolsillo sin atraer ninguna mirada.",
        "Con discreción, pasas {item} a tus cosas. Ni un giro de cabeza.",
        "Sacas {item} con cuidado. Nadie mueve una ceja.",
        "Un instante de distracción basta para coger {item}. Después tu mano vuelve a un sitio inocente."
    ],
    pickpocketEmpty: [
        "Nada. Tu mano sale tan pobre como entró, sin que nadie la note.",
        "Tela, una costura, nada que coger. Retiras la mano antes de tentar más a la suerte.",
        "El bolsillo no te da nada. Al menos nadie reacciona.",
        "Buscas demasiado rato para no encontrar nada. Aun así, sacas la mano sin incidentes."
    ],
    pickpocketFailure: [
        "Una mano te agarra la muñeca. \"¿Qué buscabas?\" No parece esperar una respuesta.",
        "Se da la vuelta en el peor momento. Su mirada baja hasta tu mano. \"Fuera.\"",
        "\"Ese no es tu bolsillo.\" De pronto tu mano no sabe dónde meterse. Te da la espalda.",
        "\"Quita la mano. Ahora.\" Después de eso, no queda nada que decir."
    ],
    npcGift: [
        "\"Toma. Para ti.\" Recibes {gift}. La mano no suelta hasta estar segura de que lo tienes bien agarrado.",
        "Te pasa {gift}, casi a escondidas. \"No es gran cosa.\" Mira hacia otro lado mientras lo aceptas.",
        "\"No vayas diciendo por ahí que me estoy ablandando.\" Recibes {gift}, en mitad del paso, a la vista de todos.",
        "\"A lo mejor te viene bien.\" Te entrega {gift} y esperas el precio. No llega."
    ],
    npcGiftEmpty: [
        "\"Me gustaría darte algo. Ahora mismo no tengo nada que me sobre.\" Abre las manos, vacías, a modo de disculpa.",
        "Una mano busca en un bolsillo, luego en el otro, y se detiene. \"Esta vez no. Perdona.\"",
        "\"Te regalaría mis bolsillos vacíos, pero los estoy usando.\" Es todo lo que te llevas hoy: una broma.",
        "\"Me habría gustado echarte una mano. Hoy no puedo.\" Se nota que le cuesta decirlo."
    ],
    npcRacket: [
        "\"{amount} fichas. Así seguimos llevándonos bien.\" La sonrisa espera tu respuesta.",
        "Baja la voz. \"Vas a darme {amount} fichas. No hace falta hacer ruido.\"",
        "\"Lo llamamos contribución. {amount} fichas. Suena mejor, ¿no crees?\"",
        "\"{amount} fichas. Ahora.\" Una mano tendida, con la palma hacia arriba, que no piensa retirarse."
    ],
    npcScam: [
        "\"Con este permiso te complicarías menos la vida. {amount} fichas.\" Gira la pieza estampada entre los dedos.",
        "\"Tengo esto, si te interesa.\" Te enseña un permiso sujetándolo por el borde. \"{amount} fichas. Nada más.\"",
        "\"{amount} fichas para que te dejen en paz. La burocracia es maravillosa.\" Te pasa el supuesto permiso por delante de la nariz.",
        "Presenta el permiso sin preámbulos. \"{amount} fichas. ¿Lo quieres o no?\""
    ],
    npcIntimidation: [
        "\"Ten cuidado con cómo me hablas.\" El consejo tiene todo el aspecto de una amenaza.",
        "Se acerca sin alzar la voz. \"Tú y yo vamos a entendernos.\"",
        "\"Me encanta la gente que tiene respuesta para todo. Aprende rápido a callarse.\" La sonrisa no llega a los ojos.",
        "\"No me busques.\" Se queda demasiado cerca para ser un simple comentario."
    ],
    npcRumor: [
        "\"¿Sabes lo que se dice de ti?\" Una pausa. Está claro que disfruta haciéndote esperar.",
        "\"Hay una historia circulando. Podría repetirla.\" Lo dice con amabilidad, como quien habla del tiempo.",
        "\"La verdad le importa sobre todo a quien sale en la historia. Los demás disfrutan del cuento.\"",
        "\"Puedo darte muy mala fama, ¿sabes? Y no me lo voy a pensar mucho.\""
    ],
    npcRacketPaid: [
        "Entregas {amount} fichas. Las cuenta delante de ti antes de guardarlas.",
        "Se lleva las {amount} fichas sin dar las gracias. Luego por fin se aparta, lo justo para que puedas respirar.",
        "\"¿Ves? Cuando quieres, puedes.\" Tus {amount} fichas desaparecen. Te da una palmadita en el hombro, como a un perro obediente.",
        "\"Bien.\" Se guarda las {amount} fichas. Cesa la exigencia, no la mirada."
    ],
    npcRacketRefused: [
        "Te niegas. Una mirada larga y luego la mano baja. Por hoy.",
        "Tu negativa se queda un rato entre los dos. Al final la mano baja. \"Ya hablaremos.\"",
        "\"Como quieras.\" La sonrisa ha desaparecido. No has pagado nada.",
        "\"Bueno.\" La palabra restalla. \"Otra vez será.\" Te quedas con tus fichas."
    ],
    npcCounterSuccess: [
        "Le devuelves la amenaza. Algo vacila en su mirada y da un paso atrás.",
        "Tu respuesta lo corta en seco. Una mirada de reojo y se aparta para dejarte sitio.",
        "\"Era una forma de hablar.\" La explicación llega después del retroceso.",
        "\"Déjalo.\" Pero te mira como quien se está aprendiendo tu cara."
    ],
    npcCounterFailure: [
        "Amenazas a tu vez. Te deja terminar, con cara de aburrirse un poco más a cada palabra.",
        "Tu contraamenaza recibe una larga mirada. No sigue ningún paso atrás.",
        "\"¿Eso es todo?\" Ahora necesitarías una amenaza mejor, y ambos lo sabéis.",
        "\"Baja la voz. ¿A quién crees que impresionas así?\" No cede ni un centímetro."
    ],
    npcScamAccepted: [
        "Pagas {amount} fichas y recibes la pieza estampada. De cerca, el supuesto permiso no vale nada.",
        "Las {amount} fichas salen de tu mano. Basta mirar el permiso de cerca para entenderlo: un trozo de metal sin valor.",
        "{amount} fichas para aprender que un sello no convierte algo en oficial. Te quedas con el permiso falso.",
        "Tus {amount} fichas desaparecen en un abrir y cerrar de ojos. Solo entonces miras lo que te han dado: una pieza sin valor que no autoriza nada."
    ],
    npcScamInspectSuccess: [
        "Señalas lo que falla en el sello. Retira la pieza antes de que termines.",
        "Por fin ves la falsificación. Lo dices en voz baja. La oferta desaparece con el permiso.",
        "\"Iba a decírtelo.\" El permiso falso desaparece en un bolsillo. Eres libre de creerte esa nueva historia.",
        "\"Es falso.\" Tu veredicto basta. La oferta termina ahí, sin pago."
    ],
    npcScamInspectFailure: [
        "Giras la pieza entre los dedos. Nada te permite decidir. \"¿Entonces?\" La oferta sigue esperando.",
        "Buscas el fallo sin encontrarlo. Este permiso tiene algo raro, pero nada que puedas señalar.",
        "\"No va a ponerse más bonito por mirarlo más.\" Espera tu decisión. No has podido demostrar nada.",
        "\"¿Lo coges?\" El examen no te ha dado certezas. Todavía debes elegir."
    ],
    npcScamRefused: [
        "\"No, gracias.\" Guarda el permiso sin más explicaciones.",
        "Te niegas. Cierra la mano sobre la pieza y ahí termina el asunto.",
        "\"No sabes lo que te pierdes.\" Sobre todo, la ocasión de pagar. Conservas tus fichas.",
        "\"Tú te lo pierdes.\" El permiso desaparece tan rápido como apareció."
    ],
    npcIntimidationYield: [
        "No discutes la amenaza. Asiente, conforme con no tener que repetirla.",
        "Dejas pasar las palabras. Tu silencio se toma por conformidad.",
        "\"¿Ves? Nos entendemos.\" La frase te atribuye un acuerdo que no has expresado.",
        "\"Bien.\" Deja de insistir. No has aceptado el desafío."
    ],
    npcIntimidationStandSuccess: [
        "Mantienes tu posición. Espera un retroceso que no llega y aparta la mirada.",
        "El silencio se alarga. No te mueves. Al final rompe el enfrentamiento.",
        "\"No vamos a pasarnos el día con esto.\" Retrocede fingiendo que es una cuestión de horarios.",
        "\"Muy bien.\" El tono sigue siendo hostil, pero cesa la presión."
    ],
    npcIntimidationStandFailure: [
        "Mantienes tu sitio, pero se te quiebra la voz. Lo oye y no lo olvida enseguida.",
        "Intentas sostenerle la mirada. Un instante de más y apartas los ojos primero.",
        "\"Hay que creérselo cuando se pone esa cara.\" Ha notado tu vacilación.",
        "\"Estás temblando.\" Poco o mucho, tu seguridad no convence."
    ],
    npcRumorIgnored: [
        "No respondes. La historia sigue circulando sin tu versión al lado.",
        "Te callas. Eso cierra la conversación, no las bocas. Esa misma noche, dos personas bajan la voz cuando pasas.",
        "\"¿Sin respuesta?\" No das ninguna. Eso no impide que el rumor siga su camino.",
        "Decides no entrar en el juego. Tu reputación recibe el golpe de todos modos."
    ],
    npcRumorPersuadeSuccess: [
        "\"Vale. No voy a repetirla.\" Tu argumento ha frenado esa boca, al menos.",
        "Un largo silencio, mientras sopesa lo que has dicho. \"De acuerdo.\" Ya no se habla de rumores.",
        "\"Así que me quedo sin una buena historia. Qué sacrificio.\" Cuesta, pero es un sí: la historia no irá más allá.",
        "\"Entendido. Se queda aquí.\" Consigues el acuerdo, no una disculpa."
    ],
    npcRumorPersuadeFailure: [
        "\"Puedes decir lo que quieras.\" Tus explicaciones resbalan. La historia correrá, y te hará daño.",
        "Te escucha hasta el final, con educación, y no cambia nada. No va a ser tu versión la que circule.",
        "\"Muy bien explicado. Casi demasiado.\" No has desactivado el rumor.",
        "\"No. Voy a contarlo.\" El asunto sale de esta conversación y tu reputación lo sufre."
    ],
    intimidatePersonalInfo: [
        "\"De acuerdo. Esto es lo que querías saber.\" {information}",
        "Responde casi en un susurro. {information}",
        "\"Ya tienes tu información. Ahora déjame.\" {information}",
        "\"Voy a responder. Espera.\" Las palabras salen atropelladas. {information}"
    ],
    intimidatePersonalNone: [
        "\"No sé qué más decirte.\" La presión no arranca información nueva.",
        "El silencio se alarga. Esta vez no hay nada más que contar.",
        "\"Ya lo sabes. No voy a inventarlo.\" No obtienes nada nuevo.",
        "\"Estoy pensando, estoy pensando...\" El miedo no hace aparecer información de la nada."
    ],
    intimidateOtherInfo: [
        "Mira alrededor y responde. {information}",
        "\"No digas que te lo he dicho yo.\" Baja mucho la voz. {information}",
        "\"Es todo lo que voy a darte.\" Responde brevemente. {information}",
        "\"¿Me dejarás en paz después?\" Habla sin esperar tu promesa. {information}"
    ],
    intimidateOtherNone: [
        "\"No tengo nada más.\" No llega ninguna información útil.",
        "Niega con la cabeza. Has conseguido miedo, no un nombre nuevo.",
        "\"No voy a darte un nombre al azar.\" La exigencia no produce nada.",
        "\"No lo sé. Te lo juro.\" Ningún dato nuevo sigue a las protestas."
    ],
    intimidateTokens: [
        "Te tiende {amount} fichas. \"Tómalas.\" Las coges.",
        "Cuenta {amount} fichas en silencio y las deja en tu mano.",
        "\"Ahí tienes tus {amount} fichas.\" Te arroja las palabras con más fuerza que el pago.",
        "Se le enredan los dedos al contar. Al final te entrega {amount} fichas."
    ],
    intimidateNoTokens: [
        "\"No tengo.\" La búsqueda no produce ninguna ficha.",
        "Te muestra los bolsillos. Nada que darte, y sigue sin hablar.",
        "\"Vacío. ¿Qué quieres que haga?\" No sigue ningún pago.",
        "\"Te las daría. Mira.\" Insiste en mostrarte que no tiene con qué pagar."
    ],
    intimidateItem: [
        "\"Toma.\" Recibes {item}. Retira la mano enseguida.",
        "Vacila antes de desprenderse de {item}. Lo coges sin conseguir otra palabra.",
        "\"Lleva esto, entonces.\" {item} pasa a tus cosas. El tono impide confundirlo con un regalo.",
        "\"¿Con esto basta?\" Recibes {item}. La pregunta no trae garantías."
    ],
    intimidateNoItem: [
        "No hay nada entre sus cosas que pueda entregarte. La amenaza no te da ningún objeto.",
        "Las manos vuelven vacías. Espera en silencio lo que venga.",
        "\"No hay nada que coger.\" La búsqueda no te da motivos para llevarle la contraria.",
        "\"No puedo darte lo que no tengo.\" Ningún objeto cambia de manos."
    ],
    intimidateWalkAway: [
        "Lo dejas ahí. Espera a verte retroceder antes de relajar los hombros.",
        "No exiges nada más. El silencio te acompaña hasta el final del intercambio.",
        "\"¿Ya?\" Dejas de presionar. La pregunta no era un agradecimiento.",
        "Comprueba que de verdad no exiges nada más. Solo entonces respira más despacio."
    ],
    intimidateAlreadyStripped: [
        "\"Ya me has hecho esto.\" Por ahora no sacarás más de esta presión.",
        "Reconoce la amenaza y cierra la boca. No cede nada más.",
        "\"¿Otra vez? No.\" La amenaza sigue siendo desagradable, pero no produce otro botín.",
        "\"Ya he hecho lo que querías.\" Se repite sin entregarte nada más."
    ]
};


/* Consolidated social interface text (ES). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};
Object.assign(setup.translations.es, {
    "social.action.cooldown": "Ya has intentado eso con esta persona hace poco. Dale algo de tiempo antes de repetirlo.",
    "social.gift": "Ofrecer un regalo",
    "social.gift.prompt": "Elige qué deseas ofrecer.",
    "social.gift.none": "Ahora mismo no tienes nada adecuado que ofrecer.",
    "social.gift.cancel": "No regalar nada",
    "social.gift.food": "Una ración de comida",
    "social.gift.water": "Una cantimplora de agua",
    "social.gift.tokens": "Cinco fichas metálicas",
    "social.gift.count": "{name} ×{count}",
    "social.compliment": "Hacer un cumplido sincero",
    "social.friendlyGesture": "Hacer un gesto amistoso",
    "social.hug": "Ofrecer un abrazo",
    "social.flirt": "Coquetear ligeramente",
    "social.date": "Proponer verse a solas más tarde",
    "social.kiss": "Pedir un beso",
    "social.joke": "Contar un chiste",
    "social.badJoke": "Hacer una broma cruel",
    "social.insult": "Insultarle",
    "social.spit": "Escupirle en la cara",
    "social.intimidate": "Intentar intimidarle",
    "social.extort": "Exigirle fichas",
    "social.scam": "Intentar estafarle",
    "social.rumor": "Iniciar un rumor sobre esa persona",
    "social.pickpocket": "Intentar robarle los bolsillos",
    "social.npc.racket.pay": "Entregar {amount} fichas",
    "social.npc.racket.refuse": "Negarte",
    "social.npc.scam.accept": "Aceptar la oferta por {amount} fichas",
    "social.npc.scam.inspect": "Examinar la oferta [Observación {value}]",
    "social.npc.scam.refuse": "Rechazar la oferta",
    "social.npc.intimidation.yield": "Ceder",
    "social.npc.intimidation.stand": "Mantenerte firme [Fuerza de voluntad {value}]",
    "social.npc.rumor.ignore": "Ignorar la amenaza",
    "social.npc.rumor.persuade": "Convencerle de que desista [Persuasión {value}]",
    "social.npc.counterIntimidate": "Amenazarle a tu vez [Intimidación {value}]",
    "social.intimidate.reward.prompt": "Ha cedido. ¿Qué exiges?",
    "social.intimidate.reward.personal": "Exigir información sobre esa persona",
    "social.intimidate.reward.other": "Exigir información sobre otra persona",
    "social.intimidate.reward.tokens": "Exigir sus fichas",
    "social.intimidate.reward.item": "Exigir un objeto",
    "social.intimidate.reward.stop": "No exigir nada más"
});

Object.assign(setup.translations.es, {
    "npc.initiative.aid.title": "Una ayuda inesperada",
    "npc.initiative.aid.scene@hard": "{name} te agarra de la manga, sin delicadeza.\n\n—Tú. Andabas delante de los puestos con cara de estar contando lo que no tienes.\n—¿Y qué?\n—Pues que toma esto.\n\nTe meten algo en la mano.\n\n—Y no me des las gracias. Lo odio. Solo no quiero volver a verte con esa cara, que me quita el apetito.",
    "npc.initiative.aid.scene@soft": "{name} te alcanza en el pasaje, algo sin aliento de haber corrido, y te tiende algo antes de decir nada.\n\n—Te he visto delante de los puestos. Tenías cara de… bueno. Sé lo que es.\n\nLa mano sigue tendida, temblando un poco.\n\n—Cógelo. A mí también me lo hicieron la primera semana. Nunca supe su nombre.",
    "npc.initiative.aid.scene": "{name} te alcanza en el pasillo, con algo apretado en la mano.\n\n— Espera. Te vi mirando los puestos antes.\n— ¿Y qué?\n— Nada. Bueno, tengo algo que me sobra.\n\nUna mirada hacia los que pasan.\n\n— No vayas contando que reparto mis cosas a todo el barrio. Solo pensé que te serviría. Eso es todo.\n\nLa mano sigue tendida. Tú no habías pedido ayuda.",
    "npc.initiative.aid.accept": "Aceptar la ayuda",
    "npc.initiative.aid.decline": "Rechazarla",
    "npc.initiative.aid.resultTitle": "Ayuda",
    "npc.initiative.aid.result.accept": "Aceptas {gift}. {name} apenas te deja empezar a dar las gracias.\n\n— Guárdalas para cuando alguien te pida ayuda.\n\nLuego, una sonrisa algo incómoda:\n— Y no, no voy a cobrártelo después.",
    "npc.initiative.aid.result.decline": "Rechazas la oferta. {name} mira lo que había ofrecido y cierra la mano.\n\n— Está bien. Pensé que te vendría bien.\n\nEmpiezas a explicarte, pero un gesto te detiene.\n\n— No tienes que justificarte. Ya encontraré para qué usarlo.\n\nNo vuelve a insistir.",
    "npc.initiative.favorOffer.title": "Nada es gratis",
    "npc.initiative.favorOffer.scene@hard": "{name} te acorrala lejos del pasaje principal, con un hombro contra la pared.\n\n—Puedo echarte una mano. A cambio, me deberás un favor.\n—¿Cuál?\n—El que necesite. El día que lo necesite.\n\nNi una sonrisa.\n\n—Dices que sí o dices que no. Pero si dices que sí, no quiero oír ningún «pero» el día que venga a llamar.",
    "npc.initiative.favorOffer.scene@soft": "{name} espera a que estés [[player|apartado|apartada]] y habla tan bajo que tienes que inclinarte.\n\n—Puedo ayudarte. De verdad. Y si algún día necesito una mano… podrías devolvérmela. Solo si puedes.\n—¿Qué clase de mano?\n—Aún no lo sé. Nada malo. Te lo prometo.\n\nUna sonrisa incómoda.\n\n—Puedes decir que no. Lo prefiero a un sí que te pese.",
    "npc.initiative.favorOffer.scene": "{name} espera a que salgáis del pasillo principal.\n\n— Puedo ayudarte. Tengo algo para salir del apuro.\n— ¿Y qué quieres?\n— Un favor. No fichas. Algo que pueda pedirte cuando lo necesite.\n\nPreguntas cuál. Suelta una risa breve.\n\n— Si lo supiera, te lo diría. Y podrías negarte ahora mismo. Piénsalo: prefiero un sí de verdad a alguien que ponga mala cara cuando se lo cobre.",
    "npc.initiative.favorOffer.accept": "Aceptar y deber un favor",
    "npc.initiative.favorOffer.decline": "Rechazar el trato",
    "npc.initiative.favorOffer.resultTitle": "Un favor pendiente",
    "npc.initiative.favorOffer.result.accept": "Recibes {gift}. {name} no te pide fichas a cambio.\n\n— ¿Entonces estamos de acuerdo?\n— Un favor.\n— Un favor. No se me olvidará.\n\nTe deja marchar sin añadir condiciones, lo que no resulta del todo tranquilizador. Favores pendientes: {favors}.",
    "npc.initiative.favorOffer.result.decline": "Rechazas el trato. {name} guarda tranquilamente lo que había ofrecido.\n\n— Mejor que lo digas ahora. No me gustaría perseguir un favor que nunca quisiste hacer.\n\nUna pausa y luego:\n— Tampoco tenemos que pelearnos por esto.",
    "npc.initiative.loanOffer.title": "Un préstamo privado",
    "npc.initiative.loanOffer.scene@hard": "{name} hace chasquear unas fichas en la palma mientras te ve llegar.\n\n—Dicen que vas justo. Puedo adelantarte {amount} fichas.\n—¿Con recargo?\n—Claro que con recargo. No soy la Asamblea.\n\nAparece una hoja llena de cifras.\n\n—Todo está escrito. Y siempre encuentro a los que olvidan lo que está escrito. Siempre.",
    "npc.initiative.loanOffer.scene@soft": "{name} cuenta fichas en un rincón, te ve y duda antes de acercarse.\n\n—No quiero meterme en tus asuntos. Pero si necesitas aguantar unos días, puedo adelantarte {amount} fichas.\n—¿Con recargo?\n—Uno pequeño. Yo también tengo que comer. Lo siento.\n\nTe tiende la hoja de cifras con algo de disculpa en el gesto.\n\n—Lo apuntamos, así nadie tiene que darle vueltas por la noche.",
    "npc.initiative.loanOffer.scene": "{name} cuenta fichas en un rincón, te ve y cierra la mano.\n\n— He oído que necesitas aguantar unos días. Puedo prestarte {amount} fichas.\n— ¿Con recargo?\n— Haremos la cuenta. Y la dejaremos por escrito.\n\nDa la vuelta a una hoja llena de números.\n\n— Sé lo que es buscar a alguien que te debe dinero. Prefiero que no acabemos vigilándonos por los pasillos.",
    "npc.initiative.loanOffer.accept": "Pedir prestadas {amount} fichas",
    "npc.initiative.loanOffer.ask": "Preguntar cuánto habrá que devolver",
    "npc.initiative.loanOffer.answer.terms": "—¿Cuánto, al final?\n\n{name} le da la vuelta a la hoja y pone el dedo sobre una línea.\n\n—{amount} ahora. {owed} a devolver, en {days} días. Ni una ficha más, ni un día más.\n—¿Y si me retraso?\n—Entonces nos vigilaremos por los pasillos. Que es justo lo que me gustaría evitar.",
    "npc.initiative.loanOffer.decline": "No pedir el préstamo",
    "npc.initiative.loanOffer.resultTitle": "Deuda privada",
    "npc.initiative.loanOffer.result.accept": "{name} cuenta {amount} fichas en una superficie plana y te enseña el total que deberás: {owed}.\n\n— Compruébalo. Prefiero discutir ahora un número que después.\n\nContáis juntos. Cuando tomas el dinero, guarda el papel bien doblado.",
    "npc.initiative.loanOffer.result.decline": "Rechazas el préstamo. {name} guarda las fichas.\n\n— Era una oferta, no una orden.\n\nCierra la libretita.\n— Y no creas que me ofende. A mí también me gusta llevar mis fichas en el bolsillo.",
    "npc.initiative.callFavor.title": "Un favor reclamado",
    "npc.initiative.callFavor.scene@hard": "{name} te corta la salida antes de que des tres pasos.\n\n—El favor. Es hoy. Cajas que mover, una hora.\n—¿Ahora mismo?\n—Ahora mismo. ¿Creías que lo había olvidado? No olvido nada. Es mi única virtud.\n\nUn pulgar señala las cajas.\n\n—¿Vienes, o le cuento a todo el pasaje cómo pagas tus deudas?",
    "npc.initiative.callFavor.scene@soft": "{name} te alcanza, con apuro, frotándose las manos en el delantal.\n\n—No me gusta pedir. Pero ¿te acuerdas del favor? Tengo cajas que mover y mi espalda ya no puede.\n—¿Hoy?\n—Si puedes. Una hora, no más. Si no puedes, lo entenderé. Ya encontraré a alguien.\n\nSe nota que no lo encontrará.",
    "npc.initiative.callFavor.scene": "{name} te encuentra justo cuando ibas a marcharte.\n\n— ¿Recuerdas aquel favor? Tengo cajas que mover. Una hora, no todo el día.\n— ¿Hoy?\n— Sí. Preferiría habértelo pedido ayer, pero ayer no sabía que me dejarían todo este desastre.\n\nMira las cajas y luego te mira.\n\n— Puedo cargarlas con alguien. No puedo hacerlas desaparecer mirándolas. ¿Vienes?",
    "npc.initiative.callFavor.accept": "Dedicarle una hora",
    "npc.initiative.callFavor.refuse": "Negarte a hacer el favor",
    "npc.initiative.callFavor.resultTitle": "El favor",
    "npc.initiative.callFavor.result.accept": "Pasas una hora cargando cajas con {name}. La última pesa más de lo prometido.\n\n— Me había olvidado de esa.\n— Cómo no.\n— Puedes reprochármelo. Pero déjala primero en el suelo.\n\nTe da las gracias sin ceremonia. Favores pendientes: {favors}.",
    "npc.initiative.callFavor.result.refuse": "Te niegas a ayudar. {name} se queda ante las cajas sin hablar durante un momento.\n\n— Encontraré otra manera.\n\nLa respuesta es tranquila. Lo que sigue, no.\n\n— La próxima vez que me digas que puedo contar contigo, ya sabré cuánto vale.\n\nFavores pendientes: {favors}.",
    "npc.initiative.debtDemand.title": "Una deuda tiene rostro",
    "npc.initiative.debtDemand.scene@hard": "{name} te planta un trozo de papel contra el pecho: {amount} fichas.\n\n—¿Sabes leer? Pues lee.\n—Podrías habérmelo pedido de otra manera.\n—Te lo pedí de otra manera. Dos veces. En mi cabeza, hasta te lo pedí con educación.\n\nEl papel sigue apretado contra ti, un poco demasiado fuerte.\n\n—Así que ahora me dices qué piensas hacer. Y me lo dices rápido.",
    "npc.initiative.debtDemand.scene@soft": "{name} se te acerca retorciendo un trozo de papel, sin atreverse a desdoblarlo enseguida. Pone: {amount} fichas.\n\n—Perdona. Odio hacer esto.\n—Podrías habérmelo dicho antes.\n—Lo sé. Lo intenté tres veces. Nunca conseguí terminar la frase.\n\nEl papel tiembla un poco.\n\n—Es que… yo también lo necesito. ¿Crees que podrás?",
    "npc.initiative.debtDemand.scene": "{name} te detiene en mitad del pasillo y te muestra un número garabateado en un papel: {amount} fichas.\n\n— ¿Te suena de algo?\n— Podrías haberlo preguntado de otra manera.\n— Podría. Ya he repetido bastante esa cantidad para mis adentros.\n\nDobla el papel y vuelve a abrirlo.\n\n— Solo quiero saber qué piensas hacer. Yo también tengo que organizar mis días.",
    "npc.initiative.debtDemand.pay": "Pagar lo que puedas ({amount} fichas)",
    "npc.initiative.debtDemand.extend": "Pedir más tiempo",
    "npc.initiative.debtDemand.refuse": "Decirle que no vas a pagar",
    "npc.initiative.debtDemand.resultTitle": "Deuda privada",
    "npc.initiative.debtDemand.result.gone": "{name} revisa el registro, pasa dos páginas y vuelve atrás.\n\n— Espera. No... esto ya está saldado.\n\nDejas que el silencio se alargue un poco.\n\n— Bueno. Me he equivocado. No hace falta que me mires así. Lo estoy reconociendo.\n\nYa no hay deuda que pagar.",
    "npc.initiative.debtDemand.result.partial": "Entregas {paid} fichas. {name} las coloca en fila antes de cerrar el puño.\n\n— De acuerdo. Acepto lo que puedas dar hoy.\n— ¿Y el resto?\n— El resto sigue ahí. ¿Quieres que finja que lo olvidé?\n\nTodavía debes {remaining} fichas.",
    "npc.initiative.debtDemand.result.paid": "Entregas {paid} fichas a {name}. Las cuenta dos veces, despacio.\n\n— Bueno. Ya está.\n\nEsperas algo más.\n\n— ¿Qué? ¿Quieres un discurso? Estamos en paz.",
    "npc.initiative.debtDemand.result.extended": "Pides otros dos días. {name} tarda un momento en responder y saca el papel arrugado.\n\n— Cuarenta y ocho horas. Y una ficha más por el plazo.\n— Podrías confiar un poco en mí.\n— Confío lo suficiente para esperar. No para dejar de contar.\n\nAhora debes un total de {amount} fichas.",
    "npc.initiative.debtDemand.answer.extensionRefused": "Pides más tiempo. {name} niega con la cabeza antes de que termines.\n\n— No. Ya te di más tiempo.\n— No estoy pidiendo que me perdones la deuda.\n— Yo tampoco. Te pido que la pagues.",
    "npc.initiative.debtDemand.result.refuse": "Anuncias que no vas a pagar. {name} te mira, como esperando que añadas «todavía».\n\n— Puedes negarte a hablarme. Hasta a mirarme. Eso no hace desaparecer las fichas.\n\nDobla el papel con mucho cuidado.",
    "npc.initiative.grudge.title": "No lo ha olvidado",
    "npc.initiative.grudge.scene@hard": "{name} choca contigo, a propósito, hombro con hombro.\n\n—Vaya. Tú.\n—¿Qué quieres?\n—Nada. Solo quería ver si sigues bajando la vista cuando te cruzas conmigo.\n\nAbres la boca. Te cortan.\n\n—Guárdate las excusas. Me acuerdo de lo que hiciste. Y me voy a acordar mucho tiempo, créeme. Por las noches no tengo otra cosa que hacer.\n\nSe queda [[name|plantado|plantada]] delante de ti, esperando a que seas tú quien se aparte primero.",
    "npc.initiative.grudge.scene@soft": "{name} se detiene delante de ti, y ves que tiene los ojos rojos.\n\n—¿Puedo hablar contigo? Solo un minuto.\n—Adelante.\n—No consigo pasar página. Lo he intentado. Me digo que seguramente tenías tus motivos, y luego recuerdo lo que hiciste, y vuelta a empezar.\n\nUna mano se seca deprisa un ojo.\n\n—No quiero gritarte. Solo querría entenderlo. ¿Al menos te acuerdas?",
    "npc.initiative.grudge.scene": "{name} te corta el paso sin levantar la voz.\n\n— ¿Puedo preguntarte algo?\n— Claro.\n— Cuando pasas a mi lado, ¿qué piensas? ¿Que ya lo hemos olvidado?\n\nIntentas responder, pero un gesto te detiene.\n\n— No, espera. No quiero una explicación bonita. Solo saber si recuerdas lo que hiciste.\n\nSe queda esperando. Para esa persona, esto no terminó el día en que dejaste de hablar del asunto.",
    "npc.initiative.grudge.memory": "Lo que todavía no ha digerido: {memory}.",
    "npc.initiative.grudge.apologize": "Reconocerlo y disculparte",
    "npc.initiative.grudge.dismiss": "Decirle que lo supere",
    "npc.initiative.grudge.resultTitle": "Un viejo rencor",
    "npc.initiative.grudge.result.apologize": "Pides disculpas sin intentar explicar por qué la otra persona debería entenderte. {name} escucha y mira hacia otro lado.\n\n— Gracias por decirlo.\n\nPreguntas si eso arregla las cosas.\n\n— Hoy no. Pero era peor cuando actuabas como si no hubiera pasado nada.",
    "npc.initiative.grudge.result.dismiss": "Le dices a {name} que deje de sacar el pasado.\n\n— Ah. Claro. ¿Ahora también tengo que elegir cuándo me viene bien recordarlo?\n\nTe encoges de hombros. La respuesta llega en voz más baja:\n\n— Todavía quería creer que serías capaz de escuchar. Ya está claro.\n\nSe aleja sin pedir otra explicación.",
    "npc.initiative.sexualApproach.title": "Una invitación directa",
    "npc.initiative.sexualApproach.scene.compulsion": "{name} se acerca sin tomarse tiempo para preparar la introducción.\n\n— Ya sé que llego así, de golpe. Pero no paro de preguntarme si me miras como yo te miro.\n\nSonríe demasiado deprisa.\n\n— Si te apetece, podemos encontrar un sitio apartado. Ahora o en otro momento, como prefieras.\n\nEspera tu respuesta sin fingir que venía a hablar de otra cosa.",
    "npc.initiative.sexualApproach.scene.desire": "{name} se detiene cerca de ti, mira a los demás alejarse y vuelve a mirarte.\n\n— Había pensado hablarte de algo completamente normal. Ya ni recuerdo qué.\n\nUna sonrisa, esta vez en serio.\n\n— Me gustaría estar a solas contigo un rato. ¿Te apetece que busquemos un lugar tranquilo?\n\nEs una invitación, sin más exigencias.",
    "npc.initiative.sexualApproach.acceptNow": "Ir con {name} ahora",
    "npc.initiative.sexualApproach.acceptLater": "Aceptar veros más tarde",
    "npc.initiative.sexualApproach.later": "Proponer otro momento",
    "npc.initiative.sexualApproach.decline": "Rechazar",
    "npc.initiative.sexualApproach.resultTitle": "Una invitación",
    "npc.initiative.sexualApproach.result.scheduled": "Acordáis volver a veros. Comprueba una vez más el lugar: {place}, el {date} a las {time}.\n\n— De acuerdo. Intentaré no llegar media hora antes.\n\nLa cita está fijada y añadida a tus tareas. El resto lo decidiréis juntos cuando llegue el momento.",
    "npc.initiative.sexualApproach.result.scheduleFailed": "Buscáis un momento para encontraros, pero cada posibilidad choca con otra obligación.\n\n— Parece que nuestros días lo hacen adrede, dice con una sonrisa cansada.\n\nNo conseguís fijar una cita. Hay interés, pero nada queda programado.",
    "npc.initiative.sexualApproach.result.decline": "Rechazas la invitación. {name} baja la mirada un segundo y asiente.\n\n— Está bien. Venía a preguntarte, no a convencerte a toda costa.\n\nSe aparta para dejarte pasar.",
    "npc.initiative.romanticApproach.title": "Ha venido a buscarte",
    "npc.initiative.romanticApproach.scene@hard": "{name} se planta delante de ti, de brazos cruzados, como para una negociación.\n\n—Bueno. No voy a andarme con rodeos, lo detesto.\n—Te escucho.\n—Me gustas. Querría pasar tiempo contigo. A solas. No entre dos tareas.\n\nLa barbilla se levanta, un poco demasiado para estar del todo segura.\n\n—Ya está. Lo he dicho. Contestas sí o no, y pasamos a otra cosa.",
    "npc.initiative.romanticApproach.scene@soft": "{name} lleva un rato esperando cerca del pasaje, a juzgar por el respingo que da al verte.\n\n—Ah. Hola. Yo… había preparado algo mejor.\n—Te escucho.\n—Me gustaría pasar tiempo contigo. Solo nosotros dos. Si te apetece. Si no, lo olvidamos, te prometo que no estaré [[name|raro|rara]] después.\n\nUna risa nerviosa.\n\n—Bueno, un poco [[name|raro|rara]]. Pero no mucho tiempo.",
    "npc.initiative.romanticApproach.scene": "{name} te alcanza, pierde la primera frase y vuelve a empezar.\n\n— Tenía una pregunta. No, en realidad, una propuesta.\n— Te escucho.\n— Me gustaría pasar tiempo contigo. Solo los dos. No cinco minutos entre tareas en un pasillo.\n\nHace una pausa y mira sus manos, como si fueran a darle las palabras que faltan.\n\n— Puedes decir que no. Solo quería saber si a ti también te apetecería.",
    "npc.initiative.romanticApproach.accept": "Aceptar",
    "npc.initiative.romanticApproach.decline": "Rechazar con tacto",
    "npc.initiative.romanticApproach.resultTitle": "Una invitación personal",
    "npc.initiative.romanticApproach.result.scheduled": "Aceptas. Quedáis en {place}, el {date} a las {time}.\n\n— ¿De verdad? Bueno. Perdona, ya sé lo que has dicho.\n\nLa sonrisa llega un poco tarde. La cita queda añadida a tus tareas; podréis veros sin prisas.",
    "npc.initiative.romanticApproach.result.scheduleFailed": "Aceptas la idea y comparáis los momentos que tenéis libres.\n\n— Ese no puedo. ¿Y el siguiente?\n— Tampoco.\n\nSe le escapa una risa decepcionada.\n\n— No se nos da muy bien empezar, ¿eh?\n\nNo podéis programar una cita. Os separáis sin fecha.",
    "npc.initiative.romanticApproach.result.decline": "Rechazas la invitación con suavidad. {name} asiente antes de que termines.\n\n— Sí. Está bien. Gracias por no dejarme adivinarlo durante días.\n\nIntenta sonreír y solo lo consigue a medias.\n\n— Me sentiré idiota un tiempo. Ya se me pasará.",
    "npc.initiative.gift.food": "una ración de comida",
    "npc.initiative.gift.water": "una cantimplora de agua",
    "npc.initiative.gift.tokens": "{amount} fichas",
    "npc.memory.romanticApproachDeclined": "el momento en que rechazaste su invitación personal",
    "npc.initiative.coercion.title": "Un rechazo que no basta",
    "npc.initiative.coercion.scene.retaliation": "Acabas de negarte. {name} se queda inmóvil.\n\n— Muy bien. Al menos ya sé lo que piensas de mí.\n— No he dicho eso.\n— Para mí viene a ser lo mismo.\n\nMira alrededor, comprobando quién puede haber escuchado.\n\n— No te sorprendas si me acuerdo de esta conversación.\n\nYa no es una invitación. Has dicho que no y ahora quieren que te arrepientas.",
    "npc.initiative.coercion.scene.manipulation": "{name} sigue cerca después de tu negativa.\n\n— Yo he estado a tu lado. Y ahora, cuando necesito algo...\n— Ya te he contestado.\n— Lo sé. Lo he oído.\n\nPero sigue insistiendo en voz más baja:\n\n— ¿No puedes al menos comprender cómo me siento? Solo cinco minutos.\n\nReconoces la misma exigencia con otras palabras. Tu respuesta no ha cambiado.",
    "npc.initiative.coercion.scene.blackmail": "{name} espera a que los transeúntes se alejen para volver a hablar.\n\n— Puedes negarte. Pero sabes cómo corren las historias aquí. Una frase en el lugar correcto y la gente empieza a preguntar.\n— ¿Me estás amenazando?\n— Te digo lo que podría pasar.\n\nIntenta sonreír.\n\n— Podríamos evitarnos todo eso.\n\nTu negativa se ha convertido en excusa para una amenaza, no para hablar.",
    "npc.initiative.coercion.scene.intimidation": "{name} se pone en tu camino cuando intentas irte.\n\n— Espera. No he terminado.\n— Yo sí.\n\nNo se aparta.\n\n— Por lo menos podrías mirarme cuando te hablo.\n\nRepites que te vas. No te retiene un argumento, sino alguien decidido a ocupar el espacio delante de ti.",
    "npc.initiative.coercion.scene.force": "Retrocedes para marcharte. {name} te agarra del brazo.\n\n— Suéltame.\n— Dos segundos, escúchame al menos...\n— Suéltame.\n\nLa mano aprieta más cuando intentas liberarte. Sigue hablando, pero tú estás concentrado en recuperar el brazo.",
    "npc.initiative.coercion.leave": "Rechazar de nuevo y marcharte",
    "npc.initiative.coercion.stand": "Mantenerte firme [Voluntad {value}]",
    "npc.initiative.coercion.defuse": "Intentar rebajar la presión [Persuasión {value}]",
    "npc.initiative.coercion.counter": "Amenazar en respuesta [Intimidación {value}]",
    "npc.initiative.coercion.resist": "Liberarte [Combate {combat} / Fuerza {strength}]",
    "npc.initiative.coercion.yield": "Ceder ante la presión",
    "npc.initiative.coercion.resultTitle": "Presión después del rechazo",
    "npc.initiative.coercion.result.leave": "Repites tu negativa y pasas junto a {name} sin detenerte.\n\n— Ya hablaremos de esto, te dice.\n\nNo respondes. Para ti la conversación terminó, aunque la otra persona no haya aceptado tu decisión. Consigues marcharte.",
    "npc.initiative.coercion.result.defuseSuccess": "Mantienes tu negativa sin intentar herir a {name} a cambio.\n\n— Te he oído. No quiero. Y no cambiaré mi respuesta solo para evitar que te decepciones.\n\nRespira con fuerza y se aparta.\n\n— Está bien. Lo dejaré.\n\nLa presión termina. Eso no borra cómo empezó.",
    "npc.initiative.coercion.result.defuseFailure": "Intentas calmar a {name}, pero cada frase sirve como nuevo argumento para insistir.\n\n— Pues al menos dime por qué.\n— Ya he dicho que no.\n— Eso no es una explicación.\n\nCortas la discusión y te marchas a pesar de los reproches. No has aceptado la propuesta.",
    "npc.initiative.coercion.result.counterSuccess": "Respondes a la amenaza con otra. {name} se detiene y retrocede un paso.\n\n— Bueno. Parece que hoy no vamos a hablar.\n\nNo prolongas el enfrentamiento. Te deja pasar, con el rostro tenso. Ha cambiado el equilibrio de fuerza, no la confianza.",
    "npc.initiative.coercion.result.counterFailure": "Amenazas en respuesta. {name} no retrocede.\n\n— ¿De verdad crees que me das miedo?\n\nLas palabras se vuelven más duras. Por un momento parece que cada cual espera que el otro haga un movimiento. Al final os separáis sin acuerdo y con más rabia que al principio.",
    "npc.initiative.coercion.result.resistSuccess": "Te zafas de un tirón. {name} da medio paso hacia ti y se detiene.\n\n— No vuelvas a tocarme.\n\nNo te sigue. Retrocedes hasta poder darle la espalda sin que vuelva a agarrarte, y te marchas. El contacto impuesto termina.",
    "npc.initiative.coercion.result.resistFailure": "Intentas liberarte, pero la mano te retiene y la lucha te deja una lesión.\n\n— ¡Basta!\n\nPor fin consigues apartar el brazo y salir de su alcance. La otra persona no te sigue. Mucho después sigues conmovido por lo ocurrido.",
    "npc.initiative.coercion.result.standSuccess": "Te mantienes en tu sitio y repites claramente:\n\n— He dicho que no.\n\n{name} busca una respuesta y termina mirando a otro lado.\n\n— Está bien. Te he oído.\n\nRetrocede. La rabia sigue, pero la presión cesa y puedes marcharte.",
    "npc.initiative.coercion.result.standFailure": "Te mantienes firme aunque te tiemble la voz.\n\n— No. No quiero.\n\nLa respuesta trae nuevos reproches. Consigues marcharte, pero sus palabras vuelven a tu cabeza después. No has cedido.",
    "npc.initiative.coercion.result.yield": "Terminas accediendo porque temes lo que pueda ocurrir si sigues negándote. No es lo que querías.\n\nUna hora después estás a solas. Lo primero que haces es comprobar que la otra persona se ha marchado. Lo ocurrido no fue un acuerdo libre y el miedo no se ha ido.",
    "npc.memory.sexualBoundaryDefied": "tu negativa a ceder a sus presiones",
    "npc.memory.playerYieldedToCoercion": "la vez en que la presión hizo que cedieras",
    "npc.memory.sexualApproachDeclined": "la invitación que rechazaste sin humillarle",
    "npc.memory.dateAgreed": "el encuentro privado que aceptaste compartir",
    "npc.memory.hurt": "algo que le hiciste",
    "npc.memory.cruelJoke": "la broma cruel que hiciste a su costa",
    "npc.memory.insult": "el insulto que le lanzaste",
    "npc.memory.spatOn": "el momento en que le escupiste en la cara",
    "npc.memory.intimidated": "la vez que intentaste asustarle para que cediera",
    "npc.memory.extorted": "las fichas que intentaste quitarle por la fuerza",
    "npc.memory.scammed": "la estafa que intentaste hacerle",
    "npc.memory.targetedByRumor": "el rumor que difundiste sobre esa persona",
    "npc.memory.pickpocketed": "tu mano, sorprendida dentro de su bolsillo",
    "npc.memory.favorRefused": "el favor que te negaste a cumplir",
    "npc.memory.debtRefused": "la deuda que te negaste abiertamente a pagar",
    "npc.memory.grudgeDismissed": "la vez que le dijiste que pasara página",
    "people.materialSigns": "Señales materiales",
    "npc.economy.sign.broke.plain": "Remiendos sobre remiendos, una correa sustituida por un cordel: los pequeños apaños de alguien a quien empieza a faltarle de todo.",
    "npc.economy.sign.broke.appraisal": "Nada de lo que lleva vale gran cosa: todo está gastado y se conserva solo porque aún sirve. Vender algo ahora sería como cortarse un brazo.",
    "npc.economy.sign.broke.streetwise": "Lee los precios de lejos, antes de acercarse a los puestos, y una mano vuelve una y otra vez a palpar una bolsa de fichas casi vacía.",
    "npc.economy.sign.broke.preservation": "Los envoltorios de las raciones se han reutilizado demasiadas veces y no se ve ni agua de reserva ni comida bien almacenada.",
    "npc.economy.sign.broke.crafting": "Las reparaciones de sus botas, bolsa y herramientas son parches de emergencia: bastan para seguir usándolos, no para dejarlos en buen estado.",
    "npc.economy.sign.flush.plain": "Para lo que es el Bastión, es casi un lujo: menos reparaciones desesperadas, equipo más limpio y ninguna mano aferrada a lo propio.",
    "npc.economy.sign.flush.appraisal": "Varias de las cosas que lleva son mejores de lo necesario y valdrían fichas de verdad en la reventa. No es alguien que viva de su último objeto útil.",
    "npc.economy.sign.flush.streetwise": "Ni una mirada inquieta a los precios al pasar por los puestos, nada de ese reflejo de quien cuenta cada ficha antes de la noche.",
    "npc.economy.sign.flush.preservation": "Conserva comida y agua como alguien que todavía dispone de reservas, no solo del siguiente bocado.",
    "npc.economy.sign.flush.crafting": "Las reparaciones recientes aguantan con buenas sujeciones y buen material, no con lo que se recoge del suelo. Aquí hubo medios para elegir.",
    "npc.initiative.requestHelp.title": "Una petición discreta",
    "npc.initiative.requestHelp.scene": "{name} te alcanza en un pasillo donde nadie se detiene.\n\n— Voy a pedirte algo bastante humillante.\n— ¿Qué?\n— Ayuda. Ahora mismo no me alcanza para pasar estos días.\n\nLas palabras salen demasiado deprisa. Luego lo intenta otra vez, con más calma:\n\n— No te pido que me arregles la vida. Solo que me saques de este apuro una vez. Puedes decir que no.",
    "npc.initiative.requestHelp.scene.ordinary": "{name} te alcanza en un pasillo donde nadie se detiene.\n\n— Voy a pedirte algo bastante humillante.\n— ¿Qué?\n— Ayuda. Ahora mismo no me alcanza para pasar estos días.\n\nLas palabras salen demasiado deprisa. Luego lo intenta otra vez, con más calma:\n\n— No te pido que me arregles la vida. Solo que me saques de este apuro una vez. Puedes decir que no.",
    "npc.initiative.requestHelp.scene.sabotage": "{name} te llama para hablar a un lado.\n\n— Desde el sabotaje no hago más que perseguir lo que falta. En cuanto arreglo una cosa, se acaba otra.\n\nPreguntas qué necesita.\n\n— Algo para los próximos días. Sé que eso no explica cómo hemos llegado a esto.\n\nMira por encima del hombro y añade:\n— No quiero que todo el mundo me haga contar la historia otra vez. ¿Puedes ayudarme?",
    "npc.initiative.requestHelp.scene.burnerTribute": "{name} te detiene hablando casi en susurros.\n\n— Lo del tributo a los Quemadores, ya sabes... Todos hicimos las cuentas. Las mías ya no salen.\n\nPreguntas qué le falta.\n\n— Lo que necesito para los próximos días. Y no me digas que debí preverlo. Ya me lo han dicho.\n\nDesata y vuelve a atar un cordel alrededor de un paquete vacío.\n\n— Si puedes echarme una mano, dilo. Si no, buscaré por otro lado.",
    "npc.initiative.requestHelp.give.tokens": "Dar {amount} ficha(s)",
    "npc.initiative.requestHelp.give.food": "Dar una ración",
    "npc.initiative.requestHelp.give.water": "Dar una cantimplora de agua",
    "npc.initiative.requestHelp.refuse": "Negarse",
    "npc.initiative.requestHelp.cannot": "Decir que no puedes prescindir de nada",
    "npc.initiative.requestHelp.resultTitle": "Una deuda sin registro",
    "npc.initiative.requestHelp.result.give": "Entregas {gift} a {name}. Se queda mirando un momento lo que tiene en las manos.\n\n— Gracias. Esperaba un golpe de suerte, no una respuesta tan rápida.\n\nGuarda el paquete con cuidado.\n\n— Te devolveré algo cuando pueda. Hoy no; prefiero dejarlo claro.",
    "npc.initiative.requestHelp.result.refuse": "Te niegas. {name} asiente casi de inmediato.\n\n— Sí. Lo entiendo.\n\nDa un paso para irse, pero se corrige.\n\n— Bueno, no. Me habría gustado otra respuesta. Pero no voy a sermonearte.\n\nSe aleja sin insistir más.",
    "npc.initiative.requestHelp.result.unable": "Revisas lo que te queda. No tienes suficiente para dar lo que te han pedido.\n\n{name} te observa y niega suavemente con la cabeza.\n\n— No vacíes tu bolsa solo para demostrarme que no tienes nada.\n\nVuelves a guardarlo todo.",
    "npc.initiative.repayHelp.title": "Algo devuelto",
    "npc.initiative.repayHelp.scene": "{name} se acerca con un pequeño paquete que parece haber abierto y cerrado varias veces.\n\n— ¿Recuerdas cuando me ayudaste?\n— Sí.\n— Dije que no lo olvidaría.\n\nLe da vueltas al paquete entre las manos.\n\n— Aquí está. No sé si es justo lo que esperabas, pero quiero devolverte algo antes de volver a encontrarme en apuros.",
    "npc.initiative.repayHelp.accept": "Aceptar lo que te devuelve",
    "npc.initiative.repayHelp.waive": "Decirle que se lo quede",
    "npc.initiative.repayHelp.resultTitle": "Devolución",
    "npc.initiative.repayHelp.result.accept": "{name} te entrega {gift}. Lo aceptas.\n\n— Bien, suspira. Ya puedo dejar de hacer esa cuenta cada vez que me cruzo contigo.\n\nOs estrecháis las manos y suelta una risa breve.\n\n— ¿La próxima vez podemos hablar de otra cosa?",
    "npc.initiative.repayHelp.result.waive": "Dices a {name} que se quede lo que ofrecía.\n\n— No, había prometido devolverte...\n— Lo sé. Quédatelo.\n\nTe mira un largo momento antes de guardar el paquete.\n\n— Está bien. Intentaré no convertir esto en otra deuda.",
    "npc.initiative.repayHelp.result.delayed": "{name} abre el paquete. Lo que debía haber dentro ya no está, o no puede darlo al final.\n\n— No. Espera. Juraría que lo había puesto aquí.\n\nEsperas mientras busca de nuevo entre sus cosas.\n\n— Lo siento. Volveré cuando pueda devolverte algo de verdad.",

});

/* Runtime romance rendezvous. */
Object.assign(setup.translations.es, {
    "romance.date.task.title": "Cita con {name}",
    "romance.date.task.description": "Reúnete con {name} en {place} el {date} a las {time}. Puedes llegar hasta una hora antes.",
    "romance.date.scheduled": "\"Entre dos puertas no, como ladrones. Una cita de verdad.\" Está claro que {name} ya lo había pensado: {place}, el {date} a las {time}. La cita se ha añadido a tus tareas.",
    "romance.date.immediate": "\"¿Otro día?\" {name} mira la pared, el techo y luego a ti. \"Aquí, a los que lo dejan todo para mañana los entierran con sus planes.\"",
    "romance.date.scheduleFailed": "Los dos queréis volver a veros, pero no encontráis ningún momento viable en los próximos días.",
    "romance.date.unavailable": "Esta situación no puede convertirse en un encuentro íntimo.",
    "romance.date.meetAction": "Encontrarte con {name} para vuestra cita",
    "romance.intimacy.title": "Encuentro íntimo — {name}",
    "romance.intimacy.note": "Un encuentro consentido entre adultos. Puedes bajar el ritmo, cambiar el tono o detenerte en cualquier momento.",
    "romance.intimacy.intro.immediate.1": "{name} no tiene paciencia para una cita formal. En cuanto encontráis algo de privacidad, la distancia entre vosotros desaparece deprisa.",
    "romance.intimacy.intro.immediate.2": "Hay poca ceremonia. Lo importante ahora es lo bien que os leéis mientras el encuentro se vuelve más intenso.",
    "romance.intimacy.intro.planned.1": "Te encuentras con {name} tal como acordasteis. Por una vez, ninguno tiene que fingir que ha sido una casualidad.",
    "romance.intimacy.intro.planned.2": "La conversación no tarda mucho en dejar de ser inocente. Cuando por fin encontráis algo de privacidad, el resto depende de cómo llevéis el momento.",
    "romance.intimacy.stage.opening": "Estáis lo bastante cerca para que el siguiente gesto decida el tono del encuentro.",
    "romance.intimacy.stage.close": "La vacilación desaparece. Cada reacción te indica si conviene dirigir, seguir o cambiar el ritmo.",
    "romance.intimacy.stage.rhythm": "Se ha formado un ritmo entre vosotros. Los pequeños cambios pesan mucho más ahora.",
    "romance.intimacy.stage.intense": "El encuentro se ha vuelto más duro e intenso. Placer, incomodidad y confianza están ahora mucho más cerca.",
    "romance.intimacy.stage.check": "Bajas el ritmo lo suficiente para leer con claridad a la otra persona antes de decidir si continuar.",
    "romance.intimacy.feedback.gentle": "El ritmo más suave es bien recibido; su lenguaje corporal se relaja visiblemente.",
    "romance.intimacy.feedback.boundary": "Eso ha sido demasiado. Su cuerpo se tensa y el límite es inequívoco.",
    "romance.intimacy.feedback.intense": "La mayor intensidad obtiene una respuesta inmediata y entusiasta.",
    "romance.intimacy.feedback.restless": "Demasiada ternura parece frustrarle; quiere algo más directo.",
    "romance.intimacy.feedback.balanced": "Sigue contigo y sus reacciones dejan bastante claro cómo continuar.",
    "romance.intimacy.feedback.listening": "Le das espacio para marcar el ritmo. La tensión baja mientras te adaptas.",
    "romance.intimacy.feedback.selfish": "Te concentras sobre todo en ti. Nota que sus reacciones han pasado a segundo plano.",
    "romance.intimacy.feedback.takeover": "La impaciencia se convierte en iniciativa; toma el control y marca un ritmo más fuerte.",
    "romance.intimacy.prompt": "¿Cómo continúas?",
    "romance.intimacy.action.tender": "Mantener un ritmo suave y atento",
    "romance.intimacy.action.listen": "Dejar que la otra persona marque el ritmo",
    "romance.intimacy.action.balanced": "Tomar la iniciativa observando sus reacciones",
    "romance.intimacy.action.rough": "Hacer el encuentro más intenso",
    "romance.intimacy.action.selfish": "Centrarte en tu propio placer",
    "romance.intimacy.action.stop": "Detener el encuentro",
    "romance.intimacy.meter.tension": "Tensión",
    "romance.intimacy.meter.partnerPleasure": "Su placer",
    "romance.intimacy.meter.arousal": "Excitación",
    "romance.intimacy.meter.pain": "Dolor",
    "romance.intimacy.meter.playerPleasure": "Tu placer",
    "romance.intimacy.tension.stressed": "Tenso",
    "romance.intimacy.tension.restless": "Impaciente",
    "romance.intimacy.tension.calm": "Calmado",
    "romance.intimacy.ended": "Encuentro terminado",
    "romance.intimacy.ending.shared": "Os leéis lo bastante bien para que el encuentro termine con ambos satisfechos y visiblemente más unidos.",
    "romance.intimacy.ending.partner": "Encuentras lo que le funciona. Termina el encuentro profundamente satisfecho.",
    "romance.intimacy.ending.player": "Llegas primero a tu propio clímax. El momento sigue siendo íntimo, aunque desigual.",
    "romance.intimacy.ending.selfish": "Persigues sobre todo tu propia satisfacción sin leer apenas la suya. La distancia posterior es evidente.",
    "romance.intimacy.ending.pain": "El encuentro va demasiado lejos. El dolor se impone a todo lo demás y el momento termina de golpe.",
    "romance.intimacy.ending.boundary": "La tensión se vuelve demasiado fuerte. La otra persona detiene el encuentro.",
    "romance.intimacy.ending.angry": "La frustración se convierte en enfado abierto y el encuentro termina mal.",
    "romance.intimacy.ending.stop": "Os detenéis antes de que alguno cruce un límite. El encuentro termina sin forzar más el momento.",
    "romance.intimacy.close": "Cerrar"
});

/* v0.4.3: the same social reaction from a harsh or a gentle resident, see
 * setup.SocialActions.toneLine. Everyone else keeps the lines above. */
setup.SocialActions.TONE_LINES = setup.SocialActions.TONE_LINES || {};
setup.SocialActions.TONE_LINES.es = {
    complimentGood: {
        hard: [
            "\"Ya. Lo sé.\" Luego, una sonrisa torcida que creía fuera de tu vista.",
            "\"No lo digas tan alto, van a pensar que soy amable.\" Pero el cumplido se lo queda."
        ],
        soft: [
            "\"¿De verdad?\" Una mano se posa en tu brazo, solo un segundo. \"Hacía mucho que nadie me lo decía.\"",
            "\"Gracias. ¿Y a ti? ¿Te lo dice alguien de vez en cuando?\" Lo pregunta en serio. Espera la respuesta."
        ]
    },
    complimentBad: {
        hard: [
            "\"Guárdate la pomada. No tengo ninguna quemadura.\"",
            "\"Quien me habló así la última vez quería mis botas. ¿Tú qué quieres?\""
        ],
        soft: [
            "\"Eres amable. Pero no lo piensas, y se nota. No pasa nada.\"",
            "Una sonrisa incómoda que no sabe dónde ponerse. \"Nunca sé qué contestar a eso. ¿Hacemos como si no lo hubieras dicho?\""
        ]
    },
    friendlyGood: {
        hard: [
            "\"¿Qué?\" Luego, más bajo: \"Ah. Hola. Creía que venías a reclamar algo.\"",
            "Un golpe de barbilla. En esta parte del Bastión, eso vale por un abrazo."
        ],
        soft: [
            "\"¡Ah, hola! ¿Has comido, por lo menos?\" Eso va antes que todo lo demás.",
            "Te devuelve el saludo con las dos manos. En una había un cuenco; queda la mitad."
        ]
    },
    friendlyBad: {
        hard: [
            "\"¿Nos conocemos? No. Pues guarda esa mano.\"",
            "Mira tu gesto de arriba abajo, como si fuera una mancha. \"¿Has acabado?\""
        ],
        soft: [
            "\"Perdona. Hoy no. No es por ti.\" Puede que un poco sí.",
            "Una sonrisa se disculpa por ti y luego se vuelve, despacio, hacia otra cosa."
        ]
    },
    hugGood: {
        hard: [
            "El abrazo parece una llave de lucha. Dos palmadas en la espalda capaces de soltarte un pulmón. \"Ya está. No te acostumbres.\"",
            "\"Si se lo cuentas a alguien, digo que estabas llorando.\" Y, sin embargo, no eres tú quien tarda en soltar."
        ],
        soft: [
            "Te abraza como quien arropa a un niño. \"Ya está. Tiemblas. ¿Sabías que estabas temblando?\"",
            "La mejilla en tu hombro, un suspiro largo. \"Un poco más. Por favor. No mira nadie.\""
        ]
    },
    hugBad: {
        hard: [
            "\"Tócame y te rompo un dedo. Elige cuál.\"",
            "Una palma abierta en el pecho te mantiene a distancia. Se queda ahí hasta que lo entiendes."
        ],
        soft: [
            "\"No. Perdona, no es contra ti. No soporto que me toquen.\" A cambio, te ofrece una sonrisa.",
            "Detiene tus brazos a medio camino, sin brusquedad, y los devuelve a su sitio. \"Prefiero que hablemos.\""
        ]
    },
    flirtGood: {
        hard: [
            "\"Llevas diez minutos dando vueltas. Ve al grano: me gustas.\"",
            "\"Tienes agallas. O mala vista.\" Te mira de arriba abajo, sin prisa. \"En cualquier caso, sigue.\""
        ],
        soft: [
            "\"Ah. ¿Me... me lo dices a mí?\" Mira hacia atrás, por si acaso. No hay nadie más.",
            "\"Si contesto ahora mismo, diré una tontería.\" Tiene las orejas encendidas. \"Pero sí. Yo también.\""
        ]
    },
    flirtBad: {
        hard: [
            "\"Ni por una semana de raciones.\" Una pausa. \"Ni por dos.\"",
            "\"No. Y si insistes, lo digo más alto, para que lo disfruten todos.\""
        ],
        soft: [
            "\"Es un detalle, de verdad. Pero te estaría mintiendo, y mereces algo mejor que una mentira.\"",
            "\"No... así no.\" Los dedos retuercen el puño de la manga. \"¿No te enfadas conmigo?\""
        ]
    },
    dateGood: {
        hard: [
            "\"Vale. Pero si llegas tarde, me voy. Y me como tu parte.\"",
            "\"Una cita. Aquí. ¿Tú has visto este sitio?\" Una risa corta y ronca. \"Sí. Claro que sí.\""
        ],
        soft: [
            "\"¡Sí!\" Demasiado rápido, demasiado alto. Se tapa la boca. \"Digo... sí. Con gusto.\"",
            "\"Tendré que buscar una camisa sin agujeros.\" Una sonrisa. \"O con los agujeros bien puestos. Sí, iré.\""
        ]
    },
    dateBad: {
        hard: [
            "\"¿Tú y yo?\" La risa sale sola, y no es amable. \"No. Pero gracias, me hacía falta.\"",
            "\"Tengo una noche libre a la semana. No la voy a malgastar.\""
        ],
        soft: [
            "\"Te habrá costado preguntarlo.\" Un silencio. \"Es que no. Me da pena decírtelo.\"",
            "\"Mejor sigue siendo alguien con quien hablo. No tengo tanta gente así.\""
        ]
    },
    kissGood: {
        hard: [
            "\"Cállate y ven.\" Te agarra del cuello de la ropa, y asunto resuelto.",
            "El beso choca un poco con los dientes. \"Ay.\" Un taco, una risa. \"Otra vez. Pero mejor.\""
        ],
        soft: [
            "\"Sí.\" Una mano te toca la mejilla antes del beso, como para comprobar que estás ahí de verdad.",
            "\"Sí, quiero.\" El beso sabe a ceniza y a sopa. Ninguno de los dos se queja."
        ]
    },
    kissBad: {
        hard: [
            "\"Atrás.\" Una sola palabra. Retrocedes.",
            "\"No. ¿Qué te creías? ¿Que por decirte hola ya estaba hecho?\""
        ],
        soft: [
            "Dos dedos en tus labios te detienen. \"No. Eso no. Estábamos bien así, hablando.\"",
            "\"No.\" Se le quiebra un poco la voz. \"No te lo tomes a mal. Pero no.\" Te quedas donde estás."
        ]
    },
    jokeGreat: {
        hard: [
            "Una carcajada como un ladrido, un puñetazo en el hombro. \"Serás idiota.\" Es claramente un cumplido. El hombro lo duda.",
            "\"Joder, qué buena. Mañana la cuento yo y digo que es mía.\""
        ],
        soft: [
            "La risa llega hasta las lágrimas. \"Para, me duele la tripa.\" Se seca los ojos con la muñeca. \"Gracias. Hacía tiempo.\"",
            "\"¡Ay, qué malo es eso!\" Y vuelve el ataque de risa, con una mano en tu brazo para no caerse."
        ]
    },
    jokeFlat: {
        hard: [
            "\"He enterrado a gente más graciosa que tú.\"",
            "\"Cuéntasela a los guardias. Te encerrarán y nos dejarás en paz.\""
        ],
        soft: [
            "\"Espera, que lo pillo.\" Un esfuerzo sincero, el ceño fruncido. \"No. Pero lo has contado bien.\"",
            "Llega una risita, tarde y demasiado educada. \"La intención es lo que cuenta.\""
        ]
    },
    jokeHurt: {
        hard: [
            "\"Repítelo.\" Con mucha calma. \"Venga. Repítelo mirándome.\" No lo repites.",
            "\"Tienes suerte de que esté de buen humor.\" Nada en esa cara se parece al buen humor."
        ],
        soft: [
            "\"Ah.\" Baja la mirada. \"No pensaba que me vieras así.\"",
            "Asiente varias veces, demasiado rápido. \"No, no, tiene gracia. Soy yo.\" No tiene gracia, y la culpa es tuya."
        ]
    },
    badJokeOffended: {
        hard: [
            "\"Repite.\" Se sube las mangas, primero una, luego la otra. \"De este oído no oigo bien.\"",
            "\"Un día alguien te hará tragar esa lengua. Espero estar en primera fila.\""
        ],
        soft: [
            "\"¿Por qué dices esas cosas?\" Ni siquiera es un reproche. De verdad quiere saberlo.",
            "Abre la boca, la cierra. \"Me caías bien, ¿sabes?\" En pasado."
        ]
    },
    insult: {
        hard: [
            "\"¿Eso es todo? Mi madre los decía mejores en el desayuno.\"",
            "Un escupitajo cae a un dedo de tus pies. \"Y tú eres la mierda que dejan las Rondes a su paso.\""
        ],
        soft: [
            "Al principio, nada. Luego: \"Debes de tener un día horrible.\" Lo dice sin ironía, y eso cuesta encajarlo.",
            "\"Vale.\" Las manos buscan algo que ordenar y no encuentran nada. \"Vale.\""
        ]
    },
    spit: {
        hard: [
            "Se limpia el escupitajo con el pulgar, y el pulgar en tu manga. \"Ya te encontraré.\"",
            "\"Bien.\" Una sonrisa llena de dientes. \"Ahora ya sé a qué atenerme.\" Y se marcha sin volverse."
        ],
        soft: [
            "Se le llenan los ojos antes de terminar de limpiarse. Se aleja deprisa, para que no lo disfrutes.",
            "\"No te he hecho nada.\" Una manga por la mejilla, un paso atrás, luego otro. \"Nunca te he hecho nada.\""
        ]
    },
    intimidateSuccess: {
        hard: [
            "\"Vale, vale.\" Los puños siguen cerrados, pero abajo. \"Habla. Y rápido, antes de que cambie de idea.\"",
            "Una risita que suena falsa. \"Tú ganas. Hoy. ¿Qué quieres?\""
        ],
        soft: [
            "\"No hace falta que hagas eso.\" Le tiemblan las manos. \"Bastaba con pedirlo. Dime qué quieres.\"",
            "Encoge los hombros, como bajo un chaparrón. \"Sí. Vale. Lo que quieras. Pero no grites.\""
        ]
    },
    intimidateFailure: {
        hard: [
            "\"Acércate.\" Te hace un gesto amable con los dedos. \"¿No? Ya me parecía.\"",
            "\"Esta mañana me ha dado más miedo la sopa.\""
        ],
        soft: [
            "\"Tú no eres así.\" La voz no le tiembla. \"Y si lo eres, sigue siendo no.\"",
            "El miedo se le nota. Los pies, en cambio, no se mueven. \"No. Me das pena, pero no.\""
        ]
    },
    extortSuccess: {
        hard: [
            "{amount} fichas te golpean la palma. \"Gástalas pronto. Nunca se sabe lo que te puede pasar.\"",
            "\"{amount} fichas. Las cuento delante de ti, para que estemos de acuerdo en lo que me debes.\""
        ],
        soft: [
            "{amount} fichas, tibias de tanto apretarlas. \"Eran para comer. Pero cógelas.\"",
            "\"{amount} fichas.\" Un hilo de voz. \"Si de verdad las necesitas, bien. Si no, espero que duermas mal.\""
        ]
    },
    extortFailure: {
        hard: [
            "\"Ven a por ellas.\" Abre los brazos, con los bolsillos bien a la vista. No vas.",
            "\"Te has equivocado de puerta. Aquí las extorsiones las hago yo.\""
        ],
        soft: [
            "\"No. Hay gente que cuenta con estas fichas.\" Le tiembla la barbilla; la respuesta, en absoluto.",
            "\"Si tienes hambre, dilo. Pero así no te llevas nada.\""
        ]
    },
    scamFailure: {
        hard: [
            "\"Yo vendí esa misma historia hace diez años. La mía se tenía en pie.\"",
            "Tres palmadas lentas. \"Ahora lárgate, antes de que llame a alguien con menos sentido del humor.\""
        ],
        soft: [
            "\"Quería creerte.\" Las fichas vuelven a la bolsa, una a una. \"De verdad.\"",
            "\"Mientes mal.\" Lo dice casi con ternura. \"Es buena señal, ¿sabes?\""
        ]
    },
    pickpocketFailure: {
        hard: [
            "Te retuerce la muñeca antes de que llegues al fondo del bolsillo. \"¿Todavía quieres esta mano?\"",
            "\"Tres años sin que nadie se atreviera.\" Una sonrisa sin calor. \"Casi había olvidado lo bien que sienta apretar.\""
        ],
        soft: [
            "Te saca la mano del bolsillo, con suavidad, y te la devuelve. \"Podías haberlo pedido. Ahora ya no.\"",
            "Un sobresalto, y luego una mirada que duele más que una bofetada. \"Ah. Eras tú.\" Y se marcha."
        ]
    },
    giftExcellent: {
        hard: [
            "\"¿Qué quieres, que llore?\" El regalo desaparece rápido; la cara se aparta más rápido aún. \"Gracias. Ya está. Dicho.\"",
            "\"Al primero que lo toque le rompo los dientes.\" Seguramente sea el gracias más bonito que vas a recibir."
        ],
        soft: [
            "\"¿Para mí?\" Aprieta el regalo contra el pecho con las dos manos. \"Pienso dormir con él, te aviso.\"",
            "\"Te has acordado...\" La frase no va más allá. Un beso rápido en tu mejilla, y luego el rubor."
        ]
    },
    giftGood: {
        hard: [
            "\"¿Dónde está la trampa?\" Le da vueltas por todos lados. \"¿No hay? Bueno. Me lo quedo.\"",
            "Un gruñido. Tras pensárselo un poco: \"Gracias.\" A la palabra le falta práctica."
        ],
        soft: [
            "\"Ay, no hacía falta. Tú también tienes muy poco.\" Pero le brillan los ojos, y el regalo ya tiene dueño.",
            "\"Lo voy a compartir, ¿te importa?\" Ya está buscando con la mirada con quién."
        ]
    },
    giftRejected: {
        hard: [
            "\"A mí no se me compra. Bueno, con eso no.\"",
            "\"Llévate ese trasto antes de que lo tire.\""
        ],
        soft: [
            "\"No puedo aceptarlo.\" Te cierra los dedos sobre el regalo, con cuidado. \"Quédatelo. Te hará falta antes que a mí.\"",
            "\"No, de verdad. No sabría cómo devolvértelo, y no podría dormir.\""
        ]
    },
    npcGift: {
        hard: [
            "\"Coge {gift} antes de que cambie de idea. Y no me des las gracias, que me pone de los nervios.\"",
            "Recibes {gift}, de un empujón en el pecho. \"Pareces un cadáver. Me haces quedar mal.\""
        ],
        soft: [
            "\"He pensado en ti.\" Recibes {gift}, sacado de un bolsillo donde llevaba un rato esperando. \"No digas que no.\"",
            "\"Yo ya tengo lo que necesito.\" No es verdad, y se nota. Aun así, recibes {gift}."
        ]
    },
    npcGiftEmpty: {
        hard: [
            "\"Iba a darte algo.\" Los bolsillos están vacíos. Un taco. \"No mires, que es humillante.\"",
            "\"Para una vez que me apetece ser amable, no tengo nada. Vaya vida.\""
        ],
        soft: [
            "\"Espera, tenía...\" Se registra todos los bolsillos, dos veces. \"Creo que ya lo he dado. Qué cabeza. Mañana.\"",
            "\"Hoy no tengo nada.\" A falta de otra cosa, pone una mano sobre la tuya. Está tibia. \"Toma. Es todo lo que tengo.\""
        ]
    },
    npcRacket: {
        hard: [
            "\"{amount} fichas. He pasado una noche de perros, así que no discutas.\" Un hombro ya te corta el paso.",
            "Un dedo te toca el bolsillo, justo donde tintinea. \"{amount} fichas. Ya ves, tengo oído musical.\""
        ],
        soft: [
            "\"Necesito {amount} fichas.\" Evita tu mirada. \"No te las estoy pidiendo. Ojalá fuera pedir, pero no lo es.\"",
            "\"{amount} fichas y te dejo en paz.\" No es una voz hecha para esto. \"No me mires así. Por favor. Dámelas.\""
        ]
    },
    npcRacketPaid: {
        hard: [
            "Las {amount} fichas saltan una vez en la palma, para sopesarlas. \"Eres razonable. No me gusta la gente razonable, pero me viene bien.\"",
            "\"{amount}. Está todo.\" Un guiño. \"La próxima vez tenlas preparadas y ganamos tiempo.\""
        ],
        soft: [
            "Coge las {amount} fichas una a una, como si quemaran. \"No te pido que lo entiendas.\"",
            "\"Gracias.\" Se le escapa la palabra, en plena extorsión. Las {amount} fichas desaparecen, y tiene las mejillas rojas de vergüenza."
        ]
    },
    npcRacketRefused: {
        hard: [
            "Un silbido de admiración. \"Que no, ¿eh?\" Un dedo te cuenta los dientes desde lejos. \"Disfrútalos mientras estén todos.\"",
            "\"Tú lo has querido.\" Un escupitajo junto a tu bota. Muy junto. \"Yo lo apunto todo.\""
        ],
        soft: [
            "\"Vale.\" Un alivio fugaz, enseguida escondido. \"Vale. Olvida lo que he dicho.\"",
            "La mano cae. \"Ni siquiera sé qué habría hecho si hubieras dicho que sí.\" Te quedas con tus fichas."
        ]
    },
    npcScam: {
        hard: [
            "\"Permiso oficial. {amount} fichas.\" Un pulgar tapa el sello. \"No hagas preguntas, que me ofendo.\"",
            "\"{amount} fichas por el permiso. También puedes ir sin él. A los guardias les encanta la gente que va sin él.\""
        ],
        soft: [
            "\"Es un permiso. Bueno, ayuda.\" Elige la palabra con cuidado. \"{amount} fichas. A ti te hago precio.\"",
            "\"No quisiera que te metieras en líos.\" Aparece un permiso, un poco demasiado lejos de tus ojos. \"{amount} fichas, y podré dormir.\""
        ]
    },
    npcIntimidation: {
        hard: [
            "\"¿Sabes qué me gusta de ti?\" Un silencio. \"Yo tampoco. Así que ándate con ojo.\"",
            "Te sacude el hombro, despacio, como quien prepara un traje para un entierro. \"Cuídate mucho.\""
        ],
        soft: [
            "\"No soy mala persona.\" Le tiemblan un poco las manos. \"No hagas que me convierta en una.\"",
            "\"He tenido paciencia con todo el mundo durante mucho tiempo.\" Muy bajito. \"Se acabó. Quería que lo supieras por mí.\""
        ]
    },
    npcRumor: {
        hard: [
            "\"Tengo tres versiones de tu historia. En la mejor, le robas a un muerto.\" La sonrisa se ensancha. \"¿Por cuál empezamos?\"",
            "\"Una frase en la cola de las raciones, y mañana te escupen en la sopa. Una sola. Estoy eligiendo las palabras.\""
        ],
        soft: [
            "\"Me han hecho preguntas sobre ti.\" Los dedos juegan con un dobladillo. \"No he contestado. Por ahora. Me gustaría tener un motivo para seguir así.\"",
            "\"No me gusta ir contando cosas de la gente.\" Un suspiro apenado. \"Pero cuando me hacen daño, hablo. Es superior a mí.\""
        ]
    },
    npcCounterSuccess: {
        hard: [
            "Se le tensan las aletas de la nariz, cierra los puños, los abre. \"Tú y yo nos veremos cuando esté oscuro.\" Y un paso atrás.",
            "\"Eh, eh.\" Levanta las manos, fingiendo que le hace gracia. \"Si muerde.\" Pero el paso atrás es de verdad."
        ],
        soft: [
            "El valor prestado se esfuma de golpe. \"Perdón. Perdón. No sé qué me ha dado.\"",
            "\"No me hagas daño.\" Un brazo se ha levantado delante de la cara, por costumbre. Esa costumbre no se la has enseñado tú."
        ]
    },
    npcCounterFailure: {
        hard: [
            "\"Repítelo, con la voz más grave.\" Un dedo te corrige la postura. \"Y la espalda recta cuando amenaces a la gente.\"",
            "La risa es franca, casi cálida. \"Ay, qué bien me ha sentado. Vuelve cuando quieras.\""
        ],
        soft: [
            "\"¿Ves? Tú también finges.\" La voz es suave, y nada retrocede. \"Yo, al menos, tengo un motivo.\"",
            "Un parpadeo, y nada más. \"Me han dicho cosas peores. En casa.\" No se te ocurre qué contestar."
        ]
    }
};
