"use strict";

/* SOUPIR: environmental audio, optional and independent of save slots.
 * Every sound is bundled under assets/audio for offline browser and APK play.
 * Important: music is reserved for specific scenes, never general exploration.
 */
setup.SceneAudio = setup.SceneAudio || {};
/* Only identifiable real recordings are shipped.  Optional additional field
 * recordings can be installed later; an unavailable optional asset is silent.
 * Intentionally no pseudo-voices, electronic pseudo-cough or fake footsteps. */
setup.SceneAudio.SOURCES = Object.freeze({
    hum: "assets/audio/bourdon-vibration.ogg",
    jail: "assets/audio/jail-cell.ogg",
    assembly: "assets/audio/assembly-cathedral.ogg",
    rain: "assets/audio/rain-on-roof.ogg",
    ash: "assets/audio/ash-storm-wind.ogg",
    workshop: "assets/audio/industrial-workshop.ogg",
    insects: "assets/audio/insect-hatchery.ogg",
    shadows: "assets/audio/music-shadows.ogg",
    cavern: "assets/audio/music-cavern.ogg",
    intro: "assets/audio/music-title.ogg",   // Brandon Morris / HaelDB - Tragic Ambient Main Menu
    piano: "assets/audio/music-ghost-piano.ogg", // KiluaBoy: Dark environment / Horror games
    emptyCity: "assets/audio/music-empty-city.ogg", // yd: EmptyCity
    insistent: "assets/audio/music-insistent.ogg", // yd: Insistent
    bleedingOut: "assets/audio/music-bleeding-out.ogg", // Brandon Morris: Bleeding out
    market: "assets/audio/field-market.ogg",      // richwise: Very Busy Bar, selected crowd ambience, CC0
    square: "assets/audio/field-square.ogg",      // Market.wav, user-selected field recording
    press: "assets/audio/field-press.ogg",        // user-selected real mechanical press
    barracks: "assets/audio/field-barracks.ogg",  // user-selected walking/guards
    cough: "assets/audio/field-cough.ogg",        // elle-trudgett: genuine human cough
    cough2: "assets/audio/field-cough-2.ogg",     // mariiao2: alternate genuine human cough
    lowerBar: "assets/audio/field-lower-bar.ogg", // CHallSmith CC0, creator-attested edit without audible jukebox
    refectory: "assets/audio/field-refectory.ogg", // creator-supplied dining ambience
    warehouses: "assets/audio/field-warehouses.ogg", // creator-supplied warehouse recording
    writing: "assets/audio/spot-writing.ogg",    // Thomas Radio: genuine writing, short cue
    barBrawl: "assets/audio/spot-bar-brawl.ogg", // creator-supplied scuffle, never looped,
    councilPaper: "assets/audio/spot-council-paper.ogg",
    casinoRoulette: "assets/audio/spot-casino-roulette.ogg",
    restaurantGlass: "assets/audio/spot-restaurant-glass.ogg",
    shopBell: "assets/audio/spot-shop-bell.ogg",
    hospitalDrip: "assets/audio/spot-hospital-drip-trolley.ogg",
    libraryShush: "assets/audio/spot-library-shush.ogg",
    councilGavel: "assets/audio/spot-council-gavel.ogg",
    glassBottles: "assets/audio/spot-glass-bottles.ogg",
    rootWhispers: "assets/audio/spot-root-whispers.ogg",
    lowerRunning: "assets/audio/spot-lower-running.ogg",
    councilFootsteps: "assets/audio/spot-council-footsteps.ogg",
    lowerFootsteps: "assets/audio/spot-lower-footsteps.ogg",
    truckIdle: "assets/audio/spot-truck-idle.ogg",
    lowerCart: "assets/audio/spot-lower-cart.ogg",
    upperCasino: "assets/audio/field-upper-casino.ogg",
    healerRitual: "assets/audio/music-healer-ritual.ogg",
    junkTools: "assets/audio/spot-junk-tools.ogg",
    dealerDoor: "assets/audio/spot-dealer-door.ogg",
    hospitalCart: "assets/audio/spot-hospital-cart.ogg",
    insectBoxing: "assets/audio/spot-insect-boxing.ogg",
    doorLatch: "assets/audio/spot-door-latch.ogg",
    expeditionUnloading: "assets/audio/field-expedition-unloading.ogg",
    homeWind: "assets/audio/spot-home-wind.ogg",
    healerMortar: "assets/audio/spot-healer-mortar.ogg",
    lowerRestaurantLunch: "assets/audio/field-lower-restaurant-lunch.ogg",
    expeditionChain: "assets/audio/spot-expedition-chain.ogg",
    councilChair: "assets/audio/spot-council-chair.ogg",
    upperOrgan: "assets/audio/music-upper-organ.ogg",
    gramophoneNights: "assets/audio/gramophone-new-orleans-nights.ogg",
    gramophoneJazz: "assets/audio/gramophone-night-jazz.ogg",
    hospitalGroan: "assets/audio/spot-infirmary-groan.ogg",
    junkToolbox: "assets/audio/spot-junk-toolbox.ogg",
    homeDrips: "assets/audio/spot-home-drips.ogg",
    shopDrawerOpen: "assets/audio/spot-shop-drawer-open.ogg",
    hospitalFlag: "assets/audio/spot-infirmary-flapping.ogg",
    homeSqueak: "assets/audio/spot-home-squeak.ogg",
    shopDrawerSlam: "assets/audio/spot-shop-drawer-slam.ogg",
    hospitalPainWoman: "assets/audio/spot-infirmary-pain-woman.ogg",
    hospitalPainMan: "assets/audio/spot-infirmary-pain-man.ogg",
    rootWhisperEvil: "assets/audio/spot-root-whisper-evil.ogg",
    rootWhisperEcho: "assets/audio/spot-root-whisper-echo.ogg",
    districtSteps: "assets/audio/spot-district-concrete-steps.ogg",
    libraryPages: "assets/audio/spot-council-library-pages.ogg"
});
setup.SceneAudio.OPTIONAL_KEYS = Object.freeze([]); // all approved recordings ship with the source
setup.SceneAudio.BASE_VOLUME = Object.freeze({
    hum: 0.44, jail: 0.43, assembly: 0.24, rain: 0.45, ash: 0.52, workshop: 0.35,
    insects: 0.33, shadows: 0.46, cavern: 0.42, intro: 0.47,
    piano: 0.40, emptyCity: 0.43, insistent: 0.38, bleedingOut: 0.43,
    market: 0.48, square: 0.44, press: 0.42, barracks: 0.42,
    cough: 0.98, cough2: 0.98,
    lowerBar: 0.55, refectory: 0.56, warehouses: 0.47,
    writing: 0.73, barBrawl: 0.65,
    councilPaper: 0.45,
    casinoRoulette: 0.55,
    restaurantGlass: 0.67,
    shopBell: 0.56,
    hospitalDrip: 0.48,
    libraryShush: 0.36,
    councilGavel: 0.62,
    glassBottles: 0.48,
    rootWhispers: 0.21,
    lowerRunning: 0.41,
    councilFootsteps: 0.4,
    lowerFootsteps: 0.41,
    truckIdle: 0.38,
    lowerCart: 0.43,
    upperCasino: 0.4,
    healerRitual: 0.27,
    junkTools: 0.46,
    dealerDoor: 0.54,
    hospitalCart: 0.4,
    insectBoxing: 0.52,
    doorLatch: 0.53,
    expeditionUnloading: 0.42,
    homeWind: 0.24,
    healerMortar: 0.44,
    lowerRestaurantLunch: 0.35,
    expeditionChain: 0.38,
    councilChair: 0.37,
    upperOrgan: 0.24,
    gramophoneNights: 0.30, gramophoneJazz: 0.30,
    hospitalGroan: 0.45,
    junkToolbox: 0.38,
    homeDrips: 0.32,
    shopDrawerOpen: 0.36,
    hospitalFlag: 0.29,
    homeSqueak: 0.42,
    shopDrawerSlam: 0.38,
    hospitalPainWoman: 0.33,
    hospitalPainMan: 0.34,
    rootWhisperEvil: 0.23,
    rootWhisperEcho: 0.28,
    districtSteps: 0.39, libraryPages: 0.35
});
setup.SceneAudio.LEVELS = Object.freeze({ off: 0, low: 0.38, normal: 0.72 });
setup.SceneAudio.LEVEL_IDS = Object.freeze(["off", "low", "normal"]);
setup.SceneAudio.COPY = Object.freeze({
    en: Object.freeze({ ambience: "Environmental sounds", music: "Music", ambienceDesc: "The pulsing Hum, available real-world ambience recordings and outdoor weather. Audio begins with a gesture.", musicDesc: "An original menu theme and occasional licensed cinematic pieces. Music never loops through ordinary exploration, except music heard from the gramophone inside the boss’s residence and the Copper Ledger.", off: "Off", low: "Quiet", normal: "Normal", credits: "Audio credits", creditsNote: "Original recordings are credited below; some tracks require CC BY attribution. Bar edit free of audible jukebox is attested by the game creator.", pendingLicense: "Licence not yet verified" }),
    fr: Object.freeze({ ambience: "Ambiances sonores", music: "Musique", ambienceDesc: "Bourdon, enregistrements des lieux disponibles et météo extérieure. Le son démarre après un clic.", musicDesc: "Un thème d’accueil dédié et des morceaux cinématographiques occasionnels. Pas de musique permanente pendant l’exploration, sauf le gramophone dans la demeure du parrain et au Registre de cuivre.", off: "Désactivé", low: "Discret", normal: "Normal", credits: "Crédits audio", creditsNote: "Sources et licences ci-dessous. Le créateur atteste avoir retiré la musique de jukebox du montage utilisé dans le bar.", pendingLicense: "Licence à vérifier" }),
    es: Object.freeze({ ambience: "Sonidos ambientales", music: "Música", ambienceDesc: "Zumbido pulsante, grabaciones ambientales disponibles y clima exterior. El sonido comienza al interactuar.", musicDesc: "Un tema propio para la portada y piezas cinematográficas ocasionales. Sin música permanente al explorar, salvo los gramófonos de la residencia del padrino y del Registro de Cobre.", off: "Desactivado", low: "Suave", normal: "Normal", credits: "Créditos de audio", creditsNote: "Fuentes y licencias a continuación. El creador confirma que eliminó la música de la gramola del montaje utilizado en el bar.", pendingLicense: "Licencia pendiente de verificar" }),
    hu: Object.freeze({ ambience: "Környezeti hangok", music: "Zene", ambienceDesc: "Lüktető Zúgás, elérhető helyszíni felvételek és a szabadtéri időjárás. A hang az első érintés után indul.", musicDesc: "Külön nyitózene és ritkán megszólaló filmes dallamok. Felfedezés közben nincs állandó zene, kivéve a főnök rezidenciáját és a Réz Főkönyv játéktermet.", off: "Ki", low: "Halk", normal: "Normál", credits: "Hangfelvételek forrásai", creditsNote: "A hangforrások és licencek alább találhatók. A játék alkotója szerint a bárban használt vágatból eltávolították a zenegép zenéjét.", pendingLicense: "Az engedély még ellenőrzésre vár" })
});
setup.SceneAudio.CREDITS = Object.freeze([
    Object.freeze({ title: "Le Bourdon — Loop SimulatedHeartbeat Normal (adapted)", author: "RavenWolfProds / Freesound.org", license: "CC0", url: "https://freesound.org/people/RavenWolfProds/sounds/547434/" }),
    Object.freeze({ title: "Porte cachot + prison — geôles", author: "Krinkron / Freesound.org", license: "CC BY 3.0", url: "https://freesound.org/people/Krinkron/sounds/167071/" }),
    Object.freeze({ title: "Thriller Ambient — Maison des Assemblées", author: "unfa / Freesound.org", license: "CC0", url: "https://freesound.org/people/unfa/sounds/157133/" }),
    Object.freeze({ title: "When the Shadows Gather — Burner Fall", author: "Tsorthan Grove", license: "CC0", url: "https://opengameart.org/content/when-the-shadows-gather" }),
    Object.freeze({ title: "Tragic Ambient Main Menu — thème d’accueil", author: "Brandon Morris (brandon75689), mis en ligne par HaelDB", license: "CC0", url: "https://opengameart.org/content/tragic-ambient-main-menu" }),
    Object.freeze({ title: "Dark environment / Horror games (GoshtPiano2) — tensions", author: "KiluaBoy", license: "CC0", url: "https://opengameart.org/content/dark-environment-horror-games" }),
    Object.freeze({ title: "EmptyCity — errance, solitude", author: "yd", license: "CC0", url: "https://opengameart.org/content/emptycity-background-music" }),
    Object.freeze({ title: "Insistent — danger, corruption", author: "yd", license: "CC0", url: "https://opengameart.org/content/insistent-background-loop" }),
    Object.freeze({ title: "Bleeding out — deuil, pertes", author: "Brandon Morris (brandon75689), mis en ligne par HaelDB", license: "CC0", url: "https://opengameart.org/content/bleeding-out" }),
    Object.freeze({ title: "Dark Cavern Ambient (001)", author: "Paul Wortmann", license: "CC0", url: "https://opengameart.org/content/dark-cavern-ambient" }),
    Object.freeze({ title: "autumn wind city 151129_0831", author: "klankbeeld / Freesound.org", license: "CC BY 4.0", url: "https://freesound.org/people/klankbeeld/sounds/330520/" }),
    Object.freeze({ title: "Rain-OC818", author: "Suso_Ramallo / Freesound.org", license: "CC BY 4.0", url: "https://freesound.org/people/Suso_Ramallo/sounds/613852/" }),
    Object.freeze({ title: "Industrial ambience", author: "Lewente / Freesound.org", license: "CC0", url: "https://freesound.org/people/Lewente/sounds/393398/" }),
    Object.freeze({ title: "Pile of Bugs", author: "TravieDoodle / Freesound.org", license: "CC0", url: "https://freesound.org/people/TravieDoodle/sounds/634746/" }),
    Object.freeze({ title: "Very Busy Bar — crowd ambience at the market (edited loop)", author: "richwise / Freesound", license: "CC0", url: "https://freesound.org/people/richwise/sounds/497421/" }),
    Object.freeze({ title: "Market.wav — place centrale (adapted)", author: "SpyrosPolitis ou SamuelGremaud / Freesound, auteur exact a confirmer", license: "CC0", url: "" }),
    Object.freeze({ title: "press.wav — presses (adapted)", author: "mark646 / Freesound", license: "CC0", url: "https://freesound.org/people/mark646/sounds/209217/" }),
    Object.freeze({ title: "guard_walking.mp3 — caserne (adapted)", author: "beautifuldaymonster1968 ou freefire66 / Freesound, auteur exact a confirmer", license: "CC0", url: "" }),
    Object.freeze({ title: "Male sick cough", author: "elle-trudgett / Freesound", license: "CC0", url: "https://freesound.org/people/elle-trudgett/sounds/146873/" }),
    Object.freeze({ title: "Cough (2)", author: "mariiao2 / Freesound", license: "CC0", url: "https://freesound.org/people/mariiao2/sounds/240373/" }),
    Object.freeze({ title: "Bar, Redneck 2 — Lower District bar (creator-edited, jukebox removed per owner)", author: "CHallSmith / Freesound", license: "CC0", url: "https://freesound.org/people/CHallSmith/sounds/870550/" }),
    Object.freeze({ title: "refectoire.m4a — communal and lower restaurants (adapted)", author: "aisselles / Freesound", license: "CC0", url: "https://freesound.org/people/aisselles/sounds/722659/" }),
    Object.freeze({ title: "storage.m4a — warehouses (adapted)", author: "Malcolm_Wilson_Multimedia / Freesound", license: "CC0", url: "https://freesound.org/people/Malcolm_Wilson_Multimedia/sounds/841261/" }),
    Object.freeze({ title: "Pencil writing on paper", author: "Thomas Radio / Freesound", license: "CC0", url: "https://freesound.org/people/Thomas%20Radio/sounds/370789/" }),
    Object.freeze({ title: "bar_brawl.wav — occasional bar altercation (adapted)", author: "JoeDinesSound / Freesound", license: "CC0", url: "https://freesound.org/people/JoeDinesSound/sounds/691587/" }),
    Object.freeze({ title: "office-desk-movements-paper-rustling-object-touching-and-packing-up-a-zippered-bag.wav", author: "ahriik / Freesound", license: "CC0", url: "https://freesound.org/s/631823/" }),
    Object.freeze({ title: "s14-04-casino-roulette-walla-chips-clicking.wav", author: "craigsmith / Freesound", license: "CC0", url: "https://freesound.org/s/675861/" }),
    Object.freeze({ title: "glass-breaking.wav", author: "henkonen / Freesound", license: "CC0", url: "https://freesound.org/s/757209/" }),
    Object.freeze({ title: "shop_door_bell.wav", author: "3bagbrew / Freesound", license: "CC0", url: "https://freesound.org/s/57743/" }),
    Object.freeze({ title: "hospital-drip-trolley.wav", author: "hja / Freesound", license: "CC0", url: "https://freesound.org/s/67285/" }),
    Object.freeze({ title: "shush.wav", author: "owlstorm / Freesound", license: "CC0", url: "https://freesound.org/s/151224/" }),
    Object.freeze({ title: "wood-hammer-gavel-knock-pound-jury-court.mp3", author: "johnsonbrandediting / Freesound", license: "CC0", url: "https://freesound.org/s/173941/" }),
    Object.freeze({ title: "glass-bottles.flac", author: "qubodup / Freesound", license: "CC0", url: "https://freesound.org/s/189319/" }),
    Object.freeze({ title: "ghostly-whispering.flac", author: "qubodup / Freesound", license: "CC0", url: "https://freesound.org/s/194628/" }),
    Object.freeze({ title: "footsteps-running-away-fading-1.wav", author: "rudmer_rotteveel / Freesound", license: "CC0", url: "https://freesound.org/s/316923/" }),
    Object.freeze({ title: "footsteps_hallway.wav", author: "georgisound / Freesound", license: "CC0", url: "https://freesound.org/s/368834/" }),
    Object.freeze({ title: "steps-on-the-street.mp3", author: "david_jacob / Freesound", license: "CC0", url: "https://freesound.org/s/434651/" }),
    Object.freeze({ title: "ford-ltl-9000_engine-start-and-idle.wav", author: "yellowjacketstudios / Freesound", license: "CC0", url: "https://freesound.org/s/435656/" }),
    Object.freeze({ title: "g52-05-ox-cart_[cut_45sec].mp3", author: "craigsmith / Freesound", license: "CC0", url: "https://freesound.org/s/437078/" }),
    Object.freeze({ title: "g16-05-casino-ambience_[cut_42sec].mp3", author: "craigsmith / Freesound", license: "CC0", url: "https://freesound.org/s/438129/" }),
    Object.freeze({ title: "didgeridoo-and-shaker-and-shamanic-drum-low-a-key.m4a", author: "nomadape / Freesound", license: "CC BY 3.0", url: "https://freesound.org/s/444928/" }),
    Object.freeze({ title: "tools-rummaging-through-tools-ext-metal-debris.wav", author: "kyles / Freesound", license: "CC0", url: "https://freesound.org/s/450873/" }),
    Object.freeze({ title: "door-wood-old-heavy-cellar-door-with-metal-latch-basement-open-slow-close.wav", author: "kyles / Freesound", license: "CC0", url: "https://freesound.org/s/452607/" }),
    Object.freeze({ title: "person-pushing-cart-down-hallway for inside.wav", author: "wavjunctioncom / Freesound", license: "CC0", url: "https://freesound.org/s/456768/" }),
    Object.freeze({ title: "r07-06-boxing-match.wav", author: "craigsmith / Freesound", license: "CC0", url: "https://freesound.org/s/486206/" }),
    Object.freeze({ title: "latch.wav", author: "Mihacappy / Freesound", license: "CC0", url: "https://freesound.org/people/Mihacappy/sounds/868283/" }),
    Object.freeze({ title: "Truck, maneuvering and unloading (No. 1449)", author: "Joseph Sardin / BigSoundBank", license: "CC0", url: "https://bigsoundbank.com/truck-maneuvering-and-unloading-s1449.html" }),
    Object.freeze({ title: "260809_135748_fr_tourists_at_lunch_time", author: "kevp888 / Freesound", license: "CC BY 4.0", url: "https://freesound.org/people/kevp888/sounds/869547/" }),
    Object.freeze({ title: "titanic-philharmonie-organ-loin-du-bal", author: "Ohrwurm / Freesound", license: "CC0", url: "https://freesound.org/people/Ohrwurm/sounds/76904/" }),
    Object.freeze({ title: "move-a-chair", author: "Nita6 / Freesound", license: "CC0", url: "https://freesound.org/people/Nita6/sounds/620180/" }),
    Object.freeze({ title: "metal_chain_pickup2", author: "funkysandwich / Freesound", license: "CC0", url: "https://freesound.org/people/funkysandwich/sounds/871036/" }),
    Object.freeze({ title: "mincing-with-mortar-soundaction-204", author: "alexarje / Freesound", license: "CC BY 4.0", url: "https://freesound.org/people/alexarje/sounds/863182/" }),
    Object.freeze({ title: "small-water-drops", author: "arseniiv / Freesound", license: "CC0", url: "https://freesound.org/people/arseniiv/sounds/257349/" }),
    Object.freeze({ title: "squeaking-door", author: "NachtmahrTV / Freesound", license: "CC0", url: "https://freesound.org/people/NachtmahrTV/sounds/556713/" }),
    Object.freeze({ title: "wind-multiple-recs", author: "HarmonicMess / Freesound", license: "CC0", url: "https://freesound.org/people/HarmonicMess/sounds/842337/" }),
    Object.freeze({ title: "flag-flapping-in-the-wind-cable-knocking-on-the-mast-close-recording", author: "felix.blume / Freesound", license: "CC0", url: "https://freesound.org/people/felix.blume/sounds/434079/" }),
    Object.freeze({ title: "groans", author: "iggy1345 / Freesound", license: "CC0", url: "https://freesound.org/people/iggy1345/sounds/103072/" }),
    Object.freeze({ title: "pain-man-crying-and-groaning", author: "Valerie-Vivegnis / Freesound", license: "CC BY 4.0", url: "https://freesound.org/people/Valerie-Vivegnis/sounds/768194/" }),
    Object.freeze({ title: "cry-pain-woman-2", author: "Valerie-Vivegnis / Freesound", license: "CC BY 4.0", url: "https://freesound.org/people/Valerie-Vivegnis/sounds/767948/" }),
    Object.freeze({ title: "tool-box", author: "NWSP / Freesound", license: "CC BY 4.0", url: "https://freesound.org/people/NWSP/sounds/240743/" }),
    Object.freeze({ title: "whisper", author: "IanStarGem / Freesound", license: "CC0", url: "https://freesound.org/people/IanStarGem/sounds/341841/" }),
    Object.freeze({ title: "whisper-evil-little-nothings-to-me", author: "SoundBiterSFX / Freesound", license: "CC0", url: "https://freesound.org/people/SoundBiterSFX/sounds/730965/" }),
    Object.freeze({ title: "drawer-open", author: "SRuelas / Freesound", license: "CC BY 3.0", url: "https://freesound.org/people/SRuelas/sounds/334495/" }),
    Object.freeze({ title: "drawer-slam", author: "maurelio817 / Freesound", license: "CC0", url: "https://freesound.org/people/maurelio817/sounds/680521/" }),
    Object.freeze({ title: "FootSteps in a Concrete Corridor 2", author: "cris / Freesound", license: "CC0", url: "https://freesound.org/people/cris/sounds/167686/" }),
    Object.freeze({ title: "page_flipping.wav", author: "j1987 / Freesound", license: "CC0", url: "https://freesound.org/people/j1987/sounds/573068/" }),
    Object.freeze({ title: "New Orleans Nights (old gramophone, adapted)", author: "djovan / Pixabay", license: "Pixabay Content License", url: "https://pixabay.com/music/traditional-jazz-new-orleans-nights-497011/" }),
    Object.freeze({ title: "Night Jazz (old gramophone, adapted; Content ID registered)", author: "AurecTheme / Pixabay", license: "Pixabay Content License", url: "https://pixabay.com/music/traditional-jazz-night-jazz-604811/" }),
]);
setup.SceneAudio._tracks = {};
setup.SceneAudio._unlocked = false;
setup.SceneAudio._eventWeather = null;
setup.SceneAudio._pausedForVisibility = false;
// Distinct CC0 compositions, never generated synthetic noise.  They are one-shot
// pieces separated by substantial stretches of in-game time, never looped.
setup.SceneAudio.INTERLUDE_KEYS = Object.freeze(["piano", "emptyCity", "insistent", "bleedingOut"]);
setup.SceneAudio.MUSIC_KEYS = Object.freeze(["intro", "shadows", "cavern", "healerRitual", "upperOrgan", "gramophoneNights", "gramophoneJazz", ...setup.SceneAudio.INTERLUDE_KEYS]);
// Ephemeral playback choice: never stored in the campaign or gameplay RNG.
setup.SceneAudio._interludeKey = null;
setup.SceneAudio._nextInterludeMinute = null;
setup.SceneAudio._lastWorldMinute = null;
setup.SceneAudio._interludeSerial = 0;
setup.SceneAudio._coughTimer = null;
setup.SceneAudio._coughCount = 0;
setup.SceneAudio._writingTimer = null;
setup.SceneAudio._writingCount = 0;
setup.SceneAudio._writingPlaying = false;
setup.SceneAudio._barBrawlTimer = null;
setup.SceneAudio._barBrawlVisitSpent = false;
setup.SceneAudio._barBrawlCount = 0;
setup.SceneAudio._barBrawlPlaying = false;
// Per-visit environmental cues are ephemeral browser state; they never mutate saves/RNG.
setup.SceneAudio._spotScene = null;
setup.SceneAudio._spotTimer = null;
setup.SceneAudio._spotKey = null;
setup.SceneAudio._spotCount = 0;
setup.SceneAudio._spotSerial = 0;
setup.SceneAudio._spotToken = 0;
setup.SceneAudio._spotStopTimer = null;
setup.SceneAudio._spotRarePlayed = false;
setup.SceneAudio._spotLastKey = null;
// A private pseudo-random sequence for presentation only. Never consume game RNG.
setup.SceneAudio._fxSeed = ((Date.now() ^ 0x736F7570) >>> 0) || 1;
setup.SceneAudio.fxRandom = function () {
    let x = setup.SceneAudio._fxSeed >>> 0;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    setup.SceneAudio._fxSeed = x >>> 0 || 1;
    return setup.SceneAudio._fxSeed / 4294967296;
};
setup.SceneAudio.SPOT_INTERVAL_MS = Object.freeze({ min: 10000, max: 30000 });
setup.SceneAudio._upperOrganTimer = null;
setup.SceneAudio._upperOrganPlaying = false;
setup.SceneAudio._upperOrganVisitPlayed = false;
setup.SceneAudio.SPOT_POOLS = Object.freeze({
    BastionExpeditionYard: ["expeditionUnloading", "truckIdle", "expeditionChain"],
    BastionLowerDistrict: ["lowerCart", "lowerFootsteps", "lowerRunning", "districtSteps"],
    BastionInfirmaryArrival: ["cough", "cough2", "hospitalCart", "hospitalGroan", "hospitalFlag", "glassBottles", "hospitalPainWoman", "hospitalPainMan", "hospitalDrip"],
    InfirmaryQueueScene: ["cough", "cough2", "hospitalDrip", "hospitalGroan", "hospitalFlag", "glassBottles", "hospitalPainMan", "hospitalPainWoman", "hospitalCart"],
    InfirmaryFinished: ["cough", "cough2", "glassBottles", "hospitalDrip", "hospitalGroan"],
    BastionSurvivalRecovery: ["cough", "cough2", "hospitalCart", "hospitalDrip", "hospitalGroan"],
    BastionCouncilHouse: ["writing", "councilFootsteps", "councilPaper", "councilChair"],
    CouncilHousingOffice: ["writing", "councilPaper", "councilFootsteps", "councilChair"],
    CouncilRegistersOffice: ["writing", "councilPaper", "councilFootsteps", "councilChair"],
    CouncilPermitsOffice: ["writing", "councilPaper", "councilFootsteps", "councilChair"],
    CouncilArchives: ["writing", "councilPaper", "councilFootsteps", "councilChair"],
    CouncilInvestigationsOffice: ["writing", "councilPaper", "councilFootsteps", "councilChair"],
    CouncilLibrary: ["libraryPages", "libraryShush"],
    CouncilHearingRoom: ["councilGavel", "councilChair"],
    BastionLowerRestaurant: ["restaurantGlass"],
    BastionInsectFightPit: ["insectBoxing"],
    AssemblyRootCell: ["rootWhispers", "rootWhisperEvil", "rootWhisperEcho"],
    BastionLowerLender: ["shopBell", "doorLatch", "shopDrawerOpen", "shopDrawerSlam"],
    BastionLowerMaterialDealer: ["dealerDoor", "doorLatch", "junkToolbox", "shopDrawerSlam"],
    BastionLowerJunkRoom: ["junkTools", "junkToolbox", "dealerDoor", "shopDrawerOpen"],
    BastionLowerHealer: ["cough", "cough2", "hospitalDrip", "hospitalCart", "glassBottles", "healerMortar", "hospitalGroan", "hospitalPainWoman", "hospitalPainMan"],
    BastionUpperGamingHouse: ["casinoRoulette", "councilChair"],
    BastionBossResidence: ["councilFootsteps", "councilChair", "doorLatch"],
    BastionWorkshopsForge: ["junkToolbox", "expeditionChain"],
    BastionHome: ["homeDrips", "homeWind", "homeSqueak"],
    BastionUpperHome: ["homeWind", "homeSqueak"],
    BastionUpperDistrict: ["districtSteps"]
});
// Event-like recordings remain special: do not ring the gavel, break glasses
// or start a boxing match every few seconds. Ordinary gestures never stop
// after five cues: their visits last as long as the player stays.
setup.SceneAudio.ENTRY_ONLY = Object.freeze({
    BastionInsectFightPit: 1, BastionLowerRestaurant: 1, BastionBossResidence: 2
});
setup.SceneAudio.RARE_SPOTS = Object.freeze(["libraryShush", "councilGavel"]);
// Coughs and writing now participate in the same interval and one-shot
// budget as other local effects. Background sounds remain outside this set.
setup.SceneAudio.SPOT_KEYS = Object.freeze(Object.keys(setup.SceneAudio.SOURCES).filter(k =>
    k !== "barBrawl" && (k.startsWith("spot") || ["cough", "cough2", "writing", "districtSteps", "libraryPages", "councilPaper","casinoRoulette","restaurantGlass","shopBell","hospitalDrip","libraryShush","councilGavel","glassBottles","rootWhispers","lowerRunning","councilFootsteps","lowerFootsteps","truckIdle","lowerCart","junkTools","dealerDoor","hospitalCart","insectBoxing","doorLatch","expeditionUnloading","homeWind","healerMortar","expeditionChain","councilChair","hospitalGroan","junkToolbox","homeDrips","shopDrawerOpen","hospitalFlag","homeSqueak","shopDrawerSlam","hospitalPainWoman","hospitalPainMan","rootWhisperEvil","rootWhisperEcho"].includes(k))
));
setup.SceneAudio.copy = function () {
    const language = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
    return setup.SceneAudio.COPY[language] || setup.SceneAudio.COPY.en;
};
setup.SceneAudio.level = function (category) {
    const id = category === "music" ? "soupirMusicVolume" : "soupirAmbienceVolume";
    const value = typeof settings === "undefined" || !settings ? "low" : String(settings[id] || "low");
    return Object.prototype.hasOwnProperty.call(setup.SceneAudio.LEVELS, value)
        ? setup.SceneAudio.LEVELS[value] : setup.SceneAudio.LEVELS.low;
};
setup.SceneAudio.createTrack = function (key) {
    if (setup.SceneAudio._tracks[key]) return setup.SceneAudio._tracks[key];
    if (typeof Audio !== "function" || !setup.SceneAudio.SOURCES[key]) return null;
    let sound;
    try {
        sound = new Audio(setup.SceneAudio.SOURCES[key]);
        sound.loop = !["cough", "cough2", "writing", "barBrawl", "expeditionUnloading", "healerRitual", "upperOrgan", ...setup.SceneAudio.SPOT_KEYS, ...setup.SceneAudio.INTERLUDE_KEYS].includes(key);
        if (key === "writing" || key === "barBrawl") {
            sound.addEventListener("ended", () => {
                if (key === "writing") setup.SceneAudio._writingPlaying = false;
                else setup.SceneAudio._barBrawlPlaying = false;
                setup.SceneAudio.sync();
            });
        }
        if (setup.SceneAudio.SPOT_KEYS.includes(key)) {
            sound.addEventListener("ended", () => setup.SceneAudio.finishAmbientSpot(key));
        }
        // The two gramophone tracks belong to different rooms. Each loops in
        // its own venue; there is no longer an alternating playlist.
        if (key === "upperOrgan") {
            sound.addEventListener("ended", () => {
                setup.SceneAudio._upperOrganPlaying = false;
                setup.SceneAudio.sync();
            });
        }
        if (setup.SceneAudio.INTERLUDE_KEYS.includes(key)) {
            sound.addEventListener("ended", () => {
                if (setup.SceneAudio._interludeKey !== key) return;
                setup.SceneAudio._interludeKey = null;
                const now = setup.SceneAudio.worldMinute();
                // A finished piece never immediately launches another one.
                setup.SceneAudio._nextInterludeMinute = now === null ? null
                    : now + 230 + ((Math.floor(now) + setup.SceneAudio._interludeSerial * 37) % 130);
                setup.SceneAudio.sync();
            });
        }
        sound.preload = "none";
        sound.volume = 0;
        sound.addEventListener("error", () => {
            sound.pause();
            sound._soupirUnavailable = true;
            if (setup.SceneAudio.SPOT_KEYS.includes(key)) setup.SceneAudio.finishAmbientSpot(key);
        });
    } catch (error) {
        return null;
    }
    setup.SceneAudio._tracks[key] = sound;
    return sound;
};
setup.SceneAudio.isPlayingWorld = function () {
    if (typeof State === "undefined" || !State.passage) return false;
    if (["Intro", "Start", "StoryTitle", "ArchivedCharacterCreation", "CharacterCreationComplete", "BastionDeath"].includes(State.passage)) return false;
    if (!setup.WorldState || typeof setup.WorldState.hasSeenMap !== "function") return false;
    return State.passage === "BastionFirstEntry" || setup.WorldState.hasSeenMap();
};
/* Never assign a fabricated hum to a district merely to fill silence.
 * Only a real and relevant recording may be mapped; otherwise the Bourdon
 * provides the shared atmosphere.  Some mappings are optional field files. */
