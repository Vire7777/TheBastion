"use strict";

/* Spanish texts for 57e-biography-episodes.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const noMore008={
        es:["No he sabido nada nuevo sobre aquello.","Por ahora, prefiero dejarlo ahí.","No sé qué ocurrió después.","Tal vez podamos hablarlo otro día."]
    };
    for (const [lang,lines] of Object.entries(noMore008))
        lines.forEach((line,index)=>setup.translations[lang][`story249.bio.notNow.${index}`]=line);
}

{
    const copy={
        es:[
            "«{detail} No pensaba contarte esto.»",
            "«{detail} Espera... nunca lo había explicado así.»",
            "«{detail}» Se encoge de hombros. «Eso es todo.»",
            "«{detail}» Un silencio breve. «El resto, hoy no.»",
            "«{detail} Y no necesito que me digan lo que debería haber hecho.»",
            "«{detail} Pasó. No voy a adornarlo.»"
        ]
    };
    for (const [lang,lines] of Object.entries(copy))
        lines.forEach((value,index) => { setup.translations[lang][`story249.bio.episode.${index}`]=value; });
}

{
    const reflections={
        es:{
            money:"Las fichas pesan m\u00e1s que su valor.",
            recovery:"Lo intento. Hay días en que de verdad no tengo nada mejor que decirte.",
            theft:"Una ración no es nada. Salvo cuando es la tuya.",
            authority:"En el trabajo, callarse tambi\u00e9n puede ser una decisi\u00f3n.",
            relations:"Lo que haces por los demás, lo recuerdan. Lo peor también.",
            plush:"Puede parecerte una tontería. Intenta al menos no reírte.",
            notebook:"Un n\u00famero escrito en un cuaderno no demuestra una deuda.",
            accusation:"Es m\u00e1s f\u00e1cil repetir una acusaci\u00f3n que comprobarla.",
            living:"Los dem\u00e1s a veces solo conocen un fragmento."
        }
    };
    for (const [lang,table] of Object.entries(reflections))
        for (const [kind,line] of Object.entries(table))
            setup.translations[lang][`story249.bio.reflection.${kind}`]=line;
}
