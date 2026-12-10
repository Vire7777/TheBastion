"use strict";
/* SOUPIR v0.3.49 — isolated playable expedition prototypes. All test state
   lives in an ephemeral JS object; no saved-game, clock, NPC or game RNG mutation. */
(() => {
    const P = setup.ExpeditionLab = setup.ExpeditionLab || {};
    const COPY = {
        fr: {
            menu:"TEST", title:"Laboratoire des expéditions", notice:"Prototype indépendant : aucun effet sur la partie, les vrais PNJ, les jetons ou l'heure du Bastion.", select:"Choisir une mission", modeHex:"Exploration hexagonale",modeRoad:"Convoi animé",start:"Lancer une expédition", newRun:"Nouvelle mission", close:"Fermer", back:"Retour aux missions", showLocked:"Afficher les choix même si non accessibles", showLockedHelp:"Les options indisponibles sont masquées par défaut pour conserver les surprises.",
            rondeHarvest:"Récolte des Rondes",salvageSweep:"Fouille des ruines",huntingParty:"Chasse extérieure",scoutRecon:"Reconnaissance",merchantCaravan:"Caravane marchande",supplyRun:"Convoi de ravitaillement",aidConvoy:"Convoi d'aide",burnerTribute:"Convoi des Brûleurs",
            low:"Facile",medium:"Normale",high:"Difficile",extreme:"Extrême",risk:"Difficulté tirée au sort",events:"Aléas prévus",encounter:"Rencontre",noEvent:"La marche se poursuit sans incident. Le Bourdon s'éloigne derrière les pierres.",
            crew:"Équipe",fit:"Valide",injured:"Blessé grave",waiting:"Abandonné provisoirement",safe:"Au camion",dead:"Mort",player:"Vous",members:"membres",loot:"Ressources",stress:"Stress",hour:"Temps écoulé",steps:"Cases visitées", objective:"Objectif",cargo:"Cargaison",vehicle:"État du camion",phase:"Trajet",outbound:"Aller",delivery:"Destination",return:"Retour",completed:"Mission terminée",failed:"Mission échouée",partial:"Retour partiel",disaster:"Catastrophe",notReal:"Simulation uniquement : les changements n'affectent pas votre sauvegarde.",
            hexGuide:"Cliquez sur une case adjacente ou choisissez une direction. Les cases inconnues ne dévoilent pas leurs rencontres. Il faut revenir au camion pour repartir.",home:"Camion / départ",northWest:"Nord-ouest",northEast:"Nord-est",west:"Ouest",east:"Est",southWest:"Sud-ouest",southEast:"Sud-est",move:"Se déplacer",returnTruck:"Clore l'expédition au camion", leaveEarly:"Rentrer avec la récolte actuelle",mustTruck:"Le camion est à la case de départ : rejoignez-le avant de rentrer.",abandon:"Laisser {name} ici",rescue:"Reprendre {name} avec le groupe",unload:"Déposer les blessés au camion",escorts:"Les {injured} blessés ont besoin de {injured} porteurs valides. Vous n'en disposez que de {fit}. Laissez un compagnon sur cette case avant de partir.",
            roadGuide:"Le camion avance pendant les segments tranquilles. À chaque incident, le trajet s'arrête pour une décision. Après l'objectif, il faut encore revenir au Bastion.",continue:"Poursuivre la route",deliver:"Effectuer la mission à destination",turnBack:"Faire demi-tour — abandonner l'objectif",driveHome:"Revenir au Bastion",driveNote:"Le moteur gronde, la route défile derrière les vitres.",returnWithLosses:"Livraison accomplie, mais le retour peut encore être désastreux.",confirm:"Fin du parcours d'essai",result:"Bilan de l'expédition",objectiveDone:"Objectif accompli",objectiveNotDone:"Objectif abandonné",returnDone:"Retour effectué",returnMissing:"Retour impossible",salary:"Récompense indicative", noPayment:"Aucun jeton réel n'est attribué.", choiceAvailable:"Choix débloqué",requires:"Nécessite {skill} ≥ {level}", choiceTip:"Le choix permet d'obtenir l'information : il ne la révèle pas d'avance.", skillSuccess:"Votre compétence vous permet d'agir avec précision.",incapacitated:"La situation échappe au contrôle du groupe. Le joueur est retrouvé plus tard par des sauveteurs ; l'aventure d'essai s'arrête ici.",
            observation:"Observation",info:"Observation",mycology:"Mycologie",survival:"Survie",instinct:"Instinct",navigation:"Orientation",mechanics:"Mécanique",medicine:"Médecine",combat:"Combat",appraisal:"Estimation",scavenging:"Récupération",empathy:"Empathie",agility:"Agilité",persuasion:"Persuasion",stealth:"Discrétion",preservation:"Préservation",willpower:"Volonté",
            rFieldTitle:"Les Rondes frémissent",rField:"Une pellicule blanche se déploie dans les racines. À quelques pas, les Rondes oscillent sans vent. L'équipe hésite entre récolter vite et comprendre cette vibration.",rMangeTitle:"La Mange-Douce",rMange:"Une odeur presque rassurante flotte sur les buissons. Un coupeur ralentit, les yeux attirés vers une masse pâle. Quelqu'un murmure qu'il faut continuer à marcher.",rWarTitle:"La guerre des vivants",rWar:"Plus loin, des insectes s'affrontent au milieu de filaments mycéliens. Des éclats claquent sous les branches. Personne n'est encore certain d'avoir été remarqué.",
            sRuinsTitle:"Une porte de l'Avant-Monde",sRuins:"Un pan de mur tient encore debout. Derrière une porte déformée, des étagères et une machine silencieuse attendent dans l'obscurité.",sCacheTitle:"Le dépôt enseveli",sCache:"Des caisses sont coincées sous des plaques de métal. Un compagnon propose de soulever le tout pendant qu'un autre cherche une ouverture.",sTrapTitle:"Des traces dans la poussière",sTrap:"Sur le béton, des marques fraîches croisent celles de votre équipe. Un son sec vient de la galerie latérale.",
            hTrailTitle:"Une piste récente",hTrail:"Des sillons traversent les buissons. Les chasseurs reconnaissent plusieurs directions possibles, mais aucune n'offre une visibilité suffisante.",hPreyTitle:"Les silhouettes sous la cendre",hPrey:"Des insectes passent derrière une ligne de rochers. L'équipe peut tenter une approche, attendre ou laisser filer sa proie.",
            xQuietTitle:"Un abri sans voix",xQuiet:"Sous un auvent éventré, un feu ancien semble s'être éteint récemment. Personne ne parle, mais les traces ne sont pas toutes anciennes.",xTravelersTitle:"Des voyageurs au loin",xTravelers:"Un petit groupe apparaît derrière les rochers. L'un d'eux lève une main, sans s'approcher davantage.",
            cBlockTitle:"La route brisée",cBlock:"Le conducteur freine. Le goudron disparaît devant les roues. Un passage monte vers la droite ; à gauche, une piste s'enfonce dans les filaments.",cCrochTitle:"Les Crocheuses approchent",cCroch:"Une vibration remonte par le châssis. Entre deux carcasses de véhicules, des Crocheuses se déplacent parallèlement au camion.",cBanditsTitle:"Un barrage improvisé",cBandits:"Des silhouettes ont placé des tôles en travers de la piste. L'une agite une lanterne, une autre reste en retrait avec une arme.",cExplosionTitle:"Une explosion de Rondes",cExplosion:"Le bas-côté éclate dans un nuage blanc. Le moteur tousse et le conducteur jure tandis que le pare-brise se couvre de poussière.",cEngineTitle:"Le moteur se plaint",cEngine:"Une pièce cogne sous le capot. L'équipe peut réparer, tenter un détour ou forcer le passage avant la nuit.",cTravelersTitle:"Une halte inattendue",cTravelers:"Deux voyageurs se tiennent près d'un abri. Ils proposent un échange d'informations contre un peu d'aide, sans montrer ce qu'ils transportent.",
            observe:"Examiner attentivement les traces.",sense:"Se fier à son instinct et faire arrêter le groupe.",collect:"Commencer la récolte ou la fouille.",quiet:"Contourner discrètement la zone.",fight:"Protéger l'équipe et repousser le danger.",retreat:"Reculer prudemment sans chercher d'avantage.",negotiate:"Parler et chercher un accord.",help:"Aider les inconnus malgré le retard.",repair:"Examiner l'obstacle et tenter une réparation.",detour:"Prendre le chemin le plus long.",rush:"Presser le pas et risquer une mauvaise surprise.",salvage:"Fouiller rapidement les décombres.",care:"Stabiliser un blessé avant de continuer.",scout:"Reconnaître les environs avant d'avancer.",preserve:"Protéger les provisions et la cargaison.",
            found:"Vous découvrez des ressources exploitables et les regroupez soigneusement.",safeInfo:"En examinant la scène, vous trouvez une voie plus sûre et prévenez les autres.",hurt:"Une erreur coûte cher : un compagnon est grièvement blessé.",death:"Le danger frappe un compagnon ; il ne se relève pas.",quietResult:"Le groupe se retire sans incident majeur, mais laisse passer une occasion.",stressResult:"La tension monte. Le groupe continue, désormais plus nerveux.",roadDamaged:"Le camion a souffert de la manœuvre.",cargoLost:"Une partie de la cargaison a été perdue.",aidResult:"Votre décision a protégé des inconnus, mais vous a fait perdre du temps.",noCarrier:"Vous ne pouvez pas vous déplacer sans décider qui reste derrière.", stranded:"Il reste des compagnons loin du camion. Vous pouvez repartir les chercher ou clôturer l'essai en les abandonnant.",returnFinish:"Rentrer sans les compagnons abandonnés",bringHome:"Tout le groupe est revenu au camion.",missionIntro:"Une nouvelle expédition d'essai commence. La carte et les rencontres sont générées pour cette tentative.",rollInfo:"Chaque nouvelle mission tire sa difficulté au hasard : facile, normale, difficile ou extrême.",demoMember:"Compagnon {n}",onMap:"En chemin",needObjective:"Atteindre la zone de mission et obtenir au moins une ressource avant le retour complet.",delivered:"La cargaison a été remise à destination. Le voyage de retour commence.",aborted:"Le convoi repart sans avoir accompli son objectif.",testCrew:"L'équipe est fictive et réservée à ce test. Aucun PNJ réel n'est modifié.",outcomeWin:"L'objectif est atteint et le groupe a pu revenir.",outcomePartial:"Vous rentrez, mais avec une partie seulement de l'objectif ou des compagnons abandonnés.",outcomeFail:"La mission n'a pas atteint son objectif.",outcomeDisaster:"Le bilan humain est catastrophique malgré les décisions prises.",emptyCase:"Le paysage se découvre, mais aucun nouvel incident ne survient.",noChoices:"Aucun choix disponible.",debugDifficulty:"Difficulté",eventCount:"Aléas rencontrés",currentPhase:"Phase actuelle",stay:"En attente",needUnloading:"Vous devez d'abord déposer les blessés ramenés au camion.",returnChoice:"Le retour fait partie de l'aventure. La livraison ne suffit pas.",homeHint:"La case dorée représente le camion. Le joueur doit revenir sur cette case pour terminer."
        },
        en: {menu:"TEST",title:"Expedition test lab",notice:"Independent prototype: no changes to saves, real NPCs, tokens or game time.",select:"Choose a mission",modeHex:"Hex exploration",modeRoad:"Animated convoy",start:"Start an expedition",newRun:"New mission",close:"Close",back:"Back to missions",showLocked:"Show unavailable choices",showLockedHelp:"Unavailable choices stay hidden by default so they cannot reveal secrets.",rondeHarvest:"Ronde harvest",salvageSweep:"Old-World ruins salvage",huntingParty:"Hunting party",scoutRecon:"Reconnaissance",merchantCaravan:"Merchant caravan",supplyRun:"Supply convoy",aidConvoy:"Aid convoy",burnerTribute:"Burner convoy",low:"Easy",medium:"Normal",high:"Hard",extreme:"Extreme",risk:"Random difficulty",events:"Planned encounters",encounter:"Encounter",noEvent:"The team continues through a strangely quiet stretch of wasteland.",crew:"Crew",fit:"Fit",injured:"Seriously injured",waiting:"Left behind",safe:"At truck",dead:"Dead",player:"You",members:"members",loot:"Resources",stress:"Stress",hour:"Time elapsed",steps:"Hexes visited",objective:"Objective",cargo:"Cargo",vehicle:"Truck condition",phase:"Journey",outbound:"Outbound",delivery:"Destination",return:"Return",completed:"Mission complete",failed:"Mission failed",partial:"Partial return",disaster:"Disaster",notReal:"Simulation only: changes never affect your save.",hexGuide:"Move by clicking an adjacent hex or a direction. Unexplored hexes conceal encounters. You must return to the truck to leave.",home:"Truck / start",northWest:"North-west",northEast:"North-east",west:"West",east:"East",southWest:"South-west",southEast:"South-east",move:"Move",returnTruck:"Finish expedition at the truck",leaveEarly:"Return with what you have",mustTruck:"You must walk back to the truck at the starting hex before ending the mission.",abandon:"Leave {name} here",rescue:"Pick up {name}",unload:"Set down the injured at the truck",escorts:"{injured} injured companions require {injured} fit escorts; only {fit} are available. Someone must stay behind.",roadGuide:"The truck moves through calm sections. When danger appears it stops for a decision. Reaching the destination is not enough: you must return.",continue:"Continue the journey",deliver:"Complete the objective at destination",turnBack:"Turn back — abandon the objective",driveHome:"Return to the Bastion",driveNote:"The engine rumbles as ruined roads slide past the windows.",returnWithLosses:"The cargo has been delivered, but the journey home can still be disastrous.",confirm:"Test run finished",result:"Expedition report",objectiveDone:"Objective achieved",objectiveNotDone:"Objective abandoned",returnDone:"Returned",returnMissing:"Unable to return",salary:"Illustrative reward",noPayment:"No real tokens are awarded.",choiceAvailable:"Choice unlocked",requires:"Requires {skill} ≥ {level}",choiceTip:"The choice reveals information only after you click it.",skillSuccess:"Your skill makes the difference.",incapacitated:"The crew is overwhelmed. Rescuers eventually recover the player; this test run ends here.",info:"Observation",mycology:"Mycology",survival:"Survival",instinct:"Instinct",navigation:"Navigation",mechanics:"Mechanics",medicine:"Medicine",combat:"Combat",appraisal:"Appraisal",scavenging:"Scavenging",empathy:"Empathy",agility:"Agility",persuasion:"Persuasion",stealth:"Stealth",preservation:"Preservation",willpower:"Willpower",
            rFieldTitle:"A field of Rondes",rField:"The white layer trembles across the roots. Nearby Rondes sway in still air; the cutters hesitate between harvesting quickly and understanding the vibration.",rMangeTitle:"The Mange-Douce",rMange:"A strangely reassuring scent drifts through the bushes. One worker slows down, eyes fixed on a pale mass ahead.",rWarTitle:"War among the living",rWar:"Insects struggle with tendrils of mycelium farther ahead. Branches crack. No one knows if the team has been spotted.",sRuinsTitle:"An Old-World door",sRuins:"A wall remains standing. Behind a warped door, shelves and a silent machine wait in darkness.",sCacheTitle:"Buried supplies",sCache:"Crates lie pinned under metal sheets. One companion wants to lift them while another searches for a gap.",sTrapTitle:"Marks in the dust",sTrap:"Fresh tracks cross those of the team. A sharp sound comes from a side passage.",hTrailTitle:"A fresh trail",hTrail:"Tracks cross the shrubs in several directions; no approach offers a clear view.",hPreyTitle:"Shapes under the ash",hPrey:"Insects move behind a line of rocks. The hunters could approach, wait or leave them alone.",xQuietTitle:"An empty shelter",xQuiet:"A recently extinguished fire lies under a ruined canopy. Nobody speaks; not every footprint is old.",xTravelersTitle:"Travellers ahead",xTravelers:"A small group appears beyond the rocks. One of them raises a hand without approaching.",cBlockTitle:"Broken road",cBlock:"The driver brakes. Asphalt vanishes ahead. A path climbs right; to the left a track disappears into pale filaments.",cCrochTitle:"Crocheuses closing in",cCroch:"A vibration passes through the chassis. Crocheuses are moving between vehicle wrecks alongside the truck.",cBanditsTitle:"Improvised barricade",cBandits:"Figures have dragged sheets of metal across the road. One waves a lantern; another remains back with a weapon.",cExplosionTitle:"Ronde explosion",cExplosion:"The verge erupts in a white cloud. The engine coughs as dust covers the windshield.",cEngineTitle:"Engine trouble",cEngine:"Something bangs under the hood. Repair, detour or a dangerous push forward are all possibilities.",cTravelersTitle:"Unexpected stop",cTravelers:"Two travellers are sheltering by the road. They offer information in exchange for help, but conceal their belongings.",observe:"Study the tracks closely.",sense:"Trust your instinct and halt the group.",collect:"Gather what can be recovered.",quiet:"Slip carefully around the danger.",fight:"Protect the crew and drive the threat back.",retreat:"Withdraw rather than take a risk.",negotiate:"Talk and try to reach an agreement.",help:"Help the strangers despite the delay.",repair:"Inspect the obstacle and attempt a repair.",detour:"Take the longer route.",rush:"Push on and risk a nasty surprise.",salvage:"Search the wreckage quickly.",care:"Stabilise an injured companion first.",scout:"Scout the surroundings before proceeding.",preserve:"Protect the supplies and cargo.",found:"You find useful resources.",safeInfo:"You spot a safer approach and warn the others.",hurt:"A companion is badly hurt.",death:"A companion does not rise after the danger passes.",quietResult:"You pull back safely, but lose an opportunity.",stressResult:"Tension rises among the crew.",roadDamaged:"The truck suffers damage.",cargoLost:"Part of the cargo is lost.",aidResult:"Your choice helps strangers at the cost of time.",noCarrier:"There are not enough escorts to move.",stranded:"Companions are still stranded away from the truck. You may go back or finish without them.",returnFinish:"Leave the missing companions behind",bringHome:"Everyone has returned to the truck.",missionIntro:"A new test expedition begins with a generated route and encounters.",rollInfo:"A random difficulty is drawn each time you start.",demoMember:"Companion {n}",onMap:"On the map",needObjective:"Explore and gather at least one resource before returning.",delivered:"Cargo delivered. The return journey begins.",aborted:"The convoy turned back before completing its objective.",testCrew:"The sample crew is fictional and does not modify real NPCs.",outcomeWin:"The objective is complete and the team has returned.",outcomePartial:"You came back with only part of the goal, or left companions behind.",outcomeFail:"The objective was never completed.",outcomeDisaster:"The expedition ended in serious human losses.",emptyCase:"Nothing disturbs this section of the trail.",noChoices:"No choices available.",debugDifficulty:"Difficulty",eventCount:"Encounters seen",currentPhase:"Current phase",stay:"Waiting",needUnloading:"Unload injured crew before proceeding.",returnChoice:"The return journey matters as much as delivery.",homeHint:"The gold hex is the truck. You must come back here to finish."},
        es: {menu:"TEST",title:"Laboratorio de expediciones",notice:"Prototipo independiente: no altera partidas, PNJ, fichas ni tiempo.",select:"Elegir misión",modeHex:"Exploración hexagonal",modeRoad:"Convoy animado",start:"Iniciar expedición",newRun:"Nueva misión",close:"Cerrar",back:"Volver a misiones",showLocked:"Mostrar opciones inaccesibles",showLockedHelp:"Por defecto, las opciones inaccesibles quedan ocultas.",low:"Fácil",medium:"Normal",high:"Difícil",extreme:"Extrema",risk:"Dificultad aleatoria",events:"Incidentes previstos",crew:"Equipo",fit:"Sano",injured:"Herido grave",waiting:"Abandonado temporalmente",safe:"En el camión",dead:"Muerto",player:"Tú",loot:"Recursos",stress:"Estrés",hour:"Tiempo transcurrido",objective:"Objetivo",cargo:"Carga",vehicle:"Estado del camión",outbound:"Ida",delivery:"Destino",return:"Regreso",completed:"Misión terminada",failed:"Misión fallida",disaster:"Catástrofe",hexGuide:"Explora las casillas vecinas. Vuelve al camión para terminar.",home:"Camión",continue:"Continuar ruta",deliver:"Realizar la entrega",turnBack:"Dar media vuelta — misión fallida",returnTruck:"Terminar en el camión",abandon:"Dejar a {name} aquí",rescue:"Recoger a {name}",unload:"Dejar los heridos en el camión",roadGuide:"El camión avanza entre incidentes. Hay que volver tras la entrega.",result:"Informe de expedición",notReal:"Solo una simulación.",noPayment:"No se otorgan fichas reales.",requires:"Requiere {skill} ≥ {level}",rondeHarvest:"Recolección de Rondes",salvageSweep:"Búsqueda en las ruinas",huntingParty:"Caza",scoutRecon:"Reconocimiento",merchantCaravan:"Caravana comercial",supplyRun:"Convoy de suministros",aidConvoy:"Convoy de ayuda",burnerTribute:"Convoy de los Quemadores",rFieldTitle:"Campo de Rondes",rField:"Las Rondes tiemblan en el aire quieto. Los recolectores vacilan.",sRuinsTitle:"Puerta del mundo antiguo",sRuins:"Los estantes esperan tras una puerta deformada.",cBlockTitle:"Carretera cortada",cBlock:"El conductor frena: la carretera se derrumbó.",found:"Encuentran recursos útiles.",hurt:"Un compañero resulta gravemente herido.",death:"Un compañero muere.",observe:"Examinar las huellas.",sense:"Confiar en el instinto.",collect:"Recoger materiales.",quiet:"Rodear la zona.",fight:"Proteger al equipo.",retreat:"Retirarse con cautela.",negotiate:"Negociar.",help:"Ayudar a los desconocidos.",repair:"Reparar el obstáculo.",detour:"Tomar un desvío.",rush:"Avanzar deprisa.",salvage:"Buscar entre los restos.",care:"Atender a un herido.",scout:"Reconocer la zona.",preserve:"Proteger las provisiones.",missionIntro:"Comienza una nueva misión de prueba.",noCarrier:"Faltan personas sanas para transportar a todos los heridos.",returnFinish:"Volver sin los compañeros abandonados",bringHome:"Todos han vuelto al camión.",delivered:"Entrega completada. Comienza el regreso."},
        hu: {menu:"TESZT",title:"Expedíciós tesztlabor",notice:"Független próba: nem módosítja a mentéseket, a valódi NPC-ket, a zsetonokat vagy az időt.",select:"Küldetés választása",modeHex:"Hatszögű felfedezés",modeRoad:"Mozgó konvoj",start:"Expedíció indítása",newRun:"Új küldetés",close:"Bezárás",back:"Vissza a küldetésekhez",showLocked:"Nem elérhető választások mutatása",showLockedHelp:"Az elérhetetlen választások alapból rejtve vannak.",low:"Könnyű",medium:"Normál",high:"Nehéz",extreme:"Szélsőséges",risk:"Véletlen nehézség",events:"Tervezett események",crew:"Csapat",fit:"Ép",injured:"Súlyosan sérült",waiting:"Ideiglenesen hátrahagyva",safe:"A teherautónál",dead:"Halott",player:"Te",loot:"Készletek",stress:"Stressz",hour:"Eltelt idő",objective:"Cél",cargo:"Rakomány",vehicle:"A teherautó állapota",outbound:"Odaút",delivery:"Célállomás",return:"Visszaút",completed:"Küldetés vége",failed:"Sikertelen küldetés",disaster:"Katasztrófa",hexGuide:"Fedezd fel a szomszédos mezőket. A befejezéshez térj vissza a teherautóhoz.",home:"Teherautó",continue:"Út folytatása",deliver:"Szállítmány átadása",turnBack:"Visszafordulás — sikertelen küldetés",returnTruck:"Befejezés a teherautónál",abandon:"{name} hátrahagyása",rescue:"{name} felvétele",unload:"Sérültek hátrahagyása a teherautónál",roadGuide:"A jármű halad az események között. A kézbesítés után vissza is kell térni.",result:"Expedíciós jelentés",notReal:"Csak szimuláció.",noPayment:"Nem jár valódi zseton.",requires:"Szükséges: {skill} ≥ {level}",rondeHarvest:"Ronde-gyűjtés",salvageSweep:"Romkutatás",huntingParty:"Vadászat",scoutRecon:"Felderítés",merchantCaravan:"Kereskedőkaraván",supplyRun:"Ellátmánykonvoj",aidConvoy:"Segélykonvoj",burnerTribute:"Égetők konvoja",rFieldTitle:"Ronde-mező",rField:"A Rondék remegnek a szélcsendben. A gyűjtők bizonytalanok.",sRuinsTitle:"Az óvilág ajtaja",sRuins:"Polcok rejtőznek egy elgörbült ajtó mögött.",cBlockTitle:"Lezárt út",cBlock:"A sofőr fékez: az út beszakadt.",found:"Hasznos készleteket találtok.",hurt:"Egy társ súlyosan megsérül.",death:"Egy társ meghal.",observe:"Nyomok alapos vizsgálata.",sense:"Bízz a megérzésedben.",collect:"Gyűjts anyagokat.",quiet:"Kerüld meg a veszélyt.",fight:"Védd meg a csapatot.",retreat:"Óvatos visszavonulás.",negotiate:"Tárgyalás.",help:"Segíts az idegeneknek.",repair:"Próbáld megjavítani.",detour:"Kerülőút választása.",rush:"Siess tovább.",salvage:"Kutass a romok közt.",care:"Lásd el a sebesültet.",scout:"Derítsd fel a környéket.",preserve:"Védd a készleteket.",missionIntro:"Új tesztküldetés kezdődik.",noCarrier:"Nincs elég egészséges segítő a sérültek mozgatásához.",returnFinish:"Visszatérés a hátrahagyott társak nélkül",bringHome:"Mindenki visszatért a teherautóhoz.",delivered:"A szállítmányt átadták. Kezdődik a visszaút."}
    };
    /* Full localized additions for the experimental narrative UI. */
    Object.assign(COPY.es, {
        encounter:"Encuentro",noEvent:"La marcha continúa sin incidentes. El Zumbido se aleja tras las rocas.",members:"miembros",steps:"Casillas visitadas",phase:"Trayecto",partial:"Regreso parcial",
        northWest:"Noroeste",northEast:"Noreste",west:"Oeste",east:"Este",southWest:"Suroeste",southEast:"Sureste",move:"Moverse",leaveEarly:"Volver con lo recogido",mustTruck:"Debes regresar a la casilla del camión para terminar.",
        escorts:"Los {injured} heridos necesitan {injured} acompañantes sanos, pero solo hay {fit}. Debes dejar a alguien aquí antes de avanzar.",driveHome:"Regresar al Bastión",driveNote:"El motor retumba mientras el camino desfila al otro lado de las ventanillas.",returnWithLosses:"La entrega se completó, pero el regreso todavía puede ser desastroso.",confirm:"Fin de la prueba",objectiveDone:"Objetivo cumplido",objectiveNotDone:"Objetivo abandonado",returnDone:"De vuelta",returnMissing:"No se pudo regresar",salary:"Recompensa orientativa",choiceAvailable:"Opción desbloqueada",choiceTip:"La información aparece solo cuando eliges esta opción.",skillSuccess:"Tu habilidad te permite actuar con precisión.",incapacitated:"La situación supera al equipo. Los rescatadores recuperan al jugador más tarde; la prueba termina aquí.",
        observation:"Observación",info:"Observación",mycology:"Micología",survival:"Supervivencia",instinct:"Instinto",navigation:"Orientación",mechanics:"Mecánica",medicine:"Medicina",combat:"Combate",appraisal:"Tasación",scavenging:"Recuperación",empathy:"Empatía",agility:"Agilidad",persuasion:"Persuasión",stealth:"Discreción",preservation:"Conservación",willpower:"Voluntad",
        rMangeTitle:"La Mange-Douce",rMange:"Un olor casi reconfortante flota entre los arbustos. Un recolector se detiene, hipnotizado por una masa pálida. Alguien pide seguir adelante.",rWarTitle:"La guerra de los vivos",rWar:"Insectos y filamentos de micelio se enfrentan entre los árboles. Crujen las ramas. Nadie sabe si el grupo ha sido descubierto.",
        sCacheTitle:"El depósito enterrado",sCache:"Varias cajas están atrapadas bajo placas de metal. Un compañero propone levantarlas mientras otro busca una abertura.",sTrapTitle:"Huellas en el polvo",sTrap:"Sobre el hormigón, unas marcas recientes cruzan las del equipo. Un ruido seco llega de una galería lateral.",
        hTrailTitle:"Un rastro reciente",hTrail:"Surcos recientes atraviesan los arbustos. Los cazadores reconocen varios caminos, pero ninguno ofrece buena visibilidad.",hPreyTitle:"Sombras bajo la ceniza",hPrey:"Varios insectos se desplazan tras unas rocas. El grupo puede acercarse, esperar o dejar escapar a sus presas.",
        xQuietTitle:"Un refugio silencioso",xQuiet:"Bajo un techo derrumbado, un fuego parece haberse apagado hace poco. Nadie habla; las huellas no son todas antiguas.",xTravelersTitle:"Viajeros a lo lejos",xTravelers:"Un pequeño grupo aparece detrás de las rocas. Una figura levanta la mano sin acercarse más.",
        cCrochTitle:"Las Crocheuses se acercan",cCroch:"Una vibración recorre el chasis. Entre dos vehículos abandonados, unas Crocheuses avanzan en paralelo al camión.",cBanditsTitle:"Un control improvisado",cBandits:"Varias figuras han colocado chapas atravesadas en la pista. Una agita una linterna; otra espera atrás con un arma.",cExplosionTitle:"Explosión de Rondes",cExplosion:"El arcén estalla en una nube blanca. El motor tose y el conductor maldice mientras el parabrisas se cubre de polvo.",
        cEngineTitle:"El motor protesta",cEngine:"Algo golpea bajo el capó. Se puede reparar, dar un rodeo o forzar el paso antes de que caiga la noche.",cTravelersTitle:"Una parada inesperada",cTravelers:"Dos viajeros esperan junto a un refugio. Ofrecen información a cambio de ayuda, pero ocultan sus pertenencias.",
        safeInfo:"Al estudiar la escena, encuentras una ruta más segura y avisas a los demás.",quietResult:"El grupo se retira sin incidentes, pero pierde una oportunidad.",stressResult:"Aumenta la tensión. El equipo continúa más nervioso.",roadDamaged:"El camión ha sufrido daños.",cargoLost:"Se ha perdido parte de la carga.",aidResult:"Tu decisión ha ayudado a unos desconocidos, pero ha costado tiempo.",stranded:"Quedan compañeros lejos del camión. Puedes volver a buscarlos o terminar la prueba sin ellos.",
        rollInfo:"Cada nueva misión sortea su dificultad: fácil, normal, difícil o extrema.",demoMember:"Compañero {n}",onMap:"De camino",needObjective:"Explora y reúne al menos un recurso antes de volver.",aborted:"El convoy da media vuelta sin cumplir el objetivo.",testCrew:"El equipo de prueba es ficticio: no altera ningún PNJ real.",outcomeWin:"Se alcanzó el objetivo y el equipo pudo volver.",outcomePartial:"Has vuelto con solo una parte del objetivo o dejando compañeros atrás.",outcomeFail:"La misión no alcanzó su objetivo.",outcomeDisaster:"El balance humano de la expedición es catastrófico.",emptyCase:"Nada perturba este tramo del camino.",noChoices:"No hay opciones disponibles.",debugDifficulty:"Dificultad",eventCount:"Encuentros",currentPhase:"Fase actual",stay:"Esperando",needUnloading:"Primero debes dejar a los heridos en el camión.",returnChoice:"El regreso también forma parte de la aventura. Entregar no es suficiente.",homeHint:"El hexágono dorado es el camión. Debes regresar a él para terminar."
    });
    Object.assign(COPY.hu, {
        encounter:"Találkozás",noEvent:"A csapat esemény nélkül halad tovább. A Zúgás lassan elhalkul a kövek mögött.",members:"tag",steps:"Felderített mezők",phase:"Útszakasz",partial:"Részleges visszatérés",
        northWest:"Északnyugat",northEast:"Északkelet",west:"Nyugat",east:"Kelet",southWest:"Délnyugat",southEast:"Délkelet",move:"Lépés",leaveEarly:"Visszatérés a zsákmánnyal",mustTruck:"A befejezéshez vissza kell jutnod a kezdőmezőn álló teherautóhoz.",
        escorts:"A {injured} sérültnek {injured} egészséges kísérőre van szüksége, de csak {fit} áll rendelkezésre. Valakit hátra kell hagyni.",driveHome:"Vissza a Bástyába",driveNote:"A motor zúg, a romos út elsuhan az ablakok mögött.",returnWithLosses:"A szállítmány megérkezett, de a visszaút még katasztrofális lehet.",confirm:"A próba véget ért",objectiveDone:"Cél teljesítve",objectiveNotDone:"Cél feladva",returnDone:"Visszatért",returnMissing:"Nem sikerült visszatérni",salary:"Tájékoztató jutalom",choiceAvailable:"Feloldott választás",choiceTip:"Az információ csak a választás után derül ki.",skillSuccess:"A tudásodnak köszönhetően pontosan cselekszel.",incapacitated:"A csapat nem tud megbirkózni a helyzettel. A játékost később mentők találják meg; a próba itt véget ér.",
        observation:"Megfigyelés",info:"Megfigyelés",mycology:"Mikológia",survival:"Túlélés",instinct:"Ösztön",navigation:"Tájékozódás",mechanics:"Mechanika",medicine:"Orvoslás",combat:"Harc",appraisal:"Értékbecslés",scavenging:"Guberálás",empathy:"Empátia",agility:"Ügyesség",persuasion:"Meggyőzés",stealth:"Lopakodás",preservation:"Tartósítás",willpower:"Akaraterő",
        rMangeTitle:"A Mange-Douce",rMange:"Szokatlanul megnyugtató illat száll a bokrok között. Egy gyűjtő lelassít, tekintete egy sápadt tömegre tapad. Valaki továbbindulást sürget.",rWarTitle:"Az élők háborúja",rWar:"Rovarok és micéliumszálak küzdenek a fák között. Ágak ropognak. Senki sem tudja, észrevették-e a csapatot.",
        sCacheTitle:"A betemetett raktár",sCache:"Ládák rekedtek a fémlapok alatt. Az egyik társ felemelné őket, a másik rést keres.",sTrapTitle:"Nyomok a porban",sTrap:"Friss lábnyomok keresztezik a csapat nyomait. A mellékfolyosóról éles nesz hallatszik.",
        hTrailTitle:"Friss csapás",hTrail:"Nyomok vezetnek keresztül a bozótban. Több irány lehetséges, de egyikből sem látni messzire.",hPreyTitle:"Árnyak a hamu alatt",hPrey:"Rovarok mozognak egy sziklasor mögött. A vadászok közeledhetnek, várhatnak vagy hagyhatják őket elmenni.",
        xQuietTitle:"Néma menedék",xQuiet:"Egy összedőlt tető alatt nemrég kihunyt tűz maradványa látható. Senki sem beszél; nem minden lábnyom régi.",xTravelersTitle:"Utazók a távolban",xTravelers:"Egy kisebb csapat tűnik fel a sziklák mögött. Egyikük felemeli a kezét, de nem lép közelebb.",
        cCrochTitle:"Közeledő Crocheuse-ok",cCroch:"Rezgés fut végig az alvázon. Az autóroncsok között Crocheuse-ok mozognak a teherautó mellett.",cBanditsTitle:"Rögtönzött útzár",cBandits:"Alakok fémlapokat húztak az útra. Egyikük lámpást lenget, másikuk fegyverrel áll hátrébb.",cExplosionTitle:"Ronde-robbanás",cExplosion:"Az út mentén fehér felhő csap fel. A motor köhög, a szélvédőt por borítja.",
        cEngineTitle:"A motor panaszkodik",cEngine:"Valami kopog a motorháztető alatt. Javítani, kerülni vagy sötétedés előtt erőltetni lehet az utat.",cTravelersTitle:"Váratlan megálló",cTravelers:"Két utazó várakozik egy menedék mellett. Segítségért cserébe információt kínálnak, de elrejtik a holmijukat.",
        safeInfo:"A terep vizsgálatával biztonságosabb utat találsz, és figyelmezteted a társakat.",quietResult:"A csapat baj nélkül visszahúzódik, de elszalaszt egy lehetőséget.",stressResult:"Nő a feszültség. A csapat idegesebben halad tovább.",roadDamaged:"A teherautó megsérült.",cargoLost:"A rakomány egy része elveszett.",aidResult:"Segítettél az idegeneknek, de ezzel időt vesztettél.",stranded:"Társak maradtak távol a teherautótól. Visszamehetsz értük, vagy nélkülük zárhatod le a próbát.",
        rollInfo:"Minden új küldetés véletlenszerűen választ könnyű, normál, nehéz vagy szélsőséges szintet.",demoMember:"Társ {n}",onMap:"Úton",needObjective:"Fedezz fel területet és szerezz legalább egy készletet a visszatérés előtt.",aborted:"A konvoj a cél teljesítése nélkül fordult vissza.",testCrew:"A próba csapata kitalált; a valódi NPC-k változatlanok maradnak.",outcomeWin:"A cél teljesült, és a csapat visszatért.",outcomePartial:"Csak a cél egy részével tértél vissza, vagy társakat hagytál hátra.",outcomeFail:"A küldetés nem érte el a célját.",outcomeDisaster:"Az expedíció súlyos emberveszteségekkel ért véget.",emptyCase:"Semmi sem zavarja meg az út ezen szakaszát.",noChoices:"Nincs elérhető választás.",debugDifficulty:"Nehézség",eventCount:"Találkozások",currentPhase:"Jelenlegi szakasz",stay:"Várakozás",needUnloading:"Előbb helyezd biztonságba a sérülteket a teherautónál.",returnChoice:"A visszaút is a kaland része. Az átadás önmagában nem elég.",homeHint:"Az aranyszínű hatszög jelzi a teherautót. Ide kell visszatérned a befejezéshez."
    });

    // Test-only logistics: a missed deadline is a partial logistical outcome, not a death.
    const logisticsCopy = {
        fr:{deliveryCargo360:"Cargaison livrée",deadline360:"Horaire limite",deliveryDue360:"Livraison prévue",returnDue360:"Retour prévu",late360:"En retard",onTime360:"Dans les temps",notDelivered360:"Aucune cargaison à remettre. Le groupe repart sans avoir rempli l’objectif.",human360:"Bilan humain (compagnons)",humanSummary360:"{fit} indemnes · {injured} blessés · {waiting} abandonnés · {dead} morts",material360:"Bilan matériel",materialFull360:"Objectif intégralement atteint",materialPartial360:"Objectif partiellement atteint",materialFailed360:"Objectif non atteint",safeDelay360:"La prudence prend du temps : vous poursuivez sans incident.",notReturned360:"Retour non accompli",returned360:"Retour accompli"},
        en:{deliveryCargo360:"Cargo delivered",deadline360:"Deadline",deliveryDue360:"Delivery due",returnDue360:"Return due",late360:"Late",onTime360:"On time",notDelivered360:"There is no cargo left to hand over. The crew turns back without completing its objective.",human360:"Human toll (companions)",humanSummary360:"{fit} unharmed · {injured} injured · {waiting} left behind · {dead} dead",material360:"Material result",materialFull360:"Objective fully achieved",materialPartial360:"Objective partially achieved",materialFailed360:"Objective not achieved",safeDelay360:"Caution takes time: you continue without incident.",notReturned360:"Return not completed",returned360:"Return completed"},
        es:{deliveryCargo360:"Carga entregada",deadline360:"Hora límite",deliveryDue360:"Entrega prevista",returnDue360:"Regreso previsto",late360:"Con retraso",onTime360:"A tiempo",notDelivered360:"No queda carga que entregar. El grupo regresa sin cumplir el objetivo.",human360:"Balance humano (compañeros)",humanSummary360:"{fit} ilesos · {injured} heridos · {waiting} abandonados · {dead} muertos",material360:"Balance material",materialFull360:"Objetivo cumplido por completo",materialPartial360:"Objetivo parcialmente cumplido",materialFailed360:"Objetivo incumplido",safeDelay360:"La prudencia lleva tiempo: continuáis sin incidentes.",notReturned360:"Regreso no completado",returned360:"Regreso completado"},
        hu:{deliveryCargo360:"Átadott rakomány",deadline360:"Határidő",deliveryDue360:"Átadás határideje",returnDue360:"Visszatérés határideje",late360:"Késés",onTime360:"Időben",notDelivered360:"Nem maradt átadható rakomány. A csapat a cél teljesítése nélkül fordul vissza.",human360:"A társak állapota",humanSummary360:"{fit} sértetlen · {injured} sérült · {waiting} hátrahagyott · {dead} halott",material360:"Anyagi eredmény",materialFull360:"A cél teljesült",materialPartial360:"A cél részben teljesült",materialFailed360:"A cél nem teljesült",safeDelay360:"Az óvatosság időbe kerül: esemény nélkül folytatjátok az utat.",notReturned360:"Nem tértetek vissza",returned360:"Sikeres visszatérés"}
    };
    for (const [lang,copy] of Object.entries(logisticsCopy)) Object.assign(COPY[lang],copy);
    const deadlineHelp = {
        fr:"Un retard entraîne un bilan partiel, même si la cargaison et l’équipe sont intactes. Les détours prudents coûtent du temps.",
        en:"A delay makes the overall result partial even if cargo and crew are intact. Cautious detours cost time.",
        es:"Un retraso implica un resultado parcial aunque la carga y el equipo estén intactos. Los desvíos prudentes cuestan tiempo.",
        hu:"A késés részleges eredményt jelent akkor is, ha a rakomány és a csapat sértetlen. Az óvatos kerülők időbe kerülnek."
    };
    for (const [lang,text] of Object.entries(deadlineHelp)) COPY[lang].deadlineHelp360=text;
    P.COPY = COPY;
    P.locale = () => (typeof setup.getLanguage === "function" && COPY[setup.getLanguage()]) ? setup.getLanguage() : "en";
    P.t = (key, params) => {
        const lang=P.locale(), values=params||{};
        return String(COPY[lang][key] || COPY.en[key] || key).replace(/\{(\w+)\}/g, (_m,p)=>String(values[p]===undefined?"":values[p]));
    };
    const MISSIONS = [
        {id:"rondeHarvest",mode:"hex",eventKeys:["rField","rMange","rWar","xQuiet","xTravelers"]},
        {id:"salvageSweep",mode:"hex",eventKeys:["sRuins","sCache","sTrap","xQuiet","xTravelers"]},
        {id:"huntingParty",mode:"hex",eventKeys:["hTrail","hPrey","rWar","xQuiet","xTravelers"]},
        {id:"scoutRecon",mode:"hex",eventKeys:["sTrap","xQuiet","xTravelers","rMange","rWar"]},
        {id:"merchantCaravan",mode:"road",eventKeys:["cBandits","cTravelers","cBlock","cEngine","cCroch"]},
        {id:"supplyRun",mode:"road",eventKeys:["cBlock","cEngine","cExplosion","cBandits","cCroch"]},
        {id:"aidConvoy",mode:"road",eventKeys:["cTravelers","cBlock","cCroch","cBandits","cEngine"]},
        {id:"burnerTribute",mode:"road",eventKeys:["cBandits","cCroch","cExplosion","cBlock","cEngine"]}
    ];
    const LEVELS=["low","medium","high","extreme"], QUOTAS=[[2,3],[3,5],[5,7],[7,9]];
    const HEX=[];
    for(let q=-3;q<=3;q++)for(let r=-3;r<=3;r++)if(Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))<=3)HEX.push({q,r,key:`${q},${r}`,distance:Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))});
    const DIRECTIONS=[[0,-1],[1,-1],[1,0],[0,1],[-1,1],[-1,0]];
    P.MISSIONS=MISSIONS;P.HEX=HEX;P.DIRECTIONS=DIRECTIONS;
    P.active=null;P.overlay=null;P._previousFocus=null;
    P.rand=(run)=>{run.seed=(Math.imul(run.seed,1664525)+1013904223)>>>0;return run.seed/4294967296;};
    P.pick=(run,list)=>list[Math.floor(P.rand(run)*list.length)];
    P.shuffle=(run,list)=>{for(let i=list.length-1;i>0;i--){const j=Math.floor(P.rand(run)*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;};
    P._seedCounter=0;
    P.newSeed=()=>{
        let seed=(Date.now()+(++P._seedCounter)*2654435761)>>>0;
        try{if(typeof window!=="undefined"&&window.crypto&&typeof window.crypto.getRandomValues==="function"){const a=new Uint32Array(1);window.crypto.getRandomValues(a);seed=a[0];}}catch(_ignored){}
        return seed||1;
    };
    P.start=(id,randomOverride)=>{
        const mission=MISSIONS.find(item=>item.id===id);
        if(!mission)return null;
        const seed=P.newSeed();
        const difficulty=Number.isInteger(randomOverride)?Math.max(0,Math.min(3,randomOverride)):Math.floor((seed/4294967296)*4);
        const run={balance366:1,missionId:id,mode:mission.mode,difficulty,quota:0,totalEvents:0,eventsSeen:0,seed,phase:"outbound",outboundEvents:0,returnEvents:0,position:{q:0,r:0},visited:["0,0"],eventMap:{},resolved:{},pending:null,notes:[],crew:Array.from({length:6},(_,i)=>({id:i,name:i===0?P.t("player"):P.t("demoMember",{n:i}),status:"fit",at:null})),cargo:100,vehicle:100,loot:0,stress:0,hours:0,delivered:false,ended:false,outcome:null,selection:id};
        const range=QUOTAS[difficulty];run.quota=range[0]+Math.floor(P.rand(run)*(range[1]-range[0]+1));
        if(mission.mode==="road" && difficulty===0) run.quota=3;
        if(mission.mode==="hex"){
            const rings=[1,2,3].map(dist=>P.shuffle(run,HEX.filter(h=>h.distance===dist)));
            const near=Math.min(3,Math.max(1,Math.ceil(run.quota*0.28)));
            const middle=Math.min(4,Math.max(1,Math.ceil(run.quota*0.45)));
            const far=run.quota-near-middle;
            const ordered=[...rings[0].slice(0,near),...rings[1].slice(0,middle),...rings[2].slice(0,Math.max(0,far))];
            P.shuffle(run,ordered);
            for(let i=0;i<ordered.length;i++)run.eventMap[ordered[i].key]=mission.eventKeys[i%mission.eventKeys.length];
        }else{
            run.outboundEvents=Math.max(1,Math.floor(run.quota/2));
            run.returnEvents=run.quota-run.outboundEvents;
            const allowance=[4,3.2,2.4,1.5][difficulty];
            run.deliveryDue=run.outboundEvents*(2+difficulty+allowance)+2;
            run.returnDue=run.deliveryDue+run.returnEvents*(2+difficulty+allowance);
            run.deliveredCargo=0;run.deliveryAt=null;run.returnAt=null;
            run.roadEvents=[];
            // Draw without replacement within each deck, including short routes.
            while(run.roadEvents.length<run.quota){
                const deck=P.shuffle(run,mission.eventKeys.slice());
                if(deck[0]===run.roadEvents.at(-1)&&deck.length>1)[deck[0],deck[1]]=[deck[1],deck[0]];
                run.roadEvents.push(...deck.slice(0,run.quota-run.roadEvents.length));
            }
        }
        P.active=run;
        return run;
    };
    P.skill=(id)=>{
        try{if(setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue==="function") return Math.max(0,Math.floor(Number(setup.CharacterCreation.effectiveSkillValue(id))||0));}
        catch(_err){}return 0;
    };
    P.showUnavailable=()=>typeof settings!=="undefined"&&!!settings.soupirShowUnavailableChoices;
    P.makeEvent=(key)=>{
        const road=key[0]==="c";
        let choices;
        if(key==="rField")choices=[{id:"sense",skill:"instinct",level:2,effect:"safe"},{id:"observe",skill:"mycology",level:3,effect:"loot"},{id:"collect",effect:"loot",risk:0.35},{id:"retreat",effect:"safe"}];
        else if(key==="rMange")choices=[{id:"sense",skill:"instinct",level:3,effect:"safe"},{id:"observe",skill:"observation",level:3,effect:"safe"},{id:"quiet",effect:"safe"},{id:"collect",effect:"loot",risk:0.6}];
        else if(key==="rWar"||key==="hPrey"||key==="cCroch")choices=[{id:"scout",skill:"survival",level:3,effect:"safe"},{id:"fight",skill:"combat",level:3,effect:"loot",risk:0.65},{id:"quiet",effect:"safe"},{id:"rush",effect:"danger",risk:0.85}];
        else if(key==="sRuins"||key==="sCache"||key==="sTrap")choices=[{id:"observe",skill:"appraisal",level:2,effect:"loot"},{id:"salvage",skill:"scavenging",level:2,effect:"loot"},{id:"collect",effect:"loot",risk:0.4},{id:"retreat",effect:"safe"}];
        else if(key==="cBlock"||key==="cEngine")choices=[{id:"repair",skill:"mechanics",level:3,effect:"repair"},{id:"scout",skill:"navigation",level:2,effect:"safe"},{id:"detour",effect:"safe",hours:2},{id:"rush",effect:"danger",risk:0.6}];
        else if(key==="cBandits"||key==="cTravelers"||key==="xTravelers")choices=[{id:"negotiate",skill:"persuasion",level:2,effect:"help"},{id:"observe",skill:"observation",level:3,effect:"safe"},{id:"help",effect:"help",risk:0.15},{id:"quiet",effect:"safe"}];
        else if(key==="cExplosion")choices=[{id:"preserve",skill:"preservation",level:3,effect:"safe"},{id:"repair",skill:"mechanics",level:2,effect:"repair"},{id:"detour",effect:"safe",hours:2},{id:"rush",effect:"danger",risk:0.75}];
        else choices=[{id:"scout",skill:"survival",level:2,effect:"safe"},{id:"observe",skill:"observation",level:3,effect:"loot"},{id:"collect",effect:"loot",risk:0.3},{id:"retreat",effect:"safe"}];
        // Difficult missions demand more expertise; narrative text stays common.
        const difficulty=P.active?P.active.difficulty:0;
        choices.forEach(choice=>{if(choice.skill)choice.level=Math.min(5,choice.level+Math.floor(difficulty/2));});
        return {key,road,choices};
    };
    P.available=(choice)=>!choice.skill||P.skill(choice.skill)>=choice.level;
    P.resolve=(choiceId)=>{
        const r=P.active;if(!r||!r.pending||r.ended)return false;
        const choice=r.pending.choices.find(c=>c.id===choiceId);
        if(!choice||!P.available(choice))return false;
        const effect=choice.effect;let message="";
        const dangerBase=Math.max(.02,Math.min(0.9,0.05+r.difficulty*0.115+(choice.risk||0)-(r.balance365&&choice.skill?0.035*P.skill(choice.skill):0)));
        const dangerous=P.rand(r)<dangerBase;
        if(effect==="loot"){
            r.loot+=dangerous?1:2;
            message=P.t("found");
            if(dangerous){message+=" "+P.harm(r);}
        }else if(effect==="danger"){
            r.stress=Math.min(100,r.stress+8+r.difficulty*4);
            message=P.t("stressResult");
            if(dangerous)message+=" "+P.harm(r);
        }else if(effect==="repair"){
            r.vehicle=Math.min(100,r.vehicle+12);
            r.hours+=1;
            message=P.t("skillSuccess");
        }else if(effect==="help"){
            r.hours+=1;r.stress=Math.min(100,r.stress+3);
            message=P.t("aidResult");
            if(dangerous&&r.mode==="road"&&!r.delivered&&(!r.balance366||r.missionId!=="burnerTribute"))r.cargo=Math.max(0,r.cargo-10);
        }else{
            r.hours+=1+(choice.hours||0)+(r.mode==="road"&&!choice.skill?1:0);
            message=P.t(r.mode==="road"&&!choice.skill?"safeDelay360":"safeInfo");
        }
        if(r.mode==="road"&&dangerous&&effect!=="repair"&&effect!=="safe"){
            r.vehicle=Math.max(0,r.vehicle-(8+r.difficulty*4));
            if(!r.delivered&&(!r.balance366||r.missionId!=="burnerTribute"))r.cargo=Math.max(0,r.cargo-(4+r.difficulty*3));
            message+=" "+P.t("roadDamaged");
        }
        r.pending=null;r.notes.unshift(message);
        if(r.crew.slice(1).every(c=>c.status==="dead")){
            r.ended=true;r.outcome="disaster";r.notes.unshift(P.t("incapacitated"));
        }else if(r.mode==="road"&&r.vehicle<=0){r.ended=true;r.outcome="failed";r.notes.unshift(P.t("roadDamaged"));}
        P.render();return true;
    };
    P.harm=(r)=>{
        const candidates=r.crew.slice(1).filter(c=>c.status==="fit"||c.status==="injured");
        if(!candidates.length){r.stress=Math.min(100,r.stress+16);return P.t("stressResult");}
        const victim=P.pick(r,candidates);
        const lethal=r.balance365?(victim.status==="injured"?P.rand(r)<[.22,.30,.40,.50][r.difficulty]:r.difficulty>=2&&P.rand(r)<[0,0,.035,.075][r.difficulty]):victim.status==="injured"||(r.difficulty===3&&P.rand(r)<0.16);
        if(lethal){
            victim.status="dead";victim.at=null;r.stress=Math.min(100,r.stress+24);return P.t("death");
        }
        victim.status="injured";victim.at=r.mode==="hex"?`${r.position.q},${r.position.r}`:null;
        r.stress=Math.min(100,r.stress+13);return P.t("hurt");
    };
    P.move=(dq,dr)=>{
        const r=P.active;if(!r||r.mode!=="hex"||r.pending||r.ended)return false;
        const q=r.position.q+dq, rr=r.position.r+dr, next=HEX.find(h=>h.q===q&&h.r===rr);
        if(!next)return false;
        const localInjured=r.crew.filter(c=>c.status==="injured");
        const fit=r.crew.filter(c=>c.status==="fit").length;
        if(localInjured.length>fit){r.notes.unshift(P.t("noCarrier"));P.render();return false;}
        r.position={q,r:rr};r.hours+=0.6+0.2*r.difficulty;
        if(!r.visited.includes(next.key))r.visited.push(next.key);
        for(const wounded of localInjured)wounded.at=next.key;
        if(next.key==="0,0"){
            // Wounded companions can be unloaded for another rescue trip.
            r.notes.unshift(P.t("homeHint"));
        }
        if(r.eventMap[next.key]&&!r.resolved[next.key]){
            r.resolved[next.key]=true;r.eventsSeen+=1;r.pending=P.makeEvent(r.eventMap[next.key]);
        }else r.notes.unshift(P.t("emptyCase"));
        P.render();return true;
    };
    P.leave=(id)=>{
        const r=P.active;if(!r||r.mode!=="hex"||r.ended)return false;
        const c=r.crew.find(p=>p.id===id);if(!c||c.status!=="injured"||r.pending)return false;
        c.status="waiting";c.at=`${r.position.q},${r.position.r}`;
        r.stress=Math.min(100,r.stress+4);P.render();return true;
    };
    P.pickup=(id)=>{
        const r=P.active;if(!r||r.mode!=="hex"||r.ended)return false;
        const c=r.crew.find(p=>p.id===id),at=`${r.position.q},${r.position.r}`;
        if(!c||c.status!=="waiting"||c.at!==at||r.pending)return false;
        if(r.crew.filter(p=>p.status==="fit").length <= r.crew.filter(p=>p.status==="injured").length) return false;
        c.status="injured";P.render();return true;
    };
    P.unload=()=>{
        const r=P.active;if(!r||r.mode!=="hex"||r.ended||r.pending||r.position.q!==0||r.position.r!==0)return false;
        let count=0;r.crew.forEach(c=>{if(c.status==="injured"){c.status="safe";c.at=null;count++;}});
        if(count)P.render();return count>0;
    };
    P.endHex=(leaveOthers=false)=>{
        const r=P.active;if(!r||r.mode!=="hex"||r.ended||r.pending||r.position.q!==0||r.position.r!==0)return false;
        const waiting=r.crew.some(c=>c.status==="waiting");
        if(waiting&&!leaveOthers)return false;
        r.ended=true;r.phase="completed";
        const deaths=r.crew.filter(c=>c.status==="dead").length;
        r.outcome=deaths>=4?"disaster":r.loot===0?"failed":waiting?"partial":"completed";
        P.render();return true;
    };
    P.humanToll=r=>{
        const crew=r.crew.slice(1);
        return {fit:crew.filter(c=>c.status==="fit").length,injured:crew.filter(c=>c.status==="injured"||c.status==="safe").length,waiting:crew.filter(c=>c.status==="waiting").length,dead:crew.filter(c=>c.status==="dead").length};
    };
    P.roadMaterial=r=>!r.delivered?"failed":r.deliveredCargo<(r.balance366?(P.contractTarget366?.(r)??100):100)?"partial":"full";
    P.roadOutcome=r=>{
        const human=P.humanToll(r),material=P.roadMaterial(r);
        if(human.dead>=3)return "disaster";
        if(material==="failed")return "failed";
        return material==="partial"||human.dead||human.waiting||human.injured||r.deliveryAt>r.deliveryDue||r.returnAt>r.returnDue?"partial":"completed";
    };
    P.appendReport360=(section,r)=>{
        const human=P.humanToll(r);
        const material=r.mode==="road"?P.roadMaterial(r):r.materialResult||"failed";
        const label=material==="full"?"materialFull360":material==="partial"?"materialPartial360":"materialFailed360";
        section.append(P.el("h4","",P.t("material360")),P.el("p","",P.t(label)),P.el("h4","",P.t("human360")),P.el("p","",P.t("humanSummary360",human)));
        section.append(P.el("p","",P.t(r.phase==="completed"?"returned360":"notReturned360")));
        if(r.mode==="road"){
            section.append(P.el("p","",P.t("deliveryCargo360")+": "+r.deliveredCargo+" %"));
            if(r.delivered)section.append(P.el("p","",P.t("deliveryDue360")+": "+r.deliveryAt.toFixed(1)+" / "+r.deliveryDue.toFixed(1)+" h — "+P.t(r.deliveryAt>r.deliveryDue?"late360":"onTime360")));
            if(r.returnAt!==null)section.append(P.el("p","",P.t("returnDue360")+": "+r.returnAt.toFixed(1)+" / "+r.returnDue.toFixed(1)+" h — "+P.t(r.returnAt>r.returnDue?"late360":"onTime360")));
        }
    };
    P.nextRoad=()=>{
        const r=P.active;if(!r||r.mode!=="road"||r.pending||r.ended)return false;
        if(r.phase==="outbound"&&r.eventsSeen>=r.outboundEvents){r.phase="delivery";P.render();return true;}
        if(r.phase==="return"&&r.eventsSeen>=r.quota){r.ended=true;r.phase="completed";
            r.returnAt=r.hours;r.outcome=P.roadOutcome(r);
            P.render();return true;}
        if(r.phase!=="outbound"&&r.phase!=="return")return false;
        r.hours+=2+r.difficulty;
        r.pending=P.makeEvent(r.roadEvents[r.eventsSeen]);r.eventsSeen+=1;
        P.render();return true;
    };
    P.deliver=()=>{
        const r=P.active;if(!r||r.mode!=="road"||r.ended||r.pending||r.phase!=="delivery")return false;
        r.delivered=r.cargo>0;r.deliveredCargo=r.delivered?r.cargo:0;r.phase="return";r.hours+=2;r.deliveryAt=r.delivered?r.hours:null;r.notes.unshift(P.t(r.delivered?"delivered":"notDelivered360"));P.render();return true;
    };
    P.abort=()=>{
        const r=P.active;if(!r||r.mode!=="road"||r.ended||r.pending||r.phase!=="outbound")return false;
        if(r.balance365)r.aborted365=true;
        r.phase="return";r.delivered=false;
        /* No further outbound encounters: one final leg home can still fail. */
        r.quota=r.eventsSeen+Math.max(1,Math.min(2,r.returnEvents));
        r.roadEvents=r.roadEvents.slice(0,r.eventsSeen).concat(r.roadEvents.slice(r.outboundEvents,r.outboundEvents+(r.quota-r.eventsSeen)));
        r.notes.unshift(P.t("aborted"));P.render();return true;
    };
    P.el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=String(text);return e;};
    P.button=(text,handler,cls,disabled)=>{const b=P.el("button",cls||"central-action",text);b.type="button";b.disabled=!!disabled;b.addEventListener("click",handler);return b;};
    P.mountMenu=()=>{
        if(typeof document==="undefined"||typeof document.getElementById!=="function")return;
        document.getElementById("menu-item-expedition-test")?.remove();
    };
    P.mountTestSettings=()=>{
        if(typeof document==="undefined"||typeof document.querySelector!=="function")return;
        const body=document.querySelector("#ui-dialog-body"),anchor=body?.querySelector("#setting-label-soupirshowunavailablechoices");
        if(!anchor)return;
        const copy={fr:["Outils de test","Laboratoire des expéditions","Simulation indépendante, sans conséquence sur votre partie."],en:["Test tools","Expedition laboratory","Independent simulation; no effect on your save."],es:["Herramientas de prueba","Laboratorio de expediciones","Simulación independiente, sin consecuencias para tu partida."],hu:["Tesztelési eszközök","Expedíciós laboratórium","Független szimuláció, amely nem módosítja a mentést."]}[P.locale()];
        let section=body.querySelector("#soupir-expedition-test-settings");
        if(!section){section=P.el("details","soupir-expedition-test-settings");section.id="soupir-expedition-test-settings";body.append(section);}
        const active=!!setup.ExpeditionYard?.Field364?.current(),locked=!!setup.AgeGate?.requiresConfirmation?.();
        section.replaceChildren(P.el("summary","",copy[0]),P.el("p","",copy[2]),P.button(copy[1],()=>{
            if(setup.ExpeditionYard?.Field364?.current()||setup.AgeGate?.requiresConfirmation?.())return;
            if(typeof Dialog!=="undefined")Dialog.close();P.open();
        },"central-action",active||locked));
    };
    P.open=()=>{
        if(typeof document==="undefined"||!document.body)return;
        if(setup.AgeGate&&typeof setup.AgeGate.requiresConfirmation==="function"&&setup.AgeGate.requiresConfirmation())return;
        if(P.overlay){P.render();return;}
        P._previousFocus=document.activeElement;
        const overlay=P.el("div","expedition-test-overlay");overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-label",P.t("title"));
        overlay.addEventListener("click",e=>{if(e.target===overlay)P.close();});
        overlay.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();P.close();}if(e.key==="Tab"){const buttons=[...overlay.querySelectorAll("button:not(:disabled),input")];if(!buttons.length)return;const first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
        const panel=P.el("div","expedition-test-panel"),head=P.el("header","expedition-test-head"),brand=P.el("div","expedition-test-brand",P.t("title")),close=P.button("×",P.close,"expedition-test-close");
        head.append(brand,close);const content=P.el("section","expedition-test-content");panel.append(head,content);overlay.append(panel);document.body.append(overlay);P.overlay=overlay;P.render();close.focus();
    };
    P.close=()=>{if(P.overlay)P.overlay.remove();P.overlay=null;P.active=null;if(P._previousFocus&&P._previousFocus.isConnected)P._previousFocus.focus();P._previousFocus=null;};
    P.render=()=>{
        if(!P.overlay)return;
        const host=P.overlay.querySelector(".expedition-test-content");if(!host)return;host.replaceChildren();
        P.overlay.querySelector(".expedition-test-brand").textContent=P.t("title");
        if(!P.active){P.renderSelect(host);return;}
        const r=P.active;
        const actions=P.el("div","expedition-test-topline");
        actions.append(P.button("← "+P.t("back"),()=>{P.active=null;P.render();},"expedition-test-plain"),P.el("strong","",P.t(r.missionId)),P.button(P.t("newRun"),()=>{P.start(r.missionId);P.render();},"expedition-test-plain"));
        host.append(actions);
        const indicators=P.el("div","expedition-test-stats");
        const add=(label,value)=>{const card=P.el("div","expedition-test-stat");card.append(P.el("small","",label),P.el("strong","",String(value)));indicators.append(card);};
        add(P.t("risk"),P.t(LEVELS[r.difficulty]));add(P.t("events"),`${r.eventsSeen} / ${r.quota}`);add(P.t("hour"),`${r.hours.toFixed(1)} h`);add(P.t("stress"),`${r.stress} / 100`);
        if(r.mode==="road"){add(P.t(r.delivered?"deliveryCargo360":"cargo"),(r.delivered?r.deliveredCargo:r.cargo)+" %");add(P.t("vehicle"),r.vehicle+" %");if(!r.ended)add(P.t(r.phase==="return"?"returnDue360":"deliveryDue360"),(r.phase==="return"?r.returnDue:r.deliveryDue).toFixed(1)+" h");}
        else add(P.t("loot"),r.loot);
        host.append(indicators);
        const layout=P.el("div","expedition-test-layout");const left=P.el("div","expedition-test-map-side"),right=P.el("div","expedition-test-story-side");
        layout.append(left,right);host.append(layout);
        if(r.mode==="hex")P.renderHex(left,right,r);else P.renderRoad(left,right,r);
        const foot=P.el("div","expedition-test-footer");foot.append(P.el("span","",P.t("notReal")));
        const check=P.el("label","expedition-test-setting");const input=P.el("input");input.type="checkbox";input.checked=P.showUnavailable();input.addEventListener("change",()=>{if(typeof settings!=="undefined")settings.soupirShowUnavailableChoices=input.checked;if(typeof Setting!=="undefined"&&typeof Setting.save==="function")Setting.save();P.render();});check.append(input,document.createTextNode(P.t("showLocked")));foot.append(check);host.append(foot);
    };
    P.renderSelect=(host)=>{
        host.append(P.el("p","expedition-test-muted",P.t("notice")),P.el("p","",P.t("rollInfo")),P.el("h3","",P.t("select")));
        const grid=P.el("div","expedition-test-catalogue");
        MISSIONS.forEach(m=>{const card=P.el("div","expedition-test-mission");card.append(P.el("span","expedition-test-mode",P.t(m.mode==="hex"?"modeHex":"modeRoad")),P.el("h4","",P.t(m.id)));
            card.append(P.button(P.t("start"),()=>{P.start(m.id);P.render();},"central-action"));grid.append(card);});
        host.append(grid,P.el("p","expedition-test-muted",P.t("testCrew")));
    };
    P.renderHex=(left,right,r)=>{
        left.append(P.el("h3","",P.t("modeHex")),P.el("p","expedition-test-muted",P.t("hexGuide")));
        const map=document.createElementNS("http://www.w3.org/2000/svg","svg");map.setAttribute("viewBox","0 0 490 320");map.setAttribute("class","expedition-test-hexmap");map.setAttribute("role","img");map.setAttribute("aria-label",P.t("modeHex"));
        const R=25, Cx=245,Cy=160, current=`${r.position.q},${r.position.r}`;
        for(const tile of HEX){const x=Cx+Math.sqrt(3)*R*(tile.q+tile.r/2),y=Cy+1.5*R*tile.r;
            const g=document.createElementNS("http://www.w3.org/2000/svg","g");
            const adjacent=DIRECTIONS.some(([dq,dr])=>tile.q===r.position.q+dq&&tile.r===r.position.r+dr);
            g.setAttribute("class","expedition-test-hex "+(tile.key===current?"is-current":tile.key==="0,0"?"is-truck":r.visited.includes(tile.key)?"is-visited":"is-hidden")+(adjacent&&!r.pending?" is-neighbor":""));
            g.setAttribute("data-hex",tile.key);
            const poly=document.createElementNS("http://www.w3.org/2000/svg","polygon");poly.setAttribute("points",Array.from({length:6},(_,i)=>{const a=(60*i-90)*Math.PI/180;return `${(x+R*Math.cos(a)).toFixed(4)},${(y+R*Math.sin(a)).toFixed(4)}`;}).join(" "));g.append(poly);
            if(tile.key===current||r.visited.includes(tile.key)||tile.key==="0,0"){
                const txt=document.createElementNS("http://www.w3.org/2000/svg","text");txt.setAttribute("x",x);txt.setAttribute("y",y+5);txt.setAttribute("text-anchor","middle");
                txt.textContent=tile.key===current?"◆":tile.key==="0,0"?"▰":r.eventMap[tile.key]&&r.resolved[tile.key]?"✦":"·";g.append(txt);
            }
            const title=document.createElementNS("http://www.w3.org/2000/svg","title");title.textContent=tile.key==="0,0"?P.t("home"):(r.visited.includes(tile.key)?P.t("steps"):P.t("move"));g.append(title);
            if(adjacent&&!r.pending&&!r.ended){g.setAttribute("tabindex","0");g.setAttribute("role","button");g.addEventListener("click",()=>P.move(tile.q-r.position.q,tile.r-r.position.r));g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();P.move(tile.q-r.position.q,tile.r-r.position.r);}});}
            map.append(g);
        }
        const mapWrap=P.el("div","expedition-test-map-wrap");mapWrap.append(map);left.append(mapWrap);
        const dirGrid=P.el("div","expedition-test-directions");const labels=["northWest","northEast","east","southEast","southWest","west"];
        DIRECTIONS.forEach(([dq,dr],i)=>{const next=HEX.some(h=>h.q===r.position.q+dq&&h.r===r.position.r+dr);dirGrid.append(P.button(P.t(labels[i]),()=>P.move(dq,dr),"expedition-test-plain",!next||!!r.pending||r.ended));});left.append(dirGrid);
        const roster=P.el("div","expedition-test-roster");roster.append(P.el("h4","",P.t("crew")));
        r.crew.forEach(c=>{const line=P.el("div","expedition-test-crew-line");line.append(P.el("span","",c.name),P.el("small","",P.t(c.status)));
            roster.append(line);});left.append(roster);
        P.renderNarrative(right,r);
        if(!r.ended&&!r.pending){
            const key=`${r.position.q},${r.position.r}`;
            r.crew.filter(c=>c.status==="waiting"&&c.at===key).forEach(c=>right.append(P.button(P.t("rescue",{name:c.name}),()=>P.pickup(c.id),"central-action",r.crew.filter(x=>x.status==="fit").length<=r.crew.filter(x=>x.status==="injured").length)));
            if(r.crew.filter(c=>c.status==="injured").length>r.crew.filter(c=>c.status==="fit").length){right.append(P.el("p","expedition-test-warning",P.t("noCarrier")));r.crew.filter(c=>c.status==="injured").forEach(c=>right.append(P.button(P.t("abandon",{name:c.name}),()=>P.leave(c.id),"central-action")));}
            if(key==="0,0"){
                if(r.crew.some(c=>c.status==="injured"))right.append(P.button(P.t("unload"),P.unload,"central-action"));
                const waiting=r.crew.some(c=>c.status==="waiting"),injured=r.crew.some(c=>c.status==="injured");
                if(waiting)right.append(P.el("p","expedition-test-warning",P.t("stranded")));
                right.append(P.button(waiting?P.t("returnFinish"):P.t("returnTruck"),()=>P.endHex(waiting),"central-action",injured));
            }else right.append(P.el("p","expedition-test-muted",P.t("mustTruck")));
        }
    };
    P.renderRoad=(left,right,r)=>{
        left.append(P.el("h3","",P.t("modeRoad")),P.el("p","expedition-test-muted",P.t("roadGuide")),P.el("p","expedition-test-muted",P.t("deadlineHelp360")));
        const scene=P.el("div","expedition-test-road-scene"+(!r.pending&&!r.ended&&r.phase!=="delivery"?" is-moving":""));
        scene.setAttribute("aria-label",P.t("driveNote"));
        scene.append(P.el("div","expedition-test-horizon"),P.el("div","expedition-test-scrap"),P.el("div","expedition-test-ground"));
        // v0.3.55: restore the original charming, two-wheel convoy SVG from v0.3.53.
        const truck=document.createElementNS("http://www.w3.org/2000/svg","svg");truck.setAttribute("viewBox","0 0 250 126");truck.setAttribute("class","expedition-test-truck");truck.innerHTML='<path d="M24 49L29 26Q32 19 42 19H151Q166 19 169 35L179 49H198L222 65V98H17V65Z" fill="#605345" stroke="#b49678" stroke-width="3"/><path d="M163 51H193L180 30H160Z" fill="#283239" stroke="#aaa18c" stroke-width="2"/><path d="M41 31H137V48H41Z" fill="#292e32" stroke="#9b8b75" stroke-width="2"/><path d="M16 82H228V98H16Z" fill="#34312c"/><circle cx="63" cy="99" r="19" fill="#191b1b" stroke="#a48d73" stroke-width="5"/><circle cx="190" cy="99" r="19" fill="#191b1b" stroke="#a48d73" stroke-width="5"/><circle cx="63" cy="99" r="5" fill="#b3a38f"/><circle cx="190" cy="99" r="5" fill="#b3a38f"/><path d="M15 53L4 56V75H17M223 68H242V84H223" fill="#9c8659" stroke="#4e4339" stroke-width="2"/>';
        truck.setAttribute("aria-hidden","true");
        scene.append(truck);left.append(scene);
        const progress=P.el("div","expedition-test-progress");
        for(const phase of ["outbound","delivery","return"]){const marker=P.el("span",r.phase===phase?"is-current-phase":"",P.t(phase));if(r.phase===phase)marker.setAttribute("aria-current","step");progress.append(marker);}
        const bar=P.el("div","expedition-test-progress-track");const fill=P.el("div","expedition-test-progress-fill");fill.style.width=`${Math.max(3,Math.min(100,100*(r.eventsSeen/(Math.max(1,r.quota))) ))}%`;bar.append(fill);progress.append(bar);left.append(progress);
        const roster=P.el("div","expedition-test-roster");roster.append(P.el("h4","",P.t("crew")));
        r.crew.forEach(c=>{const line=P.el("div","expedition-test-crew-line");line.append(P.el("span","",c.name),P.el("small","",P.t(c.status)));roster.append(line);});left.append(roster);
        P.renderNarrative(right,r);
        if(!r.ended&&!r.pending){
            if(r.phase==="delivery")right.append(P.button(P.t(r.cargo>0?"deliver":"turnBack"),P.deliver,"central-action"));
            else if(r.phase==="outbound"){
                right.append(P.button(P.t("continue"),P.nextRoad,"central-action"),P.button(P.t("turnBack"),P.abort,"central-action is-dangerous"));
            }else if(r.phase==="return")right.append(P.button(r.eventsSeen>=r.quota?P.t("driveHome"):P.t("continue"),P.nextRoad,"central-action"));
        }
    };
    P.renderNarrative=(right,r)=>{
        const section=P.el("div","expedition-test-narrative");
        if(r.ended){section.append(P.el("h3","",P.t("result")),P.el("p","",P.t(r.outcome==="completed"?"outcomeWin":r.outcome==="disaster"?"outcomeDisaster":r.phase!=="completed"?"notReturned360":r.outcome==="partial"?"partial":"outcomeFail")),P.el("p","expedition-test-muted",P.t("notReal")));P.appendReport360(section,r);}
        else if(r.pending){
            section.append(P.el("span","expedition-test-mode",P.t("encounter")+` ${r.eventsSeen}/${r.quota}`),P.el("h3","",P.t(r.pending.key+"Title")),P.el("p","",P.t(r.pending.key)));
            const choices=P.el("div","expedition-test-choices");
            r.pending.choices.forEach(choice=>{
                const enabled=P.available(choice);
                if(!enabled&&!P.showUnavailable())return;
                const btn=P.button(P.t(choice.id),()=>P.resolve(choice.id),"central-action expedition-test-choice",!enabled);
                if(!enabled){btn.classList.add("is-locked");btn.append(P.el("small","",P.t("requires",{skill:P.t(choice.skill),level:choice.level})));}
                choices.append(btn);
            });section.append(choices);
        }else{
            section.append(P.el("h3","",r.mode==="hex"?P.t("home"):P.t(r.phase)),P.el("p","",r.notes[0]||P.t("missionIntro")));
            if(r.mode==="hex"&&r.position.q===0&&r.position.r===0)section.append(P.el("p","expedition-test-muted",P.t("homeHint")));
            if(r.mode==="road"&&r.phase==="delivery")section.append(P.el("p","",P.t("returnChoice")));
        }
        right.append(section);
        if(r.notes.length&&r.pending){right.append(P.el("p","expedition-test-muted",r.notes[0]));}
    };
    P.localizeSetting=()=>{
        if(typeof document==="undefined"||typeof document.querySelector!=="function")return;
        const label=document.querySelector("#setting-label-soupirshowunavailablechoices");
        const desc=document.querySelector("#setting-desc-soupirshowunavailablechoices");
        if(label)label.textContent=P.t("showLocked");
        if(desc)desc.textContent=P.t("showLockedHelp");
    };
    P.refreshLanguage=()=>{P.mountMenu();P.localizeSetting();P.mountTestSettings();if(P.overlay)P.render();};
    if(typeof Setting!=="undefined"&&typeof Setting.addToggle==="function"){
        Setting.addToggle("soupirShowUnavailableChoices",{label:P.t("showLocked"),desc:P.t("showLockedHelp"),default:false,onInit(){P.localizeSetting();},onChange(){P.localizeSetting();if(P.overlay)P.render();}});
    }
    if(typeof document!=="undefined"){
        if(typeof $==="function"){
            $(document).on(":passagedisplay.expedition-test-349",P.mountMenu);
            $(document).on(":dialogopened.expedition-test-349",()=>{
                P.localizeSetting();P.mountTestSettings();
                if(typeof setTimeout==="function")setTimeout(()=>{P.localizeSetting();P.mountTestSettings();},0);
            });
        }
        if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",P.mountMenu);
        else P.mountMenu();
    }
})();
