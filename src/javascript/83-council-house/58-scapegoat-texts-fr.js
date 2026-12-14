"use strict";

/* French texts for 58-scapegoat-texts.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const S = {
        fr: {
            "choice.defendSelf": "Vous réclamez le droit de répondre. Le greffier vous laisse parler, puis note votre nom sous la rubrique des suspects.",
            "choice.endorseSelf": "Vous vous livrez aux gardes. Ils inscrivent votre soumission comme un aveu, bien que vous n'ayez rien reconnu.",
            "targetSelf": "Votre nom figure sur le panneau, souligné deux fois.",
            "defendSelf": "Contester l'accusation portée contre vous (30 min)",
            "endorseSelf": "Vous livrer aux gardes (30 min)",
            "you": "vous", "unknown": "une personne inconnue",
            "board": "Les noms à la craie", "action": "Voir les accusations publiques",
            "squareNote": "Près du panneau, une croûte de pâtée d'insectes sèche sous une liste de noms. Le Bourdon fait vibrer les clous.",
            "intro": "La foule a besoin d'un visage. Le Conseil n'a pas encore produit de preuve.",
            "event.myceliumCollapse": "Aux presses, une grande plaque de mycélium découpée s'est effondrée. Une équipe a perdu sa ration pendant qu'on cherchait des responsables.",
            "event.sabotage": "Quelque chose a été endommagé près de {place}. Les gardes appellent cela un sabotage. Personne n'a vu la main qui l'a fait.",
            "target": "Le nom écrit sur la planche : {name}.", "alternate": "La foule murmure aussi celui de {name}.",
            "deadline": "Le greffier arrêtera la liste au jour {day}. D'ici là, on efface et on réécrit les noms à la craie selon qui crie le plus fort.",
            "examine": "Examiner les registres et les traces (45 min)", "evidence": "Dans les registres : aucune preuve directe contre la personne désignée.",
            "foundEvidence": "Une signature manque, les horaires se contredisent. De quoi montrer que l'accusation a été bâclée. Pour savoir qui a fait le coup, en revanche, rien.",
            "noEvidence": "Le garde referme le registre. Les feuillets intéressants ont disparu. Rien pour prouver une innocence, encore moins une culpabilité.",
            "defend": "Témoigner en faveur de {name} (30 min)", "endorse": "Accuser publiquement {name} (30 min)",
            "redirect": "Désigner {name} à sa place (30 min)", "silent": "Se taire et laisser la foule décider (30 min)",
            "choice.defend": "Vous parlez pour la personne désignée. Un greffier note votre nom, pas vos raisons.",
            "choice.endorse": "Votre voix rejoint celles qui réclament un coupable. On vous fait une place près des gardes.",
            "choice.redirect": "Vous prononcez un autre nom. Ceux qui étaient prêts à frapper se tournent sans poser de question.",
            "choice.silent": "Vous repliez les mains. Le Conseil prend votre silence pour un accord.",
            "redirected": "Un autre nom est jeté à la foule. Il n'y a toujours pas de preuve.",
            "await": "Le registre est clos pour vous. Reste à voir ce qu'ils feront du nom.",
            "past": "Décisions récentes", "pastLine": "Jour {day} — {name} : {result}", "none": "Aucune accusation à examiner pour l'instant.",
            "result.punished": "Condamnation sans preuve", "result.marked": "Suspect laissé libre, marqué à jamais", "result.released": "Accusation abandonnée",
            "verdict.punished": "Les greffiers ont signé. L'habitant puni perd huit jours de travail ; si c'est vous, le Conseil prélève une amende. On ne sait toujours pas qui a causé les dégâts.",
            "verdict.marked": "Aucune sanction écrite. Seulement un nom que les voisins prononcent plus bas, et des portes qui se ferment.",
            "verdict.released": "Une voix plus forte a interrompu l'accusation. Personne ne s'excuse ; le nom demeure sur l'ancienne feuille.",
            "conversation.punished": "{name} vous fixe un instant. « Le Conseil a pris mes jours de travail. Ceux qui ont hurlé mon nom mangent toujours à la même table. »",
            "conversation.marked": "{name} se tait lorsque deux passants s'approchent. Sur son registre, il n'y a rien. Dans leurs yeux, si.",
            "conversation.released": "{name} baisse les yeux vers ses mains. « Ils ont rayé mon nom. Pas dans leur tête. »",
            "rumour.accusation": "Après les dégâts à {place}, on accuse {name}. Aucun témoin sérieux n'a encore été entendu.",
            "rumour.punished": "Le Conseil a puni {name} après les dégâts à {place}. Toujours aucune preuve publique de culpabilité.",
            "rumour.marked": "Depuis l'affaire de {place}, on parle encore de {name} à voix basse. Le Conseil n'a rien retenu ; les voisins, si.",
            "rumour.released": "À propos des dégâts de {place}, les greffiers ont abandonné l'accusation contre {name}."
        }
    };
    for (const lang of Object.keys(S)) {
        setup.translations[lang] = setup.translations[lang] || {};
        Object.entries(S[lang]).forEach(([key, value]) => { setup.translations[lang][`scapegoat.${key}`] = value; });
    }

}
