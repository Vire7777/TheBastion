"use strict";
/* v037: material scarcity has limited, locally witnessed social consequences.
 * Water and food remain owned by 034/036; their truth is not duplicated here.
 * One SocialFabric clock, one EventLedger, existing residents and real stocks.
 * No fabricated witness, automatic player revelation or quest assignment. */
(() => {
    const S=setup.SocialFabric;
    const oldGroups=S.actionGroups, oldAct=S.act, oldObserve=S.observeDisplayed;
    S.materialRoll=key=>setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:material037:${key}`);
    S.materialOrigins=function(day=S.day()){
        const water=S.waterState().incidents.map(i=>({incident:i,sector:"water"}));
        const food=S.batchState().batches.map(i=>({incident:i,sector:"food"}));
        return [...water,...food].filter(x=>Number(x.incident.day)<day
            && day-Number(x.incident.day)<=19 && setup.EventLedger.findRecord(x.incident.id))
            .sort((a,b)=>Number(a.incident.day)-Number(b.incident.day)
                || a.incident.id.localeCompare(b.incident.id));
    };
    S.materialOrigin=function(id){
        const origin=[...S.waterState().incidents,...S.batchState().batches].find(b=>b.id===id);
        if(!origin)return null;
        return {incident:origin,sector:S.batchState().batches.includes(origin)?"food":"water"};
    };
    S.materialLocalPairs=function(origin){
        if(!origin?.incident)return [];
        const incident=origin.incident, residents=S.waterResidents(incident.locationId)
            .sort((a,b)=>a.id.localeCompare(b.id));
        const local=new Map(residents.map(p=>[p.id,p]));
        const linked=[];
        for(const actor of residents)for(const link of actor.socialLinks||[]){
            const target=local.get(String(link.targetId));
            if(!target||target.id===actor.id||!S.pairEligible(actor,target,{requireSharedPlace:true})
                ||!Array.isArray(link.roles)||link.roles.length===0)continue;
            // A scarcity reaction arises from a real affected resident or
            // someone closely connected to one, never a random city stranger.
            if(!incident.affectedIds.includes(actor.id)
                && !incident.affectedIds.includes(target.id))continue;
            linked.push({actor,target,link});
        }
        return linked;
    };
    S.materialKind=function(origin,pair){
        const {actor,target,link}=pair,sector=origin.sector;
        const compassion=setup.NPCBehaviour.dimension(actor,"compassion");
        const opportunism=setup.NPCBehaviour.dimension(actor,"opportunism");
        const trust=Number(link.trust)||0,resentment=Number(link.resentment)||0;
        const stock=setup.NPCEconomy.stock(actor,sector);
        const targetStock=setup.NPCEconomy.stock(target,sector);
        const ceiling=sector==="food"?setup.NPCEconomy.MAX_FOOD_STOCK:setup.NPCEconomy.MAX_WATER_STOCK;
        if(opportunism>=60 && Number(actor.age)>=18 && Number(target.age)>=18
            && stock>=2 && targetStock<ceiling && Number(setup.NPCEconomy.profile(target).wallet)>=2
            && Number(setup.NPCEconomy.profile(actor).wallet)<=setup.NPCEconomy.MAX_WALLET-2
            && (trust<=8||resentment>=5))return "priceGouge";
        if((trust<=-6||resentment>=12) && origin.incident.affectedIds.includes(actor.id))
            return "unprovedBlame";
        if(compassion>=48 && stock>=1 && targetStock<ceiling
            && (stock>=2 || !origin.incident.affectedIds.includes(actor.id)))return "rationShare";
        if(compassion>=40 && trust>=8)return "stoodBy";
        return null;
    };
    S.materialSocialRecord=(originId,phase="response")=>
        setup.EventLedger.findRecord(`${originId}:social037:${phase}`);
    // Per-speaker durable receipts: hearing the other side must not erase
    // the first side or make the initial account repeatable. A single
    // EventLedger perception is NOT a multi-speaker receipt store.
    S.materialWasHeard=(record,personId)=>Boolean(record?.id
        &&setup.EventLedger.has(`${record.id}:heard:${personId}`));
    S.materialSocialEvent=function(origin,day,pair,kind,phase="response"){
        const incident=origin?.incident;
        if(!incident||!setup.EventLedger.findRecord(incident.id)
            ||!S.materialLocalPairs(origin).some(x=>x.actor.id===pair?.actor?.id&&x.target.id===pair?.target?.id)
            ||!S.present(pair.actor)||!S.present(pair.target))return null;
        const {actor,target}=pair,sector=origin.sector;
        const id=`${incident.id}:social037:${phase}`;
        if(setup.EventLedger.has(id))return null;
        if(phase==="response" && (day<=incident.day||day-incident.day>9
            ||S.materialKind(origin,pair)!==kind))return null;
        if(phase==="aftermath"){
            const first=S.materialSocialRecord(incident.id);
            if(!first||first.truth?.actorId!==actor.id||first.truth?.targetId!==target.id
                ||day<=first.day+3||day-first.day>15
                ||!["settledDown","lastingResentment","renewedThanks"].includes(kind))return null;
            const allowed=first.truth.kind==="rationShare"||first.truth.kind==="stoodBy"
                ?kind==="renewedThanks":kind==="settledDown"||kind==="lastingResentment";
            if(!allowed)return null;
        }
        const stored=setup.NPCEconomy,aid=kind==="rationShare",sale=kind==="priceGouge";
        const limit=sector==="food"?stored.MAX_FOOD_STOCK:stored.MAX_WATER_STOCK;
        if((aid||sale) && (stored.stock(actor,sector)<(aid?1:2)
            ||stored.stock(target,sector)>=limit))return null;
        if(sale&&(Number(stored.profile(target).wallet)<2
            ||Number(stored.profile(actor).wallet)>stored.MAX_WALLET-2))return null;
        const changes={
            rationShare:[{trust:3,affinity:2},{trust:7,affinity:4,resentment:-2}],
            stoodBy:[{trust:2,affinity:2},{trust:4,affinity:2}],
            unprovedBlame:[{trust:-5,resentment:6},{trust:-7,resentment:7}],
            priceGouge:[{trust:-1,resentment:1},{trust:-7,resentment:8}],
            settledDown:[{trust:3,resentment:-5},{trust:3,resentment:-4}],
            lastingResentment:[{trust:-2,resentment:3},{trust:-1,resentment:3}],
            renewedThanks:[{trust:3,affinity:2},{trust:4,affinity:2}]
        }[kind];
        if(!changes)return null;
        const valence=["unprovedBlame","priceGouge","lastingResentment"].includes(kind)?-1:1;
        const record=S.record({id,source:"socialFabric021",family:"residentRelations",
            type:"materialSocialEncounter",threadId:incident.id,
            actorIds:[actor.id,target.id],witnessIds:[actor.id,target.id],knownTo:[],
            locationId:incident.locationId,
            truth:{originId:incident.id,sector,kind,phase,actorId:actor.id,targetId:target.id,
                amount:aid?1:sale?2:0,day},
            impacts:[...S.linkImpacts(actor,target,...changes),
                {type:"npcMemory",personId:actor.id,memory:{type:`material037:${kind}`,
                    valence,weight:phase==="response"?5:3,tags:[sector,"social","scarcity"]}},
                {type:"npcMemory",personId:target.id,memory:{type:`material037:${kind}`,
                    valence,weight:phase==="response"?5:3,tags:[sector,"social","scarcity"]}}],
            npcFacts:[{personId:actor.id,tag:`material037:${kind}`,targetId:target.id},
                {personId:target.id,tag:`material037:${kind}:received`,targetId:actor.id}]});
        if(!record)return null;
        if(aid||sale){
            stored.changeStock(actor,sector,-1);stored.changeStock(target,sector,1);
            if(sale){stored.profile(actor).wallet+=2;stored.profile(target).wallet-=2;}
        }
        return record;
    };
    S.advanceMaterialSocial=function(day){
        let created=0;
        for(const origin of S.materialOrigins(day)){
            const incident=origin.incident,first=S.materialSocialRecord(incident.id);
            if(!first && day-incident.day<=9){
                if(S.materialRoll(`${incident.id}:attempt:${day}`)>.44)continue;
                const candidates=S.materialLocalPairs(origin)
                    .map(pair=>({pair,kind:S.materialKind(origin,pair)}))
                    .filter(x=>x.kind);
                if(!candidates.length)continue;
                const index=Math.floor(S.materialRoll(`${incident.id}:pair:${day}`)*candidates.length);
                if(S.materialSocialEvent(origin,day,candidates[index].pair,candidates[index].kind))created++;
            }else if(first && !S.materialSocialRecord(incident.id,"aftermath")
                && day-first.day>=4 && day-first.day<=15){
                if(S.materialRoll(`${incident.id}:aftermath:${day}`)>.29)continue;
                const actor=S.person(first.truth?.actorId),target=S.person(first.truth?.targetId);
                if(!S.present(actor)||!S.present(target))continue;
                const pair=S.materialLocalPairs(origin).find(x=>x.actor.id===actor.id&&x.target.id===target.id);
                if(!pair)continue;
                const original=first.truth.kind;
                const compassion=setup.NPCBehaviour.dimension(actor,"compassion");
                const kind=original==="rationShare"||original==="stoodBy"?"renewedThanks"
                    :original==="unprovedBlame"&&compassion>=52?"settledDown":"lastingResentment";
                if(S.materialSocialEvent(origin,day,pair,kind,"aftermath"))created++;
            }
        }
        return created;
    };
    S.materialPersonalAccount=function(person){
        if(!S.present(person))return null;
        const here=Number(setup.WorldState.locationId());
        // No voice teleports to another district merely because this is a
        // residential or work address. The witness must physically be there.
        if(!setup.NPC.isVisibleToPlayer(person))return null;
        const records=S.materialOrigins(S.day()).flatMap(x=>[S.materialSocialRecord(x.incident.id),
            S.materialSocialRecord(x.incident.id,"aftermath")].filter(Boolean));
        return records.filter(r=>r.actorIds.includes(person.id)&&S.day()-r.day<=24
            && !S.materialWasHeard(r,person.id))
            .sort((a,b)=>a.day-b.day||a.id.localeCompare(b.id))[0]||null;
    };
    S.materialCounselCase=function(person){
        if(!S.present(person))return null;
        const here=Number(setup.WorldState.locationId());
        // No voice teleports to another district merely because this is a
        // residential or work address. The witness must physically be there.
        if(!setup.NPC.isVisibleToPlayer(person))return null;
        return S.materialOrigins(S.day()).map(x=>S.materialSocialRecord(x.incident.id))
            .filter(r=>r && ["unprovedBlame","priceGouge"].includes(r.truth?.kind)
                && r.actorIds.includes(person.id) && S.materialWasHeard(r,person.id)
                && S.day()-r.day<=12 && !setup.EventLedger.has(`${r.id}:counsel:${person.id}`))[0]||null;
    };
    S.actionGroups=function(person){
        const groups=oldGroups(person),actions=[];
        const account=S.materialPersonalAccount(person);
        if(account)actions.push({id:`social021:scarcityTalk:${account.id}`,
            labelKey:"social021.scarcityTalk",cssClass:"is-discussion"});
        const conflict=S.materialCounselCase(person);
        if(conflict)actions.push({id:`social021:scarcityCounsel:${conflict.id}`,
            labelKey:"social021.scarcityCounsel",cssClass:"is-discussion"});
        if(actions.length){if(groups.length)groups[0].actions.push(...actions);
            else groups.push({headingKey:"conversation.category.discussion",actions});}
        return groups;
    };
    S.act=function(person,actionId){
        const match=/^social021:(scarcityTalk|scarcityCounsel):(.+)$/.exec(String(actionId));
        if(!match)return oldAct(person,actionId);
        const [,phase,id]=match;
        const record=phase==="scarcityTalk"?S.materialPersonalAccount(person):S.materialCounselCase(person);
        if(!record||record.id!==id)return {text:setup.t("social021.unavailable"),chronicle:false};
        const role=record.truth.actorId===person.id?"actor":"target";
        const other=S.person(role==="actor"?record.truth.targetId:record.truth.actorId);
        if(!S.present(other))return {text:setup.t("social021.unavailable"),chronicle:false};
        const key=phase==="scarcityTalk"?`social021.material037.${record.truth.kind}.${role}`
            :"social021.material037.counsel";
        const meta={phase,id,speaker:person.id,other:other.id,day:S.day(),observed:false};
        if(phase==="scarcityCounsel"){
            const skill=k=>Number(setup.CharacterCreation?.effectiveSkillValue?.(k)||0);
            const chance=setup.Utils.clamp(.17+.14*skill("persuasion")+.09*skill("empathy")
                +.04*skill("reasoning"),.08,.88);
            meta.success=S.materialRoll(`${record.id}:counsel:${person.id}:${S.day()}`)<chance;
            return {text:setup.t(meta.success?"social021.material037.counselWorks":
                "social021.material037.counselFails"),chronicle:false,_material037:meta};
        }
        return {text:setup.t(key,{other:`${other.firstName} ${other.lastName}`}),
            chronicle:false,_material037:meta};
    };
    S.observeDisplayed=function(result,text,person){
        const meta=result?._material037;
        if(!meta)return oldObserve(result,text,person);
        if(!S.wasRenderedTo({result,visibleText:text,renderedPerson:person,
            meta,speakerId:meta.speaker})||S.day()!==meta.day)return false;
        const record=setup.EventLedger.findRecord(meta.id),speaker=S.person(meta.speaker),
            other=S.person(meta.other);
        if(!record||record.type!=="materialSocialEncounter"
            ||!record.actorIds.includes(speaker?.id)||!record.actorIds.includes(other?.id)
            ||!S.present(speaker)||!S.present(other)
            )return false;
        if(meta.phase==="scarcityTalk"){
            if(S.materialPersonalAccount(speaker)?.id!==record.id)return false;
            const ok=S.publishSpoken({eventId:record.id,perception:{sourceId:speaker.id,
                firsthand:true,level:1,key:`social021.material037.${record.truth.kind}`},namedIds:[other.id]});
            if(ok){
                const receipt=S.record({id:`${record.id}:heard:${speaker.id}`,
                    source:"socialFabric021",family:"residentRelations",
                    type:"materialSocialAccountHeard",threadId:record.threadId,
                    actorIds:[speaker.id],witnessIds:[speaker.id],knownTo:["player"],
                    locationId:record.locationId,
                    truth:{originId:record.id,speakerId:speaker.id}});
                if(!receipt)return false;
                meta.observed=true;
            }
            return Boolean(ok);
        }
        if(meta.phase!=="scarcityCounsel"||S.materialCounselCase(speaker)?.id!==record.id)return false;
        const advice=S.record({id:`${record.id}:counsel:${speaker.id}`,source:"socialFabric021",
            family:"residentRelations",type:"materialSocialCounsel",threadId:record.threadId,
            actorIds:[speaker.id,other.id],witnessIds:[speaker.id],knownTo:["player"],
            locationId:record.locationId,
            truth:{originId:record.id,speakerId:speaker.id,otherId:other.id,
                result:meta.success?"considered":"refused"},
            impacts:meta.success?[{type:"npcLink",personId:speaker.id,targetId:other.id,
                changes:{trust:2,resentment:-4}}]:[]});
        if(!advice)return false;
        meta.observed=true;
        return true;
    };
    const languages={
        en:{scarcityTalk:"Ask about tensions caused by the shortage",scarcityCounsel:"Ask them to reconsider (Persuasion, Empathy)",
            rationShare:{actor:"'I shared what little I had left with {other}. We were hungry, {other} as much as me.'",target:"'When I was down to crumbs, {other} shared their supplies. Without me asking.'"},
            stoodBy:{actor:"'During the shortage, I'd drop in on {other} in the evenings. We had nothing to share except time.'",target:"'During the shortage, {other} would come and sit with me in the evenings. It didn't fill my plate, but it helped.'"},
            unprovedBlame:{actor:"'I told everyone {other} had made the shortage worse. Proof? None. I was hungry and I needed someone to blame.'",target:"'As far as {other} was concerned, the shortage was my fault. Not a shred of proof. People listened anyway.'"},
            priceGouge:{actor:"'During the shortage, I sold {other} a ration for two tokens. Everyone was doing it. Well, not everyone.'",target:"'Two tokens. For one ration. We had nothing left, and {other} charged me two tokens.'"},
            settledDown:{actor:"'I'd accused {other} a bit hastily. We've stopped bickering. It's not warm, but it's quiet.'",target:"'{other} doesn't accuse me any more. Fine. I haven't forgotten.'"},
            lastingResentment:{actor:"'{other} still holds the shortage against me. When I say hello, I get a nod. No more.'",target:"'Since the shortage, {other} and I have been on bad terms. I haven't forgotten, that's all.'"},
            renewedThanks:{actor:"'During the shortage I helped {other}. I still get thanked for it when we cross paths. It embarrasses me a bit.'",target:"'I won't forget what {other} did during the shortage. I say so now and then. I think it makes them uncomfortable.'"},
            counsel:"Ask them to think again",counselWorks:"'...Maybe I judged too fast. Let me think it over.'",counselFails:"'You weren't there during the shortage. So keep your advice.'"},
        fr:{scarcityTalk:"Lui demander comment la p\u00e9nurie a affect\u00e9 ses relations",scarcityCounsel:"Lui demander de reconsid\u00e9rer son jugement (Persuasion, Empathie)",
            rationShare:{actor:"« J'ai partagé le peu qui me restait avec {other}. On avait faim, {other} autant que moi. »",target:"« Quand il ne me restait plus que des miettes, {other} a partagé ses réserves. Sans que je demande. »"},
            stoodBy:{actor:"« Pendant la pénurie, je passais voir {other} le soir. On n'avait rien à partager, à part le temps. »",target:"« Pendant la pénurie, {other} venait s'asseoir avec moi le soir. Ça ne remplissait pas l'assiette, mais ça aidait. »"},
            unprovedBlame:{actor:"« J'ai dit partout que {other} avait aggravé la pénurie. Des preuves ? Aucune. J'avais faim, il me fallait un coupable. »",target:"« Pour {other}, la pénurie, c'était ma faute. Sans l'ombre d'une preuve. Les gens ont écouté quand même. »"},
            priceGouge:{actor:"« Pendant la pénurie, j'ai vendu une ration deux jetons à {other}. Tout le monde le faisait. Enfin, pas tout le monde. »",target:"« Deux jetons. Pour une ration. On n'avait plus rien, et {other} m'a demandé deux jetons. »"},
            settledDown:{actor:"« J'avais accusé {other} un peu vite. On a arrêté de se chamailler. C'est pas chaleureux, mais c'est calme. »",target:"« {other} ne m'accuse plus. Très bien. Moi, je n'ai pas oublié. »"},
            lastingResentment:{actor:"« {other} m'en veut toujours, depuis la pénurie. Quand je dis bonjour, j'ai droit à un hochement de tête. Pas plus. »",target:"« Depuis la pénurie, {other} et moi, on est en froid. Je n'ai pas oublié, voilà tout. »"},
            renewedThanks:{actor:"« Pendant la pénurie, j'ai aidé {other}. Ça me vaut encore des remerciements quand on se croise. Ça me gêne un peu. »",target:"« Ce que {other} a fait pendant la pénurie, je ne l'oublierai pas. Je le redis de temps en temps. Je crois que ça met mal à l'aise. »"},
            counsel:"Lui demander de r\u00e9fl\u00e9chir",counselWorks:"« ... J'ai peut-être jugé trop vite. Laissez-moi y repenser. »",counselFails:"« Vous n'étiez pas là, pendant la pénurie. Alors vos conseils, gardez-les. »"},
        es:{scarcityTalk:"Preguntar por las tensiones causadas por la escasez",scarcityCounsel:"Pedirle que reconsidere su juicio (Persuasi\u00f3n, Empat\u00eda)",
            rationShare:{actor:"«Compartí lo poco que me quedaba con {other}. Pasábamos hambre, {other} igual que yo».",target:"«Cuando solo me quedaban migajas, {other} compartió sus reservas conmigo. Sin que se lo pidiera»."},
            stoodBy:{actor:"«Durante la escasez pasaba a ver a {other} por las noches. No teníamos nada que compartir, salvo tiempo».",target:"«Durante la escasez, {other} venía a sentarse conmigo por las noches. No llenaba el plato, pero ayudaba»."},
            unprovedBlame:{actor:"«Fui diciendo que {other} había empeorado la escasez. ¿Pruebas? Ninguna. Tenía hambre y necesitaba a alguien a quien culpar».",target:"«Para {other}, la escasez era culpa mía. Sin la menor prueba. Y la gente escuchó igual»."},
            priceGouge:{actor:"«Durante la escasez le vendí una ración a {other} por dos fichas. Todo el mundo lo hacía. Bueno, no todo el mundo».",target:"«Dos fichas. Por una ración. No nos quedaba nada y {other} me pidió dos fichas»."},
            settledDown:{actor:"«Acusé a {other} demasiado deprisa. Hemos dejado de pelearnos. No es que haya cariño, pero hay calma».",target:"«{other} ya no me acusa. Muy bien. Yo no lo he olvidado»."},
            lastingResentment:{actor:"«{other} todavía me guarda rencor por lo de la escasez. Cuando saludo, me devuelve un gesto con la cabeza. Nada más».",target:"«Desde la escasez, entre {other} y yo hay frialdad. No lo he olvidado, eso es todo»."},
            renewedThanks:{actor:"«Durante la escasez ayudé a {other}. Todavía me da las gracias cuando nos cruzamos. Me da un poco de apuro».",target:"«No olvidaré lo que hizo {other} durante la escasez. Se lo recuerdo de vez en cuando. Creo que le incomoda»."},
            counsel:"Pedirle que lo piense",counselWorks:"«... Puede que juzgara demasiado rápido. Déjame pensarlo».",counselFails:"«No estabas allí durante la escasez. Así que guárdate tus consejos»."},
        hu:{scarcityTalk:"R\u00e1k\u00e9rdezni, hogyan hatott a hi\u00e1ny a kapcsolat\u00e1ra",scarcityCounsel:"Megk\u00e9rni, hogy gondolja \u00e1t az \u00edt\u00e9let\u00e9t (Meggy\u0151z\u00e9s, Emp\u00e1tia)",
            rationShare:{actor:"„Megosztottam a maradék készletemet {other} személlyel. Éheztünk. {other} ugyanúgy, mint én.”",target:"„Amikor már csak morzsáim maradtak, {other} megosztotta velem a tartalékait. Kérés nélkül.”"},
            stoodBy:{actor:"„A hiány idején esténként benéztem {other} személyhez. Nem volt mit megosztanunk, csak az időnket.”",target:"„A hiány idején {other} esténként átjött hozzám üldögélni. A tányért nem töltötte meg, de segített.”"},
            unprovedBlame:{actor:"„Mindenkinek azt mondtam, hogy {other} miatt lett rosszabb a hiány. Bizonyíték? Semmi. Éhes voltam, és kellett valaki, akit hibáztathatok.”",target:"„{other} szerint én tehettem a hiányról. Bizonyítéknak nyoma sem volt. Az emberek mégis hallgattak rá.”"},
            priceGouge:{actor:"„A hiány idején két zsetonért adtam el egy adagot {other} számára. Mindenki ezt csinálta. Na jó, nem mindenki.”",target:"„Két zseton. Egy adagért. Semmink sem maradt, {other} mégis két zsetont kért tőlem.”"},
            settledDown:{actor:"„Kicsit elhamarkodottan vádoltam meg {other} személyt. Már nem marakodunk. Nem szívélyes a viszony, de csendes.”",target:"„{other} már nem vádol. Rendben. Én viszont nem felejtettem el.”"},
            lastingResentment:{actor:"„{other} még mindig neheztel rám a hiány miatt. Ha köszönök, csak biccent. Semmi több.”",target:"„A hiány óta {other} és köztem fagyos a viszony. Nem felejtettem el, ennyi.”"},
            renewedThanks:{actor:"„A hiány idején segítettem {other} személynek. Még most is megköszöni, ha összefutunk. Kicsit zavarba hoz.”",target:"„Nem felejtem el, mit tett {other} a hiány idején. Néha el is mondom neki. Azt hiszem, zavarba hozom vele.”"},
            counsel:"Megk\u00e9rni, hogy gondolja \u00e1t",counselWorks:"„... Lehet, hogy túl gyorsan ítéltem. Hadd gondoljam át.”",counselFails:"„Maga nem volt itt a hiány idején. Úgyhogy tartsa meg a tanácsait.”"}
    };
    for(const [lang,dict] of Object.entries(languages)){
        for(const [key,value] of Object.entries(dict)){
            if(typeof value==="string")setup.translations[lang][`social021.${key}`]=value;
            else for(const [role,text] of Object.entries(value))
                setup.translations[lang][`social021.material037.${key}.${role}`]=text;
        }
        // Avoid registering duplicate names and avoid a second translator.
        for(const key of ["scarcityTalk","scarcityCounsel"]){
            setup.translations[lang][`social021.${key}`]=dict[key];
        }
        for(const key of ["counselWorks","counselFails"])
            setup.translations[lang][`social021.material037.${key}`]=dict[key];
    }
})();