setup.SceneAudio.DISTRICT_KEYS = Object.freeze({
    BastionCentralSquare: "square", // market gets a separate file when open
    BastionInsectWorks: "insects", BastionInsectFightPit: "insects",
    BastionWorkshopsForge: "workshop", BastionAssemblyHouse: "assembly",
    AssemblyRootCell: "assembly", BastionMyceliumWorks: "press",
    BarracksTrainingRoom: "barracks", BastionEntranceDistrict: "barracks",
    BastionLowerBar: "lowerBar",
    BastionCommunalRestaurant: "refectory", BastionLowerRestaurant: "lowerRestaurantLunch",
    BastionWarehouses: "warehouses", BastionUpperGamingHouse: "upperCasino"
});
setup.SceneAudio.districtForScene = function () {
    if (typeof State === "undefined" || !State.passage) return null;
    if (State.passage === "BastionCentralSquare" && setup.CentralSquare
        && typeof setup.CentralSquare.marketIsOpen === "function") {
        try { if (setup.CentralSquare.marketIsOpen()) return "market"; }
        catch (error) { /* A new campaign may not have a market schedule yet. */ }
    }
    return setup.SceneAudio.DISTRICT_KEYS[State.passage] || null;
};
setup.SceneAudio.isPrologueCell = function () {
    if (typeof State === "undefined" || !State.passage) return false;
    return State.passage === "Start" || State.passage === "BastionAdmission"
        || State.passage.startsWith("Quarantine") || State.passage.startsWith("Admission");
};
setup.SceneAudio.isOutside = function () {
    return Boolean(setup.BastionWeather && typeof setup.BastionWeather.isOutdoors === "function"
        && setup.BastionWeather.isOutdoors());
};
setup.SceneAudio.weatherForScene = function () {
    /* Exterior audio is tied to actual weather. Never simulate rain inside. */
    if (!setup.SceneAudio.isOutside()) return null;
    if (setup.SceneAudio._eventWeather) return setup.SceneAudio._eventWeather;
    if (!setup.BastionWeather || typeof setup.BastionWeather.current !== "function") return null;
    const weather = setup.BastionWeather.current();
    return weather === "rain" ? "rain" : ["wind", "ash"].includes(weather) ? "ash" : null;
};
/* A neutral reset API is kept for compatibility. Real music plays only in specific scenes.
 * Its schedule is local to this playback session, derived without consuming
 * the game's random generator, and does not change a saved campaign state. */
