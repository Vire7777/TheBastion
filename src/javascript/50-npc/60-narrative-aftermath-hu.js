"use strict";

/* Hungarian texts for 60-narrative-aftermath.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const lines = {
        hu: {
            "youth.returnedHelp.actor": "\u201eA {day}. nap \u00f3ta {other} \u00e9s \u00e9n m\u00e9g mindig tal\u00e1lkozunk munka ut\u00e1n. Seg\u00edt\u00fcnk egym\u00e1snak.\u201d",
            "youth.returnedHelp.target": "„A {day}. napon segítség kellett, és {other} ott volt. Most néha együtt dolgozunk munka után.”",
            "youth.drifted.actor": "\u201eA {day}. napon seg\u00edtettem {other} munk\u00e1j\u00e1ban. Az\u00f3ta elt\u00e1volodtunk egym\u00e1st\u00f3l.\u201d",
            "youth.drifted.target": "„A {day}. napon {other} besegített nekem. Nem volt kis dolog. Aztán mindenki ment a maga útján, ennyi.”",
            "youth.reconcile.actor": "\u201eA {day}. napi vita ut\u00e1n {other} \u00e9s \u00e9n ism\u00e9t besz\u00e9l\u00fcnk. Nem mindig, de ez fontos.\u201d",
            "youth.reconcile.target": "\u201eAzt hittem, a {day}. nap ut\u00e1n soha nem besz\u00e9lek {other} t\u00e1rsammal. N\u00e9ha m\u00e9gis tal\u00e1lkozunk.\u201d",
            "youth.resisted.actor": "\u201e{other} ki\u00e1llt mag\u00e1\u00e9rt a {day}. napi eset ut\u00e1n. Most tartjuk a t\u00e1vols\u00e1got.\u201d",
            "youth.resisted.target": "„A {day}. napi eset óta nem hagyom, hogy {other} döntsön helyettem. Kétszer is meggondolom, mit kérnek tőlem.”",
            "youth.worsened.actor": "\u201eA {day}. nap \u00f3ta nem sz\u00e1m\u00edthatok {other} seg\u00edts\u00e9g\u00e9re. Ker\u00fclj\u00fck egym\u00e1st.\u201d",
            "youth.worsened.target": "\u201eInk\u00e1bb ker\u00fcl\u0151vel megyek, nehogy tal\u00e1lkozzam {other} t\u00e1rsammal. A {day}. nap ut\u00e1n rosszabb lett.\u201d",
            "youth.taken.actor": "„Az Égetők elvitték a társamat: {other}. Néha visszamegyek oda, ahol találkozni szoktunk. Magam sem tudom, mit keresek ott.”",
            "youth.taken.target": "„Az Égetők elvitték a társamat: {other}. Néha még kerülővel a régi helyünk felé megyek. Tudom, hogy ott senki sem vár.”",
            "mentor.vacant.close": "„Az Égetők elvitték: {other}. Azóta senki sem vette át {skill} oktatását. A szerszámai még mindig ugyanott vannak. Senki sem mer hozzájuk nyúlni.”",
            "mentor.vacant.colleague": "„Az Égetők elvitték: {other}. Együtt dolgoztunk. Azóta keressük, ki taníthatná ezt: {skill}. Egyelőre senki sem tolong.”",
            "mentor.replaced.close": "„Az Égetők elvitték: {other}. Azóta {skill} oktatását más vette át. Gondolom, ez így jó. Mégis mindig {other} arcát várom ott.”",
            "mentor.replaced.colleague": "„Most valaki új tanítja ezt: {skill}. Régen együtt dolgoztam vele: {other}. Aztán elvitték az Égetők. Az ember megszokja. Vagy úgy tesz.”"
        }
    };
    for (const [lang, copy] of Object.entries(lines))
        for (const [key, value] of Object.entries(copy))
            setup.translations[lang][`aftermath017.${key}`] = value;
}
