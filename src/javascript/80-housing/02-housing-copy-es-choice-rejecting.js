"use strict";

/* Housing Copy — ES: housing choices — rejecting. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.es = setup.Housing.copy.es || {};

setup.Housing.copy.es.choicePassages = setup.Housing.copy.es.choicePassages || {};
setup.Housing.copy.es.choicePassages.rejecting = [
  [
    "El trozo de carbón vuelve a caer sobre la mesa.",
    "Me pidieron que te encontrara una cama, no que te diera la bienvenida. Eres una boca más. Un par de manos más, eso está por ver. Busca trabajo, y rápido. Así al menos la gente sabrá por qué te da de comer.",
    "Nuestras murallas no se estiran para alojar a cada recién llegado indeseado. Cada cama concedida a un extraño es una cama que alguien de aquí considerará desperdiciada, así que procura no darles la razón.",
    "Como el Consejo insiste en que se te dé alojamiento, hay dos posibilidades. La primera es una habitación con {name}. Es rudimentaria, pero quien la ocupa ya ha reparado lo suficiente como para evitar una ruina inmediata.",
    "{roommateOpinion}",
    "La otra es un «apartamento» privado: una ventana agrietada, una pared húmeda y una puerta que solo cierra si se levanta. Al menos no impondrías tu compañía a nadie, aunque todas las reparaciones correrían por tu cuenta.",
    "Elige."
  ],
  [
    "El médico deja que el carbón ruede entre dos pilas de expedientes.",
    "Tu pasado probablemente sea tan complicado como el de todos los demás y no me resulte más útil. Ya estoy perdiendo tiempo médico con papeleo; no perderé más escuchando excusas preparadas por el camino. Deberías buscar empleo, suponiendo, claro está, que seas capaz de hacer algo útil, cosa que no salta precisamente a la vista.",
    "Los barrios bajos están abarrotados de personas que llegaron antes que tú y tenían mejores motivos para necesitar espacio. Aun así, estoy obligado a encontrarte uno.",
    "Puedes compartir con {name}. El lugar es pobre, pero alguien lo bastante competente para vivir allí ya ha hecho algunas reparaciones.",
    "{roommateOpinion}",
    "O una habitación para ti. Es húmeda, fría, la ventana está agrietada y la puerta cierra cuando le da la gana. Al menos no le amargarás el sueño a nadie.",
    "¿Cuál?"
  ],
  [
    "El médico mira por encima de tu hombro la cola que espera, y se toma su tiempo para que lo notes.",
    "El Consejo me ha enviado otro expediente con más huecos que respuestas. Me da igual cómo llames a tu vida anterior. Me importa que esta no se convierta en la carga de todos los demás. Gánate el sustento. Ya tenemos más que suficientes refugiados, vagabundos e inválidos oportunos como para añadir otra carga permanente.",
    "Me quedan dos plazas en el registro.",
    "Una con {name}. Es pequeña, pero alguien ya se tomó la molestia de hacerla habitable.",
    "{roommateOpinion}",
    "La otra sería para ti. Una grieta en el cristal, agua en la pared, un cerrojo que hay que forzar hacia arriba. Podrás quejarte directamente al moho.",
    "Decide."
  ],
  [
    "Durante un instante, el médico observa la abarrotada sala de espera al otro lado de la cortina.",
    "Te ahorro el discurso sobre la integración. La gente de aquí no te quiere. Todavía no, quizá nunca. Hazte al menos lo bastante útil para que prefieran tenerte de este lado de la Puerta.",
    "Tienes suerte de que el Consejo aún clasifique dos habitaciones de los barrios bajos como habitables. Yo emplearía esa palabra con más cautela.",
    "La primera opción te instalaría con {name}. La habitación es precaria, pero la persona que ya vive allí la ha reparado parcialmente.",
    "{roommateOpinion}",
    "Si no, una habitación para ti que deja pasar el agua y cierra mal. Nadie ha pedido la llave desde hace tiempo. Supongo que eso te da una oportunidad.",
    "¿Qué carga prefieres?"
  ],
  [
    "El médico traza una línea corta en el formulario y vuelve a mirarte.",
    "Eres otro desconocido más que pide espacio en un asentamiento al que no le sobra ninguno. Tu biografía no ensanchará las murallas, así que guárdatela a menos que pueda cargar madera. El Bastión no necesita otra boca con un pasado elaborado y las manos vacías. Quizá el trabajo convenza a la gente de que admitirte no fue un error.",
    "Nuestras murallas no se estiran para alojar a cada recién llegado indeseado. Cada cama concedida a un extraño es una cama que alguien de aquí considerará desperdiciada, así que procura no darles la razón.",
    "El primero se comparte con {name}. El techo aguanta, la estufa funciona y lo más urgente ya está arreglado.",
    "{roommateOpinion}",
    "El segundo está vacío. Ventana agrietada, pared húmeda, puerta que se atasca. Tus cosas y tus problemas serán toda tu compañía.",
    "Elige."
  ],
  [
    "El trozo de carbón vuelve a caer sobre la mesa.",
    "Se espera que te encuentre una cama sin saber si puedes aportar algo a cambio. No confundas obediencia administrativa con confianza en ti. Necesitarás empleo, preferiblemente algo real y no un talento que solo existe cuando lo describes. Aquí hay poca paciencia para los supervivientes decorativos.",
    "Me quedan dos alojamientos.",
    "Puedes compartir con {name}. El lugar es pobre, pero alguien lo bastante competente para vivir allí ya ha hecho algunas reparaciones.",
    "{roommateOpinion}",
    "O una habitación para ti, tan descuidada que hasta los ladrones se equivocarán de puerta. Humedad, cristal roto, cerradura caprichosa: todo incluido.",
    "¿Cuál?"
  ],
  [
    "El médico deja que el carbón ruede entre dos pilas de expedientes.",
    "Fuera lo que fueras en el exterior, has llegado necesitando un techo de gente que ya tiene demasiado poco. Ese es el único hecho relevante hasta que demuestres lo contrario. Hazte útil. Por ahora, lo único que cualquiera puede ver es a otro desconocido consumiendo comida, espacio y tiempo administrativo.",
    "Para dormir, es esto o la calle.",
    "Uno de esos espacios se comparte con {name}. Quien vive allí ha reparado las peores partes, lo que ya es más esfuerzo del que puedo prometer por parte del próximo ocupante.",
    "{roommateOpinion}",
    "O una habitación vacía. La pared rezuma, la ventana está agrietada y hay que levantar la puerta para cerrarla. Más o menos la idea que tiene el Bastión de la hospitalidad.",
    "Decide."
  ],
  [
    "El carbón golpea la mesa con un chasquido seco.",
    "He oído suficientes historias trágicas para saber que ninguna vacía una cama ni llena un almacén. Guárdate la tuya y demuestra que puedes hacer algo útil. Consigue trabajo y demuestra que sabes conservarlo. Hasta entonces, no veo ningún motivo para suponer que eres diferente de las demás cargas que mandan detrás de esta cortina.",
    "Tienes suerte de que el Consejo aún clasifique dos habitaciones de los barrios bajos como habitables. Yo emplearía esa palabra con más cautela.",
    "La primera opción te instalaría con {name}. La habitación es precaria, pero la persona que ya vive allí la ha reparado parcialmente.",
    "{roommateOpinion}",
    "La segunda te ofrece soledad a cambio de una ventana partida, una pared húmeda y una puerta que exige ambas manos y paciencia. Nadie la reparará por ti.",
    "¿Qué carga prefieres?"
  ],
  [
    "Durante un instante, el médico observa la abarrotada sala de espera al otro lado de la cortina.",
    "Tu expediente no inspira confianza, aunque al menos es breve. Tengo enfermedades reales de las que ocuparme, así que la cuestión de tu valor tendrá que resolverse con trabajo. Si quieres entrar en el corazón de la vida colectiva, empieza por pagar ese privilegio con esfuerzo. Los discursos sentimentales no transportan barriles de agua.",
    "Nuestras murallas no se estiran para alojar a cada recién llegado indeseado. Cada cama concedida a un extraño es una cama que alguien de aquí considerará desperdiciada, así que procura no darles la razón.",
    "Como el Consejo insiste en que se te dé alojamiento, hay dos posibilidades. La primera es una habitación con {name}. Es rudimentaria, pero quien la ocupa ya ha reparado lo suficiente como para evitar una ruina inmediata.",
    "{roommateOpinion}",
    "La otra es un «apartamento» privado: una ventana agrietada, una pared húmeda y una puerta que solo cierra si se levanta. Al menos no impondrías tu compañía a nadie, aunque todas las reparaciones correrían por tu cuenta.",
    "Elige."
  ],
  [
    "El médico traza una línea corta en el formulario y vuelve a mirarte.",
    "El Bastión te ha admitido porque dejar a la gente fuera resulta desagradable, no porque todos los de dentro quisieran otra boca. Lo que ocurra ahora es problema tuyo. Busca un capataz dispuesto a correr el riesgo de contratarte. Tal vez una competencia visible corrija la impresión que das actualmente.",
    "Los barrios bajos están abarrotados de personas que llegaron antes que tú y tenían mejores motivos para necesitar espacio. Aun así, estoy obligado a encontrarte uno.",
    "Puedes compartir con {name}. El lugar es pobre, pero alguien lo bastante competente para vivir allí ya ha hecho algunas reparaciones.",
    "{roommateOpinion}",
    "O puedes aceptar una habitación vacía para ti solo. Está húmeda, mal aislada y tiene una puerta que hay que levantar para encajarla en el marco. Puede convenirle a alguien que prefiera que no lo observen.",
    "¿Cuál?"
  ],
  [
    "El trozo de carbón vuelve a caer sobre la mesa.",
    "No sé casi nada de ti y, francamente, no tengo ningún deseo de corregir esa carencia. Tengo pacientes que atender, no desechos que catalogar. Si mereces el espacio que ocupas dependerá de lo que hagas a continuación. Deberías trabajar, aunque solo sea para ahorrarnos a los demás el gasto de mantenerte. La aceptación quizá llegue después, pero yo no contaría con que fuera pronto.",
    "Ya casi no quedan habitaciones, solo espacios que todavía no se han derrumbado de forma lo bastante definitiva como para eliminarlos de la lista.",
    "Uno de esos espacios se comparte con {name}. Quien vive allí ha reparado las peores partes, lo que ya es más esfuerzo del que puedo prometer por parte del próximo ocupante.",
    "{roommateOpinion}",
    "La otra opción es privada y está completamente descuidada: cristal agrietado, yeso húmedo y una puerta que discute con sus bisagras. Estarías solo con las consecuencias.",
    "Decide."
  ],
  [
    "El médico deja que el carbón ruede entre dos pilas de expedientes.",
    "Tu pasado probablemente sea tan complicado como el de todos los demás y no me resulte más útil. Ya estoy perdiendo tiempo médico con papeleo; no perderé más escuchando excusas preparadas por el camino. No confundas que te den cobijo con que te quieran aquí. Una ocupación útil es tu primera oportunidad de reducir esa diferencia.",
    "Tienes suerte de que el Consejo aún clasifique dos habitaciones de los barrios bajos como habitables. Yo emplearía esa palabra con más cautela.",
    "La primera opción te instalaría con {name}. La habitación es precaria, pero la persona que ya vive allí la ha reparado parcialmente.",
    "{roommateOpinion}",
    "La segunda te ofrece soledad a cambio de una ventana partida, una pared húmeda y una puerta que exige ambas manos y paciencia. Nadie la reparará por ti.",
    "¿Qué carga prefieres?"
  ],
  [
    "El carbón golpea la mesa con un chasquido seco.",
    "El Consejo me ha enviado otro expediente con más huecos que respuestas. Me da igual cómo llames a tu vida anterior. Me importa que esta no se convierta en la carga de todos los demás. Gánate la comida. Quizá los habitantes perdonen tu presencia cuando vean algún beneficio a cambio del espacio que ocupas.",
    "Nuestras murallas no se estiran para alojar a cada recién llegado indeseado. Cada cama concedida a un extraño es una cama que alguien de aquí considerará desperdiciada, así que procura no darles la razón.",
    "Como el Consejo insiste en que se te dé alojamiento, hay dos posibilidades. La primera es una habitación con {name}. Es rudimentaria, pero quien la ocupa ya ha reparado lo suficiente como para evitar una ruina inmediata.",
    "{roommateOpinion}",
    "La otra es un «apartamento» privado: una ventana agrietada, una pared húmeda y una puerta que solo cierra si se levanta. Al menos no impondrías tu compañía a nadie, aunque todas las reparaciones correrían por tu cuenta.",
    "Elige."
  ],
  [
    "Durante un instante, el médico observa la abarrotada sala de espera al otro lado de la cortina.",
    "No tengo tiempo ni paciencia para averiguar qué parte de tu historia es desgraciada y qué parte resulta conveniente. Podrás demostrar tu valor al salir de esta sala. Busca trabajo antes de empezar a inventar razones para no hacerlo. Oigo suficientes excusas en esta sala como para reconocerlas antes de que se pronuncien.",
    "Los barrios bajos están abarrotados de personas que llegaron antes que tú y tenían mejores motivos para necesitar espacio. Aun así, estoy obligado a encontrarte uno.",
    "Puedes compartir con {name}. El lugar es pobre, pero alguien lo bastante competente para vivir allí ya ha hecho algunas reparaciones.",
    "{roommateOpinion}",
    "O puedes aceptar una habitación vacía para ti solo. Está húmeda, mal aislada y tiene una puerta que hay que levantar para encajarla en el marco. Puede convenirle a alguien que prefiera que no lo observen.",
    "¿Cuál?"
  ],
  [
    "El médico traza una línea corta en el formulario y vuelve a mirarte.",
    "Eres otro desconocido más que pide espacio en un asentamiento al que no le sobra ninguno. Tu biografía no ensanchará las murallas, así que guárdatela a menos que pueda cargar madera. Te han admitido, no adoptado. Encuentra empleo y quizá la gente acabe dejando de tratarte como basura arrastrada hasta la puerta.",
    "Ya casi no quedan habitaciones, solo espacios que todavía no se han derrumbado de forma lo bastante definitiva como para eliminarlos de la lista.",
    "Uno de esos espacios se comparte con {name}. Quien vive allí ha reparado las peores partes, lo que ya es más esfuerzo del que puedo prometer por parte del próximo ocupante.",
    "{roommateOpinion}",
    "La otra opción es privada y está completamente descuidada: cristal agrietado, yeso húmedo y una puerta que discute con sus bisagras. Estarías solo con las consecuencias.",
    "Decide."
  ],
  [
    "El trozo de carbón vuelve a caer sobre la mesa.",
    "Se espera que te encuentre una cama sin saber si puedes aportar algo a cambio. No confundas obediencia administrativa con confianza en ti. La colectividad no tiene afecto que malgastar en alguien que solo consume. Produce algo, repara algo o transporta algo; después podrás pedir que te consideren uno de los suyos.",
    "Tienes suerte de que el Consejo aún clasifique dos habitaciones de los barrios bajos como habitables. Yo emplearía esa palabra con más cautela.",
    "La primera opción te instalaría con {name}. La habitación es precaria, pero la persona que ya vive allí la ha reparado parcialmente.",
    "{roommateOpinion}",
    "La segunda te ofrece soledad a cambio de una ventana partida, una pared húmeda y una puerta que exige ambas manos y paciencia. Nadie la reparará por ti.",
    "¿Qué carga prefieres?"
  ],
  [
    "El médico deja que el carbón ruede entre dos pilas de expedientes.",
    "Fuera lo que fueras en el exterior, has llegado necesitando un techo de gente que ya tiene demasiado poco. Ese es el único hecho relevante hasta que demuestres lo contrario. Encuentra una tarea adecuada a las capacidades que hayan sobrevivido al viaje. Preferiría no descubrir que tu principal habilidad consiste en necesitar ayuda.",
    "Nuestras murallas no se estiran para alojar a cada recién llegado indeseado. Cada cama concedida a un extraño es una cama que alguien de aquí considerará desperdiciada, así que procura no darles la razón.",
    "Como el Consejo insiste en que se te dé alojamiento, hay dos posibilidades. La primera es una habitación con {name}. Es rudimentaria, pero quien la ocupa ya ha reparado lo suficiente como para evitar una ruina inmediata.",
    "{roommateOpinion}",
    "La otra es un «apartamento» privado: una ventana agrietada, una pared húmeda y una puerta que solo cierra si se levanta. Al menos no impondrías tu compañía a nadie, aunque todas las reparaciones correrían por tu cuenta.",
    "Elige."
  ],
  [
    "El carbón golpea la mesa con un chasquido seco.",
    "He oído suficientes historias trágicas para saber que ninguna vacía una cama ni llena un almacén. Guárdate la tuya y demuestra que puedes hacer algo útil. Un empleo no te hará respetable por sí solo, pero no tenerlo confirmará con gran eficacia varias suposiciones poco amables.",
    "Los barrios bajos están abarrotados de personas que llegaron antes que tú y tenían mejores motivos para necesitar espacio. Aun así, estoy obligado a encontrarte uno.",
    "Puedes compartir con {name}. El lugar es pobre, pero alguien lo bastante competente para vivir allí ya ha hecho algunas reparaciones.",
    "{roommateOpinion}",
    "O puedes aceptar una habitación vacía para ti solo. Está húmeda, mal aislada y tiene una puerta que hay que levantar para encajarla en el marco. Puede convenirle a alguien que prefiera que no lo observen.",
    "¿Cuál?"
  ],
  [
    "Durante un instante, el médico observa la abarrotada sala de espera al otro lado de la cortina.",
    "Tu expediente no inspira confianza, aunque al menos es breve. Tengo enfermedades reales de las que ocuparme, así que la cuestión de tu valor tendrá que resolverse con trabajo. Empieza por los patios, los talleres o las cocinas. Allí, al menos, podrán juzgar de qué eres realmente capaz en lugar de depender de lo que tú decidas afirmar.",
    "Ya casi no quedan habitaciones, solo espacios que todavía no se han derrumbado de forma lo bastante definitiva como para eliminarlos de la lista.",
    "Uno de esos espacios se comparte con {name}. Quien vive allí ha reparado las peores partes, lo que ya es más esfuerzo del que puedo prometer por parte del próximo ocupante.",
    "{roommateOpinion}",
    "La otra opción es privada y está completamente descuidada: cristal agrietado, yeso húmedo y una puerta que discute con sus bisagras. Estarías solo con las consecuencias.",
    "Decide."
  ],
  [
    "El médico traza una línea corta en el formulario y vuelve a mirarte.",
    "El Bastión te ha admitido porque dejar a la gente fuera resulta desagradable, no porque todos los de dentro quisieran otra boca. Lo que ocurra ahora es problema tuyo. El trabajo es aquí el primer precio de la aceptación. Queda por ver si puedes pagarlo.",
    "Tienes suerte de que el Consejo aún clasifique dos habitaciones de los barrios bajos como habitables. Yo emplearía esa palabra con más cautela.",
    "La primera opción te instalaría con {name}. La habitación es precaria, pero la persona que ya vive allí la ha reparado parcialmente.",
    "{roommateOpinion}",
    "La segunda te ofrece soledad a cambio de una ventana partida, una pared húmeda y una puerta que exige ambas manos y paciencia. Nadie la reparará por ti.",
    "¿Qué carga prefieres?"
  ]
];