setup.SceneAudio.resetInterlude = function () {
    setup.SceneAudio._interludeKey = null;
    setup.SceneAudio._nextInterludeMinute = null;
    setup.SceneAudio._lastWorldMinute = null;
    setup.SceneAudio._interludeSerial = 0;
};
setup.SceneAudio.worldMinute = function () {
    if (!setup.WorldState || typeof setup.WorldState.absoluteMinute !== "function") return null;
    const result = Number(setup.WorldState.absoluteMinute());
    return Number.isFinite(result) ? result : null;
};
/* Music never touches the gameplay RNG or save.  The world receives a
 * variety of moods rather than the same dark track every time.  A mourning
 * scene may favour the violin of Bleeding Out, but no cue is compulsory. */
setup.SceneAudio.pickInterlude = function (passage, minute) {
    const name = String(passage || "");
    const index = setup.SceneAudio._interludeSerial;
    if (/Mourn|Memorial|Funeral|Grief|Burial|Condemned|Bereav|Farewell|Loss/i.test(name)) {
        return "bleedingOut";
    }
    if (/Burner|Revolt|Riot|Siege|Tribute|Punishment|Execution/i.test(name)) {
        return index % 3 === 1 ? "piano" : "insistent";
    }
    if (/Investigat|Council|Assembly|Guard|Barracks|Trial|Accus/i.test(name)) {
        return index % 3 === 2 ? "insistent" : "piano";
    }
    if (/Infirmary|Quarantine|Recovery|LowerDistrict|Mycelium|Housing|Home/i.test(name)) {
        return index % 3 === 1 ? "bleedingOut" : "emptyCity";
    }
    return setup.SceneAudio.INTERLUDE_KEYS[(index + Math.floor(minute / 1440)) % setup.SceneAudio.INTERLUDE_KEYS.length];
};
setup.SceneAudio.musicForScene = function () {
    if (typeof State === "undefined") return null;
    if (State.passage === "AssemblyRootCell") return "cavern";
    if (State.passage === "BastionBurnerFall") return "shadows";
    if (State.passage === "Intro") return "intro";
    if (State.passage === "BastionLowerHealer") return "healerRitual";
    if (State.passage === "BastionBossResidence") return "gramophoneJazz";
    if (State.passage === "BastionUpperGamingHouse") return "gramophoneNights";
    if (!setup.SceneAudio.isPlayingWorld()) return null;
    const now = setup.SceneAudio.worldMinute();
    if (now === null) return null;
    if (setup.SceneAudio._lastWorldMinute !== null && now < setup.SceneAudio._lastWorldMinute) {
        // Loading an earlier save must not freeze a far-future audio timer.
        setup.SceneAudio.resetInterlude();
    }
    setup.SceneAudio._lastWorldMinute = now;
    if (setup.SceneAudio._interludeKey) return setup.SceneAudio._interludeKey;
    if (setup.SceneAudio._nextInterludeMinute === null) {
        setup.SceneAudio._nextInterludeMinute = now + 150 + (Math.floor(now) % 95);
        return null;
    }
    if (now < setup.SceneAudio._nextInterludeMinute) return null;
    const key = setup.SceneAudio.pickInterlude(State.passage, now);
    setup.SceneAudio._interludeKey = key;
    setup.SceneAudio._nextInterludeMinute = null;
    setup.SceneAudio._interludeSerial += 1;
    return key;
};
setup.SceneAudio.isInfirmaryScene = function () {
    return typeof State !== "undefined" && [
        "BastionInfirmaryArrival", "InfirmaryQueueScene", "InfirmaryFinished", "BastionSurvivalRecovery", "BastionLowerHealer"
    ].includes(State.passage);
};
setup.SceneAudio.cancelCough = function () {
    if (setup.SceneAudio._coughTimer !== null && typeof clearTimeout === "function") {
        clearTimeout(setup.SceneAudio._coughTimer);
    }
    setup.SceneAudio._coughTimer = null;
    for (const key of ["cough", "cough2"]) {
        const sound = setup.SceneAudio._tracks[key];
        if (sound && typeof sound.pause === "function") sound.pause();
    }
};
setup.SceneAudio.scheduleCough = function () {
    if (setup.SceneAudio._coughTimer !== null || typeof setTimeout !== "function") return;
    const intervals = [7600, 22000, 31500, 18500, 26400, 38600];
    const delay = intervals[setup.SceneAudio._coughCount % intervals.length];
    setup.SceneAudio._coughTimer = setTimeout(() => {
        setup.SceneAudio._coughTimer = null;
        if (!setup.SceneAudio._unlocked || setup.SceneAudio._pausedForVisibility
            || !setup.SceneAudio.isInfirmaryScene()
            || setup.SceneAudio.level("ambience") <= 0) return;
        const coughKey = setup.SceneAudio._coughCount % 2 === 0 ? "cough" : "cough2";
        const cough = setup.SceneAudio.createTrack(coughKey);
        if (cough && !cough._soupirUnavailable) {
            try {
                cough.pause();
                cough.currentTime = 0;
                cough.volume = Math.min(1, setup.SceneAudio.BASE_VOLUME[coughKey] * setup.SceneAudio.level("ambience"));
                const result = cough.play();
                if (result && typeof result.catch === "function") result.catch(() => {});
            } catch (error) { /* A failed cough never blocks the infirmary. */ }
        }
        setup.SceneAudio._coughCount += 1;
        setup.SceneAudio.scheduleCough();
    }, delay);
    if (setup.SceneAudio._coughTimer && typeof setup.SceneAudio._coughTimer.unref === "function") {
        setup.SceneAudio._coughTimer.unref(); // deterministic Node tests should not keep running
    }
};
/* Small recorded gestures are not ambience loops: we hear writing only in
 * Council offices and a distant altercation only occasionally in the bar.
 * Real-time scheduling never advances world time or consumes the gameplay RNG.
 * All timers and one-shots are cancelled when leaving their location. */
