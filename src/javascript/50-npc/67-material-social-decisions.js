"use strict";
/* v038 - Social consequences become later decisions, not just memories.
 * A limited third moment of an existing material social thread; no new
 * time hook, persistent state root, fabricated worker or quest engine. */
(() => {
    const S=setup.SocialFabric;
    const previousAdvance=S.advanceMaterialSocial;
    const previousAccount=S.materialPersonalAccount;
    // EventLedger's historic npcLink subscriber only accepts adult/adult
    // changes. The shared social engine must also apply age-appropriate
    // nonsexual affinity, trust and resentment between young residents.
    // No double application: this path runs ONLY if a participant is a minor.
    const previousEncounter=S.materialSocialEvent;
    const existingEffects={
        rationShare:[{trust:3,affinity:2},{trust:7,affinity:4,resentment:-2}],
        stoodBy:[{trust:2,affinity:2},{trust:4,affinity:2}],
        unprovedBlame:[{trust:-5,resentment:6},{trust:-7,resentment:7}],
        priceGouge:[{trust:-1,resentment:1},{trust:-7,resentment:8}],
        settledDown:[{trust:3,resentment:-5},{trust:3,resentment:-4}],
        lastingResentment:[{trust:-2,resentment:3},{trust:-1,resentment:3}],
        renewedThanks:[{trust:3,affinity:2},{trust:4,affinity:2}]
    };
    S.materialSocialEvent=function(origin,day,pair,kind,phase){
        const rec=previousEncounter(origin,day,pair,kind,phase);
        if(rec&&(Number(pair.actor.age)<18||Number(pair.target.age)<18)
            &&existingEffects[kind])
            S.link(pair.actor,pair.target,...existingEffects[kind]);
        return rec;
    };
    S.materialDecisionsOrigins=function(day=S.day()){
        return [...S.waterState().incidents.map(incident=>({incident,sector:"water"})),
            ...S.batchState().batches.map(incident=>({incident,sector:"food"}))]
            .filter(({incident})=>Number(incident.day)<day && day-Number(incident.day)<=48
                && setup.EventLedger.has(incident.id)
                && S.materialSocialRecord(incident.id,"aftermath"))
            .sort((a,b)=>Number(a.incident.day)-Number(b.incident.day)
                ||a.incident.id.localeCompare(b.incident.id));
    };
    S.materialDecisionKind=function(origin,first,aftermath,pair){
        if(!origin?.incident || !first?.truth || !aftermath?.truth || !pair)return null;
        const {actor,target}=pair,sector=origin.sector;
        if(first.truth.actorId!==actor.id || first.truth.targetId!==target.id
            || aftermath.truth.actorId!==actor.id || aftermath.truth.targetId!==target.id)return null;
        const economy=setup.NPCEconomy;
        const actorStock=economy.stock(actor,sector),targetStock=economy.stock(target,sector);
        const cap=sector==="food"?economy.MAX_FOOD_STOCK:economy.MAX_WATER_STOCK;
        const fromTarget=setup.NPC.getLink(target,actor.id)||{};
        const compassion=setup.NPCBehaviour.dimension(actor,"compassion");
        const original=first.truth.kind,after=aftermath.truth.kind;
        if(["rationShare","stoodBy"].includes(original)&&after==="renewedThanks"){
            // Gratitude can be expressed in a material decision, but only if
            // a former recipient actually has something to give back.
            if(targetStock>=2 && actorStock<cap && Number(fromTarget.trust||0)>=8)
                return "helpReturned";
            if(actorStock>=2 && targetStock<cap && compassion>=54)
                return "helpContinues";
        }
        if(original==="unprovedBlame"&&after==="settledDown"
            &&actorStock>=2&&targetStock<cap&&compassion>=45)
            return "practicalAmends";
        if(["unprovedBlame","priceGouge"].includes(original)
            &&after==="lastingResentment"){
            // Refusing a requested ration only counts if the resident really
            // could spare something and the former accuser now lacks it.
            if(targetStock>=2 && actorStock===0 && Number(fromTarget.resentment||0)>=8)
                return "helpRefused";
            // No fabricated dismissal, wage cut or missed shift: the real
            // workplace connection can sour without changing payroll.
            if(Number(actor.age)>=18&&Number(target.age)>=18
                &&economy.target(actor).employed&&economy.target(target).employed
                &&Number(actor.workLocation)>0
                &&Number(actor.workLocation)===Number(target.workLocation)
                &&Number(fromTarget.resentment||0)>=8)
                return "workplaceDistance";
        }
        return null;
    };
    S.materialSocialDecision=function(origin,day,pair,kind){
        const incident=origin?.incident;
        if(!incident ||!setup.EventLedger.has(incident.id)||!pair?.actor||!pair?.target)return null;
        const first=S.materialSocialRecord(incident.id),after=S.materialSocialRecord(incident.id,"aftermath");
        if(!first||!after||S.materialSocialRecord(incident.id,"decision")
            ||day<=after.day+2||day-after.day>20||day-incident.day>48
            ||!S.present(pair.actor)||!S.present(pair.target)
            ||!S.materialLocalPairs(origin).some(x=>x.actor.id===pair.actor.id&&x.target.id===pair.target.id)
            ||S.materialDecisionKind(origin,first,after,pair)!==kind)return null;
        const {actor,target}=pair,economy=setup.NPCEconomy,sector=origin.sector;
        const give=kind==="helpReturned"||kind==="helpContinues"||kind==="practicalAmends";
        const donor=kind==="helpReturned"?target:actor;
        const recipient=kind==="helpReturned"?actor:target;
        const ceiling=sector==="food"?economy.MAX_FOOD_STOCK:economy.MAX_WATER_STOCK;
        if(give && (economy.stock(donor,sector)<2||economy.stock(recipient,sector)>=ceiling))return null;
        const effect={
            helpReturned:[{trust:4,affinity:2},{trust:5,affinity:3,resentment:-2}],
            helpContinues:[{trust:3,affinity:2},{trust:5,affinity:3}],
            practicalAmends:[{trust:2,resentment:-2},{trust:3,resentment:-3}],
            helpRefused:[{trust:-2,resentment:4},{trust:-4,resentment:5}],
            workplaceDistance:[{trust:-3,resentment:3},{trust:-3,resentment:4}]
        }[kind];
        if(!effect)return null;
        const id=`${incident.id}:social037:decision`;
        const valence=["helpRefused","workplaceDistance"].includes(kind)?-1:1;
        const rec=S.record({id,source:"socialFabric021",family:"residentRelations",
            type:"materialSocialEncounter",threadId:incident.id,
            actorIds:[actor.id,target.id],witnessIds:[actor.id,target.id],knownTo:[],
            locationId:incident.locationId,
            truth:{originId:incident.id,previousId:after.id,sector,kind,phase:"decision",
                actorId:actor.id,targetId:target.id,donorId:give?donor.id:null,
                recipientId:give?recipient.id:null,amount:give?1:0,day,
                workLocationId:kind==="workplaceDistance"?Number(actor.workLocation):null},
            impacts:[...S.linkImpacts(actor,target,effect[0],effect[1]),
                {type:"npcMemory",personId:actor.id,memory:{type:`material038:${kind}`,
                    weight:6,valence,tags:[sector,"scarcity","followup"]}},
                {type:"npcMemory",personId:target.id,memory:{type:`material038:${kind}`,
                    weight:6,valence,tags:[sector,"scarcity","followup"]}}],
            npcFacts:[{personId:actor.id,tag:`material038:${kind}`,targetId:target.id},
                {personId:target.id,tag:`material038:${kind}:received`,targetId:actor.id}]});
        if(!rec)return null;
        if(Number(actor.age)<18||Number(target.age)<18)
            S.link(actor,target,effect[0],effect[1]);
        if(give){economy.changeStock(donor,sector,-1);economy.changeStock(recipient,sector,1);}
        return rec;
    };
    S.advanceMaterialSocial=function(day){
        let created=previousAdvance(day)||0;
        for(const origin of S.materialDecisionsOrigins(day)){
            const first=S.materialSocialRecord(origin.incident.id);
            const after=S.materialSocialRecord(origin.incident.id,"aftermath");
            if(!first||!after||S.materialSocialRecord(origin.incident.id,"decision")
                ||day<=after.day+2||day-after.day>20)continue;
            if(S.materialRoll(`${origin.incident.id}:decision:attempt:${day}`)>.28)continue;
            const actor=S.person(first.truth?.actorId),target=S.person(first.truth?.targetId);
            if(!S.present(actor)||!S.present(target))continue;
            const pair=S.materialLocalPairs(origin).find(x=>x.actor.id===actor.id&&x.target.id===target.id);
            if(!pair)continue;
            const kind=S.materialDecisionKind(origin,first,after,pair);
            if(kind&&S.materialSocialDecision(origin,day,pair,kind))created++;
        }
        return created;
    };
    // The existing v037 discussion and rendered-answer gate also handle
    // the third moment. Stories are NOT injected into unsolicited dialogue.
    S.materialPersonalAccount=function(person){
        const earlier=previousAccount(person);
        if(!S.present(person)||Number(person.homeLocation)!==Number(setup.WorldState.locationId()))
            return earlier;
        const late=S.materialDecisionsOrigins(S.day())
            .map(({incident})=>S.materialSocialRecord(incident.id,"decision"))
            .filter(rec=>rec&&S.day()-rec.day<=28&&rec.actorIds.includes(person.id)
                &&!S.materialWasHeard(rec,person.id))
            .sort((a,b)=>a.day-b.day||a.id.localeCompare(b.id))[0]||null;
        if(!earlier)return late;
        if(!late)return earlier;
        return Number(earlier.day)<=Number(late.day)?earlier:late;
    };
    // Resource-neutral wording: these same moments may involve FOOD or WATER.
    // Never assert a specific sex, job dismissal, housing loss or spoken fact
    // which the event record did not actually establish.
    const i18n={
        en:{
            helpReturned:{actor:"'When I'd run dry, {other} shared with me. I'd done them a favour before. That sort of thing comes back around.'",
                target:"'Later, {other}'s supplies ran out. I shared what I had. I hadn't forgotten who'd given me a hand before.'"},
            helpContinues:{actor:"'I shared my supplies with {other} again. The shortage didn't end after day one.'",
                target:"'{other} did it again: another share for me. I still needed it, and {other} knew.'"},
            practicalAmends:{actor:"'I'd accused {other} without proof. Afterwards, I brought them some of my supplies. The words are still out there, though.'",
                target:"'After that baseless accusation, {other} brought me some of their supplies. I took them. I was hungry. Forgiving is another matter.'"},
            helpRefused:{actor:"'I asked {other} to share their supplies. There were some, I saw them. But with our old argument... The answer was no.'",
                target:"'{other} asked me for some of my supplies. I could have. I said no. After what we'd said to each other, it seemed... I don't know. Fair. At the time.'"},
            workplaceDistance:{actor:"'Since our row over the supplies, I sit at the far end at work whenever {other} is there.'",
                target:"'At work, with {other}, it's hello and goodbye. Since that business with the supplies, I don't see what else there is to say.'"}},
        fr:{
            helpReturned:{actor:"« Quand j'étais à sec, {other} a partagé avec moi. Je lui avais rendu service avant. Ces choses-là, ça se rend. »",
                target:"« Plus tard, les réserves de {other} se sont vidées. J'ai partagé ce que j'avais. Je n'avais pas oublié qui m'avait tendu la main, avant. »"},
            helpContinues:{actor:"« J'ai encore partagé mes réserves avec {other}. La pénurie, elle, ne s'est pas arrêtée au premier jour. »",
                target:"« {other} a remis ça : encore une part pour moi. J'en avais toujours besoin, et {other} le savait. »"},
            practicalAmends:{actor:"« J'avais accusé {other} sans preuve. Après, je lui ai apporté une part de mes réserves. Les mots, eux, sont toujours là. »",
                target:"« Après son accusation sans preuve, {other} m'a apporté une part de ses réserves. J'ai pris. J'avais faim. Pardonner, c'est une autre affaire. »"},
            helpRefused:{actor:"« J'ai demandé à {other} de partager ses réserves. Il y en avait, je les ai vues. Mais avec notre vieille dispute... La réponse a été non. »",
                target:"« {other} m'a demandé une part de mes réserves. J'aurais pu. J'ai dit non. Après ce qu'on s'était dit, ça m'a semblé... je sais pas. Juste. Sur le moment. »"},
            workplaceDistance:{actor:"« Depuis notre dispute pour les réserves, au travail, je m'installe à l'autre bout quand {other} est là. »",
                target:"« Au travail, avec {other}, c'est bonjour, au revoir. Depuis l'histoire des réserves, je ne vois pas quoi dire d'autre. »"}},
        es:{
            helpReturned:{actor:"«Cuando me quedé sin nada, {other} compartió conmigo. Antes yo le había hecho un favor. Esas cosas se devuelven».",
                target:"«Más tarde, a {other} se le acabaron las reservas. Compartí lo que tenía. No había olvidado quién me había echado una mano antes»."},
            helpContinues:{actor:"«Volví a compartir mis reservas con {other}. La escasez no se acabó el primer día».",
                target:"«{other} lo volvió a hacer: otra parte para mí. Todavía la necesitaba, y {other} lo sabía»."},
            practicalAmends:{actor:"«Había acusado a {other} sin pruebas. Después le llevé parte de mis reservas. Las palabras, en cambio, siguen ahí».",
                target:"«Después de su acusación sin pruebas, {other} me trajo parte de sus reservas. Las acepté. Tenía hambre. Perdonar es otra cosa»."},
            helpRefused:{actor:"«Le pedí a {other} que compartiera sus reservas. Había, las vi. Pero con nuestra vieja pelea... La respuesta fue no».",
                target:"«{other} me pidió parte de mis reservas. Podría haberlo hecho. Dije que no. Después de lo que nos habíamos dicho, me pareció... no sé. Justo. En ese momento»."},
            workplaceDistance:{actor:"«Desde nuestra pelea por las reservas, en el trabajo me pongo en la otra punta cuando está {other}».",
                target:"«En el trabajo, con {other}, es hola y adiós y poco más. Desde aquel asunto de las reservas, no veo qué más podríamos decirnos»."}},
        hu:{
            helpReturned:{actor:"„Amikor kifogytam, {other} megosztotta velem a készletét. Korábban én segítettem neki. Az ilyesmit visszaadja az ember.”",
                target:"„Később {other} tartalékai fogytak el. Megosztottam vele, amim volt. Nem felejtettem el, ki segített nekem korábban.”"},
            helpContinues:{actor:"„Megint megosztottam a tartalékaimat {other} személlyel. A hiány nem ért véget az első napon.”",
                target:"„{other} megint adott nekem a készletéből. Még mindig szükségem volt rá, és ezt {other} is tudta.”"},
            practicalAmends:{actor:"„Bizonyíték nélkül vádoltam meg {other} személyt. Utána vittem neki a tartalékaimból. A szavaim attól még ott maradtak.”",
                target:"„A bizonyíték nélküli vád után {other} hozott nekem a tartalékaiból. Elfogadtam. Éhes voltam. A megbocsátás más kérdés.”"},
            helpRefused:{actor:"„Megkértem {other} személyt, hogy adjon a tartalékaiból. Volt neki, láttam. De a régi vitánk miatt... A válasz nem volt.”",
                target:"„{other} kért a tartalékaimból. Adhattam volna. Nemet mondtam. Azok után, amiket egymás fejéhez vágtunk, ez tűnt... nem is tudom. Igazságosnak. Akkor.”"},
            workplaceDistance:{actor:"„A tartalékok miatti vitánk óta a munkahelyen a másik végébe ülök, ha {other} is ott van.”",
                target:"„A munkahelyen {other} és köztem csak annyi van, hogy jó napot, viszlát. A tartalékok ügye óta nem tudom, mi mást mondhatnék.”"}}
    };
    for(const [lang,entries] of Object.entries(i18n))for(const [kind,lines] of Object.entries(entries))
        for(const [role,value] of Object.entries(lines))
            setup.translations[lang][`social021.material037.${kind}.${role}`]=value.trim();
})();
/* v038: real decisions arise from earlier social actions, without new roots. */
