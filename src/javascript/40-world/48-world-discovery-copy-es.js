"use strict";

/* Spanish texts for 48-world-discovery-copy.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

(() => {
  const copy={
    es:{
      "hum.ask":"¿Te has dado cuenta? El Zumbido se ha parado.",
      "hum.now":"\u00bfSientes este vac\u00edo? El Zumbido ha callado.",
      "hum.fear":"«Al principio pensé que me fallaban los oídos. Puse la mano en el muro. Nada. Qué alivio cuando volvió el Zumbido... Pero ¿y si se detiene otra vez? ¿Crees que nos puede pasar algo?»",
      "hum.hope":"«Te voy a contar algo que me da un poco de vergüenza: ese silencio me sentó bien. Pero al rato ya esperaba el ruido. Y entonces, la angustia. Vete a entender.»",
      "hum.rational":"«Nadie sabe por qué paró. No pienso llamarlo profecía... pero hay gente que dice que ya ocurrió antes. No sé qué hacer con esas historias.»",
      "hum.ash":"«Los Testigos de la Ceniza dicen que fue una advertencia. Asentí como si lo entendiera. La verdad es que solo temía que no volviera a sonar.»",
      "hum.listener":"«Los Oyentes del Zumbido nos enseñan a escuchar. Pues bien, no había nada que oír. Unos rezaron. Yo me quedé esperando. Parece tonto, ¿no?»",
      "hum.circle":"«El Círculo dice que hay que buscarle sentido al silencio. Tal vez. Me preocupa que busquemos tanto respuestas que dejemos de escuchar a las personas.»",
      "hum.flame":"«Alguien de la Última Llama dijo que nos estaban abandonando. Estuve a punto de decir que era absurdo. No me salieron las palabras. A mí también me dio miedo.»",
      "hum.child":"«Pegué la oreja a la pared. Solo oía mi corazón. Pregunté si a los demás les pasaba igual... ¿Crees que volverá a callarse?»",
      "hum.follower":"«Voy a escuchar a los que hablan del silencio. No pensamos todos igual, ¿sabes? Sobre todo quería poder preguntar sin que me mandaran callar.»",
      "report.specimen":"El convoy trajo un insecto inusual para estudiarlo. Su identidad no est\u00e1 confirmada.",
      "report.map":"La expedici\u00f3n recuper\u00f3 un viejo plano del exterior y lo guard\u00f3 en el dep\u00f3sito.",
      "specimen.ask":"\u00bfQu\u00e9 pas\u00f3 con el insecto de la expedici\u00f3n?",
      "specimen.found":"«Trajimos un insecto rarísimo. Lo guardé para los criadores, pero no me atrevería a decir qué es. Tendrías que habernos visto inclinados sobre él.»",
      "specimen.examined":"«Un criador lo comparó con las descripciones de {term}. Puede que se parezca... pero fuera las cosas nunca son tan claras como en los libros.»",
      "specimen.catalogued":"«Tomamos notas y las comparamos con las de {term}. Me encantaría ponerle un nombre. Sería mentir decir que sabemos lo suficiente.»",
      "specimen.lost":"«Ya no lo tenemos. Lo sé, debimos tener más cuidado. Quedan las notas. ¿Te parece poco? A mí también.»",
      "map.ask":"\u00bfY el viejo plano recuperado afuera?",
      "map.request":"Proponer verificar el plano en una expedici\u00f3n",
      "map.request.ok":"Una expedición de recuperación que ya estaba programada llevará el plano consigo. Tendremos que esperar su regreso y su informe: todavía no se ha confirmado la ruta.",
      "map.request.wait":"Por ahora no sale ninguna expedición de recuperación. El plano se queda en el depósito mientras tanto.",
      "map.found":"«Entre lo que trajimos había un plano antiguo. Parece señalar {site}. Quise creerlo, hasta que vi el estado del papel.»",
      "map.examined":"«Comparamos las marcas. Podrían llevar a {site}, pero falta una referencia. No quiero mandar a nadie fuera siguiendo una suposición.»",
      "map.awaiting":"«Salieron con el plano. Diez minutos después me acordé de algo que debería haberles dicho. Demasiado tarde, claro.»",
      "map.confirmed":"«Encontraron restos de {site}. No es un sitio al que mudarse mañana, pero al menos el dibujo no era pura fantasía.»",
      "map.ruined":"«Encontraron lo que quedaba de {site}. Inservible. Yo ya imaginaba lo que podríamos hacer allí. Debería esperar a los informes.»",
      "map.unverified":"«Volvieron sin confirmar nada. Puede que el plano sea falso. O que no encontraran el lugar. ¿Ves por qué no me gustan las certezas?»",
      "site.relay":"una antigua estaci\u00f3n de enlace", "site.depot":"un dep\u00f3sito sellado", "site.pump":"un anexo de bombeo",
      "belief.ask":"\u00bfQu\u00e9 fue de esa nueva interpretaci\u00f3n del silencio?",
      "belief.whisper":"«{founder} dice que el silencio es {reading}. No sé... Escuché hasta el final, sonaba sincero. Eso no basta para convencerme.»",
      "belief.growing":"«Ya hay {count} personas alrededor de {founder}. Para ellos, el silencio es {reading}. Imagínate. Todo empezó con una pregunta. La gente necesita hablar, creo.»",
      "belief.circle":"«Son {count} alrededor de {founder}. Algunos siguen asistiendo a sus antiguos cultos. A muchos les molesta. A mí me gusta que no haya que elegir enseguida.»",
      "belief.faded":"«La idea de {founder} se ha ido apagando. Bueno, casi nadie habla ya de ella. No sé si dejaron de creer o si simplemente callan.»",
      "belief.critic":"«{founder} explica el silencio mediante {reading}. No me lo creo. Aunque... algunas noches preferiría una mala explicación a ninguna.»",
      "belief.reading.warning":"una advertencia", "belief.reading.promise":"una señal de esperanza", "belief.reading.test":"una prueba",
      "unavailable":"Un encogimiento de hombros. «Sinceramente, ya no sé qué hay de cierto en todo eso.»"
    }
  };
  for(const [lang,values] of Object.entries(copy)){
    const table=setup.translations[lang];
    for(const [key,value] of Object.entries(values))table[`world042.${key}`]=value;
  }
})();