setup.SceneAudio.isCouncilWritingScene = function () {
    return typeof State !== "undefined" && [
        "BastionCouncilHouse", "CouncilRegistersOffice", "CouncilPermitsOffice",
        "CouncilHousingOffice", "CouncilArchives", "CouncilInvestigationsOffice"
    ].includes(State.passage);
};
setup.SceneAudio.isBarScene = function () {
    return typeof State !== "undefined" && State.passage === "BastionLowerBar";
};
setup.SceneAudio.playSpot = function (key) {
    if (setup.SceneAudio.MUSIC_KEYS.includes(key) && setup.SceneAudio.humSilenceActive()) return false;
    if (!setup.SceneAudio._unlocked || setup.SceneAudio._pausedForVisibility
        || setup.SceneAudio.level("ambience") <= 0) return false;
    if (key === "writing" && !setup.SceneAudio.isCouncilWritingScene()) return false;
    if (key === "barBrawl" && !setup.SceneAudio.isBarScene()) return false;
    const sound = setup.SceneAudio.createTrack(key);
    if (!sound || sound._soupirUnavailable) return false;
    const marker = key === "writing" ? "_writingPlaying" : "_barBrawlPlaying";
    try {
        sound.pause();
        sound.currentTime = 0;
        sound.volume = Math.min(1, setup.SceneAudio.BASE_VOLUME[key] * setup.SceneAudio.level("ambience"));
        setup.SceneAudio[marker] = true;
        const attempt = sound.play();
        if (attempt && typeof attempt.catch === "function") attempt.catch(() => {
            setup.SceneAudio[marker] = false;
        });
        setup.SceneAudio.sync();
        return true;
    } catch (error) {
        setup.SceneAudio[marker] = false;
        return false;
    }
};
setup.SceneAudio.cancelWriting = function () {
    if (setup.SceneAudio._writingTimer !== null && typeof clearTimeout === "function") {
        clearTimeout(setup.SceneAudio._writingTimer);
    }
    setup.SceneAudio._writingTimer = null;
    setup.SceneAudio._writingPlaying = false;
    const sound = setup.SceneAudio._tracks.writing;
    if (sound && typeof sound.pause === "function") sound.pause();
};
setup.SceneAudio.scheduleWriting = function () {
    if (setup.SceneAudio._writingTimer !== null || setup.SceneAudio._writingPlaying
        || typeof setTimeout !== "function") return;
    const delays = [24000, 42000, 33000, 57000, 46000];
    const delay = delays[setup.SceneAudio._writingCount % delays.length];
    setup.SceneAudio._writingTimer = setTimeout(() => {
        setup.SceneAudio._writingTimer = null;
        if (!setup.SceneAudio.isCouncilWritingScene() || setup.SceneAudio._pausedForVisibility
            || setup.SceneAudio.level("ambience") <= 0) return;
        setup.SceneAudio._writingCount += 1;
        setup.SceneAudio.playSpot("writing");
        // Wait until the short recording ends before scheduling the next one.
        // In environments without ended events, allow a new cue after a delay.
        if (!setup.SceneAudio._writingPlaying) setup.SceneAudio.scheduleWriting();
    }, delay);
    if (setup.SceneAudio._writingTimer && typeof setup.SceneAudio._writingTimer.unref === "function") {
        setup.SceneAudio._writingTimer.unref();
    }
};
setup.SceneAudio.cancelBarBrawl = function () {
    if (setup.SceneAudio._barBrawlTimer !== null && typeof clearTimeout === "function") {
        clearTimeout(setup.SceneAudio._barBrawlTimer);
    }
    setup.SceneAudio._barBrawlTimer = null;
    setup.SceneAudio._barBrawlPlaying = false;
    setup.SceneAudio._barBrawlVisitSpent = false;
    const sound = setup.SceneAudio._tracks.barBrawl;
    if (sound && typeof sound.pause === "function") sound.pause();
};
setup.SceneAudio.scheduleBarBrawl = function () {
    if (setup.SceneAudio._barBrawlTimer !== null || setup.SceneAudio._barBrawlVisitSpent
        || typeof setTimeout !== "function") return;
    const delays = [71000, 104000, 83000, 126000];
    const delay = delays[setup.SceneAudio._barBrawlCount % delays.length];
    setup.SceneAudio._barBrawlTimer = setTimeout(() => {
        setup.SceneAudio._barBrawlTimer = null;
        if (!setup.SceneAudio.isBarScene() || setup.SceneAudio._pausedForVisibility
            || setup.SceneAudio.level("ambience") <= 0) return;
        setup.SceneAudio._barBrawlVisitSpent = true;
        setup.SceneAudio._barBrawlCount += 1;
        setup.SceneAudio.playSpot("barBrawl");
    }, delay);
    if (setup.SceneAudio._barBrawlTimer && typeof setup.SceneAudio._barBrawlTimer.unref === "function") {
        setup.SceneAudio._barBrawlTimer.unref();
    }
};
/* Additional authentic field recordings.  Every time-based cue is isolated
 * from the world clock, saves and the gameplay RNG.  Leaving a location or
 * disabling ambience immediately stops its pending/playing recordings. */
