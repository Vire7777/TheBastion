"use strict";

/* Spanish texts for 65-material-food.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const translations={
        es:{batchAsk:"Preguntarle por el malestar de est\u00f3mago",batchSymptoms:"«Varios nos pusimos malos después de la misma comida. La comida, quizá. O algo más, yo qué sé».",batchRecovery:"Preguntarle si se le ha pasado el dolor de estómago",batchRecovered:"\u00abLos problemas de est\u00f3mago por fin han terminado. Todav\u00eda me pregunto qu\u00e9 fue exactamente lo que sali\u00f3 mal con aquella comida\u00bb.",batchStorage:"Examinar la conservaci\u00f3n de las raciones (Conservaci\u00f3n, Observaci\u00f3n)",batchKitchen:"Inspeccionar la preparaci\u00f3n de la comida (Medicina, Razonamiento)",batchQuarantine:"Pedir que aparten el lote sospechoso (Persuasi\u00f3n, Calle)",batchWithdraw:"Retirar las raciones inseguras (Conservaci\u00f3n, Artesan\u00eda)",batchStorageFound:"Estas raciones se conservaron mal: basta con el olor, y el moho se ve a simple vista.",batchKitchenFound:"La conservación era correcta. Las encimeras, en cambio, están mugrientas. Este lote es peligroso.",batchInconclusive:"Nada por este lado explica los dolores de estómago.",batchIsolated:"Las raciones sospechosas van al fondo del almacén, apartadas. Nadie las comerá hasta que se aclare.",batchIsolationFailed:"El personal de cocina se encoge de hombros: sin pruebas, el lote se queda donde está. Al menos por hoy.",batchRemoved:"Las raciones estropeadas se retiran y se tiran. Los enfermos aún tardarán un tiempo en recuperarse.",batchRemovalFailed:"Hoy no consigues que retiren esas raciones. Siguen repartiéndose."}
    };
    for(const [lang,items] of Object.entries(translations))for(const [k,value] of Object.entries(items))
        setup.translations[lang][`social021.${k}`]=value;
}
