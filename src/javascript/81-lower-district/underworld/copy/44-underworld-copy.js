"use strict";
/* v0.2.070 localized adult crime dilemmas, no sexual services. */
setup.translations=setup.translations||{};
setup.translations.fr=setup.translations.fr||{};
Object.assign(setup.translations.fr,{
  "underworld.mission.levy": "Percevoir une somme sous menace auprès d’un habitant",
  "underworld.mission.protection": "Réclamer un paiement de « protection » à un commerçant",
  "underworld.mission.escortLevy": "Collecter la part du réseau auprès d’un travailleur du sexe adulte",
  "underworld.mission.hit": "Accepter un contrat contre un adulte désigné",
  "underworld070.meeting.more": "Autres affaires proposées par le réseau. Le montant exigé et la personne visée sont fixés dès l’acceptation ; vous pouvez aussi refuser.",
  "underworld070.mission.details": "Le chef veut {amount} jetons de {name}. « On m'a dit que ce foyer avait de quoi payer », dit-il. « Qui vous l'a dit ? » demande quelqu'un près de la porte. Le chef ferme son carnet. Ce qu'il reste réellement à cette personne, vous l'ignorez. Vous pouvez encore refuser.",
  "underworld070.mission.hitDetails": "Le chef inscrit le nom de {name} sur une feuille. « C'est cette personne-là. » Une voix près de la porte demande pourquoi. « Tu sais ce que ça coûte, de poser des questions ici ? » réplique le chef. Il laisse pourtant la feuille devant vous. Vous pouvez encore refuser ou épargner la cible.",
  "underworld070.choice.cover": "Payer de votre poche pour protéger cette personne",
  "underworld070.choice.press": "Faire pression et prendre ce qu’elle peut donner",
  "underworld070.choice.postpone": "Lui laisser du temps sans avertir le chef",
  "underworld070.choice.report": "Signaler au chef qu’elle ne peut pas payer",
  "underworld070.choice.kill": "Exécuter le contrat contre cette personne",
  "underworld070.choice.spare": "Épargner la cible et l’avertir",
  "underworld070.unavailable": "Cette affaire ne vous concerne plus ou cette personne n’en est pas la cible.",
  "underworld070.cannotCover": "Vous n’avez pas les {amount} jetons pour payer à sa place.",
  "underworld070.postponed": "{name} vous regarde comme si la proposition était un piège. « Combien de temps ? » Vous n'avez pas de date à donner. Vous accordez un répit sans prévenir le chef ; la dette reste ouverte.",
  "underworld070.coveredPromise": "Vous dites à {name} que vous couvrirez vous-même les {amount} jetons. — Je t'ai rien demandé, répond la personne. Si tu fais ça, qu'est-ce qu'ils vont croire ? Vous expliquez qu'il s'agit seulement de payer à sa place. — C'est ce que tu dis aujourd'hui. La personne ne vous remercie pas. Vous n'avez encore rien versé : la somme sera prélevée sur votre propre argent lors du rapport au chef.",
  "underworld070.reported": "Vous expliquez à {name} que vous signalerez son impossibilité de payer. — Et tu lui raconteras aussi que je t'ai ouvert la porte ? Vous ne promettez rien au-delà de votre rapport. — Il en enverra un autre, c'est ça ? demande la personne. Vous n'en savez rien. Vous repartez sans argent ; le chef sera informé que la somme n'a pas été versée.",
  "underworld070.resisted": "{name} ne recule pas. « Tu peux revenir avec tes amis si tu veux. Tu n'auras pas plus de jetons. » Sur le pas d'une porte, un voisin lance : « On vous entend jusqu'au bout de la rue ! » D'autres volets s'ouvrent. Le réseau ne récupérera rien aujourd'hui.",
  "underworld070.pressed": "{name} fouille une boîte et en tire {amount} jetons sur les {demand} exigés. Une voix, dans la pièce voisine : « Pas ceux-là. » La boîte se referme. Vous repartez avec l'argent ; le chef en attend sa part.",
  "underworld070.empty": "{name} renverse une boîte sur la table. Deux boutons, un bout de ficelle, pas un jeton. « Vous voulez regarder sous le lit aussi ? » Vous repartez sans argent. Derrière vous, personne ne referme la porte tout de suite.",
  "underworld070.spared": "Vous prévenez {name} du contrat et renoncez à l'exécuter. « Qu'est-ce que je t'ai fait, moi ? » demande la personne. Vous ne pouvez pas lui donner une réponse qui rende l'ordre acceptable. Elle reste vivante, et le chef attendra des explications.",
  "underworld070.hitFailed": "{name} vous échappe au dernier moment. « Je t'ai vu ! » crie une voix en s'éloignant. Vous n'avez pas rempli le contrat ; votre visage risque désormais de circuler avec la description de l'agression.",
  "underworld070.hitDone": "{name} est à terre. Vous attendez encore un souffle, un mouvement, n'importe quoi. Rien ne vient. Une porte claque non loin ; quelqu'un continue sa journée sans savoir ce qui s'est passé ici. Le contrat est exécuté.",
  "underworld070.reportNoPay": "Vous annoncez au chef que le paiement n'a pas eu lieu. — Elle t'a dit quoi, cette personne ? Vous répétez ses mots. — Je te demande pas si elle a été polie. Je te demande ce que tu rapportes. — Rien. Il inscrit un zéro, puis pose la plume. — Je vais devoir expliquer ce zéro à mon tour. Pour lui, votre travail n'est pas accompli ; sa confiance diminue.",
  "underworld070.hitPaid": "Le chef aligne {reward} jetons devant vous. Vous commencez à les compter ; il ne vous arrête pas. — C'est la somme convenue. Il rabat le registre sur la page du contrat. Vous attendez une autre question, peut-être une explication. — Tu peux partir, dit-il. Vous empochez l'argent. Le contrat est payé ; la conversation n'ira pas plus loin."
});
setup.translations.en=setup.translations.en||{};
Object.assign(setup.translations.en,{
  "underworld.mission.levy": "Coerce a payment from a resident",
  "underworld.mission.protection": "Collect a “protection” fee from a trader",
  "underworld.mission.escortLevy": "Collect the organisation’s cut from an adult sex worker",
  "underworld.mission.hit": "Accept a contract targeting a named adult",
  "underworld070.meeting.more": "Other work from the organisation. The target and demanded amount are fixed when the job is accepted. You can walk away.",
  "underworld070.mission.details": "The boss wants {amount} tokens from {name}. 'I've been told that household can pay.' 'Told by whom?' someone near the door asks. The boss closes the notebook. You do not know what that person really has left. You can still refuse.",
  "underworld070.mission.hitDetails": "The boss writes {name} on a sheet. 'This is the person.' Someone by the door asks why. 'Do you know what questions cost in this room?' the boss replies, but leaves the sheet in front of you. You can still refuse or spare the target.",
  "underworld070.choice.cover": "Pay out of your own pocket to protect them",
  "underworld070.choice.press": "Pressure them and take what they have",
  "underworld070.choice.postpone": "Give them more time without telling the boss",
  "underworld070.choice.report": "Tell the boss they cannot pay",
  "underworld070.choice.kill": "Carry out the contract against this person",
  "underworld070.choice.spare": "Spare the target and warn them",
  "underworld070.unavailable": "This matter is no longer active, or this is not its target.",
  "underworld070.cannotCover": "You don’t have the {amount} tokens to pay in their place.",
  "underworld070.postponed": "{name} looks at you as though this were a trap. 'How long?' You have no date to offer. You give them some breathing room without telling the boss; the debt stays open.",
  "underworld070.coveredPromise": "You tell {name} you'll cover the {amount} tokens yourself. 'I didn't ask you to,' they reply. 'If you do that, what are they going to think?' You explain you're only paying on their behalf. 'That's what you say today.' They don't thank you. You haven't handed over any money yet; it will be taken from your own funds when you report to the boss.",
  "underworld070.reported": "You tell {name} you'll report that they cannot pay. 'And will you tell him I opened the door to you?' You promise nothing beyond the report. 'He'll send someone else, won't he?' they ask. You don't know. You leave without money; the boss will be told the amount was not paid.",
  "underworld070.resisted": "{name} stands their ground. 'You can come back with your friends. There still won't be any more tokens.' A neighbour calls from a doorway: 'We can hear you all the way down the street!' More shutters open. The organisation will collect nothing today.",
  "underworld070.pressed": "{name} searches a box and produces {amount} of the {demand} tokens demanded. A voice from the next room says, 'Not those.' The box shuts. You leave with the money; the boss expects a share.",
  "underworld070.empty": "{name} empties a box onto the table. Two buttons, a piece of string, not a token. 'Want to look under the bed too?' You leave with no money. Behind you, the door stays open a while.",
  "underworld070.spared": "You warn {name} about the contract and refuse to carry it out. 'What did I ever do to you?' they ask. You have no answer that could make the order acceptable. They are alive, and the boss will expect an explanation.",
  "underworld070.hitFailed": "{name} slips away at the last moment. 'I saw you!' a voice shouts while fleeing. The contract remains unfulfilled; your face may now circulate along with the account of the attack.",
  "underworld070.hitDone": "{name} lies on the ground. You wait for a breath, a movement, anything. Nothing comes. A door slams nearby; someone is carrying on with their day, unaware of what happened here. The contract is complete.",
  "underworld070.reportNoPay": "You tell the boss no payment was made. 'What did the person say?' You repeat their words. 'I'm not asking if they were polite. I'm asking what you brought back.' 'Nothing.' He writes down a zero, then sets aside the pen. 'Now I have to explain that zero myself.' As far as he's concerned, you didn't complete the job; his trust falls.",
  "underworld070.hitPaid": "The boss lines up {reward} tokens in front of you. You start counting them; he doesn't stop you. 'That's the agreed sum.' He folds the ledger shut over the contract page. You wait for another question, perhaps an explanation. 'You can go,' he says. You pocket the money. The contract has been paid for; the conversation goes no further."
});
setup.translations.es=setup.translations.es||{};
Object.assign(setup.translations.es,{
  "underworld.mission.levy": "Exigir dinero a un vecino bajo amenazas",
  "underworld.mission.protection": "Cobrar «protección» a un comerciante",
  "underworld.mission.escortLevy": "Cobrar la parte de la red a una persona adulta que ejerce el trabajo sexual",
  "underworld.mission.hit": "Aceptar un encargo contra una persona adulta concreta",
  "underworld070.meeting.more": "La organización propone más encargos. El objetivo y la suma se fijan al aceptar. También puedes marcharte.",
  "underworld070.mission.details": "El jefe exige {amount} fichas a {name}. «Me han dicho que en esa casa pueden pagar.» «¿Quién te lo ha dicho?», pregunta alguien junto a la puerta. El jefe cierra la libreta. No sabes qué le queda realmente a esa persona. Aún puedes negarte.",
  "underworld070.mission.hitDetails": "El jefe escribe el nombre de {name} en una hoja. «Es esta persona». Alguien junto a la puerta pregunta por qué. «¿Sabes lo que cuesta hacer preguntas aquí?», replica el jefe, pero deja la hoja ante ti. Aún puedes negarte o perdonar a la víctima.",
  "underworld070.choice.cover": "Pagar de tu bolsillo para proteger a esta persona",
  "underworld070.choice.press": "Presionarle y quitarle lo que tenga",
  "underworld070.choice.postpone": "Concederle tiempo sin avisar al jefe",
  "underworld070.choice.report": "Decirle al jefe que no puede pagar",
  "underworld070.choice.kill": "Ejecutar el encargo contra esta persona",
  "underworld070.choice.spare": "Perdonarle la vida y advertirle",
  "underworld070.unavailable": "El encargo ya no está activo o esta no es la persona indicada.",
  "underworld070.cannotCover": "No tienes las {amount} fichas para pagar en su lugar.",
  "underworld070.postponed": "{name} te mira como si fuera una trampa. «¿Cuánto tiempo?» No tienes una fecha que darle. Concedes un respiro sin informar al jefe; la deuda sigue pendiente.",
  "underworld070.coveredPromise": "Le dices a {name} que cubrirás de tu bolsillo las {amount} fichas. «Yo no te lo he pedido», responde. «Si haces eso, ¿qué van a pensar?». Explicas que solo vas a pagar en su lugar. «Eso es lo que dices hoy». No te da las gracias. Aún no has entregado el dinero: saldrá de tus fondos cuando informes al jefe.",
  "underworld070.reported": "Le explicas a {name} que informarás de que no puede pagar. «¿Y le dirás también que te abrí la puerta?». No prometes nada más que presentar el informe. «Mandará a otro, ¿verdad?», pregunta. No lo sabes. Te marchas sin dinero; el jefe sabrá que la suma no se pagó.",
  "underworld070.resisted": "{name} no retrocede. «Puedes volver con tus amigos. Seguirá sin haber más fichas». Un vecino grita desde una puerta: «¡Se os oye desde el final de la calle!». Se abren más contraventanas. Hoy la red no cobrará nada.",
  "underworld070.pressed": "{name} rebusca en una caja y saca {amount} de las {demand} fichas exigidas. Desde la habitación contigua se oye: «Esas no.» La caja se cierra. Te llevas el dinero; el jefe espera su parte.",
  "underworld070.empty": "{name} vuelca una caja sobre la mesa. Dos botones, un trozo de cuerda, ni una ficha. «¿Quieres mirar también debajo de la cama?» Te marchas sin dinero. A tu espalda, tardan en cerrar la puerta.",
  "underworld070.spared": "Adviertes a {name} del encargo y decides no cumplirlo. «¿Qué te he hecho yo?», pregunta. No tienes una respuesta que justifique esa orden. Sigue con vida, y el jefe te pedirá explicaciones.",
  "underworld070.hitFailed": "{name} escapa en el último momento. «¡Te he visto!», grita una voz mientras huye. No has cumplido el encargo, y puede que ahora tu cara circule junto con el relato del ataque.",
  "underworld070.hitDone": "{name} yace en el suelo. Esperas un aliento, un movimiento, cualquier cosa. Nada. Una puerta se cierra de golpe cerca; alguien sigue con su día sin saber lo que ha ocurrido aquí. El encargo se ha cumplido.",
  "underworld070.reportNoPay": "Informas al jefe de que no hubo pago. «¿Qué te dijo esa persona?». Repites sus palabras. «No te pregunto si fue amable. Te pregunto qué has traído». «Nada». Anota un cero y deja la pluma. «Ahora me toca explicar a mí ese cero». Para él, no has terminado el encargo; pierde confianza en ti.",
  "underworld070.hitPaid": "El jefe coloca {reward} fichas en fila delante de ti. Empiezas a contarlas y no te detiene. «Es la suma acordada». Cierra el registro sobre la página del contrato. Esperas otra pregunta, quizá una explicación. «Puedes irte», dice. Guardas el dinero. El contrato está pagado y la conversación no continúa."
});
setup.translations.hu=setup.translations.hu||{};
Object.assign(setup.translations.hu,{
  "underworld.mission.levy": "Pénzt kizsarolni egy lakostól",
  "underworld.mission.protection": "„Védelmi pénzt” behajtani egy kereskedőtől",
  "underworld.mission.escortLevy": "A hálózat részét beszedni egy felnőtt szexmunkástól",
  "underworld.mission.hit": "Megbízást vállalni egy kijelölt felnőtt ellen",
  "underworld070.meeting.more": "A hálózat újabb ügyeket kínál. A célpont és az összeg a vállaláskor rögzül. El is utasíthatod.",
  "underworld070.mission.details": "A főnök {amount} zsetont akar {name} személytől. – Azt mondták, van miből fizetniük. – Ki mondta? – kérdezi valaki az ajtónál. A főnök becsukja a füzetet. Nem tudod, valójában mi maradt annak a háztartásnak. Még visszautasíthatod.",
  "underworld070.mission.hitDetails": "A főnök felírja {name} nevét egy lapra. „Ő az.” Az ajtó mellett valaki megkérdezi, miért. „Tudod, mibe kerül itt a kérdezősködés?” – feleli a főnök, de előtted hagyja a papírt. Még visszautasíthatod a megbízást, vagy megkímélheted a célpontot.",
  "underworld070.choice.cover": "Saját pénzből kifizetni helyette",
  "underworld070.choice.press": "Megfenyegetni és elvenni a pénzét",
  "underworld070.choice.postpone": "Haladékot adni a főnök értesítése nélkül",
  "underworld070.choice.report": "Jelenteni, hogy nem tud fizetni",
  "underworld070.choice.kill": "Végrehajtani a megbízást a célpont ellen",
  "underworld070.choice.spare": "Megkímélni és figyelmeztetni a célpontot",
  "underworld070.unavailable": "Ez az ügy már nem aktív, vagy nem ez a célpont.",
  "underworld070.cannotCover": "Nincs meg a {amount} zsetonod, hogy helyette fizess.",
  "underworld070.postponed": "{name} úgy néz rád, mintha csapdát állítanál. – Mennyi időt? Nem tudsz dátumot mondani. Haladékot adsz a főnök tudta nélkül; a tartozás továbbra is fennáll.",
  "underworld070.coveredPromise": "Azt mondod {name} számára, hogy saját pénzből kifizeted a {amount} zsetont. „Én ezt nem kértem” — feleli. „Ha megteszed, mit fognak rólam gondolni?” Elmagyarázod, hogy csak helyette fizetsz. „Ma ezt mondod.” Nem köszöni meg. Még nem adtál át pénzt: a főnöknél tett jelentéskor a saját készletedből vonják le.",
  "underworld070.reported": "Elmondod {name} számára, hogy jelenteni fogod: nem tud fizetni. „És azt is elmondod neki, hogy ajtót nyitottam neked?” Nem ígérsz többet a jelentésnél. „Másvalakit küld majd, igaz?” — kérdezi. Nem tudod. Pénz nélkül távozol; a főnök megtudja, hogy az összeg nem érkezett meg.",
  "underworld070.resisted": "{name} nem hátrál. „Visszajöhetsz a barátaiddal. Akkor sem lesz több zseton.” Egy szomszéd az ajtóból kiált: „Az utca végéig hallatszotok!” Újabb spaletták nyílnak ki. A hálózat ma nem hajt be semmit.",
  "underworld070.pressed": "{name} egy dobozból elővesz {amount} zsetont a követelt {demand} helyett. A szomszéd szobából megszólal valaki: – Azokat ne. A doboz becsukódik. Elviszed a pénzt; a főnök várja a részét.",
  "underworld070.empty": "{name} kiborít egy dobozt az asztalra. Két gomb, egy darab madzag, egyetlen zseton sem. – Az ágy alá is benézel? Pénz nélkül távozol. Mögötted egy ideig nyitva marad az ajtó.",
  "underworld070.spared": "Figyelmezteted {name} személyt a megbízásra, és nem hajtod végre. „Mit ártottam én neked?” – kérdezi. Nincs olyan válaszod, amely elfogadhatóvá tenné a parancsot. Életben marad, a főnök pedig magyarázatot vár majd.",
  "underworld070.hitFailed": "{name} az utolsó pillanatban elmenekül. „Láttalak!” – kiáltja egy távolodó hang. A megbízás teljesítetlen marad, az arcodat pedig most már a támadás hírével együtt emlegethetik.",
  "underworld070.hitDone": "{name} a földön fekszik. Vársz még egy lélegzetre, egy mozdulatra, bármire. Semmi. Nem messze becsapódik egy ajtó; valaki úgy folytatja a napját, hogy nem tudja, mi történt itt. A megbízást teljesítetted.",
  "underworld070.reportNoPay": "Jelented a főnöknek, hogy nem volt fizetés. „Mit mondott az illető?” Visszamondod a szavait. „Nem azt kérdezem, udvarias volt-e. Azt kérdezem, mit hoztál.” „Semmit.” Beír egy nullát, aztán leteszi a tollat. „Most nekem kell megmagyaráznom ezt a nullát.” Szerinte nem végezted el a munkát; csökken a bizalma.",
  "underworld070.hitPaid": "A főnök {reward} zsetont rak sorba eléd. Számolni kezded, nem állít meg. „Ennyiben egyeztünk meg.” Becsukja a könyvet a megbízás oldalánál. Vársz még egy kérdést, talán magyarázatot. „Mehetsz” — mondja. Elteszed a pénzt. A megbízásért fizettek, a beszélgetés itt véget ér."
});
Object.assign(setup.translations.fr,{"underworld070.meeting.report": "Faire son rapport au chef", "underworld070.meeting.reportReady": "Affaire terminée : {mission}. Reste à la raconter au chef. Sa réponse dépendra de ce que vous avez fait, pas de ce que vous direz."});
Object.assign(setup.translations.en,{"underworld070.meeting.report": "Report back to the boss", "underworld070.meeting.reportReady": "Job finished: {mission}. Now you have to tell the boss. The response will depend on what you did, not on what you say."});
Object.assign(setup.translations.es,{"underworld070.meeting.report": "Informar al jefe", "underworld070.meeting.reportReady": "Encargo terminado: {mission}. Queda contárselo al jefe. Su respuesta dependerá de lo que hiciste, no de lo que digas."});
Object.assign(setup.translations.hu,{"underworld070.meeting.report": "Jelenteni a főnöknek", "underworld070.meeting.reportReady": "Az ügy lezárult: {mission}. Már csak el kell mondanod a főnöknek. Az ő válasza attól függ, mit tettél, nem attól, mit mondasz."});
Object.assign(setup.translations.fr,{"underworld070.choice.family": "Parler des difficultés du foyer", "underworld070.family.household.0": "« On a commencé à compter les repas. Ça ne regarde personne, mais je ne sais pas comment on va finir la semaine. »", "underworld070.family.household.1": "« Ce qui s’est passé, je n’ai pas demandé. Je vois juste l’étagère se vider. »", "underworld070.family.victim.0": "« Il manque de l’argent. Je ne veux pas en parler devant tout le monde. »", "underworld070.family.victim.1": "« Des jetons ont disparu. J’ai regardé la porte trois fois cette nuit. »", "underworld070.family.missing.0": "« Quelqu’un ne rentre plus. Personne ne me dit pourquoi. Je garde une place près du feu. »", "underworld070.family.missing.1": "« Depuis qu’il manque quelqu’un, tout part de travers. Ce qui s’est passé, je préfère ne pas l’imaginer. »"});
Object.assign(setup.translations.en,{"underworld070.choice.family": "Ask about the household’s hardship", "underworld070.family.household.0": "“We have started counting meals. It is nobody’s business, but I do not know how we will get through the week.”", "underworld070.family.household.1": "“What happened, I didn’t ask. I just watch the shelf getting emptier.”", "underworld070.family.victim.0": "“Money has gone missing. I do not want to discuss it in front of everyone.”", "underworld070.family.victim.1": "“Some tokens disappeared. I checked the door three times last night.”", "underworld070.family.missing.0": "“Someone has not come home. Nobody tells me why. I still keep a place by the fire.”", "underworld070.family.missing.1": "“Ever since someone’s been missing, everything’s gone wrong. What happened, I’d rather not imagine.”"});
Object.assign(setup.translations.es,{"underworld070.choice.family": "Preguntar por las dificultades del hogar", "underworld070.family.household.0": "«Empezamos a contar las comidas. No es asunto de nadie, pero no sé cómo terminaremos la semana».", "underworld070.family.household.1": "«Lo que pasó, no lo he preguntado. Solo veo cómo se vacía el estante.»", "underworld070.family.victim.0": "«Falta dinero. No quiero hablar de eso delante de todos».", "underworld070.family.victim.1": "«Desaparecieron unas fichas. Anoche revisé la puerta tres veces».", "underworld070.family.missing.0": "«Alguien no ha vuelto a casa. Nadie me dice por qué. Le guardo un sitio junto al fuego».", "underworld070.family.missing.1": "«Desde que falta alguien, todo va de mal en peor. Lo que pasó, prefiero no imaginármelo.»"});
Object.assign(setup.translations.hu,{"underworld070.choice.family": "Beszélni a háztartás gondjairól", "underworld070.family.household.0": "„Már az étkezéseket számoljuk. Nem tartozik senkire, de nem tudom, hogyan érünk a hét végére.”", "underworld070.family.household.1": "„Hogy mi történt, nem kérdeztem. Csak azt látom, hogy ürül a polc.”", "underworld070.family.victim.0": "„Hiányzik a pénz. Nem akarok mindenki előtt beszélni róla.”", "underworld070.family.victim.1": "„Eltűntek a zsetonok. Éjjel háromszor ellenőriztem az ajtót.”", "underworld070.family.missing.0": "„Valaki nem tért haza. Senki sem mondja meg, miért. A tűznél még őrzöm a helyét.”", "underworld070.family.missing.1": "„Amióta hiányzik valaki, minden félresiklik. Hogy mi történt, azt inkább el sem képzelem.”"});
