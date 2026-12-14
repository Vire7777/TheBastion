"use strict";

/* Spanish texts for 64-social-fabric-interactions.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const words={
        es:{offer:"Ofrecerse a hablar con {other}",mediate:"Intentar mediar (Persuasión)",
            inspect:"Examinar los restos de la comida (Medicina, Conservación, Observación)",
            search:"Buscar el objeto desaparecido (Observación, Razonamiento)",
            objectFound:"«Ah. Aquí está, detrás del montón de cosas. Nadie me lo quitó. Y yo acusando... Bueno. Tendré que ir a disculparme».",
            objectUncertain:"Buscáis juntos, sin encontrar nada que indique adónde fue a parar el objeto.",
            unavailable:"«Ya es tarde para resolverlo así». ",
            offerAccepted:"«Si quieres hablar con esa persona, hazlo. Pero no tergiverses lo que dije». ",
            offerRefused:"«No. Gracias, pero no. Es asunto mío y lo arreglo yo».",
            success:"«Está bien. Intentaré hablar. Eso no significa que haya olvidado lo que ocurrió». ",
            failure:"«¿Quién te ha pedido que te metas? Nadie. ¡Y ni siquiera ha tenido el valor de venir en persona! Venga, fuera».",
            foodSpoiled:"No hay sabotaje: las sobras simplemente se habían echado a perder. Mal conservadas. La comida estaba estropeada.",
            foodInconclusive:"Los síntomas están ahí, pero no logras dar con la causa. Las sobras no dicen nada claro."}
    };
    for(const [lang,values] of Object.entries(words))
        for(const [key,value] of Object.entries(values))setup.translations[lang][`social021.${key}`]=value;
}

{
    const waterCopy={
        es:{waterAsk:"Preguntar por su salud y la del barrio",
            waterSymptoms:"«Llevo días con dolor de barriga. Los vecinos también, medio pasillo. No sé de dónde viene».",
            waterInspect:"Examinar el filtro del barrio (Observación, Medicina, Razonamiento)",
            waterRepair:"Intentar reparar el filtro (Mecánica, Artesanía)",
            waterIdentified:"La malla del filtro está atascada y el agua lo rodea por un conducto mugriento. Seguramente de ahí vienen las enfermedades. Hay que repararlo.",
            waterUnknown:"Seguís las tuberías de punta a punta sin dar con lo que enferma a la gente.",
            waterFixed:"Volvéis a colocar la malla y el agua pasa de nuevo por el filtro. Los enfermos aún tardarán en reponerse.",
            waterFailed:"El filtro no cede. Hoy no conseguís que el agua salga segura."}
    };
    for(const [lang,values] of Object.entries(waterCopy))
        for(const [key,value] of Object.entries(values))setup.translations[lang][`social021.${key}`]=value;
}

{
    const waterExtendedCopy={
        es:{waterInspectTank:"Examinar la cisterna del barrio (Observación, Medicina, Razonamiento)",
            waterCleanTank:"Limpiar la cisterna contaminada (Mecánica, Artesanía)",
            waterIsolate:"Aislar temporalmente la tubería sospechosa (Mecánica, Persuasión)",
            waterRecovery:"Preguntar cómo se está recuperando de la enfermedad",
            waterTankIdentified:"El filtro hace su trabajo. Es la cisterna: se ha formado un depósito en el fondo que contamina el agua. Seguramente ahí está el origen de las enfermedades. Hay que sanearla.",
            waterWrongSite:"Revisáis la instalación desde todos los ángulos: aquí no falla nada. Puede que la enfermedad venga de otra parte.",
            waterIsolated:"Conseguís que cierren la tubería sospechosa hasta que la reparen. Ya no enfermará a nadie más, pero la avería sigue ahí.",
            waterIsolationFailed:"Hoy nadie quiere cerrar esa tubería. El agua sospechosa sigue corriendo.",
            waterTankCleaned:"Fregáis la cisterna hasta el fondo. Su agua ya no debería enfermar a nadie, pero los que ya están enfermos aún tienen que recuperarse.",
            waterTankCleanFailed:"La cisterna está demasiado sucia; hoy no conseguís limpiarla. La gente sigue sacando agua de ella.",
            waterRecoveryThanks:"«Por fin me tengo en pie. Y sé que tuviste algo que ver con que el agua vuelva a ser potable. Gracias. De verdad».",
            waterRecoveryNeutral:"«Por fin me tengo en pie. Alguien habrá arreglado algo del agua, no sé qué. El caso es que estoy mejor»."}
    };
    for(const [lang,values] of Object.entries(waterExtendedCopy))
        for(const [key,value] of Object.entries(values))setup.translations[lang][`social021.${key}`]=value;
}

{
    const foodCopy={
        es:{"npc.autonomy.account.suspectedFood.actor":"«Me puse mal después de comer. {target} se ocupaba de la comida. Sé que eso no demuestra nada. No puedo evitar relacionarlo.»",
            "npc.autonomy.account.suspectedFood.target":"«{actor} se encuentra mal y sospecha de la comida. O sea, de mí. No puse nada en su cuenco. Quiero que se compruebe antes de que me miren así.»",
            "npc.autonomy.rumour.suspectedFood":"{actor} enfermó después de una comida y sospecha de {target}. De momento, nadie ha examinado las sobras."}
    };
    for(const [lang,values] of Object.entries(foodCopy))
        Object.assign(setup.translations[lang],values);
}
