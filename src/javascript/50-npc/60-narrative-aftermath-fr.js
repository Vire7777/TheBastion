"use strict";

/* French texts for 60-narrative-aftermath.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const lines = {
        fr: {
            "youth.returnedHelp.actor": "\u00ab Depuis le jour {day}, {other} et moi continuons \u00e0 nous retrouver apr\u00e8s les corv\u00e9es. On s'entraide encore. \u00bb",
            "youth.returnedHelp.target": "« Au jour {day}, j'ai eu besoin d'un coup de main et {other} était là. Maintenant, il nous arrive de bosser ensemble après les corvées. »",
            "youth.drifted.actor": "\u00ab J'avais donn\u00e9 un coup de main \u00e0 {other} au jour {day}. On se croise encore, mais on ne se cherche plus. \u00bb",
            "youth.drifted.target": "« Au jour {day}, {other} m'a donné un coup de main. Ce n'était pas rien. Et puis chacun a suivi son chemin, tout bêtement. »",
            "youth.reconcile.actor": "\u00ab Apr\u00e8s notre dispute du jour {day}, {other} et moi avons recommenc\u00e9 \u00e0 nous parler. Pas tous les jours, mais cela compte. \u00bb",
            "youth.reconcile.target": "\u00ab Je pensais ne plus jamais parler \u00e0 {other} apr\u00e8s le jour {day}. On se retrouve pourtant quelquefois. \u00bb",
            "youth.resisted.actor": "\u00ab {other} ne s'est pas laiss\u00e9 faire apr\u00e8s notre histoire du jour {day}. Nous gardons nos distances. \u00bb",
            "youth.resisted.target": "« Depuis cette histoire du jour {day}, je ne laisse plus {other} décider pour moi. Je regarde à deux fois ce qu'on me demande. »",
            "youth.worsened.actor": "\u00ab Depuis le jour {day}, je ne peux plus compter sur {other}. On s'\u00e9vite autant que possible. \u00bb",
            "youth.worsened.target": "\u00ab Je fais des d\u00e9tours pour ne pas croiser {other}. Tout a empir\u00e9 apr\u00e8s le jour {day}. \u00bb",
            "youth.taken.actor": "« Les Brûleurs ont emmené {other}. Il m'arrive de repasser là où on se retrouvait. Je sais pas trop ce que j'y cherche. »",
            "youth.taken.target": "« Les Brûleurs ont emmené {other}. Je fais encore un détour par notre coin, des fois. Personne ne m'y attend, je sais. »",
            "mentor.vacant.close": "« Depuis que les Brûleurs ont pris {other}, personne n'a repris les leçons de {skill}. Ses outils sont toujours au même endroit. Personne n'ose y toucher. »",
            "mentor.vacant.colleague": "« Les Brûleurs ont emmené {other}. On travaillait ensemble. Depuis, on cherche qui pourrait enseigner {skill}. Pour l'instant, personne ne se bouscule. »",
            "mentor.replaced.close": "« Depuis que les Brûleurs ont emmené {other}, quelqu'un d'autre a repris les leçons de {skill}. Tant mieux, je suppose. Je m'attends quand même à voir {other} à sa place. »",
            "mentor.replaced.colleague": "« C'est quelqu'un de nouveau qui enseigne {skill}, maintenant. Avant, je travaillais avec {other}, jusqu'à ce que les Brûleurs l'emmènent. On s'habitue. Enfin, on fait semblant. »"
        }
    };
    for (const [lang, copy] of Object.entries(lines))
        for (const [key, value] of Object.entries(copy))
            setup.translations[lang][`aftermath017.${key}`] = value;
}
