"use strict";

/* Small weather-dependent stories. The natural weather system is an optional
 * narrative condition, not a hidden tax on every action. One event forces a
 * new weather front so scripted weather shares the simulation's real state.
 */
setup.WeatherStories = setup.WeatherStories || {};
setup.WeatherStories.COPY = Object.freeze({
    fr: Object.freeze({
        rainTitle: "Sous l'auvent", rainLead: "La pluie fait une boue noire entre les étals. Une marchande lutte avec une toile détrempée ; chaque fois qu'elle tire d'un côté, l'autre cède. Elle te voit, ouvre la bouche, puis regarde tes mains. Elle n'ose pas te demander.",
        rainHelp: "L'aider à maintenir la toile (30 min)", rainWait: "Attendre avec elle, à l'abri (15 min)", rainGo: "Poursuivre ton chemin",
        rainHelpResult: "La toile tient enfin. La femme essuie son visage du revers du bras. « Ça tiendra jusqu’à ce soir. Enfin… j’espère. » Elle te tend deux jetons humides, sans chercher à savoir qui tu es.",
        rainWaitResult: "Vous regardez l'eau dégouliner du bord de l'auvent. La marchande te parle des derniers prix du grain, puis se tait lorsque quelqu'un approche. Au moins, tu as passé un quart d'heure au sec.",
        rainGoResult: "Tu repars dans l'eau froide. Derrière toi, un piquet cède avec un bruit sourd. Tu n'entends pas si la marchande jure ou si elle rit.",
        ashTitle: "La porte et la cendre", ashLead: "Le vent pousse la cendre en paquets sous une porte donnant sur la rue. Deux habitants tentent de rabattre les volets ; l'un d'eux a les mains prises dans une corde. Il te lance un regard bref, presque honteux. « Un coup de main ? »",
        ashHelp: "Aider à fermer les volets (30 min)", ashShelter: "Rester à l'abri et attendre (15 min)", ashTake: "Ramasser quelques jetons tombés dans la cohue",
        ashHelpResult: "Le dernier volet heurte la pierre. L'homme à la corde reste un instant accroupi, à reprendre son souffle. « Merci. » Il ne te propose pas d'entrer. Mais plus tard, on parlera de ton geste.",
        ashShelterResult: "Tu restes sous l'arcade. Les autres finissent sans toi, la bouche pleine de poussière. Quand tu ressors, tout est poudré de gris.",
        ashTakeResult: "Tu ramasses les jetons qu'une bourse éventrée a semés dans le caniveau. Personne ne t'arrête. Une vieille femme te regarde faire, puis détourne lentement les yeux.",
        frontTitle: "Le ciel tourne", frontRain: "Au bout de la rue, les draps tendus entre deux fenêtres s'aplatissent d'un coup. Quelqu'un referme un volet. Les premières gouttes frappent la pierre. Une porteuse de paniers s'immobilise et cherche des yeux un passage couvert.",
        frontAsh: "Le Bourdon ne change pas, mais les oiseaux se taisent. Une poussée de vent rase la place. La poussière prend de la hauteur, comme si la rue se soulevait. Une porteuse de paniers serre sa charge contre elle. « Pas maintenant... »",
        frontHelp: "L'aider à mettre sa charge à l'abri (30 min)", frontWait: "Te réfugier sous une arcade (15 min)", frontGo: "Traverser la place sans attendre",
        frontHelpResult: "À deux, vous poussez les paniers dans l’embrasure d’une remise. Elle remet une sangle en place, t’adresse un signe de tête et disparaît à l’intérieur.",
        frontWaitResult: "Tu restes contre la pierre froide. D'autres s'abritent à côté de toi, sans un mot. Personne ne sait combien de temps cela durera.",
        frontGoResult: "Tu traverses avant que les passants aient fini de se retourner. Le vent secoue tes vêtements et la rue se vide derrière toi.",
        resultTitle: "La rue reprend son souffle"
    }),
    en: Object.freeze({
        rainTitle: "Under the awning", rainLead: "Rain turns the space between the stalls into black mud. A trader fights a soaked canvas; whenever she pulls one side tight, the other slips loose. She sees you, opens her mouth, then glances at your hands. She cannot quite bring herself to ask.",
        rainHelp: "Help hold the canvas (30 min)", rainWait: "Wait under the awning with her (15 min)", rainGo: "Keep walking",
        rainHelpResult: "At last the canvas holds. The woman wipes her face with her sleeve. \"It should last until tonight. I hope.\" She hands you two damp tokens without asking your name.",
        rainWaitResult: "You watch water drip from the awning. The trader talks about grain prices, then falls silent when someone comes near. At least you have spent a quarter of an hour dry.",
        rainGoResult: "You step back into the cold rain. Behind you a pole gives way with a dull crack. You cannot tell whether the trader swears or laughs.",
        ashTitle: "The door and the ash", ashLead: "Wind pushes ash in clumps under a street door. Two residents are trying to pull the shutters closed; one has both hands tangled in a rope. He gives you a quick, almost embarrassed look. 'A hand?'",
        ashHelp: "Help shut the shutters (30 min)", ashShelter: "Stay sheltered and wait (15 min)", ashTake: "Pick up tokens spilled in the commotion",
        ashHelpResult: "The last shutter strikes the stone. The man with the rope stays crouched for a moment, catching his breath. 'Thanks.' He does not invite you in. Later, though, people will mention what you did.",
        ashShelterResult: "You stay beneath the arch. The others finish without you, their mouths full of dust. When you step out, everything has turned grey.",
        ashTakeResult: "You pick up tokens scattered into the gutter from a torn purse. Nobody stops you. An old woman watches for a moment, then slowly looks away.",
        frontTitle: "The sky turns", frontRain: "At the far end of the street, sheets hung between two windows flatten in a gust. Someone slams a shutter. The first drops strike stone. A basket carrier freezes and looks for somewhere covered.",
        frontAsh: "The Hum does not change, but the birds fall silent. A gust skims across the square. Dust rises as though the whole street is lifting. A basket carrier clutches her load. 'Not now...'",
        frontHelp: "Help carry her load to shelter (30 min)", frontWait: "Take refuge under an arch (15 min)", frontGo: "Cross the square without stopping",
        frontHelpResult: "Together, you drag the baskets into a storeroom doorway. She straightens a strap, gives you a short nod and disappears inside.",
        frontWaitResult: "You stand against cold stone. Others shelter beside you without speaking. Nobody knows how long this will last.",
        frontGoResult: "You cross before the passers-by have finished turning around. Wind shakes your clothes and the street empties behind you.",
        resultTitle: "The street catches its breath"
    }),
    es: Object.freeze({
        rainTitle: "Bajo el toldo", rainLead: "La lluvia convierte el espacio entre los puestos en barro negro. Una comerciante forcejea con una lona empapada; cada vez que tensa un lado, el otro se suelta. Te ve, abre la boca y mira tus manos. No acaba de atreverse a pedir ayuda.",
        rainHelp: "Ayudar a sujetar la lona (30 min)", rainWait: "Esperar con ella bajo el toldo (15 min)", rainGo: "Seguir caminando",
        rainHelpResult: "Por fin la lona aguanta. La mujer se seca la cara con la manga. «Aguantará hasta esta noche. Eso espero.» Te entrega dos fichas mojadas sin preguntar tu nombre.",
        rainWaitResult: "Observáis el agua que gotea del borde. La comerciante habla del precio del grano, pero calla cuando se acerca alguien. Al menos pasaste un cuarto de hora a cubierto.",
        rainGoResult: "Vuelves a la lluvia fría. Detrás de ti cede un poste con un golpe sordo. No distingues si la comerciante maldice o se ríe.",
        ashTitle: "La puerta y la ceniza", ashLead: "El viento amontona ceniza bajo una puerta que da a la calle. Dos vecinos intentan cerrar los postigos; uno tiene ambas manos enredadas en una cuerda. Te mira con cierta vergüenza. «¿Una mano?»",
        ashHelp: "Ayudar a cerrar los postigos (30 min)", ashShelter: "Quedarte a cubierto (15 min)", ashTake: "Recoger las fichas caídas durante el alboroto",
        ashHelpResult: "El último postigo golpea la piedra. El hombre de la cuerda se queda en cuclillas recuperando el aliento. «Gracias». No te invita a entrar. Más tarde, sin embargo, alguien contará lo que hiciste.",
        ashShelterResult: "Te quedas bajo el arco. Los otros terminan sin ti, con la boca llena de polvo. Cuando sales, todo está cubierto de gris.",
        ashTakeResult: "Recoges fichas desperdigadas de una bolsa rota. Nadie te detiene. Una anciana te observa y luego aparta lentamente la mirada.",
        frontTitle: "Cambia el cielo", frontRain: "Al fondo de la calle, las sábanas tendidas se aplastan contra las cuerdas. Alguien cierra de golpe un postigo. Caen las primeras gotas. Una mujer cargada de cestos busca un lugar cubierto.",
        frontAsh: "El Zumbido no cambia, pero los pájaros callan. Una ráfaga barre la plaza. El polvo se eleva como si la calle misma despertara. Una mujer cargada de cestos aprieta su carga. «Ahora no...»",
        frontHelp: "Ayudarla a poner la carga a cubierto (30 min)", frontWait: "Refugiarte bajo un arco (15 min)", frontGo: "Cruzar la plaza sin esperar",
        frontHelpResult: "Empujáis los cestos hasta el umbral de un almacén. Ella endereza una correa, asiente brevemente y desaparece en el interior.",
        frontWaitResult: "Te pegas a la piedra fría. Otros se refugian junto a ti, sin hablar. Nadie sabe cuánto durará.",
        frontGoResult: "Cruzas antes de que la gente termine de girarse. El viento agita tu ropa y la calle se vacía detrás de ti.",
        resultTitle: "La calle recupera el aliento"
    }),
    hu: Object.freeze({
        rainTitle: "A ponyva alatt", rainLead: "Az eső fekete sárrá változtatja a bódék közét. Egy árusnő az átázott ponyvával küszködik: ha az egyik végét megfeszíti, a másik lecsúszik. Meglát, szóra nyitja a száját, aztán a kezedre pillant. Nem meri kérni a segítségedet.",
        rainHelp: "Segíts megtartani a ponyvát (30 perc)", rainWait: "Várj vele a ponyva alatt (15 perc)", rainGo: "Menj tovább",
        rainHelpResult: "A ponyva végre tart. A nő a ruhaujjával megtörli az arcát. „Estig talán kibírja. Remélem.” Két nedves zsetont nyújt át, és meg sem kérdezi a neved.",
        rainWaitResult: "Nézitek, ahogy a víz lecsöpög a ponyváról. Az árusnő a gabona áráról mesél, majd elhallgat, amikor valaki közeledik. Legalább negyedórát szárazon töltöttél.",
        rainGoResult: "Visszalépsz a hideg esőbe. Mögötted tompa reccsenéssel eltörik egy rúd. Nem tudod, az asszony káromkodik-e vagy nevet.",
        ashTitle: "Az ajtó és a hamu", ashLead: "A szél hamut hajt be az utcára nyíló ajtó alatt. Két lakó próbálja behúzni a spalettákat; egyiküknek mindkét keze a kötélbe gabalyodott. Zavartan rád pillant. „Segítenél?”",
        ashHelp: "Segíts bezárni a spalettákat (30 perc)", ashShelter: "Maradj fedezékben (15 perc)", ashTake: "Szedd fel a zűrzavarban széthullott zsetonokat",
        ashHelpResult: "Az utolsó spaletta a kőnek csapódik. A kötelet tartó férfi még egy pillanatig guggolva kapkod levegő után. „Köszönöm.” Be nem hív, de később beszélnek majd arról, amit tettél.",
        ashShelterResult: "A boltív alatt maradsz. A többiek nélküled csukják be a spalettákat, közben port nyelnek. Amikor kilépsz, mindent szürke hamu lep be.",
        ashTakeResult: "Felszeded a szétszakadt erszényből a csatornába hullott zsetonokat. Senki sem állít meg. Egy öregasszony figyel, aztán lassan félrenéz.",
        frontTitle: "Megváltozik az ég", frontRain: "Az utca végén egy széllökés a kifeszített lepedőket a kötélhez lapítja. Valaki becsap egy spalettát. Az első cseppek a kövekre esnek. Egy kosarakat cipelő nő fedett átjárót keres.",
        frontAsh: "A Zúgás nem változik, de a madarak elhallgatnak. Egy széllökés végigsöpör a téren. A por felemelkedik, mintha maga az utca mozdulna meg. Egy kosarakat cipelő nő magához szorítja terhét. „Csak most ne...”",
        frontHelp: "Segíts fedél alá vinni a kosarakat (30 perc)", frontWait: "Húzódj egy boltív alá (15 perc)", frontGo: "Menj tovább a téren",
        frontHelpResult: "A kosarakat egy raktár ajtajához húzzátok. A nő eligazít egy szíjat, biccent, és eltűnik odabent.",
        frontWaitResult: "A hideg kőnek dőlsz. Mások húzódnak melléd, szó nélkül. Senki sem tudja, mikor lesz vége.",
        frontGoResult: "Átvágsz a téren, mielőtt a járókelők feleszmélnek. A szél rángatja a ruhádat, mögötted kiürül az utca.",
        resultTitle: "Az utca fellélegzik"
    })
});
setup.WeatherStories.text = function (key) {
    const lang = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
    return (setup.WeatherStories.COPY[lang] || setup.WeatherStories.COPY.en)[key] || key;
};
setup.WeatherStories.open = function (instance, family) {
    const W = setup.WeatherStories;
    const events = setup.ContextEvents;
    const get = key => W.text(`${family}${key}`);
    if (family === "front") {
        const weather = setup.BastionWeather.is("wind") ? "ash" : "rain";
        setup.BastionWeather.force(weather, weather === "ash" ? 180 : 240, "weather_front_event");
        instance.frontKind = weather;
    }
    events.openScene(get("Title"), content => {
        const lead = family === "front" ? get(instance.frontKind === "ash" ? "Ash" : "Rain") : get("Lead");
        events.paragraph(content, lead, "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        content.appendChild(actions);
        const choices = family === "ash" ? ["Help", "Shelter", "Take"] : ["Help", "Wait", "Go"];
        choices.forEach(choice => events.addButton(actions, get(choice), () => {
            const help = choice === "Help";
            const opportunistic = choice === "Take";
            if (help) {
                setup.GameTime.advance(30, { source: "weather-story", suppressEvents: true });
                if (family === "rain") setup.Economy.credit(2);
                setup.Reputation.bastion.change(1, "weather_help");
            } else if (choice === "Wait" || choice === "Shelter") {
                setup.GameTime.advance(15, { source: "weather-story", suppressEvents: true });
                setup.PlayerState.changeStress(-1);
            } else if (opportunistic) {
                setup.Economy.credit(3);
                setup.Reputation.bastion.change(-1, "weather_theft");
            }
            events.showResult(instance, {
                title: W.text("resultTitle"),
                text: get(`${choice}Result`),
                outcome: `${family}_${choice.toLowerCase()}`,
                tone: help ? "good" : opportunistic ? "bad" : "neutral",
                details: { weather: setup.BastionWeather.current(), kind: family }
            });
        }));
    }, `weather-event-${family}`);
};
setup.WeatherStories.isAvailable = function (context, expectedKind) {
    if (!setup.BastionWeather.isOutdoors(context && context.passage)) return false;
    if (expectedKind && !setup.BastionWeather.is(expectedKind)) return false;
    return true;
};
if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    const register = (id, family, locations, eligible, opening) => setup.ContextEvents.register({
        id, family: "weather", repeatPolicy: "repeatable", difficultyTone: "neutral", weight: 8,
        trigger: { locationIds: locations, sources: ["travel", "wait", "ambient"] },
        isEligible(context) {
            if (!eligible(context)) return false;
            /* Distinct incidents can recur, but never every few hours. */
            const history = setup.ContextEvents.ensure().history;
            return !history.some(item => item.eventId === id && setup.WorldState.currentDay() - item.day < 4);
        },
        createInstance: () => ({ weather: setup.BastionWeather.current() }),
        open: instance => setup.WeatherStories.open(instance, opening)
    });
    register("weather_rain_awning", "rain", [4, 10],
        context => setup.WeatherStories.isAvailable(context, "rain"), "rain");
    register("weather_ash_shutters", "ash", [1, 2, 4, 10],
        context => setup.WeatherStories.isAvailable(context, "ash"), "ash");
    register("weather_front_breaks", "front", [2, 4, 10],
        context => setup.WeatherStories.isAvailable(context)
            && ["clear", "wind"].includes(setup.BastionWeather.current()), "front");
}
