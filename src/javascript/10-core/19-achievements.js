"use strict";
/* v0.2.068 — Account-wide achievements. This is presentation and meta-progress,
 * NOT a second quest system, and never participates in gameplay RNG.
 * No achievement record is serialized inside a SugarCube save. Storage is
 * device/browser-local like the existing book library; clearing site data
 * also clears achievements. Ordinary Save.clear() does not touch this key.
 */
setup.Achievements = setup.Achievements || {};
(() => {
    const A = setup.Achievements;
    A.VERSION = 1;
    A.STORAGE_KEY = "soupir-the-bastion.achievements.v1";
    A.CATEGORY_ORDER = ["survival", "life", "journeys", "combat", "discoveries", "shadows"];
    A.DEFINITIONS = Object.freeze([
        {id:"days7",category:"survival",metric:"bestDays",goal:7},
        {id:"days30",category:"survival",metric:"bestDays",goal:30},
        {id:"days100",category:"survival",metric:"bestDays",goal:100},
        {id:"days300",category:"survival",metric:"bestDays",goal:300},
        {id:"careerSummit",category:"life",metric:"careerSummit",goal:1},
        {id:"upperAccess",category:"life",metric:"upperAccess",goal:1},
        {id:"upperProperty",category:"life",metric:"upperProperty",goal:1},
        {id:"racketSolved",category:"life",metric:"racketSolved",goal:1,secret:true},
        {id:"visited3",category:"journeys",metric:"visited",goal:3},
        {id:"visited8",category:"journeys",metric:"visited",goal:8},
        {id:"expedition1",category:"journeys",metric:"expeditions",goal:1},
        {id:"expedition5",category:"journeys",metric:"expeditions",goal:5},
        {id:"fight1",category:"combat",metric:"fightWins",goal:1},
        {id:"fight5",category:"combat",metric:"fightWins",goal:5},
        {id:"discovery1",category:"discoveries",metric:"discoveries",goal:1},
        {id:"discovery3",category:"discoveries",metric:"discoveries",goal:3},
        {id:"silentHum",category:"discoveries",metric:"silentHum",goal:1,secret:true},
        {id:"cendriers",category:"discoveries",metric:"cendriers",goal:1,secret:true},
        {id:"serialKiller",category:"discoveries",metric:"serialKiller",goal:1,secret:true},
        {id:"myceliumWater",category:"shadows",metric:"myceliumWater",goal:1},
        {id:"patientRoot",category:"shadows",metric:"patientRoot",goal:1,secret:true},
        {id:"sabotage1",category:"shadows",metric:"sabotages",goal:1},
        {id:"sabotage25",category:"shadows",metric:"bestSabotages",goal:25}
    ].map(x=>Object.freeze(x)));
    A.COPY = {
        fr: {
            menu:"Exploits",title:"Exploits",intro:"Une mémoire de toutes vos parties. Les exploits restent acquis après la mort, une nouvelle partie ou la suppression des sauvegardes.",
            local:"Cette collection est conservée sur cet appareil et dans ce navigateur. Elle ne se synchronise pas entre appareils ; effacer les données du site l'efface aussi.",
            unavailable:"Le stockage local est indisponible : la progression peut disparaître en quittant cette page.",
            all:"Tous",close:"Fermer les exploits",unlocked:"Débloqué",locked:"À découvrir",secret:"Exploit secret",secretDesc:"Découvrez cet exploit en jouant.",
            count:"{count} / {total} débloqués",progress:"{value} / {goal}",
            categories:{survival:"Survie",life:"Vie au Bastion",journeys:"Exploration et expéditions",combat:"Combat",discoveries:"Découvertes",shadows:"Ombres du Bastion"},
            defs:{
                days7:["Une semaine de cendres","Survivre sept jours avec un personnage."],days30:["Un mois de plus","Survivre trente jours avec un personnage."],
                days100:["Cent jours de cendres","Survivre cent jours avec un personnage."],days300:["Une longue vie","Survivre trois cents jours avec un personnage."],
                careerSummit:["Au sommet du métier","Atteindre le dernier grade d'une carrière."],upperAccess:["De l'autre côté de la grille","Obtenir l'accès aux hauts quartiers."],
                racketSolved:["Plus de tribut","Mettre un terme définitif au racket de votre logement."],
                visited3:["Trois horizons","Visiter trois quartiers distincts."],visited8:["Les rues du Bastion","Visiter huit quartiers distincts."],
                expedition1:["Revenu de dehors","Revenir vivant d'une expédition."],expedition5:["Le chemin du retour","Revenir vivant de cinq expéditions."],
                fight1:["Tenir debout","Remporter un combat dans le cercle clandestin."],fight5:["Poings de cendre","Remporter cinq combats dans le cercle clandestin."],
                discovery1:["Un écho du dehors","Apprendre une découverte rapportée d'expédition."],discovery3:["Trois fragments","Apprendre trois découvertes distinctes rapportées d'expédition."],
                silentHum:["Le silence impossible","Être là quand le Bourdon s'arrête."],cendriers:["Une drôle de découverte","Apprendre l'existence d'un spécimen rarement rapporté."],
                upperProperty:["Les clefs du pouvoir","Acheter une propriété dans les hauts quartiers."],
                myceliumWater:["Une gorgée de trop","Consommer ou vendre une dose d’eau de mycélium."],
                patientRoot:["La Racine patiente","Devenir membre du cercle secret de la Racine patiente."],
                sabotage1:["Le grain de sable","Mener à bien un sabotage qui fait de vrais dégâts au Bastion."],
                sabotage25:["La ville déréglée","Provoquer 25 sabotages effectifs au cours d’une seule partie."],
                serialKiller:["Le fil du meurtrier","Démasquer le vrai tueur en série grâce aux indices."]
            }
        },
        en: {
            menu:"Achievements",title:"Achievements",intro:"A record of all your playthroughs. Achievements remain unlocked after death, starting over, or deleting game saves.",
            local:"Stored only on this device and in this browser. There is no cross-device sync; clearing site data also clears this collection.",
            unavailable:"Local storage is unavailable: progress may be lost when you close this page.",
            all:"All",close:"Close achievements",unlocked:"Unlocked",locked:"Not yet",secret:"Secret achievement",secretDesc:"Discover this achievement by playing.",
            count:"{count} / {total} unlocked",progress:"{value} / {goal}",
            categories:{survival:"Survival",life:"Life in the Bastion",journeys:"Exploration and expeditions",combat:"Combat",discoveries:"Discoveries",shadows:"Bastion Shadows"},
            defs:{
                days7:["A week of ash","Survive seven days with one character."],days30:["One more month","Survive thirty days with one character."],
                days100:["One hundred days","Survive a hundred days with one character."],days300:["A long life","Survive three hundred days with one character."],
                careerSummit:["At the top","Reach the highest grade of a career."],upperAccess:["Beyond the gate","Gain access to the Upper District."],
                racketSolved:["No more tribute","Permanently end the extortion at your home."],
                visited3:["Three horizons","Visit three different districts."],visited8:["Streets of the Bastion","Visit eight different districts."],
                expedition1:["Back from outside","Return alive from an expedition."],expedition5:["The road home","Return alive from five expeditions."],
                fight1:["Still standing","Win a fight in the underground fighting circle."],fight5:["Ashen fists","Win five fights in the underground fighting circle."],
                discovery1:["An echo from outside","Learn of a discovery brought back by an expedition."],discovery3:["Three fragments","Learn of three distinct expedition discoveries."],
                silentHum:["The impossible silence","Be there when the Hum stops."],cendriers:["An unusual finding","Learn about an exceptionally rare reported specimen."],
                upperProperty:["Keys to Power","Purchase a property in the Upper District."],
                myceliumWater:["One Sip Too Many","Consume or sell a dose of mycelium water."],
                patientRoot:["The Patient Root","Join the secret Patient Root cell."],
                sabotage1:["A Spanner in the Works","Carry out an act of sabotage that does real damage to the Bastion."],
                sabotage25:["A City Out of Joint","Cause 25 effective acts of sabotage in a single campaign."],
                serialKiller:["The Killer’s Thread","Identify the real serial killer from the clues."]
            }
        },
        es: {
            menu:"Logros",title:"Logros",intro:"Un registro de todas tus partidas. Los logros permanecen desbloqueados después de morir, comenzar otra partida o borrar las partidas guardadas.",
            local:"Guardado solo en este dispositivo y navegador. No se sincroniza; al borrar los datos del sitio se pierde la colección.",
            unavailable:"El almacenamiento local no está disponible: el progreso puede perderse al cerrar la página.",
            all:"Todos",close:"Cerrar logros",unlocked:"Desbloqueado",locked:"Pendiente",secret:"Logro secreto",secretDesc:"Descubre este logro jugando.",
            count:"{count} / {total} desbloqueados",progress:"{value} / {goal}",
            categories:{survival:"Supervivencia",life:"Vida en el Bastión",journeys:"Exploración y expediciones",combat:"Combate",discoveries:"Descubrimientos",shadows:"Sombras del Bastión"},
            defs:{
                days7:["Una semana de ceniza","Sobrevive siete días con un personaje."],days30:["Un mes más","Sobrevive treinta días con un personaje."],
                days100:["Cien días","Sobrevive cien días con un personaje."],days300:["Una vida larga","Sobrevive trescientos días con un personaje."],
                careerSummit:["Hasta la cima","Alcanza el último rango de una carrera."],upperAccess:["Tras la puerta","Consigue acceso al barrio alto."],
                racketSolved:["Sin más tributos","Acaba definitivamente con la extorsión en tu hogar."],
                visited3:["Tres horizontes","Visita tres barrios diferentes."],visited8:["Calles del Bastión","Visita ocho barrios diferentes."],
                expedition1:["De vuelta del exterior","Regresa con vida de una expedición."],expedition5:["El camino de vuelta","Regresa con vida de cinco expediciones."],
                fight1:["En pie","Gana un combate en el círculo clandestino."],fight5:["Puños de ceniza","Gana cinco combates en el círculo clandestino."],
                discovery1:["Un eco del exterior","Conoce un descubrimiento traído por una expedición."],discovery3:["Tres fragmentos","Conoce tres descubrimientos de expediciones."],
                silentHum:["El silencio imposible","Presencia cómo se detiene el Zumbido."],cendriers:["Un hallazgo extraño","Conoce un espécimen extraordinariamente raro."],
                upperProperty:["Las llaves del poder","Compra una propiedad en el barrio alto."],
                myceliumWater:["Un trago de más","Consume o vende una dosis de agua de micelio."],
                patientRoot:["La Raíz Paciente","Únete a la célula secreta de la Raíz Paciente."],
                sabotage1:["Un engranaje roto","Lleva a cabo un sabotaje que cause daños reales al Bastión."],
                sabotage25:["La ciudad averiada","Provoca 25 sabotajes con efectos reales en una misma partida."],
                serialKiller:["El hilo del asesino","Desenmascara al verdadero asesino en serie gracias a las pistas."]
            }
        },
        hu: {
            menu:"Teljesítmények",title:"Teljesítmények",intro:"Minden játékod közös eredménynaplója. A teljesítmények halál, új játék vagy mentéstörlés után is megmaradnak.",
            local:"Csak ezen az eszközön és böngészőben tárolódik. Nincs eszközök közötti szinkron; a webhelyadatok törlésével ez is elvész.",
            unavailable:"A helyi tároló nem elérhető: a haladás elveszhet az oldal bezárásakor.",
            all:"Összes",close:"Teljesítmények bezárása",unlocked:"Feloldva",locked:"Még nem",secret:"Titkos teljesítmény",secretDesc:"Játékkal fedezheted fel.",
            count:"{count} / {total} feloldva",progress:"{value} / {goal}",
            categories:{survival:"Túlélés",life:"Élet a bástyában",journeys:"Felfedezés és expedíciók",combat:"Harc",discoveries:"Felfedezések",shadows:"Az erőd árnyai"},
            defs:{
                days7:["Egy hét hamuban","Élj túl hét napot egy karakterrel."],days30:["Még egy hónap","Élj túl harminc napot egy karakterrel."],
                days100:["Száz nap","Élj túl száz napot egy karakterrel."],days300:["Hosszú élet","Élj túl háromszáz napot egy karakterrel."],
                careerSummit:["A szakma csúcsán","Érd el egy szakma legmagasabb fokozatát."],upperAccess:["A kapun túl","Juss be a felső negyedbe."],
                racketSolved:["Nincs több sarc","Vess véget a lakásodnál történő zsarolásnak."],
                visited3:["Három látóhatár","Látogass meg három különböző negyedet."],visited8:["A bástya utcái","Látogass meg nyolc különböző negyedet."],
                expedition1:["Vissza a külvilágból","Térj vissza élve egy expedícióról."],expedition5:["Hazafelé vezető út","Térj vissza élve öt expedícióról."],
                fight1:["Talpon maradni","Győzz egy földalatti küzdelemben."],fight5:["Hamvas öklök","Nyerd meg öt földalatti küzdelmed."],
                discovery1:["Visszhang kintről","Hallj egy expedíciós felfedezésről."],discovery3:["Három töredék","Hallj három különböző expedíciós felfedezésről."],
                silentHum:["Lehetetlen csend","Légy ott, amikor elhallgat a Zúgás."],cendriers:["Szokatlan lelet","Értesülj egy kivételesen ritka példányról."],
                upperProperty:["A hatalom kulcsai","Vásárolj ingatlant a felső negyedben."],
                myceliumWater:["Egy korttyal túl sok","Fogyassz el vagy adj el egy adag micéliumvizet."],
                patientRoot:["A Türelmes Gyökér","Csatlakozz a Türelmes Gyökér titkos sejtjéhez."],
                sabotage1:["Homokszem a gépezetben","Hajts végre olyan szabotázst, amely valódi kárt okoz a Bástyának."],
                sabotage25:["A megbénított város","Okozz 25 tényleges kárt okozó szabotázst egyetlen játék során."],
                serialKiller:["A gyilkos nyomában","Leplezd le a valódi sorozatgyilkost a nyomok alapján."]
            }
        }
    };
    A._cache = null;
    A._overlay = null;
    A._focus = null;
    A._filter = "all";
    A._storageAvailable = true;
    A.empty = () => ({version:1,bestDays:0,bestSabotages:0,flags:{},visited:[],counts:{expeditions:0,fightWins:0,discoveries:0,sabotages:0},runs:{},seen:{},unlocked:{}});
    A.read = function () {
        if (A._cache) return A._cache;
        let source = null;
        try {if(typeof localStorage!=="undefined") source=localStorage.getItem(A.STORAGE_KEY);else A._storageAvailable=false;}
        catch (_) {A._storageAvailable=false;}
        let record=null;
        try {record=source?JSON.parse(source):null;} catch(_) {}
        const state=A.empty();
        if(record&&record.version===1&&typeof record==="object"){
            state.bestDays=Math.max(0,Math.floor(Number(record.bestDays)||0));
            state.bestSabotages=Math.max(0,Math.floor(Number(record.bestSabotages)||0));
            state.flags=record.flags&&typeof record.flags==="object"&&!Array.isArray(record.flags)?record.flags:{};
            state.visited=Array.isArray(record.visited)?[...new Set(record.visited.filter(x=>Number.isInteger(x)&&x>0&&x<=100))]:[];
            for(const kind of Object.keys(state.counts))state.counts[kind]=Math.max(0,Math.floor(Number(record.counts&&record.counts[kind])||0));
            state.seen=record.seen&&typeof record.seen==="object"&&!Array.isArray(record.seen)?record.seen:{};
            state.runs=record.runs&&typeof record.runs==="object"&&!Array.isArray(record.runs)?record.runs:{};
            state.unlocked=record.unlocked&&typeof record.unlocked==="object"&&!Array.isArray(record.unlocked)?record.unlocked:{};
        }
        A._cache=state;
        return state;
    };
    A.persist = function (state) {
        A._cache=state;
        try {if(typeof localStorage!=="undefined")localStorage.setItem(A.STORAGE_KEY,JSON.stringify(state));else A._storageAvailable=false;}
        catch(_){A._storageAvailable=false;}
    };
    A.metric = function (state, key) {
        if(key==="bestDays")return state.bestDays;
        if(key==="bestSabotages")return state.bestSabotages;
        if(key==="visited")return state.visited.length;
        if(Object.prototype.hasOwnProperty.call(state.counts,key))return state.counts[key];
        return state.flags[key]?1:0;
    };
    A.updateUnlocks = function (state) {
        const newly=[];
        for(const def of A.DEFINITIONS){
            if(!state.unlocked[def.id]&&A.metric(state,def.metric)>=def.goal){
                // This is a display timestamp, never a game-clock mutation.
                state.unlocked[def.id]=new Date().toISOString();
                newly.push(def.id);
            }
        }
        return newly;
    };
    A.changed = function (state) {
        const unlocked=A.updateUnlocks(state);
        A.persist(state);
        if(A._overlay)A.render();
        if(unlocked.length)A.showToast(unlocked[0],unlocked.length);
    };
    // The persistent campaign RNG seed is a stable *identity*, never consumed
    // by this module. Replaying an older save cannot multiply event counts.
    A.runKey = function () {
        if(typeof State==="undefined"||!setup.WorldState)return null;
        try {const s=setup.RNG&&setup.RNG.ensure?setup.RNG.ensure():null;return s&&s.seed?String(s.seed):null;}
        catch(_){return null;}
    };
    A.noteOnce = function (kind,id,details={}) {
        if(!["expeditions","fightWins","discoveries","sabotages"].includes(kind))return false;
        const run=A.runKey();
        if(!run||!id)return false;
        const key=run+":"+kind+":"+String(id);
        const state=A.read();
        if(state.seen[key])return false;
        state.seen[key]=1;
        state.counts[kind]=(state.counts[kind]||0)+1;
        if(kind==="discoveries"&&details.kind==="specimen"&&details.term==="cendriers")state.flags.cendriers=true;
        if(kind==="sabotages"){
            // 25 must be accomplished in ONE campaign, not 25 across many lives.
            state.runs[run]=Math.max(0,Math.floor(Number(state.runs[run])||0))+1;
            state.bestSabotages=Math.max(state.bestSabotages,state.runs[run]);
        }
        A.changed(state);
        return true;
    };
    A.noteFlag = function (name) {
        const possible=["careerSummit","upperAccess","upperProperty","racketSolved","silentHum","cendriers","serialKiller","myceliumWater","patientRoot"];
        if(!possible.includes(name))return false;
        const state=A.read();
        if(state.flags[name])return false;
        state.flags[name]=true;
        A.changed(state);
        return true;
    };
    A.observeWorld = function () {
        // The prologue and the global achievements menu themselves should
        // never manufacture a game state or award progress.
        if(!setup.WorldState||!setup.WorldState.hasSeenMap||!setup.WorldState.hasSeenMap())return;
        const state=A.read();
        let changed=false;
        const alive=!Boolean(setup.PlayerState&&setup.PlayerState.section("survivalState")?.dead);
        if(alive){
            const days=Math.max(0,setup.WorldState.currentDay()-1);
            if(days>state.bestDays){state.bestDays=days;changed=true;}
        }
        const location=Number(setup.WorldState.locationId());
        if(Number.isInteger(location)&&location>0&&location<=100&&!state.visited.includes(location)){
            state.visited.push(location);changed=true;
        }
        const home=setup.Housing&&typeof setup.Housing.ensure==="function"?setup.Housing.ensure():null;
        if(home&&home.assigned&&home.tenure==="owned"&&Number(home.locationId)===13
            &&Number(home.purchasedDay)>0&&!state.flags.upperProperty){state.flags.upperProperty=true;changed=true;}
        const active=setup.Careers&&typeof setup.Careers.active==="function"?setup.Careers.active():null;
        if(active){
            const last=setup.Tasks&&typeof setup.Tasks.careerFinalRank064==="function"?setup.Tasks.careerFinalRank064(active):null;
            if(last&&Number(active.grade)>=last.number&&!state.flags.careerSummit){state.flags.careerSummit=true;changed=true;}
        }
        if(setup.UpperDistrict&&typeof setup.UpperDistrict.hasAccess==="function"
            &&setup.UpperDistrict.hasAccess()&&!state.flags.upperAccess){state.flags.upperAccess=true;changed=true;}
        if(setup.WorldState.tasks&&setup.HousingRacket){
            const taskId=setup.HousingRacket.TASK_ID;
            if(setup.WorldState.tasks().some(t=>t&&t.id===taskId&&t.status==="completed")
                &&!state.flags.racketSolved){state.flags.racketSolved=true;changed=true;}
        }
        // Read established campaign facts without generating new NPCs or any
        // alternate quest progress. Backfills achievements from valid old saves.
        const drug=setup.PlayerState?.section?.("drugState");
        const trade=setup.WorldState.section("clandestineState",null);
        // One verified dose consumed OR one completed sale (never an offer,
        // a purchase, a gift or a confiscation). playerSales is saved with
        // the campaign and also backfills legitimate sales in older saves.
        if((Number(drug?.substances?.myceliumWater?.totalDoses)>0
            || Number(trade?.playerSales)>0)&&!state.flags.myceliumWater){state.flags.myceliumWater=true;changed=true;}
        const assembly=setup.WorldState.section("assemblyHouse");
        if(assembly?.secret?.initiated===true&&assembly.secret.discoverySource!=="background"
            &&!state.flags.patientRoot){state.flags.patientRoot=true;changed=true;}
        const threads=setup.WorldState.section("contextEventState")?.threads;
        const killer=threads?.serial_killer;
        if(killer?.identified===true&&killer.killerNpcId&&!state.flags.serialKiller){state.flags.serialKiller=true;changed=true;}
        if(changed)A.changed(state);
    };
    A.language = function () {const key=typeof setup.getLanguage==="function"?setup.getLanguage():"en";return A.COPY[key]?key:"en";};
    A.t = function (key,variables={}) {
        const source=A.COPY[A.language()];
        return String(source[key]||A.COPY.en[key]||key).replace(/\{(\w+)\}/g,(_match,name)=>String(variables[name]??""));
    };
    A.element = (tag,cls,text) => {const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=String(text);return node;};
    A.button = (text,handler,cls) => {const node=A.element("button",cls,text);node.type="button";node.addEventListener("click",handler);return node;};
    A.mountMenu = function () {
        // Headless translation tests may expose a partial DOM; browsers always
        // provide getElementById. Do not interrupt unrelated live translations.
        if(typeof document==="undefined"||typeof document.getElementById!=="function")return;
        const menu=document.getElementById("menu");if(!menu)return;
        let item=document.getElementById("menu-item-achievements");
        if(!item){
            item=A.element("li","soupir-achievements-menu-item");
            item.id="menu-item-achievements";
            const link=A.element("a","",A.t("menu"));link.href="#";
            link.addEventListener("click",event=>{event.preventDefault();A.open();});
            item.appendChild(link);
        }
        // Use the framed SugarCube UL, and keep Achievements immediately before
        // Library (when present) even if either module remounts later.
        const list=menu.querySelector("#menu-core")||menu.querySelector("ul");
        if(!list)return;
        const library=document.getElementById("menu-item-library");
        const settings=document.getElementById("menu-item-settings");
        const anchor=library&&library.parentElement===list?library:
            settings&&settings.parentElement===list?settings:null;
        if(anchor)list.insertBefore(item,anchor);
        else if(item.parentElement!==list)list.appendChild(item);
        const locked=!!(setup.AgeGate&&typeof setup.AgeGate.requiresConfirmation==="function"&&setup.AgeGate.requiresConfirmation());
        item.hidden=locked;item.setAttribute("aria-hidden",locked?"true":"false");
        item.querySelector("a").textContent=A.t("menu");
    };
    A.open = function () {
        if(typeof document==="undefined"||!document.body||A._overlay)return;
        if(setup.AgeGate&&typeof setup.AgeGate.requiresConfirmation==="function"&&setup.AgeGate.requiresConfirmation())return;
        A.observeWorld();
        A._focus=document.activeElement;
        const overlay=A.element("div","soupir-achievements-overlay");
        overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-label",A.t("title"));
        overlay.addEventListener("keydown",event=>{
            if(event.key==="Escape"){event.preventDefault();A.close();}
            if(event.key==="Tab"){
                const focusable=[...overlay.querySelectorAll("button:not([disabled])")];
                if(!focusable.length)return;
                const first=focusable[0],last=focusable[focusable.length-1];
                if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
                else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
            }
        });
        const panel=A.element("div","soupir-achievements-dialog");
        const header=A.element("header","soupir-achievements-top");
        header.append(A.element("span","soupir-achievements-brand","SOUPIR  /  "+A.t("title")),
            A.button("×",()=>A.close(),"soupir-achievements-close"));
        const body=A.element("div","soupir-achievements-content");
        panel.append(header,body);overlay.appendChild(panel);document.body.appendChild(overlay);
        document.body.classList.add("soupir-achievements-open");A._overlay=overlay;A._filter="all";
        A.render();header.querySelector("button").focus();
    };
    A.close = function () {
        if(A._overlay)A._overlay.remove();A._overlay=null;
        if(typeof document!=="undefined")document.body.classList.remove("soupir-achievements-open");
        if(A._focus&&A._focus.isConnected&&typeof A._focus.focus==="function")A._focus.focus();A._focus=null;
    };
    A.render = function () {
        if(!A._overlay)return;
        const body=A._overlay.querySelector(".soupir-achievements-content");if(!body)return;
        const current=A.read(),tr=A.COPY[A.language()];body.replaceChildren();
        const unlocked=A.DEFINITIONS.filter(def=>current.unlocked[def.id]).length;
        body.append(A.element("h1","soupir-achievements-heading",A.t("title")),
            A.element("p","soupir-achievements-intro",A.t("intro")),
            A.element("p","soupir-achievements-count",A.t("count",{count:unlocked,total:A.DEFINITIONS.length})),
            A.element("p","soupir-achievements-info",A.t("local")));
        if(!A._storageAvailable)body.appendChild(A.element("p","soupir-achievements-warning",A.t("unavailable")));
        const filters=A.element("nav","soupir-achievements-filters");filters.setAttribute("aria-label",A.t("title"));
        for(const id of ["all",...A.CATEGORY_ORDER]){
            const button=A.button(id==="all"?A.t("all"):tr.categories[id],()=>{A._filter=id;A.render();},"soupir-achievements-filter");
            button.setAttribute("aria-pressed",A._filter===id?"true":"false");filters.appendChild(button);
        }
        body.appendChild(filters);
        const list=A.element("div","soupir-achievements-grid");
        for(const def of A.DEFINITIONS){
            if(A._filter!=="all"&&A._filter!==def.category)continue;
            const done=Boolean(current.unlocked[def.id]);
            const masked=Boolean(def.secret&&!done);
            const entry=tr.defs[def.id]||A.COPY.en.defs[def.id];
            const card=A.element("article","soupir-achievements-card"+(done?" is-unlocked":"")+(masked?" is-secret":""));
            const heading=A.element("div","soupir-achievements-card-header");
            heading.append(A.element("span","soupir-achievements-icon",done?"◆":masked?"?":"◇"),
                A.element("h2","",masked?A.t("secret"):entry[0]));
            card.append(heading,A.element("p","soupir-achievements-description",masked?A.t("secretDesc"):entry[1]));
            if(!masked){
                const progress=Math.min(def.goal,A.metric(current,def.metric));
                const row=A.element("div","soupir-achievements-progress-head");
                row.append(A.element("span","",done?A.t("unlocked"):A.t("locked")),
                    A.element("span","",A.t("progress",{value:progress,goal:def.goal})));
                const track=A.element("div","soupir-achievements-track");track.setAttribute("role","progressbar");
                track.setAttribute("aria-label",entry[0]);track.setAttribute("aria-valuemin","0");
                track.setAttribute("aria-valuemax",String(def.goal));track.setAttribute("aria-valuenow",String(progress));
                const fill=A.element("div","soupir-achievements-fill");fill.style.width=(100*progress/def.goal)+"%";track.appendChild(fill);
                card.append(row,track);
            }else card.appendChild(A.element("p","soupir-achievements-secret-label",A.t("locked")));
            list.appendChild(card);
        }
        body.appendChild(list);
        const close=A._overlay.querySelector(".soupir-achievements-close");
        if(close)close.setAttribute("aria-label",A.t("close"));
        A._overlay.setAttribute("aria-label",A.t("title"));
        const brand=A._overlay.querySelector(".soupir-achievements-brand");if(brand)brand.textContent="SOUPIR  /  "+A.t("title");
    };
    A.refreshLanguage = function () {A.mountMenu();if(A._overlay)A.render();};
    A.showToast = function (id,count) {
        if(typeof document==="undefined"||!document.body||typeof document.body.appendChild!=="function"
            ||typeof document.querySelector!=="function"||!setup.WorldState?.hasSeenMap?.())return;
        const previous=document.querySelector(".soupir-achievements-toast");if(previous)previous.remove();
        const def=A.DEFINITIONS.find(item=>item.id===id);if(!def)return;
        const tr=A.COPY[A.language()];
        const toast=A.element("div","soupir-achievements-toast",
            "◆ "+A.t("unlocked")+" — "+(tr.defs[id]||A.COPY.en.defs[id])[0]+(count>1?" +"+(count-1):""));
        toast.setAttribute("role","status");document.body.appendChild(toast);
        if(typeof setTimeout==="function")setTimeout(()=>toast.remove(),4200);
    };
    if(setup.WorldTimeHooks&&typeof setup.WorldTimeHooks.register==="function"){
        setup.WorldTimeHooks.register("achievements065",()=>{
            if(!setup.WorldState?.hasSeenMap?.())return;
            const day=setup.WorldState.currentDay();
            if(A._observedDay!==day){A._observedDay=day;A.observeWorld();}
        },-1200);
    }
    if(typeof $==="function"&&typeof document!=="undefined"){
        $(document).on(":passagedisplay",()=>{A.observeWorld();A.mountMenu();});
    }
    if(typeof document!=="undefined"){
        if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>A.mountMenu());
        else if(typeof setTimeout==="function")setTimeout(()=>A.mountMenu(),0);
    }
})();
