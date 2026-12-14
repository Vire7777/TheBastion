"use strict";

/* Spanish texts for 32-debt-notebook.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const notebook244Texts = {
        es: {item:"Cuaderno de cobros",read:"Leer el cuaderno",preface:"En la hoja manchada hay columnas y nombres",line:"{name}: {amount} fichas",warning:"Son cantidades reclamadas, no deudas probadas.",ground:"Un cuaderno ca\u00eddo",take:"Recoger el cuaderno",found:"Uno de los agresores deja caer un cuaderno. Lo recoges.",left:"Un cuaderno cae al suelo. Tu bolsa est\u00e1 llena; lo dejas en la calle.",ask:"Preguntar por la deuda anotada en el cuaderno",evasive:"\u00abEse cuaderno no te incumbe.\u00bb",debt:"«Sí, pedí prestado. No lo niego. Pero no creas que todo lo que han escrito es dinero que llegué a tener en las manos.»",paid:"«Esa cantidad está pagada. Que se hayan olvidado de tacharla no se la devuelve al bolsillo.»",discard:"Tirar el cuaderno"}
    };
    for (const [lang, lines] of Object.entries(notebook244Texts)) {
        for (const [name, value] of Object.entries(lines)) setup.translations[lang][`story244.notebook.${name}`] = value;
    }
}

for (const [lang, text] of Object.entries({
    es:"«Sí, es mi nombre. La cantidad se la han inventado. Ni siquiera me preguntaron. No les debo nada.»"})) setup.translations[lang]["story247.notebook.alleged"] = text;
