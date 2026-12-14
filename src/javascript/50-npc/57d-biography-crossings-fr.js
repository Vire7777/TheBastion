"use strict";

/* French texts for 57d-biography-crossings.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const datedAndSpecific = {
        fr: {
            day:"Je me souviens de ceci :",
            "rationTheft.actor":"j'ai pris des rations qui n'étaient pas à moi.",
            "rationTheft.target":"on m'a volé une ration.",
            "theftConfrontation.actor":"j'ai demandé des comptes à propos d'un vol.",
            "theftConfrontation.target":"on m'a demandé des comptes pour une ration.",
            "wagePressure.actor":"j'ai retenu une paie pour faire plier quelqu'un.",
            "wagePressure.target":"on a retenu une partie de ma paie.",
            "rankChallenge.actor":"j'ai osé contester quelqu'un qui avait du pouvoir.",
            "rankChallenge.target":"quelqu'un m'a tenu tête devant les autres.",
            "rankReprisal.actor":"j'ai fait payer à quelqu'un de m'avoir tenu tête.",
            "rankReprisal.target":"j'ai subi des représailles après une contestation.",
            "withdrawalCare.actor":"j'ai aidé quelqu'un qui traversait le manque.",
            "withdrawalCare.target":"j'ai eu de l'aide pour traverser le manque.",
            "recoveryRelapse.actor":"j'ai vu quelqu'un rechuter.",
            "recoveryRelapse.target":"j'ai rechuté après avoir tenté de reprendre pied.",
            "recoveryResolve.actor":"j'ai vu quelqu'un commencer à se rétablir.",
            "recoveryResolve.target":"j'ai commencé à me remettre de mes difficultés.",
            "loan.actor":"j'ai prêté des jetons à quelqu'un.",
            "loan.target":"j'ai dû emprunter quelques jetons.",
            "repayment.actor":"j'ai rendu une somme que je devais.",
            "repayment.target":"on m'a remboursé ce qui m'était dû.",
            "plushLost.actor":"une peluche importante pour ma famille s'est perdue.",
            "plushLost.target":"une peluche importante pour ma famille s'est perdue.",
            "householdQuarrel.actor":"la perte d'une peluche a déclenché une dispute chez nous.",
            "householdQuarrel.target":"nous nous sommes disputés après la perte d'une peluche.",
            "aid.actor":"j'ai aidé une autre personne.",
            "aid.target":"on m'a apporté de l'aide.",
            "refusal.actor":"j'ai refusé une demande.",
            "refusal.target":"on m'a refusé quelque chose que je demandais.",
            "quarrel.actor":"je me suis disputé avec quelqu'un.",
            "quarrel.target":"une dispute a éclaté entre moi et quelqu'un.",
            "reconcile.actor":"j'ai essayé de faire la paix après une dispute.",
            "reconcile.target":"nous avons commencé à nous réconcilier.",
            "rationShare.actor":"j'ai partagé une partie de mes rations.",
            "rationShare.target":"on a partagé une ration avec moi.",
            "sanctionAftermath.actor":"une sanction a laissé des traces autour de moi.",
            "sanctionAftermath.target":"une sanction a continué à peser sur ma vie.",
            "extortionDemandRecorded.actor":"j'ai noté une somme que notre groupe dit qu'on lui doit.",
            "extortionDemandRecorded.target":"on a écrit mon nom à côté d'une somme que je conteste.",
        }
    };
    for (const [lang,table] of Object.entries(datedAndSpecific)) {
        setup.translations[lang]["story248.bio.day"] = table.day;
        for (const [key,value] of Object.entries(table)) if (key !== "day")
            setup.translations[lang][`story248.bio.event.${key}`] = value;
    }
}

{
    const namedLoans={
        fr:{actor:"j'ai prêté de l'argent à {name}",target:"j'ai emprunté de l'argent à {name}"}
    };
    for (const [lang,copies] of Object.entries(namedLoans))
        for (const [role,value] of Object.entries(copies))
            setup.translations[lang][`story248.bio.namedLoan.${role}`]=value;
}
