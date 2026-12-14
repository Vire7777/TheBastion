"use strict";

/* Hungarian texts for 32-debt-notebook.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const notebook244Texts = {
        hu: {item:"Behajt\u00e1si f\u00fczet",read:"Elolvasni a f\u00fczetet",preface:"A foltos oldalon oszlopok \u00e9s nevek sorakoznak",line:"{name}: {amount} zseton",warning:"Ezek k\u00f6vetelt \u00f6sszegek, nem igazolt tartoz\u00e1sok.",ground:"Elejtett f\u00fczet",take:"Felvenni a f\u00fczetet",found:"Az egyik t\u00e1mad\u00f3 elejt egy f\u00fczetet. Felveszed.",left:"Egy f\u00fczet a f\u00f6ldre esik. A t\u00e1sk\u00e1d tele van, ez\u00e9rt otthagyod.",ask:"R\u00e1k\u00e9rdezni a f\u00fczetbe \u00edrt tartoz\u00e1sra",evasive:"\u201eEhhez a f\u00fczethez semmi k\u00f6z\u00f6d.\u201d",debt:"„Igen, kölcsönkértem. Nem tagadom. De ne hidd, hogy minden leírt zseton megfordult a kezemben.”",paid:"„Ezt az összeget kifizettem. Attól, hogy elfelejtették kihúzni, nem jár nekik még egyszer.”",discard:"Eldobni a f\u00fczetet"}
    };
    for (const [lang, lines] of Object.entries(notebook244Texts)) {
        for (const [name, value] of Object.entries(lines)) setup.translations[lang][`story244.notebook.${name}`] = value;
    }
}

for (const [lang, text] of Object.entries({
    hu:"„Igen, ez az én nevem. Az összeget viszont ők találták ki. Meg sem kérdeztek. Nem tartozom nekik.”"
})) setup.translations[lang]["story247.notebook.alleged"] = text;
