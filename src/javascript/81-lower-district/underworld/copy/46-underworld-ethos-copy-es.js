"use strict";
/* v071: localized persistent underworld dilemmas. */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};
Object.assign(setup.translations.es, {
  "underworld071.member.mark": "Miembro reconocido de la red",
  "underworld071.contact.askBar": "Pedir a {name} que te presente al jefe",
  "underworld071.contact.ask": "Pedir que te presenten al jefe",
  "underworld071.contact.notHere": "Debes hablar con un miembro de la red dentro del bar.",
  "underworld071.contact.refused": "{name} te interrumpe antes de que termines. «Tú pides un nombre. Yo tengo que seguir viviendo aquí mañana.» Acerca el vaso y se vuelve hacia la sala. No consigues que te presenten a nadie.",
  "underworld071.contact.revealed": "{name} te observa un rato. «Mañana pregunta por {boss}». Se inclina un poco. «Y si te preguntan quién te dio el nombre, di que lo oíste en la barra. Ya tengo bastantes problemas».",
  "underworld071.contact.already": "Ya tienes una presentaci\u00f3n con el jefe.",
  "underworld071.contact.success": "{name} acepta presentarte a {boss}. A partir de ma\u00f1ana.",
  "underworld071.contact.tryAgain": "{name} se niega a presentarte. Quiz\u00e1 otra noche.",
  "underworld071.gossip.ask": "Escuchar rumores sobre la gente cercana al jefe (30 min)",
  "underworld071.gossip.found": "Dos clientes hablan de alguien cercano al padrino. «{name}», susurra uno. «Dicen que [[fav|lo|la]] protege especialmente.» «O quiere que lo creamos», replica el otro. En cuanto miras hacia ellos, se ponen a hablar de las bebidas. Has oído el nombre; lo demás son rumores.",
  "underworld071.gossip.missed": "«[[fav|El protegido|La protegida]] del padrino, ¿tú crees que...?». Un vaso golpea la mesa. «Te digo que no es asunto nuestro». La conversación vuelve a los dados, demasiado deprisa y demasiado fuerte. No consigues ningún nombre.",
  "underworld071.choice.inquire": "Intentar averiguar mediante persuasi\u00f3n si puede pagar",
  "underworld071.choice.gentle": "Pedir el pago sin violencia f\u00edsica",
  "underworld071.choice.goods": "Tomar comida o agua para ti en lugar del pago",
  "underworld071.choice.labor": "Exigir que limpie sin paga la trastienda del bar",
  "underworld071.choice.strike": "Golpear para intentar cobrar",
  "underworld071.inquiry.unclear": "Formulas la pregunta por tercera vez, con otras palabras. «¿Pero qué quieres que te diga?», responde la persona. «¿Que puedo pagar? Ya te he dicho que no». «Te pregunto si me cuentas toda la verdad». «Y yo te pregunto cómo se supone que debo demostrarlo». Te marchas con la negativa y tus sospechas. Sigues sin saber si ha escondido dinero.",
  "underworld071.inquiry.hiding": "La persona responde demasiado deprisa. «No, de verdad, no hay nada.» Luego mira una tabla del suelo. Lo que esconde allí podría saldar la deuda; no sabes qué tendría que sacrificar esa casa después.",
  "underworld071.inquiry.canPay": "La persona acaba admitiendo que el dinero existe. «Sí, puedo reunirlo. ¿Y después qué?» La pregunta queda entre los dos. Se puede pagar a la red y quedarse sin lo demás.",
  "underworld071.inquiry.short": "La persona vacía sus bolsillos y abre después una caja vacía. «¿Quieres contar también los botones?», pregunta. Casi lo haces. Ni sumando todo lo que queda alcanza para pagar lo exigido.",
  "underworld071.gentle.refused": "Pides la suma sin levantar la voz. «Gracias por no gritar», responde la persona. «Algo es algo». Espera a que termines y niega con la cabeza. «Pero eso no cambia lo que pides. No puedo entregarte esa cantidad así como así». No recibes ningún pago, a pesar del tono tranquilo.",
  "underworld071.gentle.paid": "{name} junta {amount} fichas en el borde de la mesa. «Puedes decirle a tu jefe que te las di sin armar un escándalo.» «Sin escándalo, ¿me oyes? Pero no te creas que te estoy invitando a volver.» Te llevas el dinero sin recurrir a la violencia.",
  "underworld071.goods.empty": "No queda comida ni agua que puedas quitar al hogar.",
  "underworld071.goods.food": "Coges una ración del estante. «Esa la había apartado», dice la persona sin intentar quitártela. Te llevas la comida para ti. El jefe sigue esperando el pago en fichas.",
  "underworld071.goods.water": "Tomas una medida de agua de la reserva. «Por lo menos no la derrames», dice la persona a tu espalda. Es una petición tan corriente que te acompaña hasta la puerta. Te quedas el agua; el jefe todavía no ha cobrado sus fichas.",
  "underworld071.labor.already": "Esta persona ya te debe trabajo forzado. No puedes repetir la misma exigencia.",
  "underworld071.labor.forced": "Le ordenas limpiar gratis la trastienda del bar. «¿Y cuánto me descuentas de la deuda?», pregunta. Le explicas que sigue debiendo toda la suma. «Ah. O sea que no es para pagar». Parece que va a protestar, mira tus manos y se calla. «Está bien. Iré». Ahora le has impuesto esa tarea, mientras el jefe sigue esperando sus fichas.",
  "underworld071.strike.resisted": "Das el primer golpe, pero la persona se zafa y grita. «¡Eh!», se oye detrás de una contraventana. «¿Todavía no habéis terminado?». Se abren otras ventanas. Te marchas sin cobrar las fichas.",
  "underworld071.strike.other": "Después de los golpes, la persona te ofrece {amount} fichas. «No hay más», dice con voz temblorosa. Coges el dinero. Nadie pregunta si vas a volver.",
  "underworld071.strike.beloved": "{name} cae al suelo bajo tus golpes. Alguien se acerca, pero otra persona le detiene: «Espera. Sabes a quién protege el padrino». Antes del anochecer, el asunto llega a sus oídos. Quedas fuera de la red; sus hombres irán a por ti.",
  "underworld071.boss.grateful": "El jefe vuelve a leer el informe al llegar al nombre de alguien cercano. «¿No has cobrado nada?». Lo confirmas. «¿Y tampoco has intentado convencerla?». Explicas lo ocurrido. Asiente una sola vez. «Bien. Has hecho lo correcto. Habría preferido no ver nunca ese nombre en una orden de cobro». Cierra el registro y te da las gracias sin más explicaciones.",
  "underworld071.bar.banned": "El portero te reconoce antes de que llegues a su altura. «No empieces», murmura. «Me he enterado de lo que pasó». Cierra la puerta y deja las voces del bar al otro lado. Ni el bar ni la red te recibirán.",
  "underworld071.revenge.street": "Los hombres del jefe te esperan: enfrentarlos",
  "underworld071.revenge.title": "Los hombres del jefe",
  "underworld071.revenge.intro": "Tres hombres esperan junto al muro. El más joven te mira y aparta los ojos. «Haz lo que te han mandado», murmura el mayor. «No quiero que esto se alargue.» Te cierran el paso. El padrino no te ha perdonado.",
  "underworld071.revenge.pay": "Pagarles por un poco de tiempo",
  "underworld071.revenge.flee": "Intentar huir",
  "underworld071.revenge.fight": "Intentar defenderte",
  "underworld071.revenge.endure": "Aceptar el castigo",
  "underworld071.revenge.paid": "Entregas {money} fichas a los hombres del padrino. El más joven las cuenta. «¿Ya está? ¿Nos vamos?» El mayor cierra la mano sobre el dinero. «Por esta noche.» Te dejan pasar, pero la persecución continúa.",
  "underworld071.revenge.maimed": "Cuando caes, uno de los hombres vuelve a levantar el brazo. «Basta», dice el más joven. «Ya ves que se acabó». «Tú no decides cuándo se acaba». Aun así, no llega otro golpe. Se alejan discutiendo ya de otra cosa. Sobrevives, pero la herida te dejará secuelas. El castigo no borra el rencor del padrino.",
  "underworld071.revenge.escaped": "Consigues escapar. A tu espalda, uno de los hombres grita que tomen el otro paso. Otro responde que ya no te ve. Por ahora estás fuera de su alcance; el padrino no ha detenido la persecución.",
  "underworld071.pardon.ask": "Pedir perd\u00f3n y ofrecer una reparaci\u00f3n",
  "underworld071.pardon.tooSoon": "Te deja hablar, pero luego mira por encima de tu hombro. «Vienes a pedir perdón porque ahora duermes mal. Yo ya dormía mal antes.» Se aleja. Por el momento no quiere hablar de perdón.",
  "underworld071.pardon.needMoney": "No puedes devolverle las {money} fichas necesarias.",
  "underworld071.pardon.refused": "«¿Quieres que diga que está olvidado?» Niega con la cabeza. «Tú intentas salir de esta historia. Yo todavía vivo dentro de ella.» Se niega a retirar a los hombres del padrino.",
  "underworld071.pardon.accepted": "Ella cuenta las {money} fichas una vez y las deja a un lado sin guardarlas. «Haré que retiren a los hombres», dice. Intentas agradecérselo. «No. Escucha. No te estoy haciendo un favor. Solo quiero que dejen de venir a hablarme de lo que me hiciste». Por fin recoge el dinero. Termina la persecución, pero no te lo ha perdonado todo, y el bar y la red te quedan prohibidos para siempre.",
  "underworld071.track.search": "Buscar discretamente al jefe",
  "underworld071.track.attack": "Intentar matar al jefe al encontrarlo",
  "underworld071.track.found": "Ves al padrino en la sala de juego. Se detiene junto a una mesa, escucha la queja de un jugador y le contesta algo que no alcanzas a oír. El hombre se ríe demasiado deprisa, como si esperara permiso. Consigues observar al padrino sin llamar su atención. Está aquí en persona y esta noche tienes ocasión de acercarte.",
  "underworld071.track.outOfSight": "Has seguido la pista hasta aquí, pero el jefe no está en persona. Desde donde estás, no hay forma de alcanzarlo.",
  "underworld071.track.missed": "Has visto al padrino en la sala, pero cada vez que intentas acercarte, alguien se cruza o la gente te tapa la vista. Cambias de sitio demasiado a menudo. Una persona te mira fijamente; no sabes qué ha notado. Hoy no has encontrado una forma discreta de acercarte al padrino.",
  "underworld071.track.failed": "No llegas hasta el padrino. Uno de sus hombres te corta el paso; otro le grita que se aleje. Logras huir, con heridas graves. Ya saben que intentaste matarlo y vuelven a perseguirte.",
  "underworld071.track.killed": "El padrino ya no se levanta. Uno de sus hombres busca a alguien que dé órdenes; durante un instante nadie responde. La persecución ordenada en su nombre termina con él. Pero quienes le eran fieles te han visto y no van a olvidarlo."
});

// v0.2.134: earned Upper District entry during an exile pursuit.
setup.translations.es["underworld134.gate.action"] = "Intentar entrar discretamente en el Barrio Alto";
setup.translations.es["underworld134.gate.success"] = "Logras cruzar el control, pero el acceso será temporal.";
setup.translations.es["underworld134.gate.failure"] = "Los guardias te rechazan. Hoy no podrás volver a intentarlo.";

Object.assign(setup.translations.es, {
  "underworld071.track.scheduleRumour": "Dos habituales hablan de las visitas del padrino al Registro de Cobre, entre las siete y las diez de la noche. No va todas las noches.",
  "underworld071.track.scheduleKnown": "Has conseguido seguir la pauta de sus visitas: la próxima noche probable es el {date}, entre las 19 y las 22 h. No es una garantía de que aparezca."
});
