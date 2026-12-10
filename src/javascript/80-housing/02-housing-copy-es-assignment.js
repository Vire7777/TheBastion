"use strict";

/* Housing Copy — ES: assignment conclusions and district descriptions. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.es = setup.Housing.copy.es || {};

Object.assign(setup.Housing.copy.es, {
  "completion": {
    "shared": [
      "El médico traza una marca junto a tu nombre y anota una dirección en el distrito bajo.",
      "Compartido, entonces. Compartir puerta no os hace amigos, no cuentes con ello. Pero el techo aguanta más o menos, y {name} ya ha arreglado lo más urgente.",
      "El médico arranca la tira de papel y te la entrega.",
      "Guárdalo hasta que encuentres el sitio. Después, es problema tuyo."
    ],
    "private": [
      "El médico traza una marca junto a tu nombre y anota una dirección en el distrito bajo.",
      "La habitación vacía, entonces. Nadie roncando a tu lado. Lo de la humedad y las instalaciones rotas, háblalo con las paredes.",
      "El médico arranca la tira de papel y te la entrega.",
      "Guárdalo hasta que encuentres el sitio. Después, es problema tuyo."
    ],
    "none": [
      "El médico deja en blanco la línea de alojamiento y escribe solo una nota junto a tu registro.",
      "Es tu elección. Pregunta en el distrito bajo. Algunos alquilan por noche, otros por semana y otros prefieren servicios a fichas. No confundas una habitación barata con una habitación segura.",
      "El médico dobla la hoja de registro y te la entrega sin ninguna dirección.",
      "Ya estás en el registro. Por esta noche, ahí se acaba. Lo demás tendrás que encontrarlo tú."
    ]
  },
  "roommateOpinions": {
    "positive": [
      "Conozco a {name}. Es una persona amable en general, y más paciente de lo que este lugar merece. Podrías acabar con alguien mucho peor.",
      "{name} a veces habla demasiado y a veces no lo bastante. Pero cuando hay que cargar algo o cumplir una promesa, no hace falta pedirlo dos veces.",
      "Siempre me ha parecido que {name} ayuda cuando puede. Por eso la habitación está mejor cuidada que la mayoría.",
      "{name} tiene buen corazón y suficiente juicio para no ir anunciándolo. No me molestaría compartir techo con esa persona."
    ],
    "professional": [
      "Conozco a {name} sobre todo por el trabajo. Puntual, eficaz, nunca se agota. Y no es de los que buscan excusas.",
      "{name} hace lo que hay que hacer y suele pagar lo que debe. Aquí eso ya vale como recomendación.",
      "No somos cercanos, pero puedo contar con {name}. Y las reparaciones de la habitación no están hechas de cualquier manera.",
      "{name} se toma en serio sus responsabilidades. De la conversación no respondo, pero el alojamiento debería aguantar."
    ],
    "neutral": [
      "Apenas conozco a {name}. Ninguna queja seria, y aquí eso dice más de lo que parece.",
      "{name} va a lo suyo, sobre todo. No te prometo una compañía agradable, solo una habitación con alguien dentro y medio arreglada.",
      "He atendido a {name} una o dos veces, nada más. Nunca le oí levantar la voz.",
      "Tengo poca opinión sobre {name}. En este caso, considéralo una señal prudentemente favorable."
    ],
    "wary": [
      "{name} desconfía de todo el mundo y no se explica mucho. Respeta el espacio que ya está ocupado y quizá te ahorres problemas.",
      "Yo tendría cuidado con {name}. Nada peligroso, creo, pero la confianza llega despacio y los rencores duran.",
      "{name} guarda secretos como si fueran reservas de comida. No husmees a menos que disfrutes de las puertas cerradas y los silencios largos.",
      "Con {name} vas a necesitar paciencia. Pon las normas desde la primera noche y ten tus cosas en orden."
    ],
    "negative": [
      "{name} y yo no nos llevamos bien. Eso no convierte a esa persona en ladrona, pero yo contaría mis pertenencias antes de dormir.",
      "He discutido bastante con {name} como para no recomendarte nada. Pero el techo es más sólido que el de la habitación vacía.",
      "{name} tiene mal carácter, demasiado orgullo y una lengua que corta porque sí. Aun así, lo más urgente ya está arreglado. {name} se encargó de ello.",
      "Yo no elegiría a {name} como compañía. Pero la alternativa es una pared que se cae a pedazos. Haz cuentas."
    ]
  },

});
