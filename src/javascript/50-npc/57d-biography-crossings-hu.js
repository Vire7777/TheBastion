"use strict";

/* Hungarian texts for 57d-biography-crossings.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const datedAndSpecific = {
        hu: {
            day:"Emlékszem rá:",
            "rationTheft.actor":"elvittem valaki más adagját.","rationTheft.target":"ellopták az adagomat.",
            "theftConfrontation.actor":"számon kértem egy lopást.","theftConfrontation.target":"számon kértek tőlem egy adagot.",
            "wagePressure.actor":"visszatartottam valakinek a bérét, hogy megtörjem.","wagePressure.target":"visszatartották a bérem egy részét.",
            "rankChallenge.actor":"szembeszálltam egy hatalmon lévő emberrel.","rankChallenge.target":"valaki mások előtt szállt szembe velem.",
            "rankReprisal.actor":"megfizettettem valakivel, hogy szembeszállt velem.","rankReprisal.target":"megtorlás ért, amiért tiltakoztam.",
            "withdrawalCare.actor":"segítettem valakinek az elvonás alatt.","withdrawalCare.target":"segítséget kaptam, amikor elvonással küzdöttem.",
            "recoveryRelapse.actor":"láttam valakit visszaesni.","recoveryRelapse.target":"visszaestem, miközben próbáltam talpra állni.",
            "recoveryResolve.actor":"láttam valakit felépülni.","recoveryResolve.target":"kezdtem talpra állni.",
            "loan.actor":"zsetont adtam kölcsön.","loan.target":"zsetont kellett kölcsönkérnem.",
            "repayment.actor":"visszaadtam a tartozásomat.","repayment.target":"visszaadták a nekem járó összeget.",
            "plushLost.actor":"eltűnt a családunknak fontos plüssállat.","plushLost.target":"eltűnt a családunknak fontos plüssállat.",
            "householdQuarrel.actor":"összevesztünk a plüssállat elvesztése után.","householdQuarrel.target":"összevesztünk a plüssállat elvesztése után.",
            "aid.actor":"segítettem valakinek.",
            "aid.target":"valaki segített nekem.",
            "refusal.actor":"elutasítottam egy kérést.",
            "refusal.target":"elutasították a kérésemet.",
            "quarrel.actor":"összevesztem valakivel.",
            "quarrel.target":"vitába keveredtem valakivel.",
            "reconcile.actor":"próbáltam kibékülni valakivel.",
            "reconcile.target":"kezdtünk kibékülni.",
            "rationShare.actor":"megosztottam az adagomat valakivel.",
            "rationShare.target":"valaki megosztotta velem az ételét.",
            "sanctionAftermath.actor":"egy szankciónak további következményei lettek körülöttem.",
            "sanctionAftermath.target":"egy büntetés tovább nyomta a vállamat.",
            "extortionDemandRecorded.actor":"felírtam egy összeget, amivel állítólag a csoportunknak tartoznak.",
            "extortionDemandRecorded.target":"a nevem mellé felírtak egy összeget, amit vitatok."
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
        hu:{actor:"{name} tőlem kapott kölcsön pénzt",target:"{name} pénzt adott nekem kölcsön"}
    };
    for (const [lang,copies] of Object.entries(namedLoans))
        for (const [role,value] of Object.entries(copies))
            setup.translations[lang][`story248.bio.namedLoan.${role}`]=value;
}
