// v0.2.160: read-only political memory from genuine, already-saved facts.
export function registerCouncilMemory160Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld} = h;
    const test=(n,label,fn)=>testAt(39890+n,'v160 council memories: '+label,fn);
    const C=setup.CouncilHouse,A=setup.CouncilPolitics,B=setup.CouncilAutonomy;
    const keys = [
        'heading',
        ...['fresh','old'].flatMap(age => ['compassionate','stern','cautious'].map(voice=>`break.${age}.${voice}`)),
        ...['pact','tie'].flatMap(kind=>['compassionate','stern','cautious'].map(voice=>`${kind}.${voice}`)),
        ...['water','food','housing','labor'].flatMap(kind=>['passed','rejected'].map(result=>`petition.${kind}.${result}`)),
        'reversal.soon','reversal.late'
    ];
    let seq=0;
    const fresh=(today=70)=>{
        resetExpeditionWorld({day:today,hour:11,minute:0,locationId:11,money:200,
            infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',
            rngState:{version:1,seed:'council-v160-'+(++seq),counters:{},persistent:{}}});
        State.passage='BastionCouncilHouse';
        const p=C.ensurePolitics(),members=p.councilIds.map(id=>setup.NPC.personById(id));
        for(const m of members)m.state.currentLocation=8;
        A.state(p).breaks=[];A.state(p).dialogues=[];
        B.state(p).pacts=[];B.state(p).ties={};
        p.civicAffairs093={cases:[]};p.history=[];
        return {p,members,a:members[0],b:members[1]};
    };
    const hall=(...people)=>people.forEach(p=>p.state.currentLocation=C.LOCATION_ID);
    const pact=(a,b,axis='resources',sinceDay=60,untilDay=100)=>({
        memberIds:[a.id,b.id].sort(),axis,sinceDay,untilDay
    });
    test(1,'23 authored keys in all four languages, identical variable contracts',()=>{
        assert.equal(keys.length,23);
        const vars=x=>(x.match(/\{[A-Za-z][A-Za-z0-9_]*\}/g)||[]).sort().join('|');
        for(const suffix of keys){
            const variants=['fr','en','es','hu'].map(lang=>setup.translations[lang]?.['council.memory160.'+suffix]);
            assert(variants.every(text=>typeof text==='string'&&text.trim().length>=14),suffix);
            assert(variants.every(text=>vars(text)===vars(variants[0])),suffix+' variables');
        }
    });
    test(2,'without evidence it writes no political memory or changes to economy',()=>{
        const {p}=fresh();const before=JSON.stringify(p),tokens=setup.Economy.tokens();
        assert.equal(A.memoryMoment(p),null);
        assert.equal(JSON.stringify(p),before);
        assert.equal(setup.Economy.tokens(),tokens);
    });
    test(3,'the player must be in the Council during opening hours',()=>{
        const {p,a,b}=fresh();hall(a,b);A.state(p).breaks=[{day:65,memberIds:[a.id,b.id],axis:'resources'}];
        setup.WorldState.setLocationId(10);assert.equal(A.memoryMoment(p),null);
        setup.WorldState.setLocationId(11);setup.WorldState.setClock(70,22,0);
        assert.equal(A.memoryMoment(p),null);
        setup.WorldState.setClock(70,11,0);assert(A.memoryMoment(p));
    });
    test(4,'newly broken actual alliance has contrasting voices and matching names',()=>{
        const {p,a,b}=fresh();hall(a,b);a.personality={empathy:95,discipline:25,courage:40};
        A.state(p).breaks=[{day:65,memberIds:[a.id,b.id],axis:'resources',reason:'opposedBallots'}];
        const scene=A.memoryMoment(p);
        assert.equal(scene.key,'council.memory160.break.fresh.compassionate');
        assert.equal(scene.values.first,setup.NPC.revealPublicName(a));
        assert.equal(scene.values.second,setup.NPC.revealPublicName(b));
        a.personality={empathy:25,discipline:96,courage:40};
        assert.equal(A.memoryMoment(p).key,'council.memory160.break.fresh.stern');
        a.personality={empathy:50,discipline:50,courage:50};
        assert.equal(A.memoryMoment(p).key,'council.memory160.break.fresh.cautious');
    });
    test(5,'old rupture changes its scene, and memory older than 120 days expires',()=>{
        const {p,a,b}=fresh(140);hall(a,b);
        A.state(p).breaks=[{day:79,memberIds:[a.id,b.id],axis:'justice'}];
        assert(A.memoryMoment(p).key.startsWith('council.memory160.break.old.'));
        A.state(p).breaks[0].day=15;
        assert.equal(A.memoryMoment(p),null);
    });
    test(6,'no imaginary witnessed conversation without both living current councillors',()=>{
        const {p,a,b}=fresh();hall(a);A.state(p).breaks=[{day:65,memberIds:[a.id,b.id],axis:'resources'}];
        assert.equal(A.memoryMoment(p),null);
        hall(b);assert(A.memoryMoment(p));
        b.alive=false;assert.equal(A.memoryMoment(p),null);
        b.alive=true;p.councilIds=p.councilIds.filter(id=>id!==b.id);
        assert.equal(A.memoryMoment(p),null);
    });
    test(7,'genuine signed pact is observable only while active and both members present',()=>{
        const {p,a,b}=fresh();hall(a,b);
        B.state(p).pacts=[pact(a,b)];
        assert(A.memoryMoment(p).key.startsWith('council.memory160.pact.'));
        B.state(p).pacts[0].untilDay=69;assert.equal(A.memoryMoment(p),null);
        B.state(p).pacts[0].untilDay=90;B.state(p).pacts[0].sinceDay=69;
        assert.equal(A.memoryMoment(p),null);
    });
    test(8,'repeated actual same-side ballots can form a quiet scene, not an invented pact',()=>{
        const {p,a,b}=fresh();hall(a,b);
        const id=[a.id,b.id].sort().join('|');
        B.state(p).ties[id]={memberIds:[a.id,b.id],axis:'justice',alignment:5,
            agreements:4,disagreements:0,lastDay:59};
        assert(A.memoryMoment(p).key.startsWith('council.memory160.tie.'));
        A.state(p).breaks=[{day:58,memberIds:[a.id,b.id],axis:'justice'}];
        assert(A.memoryMoment(p).key.startsWith('council.memory160.break.'));
        A.state(p).breaks=[];
        B.state(p).ties[id].agreements=1;assert.equal(A.memoryMoment(p),null);
    });
    test(9,'a later water petition resurrects a real earlier resource vote',()=>{
        const {p}=fresh(70);
        p.history=[{id:'vote',day:40,axis:'resources',result:'passed',yes:5,no:2,target:1}];
        p.civicAffairs093.cases=[{id:'case',kind:'water',status:'approved',petitionDay:55,
            affectedIds:['one','two','three']}];
        const moment=A.memoryMoment(p);
        assert.equal(moment.key,'council.memory160.petition.water.passed');
        assert.deepEqual([moment.values.voteDay,moment.values.caseDay,moment.values.count],[40,55,3]);
    });
    test(10,'other petition types and failed measures keep their distinct stories',()=>{
        const {p}=fresh(70);
        for(const [kind,axis] of [['food','resources'],['housing','resources'],['labor','labor']]){
            p.history=[{day:40,axis,result:'rejected',target:1}];
            p.civicAffairs093.cases=[{kind,status:'blocked',petitionDay:45,affectedIds:['one','two']}];
            assert.equal(A.memoryMoment(p).key,`council.memory160.petition.${kind}.rejected`);
        }
    });
    test(11,'undocumented, earlier or unrelated petitions never become consequences',()=>{
        const {p}=fresh(70);
        p.history=[{day:40,axis:'justice',result:'passed',target:1}];
        p.civicAffairs093.cases=[{kind:'water',status:'petition',petitionDay:55,
            affectedIds:['one','two']}];
        assert.equal(A.memoryMoment(p),null);
        p.history[0].axis='resources';p.civicAffairs093.cases[0].petitionDay=25;
        assert.equal(A.memoryMoment(p),null);
        p.civicAffairs093.cases[0].petitionDay=55;p.civicAffairs093.cases[0].status='open';
        assert.equal(A.memoryMoment(p),null);
    });
    test(12,'a real reversal of a passed policy can be recalled without assigning guilt',()=>{
        const {p}=fresh(70);
        p.history=[{day:40,axis:'justice',result:'passed',target:1},
            {day:60,axis:'justice',result:'passed',target:0}];
        assert.equal(A.memoryMoment(p).key,'council.memory160.reversal.soon');
        p.history[1].result='rejected';assert.equal(A.memoryMoment(p),null);
        p.history[1].result='passed';p.history[1].target=1;assert.equal(A.memoryMoment(p),null);
    });
    test(15,'the Council board actually renders the observed memory without extra actions',()=>{
        const {p,a,b}=fresh();hall(a,b);
        A.state(p).breaks=[{day:65,memberIds:[a.id,b.id],axis:'resources'}];
        const moment=A.memoryMoment(p),expected=setup.t(moment.key,moment.values);
        const buttonsBefore=p.civic?.actions?.length||0;
        const host=h.context.document.createElement('div');
        A.render(host,p,p.proposal);
        const rendered=h.flattenDom(host).map(x=>x.textContent).filter(Boolean);
        assert(rendered.some(text=>text===expected),'read-only scene never reached UI');
        assert.equal(p.civic?.actions?.length||0,buttonsBefore,'reading changed civic actions');
    });
    test(14,'a later genuine pact supersedes the old rupture in the displayed memory',()=>{
        const {p,a,b}=fresh(70);hall(a,b);
        A.state(p).breaks=[{day:45,memberIds:[a.id,b.id],axis:'resources'}];
        B.state(p).pacts=[pact(a,b,'resources',60,90)];
        assert(A.memoryMoment(p).key.startsWith('council.memory160.pact.'));
        B.state(p).pacts[0].untilDay=65;
        assert(A.memoryMoment(p).key.startsWith('council.memory160.break.'));
    });
    test(13,'old save state survives round-trip and narrative reading does not alter it',()=>{
        const {p,a,b}=fresh(80);hall(a,b);
        const existing=A.state(p);existing.breaks=[{day:55,memberIds:[a.id,b.id],axis:'labor'}];
        const restored=JSON.parse(JSON.stringify(p));const before=JSON.stringify(restored);
        assert(A.memoryMoment(restored)?.key.startsWith('council.memory160.break.'));
        assert.equal(JSON.stringify(restored),before);
        assert.equal(typeof restored.memory160,'undefined');
    });
}
