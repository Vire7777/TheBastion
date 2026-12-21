/* v0.1.216: consistent trait-aware stress and targeted editorial corrections. */
export function registerAuditFinish216Tests(h) {
    const { testAt, assert, setup, State, reset, context, fs, path, SRC } = h;
    const setTrait = (id = 'strongWilled') => {
        reset({stress:0});
        setup.CharacterCreation.ensureCharacter().traits=[id];
    };
    testAt(1150, 'v216: all relative stress writers apply Strong-Willed exactly once', () => {
        setTrait();
        assert.equal(setup.TraitEffects.stressMultiplier(),0.88);
        setup.PlayerState.adjustStress(10);
        assert(Math.abs(setup.PlayerState.stress()-8.8)<0.001);
        setup.PlayerState.setStress(0);
        setup.PlayerState.changeStress(10);
        assert(Math.abs(setup.PlayerState.stress()-8.8)<0.001);
        setup.PlayerState.setStress(0);
        setup.Survival.adjustNeed('stress',10);
        assert(Math.abs(setup.PlayerState.stress()-8.8)<0.001,'Survival must not double scale');
    });
    testAt(1151, 'v216: negative recovery unscaled, raw absolute setters preserved for v3 loads', () => {
        setTrait();
        setup.PlayerState.setStress(70);
        assert.equal(setup.PlayerState.stress(),70);
        setup.PlayerState.adjustStress(-11);
        assert.equal(setup.PlayerState.stress(),59);
        setup.Survival.adjustNeed('stress',-4);
        assert.equal(setup.PlayerState.stress(),55);
        setup.PlayerState.adjustStress(1000);
        assert.equal(setup.PlayerState.stress(),100);
        setup.PlayerState.setStress(5);
        setup.PlayerState.adjustStress(-1000);
        assert.equal(setup.PlayerState.stress(),0);
    });
    testAt(1152, 'v216: barracks mattress event respects personality modifier and no double application', () => {
        setTrait();
        setup.EntranceBarracksDaily.applyMattressEffect('infested');
        assert(Math.abs(setup.PlayerState.stress()-5.28)<0.001);
    });
    testAt(1153, 'v216: narrator does not assume female before completed character creation', () => {
        const savedLanguage=context.settings.soupirLanguage;
        try {
            context.settings.soupirLanguage='Français';
            reset();
            const ch=setup.CharacterCreation.ensureCharacter();
            assert.equal(ch.sex,'female');
            assert.equal(ch.creationComplete,false);
            assert(setup.t('quarantine.p10').includes('porteur de blessures graves'));
            assert(!setup.t('quarantine.p10').includes('blessée'));
            ch.creationComplete=true;
            assert(setup.t('quarantine.p10').includes('dangereusement blessée'));
            ch.sex='male';
            assert(setup.t('quarantine.p10').includes('dangereusement blessé'));
        } finally {context.settings.soupirLanguage=savedLanguage;}
    });
    testAt(1154, 'v216: FR social aftermath keeps narration in vous and residents in tu', () => {
        const fr=setup.translations.fr;
        for (const key of ['social.aftermath.open.grudge.hard','social.aftermath.open.respect.guarded','social.aftermath.result.answerQuiet','social.aftermath.result.gaveHelp','social.aftermath.open.rumour.grudge']) {
            const value=fr[key];
            assert(typeof value==='string',key);
            // v0.4.0: the narrator says "vous"; residents speak to the player with "tu" inside « ».
            // Speech is either between « » or on a line opened by a dialogue dash.
            const speech=/«[^»]*»|^—[^\n]*/gm;
            const quotes=(value.match(speech)||[]).join(' ');
            const narration=value.replace(speech,' ');
            assert(!/(?<!\p{L})(?:tu|toi|te|ta|ton|tes|tienne)(?!\p{L})/iu.test(narration),`${key} narration: ${value}`);
            assert(!/(?<!\p{L})(?:vous|votre|vos|vôtre)(?!\p{L})/iu.test(quotes),`${key} quote: ${value}`);
        }
    });
    testAt(1154.6, 'v0.4.0: event results list what the choice changed', () => {
        reset({});
        const FX=setup.EventEffects;
        const person=(setup.NPC.ensurePopulation()||[]).find(p=>p&&p.alive&&Number(p.age)>=18);
        assert(person,'a resident exists');
        setup.Reputation.individual.ensure(person);setup.Economy.setTokens(20);
        FX.capture({instanceId:'fx-test'});
        setup.Economy.changeTokens(-4);
        setup.PlayerState.changeStat('fatigue',10);
        setup.SocialActions.changeRelation(person,{trust:5,resentment:4},{ignoreSocialCaps:true});
        const lines=FX.forResult({instanceId:'fx-test'},['Extra line']);
        const text=lines.map(l=>l.text).join(' | ');
        for(const lang of ['fr','en','es','hu']) for(const key of ['tokens.many','stat.fatigue','relation','rel.trust','rel.resentment','remember.one','time'])
            assert.equal(typeof setup.translations[lang]['fx040.'+key],'string',lang+' fx040.'+key);
        assert(lines.some(l=>l.tone==='bad'&&/−4/.test(l.text)),text);
        assert(lines.some(l=>/\+10/.test(l.text)&&l.tone==='bad'),text);
        assert(lines.some(l=>l.text.includes('↑')),text);
        assert(text.includes('Extra line'));
        assert.equal(FX.forResult({instanceId:'fx-test'},[]).length,0,'one picture serves one event only');
    });
    testAt(1154.7, 'v0.4.0: asking a question keeps the event open and remembers the answer', () => {
        reset({});
        const CE=setup.ContextEvents;
        const definition=CE.definition('story_clear_water');
        assert(definition,'clear water event is registered');
        const old=definition.open;let reopened=0;definition.open=()=>{reopened++;};
        try{
            const instance={instanceId:'ask-test',eventId:'story_clear_water',actorIds:[]};
            assert(!CE.asked(instance,'source'));
            CE.ask(instance,'source','story.clearWater.answer.source_failure',{name:'X'},{success:false});
            assert.equal(reopened,1,'the same scene is shown again');
            assert(CE.asked(instance,'source'));
            assert.equal(CE.answerOf(instance,'source').success,false);
            CE.ask(instance,'source','story.clearWater.answer.source_failure',{name:'X'});
            assert.equal(instance.asked.length,1,'one answer per question');
        }finally{definition.open=old;}
        for(const lang of ['fr','en','es','hu']) for(const key of ['story.clearWater.answer.source_success','story.humStops.answer.ask_failure','story.verrierObject.answer.asked','story.clearWater.result.backed'])
            assert.equal(typeof setup.translations[lang][key],'string',lang+' '+key);
    });
    testAt(1154.8, 'v0.4.0: event texts agree with the sex of the people they name', () => {
        reset({});
        const CE=setup.ContextEvents;
        const people=setup.NPC.ensurePopulation().filter(p=>p.sex==='female'||p.sex==='male');
        const woman=people.find(p=>p.sex==='female'), man=people.find(p=>p.sex==='male');
        assert(woman&&man,'population has both sexes');
        const label=p=>setup.World.encounterName(p);
        const instance={actorIds:[woman.id,man.id]};
        const values=CE.withGenders(instance,{name:label(woman),other:label(man),ask:4});
        assert.equal(values.genders.name,'female');
        assert.equal(values.genders.other,'male');
        assert.equal(values.ask,4,'other values are kept');
        const text=setup.inflectTranslationGender('{name}, [[name|appuyé|appuyée]] ; {other}, [[other|appuyé|appuyée]]',values);
        assert.equal(text,'{name}, appuyée ; {other}, appuyé');
    });
    testAt(1154.9, 'v0.4.0: a failed bluff or threat leaves the toll standing, and the scene open', () => {
        reset({});
        const CE=setup.ContextEvents;
        const definition=CE.definition('story_three_tokens');
        assert(definition,'three tokens event is registered');
        const old=definition.open;let reopened=0;definition.open=()=>{reopened++;};
        try{
            const instance={instanceId:'toll-test',eventId:'story_three_tokens',actorIds:[]};
            CE.ask(instance,'bluff','story.threeTokens.answer.bluff_failure',{name:'X'});
            CE.ask(instance,'threaten','story.threeTokens.answer.threat_failure',{name:'X'});
            assert.equal(reopened,2,'each failed attempt shows the scene again');
            assert(CE.asked(instance,'bluff')&&CE.asked(instance,'threaten'));
        }finally{definition.open=old;}
        for(const lang of ['fr','en','es','hu']) for(const key of ['story.threeTokens.answer.uncertain','story.threeTokens.answer.bluff_failure','story.newcomerPrice.choice.payFair','story.newcomerPrice.result.paidFair','story.missingCrate.answer.inspect_failure','story.notEvenThere.answer.asked'])
            assert.equal(typeof setup.translations[lang][key],'string',lang+' '+key);
        for(const lang of ['fr','en','es','hu']) for(const key of ['story.threeTokens.result.uncertain','story.newcomerPrice.result.exposed','story.notEvenThere.result.asked'])
            assert.equal(setup.translations[lang][key],undefined,'old ending removed: '+lang+' '+key);
    });
    testAt(1154.95, 'v0.4.0: killer scenes keep looking and asking inside the scene', () => {
        reset({});
        const CE=setup.ContextEvents, SK=setup.SerialKiller;
        const body=SK.BODIES.infirmary; assert(body&&body.eventId,'infirmary body exists');
        const definition=CE.definition(body.eventId); assert(definition,'infirmary scene is registered');
        const old=definition.open;let reopened=0;definition.open=()=>{reopened++;};
        try{
            const instance={instanceId:'sk-test',eventId:body.eventId,actorIds:[]};
            CE.ask(instance,'inspect','serial.infirmary.answer.inspect',{});
            CE.ask(instance,'ask','serial.infirmary.answer.ask',{});
            assert.equal(reopened,2,'both questions keep the scene open');
        }finally{definition.open=old;}
        const scenes={upper:['inspect','inspect_unclear','listen'],infirmary:['inspect','inspect_unclear','ask'],central:['inspect','inspect_unclear','listen'],mycelium:['inspect','inspect_unclear','ask'],workshops:['inspect','inspect_unclear','ask'],restaurant:['inspect','inspect_unclear','ask'],council:['inspect','inspect_unclear','read'],assembly:['inspect','inspect_unclear','ask'],expedition:['inspect','listen'],warehouses:['inspect']};
        for(const lang of ['fr','en','es','hu']){
            const t=setup.translations[lang];
            assert.equal(typeof t['fx040.clue'],'string',lang+' clue line');
            for(const [scene,answers] of Object.entries(scenes)){
                for(const key of ['choice.done','result.done','result.leave','choice.leave']) assert.equal(typeof t[`serial.${scene}.${key}`],'string',`${lang} ${scene} ${key}`);
                for(const a of answers){
                    assert.equal(typeof t[`serial.${scene}.answer.${a}`],'string',`${lang} ${scene} answer ${a}`);
                    assert.equal(t[`serial.${scene}.result.${a}`],undefined,`${lang} ${scene} old ending ${a}`);
                }
            }
            for(const key of ['serial.lower.answer.headline','serial.lower.choice.leave','serial.lower.result.leave']) assert.equal(typeof t[key],'string',lang+' '+key);
        }
    });
    testAt(1154.986, 'v0.4.0: upper-district questions (empty room, notable son) no longer end the story on a failed check', () => {
        reset({});
        const CE=setup.ContextEvents;
        for(const lang of ['fr','en','es','hu']){
            const t=setup.translations[lang];
            for(const k of ['room.answer.inspectionNothing','room.answer.landlordEvasive','room.answer.formerNotFound','notable.answer.investigationUnclear'])
                assert.equal(typeof t['upper.story.'+k],'string',lang+' '+k);
            for(const k of ['room.result.inspectionNothing','notable.result.investigationUnclear'])
                assert.equal(t['upper.story.'+k],undefined,lang+' old ending '+k);
            assert(!/\. (le propriétaire|the landlord|el propietario|a bérbeadó)/.test(t['upper.story.room.result.rented']),lang+' capital after full stop');
        }
        for(const id of ['upper_empty_room','upper_notable_son']){
            const def=CE.definition(id);
            if(!def) continue;
            const old=def.open;let reopened=0;def.open=()=>{reopened++;};
            try{ CE.ask({instanceId:id+'-q',eventId:id,actorIds:[]},'inspect','upper.story.room.answer.inspectionNothing'); assert.equal(reopened,1,id); }
            finally{def.open=old;}
        }
    });
    testAt(1154.987, 'v0.4.0: small talk draws on what the resident is living through, in four languages', () => {
        reset({});
        const keys=Object.keys(setup.NPC.LIVED_LINES.en);
        for(const lang of ['fr','es','hu']) assert.deepEqual(Object.keys(setup.NPC.LIVED_LINES[lang]).sort(),[...keys].sort(),lang);
        for(const kind of Object.keys(setup.CityCrises.DEFS)) assert(keys.includes('crisis_'+kind),'crisis line '+kind);
        const p=setup.NPC.ensurePopulation().find(x=>x.alive&&x.age>=25);
        p.state=p.state||{};p.state.grief=80;
        assert.equal(setup.NPC.livedContexts(p)[0],'bereaved');
        let hits=0;
        for(let i=0;i<40;i++){const line=setup.NPC.livedSmallTalk(p,'smallTalkWarm','t'+i);if(line){hits++;assert(setup.NPC.LIVED_LINES.en.bereaved.includes(line)||setup.NPC.LIVED_LINES[setup.NPC.currentLanguage()].bereaved.includes(line),line);}}
        assert(hits>=15&&hits<40,'about seven in ten: '+hits);
        const cold=[...Array(40)].map((_,i)=>setup.NPC.livedSmallTalk(p,'smallTalkCold','c'+i)).filter(Boolean);
        assert(cold.length&&cold.every(l=>setup.NPC.LIVED_LINES[setup.NPC.currentLanguage()].bereavedClosed.includes(l)));
        p.state.grief=0;
    });
    testAt(1154.988, 'v0.4.0: residents bring up what the player did to them, favours and the player\'s work', () => {
        reset({});
        const p=setup.NPC.ensurePopulation().filter(x=>x.alive&&x.age>=25)[3];
        p.state=p.state||{};p.state.grief=0;p.state.injury=0;
        setup.NPCMemory.record(p,{source:'test',type:'insult',valence:-1,weight:7,tags:['humiliation']});
        assert.equal(setup.NPC.aboutPlayerContexts(p)[0],'you_humiliated');
        setup.NPCMemory.addFavorFromNpc(p,1,'test');
        assert(setup.NPC.aboutPlayerContexts(p).includes('owesYou'));
        setup.WorldState.setEmployment('barracksGuard1');
        assert(setup.NPC.aboutPlayerContexts(p).includes('job_guard'),'a guard uniform is visible to strangers');
        const bank=setup.NPC.LIVED_LINES[setup.NPC.currentLanguage()];
        const said=[...Array(40)].map((_,i)=>setup.NPC.livedSmallTalk(p,'smallTalkReserved','y'+i)).filter(Boolean);
        assert(said.some(l=>bank.you_humiliated.includes(l)),'the insult comes up');
        const cold=[...Array(40)].map((_,i)=>setup.NPC.livedSmallTalk(p,'smallTalkCold','z'+i)).filter(Boolean);
        assert(cold.length&&cold.every(l=>bank.you_humiliatedClosed.includes(l)||bank.owesYouClosed.includes(l)),'cold residents only close the door');
        setup.WorldState.setEmployment('none');
    });
    testAt(1154.989, 'v0.4.0: a resident\'s troubles or memories can be followed up once in the conversation', () => {
        reset({});
        for(const lang of ['fr','es','hu']) assert.deepEqual(Object.keys(setup.NPC.LIVED_FOLLOWUPS[lang]).sort(),Object.keys(setup.NPC.LIVED_FOLLOWUPS.en).sort(),lang);
        const pop=setup.NPC.ensurePopulation().filter(x=>x.alive&&x.age>=25);
        const p=pop[4], creditor=pop[6];
        p.state=p.state||{};p.state.grief=0;p.state.injury=0;
        assert(setup.NPCState.setStatus(p,'indebted',{toId:creditor.id,amount:12,untilDay:setup.NPCLife.day()+5}));
        setup.NPC.beginConversation(p);
        let line='';for(let i=0;i<30&&!line;i++)line=setup.NPC.livedSmallTalk(p,'smallTalkReserved','f'+i);
        assert(line,'an indebted resident talks about it');
        const groups=setup.ConversationProviders.actionGroups(p,{});
        const action=groups.flatMap(g=>g.actions).find(a=>a.id==='lived040:indebted');
        assert(action,'the follow-up is offered');
        const trust=Number(p.playerRelation.trust)||0;
        const res=setup.ConversationProviders.resolveAction(p,action.id,{});
        assert(res.handled&&res.result.text.includes(creditor.firstName)&&res.result.text.includes('12'),res.result&&res.result.text);
        assert((Number(p.playerRelation.trust)||0)>trust,'trust grows');
        assert(!setup.ConversationProviders.actionGroups(p,{}).flatMap(g=>g.actions).some(a=>a.id.startsWith('lived040:')),'only once');
        setup.NPCMemory.addFavorFromNpc(p,2,'test');
        assert.equal(setup.NPC.resolveLivedFollowUp(p,'release').text.length>0,true);
        assert.equal(setup.NPCMemory.favorsFromNpc(p),0,'releasing the favour clears it');
        setup.NPCState.setStatus(p,'indebted',{clear:true});
    });
    testAt(1154.9841, 'v0.4.0: a harsh or gentle resident tells the same scene in their own tone', () => {
        reset({});
        setup.NPC.ensurePopulation();
        const pop = setup.NPCState.population();
        const unique = p => p.firstName && pop.filter(q => q.firstName === p.firstName).length === 1;
        const hard = pop.find(p => unique(p) && setup.residentTone(p) === 'hard');
        const soft = pop.find(p => unique(p) && setup.residentTone(p) === 'soft');
        const plain = pop.find(p => unique(p) && setup.residentTone(p) === null);
        assert(hard && soft && plain, 'the three tones exist');
        const key = 'npc.initiative.debtDemand.scene';
        const en = setup.translations.en;
        const texts = [hard, soft, plain].map(p => setup.t(key, { name: p.firstName, amount: 4 }));
        assert(texts[0].includes('slaps a scrap of paper'), texts[0]);
        assert(texts[1].includes('twisting a scrap of paper'), texts[1]);
        assert.equal(new Set(texts).size, 3);
        assert(!texts.some(x => x.includes('{')));
        for (const lang of ['fr', 'es', 'hu']) for (const tone of ['hard', 'soft'])
            assert.equal(typeof setup.translations[lang][key + '@' + tone], 'string', lang + tone);
        assert(setup.t(key, { name: plain.firstName, amount: 4, tone: 'hard' }).includes('slaps'));
    });
    testAt(1154.9842, 'v0.4.0: a word agrees with a resident given only by name, and crisis deaths agree with the dead', () => {
        reset({});
        setup.NPC.ensurePopulation();
        const pop = setup.NPCState.population();
        const woman = pop.find(p => p.sex === 'female' && p.firstName && pop.filter(q => q.firstName === p.firstName).length === 1);
        const man = pop.find(p => p.sex === 'male' && p.firstName && pop.filter(q => q.firstName === p.firstName).length === 1);
        assert(woman && man, 'needs one woman and one man with unique first names');
        assert.equal(setup.inflectTranslationGender('[[name|Il|Elle]] part.', { name: woman.firstName }), 'Elle part.');
        assert.equal(setup.inflectTranslationGender('[[name|Il|Elle]] part.', { name: man.firstName }), 'Il part.');
        assert.equal(setup.inflectTranslationGender('[[name|Il|Elle]] part.', { name: 'Personne-Inconnue' }), 'Il part.');
        assert.equal(setup.inflectTranslationGender('[[name|Il|Elle]] part.', {}), '[[name|Il|Elle]] part.');
        const fr = setup.translations.fr;
        assert(!/La personne (regarde|s'écarte|recule|essaie)/.test(fr['npc.initiative.coercion.scene.retaliation'] + fr['npc.initiative.romanticApproach.result.decline']));
        assert(fr['crises.cold.death'].includes('[[name|retrouvé gelé|retrouvée gelée]]'));
        assert.equal(setup.inflectTranslationGender(fr['crises.water.death'], { name: 'X', genders: { name: 'female' } }).startsWith('{name} est morte'), true);
    });
    testAt(1154.9843, 'v0.4.0: daily work reports rotate between wordings and only name a colleague who is there', () => {
        reset({});
        const keys=Object.keys(setup.translations.en).filter(k=>/~\d+$/.test(k));
        assert(keys.length>=60,'variants: '+keys.length);
        const holes=s=>(String(s).match(/\{[a-zA-Z]+\}/g)||[]).filter(h=>h!=='{colleague}').sort().join();
        for(const k of keys){const base=k.replace(/~\d+$/,'');
            for(const lang of ['en','fr','es','hu']){const t=setup.translations[lang];
                assert.equal(typeof t[k],'string',lang+' '+k);
                assert.equal(holes(t[k]),holes(t[base]),lang+' placeholders '+k);}}
        const key='warehouses.result.job.success';
        const seen=new Set();
        for(let day=1;day<=4;day++){State.variables.day=day;const text=setup.t(key,{pay:7});assert(!text.includes('{'),text);seen.add(text);}
        assert(seen.size>=2,'rotates by day');
        const old=setup.workColleague;setup.workColleague=()=>null;
        try{for(let day=1;day<=6;day++){State.variables.day=day;assert(!/\{colleague\}/.test(setup.t('workshops.result.shift.forge.success',{pay:5,ration:1})));}}
        finally{setup.workColleague=old;}
        setup.workColleague=()=>({name:'Ilona',sex:'female'});
        try{const all=[];for(let day=1;day<=6;day++){State.variables.day=day;all.push(setup.t('workshops.result.shift.forge.success',{pay:5,ration:1}));}
            assert(all.some(x=>x.includes('Ilona')),'a colleague is named');}
        finally{setup.workColleague=old;}
    });
    testAt(1154.9844, 'v0.4.0: residents speak with a stronger personal voice and one verbal habit each', () => {
        reset({});
        const N=setup.NPC;
        assert.equal(N.VOICE_SHARPNESS,3);
        for(const [key,tags] of Object.entries(N.LIVED_VOICE_TAGS)) assert.equal(tags.length,N.LIVED_LINES.en[key].length,key);
        const ids=Array.from(N.SPEECH_TIC_DEFS,d=>String(d.id)).sort();
        for(const lang of ['en','fr','es','hu']) assert.deepEqual(Object.keys(N.SPEECH_TICS[lang]).sort(),ids,lang);
        assert.equal(N.insertTic('« Bonjour. »','prefix','Putain. '),'« Putain. Bonjour. »');
        assert.equal(N.insertTic('« Bonjour. » Un geste.','suffix',' Tu vois ?'),'« Bonjour. Tu vois ? » Un geste.');
        assert.equal(N.insertTic('« Ça va ? »','suffix',' Tu vois ?'),null);
        assert.equal(N.insertTic('Un silence.','prefix','Putain. '),null);
        const neutral={sociability:50,empathy:50,suspicion:50,courage:50,discipline:50,aggression:50};
        const elder={id:'tic-elder',age:70,personality:neutral,traits:[],state:{mood:'calm'}};
        assert.equal(N.speechTic(elder).id,'elder');
        const plain={id:'tic-none',age:30,personality:neutral,traits:[],state:{mood:'calm'}};
        assert.equal(N.speechTic(plain),null);
        let changed=0;for(let i=0;i<200;i++){if(N.withTic(elder,'« Bonjour. »','t'+i)!=='« Bonjour. »')changed++;}
        assert(changed>40&&changed<110,'about a third: '+changed);
        const suspicious={id:'tic-sus',age:30,personality:{...neutral,suspicion:90},traits:[],state:{mood:'calm'}};
        for(let i=0;i<60;i++) assert.equal(N.withTic(suspicious,'« Bonjour. »','s'+i),'« Bonjour. »','only when asked');
    });
    testAt(1154.9845, 'v0.4.0: locker 47 and the infirmary crate keep the scene open after a question', () => {
        reset({});
        const CE=setup.ContextEvents;
        for(const lang of ['fr','en','es','hu']){
            const t=setup.translations[lang];
            for(const k of ['arc.locker47.answer.question_success','arc.locker47.answer.question_failure','long.infirmaryDebt.answer.staff_silent'])
                assert.equal(typeof t[k],'string',lang+' '+k);
            for(const k of ['arc.locker47.result.question_success','long.infirmaryDebt.result.staff_silent'])
                assert.equal(t[k],undefined,lang+' old ending '+k);
            assert(!/Vous n'avez obtenu|You've got neither|You found no proof/.test(t['long.wrongDoor.search.failure']+t['arc.locker47.owner.result.threaten_failure']),lang+' narrator verdict');
        }
        for(const id of ['arc_locker47','long_infirmary_debt']){
            const def=CE.definition(id);assert(def,id);
            const old=def.open;let reopened=0;def.open=()=>{reopened++;};
            try{const inst={instanceId:id+'-q',eventId:id,actorIds:[]};CE.ask(inst,'question','arc.locker47.answer.question_success',{},{admitted:true});
                assert.equal(reopened,1,id);assert(CE.asked(inst,'question'),id);}
            finally{def.open=old;}
        }
    });
    testAt(1154.985, 'v0.4.0: barracks questions (soup, bundle, mattress) answer inside the scene and leave the choice open', () => {
        reset({});
        const CE=setup.ContextEvents;
        for(const lang of ['fr','en','es','hu']){
            const t=setup.translations[lang];
            for(const k of ['soup.answer.inspect_rancid','soup.answer.inspect_unclear','package.answer.warning','package.answer.evasive','mattress.answer.inspect_infested','mattress.answer.inspect_unclear'])
                assert.equal(typeof t['barracks.daily.'+k],'string',lang+' '+k);
            for(const k of ['soup.result.inspect_rancid','package.result.warning','mattress.result.inspect_unclear'])
                assert.equal(t['barracks.daily.'+k],undefined,lang+' old ending '+k);
        }
        for(const id of ['barracks_soup_scrapings','barracks_hold_this','barracks_mattress_sale']){
            const def=CE.definition(id);
            const old=def.open;let reopened=0;def.open=()=>{reopened++;};
            try{
                const instance={instanceId:id+'-q',eventId:id,actorIds:[]};
                CE.ask(instance,id==='barracks_hold_this'?'ask':'inspect','barracks.daily.soup.answer.inspect_unclear');
                assert.equal(reopened,1,id+' reopens with the answer');
            }finally{def.open=old;}
        }
    });
    testAt(1154.98, 'v0.4.0: drug scenes keep asking inside the scene, and a found network shows under the result', () => {
        reset({});
        const CE=setup.ContextEvents, D=setup.DrugEvents;
        const ids=['drug_lower_bar_handoff','drug_press_diversion','drug_infirmary_leak','drug_ritual_invitation','drug_withdrawal_plea'];
        const choice={drug_lower_bar_handoff:'watch',drug_withdrawal_plea:'source'};
        for(const lang of ['fr','en','es','hu']){
            const t=setup.translations[lang];
            for(const id of ids){
                const c=choice[id]||'ask';
                assert.equal(typeof t['drugs.event.'+id+'.answer.'+c],'string',lang+' answer '+id);
                assert.equal(t['drugs.event.'+id+'.result.'+c],undefined,lang+' old ending '+id);
            }
            assert.equal(typeof t['fx040.network'],'string',lang+' network line');
        }
        const definition=CE.definition('drug_press_diversion');
        const old=definition.open;let reopened=0;definition.open=()=>{reopened++;};
        try{
            const instance={instanceId:'press-q',eventId:'drug_press_diversion',actorIds:[]};
            D.ask(instance,'ask',{});
            assert.equal(reopened,1,'the scene opens again with the answer');
            assert(CE.asked(instance,'ask'));
        }finally{definition.open=old;}
        const before=setup.EventEffects.picture();
        const after=JSON.parse(JSON.stringify(before));after.networks=(before.networks||[]).concat(['ritualCircle']);
        const lines=setup.EventEffects.lines(before,after,[]).map(l=>l.text);
        assert(lines.some(x=>x.includes(setup.t('clandestine.network.ritualCircle'))),'the found network is named');
    });
    testAt(1154.975, 'v0.4.0: the foreman can be asked about the ration; dice can be watched before betting', () => {
        reset({});
        const src=fs.readFileSync(path.join(SRC,'javascript/40-world/37-everyday-context-events.js'),'utf8');
        assert(/asked\(instance,"watch"\)\?2:0/.test(src),'watching a round helps the next roll');
        assert(src.includes('"story.foremanFavor.answer.ration"'),'the ration question stays in the scene');
        for(const lang of ['fr','en','es','hu']){
            const t=setup.translations[lang];
            for(const key of ['story.foremanFavor.choice.ration','story.foremanFavor.answer.ration','everyday.gambling.choice.watch','everyday.gambling.answer.watch'])
                assert.equal(typeof t[key],'string',lang+' '+key);
        }
        const hu=setup.translations.hu;
        for(const key of ['everyday.gambling.title','everyday.gambling.choice.leave','everyday.contest.choice.join','everyday.contest.choice.leave'])
            assert(/[áéíóöőúüű]/.test(hu[key]),'hu accents: '+key);
    });
    testAt(1154.97, 'v0.4.0: after a question, only the latest answer shows; the beginning is one click away', () => {
        reset({});
        const CE=setup.ContextEvents;
        const node=(cls,text)=>({className:cls||'',textContent:text||'',parent:null});
        const box=()=>{const b={kids:[],get firstChild(){return this.kids[0]||null;},
            appendChild(c){if(c.parent&&c.parent!==b)c.parent.kids.splice(c.parent.kids.indexOf(c),1);c.parent=b;b.kids.push(c);return c;}};return b;};
        const content=box();
        content.appendChild(node('context-event-lead','LEAD'));
        const old=CE.paragraph;const made=[];
        CE.paragraph=(container,text,cls)=>{const p=node(cls,text);made.push(p);container.appendChild(p);return p;};
        const doc=setup.ContextEvents.answers.toString().includes('document.createElement');
        assert(doc,'answers builds its own elements');
        const ctx=context;const prev=ctx.document.createElement;
        ctx.document.createElement=tag=>{const b=box();b.tagName=String(tag).toUpperCase();b.className='';b.textContent='';b.hidden=false;b.setAttribute=()=>{};b.addEventListener=(e,fn)=>{b.onclick=fn;};return b;};
        try{
            const instance={asked:[{choice:'a',key:'context.event.continue',values:{}},{choice:'b',key:'context.event.reread',values:{}}]};
            CE.answers(content,instance);
            const top=content.kids.map(k=>k.className);
            assert.deepEqual(top,['context-event-reread','context-event-earlier','context-event-text context-event-answer is-latest'],'link, folded beginning, latest answer');
            const earlier=content.kids[1];
            assert.equal(earlier.hidden,true,'the beginning starts folded');
            assert.deepEqual(earlier.kids.map(k=>k.textContent),['LEAD',setup.t('context.event.continue')],'lead and the earlier answer are kept');
            assert.equal(content.kids[2].textContent,setup.t('context.event.reread'));
            content.kids[0].onclick();
            assert.equal(earlier.hidden,false,'one click shows it again');
            assert.equal(content.kids[0].textContent,setup.t('context.event.rereadHide'));
            const none=box();none.appendChild(node('x','LEAD'));CE.answers(none,{asked:[]});
            assert.deepEqual(none.kids.map(k=>k.textContent),['LEAD'],'no question, nothing folded');
        }finally{CE.paragraph=old;ctx.document.createElement=prev;}
        for(const lang of ['fr','en','es','hu']) for(const k of ['context.event.reread','context.event.rereadHide'])
            assert.equal(typeof setup.translations[lang][k],'string',lang+' '+k);
    });
    testAt(1154.96, 'v0.4.0: a refused delay keeps the debt on the table; a loan states its terms first', () => {
        reset({});
        const CE=setup.ContextEvents, I=setup.NPCInitiatives;
        const person=setup.NPC.ensurePopulation().find(p=>p.alive!==false&&Number(p.age)>=18);
        assert(person,'an adult resident');
        assert.equal(typeof I.loanFee(person),'number');
        assert(I.loanFee(person)>=0&&I.loanFee(person)<=2,'fee stays between 0 and 2');
        const definition=CE.definition('npc_spontaneous_approach');
        const old=definition.open;let reopened=0;definition.open=()=>{reopened++;};
        try{
            const instance={instanceId:'debt-test',eventId:'npc_spontaneous_approach',personId:person.id,initiativeType:'debtDemand'};
            CE.ask(instance,'extend','npc.initiative.debtDemand.answer.extensionRefused',{name:'X'});
            assert.equal(reopened,1,'the creditor is still waiting for an answer');
            assert(CE.asked(instance,'extend'),'the delay cannot be asked twice');
        }finally{definition.open=old;}
        for(const lang of ['fr','en','es','hu']){
            const t=setup.translations[lang];
            for(const key of ['npc.initiative.loanOffer.ask','npc.initiative.loanOffer.answer.terms','npc.initiative.debtDemand.answer.extensionRefused'])
                assert.equal(typeof t[key],'string',lang+' '+key);
            assert.equal(t['npc.initiative.debtDemand.result.extensionRefused'],undefined,lang+' old ending removed');
            for(const p of ['{amount}','{owed}','{days}']) assert(t['npc.initiative.loanOffer.answer.terms'].includes(p),lang+' '+p);
        }
    });
    testAt(1154.5, 'v0.4.0: FR residents speak to the player with tu', () => {
        // Officials (Council, infirmary, guards) keep "vous"; these files hold residents only.
        const files=['50-npc/57b-private-confidences-fr.js','50-npc/63-witness-trails-fr.js','50-npc/31-npc-dialogue-fr.js',
            '47-insect-works/01-insect-works-texts-fr.js','48-mycelium-works/01-mycelium-works-texts-fr.js'];
        const speech=/«[^»]*»|^—[^\n]*/gm;
        for (const file of files) {
            const source=fs.readFileSync(path.join(SRC,'javascript',file),'utf8');
            const re=/^\s*"([^"]+)"\s*:\s*"((?:[^"\\]|\\.)*)"/gm; let m;
            while ((m=re.exec(source))) {
                const value=JSON.parse('"'+m[2]+'"');
                const quotes=(value.match(speech)||[]).join(' ');
                assert(!/(?<!\p{L})(?:vous|votre|vos|vôtre)(?!\p{L})/iu.test(quotes),`${file} ${m[1]}: ${value}`);
            }
        }
    });
    testAt(1155, 'v216: selected FR accents and HU bad-batch text are clean', () => {
        const fr=setup.translations.fr, hu=setup.translations.hu;
        assert(fr['barracks.daily.package.title'].includes('ça'));
        assert(fr['barracks.daily.packageSearch.title'].includes('très précise'));
        assert(fr['barracks.daily.mattress.title'].includes('à vendre'));
        assert(hu['drugs.event.drug_bad_batch.result.helpFailure'].includes('{name}'));
    });
    testAt(1156, 'v216: saved-state version and raw drug stress adjustments stay compatible', () => {
        reset();
        assert.equal(setup.SAVE_FORMAT.version,3);
        const drug=fs.readFileSync(path.join(SRC,'javascript/52-drugs/14-drug-effects.js'),'utf8');
        assert(drug.includes('TraitEffects.stressDelta'), 'drug effects remain pre-adjusted');
        assert(!drug.includes('adjustStress('), 'no accidental double scaling of drug effects');
    });
    testAt(1157, 'v216: HU bad-batch NPC name is passed to result at runtime', () => {
        const previousLanguage=context.settings.soupirLanguage;
        const previousName=setup.DrugEvents.actorName;
        const previousResult=setup.ContextEvents.showResult;
        let captured=null;
        try {
            context.settings.soupirLanguage='Magyar';
            setup.DrugEvents.actorName=()=>'Béla';
            setup.ContextEvents.showResult=(_instance,options)=>{ captured=options; };
            setup.DrugEvents.finish({eventId:'drug_bad_batch',actorIds:['npc_test']},'helpFailure',{tone:'bad'});
            assert(captured && captured.text.includes('Béla'), captured && captured.text);
            assert(!captured.text.includes('{name}'));
        } finally {
            context.settings.soupirLanguage=previousLanguage;
            setup.DrugEvents.actorName=previousName;
            setup.ContextEvents.showResult=previousResult;
        }
    });

}
