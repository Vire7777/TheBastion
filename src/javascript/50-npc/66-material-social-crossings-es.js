"use strict";

/* Spanish texts for 66-material-social-crossings.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const languages={
        es:{scarcityTalk:"Preguntar por las tensiones causadas por la escasez",scarcityCounsel:"Pedirle que reconsidere su juicio (Persuasi\u00f3n, Empat\u00eda)",
            rationShare:{actor:"«Compartí lo poco que me quedaba con {other}. Pasábamos hambre, {other} igual que yo».",target:"«Cuando solo me quedaban migajas, {other} compartió sus reservas conmigo. Sin que se lo pidiera»."},
            stoodBy:{actor:"«Durante la escasez pasaba a ver a {other} por las noches. No teníamos nada que compartir, salvo tiempo».",target:"«Durante la escasez, {other} venía a sentarse conmigo por las noches. No llenaba el plato, pero ayudaba»."},
            unprovedBlame:{actor:"«Fui diciendo que {other} había empeorado la escasez. ¿Pruebas? Ninguna. Tenía hambre y necesitaba a alguien a quien culpar».",target:"«Para {other}, la escasez era culpa mía. Sin la menor prueba. Y la gente escuchó igual»."},
            priceGouge:{actor:"«Durante la escasez le vendí una ración a {other} por dos fichas. Todo el mundo lo hacía. Bueno, no todo el mundo».",target:"«Dos fichas. Por una ración. No nos quedaba nada y {other} me pidió dos fichas»."},
            settledDown:{actor:"«Acusé a {other} demasiado deprisa. Hemos dejado de pelearnos. No es que haya cariño, pero hay calma».",target:"«{other} ya no me acusa. Muy bien. Yo no lo he olvidado»."},
            lastingResentment:{actor:"«{other} todavía me guarda rencor por lo de la escasez. Cuando saludo, me devuelve un gesto con la cabeza. Nada más».",target:"«Desde la escasez, entre {other} y yo hay frialdad. No lo he olvidado, eso es todo»."},
            renewedThanks:{actor:"«Durante la escasez ayudé a {other}. Todavía me da las gracias cuando nos cruzamos. Me da un poco de apuro».",target:"«No olvidaré lo que hizo {other} durante la escasez. Se lo recuerdo de vez en cuando. Creo que le incomoda»."},
            counsel:"Pedirle que lo piense",counselWorks:"«... Puede que juzgara demasiado rápido. Déjame pensarlo».",counselFails:"«No estabas allí durante la escasez. Así que guárdate tus consejos»."}
    };
    for(const [lang,dict] of Object.entries(languages)){
        for(const [key,value] of Object.entries(dict)){
            if(typeof value==="string")setup.translations[lang][`social021.${key}`]=value;
            else for(const [role,text] of Object.entries(value))
                setup.translations[lang][`social021.material037.${key}.${role}`]=text;
        }
        // Avoid registering duplicate names and avoid a second translator.
        for(const key of ["scarcityTalk","scarcityCounsel"]){
            setup.translations[lang][`social021.${key}`]=dict[key];
        }
        for(const key of ["counselWorks","counselFails"])
            setup.translations[lang][`social021.material037.${key}`]=dict[key];
    }

}
