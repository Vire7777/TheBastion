"use strict";

/* French texts for 63-witness-trails.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const copy = {
        fr: {
            ask: "Lui demander où trouver l'autre, pour entendre sa version",
            unavailable: "« Je ne saurais pas vous dire. »",
            "place.guarded": "« Nous nous croisions du côté de {place}. C'est tout ce que je peux dire. Je ne sais pas si vous y trouverez quelqu'un aujourd'hui. »",
            "place.brusque": "« Essayez {place}. On y travaillait ensemble. Pour le reste, débrouillez-vous, je ne tiens pas le registre de ses allées et venues. »",
            "place.warm": "« On se retrouvait du côté de {place}. Allez voir là-bas, ça ne coûte rien. Je ne vous promets pas que vous tomberez dessus, par contre. »",
            "place.measured": "« À l'époque, on se croisait à {place}. C'est une piste. Je ne garantis pas que vous y trouverez qui que ce soit aujourd'hui. »",
            "encounter.guarded": "« Si vous venez pour les histoires des autres, je préfère savoir ce que vous voulez. »",
            "encounter.brusque": "« Vous avez une question ? Alors posez-la. »",
            "encounter.warm": "« Vous cherchez à comprendre ce qui s'est passé ? Je peux vous écouter. »",
            "encounter.measured": "« Il y a plusieurs façons de raconter la même journée. »",
                        "voice.ordinary.guarded": "« On a fini la corvée. Je ne sais pas ce qu’on attendait de plus. »",
            "voice.ordinary.brusque": "« Oui, on l’a fait. Maintenant, il faudrait peut-être passer à autre chose. »",
            "voice.ordinary.warm": "« On a travaillé ensemble. C’était fatigant, mais on s’est aidés. »",
            "voice.ordinary.measured": "« On a fait le travail, rien de plus. Ça s’est bien passé. »",
            "voice.guarded": "« Je ne raconte pas ça volontiers. »",
            "voice.brusque": "« Je vais faire court. »",
            "voice.warm": "« Ce n'est pas facile à raconter, mais je vais essayer. »",
            "voice.measured": "« Voilà ce dont je me souviens. »"
        }
    };
    for (const [lang, strings] of Object.entries(copy))
        for (const [key, value] of Object.entries(strings))
            setup.translations[lang][`witness020.${key}`] = value;
}
