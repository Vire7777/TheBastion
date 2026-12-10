"use strict";

/* Housing Copy — ES: housing choices — acceptable. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.es = setup.Housing.copy.es || {};

setup.Housing.copy.es.choicePassages = setup.Housing.copy.es.choicePassages || {};
setup.Housing.copy.es.choicePassages.acceptable = [
  [
    "El trozo de carbón vuelve a caer sobre la mesa.",
    "Sé muy poco de ti, y por el momento es suficiente. Tengo pacientes que atender, no un pasado que reconstruir. Lo que importará aquí es lo que hagas a partir de ahora. Deberías encontrar trabajo pronto. Aquí se hace sitio a quienes participan, y ganarte la vida es el primer paso honrado para que te acepten en la vida del Bastión.",
    "Nuestras murallas no se expanden cada vez que alguien necesita refugio. Quedan unas pocas plazas en los barrios bajos, pero ninguna merece llamarse cómoda.",
    "Puedo ofrecerte dos posibilidades. La primera es una habitación ya ocupada por {name}. Sigue siendo básica, pero quien vive allí ha hecho algunas reparaciones y la ha vuelto más habitable que la mayoría de los alojamientos vacíos.",
    "{roommateOpinion}",
    "Si no, puedes tener una habitación para ti. Una ventana agrietada, salitre en la pared y una puerta que hay que levantar antes de girar el cerrojo. Nadie va a venir a arreglártela.",
    "¿Cuál prefieres?"
  ],
  [
    "El médico deja que el carbón ruede entre dos pilas de expedientes.",
    "Podría hacerte veinte preguntas más. No cambiaría nada. Mañana por la mañana seguirás siendo la cara nueva, y la gente te seguirá mirando como si fueras a robar algo. El trabajo ayuda. No enseguida, pero ayuda.",
    "La mayoría de los recién llegados se consideran huéspedes temporales hasta que comprenden los pocos lugares que quedan a los que marcharse. El Bastión no puede crear una habitación cada vez que ocurre eso.",
    "Una es con {name}. Es estrecha, pero la habitación ya está remendada, y cuando el Zumbido pase bajo los muros, seréis dos para oírlo.",
    "{roommateOpinion}",
    "La segunda dirección te dejaría solo. También incluye un cristal partido, una pared húmeda y una puerta que hay que levantar para que encaje el pestillo. La intimidad es la única reparación ya terminada.",
    "¿Con cuál te quedas?"
  ],
  [
    "El carbón golpea la mesa con un chasquido seco.",
    "Una cosa: busca trabajo antes de que se te acaben las fichas. Aquí, quien echa una mano a veces acaba teniendo un nombre en lugar de «la cara nueva». Lleva tiempo. A veces mucho.",
    "En cuanto al alojamiento, no queda nada decente. Solo lo que nadie quiso.",
    "Tu primera opción es compartir una habitación con {name}. El lugar ya ha estado habitado y reparado lo suficiente como para resultar utilizable.",
    "{roommateOpinion}",
    "O quedarte una habitación para ti. Más libertad, de acuerdo. Y más corrientes de aire: una ventana agrietada, una pared mojada y un cerrojo que se atasca en cuanto la madera se hincha.",
    "¿Qué eliges?"
  ],
  [
    "Durante un instante, el médico observa la abarrotada sala de espera al otro lado de la cortina.",
    "Lo que hayas dejado atrás puede quedarse allí por ahora. Lo que me preocupa es si puedes vivir entre esta gente sin convertirte en otro peso que deban soportar. Busca empleo antes de que se agoten tus provisiones. Mantenerte por tus propios medios es práctico; demostrar que se puede contar contigo hará que te recuerden con cierta estima.",
    "Los barrios bajos aún pueden absorber a un residente más, aunque solo utilizando espacios que en otro tiempo se habrían considerado inhabitables.",
    "Tengo una habitación compartida con {name}. Es precaria, pero quien la ocupa actualmente ha hecho algunas reparaciones y ha impedido que se deteriore por completo.",
    "{roommateOpinion}",
    "Una habitación para ti es más espacio para respirar y más cosas que arreglar: yeso húmedo, un cristal agrietado, una puerta torcida. Todo eso pasa a ser problema tuyo en cuanto te doy la llave.",
    "¿Con alguien o sin nadie?"
  ],
  [
    "El médico traza una línea corta en el formulario y vuelve a mirarte.",
    "No necesito conocer toda tu historia. Necesito saber si, una vez alojado, piensas participar en mantener este lugar con vida. Necesitarás un trabajo. No solo por las fichas, sino porque el trabajo compartido es el idioma en el que la mayoría de la gente de aquí aún confía.",
    "Nuestras murallas no se expanden cada vez que alguien necesita refugio. Quedan unas pocas plazas en los barrios bajos, pero ninguna merece llamarse cómoda.",
    "La primera es una habitación compartida con {name}. Huele a ropa húmeda y a sopa, pero guarda el calor, y lo más gordo ya está arreglado.",
    "{roommateOpinion}",
    "La otra posibilidad es un «apartamento» privado, una palabra generosa para una habitación con una ventana agrietada, humedad en la pared del fondo y una puerta que solo cierra si se levanta un poco. Estarías solo, pero cada reparación sería responsabilidad tuya.",
    "¿Cuál prefieres?"
  ],
  [
    "El trozo de carbón vuelve a caer sobre la mesa.",
    "Hay huecos en tu expediente, pero tengo huecos más urgentes que cerrar en la carne de mis pacientes. Tu lugar aquí dependerá del uso que hagas de él. Prueba en los talleres, los patios o los servicios comunales. Cuando te vean haciendo algo útil, quizá empiecen a considerarte algo más que otra boca detrás de las murallas.",
    "La mayoría de los recién llegados se consideran huéspedes temporales hasta que comprenden los pocos lugares que quedan a los que marcharse. El Bastión no puede crear una habitación cada vez que ocurre eso.",
    "Puedo asignarte dos direcciones. Una se comparte con {name}. La habitación es modesta, aunque quien vive allí ya se ha ocupado de las peores filtraciones y de los accesorios rotos.",
    "{roommateOpinion}",
    "La segunda dirección te dejaría solo. También incluye un cristal partido, una pared húmeda y una puerta que hay que levantar para que encaje el pestillo. La intimidad es la única reparación ya terminada.",
    "¿Con cuál te quedas?"
  ],
  [
    "El médico deja que el carbón ruede entre dos pilas de expedientes.",
    "Podría pasarme una hora preguntándote quién eras y aun así aprendería menos que viendo lo que haces mañana. El trabajo será tu presentación más sencilla. Gánate la comida, cumple tu palabra y quizá el Bastión termine decidiendo que perteneces a este lugar.",
    "Todavía queda algo de espacio en los barrios bajos. Algo es la palabra importante: refugio, no comodidad.",
    "Hay una habitación con {name}. Es pobre, pero está habitada: las goteras más urgentes están tapadas, hay donde sentarse y las paredes ya no se desmoronan sobre la cama.",
    "{roommateOpinion}",
    "O una habitación solo para ti. Encontrarás en ella justo lo que nadie arregló: una ventana agrietada, humedad y una puerta que hay que levantar para cerrarla.",
    "¿Qué eliges?"
  ],
  [
    "El carbón golpea la mesa con un chasquido seco.",
    "Tengo que volver al trabajo. Tú también, pronto. Es la mejor forma de no ser para siempre a quien señalan con la barbilla cuando algo desaparece.",
    "Los barrios bajos aún pueden absorber a un residente más, aunque solo utilizando espacios que en otro tiempo se habrían considerado inhabitables.",
    "Tengo una habitación compartida con {name}. Es precaria, pero quien la ocupa actualmente ha hecho algunas reparaciones y ha impedido que se deteriore por completo.",
    "{roommateOpinion}",
    "El segundo sería solo para ti. La ventana está agrietada y la pared del fondo, húmeda. El cerrojo funciona en cuanto le pillas el truco. Y no le deberás nada a ningún compañero de cuarto.",
    "¿Qué disposición prefieres?"
  ],
  [
    "Durante un instante, el médico observa la abarrotada sala de espera al otro lado de la cortina.",
    "No fingiré conocerte por unas líneas escritas en una hoja. Los habitantes se formarán una opinión según cómo te comportes al salir de esta sala. Busca un lugar donde tus manos o tus conocimientos sean útiles. Aquí la confianza no se regala, pero la gente se fija en quien ayuda a mantener vivo el asentamiento.",
    "Nuestras murallas no se expanden cada vez que alguien necesita refugio. Quedan unas pocas plazas en los barrios bajos, pero ninguna merece llamarse cómoda.",
    "Puedo ofrecerte dos posibilidades. La primera es una habitación ya ocupada por {name}. Sigue siendo básica, pero quien vive allí ha hecho algunas reparaciones y la ha vuelto más habitable que la mayoría de los alojamientos vacíos.",
    "{roommateOpinion}",
    "La otra posibilidad es un «apartamento» privado, una palabra generosa para una habitación con una ventana agrietada, humedad en la pared del fondo y una puerta que solo cierra si se levanta un poco. Estarías solo, pero cada reparación sería responsabilidad tuya.",
    "¿Cuál prefieres?"
  ],
  [
    "El médico traza una línea corta en el formulario y vuelve a mirarte.",
    "Has llegado con un nombre y un puñado de pertenencias. Por ahora, eso es lo único que cualquiera puede dar por cierto. El resto tendrás que ganártelo. Después de encontrar una habitación, tu primera prioridad debería ser el trabajo. Una contribución regular te acercará más a la vida colectiva que cualquier discurso cuidadosamente preparado.",
    "La mayoría de los recién llegados se consideran huéspedes temporales hasta que comprenden los pocos lugares que quedan a los que marcharse. El Bastión no puede crear una habitación cada vez que ocurre eso.",
    "Puedo asignarte dos direcciones. Una se comparte con {name}. La habitación es modesta, aunque quien vive allí ya se ha ocupado de las peores filtraciones y de los accesorios rotos.",
    "{roommateOpinion}",
    "La segunda dirección te dejaría solo. También incluye un cristal partido, una pared húmeda y una puerta que hay que levantar para que encaje el pestillo. La intimidad es la única reparación ya terminada.",
    "¿Con cuál te quedas?"
  ],
  [
    "El trozo de carbón vuelve a caer sobre la mesa.",
    "Sé muy poco de ti, y por el momento es suficiente. Tengo pacientes que atender, no un pasado que reconstruir. Lo que importará aquí es lo que hagas a partir de ahora. No esperes a que alguien venga a buscarte. Pregunta dónde hace falta mano de obra, haz bien el trabajo y poco a poco dejarán de ver solo a un recién llegado.",
    "Todavía queda algo de espacio en los barrios bajos. Algo es la palabra importante: refugio, no comodidad.",
    "Tu primera opción es compartir una habitación con {name}. El lugar ya ha estado habitado y reparado lo suficiente como para resultar utilizable.",
    "{roommateOpinion}",
    "Tu segunda opción es una habitación vacía para ti solo. La ventana está agrietada, la pared húmeda y la puerta exige una pequeña lucha cada vez que la cierras. Lo que mejore dependerá de ti.",
    "¿Qué eliges?"
  ],
  [
    "El médico deja que el carbón ruede entre dos pilas de expedientes.",
    "Tu expediente no me dice casi nada, pero no voy a someterte a un segundo interrogatorio. Tengo una sala llena de pacientes, y tu futuro aquí dependerá más de tus actos que de tu historia. Ninguna bienvenida formal importa tanto como una jornada de trabajo útil. Empieza por ahí y quizá el resto de tu lugar entre nosotros venga después.",
    "Los barrios bajos aún pueden absorber a un residente más, aunque solo utilizando espacios que en otro tiempo se habrían considerado inhabitables.",
    "Tengo una habitación compartida con {name}. Es precaria, pero quien la ocupa actualmente ha hecho algunas reparaciones y ha impedido que se deteriore por completo.",
    "{roommateOpinion}",
    "O puedo darte una habitación individual. Llamarla apartamento sería generoso: una ventana dañada, una pared húmeda y una puerta con su propia técnica. Tendrías intimidad y todo el trabajo que conlleva.",
    "¿Qué disposición prefieres?"
  ],
  [
    "El carbón golpea la mesa con un chasquido seco.",
    "No tengo tiempo ni ganas de desenredar todo lo que ocurrió antes de que llegaras a estas puertas. El Bastión juzgará lo que hagas ahora, no lo que afirmes haber sido. Deberías hacerte útil. Tal vez eso no sea afecto, pero en el Bastión la utilidad suele convertirse en respeto, y el respeto a veces se convierte en cariño.",
    "Nuestras murallas no se expanden cada vez que alguien necesita refugio. Quedan unas pocas plazas en los barrios bajos, pero ninguna merece llamarse cómoda.",
    "Puedo ofrecerte dos posibilidades. La primera es una habitación ya ocupada por {name}. Sigue siendo básica, pero quien vive allí ha hecho algunas reparaciones y la ha vuelto más habitable que la mayoría de los alojamientos vacíos.",
    "{roommateOpinion}",
    "La otra posibilidad es un «apartamento» privado, una palabra generosa para una habitación con una ventana agrietada, humedad en la pared del fondo y una puerta que solo cierra si se levanta un poco. Estarías solo, pero cada reparación sería responsabilidad tuya.",
    "¿Cuál prefieres?"
  ],
  [
    "Durante un instante, el médico observa la abarrotada sala de espera al otro lado de la cortina.",
    "Lo que hayas dejado atrás puede quedarse allí por ahora. Lo que me preocupa es si puedes vivir entre esta gente sin convertirte en otro peso que deban soportar. Consigue trabajo antes de acomodarte. Pagar tu parte te mantendrá con vida; compartir las cargas del Bastión hará que a los demás les importe que te quedes.",
    "La mayoría de los recién llegados se consideran huéspedes temporales hasta que comprenden los pocos lugares que quedan a los que marcharse. El Bastión no puede crear una habitación cada vez que ocurre eso.",
    "Puedo asignarte dos direcciones. Una se comparte con {name}. La habitación es modesta, aunque quien vive allí ya se ha ocupado de las peores filtraciones y de los accesorios rotos.",
    "{roommateOpinion}",
    "La segunda dirección te dejaría solo. También incluye un cristal partido, una pared húmeda y una puerta que hay que levantar para que encaje el pestillo. La intimidad es la única reparación ya terminada.",
    "¿Con cuál te quedas?"
  ],
  [
    "El médico traza una línea corta en el formulario y vuelve a mirarte.",
    "No necesito conocer toda tu historia. Necesito saber si, una vez alojado, piensas participar en mantener este lugar con vida. Un oficio, un turno, incluso un trabajo temporal: acepta lo que puedas hacer honradamente. La gente está más dispuesta a incluir a alguien cuyo esfuerzo ha visto con sus propios ojos.",
    "Todavía queda algo de espacio en los barrios bajos. Algo es la palabra importante: refugio, no comodidad.",
    "Tu primera opción es compartir una habitación con {name}. El lugar ya ha estado habitado y reparado lo suficiente como para resultar utilizable.",
    "{roommateOpinion}",
    "Tu segunda opción es una habitación vacía para ti solo. La ventana está agrietada, la pared húmeda y la puerta exige una pequeña lucha cada vez que la cierras. Lo que mejore dependerá de ti.",
    "¿Qué eliges?"
  ],
  [
    "El trozo de carbón vuelve a caer sobre la mesa.",
    "Hay huecos en tu expediente, pero tengo huecos más urgentes que cerrar en la carne de mis pacientes. Tu lugar aquí dependerá del uso que hagas de él. Encuentra empleo y consérvalo. El asentamiento tiene poca paciencia para las promesas, pero sí valora a quien aparece cuando hay trabajo que hacer.",
    "Los barrios bajos aún pueden absorber a un residente más, aunque solo utilizando espacios que en otro tiempo se habrían considerado inhabitables.",
    "Tengo una habitación compartida con {name}. Es precaria, pero quien la ocupa actualmente ha hecho algunas reparaciones y ha impedido que se deteriore por completo.",
    "{roommateOpinion}",
    "O puedo darte una habitación individual. Llamarla apartamento sería generoso: una ventana dañada, una pared húmeda y una puerta con su propia técnica. Tendrías intimidad y todo el trabajo que conlleva.",
    "¿Qué disposición prefieres?"
  ],
  [
    "El médico deja que el carbón ruede entre dos pilas de expedientes.",
    "Podría pasarme una hora preguntándote quién eras y aun así aprendería menos que viendo lo que haces mañana. Empieza por ganarte tu propia comida. Después quizá la gente comience a confiarte tareas, luego conversaciones y, con el tiempo, un lugar entre ellos.",
    "Nuestras murallas no se expanden cada vez que alguien necesita refugio. Quedan unas pocas plazas en los barrios bajos, pero ninguna merece llamarse cómoda.",
    "Puedo ofrecerte dos posibilidades. La primera es una habitación ya ocupada por {name}. Sigue siendo básica, pero quien vive allí ha hecho algunas reparaciones y la ha vuelto más habitable que la mayoría de los alojamientos vacíos.",
    "{roommateOpinion}",
    "La otra posibilidad es un «apartamento» privado, una palabra generosa para una habitación con una ventana agrietada, humedad en la pared del fondo y una puerta que solo cierra si se levanta un poco. Estarías solo, pero cada reparación sería responsabilidad tuya.",
    "¿Cuál prefieres?"
  ],
  [
    "El carbón golpea la mesa con un chasquido seco.",
    "Tu pasado no es asunto mío, y hoy casi podría decirse lo mismo de la medicina. Lo que me preocupa es la rapidez con la que puedas hacerte responsable de ti. Hicieras lo que hicieras antes, aquí importará lo que hagas ahora. El trabajo es la manera más clara de demostrar que piensas vivir con esta gente, no limitarte a vivir entre ella.",
    "La mayoría de los recién llegados se consideran huéspedes temporales hasta que comprenden los pocos lugares que quedan a los que marcharse. El Bastión no puede crear una habitación cada vez que ocurre eso.",
    "Puedo asignarte dos direcciones. Una se comparte con {name}. La habitación es modesta, aunque quien vive allí ya se ha ocupado de las peores filtraciones y de los accesorios rotos.",
    "{roommateOpinion}",
    "La segunda dirección te dejaría solo. También incluye un cristal partido, una pared húmeda y una puerta que hay que levantar para que encaje el pestillo. La intimidad es la única reparación ya terminada.",
    "¿Con cuál te quedas?"
  ],
  [
    "Durante un instante, el médico observa la abarrotada sala de espera al otro lado de la cortina.",
    "No fingiré conocerte por unas líneas escritas en una hoja. Los habitantes se formarán una opinión según cómo te comportes al salir de esta sala. Yo empezaría por los tablones de empleo y los capataces. Una contribución constante es lo más parecido a una invitación que ofrece el Bastión.",
    "Todavía queda algo de espacio en los barrios bajos. Algo es la palabra importante: refugio, no comodidad.",
    "Tu primera opción es compartir una habitación con {name}. El lugar ya ha estado habitado y reparado lo suficiente como para resultar utilizable.",
    "{roommateOpinion}",
    "Tu segunda opción es una habitación vacía para ti solo. La ventana está agrietada, la pared húmeda y la puerta exige una pequeña lucha cada vez que la cierras. Lo que mejore dependerá de ti.",
    "¿Qué eliges?"
  ],
  [
    "El médico traza una línea corta en el formulario y vuelve a mirarte.",
    "Has llegado con un nombre y un puñado de pertenencias. Por ahora, eso es lo único que cualquiera puede dar por cierto. El resto tendrás que ganártelo. Encuentra un trabajo, no te conviertas en una carga y dales tiempo. Así es como un desconocido suele acabar convirtiéndose en vecino aquí.",
    "Los barrios bajos aún pueden absorber a un residente más, aunque solo utilizando espacios que en otro tiempo se habrían considerado inhabitables.",
    "Tengo una habitación compartida con {name}. Es precaria, pero quien la ocupa actualmente ha hecho algunas reparaciones y ha impedido que se deteriore por completo.",
    "{roommateOpinion}",
    "O puedo darte una habitación individual. Llamarla apartamento sería generoso: una ventana dañada, una pared húmeda y una puerta con su propia técnica. Tendrías intimidad y todo el trabajo que conlleva.",
    "¿Qué disposición prefieres?"
  ]
];
