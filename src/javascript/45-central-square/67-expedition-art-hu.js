"use strict";

/* Hungarian texts for 67-expedition-art.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

for(const [lang,label] of Object.entries({
    hu:"Túl éhes vagy kimerült vagy ahhoz, hogy tovább kutass."
})) setup.translations[lang]["art123.scavenge.blocked.exhausted"]=label;
