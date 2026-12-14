"use strict";

/* Spanish texts for 68-biographical-crossroads.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const lines={
        es:{
            ask:"Preguntar qué ha cambiado en su vida",
            lossCompany:["«Cuando los Quemadores se llevaron a uno de los míos, {other} me hizo compañía. Eso no devuelve a nadie. Pero las noches se hacen menos largas».",
                "«Los Quemadores se llevaron a alguien cercano a {other}. Me sentaba con {other}, sobre todo por las noches. No hablábamos mucho. No hacía falta»."],
            lossDistance:["«Desde que los Quemadores se llevaron a uno de los míos, ya no veo a {other}. Ya chirriaba entre nosotros. Ahora no tengo fuerzas para eso».",
                "«Los Quemadores se llevaron a alguien cercano a {other}. No supe qué decir, así que no dije nada. Desde entonces nos evitamos»."],
            illnessProvision:["«Durante mi enfermedad, {other} me trajo una ración. No me puso en pie de un día para otro, pero comí caliente».",
                "«Durante la enfermedad de {other}, le llevé una ración. Una ración no cura nada. Pero evita que uno se hunda más»."],
            illnessVisit:["«Durante mi enfermedad, {other} pasaba a ver cómo estaba. Poco rato. Pero todos los días».",
                "«Durante la enfermedad de {other}, pasaba a preguntar cómo estaba. No tenía nada más que ofrecer, ni remedios ni promesas»."],
            arrivalParcel:["«Mi primera noche aquí, {other} me dio una ración. No conocía a nadie. Eso no se olvida».",
                "«En los primeros días de {other} aquí, compartí una ración. No era gran cosa. Pero cuando uno acaba de llegar, una ración es una forma de decir hola»."],
            arrivalWelcome:["«Cuando llegué, {other} me habló en vez de mirar hacia otro lado». ",
                "«Le di conversación a {other} los primeros días. Aquí a los recién llegados se les mira mucho y se les habla poco»."],
            recoveryVisit:["«Durante mi abstinencia, en los peores días, {other} venía a ver si aguantaba. No es una cura, pero ayuda a resistir».",
                "«Durante la abstinencia de {other}, pasaba a verle. Escuchaba. Para lo demás no podía hacer nada, y {other} lo sabía»."],
            wageSolidarity:["«Cuando me descontaron parte del sueldo, {other} aguantó todo mi enfado sin decir nada. Las fichas, eso sí, no volvieron».",
                "«Cuando le descontaron parte del sueldo a {other}, escuché. No podía hacer mucho más. Escuchar no llena el bolsillo»."],
            wageDistance:["«Me descontaron parte del sueldo. Desde entonces evito a {other}. Ya no nos llevábamos bien, y eso no ayudó».",
                "«{other} tuvo problemas con su sueldo en el trabajo. Ya no hablábamos mucho; desde entonces, nada»."],
            stayedClose:["«{other} y yo seguimos viéndonos. No todo está arreglado entre nosotros, pero no nos hemos dado la espalda».",
                "«Después de aquel día, {other} y yo seguimos viéndonos. No lo arregló todo, pero algo es algo»."],
            driftedApart:["«{other} y yo apenas nos vemos ya. Los viejos desacuerdos siguen ahí; simplemente no hablamos de ellos».",
                "«Con {other} hablamos cada vez menos. Quedan cuentas pendientes y nadie da el primer paso»."]}
    };
    for(const [language,group] of Object.entries(lines)){
        setup.translations[language]["social021.bio039.ask"]=group.ask;
        for(const [kind,texts] of Object.entries(group)){
            if(kind==="ask")continue;
            setup.translations[language][`social021.bio039.${kind}.subject`]=texts[0].trim();
            setup.translations[language][`social021.bio039.${kind}.ally`]=texts[1].trim();
        }
    }

}
