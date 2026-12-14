"use strict";

/* Spanish texts for 57-narrative-opportunities-texts.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};
Object.assign(setup.translations.es, {
    "npc.opportunity.title": "Un asunto entre habitantes",
    "npc.opportunity.activeCases": "Asuntos en los que aún puedes intervenir",
    "npc.opportunity.notebookItem": "Día {day} — {target} ({source})",
    "npc.opportunity.status": "Día {day} · Lo que sabes: {source}",
    "npc.opportunity.rumour": "Un rumor, nada más",
    "npc.opportunity.testimony": "Relato de una persona implicada",
    "npc.opportunity.verifiedEvidence": "Relato contrastado con pruebas materiales",
    "npc.opportunity.uncertainEvidence": "Comprobación sin resultados claros",
    "npc.opportunity.closed": "El asunto ha seguido su curso. Ya no puedes deshacerlo desde aquí.",
    "npc.opportunity.noWitness": "Puedes acusar ya, pero quizá convenga hablar antes con los implicados.",
    "npc.opportunity.unavailable": "Ya es demasiado tarde, o no sabes lo suficiente.",
    "npc.opportunity.poor": "No te quedan fichas para eso. Hasta la papilla de insectos escasea.",
    "npc.opportunity.action.question": "Preguntar por su versión de los hechos",
    "npc.opportunity.action.inspect": "Revisar las nóminas y los turnos (45 minutos)",
    "npc.opportunity.action.help": "Cubrir la falta con tus propias fichas (15 minutos)",
    "npc.opportunity.action.confront": "Enfrentarse al superior (30 minutos)",
    "npc.opportunity.action.bargain": "Sacar provecho de la deuda (30 minutos)",
    "npc.opportunity.action.silence": "Exigir fichas por callar sobre la paga retenida (30 minutos)",
    "npc.opportunity.action.report": "Presentar una acusación formal (45 minutos)",
    "npc.opportunity.statement.supports": "{name} mira hacia la puerta. «Sí. Me quitaron algo. Estuve allí». La voz tiembla. Miedo o mentira: desde donde estás, imposible saberlo.",
    "npc.opportunity.statement.denies": "{name} niega con la cabeza. «Lo has oído mal. No me metas en esto». Una negativa tampoco es una prueba.",
    "npc.opportunity.statement.evasive": "{name} mira la papilla gris. «No tengo nada que contarte». El Zumbido llena el silencio.",
    "npc.opportunity.result.inconclusive": "Las cifras están manchadas y se han reescrito dos líneas. No puedes establecer qué pasó.",
    "npc.opportunity.result.supports": "Las horas anotadas para el turno y las fichas que de verdad se pagaron no coinciden. Ahora tienes algo más sólido que un rumor escuchado en un pasillo.",
    "npc.opportunity.result.contradicts": "Las cuentas contradicen la acusación. Alguien se equivoca o usa el rumor como arma.",
    "npc.opportunity.result.help": "Entregas {amount} fichas. La presión continúa, pero quizá haya comida esta noche.",
    "npc.opportunity.result.silence": "Aceptas {amount} fichas a cambio de callar sobre la paga retenida. El trabajador sigue expuesto y el superior ya conoce tu precio.",
    "npc.opportunity.result.bargain": "Obtienes {amount} fichas a cambio de callar. Dos personas han visto de qué lado estás.",
    "npc.opportunity.result.confronted": "De momento cesa la presión. El superior no ha olvidado tu cara.",
    "npc.opportunity.result.threatened": "Tu visita no arregla nada. Alguien murmura que los recién llegados deberían ocuparse de lo suyo.",
    "npc.opportunity.result.upheld": "La denuncia es aceptada. Lo que se puede devolver sale de la bolsa del superior. Enfrente, el superior te mira la cara como si quisiera aprendérsela de memoria.",
    "npc.opportunity.result.wronglyUpheld": "La acusación prospera. Algunos hablan de justicia; otros creen que el Consejo solo buscaba un culpable.",
    "npc.opportunity.result.dismissed": "Rechazan tu denuncia. El hombre tras la mesa ni siquiera alza la vista.",
    "npc.opportunity.ending.confronted": "Dicen que {actor} dejó de presionar a {target}, al menos por ahora.",
    "npc.opportunity.ending.upheld": "Se comenta que aceptaron una denuncia contra {actor} relacionada con {target}.",
    "npc.opportunity.ending.wronglyUpheld": "Dicen que sancionaron a {actor} tras una denuncia relacionada con {target}. No todos lo creen.",
    "npc.opportunity.ending.dismissed": "Se dice que el Consejo desestimó una denuncia sobre {actor} y {target}.",
    "npc.opportunity.ending.resistPressure": "Cuentan que {target} se resistió a las exigencias de {actor}. La campana volvió a sonar.",
    "npc.opportunity.ending.reportPressure": "Corre la voz de que {target} denunció públicamente las presiones de {actor}.",
    "npc.opportunity.ending.submitPressure": "Parece que {target} cedió ante {actor}. Nadie cuenta a qué precio."
});

Object.assign(setup.translations.es, {
    "npc.opportunity.trace": "Se habló de esto cerca de {location}. Los implicados pueden estar ya en otra parte.",
    "npc.opportunity.tryAgain": "Una persona evitó responder. Puedes preguntar a la otra o volver otro día.",
    "npc.opportunity.action.questionAbout": "Preguntarle por el asunto relacionado con {name}",
    "npc.opportunity.action.redeem": "Pagar parte de la deuda real (15 minutos)",
    "npc.opportunity.action.mediate": "Intentar reconciliar a los dos habitantes (30 minutos)",
    "npc.opportunity.action.remember": "Preguntar por la ayuda que le prestaste",
    "npc.opportunity.result.redeemed": "Pagas {amount} fichas de la deuda. El acreedor vuelve a contar las fichas, tacha una cifra y escribe otra más pequeña. Nadie te da las gracias.",
    "npc.opportunity.result.mediated": "Vuelven a hablar, con cautela. No han olvidado la pelea, pero al menos se escuchan.",
    "npc.opportunity.result.mediationFailed": "Te escuchan justo lo necesario para decir que no. Al irse, cada uno se cuida de no pasar cerca del otro.",
    "npc.opportunity.memory.help": "«Aquel día me dejaste {amount} fichas en la mano. No entendí por qué». Calla un momento. «Pude aguantar otra semana».",
    "npc.opportunity.memory.wary": "«Aquel día. {amount} fichas». Recuerda la cantidad exacta. «¿Has venido a cobrártelas?»."
});

Object.assign(setup.translations.es, {
    "npc.opportunity.statement.loan.supports": "{name} cuenta fichas imaginarias sobre la mesa. «Sí, {other} y yo llegamos a un acuerdo. No sé cuánto nos costará».",
    "npc.opportunity.statement.quarrel.supports": "{name} se agarra a la mesa. «Nos gritamos, {other} y yo. Había testigos, pero ningún juez».",
    "npc.opportunity.statement.bedThreat.supports": "{name} baja la voz. «{other} puede quitarme la cama. Después no tengo dónde dormir».",
    "npc.opportunity.statement.secretThreat.supports": "{name} mira hacia la puerta. «{other} sabe algo de mí. Y lo usa. No preguntes qué»."
});

Object.assign(setup.translations.es = setup.translations.es || {}, {
  "npc.opportunity.result.debtCleared": "Pagas {amount} fichas y saldas toda la deuda. El acreedor cobra y pierde ese medio de presión. Nadie puede exigirte gratitud.",
  "npc.opportunity.action.redeem": "Pagar todo lo que puedas de la deuda real (15 minutos)",
  "npc.lived.redeem.target.turning": "«Creía que esa deuda acabaría por quitarme lo poco que tenía. Tú la saldaste. Puedo respirar de nuevo. No lo he olvidado».",
  "npc.lived.redeem.target.turning.alt1": "«Recuerdo aquel día. Liquidaste lo que debía. No sabes lo que significa despertar sin ese peso».",
  "npc.lived.redeem.target.turning.alt2": "«Esa deuda iba a hundirme. Me libraste de ella. Quizá no pueda devolverte el favor, pero lo recuerdo».",
  "npc.lived.redeem.target.material": "«Me ayudaste a pagar parte de la deuda. No se terminó todo, pero pude respirar».",
  "npc.lived.redeem.target.material.alt1": "«Aquellas {amount} fichas para la deuda importaron mucho. Aún queda algo pendiente. Gracias».",
  "npc.lived.help.target.turning": "«Aquella noche no tenía nada. Esas {amount} fichas me permitieron aguantar. Aún lo recuerdo».",
  "npc.lived.help.target.turning.alt1": "«Tal vez pensaste que solo era un pequeño regalo. Para mí llegó justo en el único momento en que ya no podía salir adelante sin ayuda».",
  "npc.lived.help.target.material": "«Cuando casi no tenía comida me ayudaste. Me acuerdo».",
  "npc.lived.help.target.material.alt1": "«Gracias por aquel dinero. Lo necesitaba de verdad».",
  "npc.lived.gossip.help.friendly": "«Me dijeron que ayudaste a {name}. Es alguien cercano a mí. Quizá te juzgué mal».",
  "npc.lived.gossip.help.friendly.alt1": "«{name} me contó lo que hiciste. Yo no estaba allí, pero me alegra».",
  "npc.lived.gossip.help.hostile": "«¿Por qué ayudaste a {name}? No tienes ni idea de quién es».",
  "npc.lived.gossip.help.hostile.alt1": "«Dicen que ayudaste a {name}. Yo no habría movido un dedo. Tú sabrás».",
  "npc.lived.gossip.help.reserved": "«He oído que ayudaste a {name}. Es una de esas historias que la gente repite, pero yo no te conozco lo suficiente como para juzgar».",
  "npc.lived.gossip.help.reserved.alt1": "«{name} mencionó un favor tuyo. Solo conozco su versión».",
  "npc.lived.gossip.redeem.friendly": "«{name} me contó que pagaste su deuda. Nunca habría esperado algo así».",
  "npc.lived.gossip.redeem.friendly.alt1": "«Conozco bien a {name}. Me contó que le ayudaste a salir de una deuda terrible y que ahora tiene otra oportunidad».",
  "npc.lived.gossip.redeem.hostile": "«¿Pagaste la deuda de {name}? No sabes a quién acabas de ayudar».",
  "npc.lived.gossip.redeem.hostile.alt1": "«¿Salvaste de la deuda a {name}? Ya te arrepentirás».",
  "npc.lived.gossip.redeem.reserved": "«Oí que pagaste lo que debía {name}. No estaba allí, así que no sé todos los detalles».",
  "npc.lived.gossip.redeem.reserved.alt1": "«Dicen que {name} ya no debe ese dinero gracias a ti. Eso es lo que me han contado; yo no estuve allí para verlo»."
});
