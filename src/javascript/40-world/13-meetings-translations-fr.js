"use strict";

/* French texts for 13-meetings-translations.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const meetingCopy = {
        fr: {
            "task.investigation.title": "Dossier d'enquête en cours",
            "task.investigation.description": "Vous avez commencé à examiner l'affaire {name}. Le dossier reste ouvert : reprenez les pistes au bureau des enquêtes du Conseil ou déposez votre rapport.",
            "chronicle.investigation.closed.title": "Un rapport déposé au Conseil",
            "chronicle.investigation.advancedFiled.text": "Conclusion déposée pour {name}. Le bureau a payé {pay} jetons. Ce que ce rapport aura changé, on le verra plus tard. Ou jamais.",
            "task.meeting.fightClub.title": "Prochaine soirée du cercle de combat",
            "task.meeting.fightClub.description": "Vous connaissez le cercle clandestin de la caserne. Prochaine séance le {date}, entrée de 21 h à 22 h, dans la salle d'entraînement. Rendez-vous facultatif.",
            "task.meeting.insectPit.title": "Prochains combats dans la fosse",
            "task.meeting.insectPit.description": "Vous connaissez la fosse sous les élevages. Prochaine soirée le {date}, de 18 h à 2 h du matin. Vous pouvez assister aux combats ou parier ; personne ne vous attend personnellement.",
            "insect.pit.closedScheduled": "La fosse ne reçoit pas de combats ce soir. Prochaine soirée : {meeting} (18 h–2 h).",
            "insect.pit.finishedTonight": "Pour vous, les combats sont finis ce soir. Prochaine soirée : {meeting}.",
            "chronicle.fightClub.invitation.title": "L'invitation du cercle clandestin",
            "chronicle.fightClub.invitation.text": "Vous avez accepté d'entrer au cercle de combat caché de la caserne. Le prochain rassemblement est annoncé pour le {date}, à 22 h.",
            "chronicle.expedition.enrolled.title": "Une place dans une expédition",
            "chronicle.expedition.enrolled.text": "Vous voilà [[player|inscrit|inscrite|inscrit·e]] pour {name}. Départ annoncé le {date}, à {time} ; il faudra se présenter à la Cour des expéditions.",
            "chronicle.expedition.returned.title": "Retour de l'expédition",
            "chronicle.expedition.returned.text": "Vous êtes [[player|revenu|revenue|revenu·e]] de {name}. Sur le registre, on a noté : {outcome}. Une ligne bien courte pour toute la sortie.",
            "chronicle.expedition.missed.title": "Le départ manqué",
            "chronicle.expedition.missed.text": "{name} est partie sans vous. Votre nom figurait au registre du départ ; quelqu'un l'a barré, en appuyant fort.",
            "chronicle.romance.date.title": "Un rendez-vous fixé",
            "chronicle.romance.date.text": "Vous avez convenu de retrouver {name} à {place}, le {date} à {time}.",
            "chronicle.romance.completed.title": "Un rendez-vous vécu",
            "chronicle.romance.completed.text": "Le rendez-vous avec {name} a bien eu lieu. Cette fois, ce n'est plus seulement une date notée en attendant.",
            "chronicle.romance.missed.title": "Un rendez-vous manqué",
            "chronicle.romance.missed.text": "Vous n'avez pas retrouvé {name} comme prévu. Le rendez-vous reste noté, mais il n'a pas eu lieu."
        }
    };
    for (const [lang, copy] of Object.entries(meetingCopy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        Object.assign(setup.translations[lang], copy);
    }

}