setup.SceneAudio.cancelAmbientSpot = function () {
    const A = setup.SceneAudio;
    if (A._spotTimer !== null && typeof clearTimeout === "function") clearTimeout(A._spotTimer);
    if (A._spotStopTimer !== null && typeof clearTimeout === "function") clearTimeout(A._spotStopTimer);
    A._spotTimer = A._spotStopTimer = null;
    if (A._spotKey) {
        const sound = A._tracks[A._spotKey];
        if (sound && typeof sound.pause === "function") sound.pause();
    }
    A._spotKey = null;
    A._spotToken += 1;
};
setup.SceneAudio.finishAmbientSpot = function (key) {
    const A = setup.SceneAudio;
    if (A._spotKey !== key) return;
    if (A._spotStopTimer !== null && typeof clearTimeout === "function") clearTimeout(A._spotStopTimer);
    A._spotStopTimer = null;
    A._spotKey = null;
    A.scheduleAmbientSpot();
};
setup.SceneAudio.pickAmbientSpot = function (scene, eligible) {
    const A = setup.SceneAudio;
    // Entering a shop sounds its bell first; a second visit can still be busy.
    if (A._spotCount === 0 && scene === "BastionLowerLender" && eligible.includes("shopBell")) return "shopBell";
    if (A._spotCount === 0 && scene === "BastionLowerMaterialDealer" && eligible.includes("dealerDoor")) return "dealerDoor";
    if (A._spotCount === 1 && ["BastionLowerLender", "BastionLowerMaterialDealer"].includes(scene)
        && eligible.includes("doorLatch")) return "doorLatch";
    if (A._spotCount === 0 && scene === "CouncilHearingRoom" && eligible.includes("councilGavel")) {
        A._spotRarePlayed = true;
        return "councilGavel";
    }
    // The Cell rotates through all three variants before repeating, across visits.
    if (scene === "AssemblyRootCell") return eligible[A._spotSerial % eligible.length];
    const common = eligible.filter(k => !A.RARE_SPOTS.includes(k));
    if (!A._spotRarePlayed && A._spotCount >= 3 && eligible.some(k => A.RARE_SPOTS.includes(k))
        && A.fxRandom() < 0.12) {
        A._spotRarePlayed = true;
        const rare = eligible.filter(k => A.RARE_SPOTS.includes(k));
        return rare[Math.floor(A.fxRandom() * rare.length)];
    }
    const pool = common.length ? common : eligible;
    const fresh = pool.length > 1 ? pool.filter(k => k !== A._spotLastKey) : pool;
    return fresh[Math.floor(A.fxRandom() * fresh.length)];
};
setup.SceneAudio.scheduleAmbientSpot = function () {
    const A = setup.SceneAudio;
    const scene = A._spotScene;
    const keys = A.SPOT_POOLS[scene];
    const limit = A.ENTRY_ONLY[scene] || Infinity;
    const eligible = keys && keys.filter(k => A.MUSIC_KEYS.includes(k) ? A.level("music") > 0 && !A.humSilenceActive() : A.level("ambience") > 0);
    if (!scene || !eligible || !eligible.length || A._spotTimer !== null || A._spotKey
        || A._spotCount >= limit || typeof setTimeout !== "function") return;
    const initial = A._spotCount === 0;
    const direct = initial && ["BastionLowerLender", "BastionLowerMaterialDealer", "BastionInsectFightPit", "CouncilHearingRoom"].includes(scene);
    const pairedDoor = A._spotCount === 1 && ["BastionLowerLender", "BastionLowerMaterialDealer"].includes(scene);
    const rareSolo = scene === "BastionLowerRestaurant";
    // The delay starts AFTER the preceding cue finishes. Random jitter is
    // private to audio: no saved-game RNG, state or clock changes.
    const delay = direct ? 900 : pairedDoor ? 2500 : rareSolo ? 90000 :
        A.SPOT_INTERVAL_MS.min + Math.floor(A.fxRandom() * (A.SPOT_INTERVAL_MS.max - A.SPOT_INTERVAL_MS.min + 1));
    const token = A._spotToken;
    A._spotTimer = setTimeout(() => {
        A._spotTimer = null;
        if (token !== A._spotToken || !A._unlocked || A._pausedForVisibility
            || !A.isPlayingWorld() || A.level("ambience") <= 0
            || typeof State === "undefined" || State.passage !== scene) return;
        const available = keys.filter(k => A.MUSIC_KEYS.includes(k) ? A.level("music") > 0 && !A.humSilenceActive() : A.level("ambience") > 0);
        if (!available.length) return;
        const key = A.pickAmbientSpot(scene, available);
        A._spotCount += 1;
        A._spotSerial += 1;
        A._spotLastKey = key;
        const sound = A.createTrack(key);
        if (!sound || sound._soupirUnavailable) { A.scheduleAmbientSpot(); return; }
        A._spotKey = key;
        try {
            sound.pause(); sound.currentTime = 0;
            sound.volume = Math.min(1, A.BASE_VOLUME[key] * A.level("ambience"));
            const attempt = sound.play();
            if (attempt && typeof attempt.catch === "function") attempt.catch(() => {
                if (A._spotKey === key) A.finishAmbientSpot(key);
            });
            // A long field recording is only sampled for a short passing sound:
            // trucks, chariots and whispers may run for minutes in the raw source.
            // A finite 12s guard also recovers when embedded WebView never emits ended.
            A._spotStopTimer = setTimeout(() => {
                A._spotStopTimer = null;
                if (A._spotKey !== key || token !== A._spotToken) return;
                if (typeof sound.pause === "function") sound.pause();
                A.finishAmbientSpot(key);
            }, 12000);
            if (A._spotStopTimer && typeof A._spotStopTimer.unref === "function") A._spotStopTimer.unref();
            A.sync();
        } catch (error) { A.finishAmbientSpot(key); }
    }, delay);
    if (A._spotTimer && typeof A._spotTimer.unref === "function") A._spotTimer.unref();
};
// The historic organ is music, not a recurring footstep/gesture. Let it play
// once during a longer Upper District visit WITHOUT delaying ambient footsteps.
setup.SceneAudio.cancelUpperOrgan = function () {
    const A = setup.SceneAudio;
    if (A._upperOrganTimer !== null && typeof clearTimeout === "function") clearTimeout(A._upperOrganTimer);
    A._upperOrganTimer = null;
    const music = A._tracks.upperOrgan;
    if (music && typeof music.pause === "function") music.pause();
    A._upperOrganPlaying = false;
};
setup.SceneAudio.scheduleUpperOrgan = function () {
    const A = setup.SceneAudio;
    if (A._upperOrganTimer !== null || A._upperOrganVisitPlayed || A._upperOrganPlaying
        || typeof setTimeout !== "function") return;
    A._upperOrganTimer = setTimeout(() => {
        A._upperOrganTimer = null;
        if (!A._unlocked || A._pausedForVisibility || !A.isPlayingWorld()
            || typeof State === "undefined" || State.passage !== "BastionUpperDistrict"
            || A.level("music") <= 0 || A.humSilenceActive()) return;
        const music = A.createTrack("upperOrgan");
        A._upperOrganVisitPlayed = true;
        if (!music || music._soupirUnavailable) return;
        try {
            music.pause(); music.currentTime = 0;
            music.volume = Math.min(1, A.BASE_VOLUME.upperOrgan * A.level("music"));
            A._upperOrganPlaying = true;
            const p = music.play();
            if (p && typeof p.catch === "function") p.catch(() => { A._upperOrganPlaying = false; A.sync(); });
            A.sync();
        } catch (error) { A._upperOrganPlaying = false; }
    }, 30000);
    if (A._upperOrganTimer && typeof A._upperOrganTimer.unref === "function") A._upperOrganTimer.unref();
};
setup.SceneAudio.updateAmbientSpot = function (enabled) {
    const A = setup.SceneAudio;
    const nextScene = enabled && typeof State !== "undefined" && A.SPOT_POOLS[State.passage]
        ? State.passage : null;
    if (nextScene !== A._spotScene) {
        A.cancelAmbientSpot();
        A._spotScene = nextScene;
        A._spotCount = 0;
        A._spotRarePlayed = false;
        A._spotLastKey = null;
        if (nextScene === "BastionLowerHealer") {
            const music = A._tracks.healerRitual;
            if (music) { music.pause(); music.currentTime = 0; }
        }
    }
    if (nextScene) A.scheduleAmbientSpot();
};
setup.SceneAudio.unlockFromUserGesture = function () {
    setup.SceneAudio._unlocked = true;
    setup.SceneAudio.sync();
};
/* The title theme has no dedicated play button. Try to start it on opening
 * the title screen, where a WebView/browser permits autoplay. Browsers that
 * disallow audible autoplay will reject play(); the existing document-level
 * pointerdown/keydown listener then starts it at the first user gesture.
 * Never bypass the user's disabled Music setting or start sound on a hidden tab. */
