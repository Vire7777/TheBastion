"use strict";
/* v0.3.62: canonical expedition stories in the isolated TEST laboratory.
 * Definitions and four-language text keys are shared READ ONLY with the official system.
 * Never call its resolution, diplomacy, population, inventory, XP or time mutators here.
 */
(() => {
    const P=setup.ExpeditionLab, W=P.world351, Y=setup.ExpeditionYard;
    if(P.narrative362)return;
    const N=P.narrative362={};
    const old={start:P.start, encounter:W.makeEncounter, resolve:P.resolve, nextRoad:P.nextRoad, render:P.render,
        deliver:P.deliver, endHex:P.endHex, makeEvent:P.makeEvent, narrative:P.renderNarrative, report:P.appendReport360};
    const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
    const bands=outcome=>["exceptional","success"].includes(outcome)?"good":outcome==="partial"?"neutral":"bad";
    const favorable=o=>bands(o)==="good";
    const category=r=>Y.MANIFESTS[r.missionId].category;
    const title=(fr,en,es,hu)=>({fr,en,es,hu});
    const local=o=>o[P.locale()]||o.en;
    const labels={
        mangeDouce:title("La Mange-Douce","The Mange-Douce","La Mange-Douce","A Mange-Douce"),
        igniferNest:title("Le nid d'Ignifères","Ignifère nest","Nido de Igníferos","Igniférfészek"),
        crocheuseTrap:title("Les Crocheuses","The Crocheuses","Las Crocheuses","A Crocheuse-ok"),
        rondeAlarm:title("L'alarme d'une Ronde","Ronde alarm","Alarma de una Ronde","A Ronde riasztása"),
        mortBlancheVeil:title("Le voile de Mort Blanche","White Death veil","Velo de Muerte Blanca","A Fehér Halál leple"),
        verrierGallery:title("La galerie des Verriers","Verrier gallery","Galería de Verriers","Verrier-járat"),
        bourdonShift:title("Le Bourdon change","A change in the Hum","Cambia el Zumbido","Megváltozik a Zúgás"),
        livingWar:title("La guerre vivante","The living war","La guerra viva","Az élő háború"),
        ashStorm:title("Tempête de cendre","Ash storm","Tormenta de ceniza","Hamuvihar"),
        burnerTrace:title("Les traces des Brûleurs","Burner tracks","Huellas de los Quemadores","Az Égetők nyomai"),
        burnerCheckpoint:title("Le droit de passage","The road toll","El peaje","Útvám"),
        burnerRequisition:title("La réquisition","The requisition","La requisa","A rekvirálás"),
        escapedWounded:title("Les fugitifs blessés","The wounded fugitives","Los fugitivos heridos","A sebesült menekülők"),
        humanTribute:title("Le tribut humain","The human tribute","El tributo humano","Az emberi adó")
    };
    const copy={
        previousResult:title("Résultat précédent","Previous result","Resultado anterior","Előző eredmény"),
        roadLegs:title("Étapes de route","Driving legs","Tramos del viaje","Útszakaszok"),
        followUp:title("La discussion reprend","The conversation resumes","Se reanuda la conversación","Folytatódik a beszélgetés"),
        archiveNote:title("Note du registre","Field register note","Nota del registro","A jegyzék megjegyzése"),
        history:title("Carnet de route","Journey log","Diario de ruta","Útinapló"),
        diplomacy:title("Tension avec les Brûleurs (simulation)","Burner tension (simulation)","Tensión con los Quemadores (simulación)","Feszültség az Égetőkkel (szimuláció)"),
        captives:title("Captifs fictifs : livrés / libérés ou échappés / ramenés / sous garde","Fictional captives: delivered / freed or escaped / returned / still held","Cautivos ficticios: entregados / liberados o huidos / devueltos / bajo custodia","Fiktív foglyok: átadott / kiszabadult / visszahozott / őrizetben"),
        aid:title("Sort des fugitifs (simulation)","Fate of the fugitives (simulation)","Suerte de los fugitivos (simulación)","A menekülők sorsa (szimuláció)"),
        aidLeft:title("Laissés sur place","Left behind","Dejados allí","Hátrahagyva"),
        aidTreated:title("Soignés sur place","Treated in place","Atendidos allí","Helyben ellátva"),
        aidSheltered:title("Mis à l'abri","Taken to shelter","Puestos a salvo","Menedékbe jutottak"),
        aidUnknown:title("Sort incertain","Fate uncertain","Destino incierto","Bizonytalan sors"),
        participant:title("Avec", "With", "Con", "Vele"),
        prep:title("L'approche","Approach","Aproximación","Megközelítés"),
        work:title("L'objectif","Objective","Objetivo","Cél"),
        withdrawal:title("Le chemin du retour","The way back","El regreso","Visszaút"),
        emptyExit:title("Il faut repartir. Vous n'avez rien à emporter de ce lieu, mais il reste le chemin du retour à assurer.","Time to leave. There is nothing to carry away from this place, but the way back still needs to be secured.","Hay que marcharse. No hay nada que llevar de este lugar, pero aún queda asegurar el regreso.","Indulni kell. Innen nincs mit magatokkal vinni, de a visszautat még biztosítani kell."),
        materials:title("Matériel perdu (simulation)","Equipment lost (simulation)","Material perdido (simulación)","Elveszett felszerelés (szimuláció)"),
        illness:title("Maladie possible au retour (simulation)","Possible illness on return (simulation)","Posible enfermedad al regreso (simulación)","Lehetséges betegség hazatéréskor (szimuláció)"),
        injury:title("Blessure enregistrée (simulation)","Injury recorded (simulation)","Lesión registrada (simulación)","Rögzített sérülés (szimuláció)"),
        recovered:title("Le groupe revient avec une prise.","The party comes away with a find.","El grupo se marcha con un hallazgo.","A csapat zsákmánnyal távozik."),
        noLoot:title("Cette tentative ne rapporte rien.","This attempt yields nothing.","Este intento no produce nada.","Ez a kísérlet nem hoz eredményt."),
        withdrawLoss:title("Une partie de la prise est perdue en repartant.","Part of the find is lost on the way out.","Se pierde parte del hallazgo al salir.","A zsákmány egy része elvész távozáskor."),
        demo:title("Bilan fictif : aucune conséquence sur la population ou la partie réelle.","Fictional report: no effect on the real population or campaign.","Informe ficticio: sin efectos sobre la población o la partida real.","Fiktív jelentés: nincs hatása a valódi népességre vagy játékra."),
        remember:title("Plus tard, sur le chemin du retour…","Later, on the way home…","Más tarde, de regreso…","Később, hazafelé…"),
        relief:title("Un moment de répit","A moment of respite","Un momento de respiro","Egy pillanatnyi nyugalom"),
        neutralLeave:title("Laisser le moment passer","Let the moment pass","Dejar pasar el momento","Hagyni, hogy elmúljon a pillanat"),
        storyAnswered:title("Le groupe garde ce moment en mémoire.","The crew remembers the moment.","El grupo recuerda el momento.","A csapat megőrzi ezt a pillanatot."),
        storySilent:title("Vous reprenez la route sans commentaire.","You move on without a word.","Seguís adelante sin decir nada.","Szótlanul továbbindultok.")
    };
    // New short, non-combat encounters. Each has a return echo if the crew engaged.
    const stories={
        song:{
            name:title("Une chanson sans paroles","A song without words","Una canción sin palabras","Egy dal szavak nélkül"),
            scene:title("Une voix s'élève, si basse qu'on la prend d'abord pour le vent. Un compagnon fredonne. Quand il voit qu'on l'écoute, il s'arrête. « Quoi ? Ma mère chantait ça. »","A voice rises so quietly that at first it sounds like the wind. A companion is humming. Noticing the listeners, they stop. 'What? My mother used to sing that.'","Se oye una voz tan baja que al principio parece el viento. Un compañero tararea. Al notar que lo escuchan, se detiene. «¿Qué? Mi madre cantaba eso»." ,"Olyan halk hang csendül fel, hogy először a szélnek vélitek. Egy társ dúdol. Amikor észreveszi, hogy figyelnek rá, elhallgat. »Mi van? Anyám énekelte ezt.«"),
            choice:title("Lui demander de continuer","Ask them to keep singing","Pedirle que siga cantando","Megkérni, hogy folytassa"),
            result:title("Il reprend, un peu gêné. Une autre voix se joint à la sienne. Pour quelques instants, la route paraît moins longue.","They start again, a little embarrassed. Another voice joins in. For a little while, the road feels shorter.","Reanuda el canto, algo cohibido. Otra voz se une. Por un momento, el camino parece más corto.","Kissé zavartan folytatja. Egy másik hang csatlakozik hozzá. Egy kis időre rövidebbnek tűnik az út."),
            echo:title("La même mélodie revient, très doucement. Cette fois, personne ne demande d'où elle vient.","The same melody returns, very softly. This time nobody asks where it comes from.","Vuelve la misma melodía, muy bajita. Esta vez nadie pregunta de dónde viene.","Ugyanaz a dallam tér vissza, nagyon halkan. Ezúttal senki sem kérdezi, honnan ered.")
        },
        cup:{
            name:title("Deux tasses","Two cups","Dos tazas","Két csésze"),
            scene:title("Sous une dalle, deux tasses sont restées face à face, intactes. Un compagnon s'accroupit. « Ils devaient être en train de discuter. » Il ne touche à rien.","Beneath a slab, two cups remain facing each other, intact. A companion crouches. 'They must have been talking.' They touch nothing.","Bajo una losa quedan dos tazas intactas, una frente a otra. Un compañero se agacha. «Debían de estar hablando». No toca nada.","Egy lap alatt két ép csésze néz egymással szembe. Egy társ leguggol. »Biztos beszélgettek.« Nem nyúl semmihez."),
            choice:title("S'arrêter un instant à côté de lui","Stop beside them for a moment","Detenerse un momento a su lado","Egy pillanatra megállni mellette"),
            result:title("Vous restez là. Il finit par se relever. « Merci. » Il ne vous explique pas pourquoi.","You stand there together. Eventually they rise. 'Thanks.' They do not explain why.","Os quedáis allí. Al final se levanta. «Gracias». No explica por qué.","Ott maradtok együtt. Végül feláll. »Köszönöm.« Nem mondja meg, miért."),
            echo:title("Au moment de repartir, il regarde ses mains. « On boira quelque chose, en rentrant ? »","As you head home, they look at their hands. 'Shall we have a drink when we get back?'","Al regresar, mira sus manos. «¿Tomamos algo cuando volvamos?»","Hazafelé a kezére néz. »Iszunk valamit, ha visszaértünk?«")
        },
        glimmer:{
            name:title("Une lumière étrange","A strange light","Una luz extraña","Különös fény"),
            scene:title("Une lueur pâle passe d'une fissure à l'autre, puis disparaît. Personne n'a vu la même chose. « J'aurais juré qu'elle venait de derrière nous. »","A pale gleam moves from one crack to the next, then vanishes. No two people saw the same thing. 'I could have sworn it came from behind us.'","Un resplandor pálido pasa de una grieta a otra y desaparece. Nadie vio exactamente lo mismo. «Habría jurado que venía de detrás»." ,"Sápadt fény fut repedésről repedésre, majd eltűnik. Senki sem ugyanazt látta. »Meg mertem volna esküdni, hogy mögülünk jött.«"),
            choice:title("Comparer les témoignages sans s'approcher","Compare accounts without approaching","Comparar los relatos sin acercarse","Összevetni a beszámolókat közeledés nélkül"),
            result:title("Les descriptions ne concordent pas. Vous notez ce que chacun a vu, sans donner de nom à la chose.","The accounts do not agree. You record what each person saw without giving the thing a name.","Los relatos no coinciden. Anotáis lo que vio cada uno sin ponerle nombre.","A beszámolók eltérnek. Feljegyzitek, ki mit látott, anélkül hogy nevet adnátok a jelenségnek."),
            echo:title("Quelqu'un revient sur la lueur. Un autre secoue la tête. « Écris seulement ce qu'on sait. »","Someone brings up the gleam again. Another shakes their head. 'Write down only what we know.'","Alguien vuelve a mencionar el resplandor. Otro niega con la cabeza. «Anota solo lo que sabemos»." ,"Valaki ismét szóba hozza a fényt. Másvalaki megrázza a fejét. »Csak azt írd le, amit tudunk.«")
        },
        horizon:{
            name:title("Au-dessus de la cendre","Above the ash","Por encima de la ceniza","A hamu fölött"),
            scene:title("La cendre se déchire un instant sur les hauteurs. Au loin, des lignes de collines se dessinent. Le groupe ralentit de lui-même. Personne ne donne l'ordre.","The ash parts for a moment above the high ground. Ridges appear in the distance. The crew slows of its own accord. No one gives an order.","La ceniza se abre un instante sobre las alturas. A lo lejos se dibujan colinas. El grupo reduce el paso sin que nadie lo ordene.","A magaslatokon egy pillanatra szétnyílik a hamu. Távoli dombvonulatok rajzolódnak ki. A csapat magától lelassít. Senki nem ad parancsot."),
            choice:title("Prendre le temps de regarder","Take a moment to look","Tomarse un momento para mirar","Szánni egy pillanatot a látványra"),
            result:title("Le voile se referme. Personne ne dit qu'il fallait se presser. Vous repartez, un peu plus calmes.","The veil closes. Nobody says you should have hurried. You move on a little calmer.","El velo se cierra. Nadie dice que había que darse prisa. Seguís un poco más tranquilos.","A fátyol bezárul. Senki sem mondja, hogy sietni kellett volna. Kicsit nyugodtabban továbbindultok."),
            echo:title("« C'était beau, quand même. » La phrase reste suspendue. On continue de marcher.","'It was beautiful, though.' The words hang in the air. You keep going.","«Era bonito, de todos modos». La frase queda en el aire. Seguís avanzando.","»Azért szép volt.« A mondat a levegőben marad. Továbbmentek.")
        },
        boot:{
            name:title("La botte du chef","The leader's boot","La bota del jefe","A vezető csizmája"),
            scene:title("Le compagnon qui répétait depuis le départ qu'il connaissait le terrain se retrouve avec une botte à moitié défaite. Il regarde la lanière. « C'était un test. »","The companion who has been insisting they know the terrain ends up with a half-undone boot. They stare at the strap. 'It was a test.'","El compañero que lleva todo el camino diciendo que conoce el terreno se queda con una bota medio suelta. Mira la correa. «Era una prueba»." ,"Annak a társnak, aki indulás óta állítja, hogy ismeri a terepet, félig kibomlik a csizmája. A szíjra néz. »Ez próba volt.«"),
            choice:title("Entrer dans son jeu","Play along","Seguirle la broma","Beszállni a tréfába"),
            result:title("« Excellent. On a réussi ? » Le groupe éclate de rire, même lui. Il resserre sa botte, et vous repartez.","'Excellent. Did we pass?' The crew bursts out laughing, including the culprit. They tighten the boot and you move on.","«Excelente. ¿Hemos aprobado?» El grupo se ríe, incluido el culpable. Ajusta la bota y seguís.","»Remek. Átmentünk?« A csapat nevetésben tör ki, ő is. Meghúzza a csizmáját, és továbbindultok."),
            echo:title("Sur le retour, quelqu'un lui demande s'il reste d'autres examens à passer. Il lève les yeux au ciel.","On the way back, someone asks whether any more exams are coming. They roll their eyes.","De vuelta, alguien pregunta si quedan más exámenes. Pone los ojos en blanco.","Hazafelé valaki megkérdezi, lesz-e még vizsga. Forgatja a szemét.")
        }
    };
    const aftermath={
        burnerCheckpoint:{
            paid:title("Un compagnon recompte les caisses. « Et ça, on le note comment dans le registre ? Cadeau ? » Un autre soupire. « Écris ce qu'ils ont pris. »","A companion counts the crates again. 'What do we call this in the ledger? A gift?' Another sighs. 'Write down what they took.'","Un compañero vuelve a contar las cajas. «¿Y esto cómo lo ponemos en el registro? ¿Regalo?». Otro suspira. «Escribe lo que se llevaron»." ,"Egy társ újraszámolja a ládákat. »Ezt hogyan írjuk a jegyzékbe? Ajándék?« Egy másik sóhajt. »Írd le, mit vittek el.«"),
            spared:title("« Ils nous ont laissés passer. » Le compagnon regarde encore derrière lui. « Ça ne veut pas dire qu'ils nous ont oubliés. »","'They let us through.' The companion looks back again. 'Doesn't mean they've forgotten us.'","«Nos dejaron pasar». El compañero vuelve a mirar atrás. «Eso no quiere decir que se hayan olvidado de nosotros»." ,"»Átengedtek.« A társ ismét hátranéz. »Ez nem jelenti azt, hogy elfelejtettek minket.«")
        },
        burnerRequisition:{
            paid:title("Le conducteur fixe les emplacements vides. « Quelqu'un va devoir expliquer ça aux gens qui attendaient ces réserves. » Personne ne lui répond.","The driver stares at the empty spaces. 'Someone will have to explain this to the people waiting for those supplies.' Nobody answers.","El conductor mira los huecos vacíos. «Alguien tendrá que explicar esto a quienes esperaban esas reservas». Nadie responde.","A sofőr az üres helyeket nézi. »Valakinek ezt el kell magyaráznia azoknak, akik a készletekre vártak.« Senki sem válaszol."),
            spared:title("« On a sauvé les caisses. » Une voix répond, après un silence : « Pour cette fois. »","'We saved the crates.' After a pause, another voice answers: 'This time.'","«Salvamos las cajas». Tras una pausa, otra voz responde: «Esta vez»." ,"»Megmentettük a ládákat.« Kis csend után másvalaki felel: »Ezúttal.«")
        },
        escapedWounded:{
            left:title("Vous repassez près du fossé. Un compagnon regarde la cendre, puis détourne les yeux. « On n'aurait pas pu revenir plus tôt. » Il ne semble pas en être convaincu.","You pass near the ditch again. A companion looks at the ash, then away. 'We couldn't have come back any sooner.' They don't sound convinced.","Volvéis a pasar cerca de la zanja. Un compañero mira la ceniza y aparta la vista. «No podríamos haber vuelto antes». No parece convencido.","Újra a vízmosás közelében jártok. Egy társ a hamura néz, aztán elfordul. »Nem érhettünk volna vissza hamarabb.« Nem hangzik meggyőzőnek."),
            helped:title("Un compagnon fouille sa sacoche de soins, sans raison apparente. « Tu crois qu'ils s'en sortiront ? » Il attend un instant. « Non, laisse. On ne peut pas savoir. »","A companion searches their medical bag for no apparent reason. 'Do you think they'll make it?' They wait a moment. 'No, never mind. We can't know.'","Un compañero rebusca en su bolsa de curas sin motivo aparente. «¿Crees que saldrán adelante?». Espera un momento. «No, da igual. No podemos saberlo»." ,"Egy társ látszólag ok nélkül kutat a kötszeres táskájában. »Szerinted túlélik?« Vár egy pillanatot. »Nem, hagyd. Nem tudhatjuk.«")
        },
        humanTribute:{
            delivered:title("Le convoi paraît étrangement silencieux. Un membre de l'escorte ouvre le registre, puis le referme sans écrire. « Il faudra bien que quelqu'un signe. »","The convoy seems strangely quiet. One of the escorts opens the register, then closes it without writing. 'Someone will have to sign.'","El convoy parece extrañamente silencioso. Un miembro de la escolta abre el registro y lo cierra sin escribir. «Alguien tendrá que firmar»." ,"A konvoj különösen csendesnek tűnik. Az egyik kísérő kinyitja a jegyzéket, majd írás nélkül becsukja. »Valakinek alá kell írnia.«"),
            rescued:title("Un membre de l'escorte regarde les liens inutilisés. « On leur dira quoi, au Bastion ? » Un autre répond : « Ce qui s'est passé. » Il n'a pas l'air aussi sûr de lui que sa voix.","One escort looks at the unused bonds. 'What do we tell them at the Bastion?' Another replies: 'What happened.' They look less certain than they sound.","Un miembro de la escolta mira las ataduras sin usar. «¿Qué les diremos en el Bastión?». Otro responde: «Lo que pasó». No parece tan seguro como su voz.","Az egyik kísérő a használatlan kötelékeket nézi. »Mit mondunk a Bástyában?« Másvalaki felel: »Ami történt.« Nem látszik olyan biztosnak, mint ahogy hangzik.")
        }
    };
    N.stories=stories;
    const kindToIncident={mange_douce:"mangeDouce",ignifere:"igniferNest",crocheuse:"crocheuseTrap",verrier:"verrierGallery",insect_clash:"livingWar",legacy_ronde_alarm:"rondeAlarm",legacy_white_death:"mortBlancheVeil",legacy_drone:"bourdonShift",legacy_ash_storm:"ashStorm",legacy_burner_trace:"burnerTrace"};
    const specialKinds={rondeAlarm:"legacy_ronde_alarm",mortBlancheVeil:"legacy_white_death",bourdonShift:"legacy_drone",ashStorm:"legacy_ash_storm",burnerTrace:"legacy_burner_trace"};
    const extraMarks={legacy_ronde_alarm:"!",legacy_white_death:"◈",legacy_drone:"∿",legacy_ash_storm:"≋",legacy_burner_trace:"↟"};
    // The original ecological pool explicitly excludes these authored incident kinds.
    // They are placed separately on suitable ground, without consuming objective resources.
    const originalTileName=W.tileName, originalTerrainDescription=W.terrainDescription;
    for(const [k,mark] of Object.entries(extraMarks))W.CATEGORIES[k]={mark,group:"threat",rarity:2};
    W.tileName=k=>kindToIncident[k]&&extraMarks[k]?local(labels[kindToIncident[k]]):originalTileName(k);
    W.terrainDescription=k=>extraMarks[k]?setup.t(`expedition.incident.${kindToIncident[k]}.scene`):originalTerrainDescription(k);
    function objectiveSite(r,tile){
        return tile.key!==r.truckKey&&({rondeHarvest:["ronde"],huntingParty:["voilard","broutemousse"],salvageSweep:["ruins"],scoutRecon:["ruins"]}[r.missionId]||[]).includes(tile.kind);
    }
    function incidentEvent(id,tile){const d=Y.LORE_INCIDENTS[id];return {canonical:true,key:`incident:${id}`,type:"incident",id,kind:tile?.kind,tileKey:tile?.key,choices:d.choices,injuryTypes:d.injuryTypes};}
    function baseEvent(cat,idx,tile){const d=Y.SCENES[cat][idx];return {canonical:true,key:`base:${cat}:${d.id}`,type:"base",category:cat,stage:idx,id:d.id,tileKey:tile?.key,kind:tile?.kind,choices:tile&&idx<2?[...d.choices,{id:"deferSite"}]:d.choices};}
    function dilemmaEvent(r){const d=Y.CONVOY_DILEMMAS[r.missionId];return {canonical:true,key:`dilemma:${d.id}`,type:"dilemma",id:d.id,choices:d.choices,injuryTypes:d.injuryTypes};}
    function storyEvent(r,id,tile,echo=false){
        const actor=echo?r.crew.find(c=>c.id===r.narrative362.echo?.actorId):(P.companions363?.storyActor(r,id)||r.crew.slice(1).find(c=>c.status==="fit"));
        if(!actor||!["fit","injured"].includes(actor.status)){if(echo)r.narrative362.echo=null;return null;}
        return {canonical:true,key:`story:${id}${echo?":echo":""}`,type:echo?"echo":"story",id,actorId:actor.id,tileKey:tile?.key,kind:tile?.kind,choices:echo?[{id:"continueStory"}]:[{id:"engageStory"},{id:"leaveStory"}]};
    }
    function aftermathEvent(r){const a=r.narrative362.aftermath;if(!a)return null;return {canonical:true,key:`aftermath:${a.id}`,type:"aftermath",id:a.id,variant:a.variant,choices:[{id:"continueStory"}]};}
    N.catalogue=()=>[...Object.entries(Y.SCENES).flatMap(([cat,list])=>list.map((_,i)=>baseEvent(cat,i))),...Object.keys(Y.LORE_INCIDENTS).map(id=>incidentEvent(id)),...Object.keys(Y.CONVOY_DILEMMAS).map(missionId=>dilemmaEvent({missionId}))];
    N.title=e=>e.type==="aftermath"?local(copy.followUp):e.type==="base"?local(copy[["prep","work","withdrawal"][e.stage]]):e.type==="story"?local(stories[e.id].name):e.type==="echo"?local(copy.remember):local(labels[e.id]);
    N.description=(r,e)=>{
        if(e.type==="aftermath")return local(aftermath[e.id][e.variant]);
        if(e.type==="story"||e.type==="echo")return local(stories[e.id][e.type==="echo"?"echo":"scene"]);
        if(e.type==="base"){
            if(e.category!=="convoy"&&e.stage===2&&!r.narrative362.siteLoot)return local(copy.emptyExit);
            return setup.t(`expedition.scene.${e.category}.${e.id}`);
        }
        return setup.t(`expedition.${e.type}.${e.id}.scene`,r.narrative362.tributeCounts||{});
    };
    N.choiceText=(e,c)=>{
        if(c.id==="deferSite")return P.t("mapRetreat351");
        if(e.type==="echo"||e.type==="aftermath")return P.t("continue");
        if(e.type==="story")return c.id==="engageStory"?local(stories[e.id].choice):local(copy.neutralLeave);
        const skills=Object.keys(c.skills||{}).slice(0,3).map(id=>setup.t(`skill.${id}.name`,{},id)).join(", ");
        return setup.t(e.type==="base"?`expedition.choice.${e.category}.${c.id}`:`expedition.${e.type}.${e.id}.choice.${c.id}`,{skills});
    };
    N.start=(r)=>{
        const n=r.narrative362={queue:[],logs:[],tension:0,materialsLost:0,illness:false,siteLoot:0,siteKey:null,baseDone:false,siteReadiness:0,echo:null,aid:null,tributeCounts:null,tribute:null,aftermath:null};
        const storyId=P.pick(r,Object.keys(stories));
        if(r.mode==="hex"){
            // The six overlapping species retain both the existing prototype encounters
            // and the restored narrative variants. Additional incident kinds are always canonical.
            for(const tile of r.tiles)if(kindToIncident[tile.kind]&&!extraMarks[tile.kind])tile.legacy362=P.rand(r)<.65;
            // Populate missing canonical hazards only on non-resource terrain, never replace a mission objective.
            const pool=Y.LORE_POOLS[category(r)]||[];
            const free=P.shuffle(r,r.tiles.filter(t=>t.key!==r.truckKey&&!t.isResource&&!kindToIncident[t.kind]&&W.CATEGORIES[t.kind].group!=="threat"));
            const selected=P.shuffle(r,pool.filter(id=>specialKinds[id])).slice(0,2);
            const ground={rondeAlarm:["forest_sparse","forest_dense","forest_thick","clearing","ash_mud"],mortBlancheVeil:["hills","ruins","unstable","ash_mud","burnt_ground"],bourdonShift:["forest_sparse","forest_dense","forest_thick","hills","clearing","ash_mud"],ashStorm:["clearing","hills","burnt_ground","ash_mud"],burnerTrace:["clearing","hills","ruins","burnt_ground","ash_mud"]};
            for(const id of selected){const i=free.findIndex(t=>t.kind!=="clearing"&&ground[id].includes(t.terrain));if(i<0)continue;const t=free.splice(i,1)[0];t.kind=specialKinds[id];t.danger=2;t.isResource=false;}
            if(r.missionId==="scoutRecon"&&!r.tiles.some(t=>objectiveSite(r,t))){
                const t=free.find(t=>t.kind!=="clearing")||free[0];if(t){t.kind="ruins";t.terrain="ruins";t.isResource=true;t.danger=1;free.splice(free.indexOf(t),1);}
            }
            // A quiet vignette occupies an actual discovered tile; the echo is triggered on a later calm tile.
            const calm=free.filter(t=>["clearing","hills","forest_sparse","ruins"].includes(t.kind));
            const site=calm.length?P.pick(r,calm):null;if(site)site.story362=storyId;
        }else{
            const pool=(Y.LORE_POOLS.convoy||[]).filter(id=>r.missionId!=="burnerTribute"||id!=="burnerTrace");
            const ids=P.shuffle(r,pool).slice(0,2);
            // Preserve the actual number of driving legs and all generic incident types across different runs.
            r.roadEvents[0]=`legacy:incident:${ids[0]}`;
            r.roadEvents[r.outboundEvents]=`legacy:incident:${ids[1]}`;
            n.roadStory=storyId;
            // The new narrative checkpoints are in addition to the driving-leg quota.
            r.deliveryDue+=6;r.returnDue+=8;
            if(r.missionId==="burnerTribute"){
                n.tributeCounts={minorWorkers:2,adultLaborers:3,adultWomen:1};
                n.tribute={total:6,held:6,delivered:0,freed:0,returned:0};
            }
        }
    };
    P.start=(id,difficulty)=>{const r=old.start(id,difficulty);if(r)N.start(r);return r;};
    const queue=(r,events)=>{r.narrative362.queue.push(...events.filter(Boolean));};
    const advanceQueue=r=>{
        while(!r.pending&&!r.ended&&r.narrative362.queue.length){
            const event=r.narrative362.queue.shift();
            if(event.type==="story"||event.type==="echo"){
                r.pending=storyEvent(r,event.id,event.tileKey?r.tileByKey[event.tileKey]:null,event.type==="echo");
            }else r.pending=event;
        }
    };
    W.makeEncounter=(r,tile,revisit=false)=>{
        const n=r.narrative362;
        // A live encounter must belong to the currently occupied cell.
        if(!n||tile.key!==`${r.position.q},${r.position.r}`)return old.encounter(r,tile,revisit);
        if(!revisit){
            if(tile.story362&&!tile.storyDone362){const e=storyEvent(r,tile.story362,tile);if(e)return e;}
            if(n.echo&&tile.kind==="clearing"){const e=storyEvent(r,n.echo.id,tile,true);if(e)return e;}
            const incident=kindToIncident[tile.kind];if(incident&&!tile.canonicalDone362&&(extraMarks[tile.kind]||tile.legacy362))return incidentEvent(incident,tile);
        }
        if(!n.siteKey&&!tile.exhausted&&objectiveSite(r,tile)){
            n.siteKey=tile.key;n.siteLoot=0;
            queue(r,[baseEvent(category(r),1,tile),baseEvent(category(r),2,tile)]);
            return baseEvent(category(r),0,tile);
        }
        return old.encounter(r,tile,revisit);
    };
    P.makeEvent=k=>String(k).startsWith("legacy:incident:")?incidentEvent(k.split(":")[2]):old.makeEvent(k);
    P.nextRoad=()=>{
        const r=P.active;if(!r||!r.narrative362||r.mode!=="road")return old.nextRoad();
        const index=r.eventsSeen,phase=r.phase;
        const ok=old.nextRoad();if(!ok||r.ended||!r.pending||r.eventsSeen===index)return ok;
        const original=r.pending,events=[];
        if(phase==="outbound"&&index===0)events.push(baseEvent("convoy",0));
        events.push(original);
        if(phase==="outbound"&&r.eventsSeen===r.outboundEvents){
            events.push(baseEvent("convoy",1));
            if(r.missionId!=="burnerTribute")events.push(dilemmaEvent(r));
            events.push(storyEvent(r,r.narrative362.roadStory));
        }
        if(phase==="return"&&r.eventsSeen===r.quota){
            if(r.narrative362.aftermath)events.push(aftermathEvent(r));
            if(r.narrative362.echo)events.push(storyEvent(r,r.narrative362.echo.id,null,true));
            events.push(baseEvent("convoy",2));
        }
        r.pending=events.shift();queue(r,events);P.render();return ok;
    };
    // If the crew engaged in a quiet scene but saw no later quiet cell, resolve
    // its short continuation at the truck, before the final departure.
    P.endHex=(leaveOthers=false)=>{
        const r=P.active,n=r?.narrative362;
        if(r?.mode==="hex"&&n?.echo&&!r.pending&&!r.ended&&W.isTruck(r)&&!r.crew.some(c=>c.status==="injured")&&(!r.crew.some(c=>c.status==="waiting")||leaveOthers)){
            const e=storyEvent(r,n.echo.id,null,true);if(e){n.finishAfterEcho={leaveOthers};r.pending=e;P.render();return true;}
        }
        return old.endHex(leaveOthers);
    };
    // The tribute decision is made at the delivery checkpoint, not after delivery.
    P.deliver=()=>{
        const r=P.active;if(!r||!r.narrative362||r.missionId!=="burnerTribute"||r.phase!=="delivery"||r.pending||r.ended||r.narrative362.tributeResolved)return old.deliver();
        r.pending=dilemmaEvent(r);P.render();return true;
    };
    N.roll=(r,e,c)=>{
        if(c.fixedOutcome)return {outcome:c.fixedOutcome,chance:100,roll:0};
        // Same weighted skills and five bands as the official resolver, but with local RNG
        // and no campaign modifiers that initialize drug, condition or reputation state.
        const score=Object.entries(c.skills||{}).reduce((sum,[id,w])=>sum+P.skill(id)*w,0)-c.difficulty-(r.balance365?[0,4,8,13]:[1,1,2,4])[r.difficulty]+(r.official364?((e.type==="dilemma"&&c.stanceSensitive?r.stance364:0)-r.policy364):0)+(e.type==="base"&&e.stage===1?r.narrative362.siteReadiness:0)+(r.balance366?P.missionSkillAdjustment366(r,e,c):0);
        const chance=clamp(Math.round(50+2*(score+Math.floor(P.rand(r)*5)-2)),5,95);
        const roll=1+Math.floor(P.rand(r)*100);
        return {chance,roll,outcome:roll<=Math.min(chance,Math.max(3,chance-32))?"exceptional":roll<=chance?"success":roll<=Math.min(98,chance+17)?"partial":roll<=Math.min(99,chance+34)?"failure":"disaster"};
    };
    function loseCargo(r,amount){if(r.mode==="road"&&!r.delivered)r.cargo=clamp(r.cargo-amount,0,100);}
    function loseLoot(r,tile,amount){const have=r.lootByKind?.[tile?.kind]||0;const loss=Math.min(have,amount);if(!loss)return 0;r.loot-=loss;r.lootByKind[tile.kind]-=loss;if(objectiveSite(r,tile)&&r.missionId!=="scoutRecon")r.objectiveLoot=Math.max(0,r.objectiveLoot-loss);return loss;}
    function consequence(r,e,c,res){
        const n=r.narrative362,o=res.outcome,b=bands(o),bad=b==="bad";
        r.stress=clamp(r.stress+({exceptional:-2,success:-1,partial:2,failure:6,disaster:11}[o]||0),0,100);
        // The extra scenes consume local expedition time, not the campaign clock.
        r.hours+=e.type==="incident"?({exceptional:0,success:.25,partial:.75,failure:1.5,disaster:2.5}[o]):e.type==="dilemma"?({exceptional:.25,success:.5,partial:1, failure:1.75,disaster:3}[o]):({exceptional:.25,success:.5,partial:1,failure:1.5,disaster:2}[o]);
        const effects=[];
        if(bad){
            const injuryChance=(r.balance365?(o==="disaster"?35+[0,7,13,20][r.difficulty]:12+[0,4,9,15][r.difficulty]):(o==="disaster"?55:20)+[-5,0,6,15][r.difficulty])*(r.balance366?P.missionInjuryFactor366(r,e,c):1);
            if(P.rand(r)*100<injuryChance){
                const kinds=e.injuryTypes||Y.MANIFESTS[r.missionId].injuryTypes;
                const injuryType=P.pick(r,kinds),message=P.harm(r,injuryType);effects.push({type:"injury",injuryType,message,messageKey:message===P.t("death")?"death":message===P.t("hurt")?"hurt":"stressResult"});
            }
            if(o==="disaster"&&P.rand(r)<.35){n.materialsLost++;if(r.mode==="hex")r.metalGear=clamp(r.metalGear-10,0,100);else r.vehicle=clamp(r.vehicle-8,0,100);effects.push({type:"equipment"});}
            if(o==="disaster"&&!n.illness&&P.rand(r)<.15){n.illness=true;effects.push({type:"illness"});}
            // A failed road manoeuvre has logistical consequences even when
            // nobody is hurt. Never turn a delivered cargo or named captive
            // manifest into a disposable damage meter.
            if(r.balance366&&r.mode==="road"&&e.type!=="dilemma"){
                const damage=P.roadDamage366(r,o,c),beforeVehicle=r.vehicle,beforeCargo=r.cargo;
                r.vehicle=clamp(r.vehicle-damage.vehicle,0,100);
                if(!r.delivered&&r.phase==="outbound"&&r.missionId!=="burnerTribute")loseCargo(r,damage.cargo);
                if(beforeVehicle!==r.vehicle||beforeCargo!==r.cargo)effects.push({type:"roadDamage",vehicle:beforeVehicle-r.vehicle,cargo:beforeCargo-r.cargo,message:P.t("roadDamaged"),messageKey:"roadDamaged"});
            }
        }
        if(e.type==="incident"){
            if(e.id==="igniferNest"&&b!=="good"&&r.mode==="hex")r.metalGear=clamp(r.metalGear-(bad?12:5),0,100);
            if(e.id==="verrierGallery"&&b!=="good"&&r.mode==="hex")r.metalGear=clamp(r.metalGear-5,0,100);
            if(e.id==="mortBlancheVeil"&&c.id==="detourRidge")r.hours+=.5;
            if(e.id==="ashStorm"&&c.id==="findShelter")r.hours+=.5;
        }
        return effects;
    }
    function applyBase(r,e,c,res,tile){
        const n=r.narrative362,b=bands(res.outcome),good=b==="good";
        if(e.category==="convoy"){
            if(c.id==="keepCarts"||c.id==="repair"){if(good)r.vehicle=clamp(r.vehicle+8,0,100);}
            if(c.id==="detour")r.hours+=.5;
            if(c.id==="stretchSupplies"&&good)r.stress=clamp(r.stress-2,0,100);
            return setup.t(`expedition.outcome.${res.outcome}`);
        }
        if(e.stage===0){n.siteReadiness=good?6:b==="bad"?-4:0;return setup.t(`expedition.outcome.${res.outcome}`);}
        if(e.stage===1){
            const amount=tile.exhausted?0:res.outcome==="exceptional"?3:res.outcome==="success"?2:res.outcome==="partial"?1:0;
            tile.exhausted=true;n.siteLoot=amount;
            r.loot+=amount;r.lootByKind[tile.kind]=(r.lootByKind[tile.kind]||0)+amount;
            if(r.missionId!=="scoutRecon")r.objectiveLoot+=amount;
            return local(copy[amount?"recovered":"noLoot"])+" "+P.t("mapGather351");
        }
        n.baseDone=true;const lost=b==="bad"?loseLoot(r,tile,1):0;
        if(r.balance365){n.siteKey=null;n.siteReadiness=0;}
        return (lost?local(copy.withdrawLoss)+" ":"")+setup.t(`expedition.outcome.${res.outcome}`);
    }
    function applyDilemma(r,e,c,res){
        const n=r.narrative362,b=bands(res.outcome),o=res.outcome,good=b==="good";
        const delta=Number(c.tension?.[o]??c.tension?.default??0)||0;n.tension+=delta;
        const cargoBefore=r.cargo;
        if(e.id==="burnerCheckpoint")loseCargo(r,c.id==="submit"?15:c.id==="hideCargo"?(good?5:b==="neutral"?10:25):b==="bad"?25:0);
        if(e.id==="burnerRequisition")loseCargo(r,c.id==="surrenderCrates"?25:good?0:b==="neutral"?10:30);
        if(e.id==="escapedWounded"){
            n.aid=c.id==="keepSchedule"?"aidLeft":c.id==="leaveAid"?(good?"aidTreated":"aidUnknown"):b==="bad"?"aidUnknown":"aidSheltered";
            if(c.id==="leaveAid")loseCargo(r,good?5:10);
            if(c.id==="escortFugitives")r.hours+=good?1:2;
        }
        if(e.id==="humanTribute"){
            const t=n.tribute;n.tributeResolved=true;
            // Fictional people only, with a conserved headcount in the lab report.
            if(c.id==="loosenBonds"&&t.held>0&&(good||(!r.official364&&b==="neutral"))){const count=Math.min(t.held,good?Math.max(1,Math.floor(t.held/3)):1);t.held-=count;t.freed+=count;}
            if(c.id==="freeCaptives"&&t.held>0&&(good||(!r.official364&&b==="neutral"))){const count=good?t.held:Math.min(t.held,Math.max(1,Math.floor(t.held/2)));t.held-=count;t.freed+=count;}
            if(c.id==="turnBack"&&(good||(!r.official364&&b==="neutral"))){const escaped=b==="neutral"?Math.floor(t.held/2):0;t.freed+=escaped;t.returned+=t.held-escaped;t.held=0;}
            // The cargo gauge represents the assigned human tribute only for this mission.
            r.cargo=t.total?Math.round(100*t.held/t.total):0;
            if(t.held===0){r.delivered=false;r.deliveredCargo=0;r.phase="return";r.deliveryAt=null;}
            else {t.delivered+=t.held;t.held=0;old.deliver();}
        }
        const variant=e.id==="humanTribute"?(n.tribute.freed||n.tribute.returned?"rescued":"delivered"):e.id==="escapedWounded"?(c.id==="keepSchedule"?"left":"helped"):(r.cargo<cargoBefore?"paid":"spared");
        n.aftermath={id:e.id,variant};
        return delta;
    }
    N.resultText=(e,c,o)=>e.type==="incident"?setup.t(`expedition.incident.${e.id}.result.${bands(o)}`):e.type==="dilemma"?setup.t(`expedition.dilemma.${e.id}.result.${c.id}.${bands(o)}`):setup.t(`expedition.outcome.${o}`);
    P.resolve=(id)=>{
        const r=P.active;if(!r?.narrative362)return old.resolve(id);
        const n=r.narrative362,e=r.pending;
        if(!e?.canonical){const ok=old.resolve(id);if(ok){advanceQueue(r);P.render();}return ok;}
        if(r.ended)return false;const c=e.choices.find(x=>x.id===id);if(!c||!P.available(c))return false;
        const tile=e.tileKey?r.tileByKey[e.tileKey]:null;
        let message,log;
        if(c.id==="deferSite"){
            n.siteKey=null;n.siteLoot=0;n.siteReadiness=0;n.queue=[];r.pending=null;r.hours+=.5;r.notes.unshift(P.t("quietResult"));
            tile.resolved=true;P.render();return true;
        }
        if(e.type==="story"||e.type==="echo"||e.type==="aftermath"){
            const engaged=c.id==="engageStory";
            if(e.type==="aftermath"){message=N.description(r,e);n.aftermath=null;}
            else if(e.type==="echo"){message=N.description(r,e);n.echo=null;}
            else if(engaged){message=local(stories[e.id].result);r.stress=clamp(r.stress-2,0,100);n.echo={id:e.id,actorId:e.actorId};}
            else message=local(copy.storySilent);
            if(tile){tile.storyDone362=true;tile.resolved=true;}
            log={key:e.key,id:e.id,type:e.type,actorId:e.actorId,variant:e.variant,choiceId:id,message};
        }else{
            const result=N.roll(r,e,c),effects=consequence(r,e,c,result);let delta=0;
            // Clear before delivery, because the legacy deliver function validates pending.
            r.pending=null;
            if(e.type==="base")message=applyBase(r,e,c,result,tile);
            else{
                message=N.resultText(e,c,result.outcome);
                if(e.type==="dilemma")delta=applyDilemma(r,e,c,result);
            }
            if(tile){tile.resolved=true;if(e.type==="incident")tile.canonicalDone362=true;}
            for(const effect of effects)if(effect.message)message+=" "+effect.message;
            log={key:e.key,id:e.id,type:e.type,category:e.category,stage:e.stage,choiceId:id,outcome:result.outcome,chance:result.chance,roll:result.roll,tension:delta,effects,message,siteLoot:e.type==="base"&&e.stage===1&&tile?n.siteLoot:undefined,lostAtExit:e.type==="base"&&e.stage===2&&tile?message.startsWith(local(copy.withdrawLoss)):undefined};
        }
        n.logs.push(log);r.notes.unshift(message);r.pending=null;
        if(r.crew.slice(1).every(c=>c.status==="dead")){r.ended=true;r.outcome="disaster";r.notes.unshift(P.t("incapacitated"));}
        else if(r.mode==="road"&&r.vehicle<=0){r.ended=true;r.outcome="failed";r.notes.unshift(P.t("roadDamaged"));}
        if(e.type==="echo"&&n.finishAfterEcho){const finish=n.finishAfterEcho;n.finishAfterEcho=null;return old.endHex(finish.leaveOthers);}
        advanceQueue(r);P.render();return true;
    };
    N.logText=log=>{
        if(log.type==="story")return log.choiceId==="engageStory"?local(stories[log.id].result):local(copy.storySilent);
        if(log.type==="echo")return local(stories[log.id].echo);
        if(log.type==="aftermath")return local(aftermath[log.id][log.variant]);
        let text=log.type==="base"?log.siteLoot!==undefined?local(copy[log.siteLoot?"recovered":"noLoot"])+" "+P.t("mapGather351"):(log.lostAtExit?local(copy.withdrawLoss)+" ":"")+setup.t(`expedition.outcome.${log.outcome}`):N.resultText({type:log.type,id:log.id},{id:log.choiceId},log.outcome);
        for(const effect of log.effects||[])if(effect.messageKey)text+=" "+P.t(effect.messageKey);
        return text;
    };
    P.render=()=>{
        old.render();const r=P.active;
        if(!r||r.mode!=="road"||!P.overlay)return;
        const label=P.overlay.querySelectorAll(".expedition-test-stat")[1]?.querySelector("small");if(label)label.textContent=local(copy.roadLegs);
    };
    P.renderNarrative=(right,r)=>{
        const e=r.pending;if(!e?.canonical)return old.narrative(right,r);
        const section=P.el("div","expedition-test-narrative");
        section.append(P.el("span","expedition-test-mode",P.t("encounter")),P.el("h3","",N.title(e)),P.el("p","",N.description(r,e)));
        if(e.actorId!==undefined){const c=r.crew.find(x=>x.id===e.actorId);if(c)section.append(P.el("p","expedition-test-muted",`${local(copy.participant)} : ${c.name}`));}
        const choices=P.el("div","expedition-test-choices");
        for(const c of e.choices){const enabled=P.available(c);if(!enabled&&!P.showUnavailable())continue;const button=P.button(N.choiceText(e,c),()=>{if(P.active!==r||r.pending!==e||button.disabled)return;button.disabled=true;P.resolve(c.id);},"central-action expedition-test-choice",!enabled);choices.append(button);}
        section.append(choices);
        if(r.narrative362.logs.length){const prior=P.el("details","expedition-test-previous-363");prior.append(P.el("summary","",local(copy.previousResult)),P.el("p","expedition-test-muted",N.logText(r.narrative362.logs.at(-1))));section.append(prior);}
        right.append(section);
    };
    P.appendReport360=(section,r)=>{
        old.report(section,r);const n=r.narrative362;if(!n)return;
        section.append(P.el("h4","",local(copy.history)));if(!r.official364)section.append(P.el("p","expedition-test-muted",local(copy.demo)));
        if(n.logs.some(x=>x.type==="dilemma"))section.append(P.el("p","",`${local(copy.diplomacy)} : ${n.tension>0?"+":""}${n.tension}`));
        if(n.tribute){const t=n.tribute;section.append(P.el("p","",`${r.official364?Y.Field364.label("captives"):local(copy.captives)} : ${t.delivered} / ${t.freed} / ${t.returned} / ${t.held}`));}
        if(n.aid)section.append(P.el("p","",`${local(copy.aid)} : ${local(copy[n.aid])}`));
        if(n.materialsLost)section.append(P.el("p","",`${local(copy.materials)} : ${n.materialsLost}`));
        if(n.illness)section.append(P.el("p","",local(copy.illness)));
        for(const log of n.logs){
            const d=P.el("div","expedition-test-log-362");
            const event=log.type==="base"?baseEvent(log.category,Y.SCENES[log.category].findIndex(x=>x.id===log.id)):log.type==="incident"?incidentEvent(log.id):log.type==="dilemma"?dilemmaEvent(r):{type:log.type,id:log.id};
            d.append(P.el("strong","",N.title(event)));
            const choice=event.choices?.find(x=>x.id===log.choiceId);if(choice)d.append(P.el("p","expedition-test-muted",N.choiceText(event,choice)));
            d.append(P.el("p","",N.logText(log)));
            if((log.type==="incident"||log.type==="dilemma")&&(log.id!=="humanTribute"||n.tribute?.delivered>0)){
                d.append(P.el("p","expedition-test-muted",`${local(copy.archiveNote)} : ${setup.t(`expedition.${log.type}.${log.id}.report`)}`));
            }
            for(const effect of log.effects||[])if(effect.type==="injury")d.append(P.el("p","expedition-test-muted",`${local(copy.injury)} : ${setup.t(`survival.injury.type.${effect.injuryType}`)}`));
            section.append(d);
        }
    };
})();
