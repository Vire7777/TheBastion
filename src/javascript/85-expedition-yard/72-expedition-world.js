"use strict";
/* SOUPIR v0.3.51. Test-only expedition V2; never mutates campaign state. */
(() => {
    const P = setup.ExpeditionLab;
    if (!P || P.world351) return;
    const W = P.world351 = {};
    const DIR = P.DIRECTIONS;

    // v0.3.53: thirteen convoy landscapes, with the original ruined city restored
    // alongside the twelve natural environments (the new panoramas remain wild).
    W.ROAD_BIOMES = Object.freeze([
        "forest-sparse", "forest-dense", "forest-very-dense", "ruins", "mountains", "lake",
        "forest-highlands", "forest-abyss", "forest-tunnel", "rail-viaduct",
        "marsh", "ash-desert", "mountain-high"
    ]);
    W.ROAD_LABELS = {
        "forest-sparse": {fr:"Forêt clairsemée",en:"Sparse forest",es:"Bosque disperso",hu:"Ritkás erdő"},
        "forest-dense": {fr:"Forêt dense",en:"Dense forest",es:"Bosque denso",hu:"Sűrű erdő"},
        "forest-very-dense": {fr:"Forêt très dense",en:"Very dense forest",es:"Bosque muy denso",hu:"Nagyon sűrű erdő"},
        "mountains": {fr:"Montagnes",en:"Mountains",es:"Montañas",hu:"Hegyek"},
        "lake": {fr:"Lac cendré",en:"Ashen lake",es:"Lago ceniciento",hu:"Hamus tó"},
        "ruins": {fr:"Ville en ruines",en:"Ruined city",es:"Ciudad en ruinas",hu:"Romváros"},
        "forest-highlands": {fr:"Forêts des hautes collines",en:"Forested highlands",es:"Bosques de las colinas altas",hu:"Fás hegyvidék"},
        "forest-abyss": {fr:"Forêt profonde et hostile",en:"Hostile deep forest",es:"Bosque profundo y hostil",hu:"Veszélyes mélyerdő"},
        "forest-tunnel": {fr:"Tunnel de forêt",en:"Forest tunnel",es:"Túnel forestal",hu:"Erdei alagút"},
        "rail-viaduct": {fr:"Viaduc de l'ancienne voie ferrée",en:"Old railway viaduct",es:"Viaducto de la vieja vía férrea",hu:"Régi vasúti viadukt"},
        "marsh": {fr:"Marais sous la cendre",en:"Ash-choked marsh",es:"Pantano bajo la ceniza",hu:"Hamuval borított mocsár"},
        "ash-desert": {fr:"Désert de cendre",en:"Ash desert",es:"Desierto de ceniza",hu:"Hamusivatag"},
        "mountain-high": {fr:"Haut col de montagne",en:"High mountain pass",es:"Paso de alta montaña",hu:"Magashegyi hágó"}
    };
    const key = (q, r) => `${q},${r}`;
    const dist = (a, b) => Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.q + a.r - b.q - b.r));
    const add = (a, b) => ({q:a.q+b[0],r:a.r+b[1]});
    const rings = (radius) => {
        const out=[];
        for(let q=-radius;q<=radius;q++)for(let r=-radius;r<=radius;r++)if(Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))<=radius)out.push({q,r});
        return out;
    };
    const allRoom = rings(3);
    W.CATEGORIES = {
        clearing:{mark:"\u25cb",group:"quiet",rarity:0},
        forest_sparse:{mark:"\u2663",group:"terrain",rarity:0},
        forest_dense:{mark:"\u2660",group:"terrain",rarity:0},
        forest_thick:{mark:"\u2665",group:"terrain",rarity:0},
        ash_mud:{mark:"\u2248",group:"terrain",rarity:1},
        unstable:{mark:"\u26a0",group:"terrain",rarity:1},
        burnt_ground:{mark:"\u2737",group:"terrain",rarity:1},
        hills:{mark:"\u25b2",group:"terrain",rarity:0},
        river:{mark:"\u224b",group:"terrain",rarity:0},
        lake:{mark:"\u25e0",group:"terrain",rarity:0},
        ruins:{mark:"\u2302",group:"resource",rarity:1},
        ronde:{mark:"\u25ce",group:"resource",rarity:1},
        crocheuse:{mark:"\u2722",group:"threat",rarity:3},
        mange_douce:{mark:"\u273f",group:"threat",rarity:3},
        verrier:{mark:"\u2727",group:"wonder",rarity:0},
        ignifere:{mark:"\u2736",group:"threat",rarity:3},
        voilard:{mark:"\u279a",group:"wonder",rarity:0},
        soot_viper:{mark:"\u223f",group:"threat",rarity:2},
        saw_winged_locusts:{mark:"\u273b",group:"threat",rarity:1},
        glass_flowers:{mark:"\u2740",group:"wonder",rarity:0},
        smoke_hornets:{mark:"\u2731",group:"threat",rarity:2},
        grey_weavers:{mark:"\u2297",group:"threat",rarity:1},
        iron_eater:{mark:"\u2699",group:"threat",rarity:2},
        cendrier:{mark:"\u2739",group:"threat",rarity:2},
        black_pocket:{mark:"\u25c9",group:"resource",rarity:0},
        broutemousse:{mark:"\u2667",group:"resource",rarity:0},
        insect_clash:{mark:"\u2733",group:"threat",rarity:2}
    };
    const HABITATS = {
        ronde:["forest_sparse","forest_dense","forest_thick","ash_mud","river","clearing"],
        crocheuse:["forest_sparse","forest_dense","forest_thick","clearing"],
        mange_douce:["forest_sparse","forest_dense","forest_thick","clearing","lake","ash_mud"],
        verrier:["ruins","hills","unstable"],
        ignifere:["burnt_ground","ruins","unstable"],
        voilard:["forest_sparse","forest_dense","hills"],
        soot_viper:["forest_sparse","hills","clearing","ash_mud"],
        saw_winged_locusts:["clearing","ash_mud","hills"],
        glass_flowers:["hills","clearing","burnt_ground"],
        smoke_hornets:["hills","unstable"],
        grey_weavers:["forest_dense","forest_thick"],
        iron_eater:["hills","burnt_ground","ruins"],
        cendrier:["hills","burnt_ground","ash_mud","ruins"],
        black_pocket:["lake","river","ash_mud"],
        broutemousse:["hills","unstable"],
        insect_clash:["forest_sparse","forest_dense","forest_thick","ash_mud"]
    };
    const LABELS = {
        clearing:["Clairi\u00e8re","Clearing"],forest_sparse:["For\u00eat clairsem\u00e9e","Sparse forest"],forest_dense:["For\u00eat dense","Dense forest"],forest_thick:["For\u00eat imp\u00e9n\u00e9trable","Thick forest"],ash_mud:["Boue de cendre","Ash mud"],unstable:["Sol instable","Unstable ground"],burnt_ground:["Plaine br\u00fbl\u00e9e","Burnt plain"],hills:["Collines","Hills"],river:["Rivi\u00e8re","River"],lake:["Lac ou mare","Lake or pond"],ruins:["Ruines de l'Avant-Monde","Old World ruins"],ronde:["Rondes","Rondes"],crocheuse:["Crocheuses","Crocheuses"],mange_douce:["Mange-Douce","Mange-Douce"],verrier:["Verriers","Verriers"],ignifere:["Ignif\u00e8res","Ignif\u00e8res"],voilard:["Voilards","Voilards"],soot_viper:["Vip\u00e8re de suie","Soot viper"],saw_winged_locusts:["Criquets aux ailes dentel\u00e9es","Serrated-wing locusts"],glass_flowers:["Fleurs de verre","Glass flowers"],smoke_hornets:["Frelons-fum\u00e9e","Smoke hornets"],grey_weavers:["Tisseurs gris","Grey weavers"],iron_eater:["Mange-Fer","Metal-eater"],cendrier:["Cendriers","Ash crawlers"],black_pocket:["Poche-Noire","Black pocket"],broutemousse:["Broutemousse","Moss grazer"],insect_clash:["Insectes et myc\u00e9lium","Insects and mycelium"]
    };
    const TEXT = {
        fr:{
            mapMetal351:"Des pi\u00e8ces m\u00e9talliques sont endommag\u00e9es.",mapFood351:"Une partie des provisions a disparu.",mapMetalLabel351:"Mat\u00e9riel",mapFoodLabel351:"Vivres",
            hexGuide:"Explorez les cases adjacentes. Orientation d\u00e9voile uniquement les contours jusqu'\u00e0 sa port\u00e9e ; seule une case visit\u00e9e r\u00e9v\u00e8le son contenu. Les lieux sont persistants : revenez au camion pour repartir.",
            mapTiles351:"Cases de la carte",mapSeen351:"Cases d\u00e9couvertes",mapSight351:"Port\u00e9e d'Orientation",mapUnknown351:"Zone encore inconnue",mapAgain351:"Vous retraversez un lieu d\u00e9j\u00e0 explor\u00e9. Le paysage garde les traces de votre passage.",mapCalm351:"Pour une fois, le terrain laisse passer le groupe sans autre obstacle. Ce r\u00e9pit est pr\u00e9cieux.",mapResidual351:"Des traces nouvelles apparaissent sur le passage. Vous ralentissez, mais le groupe traverse sans incident majeur.",mapRisk351:"Le danger n'a pas compl\u00e8tement quitt\u00e9 les lieux. La tension augmente sur le chemin du retour.",mapExhaust351:"Le site a d\u00e9j\u00e0 \u00e9t\u00e9 exploit\u00e9. Impossible de pr\u00e9lever une seconde fois les m\u00eames ressources.",mapGather351:"Cette r\u00e9colte est termin\u00e9e. La case ne donnera plus de ressources pendant cette exp\u00e9dition.",mapLook351:"Vous prenez le temps d'observer et de comprendre le lieu. L'information ne se r\u00e9v\u00e8le qu'apr\u00e8s votre choix.",mapCaution351:"Vous choisissez une approche prudente et pr\u00e9servez l'\u00e9quipe.",mapFight351:"Le groupe tient sa position face \u00e0 la menace.",mapRiskAction351:"La man\u0153uvre se passe mal. ",mapStudy351:"Examiner les signes inhabituels",mapGatherAction351:"Tenter un pr\u00e9l\u00e8vement unique",mapProtect351:"Mettre l'\u00e9quipe \u00e0 l'abri",mapFace351:"Tenir le terrain et repousser le danger",mapWalk351:"Continuer prudemment",mapRetreat351:"Se retirer sans insister",mapRelief351:"Lieu de r\u00e9pit",mapUnexploited351:"Le gisement est encore intact : une seule tentative reste possible.",mapDescription351:"Les compagnons se rapprochent. Le lieu exige une d\u00e9cision.",mapQuiet351:"Le bruit des pas ralentit. Rien ne surgit ici ; quelques respirations suffisent \u00e0 rendre le silence presque incroyable.",mapCanReturn351:"Vous avez retrouv\u00e9 le camion. Vous pouvez d\u00e9charger les bless\u00e9s et repartir les chercher.",mapTravel351:"Le groupe traverse les terres sous la cendre, d'un hexagone \u00e0 l'autre.",mapSpecies351:"Une pr\u00e9sence li\u00e9e \u00e0 {name} marque ce lieu. Sa nature exacte ne justifie aucune invention : observer, contourner ou intervenir comporte des cons\u00e9quences.",mapTerrain351:"Vous atteignez : {name}. Les circonstances du terrain d\u00e9terminent ce qu'il est raisonnable de tenter.",mapResource351:"Vous d\u00e9couvrez : {name}. Le groupe peut essayer une seule collecte, sans garantie de succ\u00e8s.",mapScenic351:"Vous d\u00e9couvrez : {name}. Le spectacle n'est pas forc\u00e9ment hostile ; il vaut parfois mieux regarder qu'attaquer.",roadEnvironment351:"Paysage travers\u00e9",roadNext351:"La route continue entre deux rencontres. Le paysage change progressivement.",terrainNote351:"Chaque case poss\u00e8de un terrain et une rencontre persistants. Toutes les cases ne sont pas dangereuses."
        },
        en:{
            mapMetal351:"Metal gear has been damaged.",mapFood351:"Part of the provisions is lost.",mapMetalLabel351:"Equipment",mapFoodLabel351:"Food",
            hexGuide:"Move to adjacent hexes. Navigation reveals outlines within its range only; a tile reveals its contents only when visited. Places persist. Return to the truck to leave.",
            mapTiles351:"Map tiles",mapSeen351:"Discovered tiles",mapSight351:"Navigation range",mapUnknown351:"Unknown area",mapAgain351:"You cross a place you have already explored. Your earlier passage has left its traces.",mapCalm351:"For once, the land lets the group pass unhindered. Everyone treasures the respite.",mapResidual351:"New traces cross your old route. You slow down but pass without a major incident.",mapRisk351:"The danger has not fully left this place. Tension rises during the return.",mapExhaust351:"The site has already been harvested. The same resources cannot be collected a second time.",mapGather351:"This gathering is complete. The tile cannot produce more resources during this expedition.",mapLook351:"You take time to study the place. Information is revealed only after you choose to investigate.",mapCaution351:"You approach with care and shield the group.",mapFight351:"The group holds its position against the threat.",mapRiskAction351:"The manoeuvre goes badly. ",mapStudy351:"Examine the unusual signs",mapGatherAction351:"Attempt a one-time collection",mapProtect351:"Shelter the group",mapFace351:"Hold ground and repel the threat",mapWalk351:"Proceed cautiously",mapRetreat351:"Withdraw without pressing your luck",mapRelief351:"A place of respite",mapUnexploited351:"The site is still untouched. A single attempt remains.",mapDescription351:"The crew huddles together. The place demands a decision.",mapQuiet351:"Footsteps slow. Nothing emerges here; a few quiet breaths make the silence feel unreal.",mapCanReturn351:"You have reached the truck. You can unload wounded companions or go back to rescue others.",mapTravel351:"The team crosses the ash-covered wilderness, one hex at a time.",mapSpecies351:"Signs of {name} mark this place. Its exact nature must remain faithful to the established lore: observe, avoid, or intervene.",mapTerrain351:"You reach {name}. The terrain shapes what the crew can safely attempt.",mapResource351:"You discover {name}. The group may try one collection, with no guarantee of success.",mapScenic351:"You discover {name}. Not every encounter is hostile; sometimes watching is wiser than fighting.",roadEnvironment351:"Passing landscape",roadNext351:"The truck rolls on between encounters. The scenery changes gradually.",terrainNote351:"Every hex has a persistent terrain and encounter. Not every tile is dangerous."
        },
        es:{
            mapMetal351:"El equipo met\u00e1lico ha sufrido da\u00f1os.",mapFood351:"Se han perdido provisiones.",mapMetalLabel351:"Equipo",mapFoodLabel351:"V\u00edveres",
            hexGuide:"Avanza a hex\u00e1gonos adyacentes. Orientaci\u00f3n solo revela los contornos a su alcance; el contenido se descubre al visitar cada casilla. Regresa al cami\u00f3n.",
            mapTiles351:"Casillas",mapSeen351:"Casillas descubiertas",mapSight351:"Alcance de Orientaci\u00f3n",mapUnknown351:"Zona desconocida",mapAgain351:"Cruzas un lugar ya explorado. Las huellas de tu paso permanecen.",mapCalm351:"Por una vez, el grupo atraviesa el lugar sin problemas.",mapResidual351:"Nuevas huellas se cruzan con las antiguas, pero el grupo sigue adelante.",mapRisk351:"El peligro no ha desaparecido por completo. Aumenta la tensi\u00f3n.",mapExhaust351:"El lugar ya ha sido explotado. No se pueden obtener recursos infinitos.",mapGather351:"La recolecci\u00f3n termina. No habr\u00e1 m\u00e1s recursos en esta casilla.",mapLook351:"El grupo examina el lugar con cuidado.",mapCaution351:"Avanzas con prudencia.",mapFight351:"El grupo enfrenta la amenaza.",mapRiskAction351:"La maniobra sale mal. ",mapStudy351:"Examinar las se\u00f1ales",mapGatherAction351:"Intentar una recolecci\u00f3n \u00fanica",mapProtect351:"Proteger al grupo",mapFace351:"Enfrentar la amenaza",mapWalk351:"Avanzar con cuidado",mapRetreat351:"Retirarse",mapRelief351:"Un respiro",mapUnexploited351:"Queda una sola oportunidad de recolecci\u00f3n.",mapDescription351:"El grupo debe tomar una decisi\u00f3n.",mapQuiet351:"Nada interrumpe la marcha. El silencio es un alivio.",mapCanReturn351:"Has vuelto al cami\u00f3n. Puedes dejar aqu\u00ed a los heridos.",mapTravel351:"El grupo atraviesa el mundo cubierto de ceniza.",mapSpecies351:"Aparecen rastros de {name}. Elige entre observar, evitar o intervenir.",mapTerrain351:"Llegas a {name}. El terreno obliga al grupo a decidir.",mapResource351:"Descubres {name}. Hay una sola oportunidad de recolecci\u00f3n.",mapScenic351:"Descubres {name}. No toda criatura representa una amenaza.",roadEnvironment351:"Paisaje",roadNext351:"El cami\u00f3n contin\u00faa su ruta.",terrainNote351:"Cada casilla conserva su terreno y sus encuentros."
        },
        hu:{
            mapMetal351:"A f\u00e9mfelszerel\u00e9s megs\u00e9r\u00fclt.",mapFood351:"\u00c9lelmiszer veszett el.",mapMetalLabel351:"Felszerel\u00e9s",mapFoodLabel351:"\u00c9lelem",
            hexGuide:"Csak szomsz\u00e9dos hatsz\u00f6gre l\u00e9phetsz. A T\u00e1j\u00e9koz\u00f3d\u00e1s csak a ter\u00fclet k\u00f6rvonal\u00e1t mutatja; a tartalmat bel\u00e9p\u00e9skor ismered meg. T\u00e9rj vissza a teheraut\u00f3hoz.",
            mapTiles351:"Mez\u0151k",mapSeen351:"Felfedezett mez\u0151k",mapSight351:"T\u00e1j\u00e9koz\u00f3d\u00e1s hat\u00f3t\u00e1vols\u00e1ga",mapUnknown351:"Ismeretlen ter\u00fclet",mapAgain351:"Ismert ter\u00fcleten j\u00e1rsz, a kor\u00e1bbi nyomok megmaradtak.",mapCalm351:"Ez\u00fattal akad\u00e1ly n\u00e9lk\u00fcl haladhat a csapat.",mapResidual351:"\u00daj nyomokat fedeztek fel, de komoly baj nincs.",mapRisk351:"A vesz\u00e9ly nem m\u00falt el, a fesz\u00fclts\u00e9g n\u0151.",mapExhaust351:"A forr\u00e1s kimer\u00fclt, nem gy\u0171jthet\u0151 \u00fajra.",mapGather351:"A gy\u0171jt\u00e9s v\u00e9get \u00e9rt, tov\u00e1bbi zs\u00e1km\u00e1ny nincs.",mapLook351:"A csapat megvizsg\u00e1lja a helyet.",mapCaution351:"\u00d3vatosan haladsz tov\u00e1bb.",mapFight351:"A csapat szembesz\u00e1ll a vesz\u00e9llyel.",mapRiskAction351:"A helyzet rosszul alakul. ",mapStudy351:"Nyomok megvizsg\u00e1l\u00e1sa",mapGatherAction351:"Egyszeri gy\u0171jt\u00e9s",mapProtect351:"A csapat meg\u00f3v\u00e1sa",mapFace351:"Vesz\u00e9ly elh\u00e1r\u00edt\u00e1sa",mapWalk351:"\u00d3vatos halad\u00e1s",mapRetreat351:"Visszavonul\u00e1s",mapRelief351:"Pihen\u0151hely",mapUnexploited351:"Egyszer lehet m\u00e9g gy\u0171jteni.",mapDescription351:"A csapat d\u00f6nt\u00e9s el\u0151tt \u00e1ll.",mapQuiet351:"Semmi sem zavarja a menetet. A csend megk\u00f6nnyebb\u00fcl\u00e9s.",mapCanReturn351:"Visszat\u00e9rt\u00e9l a teheraut\u00f3hoz; a sebes\u00fclteket itt hagyhatod.",mapTravel351:"A csapat \u00e1thalad a hamuval bor\u00edtott t\u00e1jon.",mapSpecies351:"{name} nyomai vannak itt. Figyelhetsz, kit\u00e9rhetsz vagy k\u00f6zbel\u00e9phetsz.",mapTerrain351:"El\u00e9rt\u00e9tek: {name}. D\u00f6ntened kell.",mapResource351:"Felfedezt\u00e9tek: {name}. Egy gy\u0171jt\u00e9si k\u00eds\u00e9rlet lehets\u00e9ges.",mapScenic351:"Felfedezt\u00e9tek: {name}. Nem minden \u00e9l\u0151l\u00e9ny ellens\u00e9ges.",roadEnvironment351:"T\u00e1j",roadNext351:"A teheraut\u00f3 halad tov\u00e1bb.",terrainNote351:"Minden mez\u0151 \u00e1llapota megmarad."
        }
    };
    for(const lang of ["fr","en","es","hu"])Object.assign(P.COPY[lang],TEXT[lang]);
    const TRANSLATED={
        es:{clearing:"Claro",forest_sparse:"Bosque disperso",forest_dense:"Bosque denso",forest_thick:"Bosque impenetrable",ash_mud:"Barro de ceniza",unstable:"Suelo inestable",burnt_ground:"Llanura quemada",hills:"Colinas",river:"Río",lake:"Lago o charca",ruins:"Ruinas del Mundo Antiguo",ronde:"Rondes",crocheuse:"Crocheuses",mange_douce:"Mange-Douce",verrier:"Verriers",ignifere:"Ignifères",voilard:"Voilards",soot_viper:"Víbora de hollín",saw_winged_locusts:"Langostas de alas dentadas",glass_flowers:"Flores de vidrio",smoke_hornets:"Avispones de humo",grey_weavers:"Tejedores grises",iron_eater:"Comehierro",cendrier:"Cendriers",black_pocket:"Bolsa negra",broutemousse:"Pastador de musgo",insect_clash:"Insectos y micelio"},
        hu:{clearing:"Tisztás",forest_sparse:"Ritkás erdő",forest_dense:"Sűrű erdő",forest_thick:"Áthatolhatatlan erdő",ash_mud:"Hamuiszap",unstable:"Instabil talaj",burnt_ground:"Felperzselt síkság",hills:"Dombok",river:"Folyó",lake:"Tó vagy pocsolya",ruins:"Az Óvilág romjai",ronde:"Rondes",crocheuse:"Crocheuses",mange_douce:"Mange-Douce",verrier:"Verriers",ignifere:"Ignifères",voilard:"Voilards",soot_viper:"Koromvipera",saw_winged_locusts:"Fűrészszárnyú sáskák",glass_flowers:"Üvegvirágok",smoke_hornets:"Füstlódarazsak",grey_weavers:"Szürke szövők",iron_eater:"Fémfaló",cendrier:"Cendriers",black_pocket:"Fekete zseb",broutemousse:"Mohalegelő",insect_clash:"Rovarok és micélium"}
    };
    W.tileName=(kind)=>{const n=LABELS[kind]||[kind,kind];return TRANSLATED[P.locale()]?.[kind]||n[P.locale()==="fr"?0:1];};
    W.terrainDescription=(kind)=>{
        const group=W.CATEGORIES[kind]?.group||"terrain",name=W.tileName(kind);
        if(P.story351 && (P.locale()==="fr" || P.locale()==="en") && P.story351[P.locale()][kind]) return P.story351[P.locale()][kind];
        if(kind==="clearing")return P.t("mapQuiet351");
        return P.t(group==="resource"?"mapResource351":group==="wonder"?"mapScenic351":group==="terrain"?"mapTerrain351":"mapSpecies351",{name});
    };
    const originalStart=P.start;
    W.generateMap=(r)=>{
        const lo=[25,29,34,39][r.difficulty],hi=[30,35,40,45][r.difficulty];
        const target=lo+Math.floor(P.rand(r)*(hi-lo+1));
        let pods=r.difficulty===3?3:r.difficulty===2?2:r.difficulty===1?(P.rand(r)<0.75?2:1):(P.rand(r)<0.24?2:1);
        if(target>41)pods=3;
        const tiles=new Map();
        const insert=(p)=>{tiles.set(key(p.q,p.r),{q:p.q,r:p.r,key:key(p.q,p.r)});};
        const grow=(center,count,radius,forced)=>{
            const room=new Map();
            for(const p of forced){room.set(key(p.q,p.r),p);insert(p);}
            let safety=0;
            while(room.size<count&&safety++<1000){
                const options=[];
                for(const p of room.values())for(const d of DIR){const n=add(p,d),k=key(n.q,n.r);if(!room.has(k)&&!tiles.has(k)&&dist(n,center)<=radius)options.push(n);}
                if(!options.length)break;
                const candidate=P.pick(r,options);room.set(key(candidate.q,candidate.r),candidate);insert(candidate);
            }
            return room.size;
        };
        if(pods===1){
            grow({q:0,r:0},target,4,[{q:0,r:0},{q:1,r:0},{q:-1,r:0}]);
        }else{
            const totalRooms=target-(pods-1)*3;
            const main=Math.max(10,Math.min(19,Math.round(totalRooms/pods)));
            const remain=totalRooms-main;
            const right=pods===2?remain:Math.floor(remain/2);
            const left=pods===3?remain-right:0;
            const mainForced=pods===3?[{q:0,r:0},{q:1,r:0},{q:2,r:0},{q:-1,r:0},{q:-2,r:0}]:[{q:0,r:0},{q:1,r:0},{q:2,r:0}];
            grow({q:0,r:0},main,2,mainForced);
            for(let q=3;q<=5;q++)insert({q,r:0});
            grow({q:8,r:0},right,2,[{q:8,r:0},{q:7,r:0},{q:6,r:0}]);
            if(pods===3){
                for(let q=-3;q>=-5;q--)insert({q,r:0});
                grow({q:-8,r:0},left,2,[{q:-8,r:0},{q:-7,r:0},{q:-6,r:0}]);
            }
        }
        // No artificial padding: the generator must produce exactly the requested size.
        const rotation=Math.floor(P.rand(r)*6),flip=P.rand(r)<0.5;
        let result=[...tiles.values()].map(p=>{
            let q=p.q,rr=flip?-p.q-p.r:p.r;
            for(let i=0;i<rotation;i++){const nq=-rr;rr=q+rr;q=nq;}
            return {q,r:rr,key:key(q,rr),visits:0,exhausted:false,resolved:false,revisitCount:0};
        });
        if(result.length!==target)throw new Error(`Hex generator expected ${target} tiles, got ${result.length}`);
        const truck=P.pick(r,result);
        r.truckKey=truck.key;r.position={q:truck.q,r:truck.r};r.visited=[truck.key];r.tiles=result;
        r.tileByKey=Object.fromEntries(result.map(t=>[t.key,t]));
        r.mapTarget=target;r.mapPodCount=pods;r.mapKeyset=new Set(result.map(t=>t.key));r.objectiveLoot=0;r.lootByKind={};r.provisions=100;r.metalGear=100;
        // Assign a deterministic terrain and a persistent encounter to every tile.
        for(const tile of result){
            const terrainPool=r.missionId==="salvageSweep"?["ruins","ruins","ash_mud","hills","forest_sparse","unstable","clearing","lake","burnt_ground"]:
                r.missionId==="rondeHarvest"?["forest_dense","forest_sparse","ash_mud","hills","forest_thick","clearing","river","lake","burnt_ground"]:
                ["hills","forest_sparse","forest_dense","clearing","ruins","river","ash_mud","burnt_ground"];
            tile.terrain=P.pick(r,terrainPool);
            const pool=r.missionId==="rondeHarvest"?["ronde","ronde","ronde","ronde","mange_douce","voilard","verrier","crocheuse","insect_clash","ignifere","cendrier","saw_winged_locusts","black_pocket","broutemousse","grey_weavers","glass_flowers","soot_viper","smoke_hornets","iron_eater"]:
                r.missionId==="salvageSweep"?["ruins","ruins","ruins","ruins","unstable","ash_mud","verrier","ignifere","cendrier","crocheuse","mange_douce","iron_eater","glass_flowers","soot_viper","insect_clash","grey_weavers","black_pocket","broutemousse","ronde","voilard"]:
                Object.keys(W.CATEGORIES).filter(k=>k!=="clearing"&&!k.startsWith("legacy_"));
            const respite=[0.2,0.15,0.1,0.06][r.difficulty];
            const eligible=pool.filter(kind=>!HABITATS[kind]||HABITATS[kind].includes(tile.terrain));
            const roll=P.rand(r);
            tile.kind=roll<respite?"clearing":roll<respite+0.21?tile.terrain:P.pick(r,eligible.length?eligible:[tile.terrain]);
            // Hard maps bias dangerous encounters, but easy maps may still include them.
            if(r.difficulty>1&&P.rand(r)<0.11*r.difficulty){
                const dangerous=["crocheuse","mange_douce","ignifere","cendrier","soot_viper","insect_clash"].filter(kind=>HABITATS[kind].includes(tile.terrain));
                if(dangerous.length)tile.kind=P.pick(r,dangerous);
            }
            const rarity=W.CATEGORIES[tile.kind].rarity;
            tile.danger=Math.max(0,Math.min(3,rarity+(P.rand(r)<0.16?1:0)-(P.rand(r)<0.24?1:0)));
            tile.isResource=W.CATEGORIES[tile.kind].group==="resource"||(r.missionId==="huntingParty"&&tile.kind==="voilard");
        }
        truck.kind="clearing";truck.terrain="clearing";truck.danger=0;truck.isResource=false;truck.resolved=true;truck.visits=1;
        const targets={rondeHarvest:["ronde"],salvageSweep:["ruins"],huntingParty:["voilard","broutemousse"]}[r.missionId];
        const required=r.balance366?({rondeHarvest:[2,3,3,4],salvageSweep:[2,3,4,4],huntingParty:[4,5,6,7]}[r.missionId]?.[r.difficulty]||2):2;
        const distance=new Map([[truck.key,0]]),frontier=[truck];
        for(let i=0;i<frontier.length;i++)for(const d of DIR){const next=r.tileByKey[key(frontier[i].q+d[0],frontier[i].r+d[1])];if(next&&!distance.has(next.key)){distance.set(next.key,distance.get(frontier[i].key)+1);frontier.push(next);}}
        const objective=t=>t!==truck&&t.isResource&&targets.includes(t.kind);
        const near=t=>distance.get(t.key)>=2&&distance.get(t.key)<=4;
        while(targets&&(result.filter(objective).length<required||r.balance366&&!result.some(t=>objective(t)&&near(t)))){
            let remaining=result.filter(t=>t!==truck&&!objective(t));
            if(r.balance366&&!result.some(t=>objective(t)&&near(t))){const nearby=remaining.filter(near);if(nearby.length)remaining=nearby;}
            if(!remaining.length)break;
            const compatible=remaining.filter(t=>targets.some(k=>k==="ruins"?t.terrain==="ruins":HABITATS[k]?.includes(t.terrain)));
            const tile=P.pick(r,compatible.length?compatible:remaining);
            const options=targets.filter(k=>k==="ruins"?tile.terrain==="ruins":HABITATS[k]?.includes(tile.terrain));
            tile.kind=P.pick(r,options.length?options:targets);
            if(!options.length)tile.terrain=tile.kind==="ruins"?"ruins":P.pick(r,HABITATS[tile.kind]);
            tile.isResource=true;tile.danger=W.CATEGORIES[tile.kind].rarity;
        }
        return r;
    };
    P.start=(id,override)=>{
        const r=originalStart(id,override);
        if(!r)return null;
        if(r.mode==="hex"){
            W.generateMap(r);r.quota=0;r.eventMap={};r.resolved={};r.eventsSeen=0;r.notes=[P.t("mapTravel351")];
        }else{
            const biomes=W.ROAD_BIOMES;
            const first=Math.floor(P.rand(r)*biomes.length);
            r.routeBiomes=Array.from({length:r.quota+2},(_,i)=>biomes[(first+Math.floor(i/2))%biomes.length]);
            r.routeMotion=[];
            r.visualSeed=r.seed;
            r.biome=r.routeBiomes[0];
        }
        return r;
    };
    // The full effectiveSkillValue() initialises drug/substance state on read.
    // Use base training and the side-effect-free active tool bonus in TEST.
    P.skill=(id)=>{
        try{return Math.max(0,Math.floor((Number(setup.CharacterCreation?.skillValue?.(id))||0)+(Number(setup.Items?.activeToolSkillBonus?.(id))||0)));}
        catch(_error){return 0;}
    };
    for (const [lang,label] of Object.entries({fr:"Piégeage et collecte",en:"Trapping & Gathering",es:"Trampas y recolección",hu:"Csapdázás és gyűjtés"})) P.COPY[lang].trapping=label;
    W.range=()=>Math.max(1,Math.min(5,Math.floor(P.skill("navigation")||1)));
    W.isTruck=(r)=>key(r.position.q,r.position.r)===r.truckKey;
    W.makeEncounter=(r,tile,revisit=false)=>{
        const category=W.CATEGORIES[tile.kind];
        const req=Math.min(5,2+Math.floor(r.difficulty/2));
        const choices=[];
        if(tile.kind==="clearing")return null;
        choices.push({id:"mapStudy351",skill:tile.kind==="ronde"?"mycology":tile.kind==="ruins"?"appraisal":category.group==="threat"?"instinct":"observation",level:req,effect:"study"});
        if(tile.isResource&&!tile.exhausted)choices.push({id:"mapGatherAction351",skill:tile.kind==="ronde"?"mycology":tile.kind==="ruins"?"scavenging":tile.kind==="voilard"?"trapping":"survival",level:Math.max(2,req-1),effect:"gather",risk:0.12});
        if(category.group==="threat")choices.push({id:"mapFace351",skill:"combat",level:req+1>5?5:req+1,effect:"fight",risk:0.23});
        if(category.group==="terrain")choices.push({id:"mapWalk351",skill:"survival",level:req,effect:"study"});
        choices.push({id:"mapProtect351",effect:"safe"},{id:"mapRetreat351",effect:"retreat"});
        return {key:"mapEvent351",kind:tile.kind,tileKey:tile.key,road:false,choices,description:W.terrainDescription(tile.kind)+(revisit?" "+P.t("mapUnexploited351"):"")};
    };
    const originalResolve=P.resolve;
    P.resolve=(choiceId)=>{
        const r=P.active;
        if(!r||!r.pending||!r.pending.tileKey)return originalResolve(choiceId);
        if(r.ended)return false;
        const event=r.pending,tile=r.tileByKey[event.tileKey];
        const choice=event.choices.find(c=>c.id===choiceId);
        if(!choice||!P.available(choice))return false;
        let report=P.t("mapCaution351");
        const base=0.02+0.065*r.difficulty+0.07*tile.danger+(choice.risk||0);
        const danger=P.rand(r)<Math.max(.02,Math.min(0.76,base-(r.balance365&&choice.skill?0.035*P.skill(choice.skill):0)));
        if(choice.effect==="gather"){
            if(tile.exhausted){report=P.t("mapExhaust351");}
            else{
                // Exhaust on ATTEMPT, including bad outcomes. Never farm a tile.
                tile.exhausted=true;
                const amount=danger?1:2;
                r.loot+=amount;
                r.lootByKind[tile.kind]=(r.lootByKind[tile.kind]||0)+amount;
                const target=(r.missionId==="rondeHarvest"&&tile.kind==="ronde")||(r.missionId==="salvageSweep"&&tile.kind==="ruins")||(r.missionId==="huntingParty"&&(tile.kind==="voilard"||tile.kind==="broutemousse"));
                if(target)r.objectiveLoot+=amount;
                report=P.t("found")+" "+P.t("mapGather351");
                if(danger)report+=" "+P.harm(r);
            }
        }else if(choice.effect==="study"){
            tile.learned=true;
            report=P.story351?.insight?.[P.locale()]?.[tile.kind] || (P.t("mapLook351")+" "+P.t("skillSuccess"));
            if(danger&&tile.danger>=3)r.stress=Math.min(100,r.stress+2);
        }else if(choice.effect==="fight"){
            report=P.t("mapFight351");
            if(danger)report+=" "+P.harm(r);
            else r.stress=Math.min(100,r.stress+1);
        }else if(choice.effect==="retreat"){
            report=P.t("quietResult");r.hours+=.65+.2*r.difficulty;
        }else{
            report=P.t("mapCaution351");r.hours+=.45+.2*r.difficulty;
        }
        if(danger&&tile.kind==="iron_eater"&&choice.effect!=="retreat"){
            r.metalGear=Math.max(0,r.metalGear-12);
            report+=" "+P.t("mapMetal351");
        }
        if(danger&&tile.kind==="saw_winged_locusts"&&choice.effect!=="retreat"){
            r.provisions=Math.max(0,r.provisions-10);
            report+=" "+P.t("mapFood351");
        }
        tile.resolved=true;
        r.pending=null;r.notes.unshift(report);
        if(r.crew.slice(1).every(c=>c.status==="dead")){
            r.ended=true;r.outcome="disaster";r.notes.unshift(P.t("incapacitated"));
        }
        P.render();return true;
    };
    P.move=(dq,dr)=>{
        const r=P.active;
        if(!r||r.mode!=="hex"||r.ended||r.pending)return false;
        const q=r.position.q+dq,rr=r.position.r+dr,k=key(q,rr),tile=r.tileByKey[k];
        if(!tile||!DIR.some(([x,y])=>dq===x&&dr===y))return false;
        const injured=r.crew.filter(c=>c.status==="injured");
        const fit=r.crew.filter(c=>c.status==="fit").length;
        if(injured.length>fit){r.notes.unshift(P.t("noCarrier"));P.render();return false;}
        r.position={q,r:rr};r.hours+=.6+.2*r.difficulty;
        for(const c of injured)c.at=k;
        const first=tile.visits===0;
        tile.visits++;
        if(first&&r.official364)W.noteCreatures(tile.kind);
        if(first){r.visited.push(k);r.eventsSeen++;r.notes.unshift(W.terrainDescription(tile.kind));r.pending=W.makeEncounter(r,tile);}
        else{
            tile.revisitCount++;
            if(tile.isResource&&!tile.exhausted){r.pending=W.makeEncounter(r,tile,true);}
            else{
                const roll=P.rand(r);
                if(roll<.7||tile.kind==="clearing")r.notes.unshift(P.t("mapAgain351"));
                else if(roll<.9)r.notes.unshift(P.t("mapResidual351"));
                else{r.notes.unshift(P.t("mapRisk351"));r.stress=Math.min(100,r.stress+2+tile.danger);}
            }
        }
        if(W.isTruck(r))r.notes.unshift(P.t("mapCanReturn351"));
        P.render();return true;
    };
    P.unload=()=>{
        const r=P.active;if(!r||r.mode!=="hex"||r.ended||r.pending||!W.isTruck(r))return false;
        let count=0;r.crew.forEach(c=>{if(c.status==="injured"){c.status="safe";c.at=null;count++;}});
        if(count)P.render();return !!count;
    };
    P.endHex=(leaveOthers=false)=>{
        const r=P.active;if(!r||r.mode!=="hex"||r.ended||r.pending||!W.isTruck(r))return false;
        const waiting=r.crew.some(c=>c.status==="waiting"),injured=r.crew.some(c=>c.status==="injured");
        if((waiting&&!leaveOthers)||injured)return false;
        r.ended=true;r.phase="completed";
        const deaths=r.crew.filter(c=>c.status==="dead").length;
        const objective=r.missionId==="scoutRecon"?r.visited.length>=(r.balance366?P.contractTarget366(r):Math.min(7,Math.ceil(r.tiles.length/5))):r.objectiveLoot>=(r.target365||1);
        const partial=r.balance366?(r.missionId==="scoutRecon"?r.visited.length>1:r.objectiveLoot>0):r.loot>0;
        r.materialResult=objective?"full":partial?"partial":"failed";
        const human=P.humanToll(r),catastrophic=r.balance365?deaths>=Math.max(2,Math.ceil((r.crew.length-1)/2)):deaths>=4;
        r.outcome=catastrophic?"disaster":!objective?(partial?"partial":"failed"):(waiting||human.dead||human.injured)?"partial":"completed";
        P.render();return true;
    };
    const originalRender=P.render;
    P.render=()=>{
        originalRender();const r=P.active;
        if(!r||r.mode!=="hex"||!P.overlay)return;
        const stats=P.overlay.querySelectorAll(".expedition-test-stat");
        if(stats.length>1){
            const lbl=stats[1].querySelector("small"),v=stats[1].querySelector("strong");
            if(lbl)lbl.textContent=P.t("mapSeen351");
            if(v)v.textContent=`${r.visited.length} / ${r.tiles.length}`;
        }
        if(stats.length>4){
            const box=stats[4],value=box.querySelector("strong"),label=box.querySelector("small");
            if(label)label.textContent=P.t("loot");if(value)value.textContent=String(r.loot);
        }
    };
    /* A live expedition fills the encyclopedia's bestiary. An insect clash is
     * Ronde beetles tearing at the White Death's filaments. */
    W.noteCreatures=kind=>{
        if(!setup.Achievements||typeof setup.Achievements.noteCreature!=="function")return [];
        return kind==="insect_clash"?setup.Achievements.noteCreature("ronde_beetles","white_death"):setup.Achievements.noteCreature(kind);
    };
    P.renderHex=(left,right,r)=>{
        left.append(P.el("h3","",P.t("modeHex")),P.el("p","expedition-test-muted",P.t("hexGuide")));
        const meta=P.el("p","expedition-test-muted",`${P.t("mapSight351")}: ${W.range()} / 5  \u00b7  ${P.t("mapTiles351")}: ${r.tiles.length}  \u00b7  ${P.t("mapFoodLabel351")}: ${r.provisions}%  \u00b7  ${P.t("mapMetalLabel351")}: ${r.metalGear}%`);
        left.append(meta);
        const R=22,projections=r.tiles.map(h=>({t:h,x:Math.sqrt(3)*R*(h.q+h.r/2),y:1.5*R*h.r}));
        const xs=projections.map(p=>p.x),ys=projections.map(p=>p.y);
        const minx=Math.min(...xs)-R-10,maxx=Math.max(...xs)+R+10,miny=Math.min(...ys)-R-10,maxy=Math.max(...ys)+R+10;
        const map=document.createElementNS("http://www.w3.org/2000/svg","svg");
        const visible=r.tiles.filter(t=>t.visits>0||t.key===r.truckKey||dist(t,r.position)<=W.range());
        const shown=visible.map(t=>({x:Math.sqrt(3)*R*(t.q+t.r/2),y:1.5*R*t.r}));
        const lowx=Math.min(...shown.map(p=>p.x))-R-16,highx=Math.max(...shown.map(p=>p.x))+R+16;
        const lowy=Math.min(...shown.map(p=>p.y))-R-16,highy=Math.max(...shown.map(p=>p.y))+R+16;
        const viewWidth=Math.max(240,highx-lowx),viewHeight=Math.max(180,highy-lowy);
        map.setAttribute("viewBox",`${(lowx+highx-viewWidth)/2} ${(lowy+highy-viewHeight)/2} ${viewWidth} ${viewHeight}`);
        map.setAttribute("class","expedition-test-hexmap");map.setAttribute("role","group");map.setAttribute("aria-label",P.t("modeHex"));
        const current=key(r.position.q,r.position.r);
        for(const {t,x,y} of projections){
            const seen=t.visits>0||t.key===r.truckKey;
            if(!seen&&dist(t,r.position)>W.range())continue;
            const adjacent=DIR.some(([dq,dr])=>t.q===r.position.q+dq&&t.r===r.position.r+dr);
            const g=document.createElementNS("http://www.w3.org/2000/svg","g");
            g.setAttribute("data-hex",t.key);
            g.setAttribute("class","expedition-test-hex "+(t.key===current?"is-current":t.key===r.truckKey?"is-truck":seen?"is-visited":"is-hidden")+(adjacent&&!r.pending?" is-neighbor":""));
            const poly=document.createElementNS("http://www.w3.org/2000/svg","polygon");
            poly.setAttribute("points",Array.from({length:6},(_,i)=>{const a=(60*i-90)*Math.PI/180;return `${(x+R*Math.cos(a)).toFixed(3)},${(y+R*Math.sin(a)).toFixed(3)}`;}).join(" "));
            g.append(poly);
            if(seen){
                const text=document.createElementNS("http://www.w3.org/2000/svg","text");text.setAttribute("x",x);text.setAttribute("y",y+5);text.setAttribute("text-anchor","middle");
                text.textContent=t.key===r.truckKey?"\ud83d\ude9a":t.key===current?"\u25c6":W.CATEGORIES[t.kind].mark;
                if(t.exhausted)text.classList.add("is-exhausted");
                g.append(text);
                if(r.crew.some(c=>c.status==="waiting"&&c.at===t.key)){
                    const pin=document.createElementNS("http://www.w3.org/2000/svg","circle");pin.setAttribute("cx",x+R*.58);pin.setAttribute("cy",y-R*.48);pin.setAttribute("r","4.4");pin.setAttribute("fill","#df7d62");g.append(pin);
                }
            }
            const title=document.createElementNS("http://www.w3.org/2000/svg","title");
            title.textContent=t.key===r.truckKey?P.t("home"):seen?W.tileName(t.kind)+(t.exhausted?" - "+P.t("mapExhaust351"):""):P.t("mapUnknown351");g.append(title);
            if(adjacent&&!r.pending&&!r.ended){
                g.setAttribute("role","button");g.setAttribute("tabindex","0");g.setAttribute("aria-label",title.textContent);
                const activate=()=>{if(P.active===r&&g.isConnected&&key(r.position.q,r.position.r)===current&&!r.pending&&!r.ended)P.move(t.q-r.position.q,t.r-r.position.r);};
                g.addEventListener("click",activate);
                g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();activate();}});
            }
            map.append(g);
        }
        const wrap=P.el("div","expedition-test-map-wrap");wrap.append(map);left.append(wrap);
        const dirGrid=P.el("div","expedition-test-directions");const labels=["northWest","northEast","east","southEast","southWest","west"];
        DIR.forEach(([dq,dr],i)=>{const enabled=!!r.tileByKey[key(r.position.q+dq,r.position.r+dr)];dirGrid.append(P.button(P.t(labels[i]),()=>P.move(dq,dr),"expedition-test-plain",!enabled||!!r.pending||r.ended));});
        left.append(dirGrid);
        const roster=P.el("div","expedition-test-roster");roster.append(P.el("h4","",P.t("crew")));
        r.crew.forEach(c=>{const line=P.el("div","expedition-test-crew-line");line.append(P.el("span","",c.name),P.el("small","",P.t(c.status)));roster.append(line);});left.append(roster);
        P.renderNarrative(right,r);
        if(!r.ended&&!r.pending){
            const here=key(r.position.q,r.position.r);
            r.crew.filter(c=>c.status==="waiting"&&c.at===here).forEach(c=>right.append(P.button(P.t("rescue",{name:c.name}),()=>P.pickup(c.id),"central-action",r.crew.filter(x=>x.status==="fit").length<=r.crew.filter(x=>x.status==="injured").length)));
            if(r.crew.filter(c=>c.status==="injured").length>r.crew.filter(c=>c.status==="fit").length){
                right.append(P.el("p","expedition-test-warning",P.t("noCarrier")));
                r.crew.filter(c=>c.status==="injured").forEach(c=>right.append(P.button(P.t("abandon",{name:c.name}),()=>P.leave(c.id),"central-action")));
            }
            if(W.isTruck(r)){
                if(r.crew.some(c=>c.status==="injured"))right.append(P.button(P.t("unload"),P.unload,"central-action"));
                const waiting=r.crew.some(c=>c.status==="waiting"),injured=r.crew.some(c=>c.status==="injured");
                if(waiting)right.append(P.el("p","expedition-test-warning",P.t("stranded")));
                right.append(P.button(waiting?P.t("returnFinish"):P.t("returnTruck"),()=>P.endHex(waiting),"central-action",injured));
            }else right.append(P.el("p","expedition-test-muted",P.t("mustTruck")));
        }
    };
    const oldRenderNarrative=P.renderNarrative;
    P.renderNarrative=(right,r)=>{
        if(r.mode!=="hex")return oldRenderNarrative(right,r);
        const section=P.el("div","expedition-test-narrative");
        if(r.ended){
            section.append(P.el("h3","",P.t("result")),P.el("p","",P.t(r.outcome==="completed"?"outcomeWin":r.outcome==="disaster"?"outcomeDisaster":r.phase!=="completed"?"notReturned360":r.outcome==="partial"?"partial":"outcomeFail")),P.el("p","expedition-test-muted",P.t("notReal")));P.appendReport360(section,r);
        }else if(r.pending){
            section.append(P.el("span","expedition-test-mode",P.t("encounter")),P.el("h3","",W.tileName(r.pending.kind)),P.el("p","",r.pending.description));
            const choices=P.el("div","expedition-test-choices");
            for(const choice of r.pending.choices){
                const allowed=P.available(choice);if(!allowed&&!P.showUnavailable())continue;
                const button=P.button(P.t(choice.id),()=>P.resolve(choice.id),"central-action expedition-test-choice",!allowed);
                if(!allowed){button.classList.add("is-locked");button.append(P.el("small","",P.t("requires",{skill:P.t(choice.skill),level:choice.level})));}
                choices.append(button);
            }
            section.append(choices);
        }else{
            const loc=r.tileByKey[key(r.position.q,r.position.r)];
            section.append(P.el("h3","",W.isTruck(r)?P.t("home"):W.tileName(loc.kind)),P.el("p","",r.notes[0]||P.t("mapTravel351")));
            if(W.isTruck(r))section.append(P.el("p","expedition-test-muted",P.t("mapCanReturn351")));
        }
        right.append(section);
        if(r.notes.length&&r.pending)right.append(P.el("p","expedition-test-muted",r.notes[0]));
    };
    // Convoy scenery: the road and truck remain independent of reusable, loopable scenery layers.
    const oldRenderRoad=P.renderRoad;
    P.renderRoad=(left,right,r)=>{
        oldRenderRoad(left,right,r);
        const scene=left.querySelector(".expedition-test-road-scene");if(!scene)return;
        const biomes=W.ROAD_BIOMES;
        const routeIndex=Math.min(r.eventsSeen,r.routeBiomes.length-1);
        r.biome=r.routeBiomes?.[routeIndex]||"forest-sparse";
        if(!biomes.includes(r.biome))r.biome="forest-sparse";
        r.routeMotion=r.routeMotion||[];
        if(!r.routeMotion[routeIndex]){
            const visual={seed:((r.visualSeed??r.seed)^Math.imul(routeIndex+1,0x9e3779b1))>>>0};
            r.routeMotion[routeIndex]={
                scenery:`${(16 + P.rand(visual)*18).toFixed(2)}s`,
                scrap:`${(4 + P.rand(visual)*6).toFixed(2)}s`,
                ground:`${(1.15 + P.rand(visual)*2.85).toFixed(2)}s`
            };
        }
        const motion=r.routeMotion[routeIndex];
        scene.style.setProperty("--expedition-env-duration", motion.scenery);
        scene.style.setProperty("--expedition-scrap-duration", motion.scrap);
        scene.style.setProperty("--expedition-ground-duration", motion.ground);
        scene.classList.add("expedition-test-v351","expedition-test-biome-"+r.biome);
        const scenic=P.el("div","expedition-test-scenery");scenic.setAttribute("aria-hidden","true");
        scene.insertBefore(scenic,scene.firstChild);
        left.append(P.el("p","expedition-test-muted",P.t("roadEnvironment351")+": "+(W.ROAD_LABELS[r.biome]?.[P.locale()] || W.ROAD_LABELS[r.biome]?.en || r.biome)));
    };
    const oldNextRoad=P.nextRoad;
    P.nextRoad=()=>oldNextRoad();
})();
