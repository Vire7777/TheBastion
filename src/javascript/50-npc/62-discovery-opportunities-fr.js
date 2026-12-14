"use strict";

/* French texts for 62-discovery-opportunities.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const messages = {
        fr: {
            "ask.youth": "Lui demander ce qui s'est passé avec les autres",
            "ask.mentor": "Lui demander qui manque encore ici",
            "ask.bystander": "Lui demander ce qui a attiré son attention",
            unavailable: "« Pas maintenant. »",
            "cue.youth.work.a": "« Les corvées sont moins lourdes quand quelqu'un vous aide. »",
            "cue.youth.work.b": "« Hier, quelqu'un a porté l'autre bout de ma caisse sans que je demande. Toute la journée a été plus légère. »",
            "cue.youth.strain.a": "« Certains jours, je rentre par l'autre côté. C'est plus long, mais on y croise moins de monde. »",
            "cue.youth.strain.b": "« Ceux qui décident toujours pour tout le monde, maintenant, je les laisse parler et je fais ce que je veux. »",
            "cue.youth.loss.a": "« On est un de moins aux corvées. J'y pense plus souvent que je le dis. »",
            "cue.youth.loss.b": "« Des fois, je fixe une place vide, et quelqu'un doit me secouer pour que je reprenne. »",
            "cue.mentor.loss.a": "« Le travail continue. Mais il y a un établi où personne ne s'assoit. »",
            "cue.mentor.loss.b": "« Les leçons ont repris, oui. Mais à chaque geste, quelqu'un dit : “avant, on faisait comme ça”. »",
            "cue.bystander.work.a": "« Après les corvées, il y a des jeunes qui restent pour aider les autres. Ça, c'est nouveau. »",
            "cue.bystander.work.b": "« J'en vois deux ou trois qui restent bosser ensemble après l'heure. Pas pour faire des bêtises, pour une fois. »",
            "cue.bystander.strain.a": "« Chez les jeunes, il y en a qui ne se regardent plus en face. »",
            "cue.bystander.strain.b": "« Aux corvées, l'ambiance n'est plus la même. Ça se sent tout de suite. »",
            "cue.bystander.loss.a": "« Il y a une tête qu'on ne voit plus, ces temps-ci. »",
            "cue.bystander.loss.b": "« Chez les jeunes, il y a une place que personne ne prend. »",
            "observer.work": "« Je vois leurs habitudes, pas ce qu'ils se racontent. Si vous voulez savoir, parlez-leur. »",
            "observer.strain": "« Je les vois s'éviter, oui. Ce qui s'est passé entre eux, je n'en sais rien, et je ne demande pas. »",
            "observer.loss": "« Il y a une place vide. Pour le reste, demandez à quelqu'un d'autre. »"
        }
    };
    for (const [language, copy] of Object.entries(messages))
        for (const [key, value] of Object.entries(copy))
            setup.translations[language][`discovery019.${key}`] = value;
}
