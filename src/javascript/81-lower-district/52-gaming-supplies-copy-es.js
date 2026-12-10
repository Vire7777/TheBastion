"use strict";
/* v0.2.076 — club improvements and procurement / es. */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};
Object.assign(setup.translations.es, {
    "underworld076.projectsTitle": "Obras y ampliaciones",
    "underworld076.suppliesTitle": "Pedidos al grupo",
    "underworld076.title": "Mejoras del club — suministros y obras",
    "underworld076.metrics": "Prestigio {prestige}/20 · prevención del fraude {fraud} · trastiendas {backroom}/2 · vigilancia {heat}/100 · últimos clientes {visits} · mantenimiento {upkeep} · caja común {cash} fichas.",
    "underworld076.logistics": "Almacén del club: {stock}. Materiales transportados: {carried}/8. Entregas pendientes: {pending}.",
    "underworld076.empty": "vacío",
    "underworld076.deliver": "Descargar en el club los materiales transportados",
    "underworld076.level": "(nivel {level}/{max})",
    "underworld076.effect.finish": "Mesas elegantes: atraen clientes ricos y apuestas mayores, pero también más atención.",
    "underworld076.effect.lighting": "La iluminación cálida y los espejos recuperados atraen más visitantes, pero una multitud mayor también despierta más vigilancia y sospechas.",
    "underworld076.effect.backroom": "Salas traseras discretas: reducen inspecciones ordinarias, pero si se descubren provocan un escándalo.",
    "underworld076.effect.service": "Mejor servicio: los clientes regresan y apuestan más; aumenta el mantenimiento.",
    "underworld076.effect.audit": "Mejores registros contables: menos trampas y fraude; aumentan los gastos.",
    "underworld076.upgrade.finish": "Mejorar mesas ({price} fichas; {materials})",
    "underworld076.upgrade.lighting": "Instalar iluminación ({price} fichas; {materials})",
    "underworld076.upgrade.backroom": "Acondicionar la trastienda ({price} fichas; {materials})",
    "underworld076.upgrade.service": "Mejorar servicio ({price} fichas; {materials})",
    "underworld076.upgrade.audit": "Reforzar controles ({price} fichas; {materials})",
    "underworld076.supplyLead": "Envía a un mensajero de la banda a comprar una unidad de material en una tienda real: saldrá más caro, llegará dentro de dos días y puede ser interceptado:",
    "underworld076.delegate": "Encargar {material} ({price} fichas, comisión incluida; {days} días)",
    "underworld076.shopHint": "Para pagar menos, pásate por el Mercado Central (tablones, tela) o por los Talleres (metal, alambre). Compra allí los suministros del club y luego tráelos aquí para descargarlos.",
    "underworld076.shopTitle": "Comprar materiales para el club",
    "underworld076.shopLead": "Esta compra es para el club, no para tu casa. Carga: {carry}/{max}; tendrás que traer los materiales.",
    "underworld076.buy": "Llevar {material} al club ({price} fichas)",
    "underworld076.event.Purchased": "Has comprado un material al comerciante. Lo llevas encima hasta que vuelvas al club.",
    "underworld076.event.Ordered": "El mensajero ha cobrado y ha hecho el pedido a un comerciante.",
    "underworld076.event.Delivered": "Los suministros llegaron al almacén.",
    "underworld076.event.Construction": "La obra está terminada y se han gastado los materiales.",
    "underworld076.event.Improvement": "La mejora está completa. Se consumieron los materiales.",
    "underworld076.event.ShipmentLost": "El envío no llega. En el club, alguien asegura que pagaron al mensajero; otra persona jura haberlo visto salir. «¿Y de qué nos sirve saberlo?», pregunta quien lleva el almacén. La red ha perdido el dinero y los materiales.",
    "underworld076.event.BackroomExposed": "Los guardias han descubierto la sala oculta. Un empleado cuenta que se llevaron fichas. «¿Y los libros?», pregunta el contable. «Los miraron. Mucho rato». La caja ha perdido dinero y el Consejo vigilará más de cerca el club."
});
