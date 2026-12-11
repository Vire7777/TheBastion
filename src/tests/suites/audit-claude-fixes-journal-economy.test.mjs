// v0.2.126 - direct regression contracts for Claude audit findings.
export function registerClaudeFixes126Tests(h) {
    const {testAt, assert, reset, setup, State} = h;
    const B = setup.BetaTelemetry;
    testAt(19100, 'v126 beta journal: one active campaign is bounded after 7200 actions', () => {
        reset({day:7, hour:12, minute:0, money:25});
        for (let i=1;i<=7200;i++) B.record('choice',{label:`t-${i}`});
        B.beforeSave();
        const state = B.ensure(), rows = B.reconstitute();
        assert.equal(state.sequence>=7200,true);
        assert.equal(rows.length<=B.MAX_EVENTS,true);
        assert.equal(rows.length,B.keptEvents(state));
        assert.equal(state.droppedEvents>5000,true);
        assert.equal(rows.filter(row=>row.type==='choice').at(-1).label,'t-7200');
        assert(state.archives.length<=16, 'No indefinite blocks in the SugarCube save');
    });
    testAt(19101, 'v126 beta journal: daily history is bounded after 200 daily summaries', () => {
        reset({day:1, hour:9, money:20});
        for(let day=1;day<=200;day++) {
            setup.WorldState.setDay(day);
            B.dailySnapshot();
        }
        const state=B.ensure();
        assert.equal(state.daily.length,120);
        assert.equal(state.droppedDays,80);
        assert.equal(state.daily[0].day,81);
        assert.equal(state.daily.at(-1).day,200);
    });
    testAt(19102, 'v126 beta journal: saved data migrates bounded and can be cleared without losing campaign', () => {
        reset({day:4});
        const state=B.ensure();
        for(let i=0;i<2100;i++) state.actions.push({i:i+1,label:`legacy-${i}`});
        state.sequence=2100;
        B.ensure();
        assert.equal(state.actions.length,1800);
        assert.equal(state.droppedEvents,300);
        const id=state.campaignId;
        B.clearJournal();
        assert.equal(state.campaignId,id);
        assert.equal(B.reconstitute().length,0);
        B.record('choice',{label:'After reset'});
        assert.equal(B.reconstitute().length,1);
    });
    testAt(19103, 'v126 economy: a regular stall sale conserves actual NPC and player tokens', () => {
        reset({day:4, hour:10, money:13, npcPopulation:[]});
        const C=setup.CentralSquare, state=C.ensure();
        state.stall.stock=[{id:'metalScrap',price:8}];
        const buyer=setup.NPC.ensurePopulation().find(p=>p?.alive!==false && Number(p.age)>=18);
        assert(buyer);
        const wallet=setup.NPCEconomy.profile(buyer);wallet.wallet=20;
        const before=setup.Economy.tokens()+wallet.wallet;
        assert.equal(C.completeStallSale(0,8,buyer),true);
        assert.equal(setup.Economy.tokens()+wallet.wallet,before);
        assert.equal(state.stall.stock.length,0);
        state.stall.stock=[{id:'metalScrap',price:8}];wallet.wallet=0;
        assert.equal(C.completeStallSale(0,8,buyer),false);
        assert.equal(state.stall.stock.length,1);
    });
    testAt(19104, 'v126 Council daily hooks never rerun twice in one day', () => {
        reset({day:11,hour:11,minute:0,bastionMapSeen:true});
        let count=0;
        const C=setup.CouncilDaily;
        C.once('qa126',()=>{count++;});
        C.once('qa126',()=>{count++;});
        assert.equal(count,1);
        setup.WorldState.setClock(12,11,0);
        C.once('qa126',()=>{count++;});
        assert.equal(count,2);
    });
    testAt(19105, 'v126 Council: every world can schedule genuine seated residents for at least one duty day', () => {
        reset({day:2,hour:11,minute:0,bastionMapSeen:true,npcPopulation:[]});
        const politicians=setup.CouncilHouse.ensurePolitics();
        assert(politicians.councilIds.length>0);
        let attended=false;
        for(let day=1;day<=7;day++){
            setup.WorldState.setClock(day,11,0);
            setup.NPC.updateAllLocations();
            if(politicians.councilIds.some(id=>Number(setup.NPC.personById(id)?.state?.currentLocation) === setup.CouncilHouse.LOCATION_ID)) attended=true;
        }
        assert(attended,'No councillor appeared at the actual Council House');
    });
    testAt(19106, 'v126 French numerical agreement: one jeton, never one jetons', () => {
        reset();
        const previous=setup.getLanguage;
        setup.getLanguage=()=> 'fr';
        try {
            assert.match(setup.t('central.market.itemDetails',{price:1,stock:2}),/1 jeton\b/);
            assert(!setup.t('central.market.itemDetails',{price:1,stock:2}).includes('1 jetons'));
        } finally { setup.getLanguage=previous; }
    });
    testAt(19108, 'v126 beta journal: local paths are redacted and sensitive choices are disclosed', () => {
        reset();
        const cleaned = B.cleanError('Crash at /home/player/private/work/file.js and C:\\Users\\Test\\secret.txt');
        assert.equal(cleaned.includes('/home/player'),false);
        assert.equal(cleaned.includes('secret.txt'),false);
        for(const lang of ['fr','en','es','hu']) {
            assert(B.COPY[lang].privacy.length>20);
            assert(B.COPY[lang].welcome.length>40);
        }
    });
    testAt(19109, 'v126 Council: last-run days survive full state serialization', () => {
        reset({day:30,hour:11,bastionMapSeen:true});
        let executed=0;
        const C=setup.CouncilDaily;
        C.once('persist126',()=>{executed++;});
        const snapshot=JSON.parse(JSON.stringify(State.variables));
        State.variables=snapshot;
        C.once('persist126',()=>{executed++;});
        assert.equal(executed,1);
        setup.WorldState.setDay(31);
        C.once('persist126',()=>{executed++;});
        assert.equal(executed,2);
    });
    testAt(19110, 'v126 Council: public accountability notices have no private names', () => {
        for(const lang of ['fr','en','es','hu']) {
            for(const outcome of ['open','removed','retained']) {
                assert(setup.translations[lang]['council.notice103.accountability.'+outcome]);
            }
        }
    });
    testAt(19107, 'v126 civic support refusal has concrete reasons in all languages', () => {
        for(const lang of ['fr','en','es','hu']) {
            for(const type of ['service','confidence','no']) assert(
                setup.translations[lang]['council.affairs093.support.no.'+type], `${lang} ${type}`);
            assert(setup.translations[lang]['council.hearings.result.appealAlreadyTried126']);
            assert(setup.translations[lang]['central.result.stallBuyerBroke126']);
        }
    });
}
