"use strict";
/* v0.2.072: a discoverable, choice-driven criminal introduction.
 * Real bar patrons, NPC occupation knowledge, wallet transfers, physical
 * fights and social consequences; no invisible automatic recruiter roll. */
setup.UnderworldRecruitment = setup.UnderworldRecruitment || {};
(function (R) {
    const U = setup.UnderworldCareer;
    const E = setup.UnderworldEthos;
    const validStages = new Set(["fee", "denial", "denial2", "counter", "debt", "debtCollect", "secret"]);
    const hash = text => Math.abs(setup.Utils.stringHash(String(text)));
    const today = () => U.day();
    const key = (name, vars) => setup.t("underworld072." + name, vars || {});
    R.state = function () {
        const s = setup.PlayerState.ensureObject("underworldRecruitment072", {
            version: 1, scene: null, lastApproach: {}, scammedTotal: 0,
            invitations: 0, lastOutcome: null
        });
        if (!s.lastApproach || typeof s.lastApproach !== "object") s.lastApproach = {};
        if (!s.scene || typeof s.scene !== "object") s.scene = null;
        s.scammedTotal = Math.max(0, Math.floor(Number(s.scammedTotal) || 0));
        return s;
    };
    R.patrons = function () {
        if (!U.barOpen()) return [];
        return setup.LowerDistrict.venuePatrons("bar", 5).filter(U.adult);
    };
    R.present = person => Boolean(U.barOpen() && U.adult(person) && (
        R.patrons().some(p => p.id === person.id)
        || (Number(person.state?.currentLocation) === 10 &&
            (Number(person.state?.underworldBarVisit073) === today()
                || Number(person.state?.underworldBarVisit074) === today()))));
    /* v0.4.0: someone already in the conversation tonight (the contact, or the person
       named in it) does not walk off mid-sentence, even when it is the bar's owner whose
       night schedule would otherwise take them elsewhere. */
    R.inTalk = person => {
        const scene = R.state().scene;
        return Boolean(U.barOpen() && U.adult(person) && scene && Number(scene.originDay) === today()
            && (scene.contactId === person.id || scene.targetId === person.id));
    };
    R.atBar = person => Boolean(U.barOpen() && U.adult(person) && (R.present(person) || R.inTalk(person) ||
        (setup.LowerDistrict.venueOwner("bar") || {}).id === person.id));
    R.canAsk = function (person) {
        if (!R.present(person) || E.introduced() || U.ensure().status !== "outsider") return false;
        return Boolean((E.exSmuggler() && E.isNetworkPerson(person)) ||
            (setup.NPC && setup.NPC.isOccupationKnown(person)));
    };
    R.testType = person => ["fee", "debt", "secret"][hash("underworld072:"+person.id+":"+today()) % 3];
    R.debtTarget = function (person) {
        const owner = setup.LowerDistrict.venueOwner("bar");
        if (U.adult(owner) && (!person || owner.id !== person.id)
            && owner.id !== U.boss()?.id) return owner;
        return R.patrons().find(p => p.id !== person.id && p.id !== U.boss()?.id && !E.isNetworkPerson(p)) || null;
    };
    R.secretTarget = function (person) {
        return R.patrons().find(p => p.id !== person.id && !E.isNetworkPerson(p)) || null;
    };
    R.scene = person => {
        const s = R.state(), scene = s.scene;
        return person && scene && scene.contactId === person.id && validStages.has(scene.stage) ? scene : null;
    };
    R.text = function (scene) {
        const contact=U.person(scene.contactId),target=U.person(scene.targetId);
        return key("scene." + scene.stage, {
            name: contact ? setup.NPC.displayName(contact) : key("someone"),
            target: target ? setup.NPC.displayName(target) : key("someone"),
            amount: scene.fee
        });
    };
    R.start = function (person) {
        if (!R.present(person)) return {text:key("notHere")};
        if (E.introduced()) return {text:key("already")};
        if (!R.canAsk(person)) return {text:key("learnWork")};
        if (!E.isNetworkPerson(person)) {
            setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
            return {text:key("ordinary",{name:setup.NPC.displayName(person)})};
        }
        const s=R.state();
        if (R.scene(person)) return {text:R.text(s.scene)};
        if (Number(s.lastApproach[person.id])===today()) return {text:key("anotherNight")};
        const type=R.testType(person),money=Math.floor(Math.max(0,Number(setup.Economy.tokens())||0));
        // The trial is a sharp but recoverable loss, never 80% of the purse.
        const fee=money ? Math.min(money,15,Math.max(3,Math.floor(money*.2))) : 8;
        const target=type==="debt"?R.debtTarget(person):type==="secret"?R.secretTarget(person):null;
        // These require another real person; without one, use the classic scam.
        const finalType=(type!=="fee" && !target) ? "fee" : type;
        const scene={contactId:person.id, type:finalType, stage:finalType === "fee" ? "fee" : finalType,
            targetId:target&&finalType!=="fee"?target.id:null, fee, moneyTaken:0,
            verified:false, originDay:today(), lastChoice:null};
        s.scene=scene; s.lastApproach[person.id]=today();
        // Keep the ledger bounded even after many visits / long simulations.
        if (Object.keys(s.lastApproach).length>8) {
            for (const id of Object.keys(s.lastApproach).sort((a,b)=>Number(s.lastApproach[a])-Number(s.lastApproach[b])).slice(0,-8)) delete s.lastApproach[id];
        }
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        setup.SocialActions.changeRelation(person,{familiarity:1});
        return {text:R.text(scene)};
    };
    R.finish = function (person, outcome, options={}) {
        const s=R.state(),scene=R.scene(person);
        if (!scene) return {text:key("unavailable")};
        scene.stage="done";s.lastOutcome={contactId:person.id,outcome,day:today()};
        const boss=U.boss();
        if (outcome==="introduced" && U.adult(boss) && U.ensure().status==="outsider") {
            E.state().contactId=person.id;E.state().introduced=true;
            U.discover(boss,"barMember:"+person.id);
            // Beating the recruiter is conspicuous enough for a same-night
            // audience. Other successful trials require waiting until tomorrow.
            if (options.method === "wonFight") U.ensure().invitedDay = U.day();
            U.syncIntroductionTask(); // Update the task after a same-night invitation.
            s.invitations++;
            setup.SocialActions.changeRelation(person,{familiarity:3,trust:options.trust ?? 2,
                respect:options.respect ?? 3,resentment:options.resentment ?? 0});
            U.emit("testedAndIntroduced072",[person.id,boss.id],{
                test:scene.type,method:options.method || "judgement",sumLost:scene.moneyTaken,realMember:true
            },[person.id]);
            return {text:key(options.method === "wonFight" ? "introducedFight" : "introduced",
                {name:setup.NPC.displayName(person),boss:U.name(boss)})};
        }
        if (options.resentment) setup.SocialActions.changeRelation(person,{resentment:options.resentment,trust:-4});
        U.emit("recruitmentTest072",[person.id],{test:scene.type,outcome,loss:scene.moneyTaken},[person.id]);
        return {text:key(outcome)};
    };
    R.resolve = function (person, choice) {
        if (!R.present(person) && !R.inTalk(person)) return {text:key("notHere")};
        if (choice==="work") return R.start(person);
        const scene=R.scene(person);
        if (!scene || E.introduced()) return {text:key("unavailable")};
        const stage=scene.stage;
        const act=() => setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        if (choice==="leave") {act();return R.finish(person,"walked");}
        if (stage==="fee" && choice==="pay") {
            const sum=Math.min(scene.fee,Math.max(0,Math.floor(Number(setup.Economy.tokens())||0)));
            if (!sum) return {text:key("emptyWallet")};
            setup.Economy.changeTokens(-sum);
            setup.SocialActions.ensureProfile(person).wallet+=sum;
            R.state().scammedTotal+=sum;scene.moneyTaken=sum;
            scene.stage="denial";act();
            setup.SocialActions.changeRelation(person,{familiarity:2,respect:-2});
            U.emit("recruitmentScam072",[person.id],{amount:sum,consented:false},[person.id]);
            return {text:key("paid",{amount:sum,name:setup.NPC.displayName(person)})};
        }
        if (stage==="fee" && choice==="reject") {
            act();
            const suspicious=Number(person.personality&&person.personality.suspicion)||50;
            const relation=person.playerRelation || {};
            if(suspicious>=78 && (Number(relation.trust)||0)<8) {
                scene.stage="counter";
                return {text:key("counter")};
            }
            return R.finish(person,"introduced",{method:"recognizedScam",respect:5});
        }
        if (stage==="fee" && choice==="question") {
            scene.stage="counter";act();return {text:key("counter")};
        }
        if (stage==="denial" && choice==="where") {
            scene.stage="denial2";act();return {text:R.text(scene)};
        }
        if (["denial","denial2","counter"].includes(stage) && choice==="challenge") {
            const result=setup.InteractionResolution.resolve(person,{
                action:"underworld072ExposeScam",context:"social",difficulty:7,
                skills:["persuasion","observation","streetwise"],randomRange:9,threshold:0,slope:2,
                baseModifier:E.exSmuggler()?3:0
            });
            act();
            if(result.success) return R.finish(person,"introduced",{method:"exposedScam",respect:4,trust:1});
            return R.finish(person,"failedChallenge",{resentment:3});
        }
        if (["denial","denial2","counter"].includes(stage) && choice==="fight") {
            // The actual existing tactical fight modal resolves the result,
            // not a pretend one-click combat victory.
            scene.stage="fight";act();
            return {text:key("fightStart"),launchFight:true,fight:{
                opponent:person,opponents:[person],context:"underworldRecruitment072",
                stakes:"brawl",maxExchanges:6,
                onFinish:result=>R.finishFight(person,result)
            }};
        }
        if (stage==="debt" && choice==="askProof") {
            act();return {text:key("debtProof",{target:setup.NPC.displayName(U.person(scene.targetId))})};
        }
        if (stage==="debt" && choice==="refuseDebt") {
            const result=scene.verified?{success:true}:setup.InteractionResolution.resolve(person,{
                action:"underworld072DetectFalseDebt",context:"social",difficulty:6,
                skills:["observation","empathy","streetwise"],randomRange:8,threshold:0,slope:2,
                baseModifier:E.exSmuggler()?3:0
            });
            act();
            return result.success?R.finish(person,"introduced",{method:scene.verified?"verifiedDebt":"refusedDebt",respect:5})
                :R.finish(person,"failedChallenge",{resentment:1});
        }
        if (stage==="debt" && choice==="acceptDebt") {
            scene.stage="debtCollect";act();return {text:key("debtCollect")};
        }
        if (stage==="debtCollect" && choice==="cancelDebt") {
            act();return R.finish(person,"walked");
        }
        if (stage==="secret" && choice==="keepSecret") {
            const result=setup.InteractionResolution.resolve(person,{
                action:"underworld072TrustTest",context:"social",difficulty:5,
                skills:["persuasion","composure","streetwise"],randomRange:7,threshold:0,slope:2,
                baseModifier:E.exSmuggler()?3:0
            });
            act();
            return result.success?R.finish(person,"introduced",{method:"keptConfidence",trust:5})
                :R.finish(person,"failedChallenge",{resentment:1});
        }
        if (stage==="secret" && choice==="betray") {
            const target=U.person(scene.targetId);
            if(!target || !setup.NPC.isNameKnown(target)) return {text:key("secretUnknown")};
            act();
            setup.SocialActions.changeRelation(person,{trust:-12,respect:-5});
            U.emit("betrayedBarPatron072",[person.id,target.id],{unverifiedAccusation:true},[person.id]);
            return R.finish(person,"betrayed",{resentment:3});
        }
        return {text:key("unavailable")};
    };
    R.finishFight = function (person,result) {
        const scene=R.state().scene;
        if (!person || !scene || scene.contactId!==person.id || scene.stage!=="fight") return false;
        // Prevent callbacks / reload from awarding an introduction twice.
        scene.stage="counter";
        const win=result && ["win","mercy"].includes(String(result.outcome)) && U.adult(person);
        if(win) {
            R.finish(person,"introduced",{method:"wonFight",respect:9,resentment:8});
            U.message("underworld072.introducedFight",
                {name:setup.NPC.displayName(person),boss:U.name(U.boss())},"good");
        } else {
            R.finish(person,"lostFight",{resentment:12});
            setup.SocialActions.changeRelation(person,{trust:-7,fear:result&&result.outcome==="overkill"?12:0});
        }
        U.refresh();
        return win;
    };
    R.verify = function (person) {
        const scene=R.state().scene;
        if(!R.atBar(person)||!scene||scene.stage!=="debt"||scene.type!=="debt"||scene.targetId!==person.id)
            return {text:key("unavailable")};
        if(scene.verified)return {text:key("alreadyVerified")};
        scene.verified=true;
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        setup.SocialActions.changeRelation(person,{familiarity:1});
        return {text:key("verified",{name:setup.NPC.displayName(person)})};
    };
    R.extort = function (person) {
        const scene=R.state().scene;
        if(!R.atBar(person)||!scene||scene.stage!=="debtCollect"||scene.targetId!==person.id)
            return {text:key("unavailable")};
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        setup.SocialActions.changeRelation(person,{trust:-10,resentment:8,fear:5});
        const member=U.person(scene.contactId);
        U.emit("falseDebtHarassment072",[person.id,scene.contactId],{noDebt:true},[person.id]);
        // The boss values judgement, not blind obedience against an innocent.
        const answer=R.finish(member,"harassedInnocent",{resentment:2});
        return {text:key("extorted",{name:setup.NPC.displayName(person)})+"\n\n"+answer.text};
    };
    R.actions = function (person) {
        const scene=R.scene(person);
        if (scene) {
            switch(scene.stage) {
                case "fee":return ["pay","reject","question","leave"];
                case "denial":return ["where","challenge","fight","leave"];
                case "denial2":return ["challenge","fight","leave"];
                case "counter":return ["challenge","fight","leave"];
                case "debt":return ["askProof","refuseDebt","acceptDebt","leave"];
                case "debtCollect":return ["cancelDebt","leave"];
                case "secret":return ["keepSecret","betray","leave"];
            }
        }
        return [];
    };
    const priorRender=setup.Extensions.current("LowerDistrict.renderBar");
    setup.Extensions.wrap("LowerDistrict.renderBar", "district.lower-district.underworld-recruitment", function (content) {
        priorRender.call(this,content);
    });
    setup.ConversationProviders.register({
        id:"underworld072",priority:68,
        actionGroups(person) {
            if(!R.atBar(person)||E.introduced()||U.ensure().status!=="outsider")return [];
            const actions=[];
            if(R.canAsk(person) && !R.scene(person) && Number(R.state().lastApproach[person.id])!==today())
                actions.push({id:"underworld072:work",labelKey:"underworld072.work.ask",cssClass:"is-discussion"});
            const scene=R.state().scene;
            if(scene && scene.type==="debt" && scene.targetId===person.id && scene.stage==="debt")
                actions.push({id:"underworld072:verify",labelKey:"underworld072.work.verify",cssClass:"is-discussion"});
            if(scene && scene.type==="debt" && scene.targetId===person.id && scene.stage==="debtCollect")
                actions.push({id:"underworld072:extort",labelKey:"underworld072.work.extort",cssClass:"is-hostile"});
            return actions.length?[{headingKey:"conversation.category.discussion",actions}]:[];
        },
        mode(person) {
            const scene=R.scene(person);
            if((!R.present(person)&&!R.inTalk(person))||!scene||E.introduced())return null;
            return {preemptActive:true,groups:[{headingKey:"underworld072.scene.heading",
                actions:R.actions(person).map(choice=>({id:"underworld072:"+choice,labelKey:"underworld072.choice."+choice,
                    cssClass:choice==="fight"?"is-hostile":choice==="pay"||choice==="betray"||choice==="acceptDebt"?"is-devious":"is-discussion"}))}]};
        },
        resolveAction(person,id) {
            if(!String(id).startsWith("underworld072:"))return undefined;
            const choice=id.slice("underworld072:".length);
            if(choice==="verify")return R.verify(person);
            if(choice==="extort")return R.extort(person);
            return R.resolve(person,choice);
        }
    });
    // Remove obsolete instant introduction, including if invoked by older
    // dialogue/venue routes; all new appointments pass through a real choice.
    E.askInBar=person=>R.start(person);
    U.askContact=person=>R.start(person);
})(setup.UnderworldRecruitment);