setup.SceneAudio.tryTitleAutoplay = function () {
    if (setup.SceneAudio._unlocked || setup.SceneAudio._pausedForVisibility
        || typeof Audio !== "function" || typeof State === "undefined"
        || State.passage !== "Intro" || setup.SceneAudio.level("music") <= 0) return;
    const sound = setup.SceneAudio.createTrack("intro");
    if (!sound || sound._soupirUnavailable) return;
    sound.volume = Math.min(1, setup.SceneAudio.BASE_VOLUME.intro * setup.SceneAudio.level("music"));
    const stillAtTitle = () => typeof State !== "undefined" && State.passage === "Intro"
        && !setup.SceneAudio._pausedForVisibility && setup.SceneAudio.level("music") > 0;
    try {
        const result = sound.play();
        if (result && typeof result.then === "function") {
            result.then(() => {
                if (stillAtTitle()) {
                    setup.SceneAudio._unlocked = true;
                    setup.SceneAudio.sync();
                } else if (typeof sound.pause === "function") sound.pause();
            }, () => {
                /* Normal autoplay restriction: retry on the first user gesture. */
            });
        } else if (!sound.paused && stillAtTitle()) {
            setup.SceneAudio._unlocked = true;
            setup.SceneAudio.sync();
        }
    } catch (error) { /* Sound is optional; never block the title screen. */ }
};
setup.SceneAudio.setEventWeather = function (type) {
    setup.SceneAudio._eventWeather = ["ash", "rain"].includes(type) ? type : null;
    setup.SceneAudio.sync();
};
/* A physical disappearance overrides playback, never the player's saved sliders.
 * The public gathering and the spontaneous Hum event share this one predicate. */
