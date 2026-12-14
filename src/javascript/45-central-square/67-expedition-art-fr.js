"use strict";

/* French texts for 67-expedition-art.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

for(const [lang,label] of Object.entries({
    fr:"Vous avez trop faim ou êtes trop fatigué pour continuer à fouiller."})) setup.translations[lang]["art123.scavenge.blocked.exhausted"]=label;
