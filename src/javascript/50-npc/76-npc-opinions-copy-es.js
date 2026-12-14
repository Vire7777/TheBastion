"use strict";

/* Spanish texts for 76-npc-opinions-copy.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

(() => {
const copy = {
es: {
 "ask":"¿Qué opina de…?", "askYoung":"¿Qué piensas de…?", "intro":"¿De quién quiere hablar?", "introYoung":"¿De quién quieres hablar?", "prompt":"Nombre del habitante", "placeholder":"Escribe al menos 3 caracteres…", "minimum":"Escribe al menos tres caracteres para buscar nombres conocidos.", "noMatches":"No hay habitantes conocidos que coincidan.", "cancel":"Volver a la conversación", "unavailable":"«No sé de quién me hablas». ",
 "view.unknown":"«¿{other}? Un nombre, una cara que me cruzo de vez en cuando. El resto no te lo voy a inventar».",
 "view.familiar":"«¿{other}? Nos hemos cruzado alguna vez. No diría que conozco a esa persona del todo». ",
 "view.friendly":"«¿{other}? Sí, nos llevamos bien. Cuando nos cruzamos, el día se me hace un poco menos gris».",
 "view.trust":"«¿{other}? Podría dejarle mi ración y dormir a pierna suelta. Aquí eso no abunda».",
 "view.complicated":"«{other} y yo chocamos a menudo. Pero si me preguntas si me da igual… no. La verdad es que no».",
 "view.hostile":"«¿{other}? No nos soportamos. Mis motivos tengo, créeme». ",
 "view.cold":"«{other} y yo guardamos las distancias. Así es más fácil». ",
 "view.wary":"«¿{other}? Si puedo, doy un rodeo. No me preguntes por qué».",
 "story.loan.actor":"«Le presté unas fichas a {other}. Ya veremos si vuelvo a verlas».",
 "story.loan.target":"«{other} me adelantó unas fichas cuando estaba sin nada. No es poca cosa».",
 "story.repayment.actor":"«Le devolví a {other} lo que debía. No quería dejarlo pendiente». ",
 "story.repayment.target":"«{other} me devolvió parte de lo que le presté. Algo es algo».",
 "story.loanRepaid":"«Le presté fichas a {other}. Me las devolvió todas, y sin tener que reclamar».",
 "story.borrowedRepaid":"«{other} me había adelantado unas fichas. Las devolví todas, hasta la última. Me he quitado un peso de encima».",
 "story.loanPartial":"«Le presté fichas a {other}. Una parte ha vuelto. El resto, todavía lo espero».",
 "story.borrowedPartial":"«{other} me había adelantado unas fichas. Ya he empezado a devolverlas. Poco a poco».",
 "story.quarrel.actor":"«{other} y yo discutimos hace poco. No fue bonito». ",
 "story.quarrel.target":"«{other} vino a buscarme pelea el otro día. Me lo podría haber ahorrado».",
 "story.reconcile.actor":"«Intenté arreglar las cosas con {other}. Veremos». ",
 "story.reconcile.target":"«{other} dio el primer paso. Volvemos a hablarnos, poco a poco».",
 "story.aid.actor":"«Le eché una mano a {other} el otro día. Nada heroico».",
 "story.aid.target":"«{other} me echó una mano el otro día. No se me ha olvidado».",
 "story.refusal.actor":"«{other} me pidió ayuda y dije que no». ",
 "story.refusal.target":"«Le pedí un favor a {other}. Me dijo que no, sin pensárselo. Lo tengo apuntado».",
 "story.theft.actor":"«Le quité algo a {other}. No voy a inventarme excusas». ",
 "story.theft.target":"«{other} me robó una ración. Así que sí, ahora cuento mis cosas dos veces».",
 "story.betrayal.actor":"«Con {other} la cosa acabó mal, y en parte fue culpa mía. Prefiero no contarlo».",
 "story.betrayal.target":"«{other} me hizo daño. Eso no se arregla con una sonrisa y una palmadita en la espalda»."
}
};
for(const [lang,terms] of Object.entries(copy)){
    Object.assign(setup.translations[lang],Object.fromEntries(Object.entries(terms).map(([key,val])=>[`opinion050.${key}`,val.trim()])));
}
})();