setup.SceneAudio.humSilenceActive = function () {
    return Boolean((setup.HumActivity && typeof setup.HumActivity.mode === "function"
        && setup.HumActivity.mode() === "silence")
        || (setup.CommunityLife && typeof setup.CommunityLife.humSilentNow === "function"
        && setup.CommunityLife.humSilentNow()));
};
setup.SceneAudio.sync = function () {
    if (typeof document !== "undefined" && setup.WorldDiscoveries?.observeHum
        && setup.SceneAudio.isPlayingWorld() && setup.SceneAudio.humSilenceActive())
        setup.WorldDiscoveries.observeHum();
    if (!setup.SceneAudio._unlocked || typeof Audio !== "function") return;
    const visible = !setup.SceneAudio._pausedForVisibility;
    const active = visible && setup.SceneAudio.isPlayingWorld();
    const inCell = visible && setup.SceneAudio.isPrologueCell();
    const atTitle = visible && typeof State !== "undefined" && State.passage === "Intro";
    const ambience = setup.SceneAudio.level("ambience");
    const silentHum = active && setup.SceneAudio.humSilenceActive();
    const musicVolume = silentHum ? 0 : setup.SceneAudio.level("music");
    const weather = active ? setup.SceneAudio.weatherForScene() : null;
    const district = active ? setup.SceneAudio.districtForScene() : null;
    const music = musicVolume > 0 && (atTitle || active) ? setup.SceneAudio.musicForScene() : null;
    setup.SceneAudio.updateAmbientSpot(active && ambience > 0);
    const organScene = active && !silentHum && typeof State !== "undefined" && State.passage === "BastionUpperDistrict" && musicVolume > 0;
    if (organScene) setup.SceneAudio.scheduleUpperOrgan();
    else {
        if (typeof State === "undefined" || State.passage !== "BastionUpperDistrict") setup.SceneAudio._upperOrganVisitPlayed = false;
        setup.SceneAudio.cancelUpperOrgan();
    }
    const desired = new Set();
    if (ambience > 0) {
        if (inCell) desired.add("jail");
        if (active) {
            if (!silentHum) desired.add("hum");
            if (weather) desired.add(weather);
            if (district) desired.add(district);
        }
    }
    if (music && musicVolume > 0) desired.add(music);
    // Coughs and writing now share the regular 10-30 second spot scheduler;
    // their legacy independent timers are not started by sync (no pile-up).
    const barAltercation = active && ambience > 0 && setup.SceneAudio.isBarScene();
    if (barAltercation) setup.SceneAudio.scheduleBarBrawl();
    else setup.SceneAudio.cancelBarBrawl();
    if (barAltercation && setup.SceneAudio._barBrawlPlaying) desired.add("barBrawl");
    if (setup.SceneAudio._upperOrganPlaying && musicVolume > 0) desired.add("upperOrgan");
    if (setup.SceneAudio._spotKey && (setup.SceneAudio.MUSIC_KEYS.includes(setup.SceneAudio._spotKey) ? musicVolume > 0 : ambience > 0)) desired.add(setup.SceneAudio._spotKey);
    for (const key of Object.keys(setup.SceneAudio._tracks)) {
        const sound = setup.SceneAudio._tracks[key];
        if (!desired.has(key) && typeof sound.pause === "function") sound.pause();
    }
    for (const key of desired) {
        const sound = setup.SceneAudio.createTrack(key);
        if (!sound || sound._soupirUnavailable) continue;
        const isMusic = setup.SceneAudio.MUSIC_KEYS.includes(key);
        const volume = isMusic ? musicVolume : ambience;
        const ducking = key === "hum" && (weather || district || music
            || setup.SceneAudio._writingPlaying || setup.SceneAudio._barBrawlPlaying) ? 0.50 : 1;
        sound.volume = Math.min(1, setup.SceneAudio.BASE_VOLUME[key] * volume * ducking);
        if (sound.paused && typeof sound.play === "function") {
            try {
                /* An interlude may return hours later. Rewind ONLY when it is
                 * selected again, never automatically loop it on the ended event. */
                if (sound.ended === true && setup.SceneAudio.INTERLUDE_KEYS.includes(key)) {
                    try { sound.currentTime = 0; }
                    catch (error) {
                        setup.SceneAudio._interludeKey = null;
                        continue;
                    }
                }
                if (sound.ended === true && ["writing", "barBrawl", "healerRitual", "upperOrgan", ...setup.SceneAudio.SPOT_KEYS].includes(key)) continue;
                const promise = sound.play();
                if (promise && typeof promise.catch === "function") promise.catch(() => {
                    /* A later gesture may satisfy WebView autoplay restrictions. */
                });
            } catch (error) { /* Audio never blocks the game. */ }
        }
    }
};
setup.SceneAudio.addCreditsToSettings = function (select) {
    if (!select || typeof document === "undefined" || !document.createElement) return;
    const body = typeof select.closest === "function" && select.closest("#ui-dialog-body");
    if (!body) return;
    const copy = setup.SceneAudio.copy();
    let details = body.querySelector("#soupir-audio-credits");
    if (!details) {
        details = document.createElement("details");
        details.id = "soupir-audio-credits";
        details.className = "soupir-audio-credits";
        const summary = document.createElement("summary");
        summary.textContent = copy.credits;
        details.appendChild(summary);
        const note = document.createElement("p");
        note.textContent = copy.creditsNote;
        details.appendChild(note);
        const list = document.createElement("ul");
        for (const entry of setup.SceneAudio.CREDITS) {
            const item = document.createElement("li");
            if (entry.url) {
                const anchor = document.createElement("a");
                anchor.href = entry.url;
                anchor.target = "_blank";
                anchor.rel = "noopener noreferrer";
                anchor.textContent = entry.title;
                item.appendChild(anchor);
            } else item.appendChild(document.createTextNode(entry.title));
            item.appendChild(document.createTextNode(` — ${entry.author} (${entry.license === "pending" ? copy.pendingLicense : entry.license})`));
            if (["CC BY 3.0", "CC BY 4.0", "CC BY-NC 4.0", "Pixabay Content License"].includes(entry.license)) {
                item.appendChild(document.createTextNode(" — "));
                const licenseLink = document.createElement("a");
                licenseLink.href = entry.license === "Pixabay Content License"
                    ? "https://pixabay.com/service/terms/#license"
                    : entry.license === "CC BY 3.0"
                        ? "https://creativecommons.org/licenses/by/3.0/"
                    : entry.license === "CC BY-NC 4.0"
                        ? "https://creativecommons.org/licenses/by-nc/4.0/"
                        : "https://creativecommons.org/licenses/by/4.0/";
                licenseLink.target = "_blank";
                licenseLink.rel = "noopener noreferrer";
                licenseLink.textContent = entry.license;
                item.appendChild(licenseLink);
            }
            list.appendChild(item);
        }
        details.appendChild(list);
        body.appendChild(details);
    }
    const summary = details.querySelector("summary");
    if (summary) summary.textContent = copy.credits;
    const note = details.querySelector("p");
    if (note) note.textContent = copy.creditsNote;
};
setup.SceneAudio.localizeSettingsDialog = function () {
    if (typeof document === "undefined" || typeof document.querySelector !== "function") return;
    const copy = setup.SceneAudio.copy();
    [["soupirambiencevolume", "ambience"], ["soupirmusicvolume", "music"]].forEach(([id, key]) => {
        const select = document.querySelector(`#setting-control-${id}`);
        if (!select || !select.options || select.options.length !== setup.SceneAudio.LEVEL_IDS.length) return;
        Array.from(select.options).forEach((option, index) => {
            option.textContent = copy[setup.SceneAudio.LEVEL_IDS[index]];
        });
        const label = document.querySelector(`#setting-label-${id}`)
            || document.querySelector(`label[for="${select.id}"]`);
        const description = document.querySelector(`#setting-desc-${id}`);
        if (label) label.textContent = copy[key];
        if (description) description.textContent = copy[key + "Desc"];
        if (key === "ambience") setup.SceneAudio.addCreditsToSettings(select);
    });
};
if (typeof Setting !== "undefined" && typeof Setting.addList === "function") {
    const copy = setup.SceneAudio.copy();
    Setting.addList("soupirAmbienceVolume", {
        label: copy.ambience, desc: copy.ambienceDesc,
        list: setup.SceneAudio.LEVEL_IDS, default: "low",
        onInit() { setup.SceneAudio.sync(); },
        onChange() { setup.SceneAudio.localizeSettingsDialog(); setup.SceneAudio.sync(); }
    });
    Setting.addList("soupirMusicVolume", {
        label: copy.music, desc: copy.musicDesc,
        list: setup.SceneAudio.LEVEL_IDS, default: "low",
        onInit() { setup.SceneAudio.sync(); },
        onChange() { setup.SceneAudio.localizeSettingsDialog(); setup.SceneAudio.sync(); }
    });
}
if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    const unlock = () => {
        setup.SceneAudio.unlockFromUserGesture();
    };
    document.addEventListener("pointerdown", unlock, { passive: true });
    document.addEventListener("keydown", unlock);
    document.addEventListener("visibilitychange", () => {
        setup.SceneAudio._pausedForVisibility = document.hidden === true;
        setup.SceneAudio.sync();
    });
}
if (typeof $ === "function") {
    $(document).on(":dialogopened", () => setup.SceneAudio.localizeSettingsDialog());
    $(document).on(":passagedisplay", () => {
        setup.SceneAudio._eventWeather = null;
        if (typeof State !== "undefined" && State.passage === "Intro") {
            setup.SceneAudio.resetInterlude();
            setup.SceneAudio.tryTitleAutoplay();
        }
        setup.SceneAudio.sync();
    });
    $(document).on(":dialogclosed", () => {
        setup.SceneAudio._eventWeather = null;
        setup.SceneAudio.sync();
    });
}
