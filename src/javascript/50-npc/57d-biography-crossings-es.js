"use strict";

/* Spanish texts for 57d-biography-crossings.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const datedAndSpecific = {
        es: {
            day:"Recuerdo aquello:",
            "rationTheft.actor":"cogí unas raciones ajenas.","rationTheft.target":"me robaron una ración.",
            "theftConfrontation.actor":"pedí explicaciones por un robo.","theftConfrontation.target":"me pidieron explicaciones por una ración.",
            "wagePressure.actor":"retuve una paga para doblegar a alguien.","wagePressure.target":"me retuvieron parte del salario.",
            "rankChallenge.actor":"me atreví a desafiar a alguien con poder.","rankChallenge.target":"alguien me plantó cara delante de los demás.",
            "rankReprisal.actor":"le hice pagar a alguien por plantarme cara.","rankReprisal.target":"sufrí represalias por una protesta.",
            "withdrawalCare.actor":"ayudé a alguien a superar el síndrome de abstinencia.","withdrawalCare.target":"tuve ayuda para pasar la abstinencia.",
            "recoveryRelapse.actor":"vi cómo alguien recaía.","recoveryRelapse.target":"recaí cuando intentaba recuperarme.",
            "recoveryResolve.actor":"vi a alguien empezar a recuperarse.","recoveryResolve.target":"empecé a recuperarme de mis dificultades.",
            "loan.actor":"presté fichas a alguien.","loan.target":"tuve que pedir unas fichas prestadas.",
            "repayment.actor":"devolví lo que debía.","repayment.target":"me devolvieron lo que me debían.",
            "plushLost.actor":"se perdió un peluche importante para mi familia.","plushLost.target":"se perdió un peluche importante para mi familia.",
            "householdQuarrel.actor":"discutimos tras perder un peluche.","householdQuarrel.target":"discutimos tras perder un peluche.",
            "aid.actor":"ayudé a otra persona.",
            "aid.target":"alguien me ayudó.",
            "refusal.actor":"rechacé una petición.",
            "refusal.target":"me negaron algo que pedía.",
            "quarrel.actor":"discutí con alguien.",
            "quarrel.target":"tuve una discusión con otra persona.",
            "reconcile.actor":"intenté reconciliarme tras una discusión.",
            "reconcile.target":"empezamos a reconciliarnos.",
            "rationShare.actor":"compartí parte de mis raciones.",
            "rationShare.target":"alguien compartió comida conmigo.",
            "sanctionAftermath.actor":"una sanción dejó consecuencias a mi alrededor.",
            "sanctionAftermath.target":"una sanción siguió pesando sobre mi vida.",
            "extortionDemandRecorded.actor":"apunté una suma que nuestro grupo dice que le deben.",
            "extortionDemandRecorded.target":"escribieron mi nombre junto a una suma que no reconozco.",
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
        es:{actor:"presté dinero a {name}",target:"pedí dinero prestado a {name}"}
    };
    for (const [lang,copies] of Object.entries(namedLoans))
        for (const [role,value] of Object.entries(copies))
            setup.translations[lang][`story248.bio.namedLoan.${role}`]=value;
}
