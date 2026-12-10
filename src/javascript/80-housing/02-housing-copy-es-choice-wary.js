"use strict";

/* Housing Copy — ES: housing choices — wary. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.es = setup.Housing.copy.es || {};

setup.Housing.copy.es.choicePassages = setup.Housing.copy.es.choicePassages || {};
setup.Housing.copy.es.choicePassages.wary = [
  [
    "El trozo de carbón vuelve a caer sobre la mesa.",
    "No sé casi nada de ti, y no voy a perder la tarde decidiendo si eso debería tranquilizarme. Tengo pacientes esperando. Lo que importa ahora es si te vuelves útil o si sigues siendo otra incertidumbre detrás de las murallas. Deberías buscar trabajo pronto. La gente tolera mejor una cara desconocida cuando se gana su comida, y ahora mismo sigues siendo una cara muy desconocida.",
    "Nuestras murallas no se expanden cada vez que otro desconocido pide refugio. Recibirás un lugar, pero no lo confundas con confianza.",
    "Hay dos posibilidades. La primera es una habitación ya ocupada por {name}. Es básica, aunque quien vive allí ha reparado lo suficiente para que el lugar resulte utilizable.",
    "{roommateOpinion}",
    "O una habitación para ti que nadie reclamaba: ventana agrietada, pared húmeda, puerta torcida. Si algo se rompe, te tocará a ti ver cómo arreglarlo.",
    "¿Cuál eliges?"
  ],
  [
    "El médico deja que el carbón ruede entre dos pilas de expedientes.",
    "Tu expediente es escaso, tus intenciones vagas y la sala de espera está llena. No tengo tiempo para investigar a la persona que afirmas haber sido. Te juzgaré por lo que hagas aquí. Encuentra empleo antes de que alguien tenga que recordártelo. El Bastión ya carga con suficientes personas cuya utilidad sigue siendo meramente teórica.",
    "Quedan unos pocos espacios en los barrios bajos, principalmente porque nadie que tuviera elección los quiso. Eso es lo que hay disponible.",
    "Una de las direcciones se comparte con {name}. Quien ya vive allí ha arreglado los peores desperfectos, por lo que es menos miserable que una habitación vacía.",
    "{roommateOpinion}",
    "La otra dirección sería solo para ti, junto con su cristal partido, su pared húmeda y su puerta mal encajada. La intimidad quizá compense una parte; las reparaciones tendrán que compensar el resto.",
    "¿Cuál vas a aceptar?"
  ],
  [
    "El carbón golpea la mesa con un chasquido seco.",
    "Hay demasiados espacios en blanco en este expediente y demasiada gente al otro lado de la cortina para que yo los rellene. Tu conducta a partir de ahora tendrá que hablar por ti. Tendrás que demostrar que puedes contribuir. Un salario es importante, pero convencer a la gente de que no eres otra carga permanente lo será aún más.",
    "El refugio escasea, y cada nueva asignación llama la atención de quienes llevan más tiempo esperando que tú. Tenlo presente.",
    "Puedo alojarte con {name}. La habitación es estrecha pero está parcialmente reparada, y al menos alguien ya sabe qué partes amenazan con venirse abajo.",
    "{roommateOpinion}",
    "O una habitación para ti, más fría y más húmeda. El cerrojo se bloquea, el cristal está agrietado. Tendrás tu intimidad, y nadie a quien culpar cuando se desborde el cubo bajo la gotera.",
    "¿Cuál es tu decisión?"
  ],
  [
    "Durante un instante, el médico observa la abarrotada sala de espera al otro lado de la cortina.",
    "He oído historias convincentes de personas que se convirtieron en un problema en menos de una semana. Ahórrame la tuya por ahora y muestra al Bastión de qué eres capaz. Busca trabajo. Aquí nadie sabe todavía qué pensar de ti, y la ociosidad respondería a esa pregunta de la forma menos halagadora.",
    "La mayoría de los recién llegados espera más opciones de las que pueden ofrecer los barrios bajos. Tú tienes dos, que ya es más de lo que reciben algunos.",
    "La opción compartida es con {name}. El lugar sigue siendo precario, pero quien lo ocupa actualmente ha reparado varios elementos esenciales.",
    "{roommateOpinion}",
    "Si no, una habitación que llaman individual porque nadie más la quiere. Ventana agrietada, pared húmeda, puerta que se levanta para cerrar.",
    "¿Qué opción quieres?"
  ],
  [
    "El médico traza una línea corta en el formulario y vuelve a mirarte.",
    "No te conozco, lo que significa que no tengo ningún motivo especial para confiar en ti. Eso puede cambiar, pero no con explicaciones dadas desde esta silla. La forma más rápida de reducir las sospechas es hacerte útil. No hará que confíen en ti de inmediato, pero quizá impida que esperen lo peor.",
    "Nuestras murallas no se expanden cada vez que otro desconocido pide refugio. Recibirás un lugar, pero no lo confundas con confianza.",
    "Un sitio con {name}. La habitación es pobre pero está cuidada. Habrá que compartir el aire, el ruido y seguramente algunas costumbres de las que nadie pensó en avisarte.",
    "{roommateOpinion}",
    "Si no, una habitación para ti. La madera de la puerta se ha hinchado, el cristal está roto en una esquina y la pared del fondo nunca acaba de secarse.",
    "¿Cuál eliges?"
  ],
  [
    "El trozo de carbón vuelve a caer sobre la mesa.",
    "Tu pasado puede ser inocente, complicado o cuidadosamente retocado. No tengo tiempo para averiguar cuál de las tres cosas es. Lo que aportes aquí será más fácil de comprobar. Busca un turno, un taller o a alguien dispuesto a poner a prueba las capacidades que dices tener. Hasta entonces, la mayoría solo verá a otro refugiado ocupando espacio.",
    "Quedan unos pocos espacios en los barrios bajos, principalmente porque nadie que tuviera elección los quiso. Eso es lo que hay disponible.",
    "Una de las direcciones se comparte con {name}. Quien ya vive allí ha arreglado los peores desperfectos, por lo que es menos miserable que una habitación vacía.",
    "{roommateOpinion}",
    "La otra dirección sería solo para ti, junto con su cristal partido, su pared húmeda y su puerta mal encajada. La intimidad quizá compense una parte; las reparaciones tendrán que compensar el resto.",
    "¿Cuál vas a aceptar?"
  ],
  [
    "El médico deja que el carbón ruede entre dos pilas de expedientes.",
    "El Consejo te ha admitido; eso no significa que nadie sepa todavía qué hacer contigo. Tus próximos actos decidirán si la desconfianza se disipa o se endurece. Deberías ganarte el sustento. La gente de aquí no es tan caritativa como para admirar a un desconocido que consume más de lo que aporta.",
    "El refugio escasea, y cada nueva asignación llama la atención de quienes llevan más tiempo esperando que tú. Tenlo presente.",
    "Puedo alojarte con {name}. La habitación es estrecha pero está parcialmente reparada, y al menos alguien ya sabe qué partes amenazan con venirse abajo.",
    "{roommateOpinion}",
    "Como alternativa, hay una habitación vacía con una ventana agrietada, humedad persistente y una puerta que se resiste a cerrar. No tendrías compañero de vivienda ni a nadie a quien culpar por su estado.",
    "¿Cuál es tu decisión?"
  ],
  [
    "El carbón golpea la mesa con un chasquido seco.",
    "Este documento me da un nombre, no una razón para contar contigo. Tengo enfermos que atender, así que tendrás que proporcionar esa razón en otro lugar. El trabajo es tu primera oportunidad de mejorar la impresión que causas. Te aconsejo que la aproveches antes de que esa impresión se vuelva permanente.",
    "Quedan dos sitios donde dormir.",
    "Con {name} tendrías compañía y algunas reparaciones ya hechas. Cómoda, no. Pero alguien vive allí, y se nota.",
    "{roommateOpinion}",
    "La otra habitación sería para ti: más tranquila, en peor estado. Humedad, ventana agrietada, cerrojo rebelde. Es tuya mientras consigas conservarla.",
    "¿Qué opción quieres?"
  ],
  [
    "Durante un instante, el médico observa la abarrotada sala de espera al otro lado de la cortina.",
    "Podría interrogarte otra hora y seguiría teniendo delante a un desconocido. Será más sencillo ver si trabajas, cumples tu palabra y evitas causar problemas. Consigue un empleo. Puede que el Bastión acabe aceptándote, pero no tiene motivos para hacerlo solo porque hayas llegado cansado y necesites una cama.",
    "Nuestras murallas no se expanden cada vez que otro desconocido pide refugio. Recibirás un lugar, pero no lo confundas con confianza.",
    "Hay dos posibilidades. La primera es una habitación ya ocupada por {name}. Es básica, aunque quien vive allí ha reparado lo suficiente para que el lugar resulte utilizable.",
    "{roommateOpinion}",
    "La otra es un «apartamento» privado: una ventana agrietada, humedad en la pared del fondo y una puerta que solo cierra si la levantas. Estarías solo y nadie más sería responsable de mejorarlo.",
    "¿Cuál eliges?"
  ],
  [
    "El médico traza una línea corta en el formulario y vuelve a mirarte.",
    "No tengo ningún interés en pulir tu versión del pasado. A la gente de aquí le importará si tu presencia cuesta más de lo que devuelve. Tendrás que demostrar que vales la habitación que se te asigna. Un trabajo regular sería un comienzo sensato.",
    "Quedan unos pocos espacios en los barrios bajos, principalmente porque nadie que tuviera elección los quiso. Eso es lo que hay disponible.",
    "Una de las direcciones se comparte con {name}. Quien ya vive allí ha arreglado los peores desperfectos, por lo que es menos miserable que una habitación vacía.",
    "{roommateOpinion}",
    "La otra dirección sería solo para ti, junto con su cristal partido, su pared húmeda y su puerta mal encajada. La intimidad quizá compense una parte; las reparaciones tendrán que compensar el resto.",
    "¿Cuál vas a aceptar?"
  ],
  [
    "El trozo de carbón vuelve a caer sobre la mesa.",
    "No sé casi nada de ti, y no voy a perder la tarde decidiendo si eso debería tranquilizarme. Tengo pacientes esperando. Lo que importa ahora es si te vuelves útil o si sigues siendo otra incertidumbre detrás de las murallas. Pregunta dónde hace falta mano de obra y procura no exagerar lo que sabes hacer. La gente perdona la inexperiencia con más facilidad que el tiempo perdido.",
    "El refugio escasea, y cada nueva asignación llama la atención de quienes llevan más tiempo esperando que tú. Tenlo presente.",
    "Puedo alojarte con {name}. La habitación es estrecha pero está parcialmente reparada, y al menos alguien ya sabe qué partes amenazan con venirse abajo.",
    "{roommateOpinion}",
    "Como alternativa, hay una habitación vacía con una ventana agrietada, humedad persistente y una puerta que se resiste a cerrar. No tendrías compañero de vivienda ni a nadie a quien culpar por su estado.",
    "¿Cuál es tu decisión?"
  ],
  [
    "El médico deja que el carbón ruede entre dos pilas de expedientes.",
    "Tu expediente es escaso, tus intenciones vagas y la sala de espera está llena. No tengo tiempo para investigar a la persona que afirmas haber sido. Te juzgaré por lo que hagas aquí. Busca trabajo pronto. Quien contribuye puede llegar a formar parte del asentamiento; quien solo espera acaba siendo un problema con nombre propio.",
    "La mayoría de los recién llegados espera más opciones de las que pueden ofrecer los barrios bajos. Tú tienes dos, que ya es más de lo que reciben algunos.",
    "La opción compartida es con {name}. El lugar sigue siendo precario, pero quien lo ocupa actualmente ha reparado varios elementos esenciales.",
    "{roommateOpinion}",
    "La opción privada es una sola habitación descuidada. El cristal está partido, la humedad ha alcanzado la pared y la puerta debe levantarse para colocarla en su sitio. La soledad es su única característica fiable.",
    "¿Qué opción quieres?"
  ],
  [
    "El carbón golpea la mesa con un chasquido seco.",
    "Hay demasiados espacios en blanco en este expediente y demasiada gente al otro lado de la cortina para que yo los rellene. Tu conducta a partir de ahora tendrá que hablar por ti. Haz algo útil antes de pedir afecto o confianza. Aquí, pertenecer suele pagarse con esfuerzo mucho antes de ofrecerse con palabras.",
    "Nuestras murallas no se expanden cada vez que otro desconocido pide refugio. Recibirás un lugar, pero no lo confundas con confianza.",
    "Hay dos posibilidades. La primera es una habitación ya ocupada por {name}. Es básica, aunque quien vive allí ha reparado lo suficiente para que el lugar resulte utilizable.",
    "{roommateOpinion}",
    "La otra es un «apartamento» privado: una ventana agrietada, humedad en la pared del fondo y una puerta que solo cierra si la levantas. Estarías solo y nadie más sería responsable de mejorarlo.",
    "¿Cuál eliges?"
  ],
  [
    "Durante un instante, el médico observa la abarrotada sala de espera al otro lado de la cortina.",
    "He oído historias convincentes de personas que se convirtieron en un problema en menos de una semana. Ahórrame la tuya por ahora y muestra al Bastión de qué eres capaz. Tu lugar aquí es provisional en más de un sentido. Un empleo al menos demostraría que entiendes lo que cuesta la vida colectiva.",
    "Quedan unos pocos espacios en los barrios bajos, principalmente porque nadie que tuviera elección los quiso. Eso es lo que hay disponible.",
    "Una de las direcciones se comparte con {name}. Quien ya vive allí ha arreglado los peores desperfectos, por lo que es menos miserable que una habitación vacía.",
    "{roommateOpinion}",
    "La otra dirección sería solo para ti, junto con su cristal partido, su pared húmeda y su puerta mal encajada. La intimidad quizá compense una parte; las reparaciones tendrán que compensar el resto.",
    "¿Cuál vas a aceptar?"
  ],
  [
    "El médico traza una línea corta en el formulario y vuelve a mirarte.",
    "No te conozco, lo que significa que no tengo ningún motivo especial para confiar en ti. Eso puede cambiar, pero no con explicaciones dadas desde esta silla. Busca un trabajo honrado, suponiendo que esa descripción encaje con lo que piensas hacer. Sigue siendo el camino más seguro para que te toleren.",
    "El refugio escasea, y cada nueva asignación llama la atención de quienes llevan más tiempo esperando que tú. Tenlo presente.",
    "Puedo alojarte con {name}. La habitación es estrecha pero está parcialmente reparada, y al menos alguien ya sabe qué partes amenazan con venirse abajo.",
    "{roommateOpinion}",
    "Como alternativa, hay una habitación vacía con una ventana agrietada, humedad persistente y una puerta que se resiste a cerrar. No tendrías compañero de vivienda ni a nadie a quien culpar por su estado.",
    "¿Cuál es tu decisión?"
  ],
  [
    "El trozo de carbón vuelve a caer sobre la mesa.",
    "Tu pasado puede ser inocente, complicado o cuidadosamente retocado. No tengo tiempo para averiguar cuál de las tres cosas es. Lo que aportes aquí será más fácil de comprobar. En los talleres y los servicios siempre faltan manos, aunque no necesariamente gente que afirme saber trabajar. Tú podrás demostrar a qué grupo perteneces.",
    "La mayoría de los recién llegados espera más opciones de las que pueden ofrecer los barrios bajos. Tú tienes dos, que ya es más de lo que reciben algunos.",
    "La opción compartida es con {name}. El lugar sigue siendo precario, pero quien lo ocupa actualmente ha reparado varios elementos esenciales.",
    "{roommateOpinion}",
    "La opción privada es una sola habitación descuidada. El cristal está partido, la humedad ha alcanzado la pared y la puerta debe levantarse para colocarla en su sitio. La soledad es su única característica fiable.",
    "¿Qué opción quieres?"
  ],
  [
    "El médico deja que el carbón ruede entre dos pilas de expedientes.",
    "El Consejo te ha admitido; eso no significa que nadie sepa todavía qué hacer contigo. Tus próximos actos decidirán si la desconfianza se disipa o se endurece. Gánate la comida y cumple tus obligaciones. Hazlo de forma constante y quizá algunos decidan que sus primeras sospechas eran excesivas.",
    "Nuestras murallas no se expanden cada vez que otro desconocido pide refugio. Recibirás un lugar, pero no lo confundas con confianza.",
    "Hay dos posibilidades. La primera es una habitación ya ocupada por {name}. Es básica, aunque quien vive allí ha reparado lo suficiente para que el lugar resulte utilizable.",
    "{roommateOpinion}",
    "La otra es un «apartamento» privado: una ventana agrietada, humedad en la pared del fondo y una puerta que solo cierra si la levantas. Estarías solo y nadie más sería responsable de mejorarlo.",
    "¿Cuál eliges?"
  ],
  [
    "El carbón golpea la mesa con un chasquido seco.",
    "Este documento me da un nombre, no una razón para contar contigo. Tengo enfermos que atender, así que tendrás que proporcionar esa razón en otro lugar. Nadie te debe un lugar en su confianza. El trabajo, la fiabilidad y el tiempo podrían ganártelo; quedarte de brazos cruzados, desde luego, no.",
    "Quedan unos pocos espacios en los barrios bajos, principalmente porque nadie que tuviera elección los quiso. Eso es lo que hay disponible.",
    "Una de las direcciones se comparte con {name}. Quien ya vive allí ha arreglado los peores desperfectos, por lo que es menos miserable que una habitación vacía.",
    "{roommateOpinion}",
    "La otra dirección sería solo para ti, junto con su cristal partido, su pared húmeda y su puerta mal encajada. La intimidad quizá compense una parte; las reparaciones tendrán que compensar el resto.",
    "¿Cuál vas a aceptar?"
  ],
  [
    "Durante un instante, el médico observa la abarrotada sala de espera al otro lado de la cortina.",
    "Podría interrogarte otra hora y seguiría teniendo delante a un desconocido. Será más sencillo ver si trabajas, cumples tu palabra y evitas causar problemas. Deberías hacerte útil antes de que la novedad de tu llegada se convierta en resentimiento. Los asentamientos abarrotados recuerdan cada boca ociosa.",
    "El refugio escasea, y cada nueva asignación llama la atención de quienes llevan más tiempo esperando que tú. Tenlo presente.",
    "Puedo alojarte con {name}. La habitación es estrecha pero está parcialmente reparada, y al menos alguien ya sabe qué partes amenazan con venirse abajo.",
    "{roommateOpinion}",
    "Como alternativa, hay una habitación vacía con una ventana agrietada, humedad persistente y una puerta que se resiste a cerrar. No tendrías compañero de vivienda ni a nadie a quien culpar por su estado.",
    "¿Cuál es tu decisión?"
  ],
  [
    "El médico traza una línea corta en el formulario y vuelve a mirarte.",
    "No tengo ningún interés en pulir tu versión del pasado. A la gente de aquí le importará si tu presencia cuesta más de lo que devuelve. Encuentra empleo. Es difícil desconfiar de alguien cuando dependes de su trabajo, aunque yo no esperaría milagros.",
    "La mayoría de los recién llegados espera más opciones de las que pueden ofrecer los barrios bajos. Tú tienes dos, que ya es más de lo que reciben algunos.",
    "La opción compartida es con {name}. El lugar sigue siendo precario, pero quien lo ocupa actualmente ha reparado varios elementos esenciales.",
    "{roommateOpinion}",
    "La opción privada es una sola habitación descuidada. El cristal está partido, la humedad ha alcanzado la pared y la puerta debe levantarse para colocarla en su sitio. La soledad es su única característica fiable.",
    "¿Qué opción quieres?"
  ]
];
