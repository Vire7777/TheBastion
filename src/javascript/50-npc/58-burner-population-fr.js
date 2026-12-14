"use strict";

/* French texts for 58-burner-population.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const copy={
        fr:{conversationClosed:"Fermer",read:"Lire la Liste des noms",list:"La Liste des noms",name:"{name}, {age} ans",appeal:"Demander une exemption pour {name}",closed:"Aucune liste n'est affichée.",already:"Vous avez déjà demandé cette exemption.",accepted:"L'exemption est accordée. Un autre nom prend sa place sur la Liste.",refused:"La demande a été rejetée.",noReplacement:"Le Conseil refuse : aucun remplaçant n'a été accepté.",arrival:"Au détour d'une phrase, vous comprenez que son arrivée au Bastion est toute récente.",notice:"Les noms ont été affichés."}
    };
    Object.entries(copy).forEach(([lang,strings])=>Object.entries(strings).forEach(([key,text])=>{setup.translations[lang][`burner200.${key}`]=text;}));
}

{
    const originStories={
        fr:{askOrigin:"Vous étiez où avant le Bastion ?",rationDebt:"On a laissé une dette de rations derrière nous. Les dettes, ça voyage plus vite que les gens.",lostHome:"On avait une maison. Avec une porte qui fermait. Je ne sais même pas si elle tient encore debout.",quarrel:"On est partis à cause d'une dispute. Demandez à trois d'entre nous, vous aurez trois versions.",formerTrade:"Là-bas, on avait un métier, on nous payait pour ça. Ici, on recommence à porter des caisses, comme des apprentis.",brokenPromise:"On nous avait promis un passage sûr. Le jour où il a fallu partir, plus personne ne se souvenait d'avoir promis quoi que ce soit.",separatedFamily:"Une partie de la famille a pris une autre route. On devait se retrouver ici. J'attends encore.",sickRelative:"On cherchait quelqu'un pour soigner un proche. Le voyage a coûté bien plus cher que prévu, et pas seulement en jetons.",mutualAid:"On est arrivés jusqu'ici grâce à des gens qui n'avaient presque rien. Ils ont partagé quand même. Je ne connais même pas leurs noms."}
    };
    Object.entries(originStories).forEach(([lang,strings])=>Object.entries(strings).forEach(([key,text])=>{
        setup.translations[lang][`burner200.${key==='askOrigin'?'askOrigin':`origin.${key}`}`]=text;
    }));
}

Object.entries({
    fr:{convoyTooLate:"Le prélèvement a déjà eu lieu. Ces captifs ne sont plus dans ce convoi et cette intervention arrive trop tard.",convoyNoCaptives:"Aucun captif nommé de la Liste ne peut être libéré dans ce convoi."}
}).forEach(([lang,copies])=>Object.entries(copies).forEach(([key,text])=>{
    setup.translations[lang][`burner200.${key}`]=text;
}));

{
    const familyVoices={
        fr:{askFamily:"Comment vont les vôtres ?",notFamily:"Je préfère ne pas en parler.",privateFamily:"Pas ici. Je ne peux pas en parler devant tout le monde.",
            "voice.child.parent":"Ils ont emmené {name}. Mon enfant. Il y a encore sa place à table. Je n'arrive pas à la regarder.",
            "voice.child.other":"Ils ont pris {name}, un enfant de chez nous. Depuis, plus personne n'ose faire de bruit à la maison.",
            "voice.adolescent.parent":"Ils ont emmené {name} avec la Liste. Je vais encore au travail. Je ne pourrais pas vous dire ce que j'y fais.",
            "voice.adolescent.other":"Depuis qu'ils ont emmené {name}, à la maison, on mange sans se regarder.",
            "voice.adult.parent":"Les Brûleurs ont emmené {name}. On me dit de m'y faire. Je ne m'y ferai pas.",
            "voice.adult.other":"Les Brûleurs ont emmené {name}. On fait comme si de rien n'était. On le fait mal."}
    };
    Object.entries(familyVoices).forEach(([lang,strings])=>Object.entries(strings).forEach(([key,text])=>{
        setup.translations[lang][`burner200.${key}`]=text;
    }));
}

{
    const extraVoices={"fr":{"voice.adolescent.parent":"Ils ont emmené {name} avec la Liste. Je vais encore au travail. Je ne pourrais pas vous dire ce que j'y fais.","voice.adult.other":"Les Brûleurs ont emmené {name}. On fait comme si de rien n'était. On le fait mal.","voice.adolescent.other":"Depuis qu'ils ont emmené {name}, à la maison, on mange sans se regarder.","voice.adult.parent":"Les Brûleurs ont emmené {name}. On me dit de m'y faire. Je ne m'y ferai pas.","voice.childRelative":"Ils ont emmen\u00e9 {name}. C'\u00e9tait un de mes parents. Je ne sais pas \u00e0 qui poser mes questions.","voice.spouse":"{name} était sur la Liste. Le soir, je parle encore à voix haute, et puis je me rends compte qu'il n'y a plus personne pour répondre.","voice.sibling":"Depuis qu'ils ont emmen\u00e9 {name}, je cherche sa voix dans les couloirs. C'est mon sang.","voice.repeat.parent.1":"Depuis qu'ils ont emmené {name}, je ne sais plus quel jour on est. On me le dit, j'oublie.","voice.repeat.parent.2":"Je garde les affaires de {name}. Je ne sais pas encore si je peux les toucher.","voice.repeat.spouse.1":"Je mets encore deux bols sur la table. Personne ne sait me dire où les Brûleurs ont emmené {name}.","voice.repeat.spouse.2":"Tout le monde me dit de continuer. Continuer quoi ? Tout ce que j'avais, je l'avais avec {name}.","voice.repeat.sibling.1":"Je n'ai même pas dit au revoir à {name}. La dernière fois, on s'est disputés pour une couverture.","voice.repeat.sibling.2":"Je pensais que {name} serait toujours l\u00e0. M\u00eame nos vieux jeux me manquent.","voice.repeat.childRelative.1":"Le soir, je guette encore la porte pour {name}. Personne ne m'explique rien.","voice.repeat.childRelative.2":"Quand j'entre, les autres arrêtent de parler de {name}. Je voudrais juste qu'on me dise ce qu'on sait.","voice.repeat.other.1":"Le nom de {name}, on le disait vingt fois par jour à la maison. Maintenant, on le contourne.","voice.repeat.other.2":"Je repense \u00e0 {name}, et \u00e0 tout ce que nous n'avons pas eu le temps de dire."}};
    Object.entries(extraVoices).forEach(([lang,texts])=>Object.entries(texts).forEach(([key,value])=>{
        setup.translations[lang][`burner200.${key}`]=value;
    }));
}

for (const [lang,line] of Object.entries({
    fr:"Les Brûleurs ont emmené {name}. Des proches demandent ce qu'il est advenu de cette personne."})) setup.translations[lang]["burner200.rumourLoss"]=line;

{
    const voices008={
      fr:{
        "voice.childRelative.male":"Ils ont emmené {name}. Mon père. Je demande où, et les gens regardent leurs pieds.",
        "voice.childRelative.female":"Ils ont emmené {name}. Ma mère. Je demande où, et les gens regardent leurs pieds.",
        "voice.sibling.male":"Les Brûleurs ont emmené {name}. Mon frère. Je me retourne encore quand quelqu'un rit comme lui.",
        "voice.sibling.female":"Les Brûleurs ont emmené {name}. Ma sœur. Je me retourne encore quand quelqu'un rit comme elle.",
        "voice.guardian":"Les Brûleurs ont emmené {name}. On m'avait confié cet enfant. Je devais veiller dessus, et je n'ai rien pu faire.",
        "voice.ward":"Ils ont emmené {name}, qui s'occupait de moi. Maintenant, quand j'ai une question, je la garde.",
        "voice.repeat.guardian.1":"Je demande encore des nouvelles de {name} à tous ceux qui reviennent des portes. On me répond toujours la même chose : rien.",
        "voice.repeat.guardian.2":"Le lit de {name} est toujours fait. Je le refais chaque matin. Ça ne sert à rien, je sais.",
        "voice.repeat.ward.1":"Depuis qu'ils ont emmené {name}, la maison fait des bruits que j'entendais pas avant.",
        "voice.repeat.ward.2":"J'aimerais demander à {name} ce que je dois faire. Personne ne me répond.",
        "rumourLoss.0":"on dit que les Brûleurs ont emmené {name}. La famille guette encore la porte.",
        "rumourLoss.1":"des voisins ont vu {name} partir avec les Brûleurs. Ses proches posent des questions à tout le monde, sans réponse.",
        "rumourLoss.2":"depuis que les Brûleurs ont emmené {name}, ses proches frappent à toutes les portes pour savoir où."}
    };
    for (const [lang,table] of Object.entries(voices008))
        for (const [key,value] of Object.entries(table)) setup.translations[lang][`burner200.${key}`]=value;
}

{
    const orphanVoices={"fr":{"lostHome":"On n'avait plus d'endroit pour dormir. Les grands nous ont amenés ici.","brokenPromise":"On nous avait promis qu'on nous garderait ensemble. J'esp\u00e8re encore que c'est vrai.","separatedFamily":"On a perdu les grands pendant le voyage. Je regarde chaque groupe qui arrive, au cas où.","mutualAid":"Sur la route, des gens nous donnaient à manger. Une dame m'a donné sa part. Elle avait faim aussi, je l'ai vu."}};
    Object.entries(orphanVoices).forEach(([lang,stories])=>Object.entries(stories).forEach(([key,text])=>{
        setup.translations[lang][`burner200.origin.orphan.${key}`]=text;
    }));
}
