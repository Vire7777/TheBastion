"use strict";

/* Public words for a named accuser. The reason is revealed only when the
 * interview actually uncovers it; a person's accusation is not evidence. */
setup.Scapegoat.CASTING_COPY = Object.freeze({
    fr: {
        accuser: "{name} a porté l'accusation devant le greffier. Cela ne prouve pas qu'il a vu quoi que ce soit.",
        question: "Interroger {name} sur son accusation (30 min)",
        denial: "{name} regarde les gardes. « J'ai dit ce que j'avais à dire. Le reste ne me concerne pas. »",
        "motive.duty": "{name} se frotte les mains. « Je voulais qu'on cherche. Pas qu'on pende le premier venu. »",
        "motive.uncertainty": "{name} hésite. « Je n'étais pas là. J'ai répété ce que les autres disaient. »",
        "motive.loyalty": "{name} détourne les yeux. « Je n'allais pas laisser un proche seul contre eux. »",
        "motive.revenge": "{name} serre les dents. « Oui, j'avais une raison personnelle de vouloir lui nuire. »",
        "motive.fear": "{name} baisse la voix. « Vous ignorez ce qu'on peut me faire si je me tais. »",
        "motive.debt": "{name} fixe ses chaussures. « Entre nous, il y a de l'argent. Le Conseil n'en sait rien. »",
        "motive.opportunity": "{name} hausse les épaules. « Je pouvais y gagner quelque chose. Et alors ? »"
    },
    en: {
        accuser: "{name} has lodged an accusation with the clerk. That does not mean they saw anything.",
        question: "Question {name} about the accusation (30 min)",
        denial: "{name} glances at the guards. 'I've said what I had to say. The rest is none of my business.'",
        "motive.duty": "{name} rubs their palms. 'I wanted an investigation, not the first stranger hanged.'",
        "motive.uncertainty": "{name} hesitates. 'I wasn't there. I repeated what others were saying.'",
        "motive.loyalty": "{name} looks away. 'I wasn't leaving someone close to me alone against them.'",
        "motive.revenge": "{name} clenches their jaw. 'Yes, I had a personal reason to want them hurt.'",
        "motive.fear": "{name} lowers their voice. 'You don't know what happens to me if I keep quiet.'",
        "motive.debt": "{name} stares at their shoes. 'There is money between us. The Council doesn't know.'",
        "motive.opportunity": "{name} shrugs. 'There was something in it for me. So what?'"
    },
    es: {
        accuser: "{name} ha presentado una acusación ante el escribano. Eso no significa que haya visto nada.",
        question: "Preguntar a {name} por la acusación (30 min)",
        denial: "{name} mira a los guardias. «Ya dije lo que tenía que decir. Lo demás no es asunto mío». ",
        "motive.duty": "{name} se frota las manos. «Quería una investigación, no que colgaran al primer desconocido». ",
        "motive.uncertainty": "{name} vacila. «No estuve allí. Repetí lo que decían los demás». ",
        "motive.loyalty": "{name} aparta la mirada. «No iba a dejar solo a alguien cercano frente a ellos». ",
        "motive.revenge": "{name} aprieta la mandíbula. «Sí, tenía un motivo personal para perjudicarlo». ",
        "motive.fear": "{name} baja la voz. «No sabe lo que me pasará si me callo». ",
        "motive.debt": "{name} mira sus zapatos. «Hay dinero de por medio. El Consejo no lo sabe». ",
        "motive.opportunity": "{name} se encoge de hombros. «Podía sacar algo de esto. ¿Y qué?». "
    },
    hu: {
        accuser: "{name} vádat emelt az írnok előtt. Ez még nem jelenti azt, hogy bármit is látott.",
        question: "Megkérdezni {name} személyét a vádról (30 perc)",
        denial: "{name} az őrökre pillant. „Elmondtam, amit akartam. A többi nem az én dolgom.”",
        "motive.duty": "{name} összedörzsöli a tenyerét. „Vizsgálatot akartam, nem azt, hogy az első idegent felakasszák.”",
        "motive.uncertainty": "{name} habozik. „Nem voltam ott. Azt ismételtem, amit mások mondtak.”",
        "motive.loyalty": "{name} félrenéz. „Nem hagyhattam magára a hozzám közel állót velük szemben.”",
        "motive.revenge": "{name} összeszorítja az állkapcsát. „Igen, személyes okom volt ártani neki.”",
        "motive.fear": "{name} lehalkítja a hangját. „Nem tudja, mi történik velem, ha hallgatok.”",
        "motive.debt": "{name} a cipőjét bámulja. „Pénz van köztünk. A Tanács erről nem tud.”",
        "motive.opportunity": "{name} vállat von. „Nyerhettem rajta valamit. És akkor mi van?”"
    }
});
for (const lang of ["en", "fr", "es", "hu"]) {
    const dict = setup.translations[lang] || (setup.translations[lang] = {});
    for (const [key, message] of Object.entries(setup.Scapegoat.CASTING_COPY[lang])) {
        dict[`scapegoat.casting.${key}`] = message;
    }
}
