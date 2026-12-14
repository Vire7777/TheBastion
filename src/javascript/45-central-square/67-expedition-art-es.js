"use strict";

/* Spanish texts for 67-expedition-art.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

for(const [lang,label] of Object.entries({
    es:"Tienes demasiada hambre o estás demasiado agotado para seguir rebuscando."})) setup.translations[lang]["art123.scavenge.blocked.exhausted"]=label;
