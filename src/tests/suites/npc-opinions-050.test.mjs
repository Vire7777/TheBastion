/* v050: short-lived firsthand memory, subjective opinions, and a real
 * three-character live name filter inside an existing conversation modal. */
export function registerNPCOpinions050Tests(h) {
    const {testAt, assert, setup, State, context, resetExpeditionWorld} = h;
    let counter=19800;
    const test=(name,fn)=>testAt(counter++,`v050 opinions and memory: ${name}`,fn);
    const fresh=tag=>{
        resetExpeditionWorld({day:1,hour:12,minute:0,locationId:4,bastionMapSeen:true,
            rngState:{version:1,seed:`opinions050:${tag}`,counters:{},persistent:{}}});
        const people=setup.NPCState.population().filter(p=>p&&p.alive!==false).sort((a,b)=>a.id.localeCompare(b.id));
        assert(people.length>=5);
        const [a,b,c,d]=people;
        b.firstName='Sarah';b.lastName='Persan';
        c.firstName='Sari';c.lastName='Prout';
        d.firstName='Saralala';d.lastName='Hourtignol';
        setup.NPC.revealPublicName(b);
        setup.NPC.revealPublicName(c);
        setup.NPC.revealPublicName(d);
        return {a,b,c,d,O:setup.NPCOpinions};
    };
    const event=(a,b,type,day)=>{
        setup.WorldState.setClock(day,12,0);
        return setup.EventLedger.emit({id:`opinion-test:${a.id}:${b.id}:${type}:${day}`,
            source:'npcAutonomy',family:'residentSocial',type,
            actorIds:[a.id,b.id],witnessIds:[a.id,b.id],
            truth:{actorId:a.id,targetId:b.id}});
    };
    test('matches full names only after three characters, refining live suggestions',()=>{
        const {a,O}=fresh('search');
        assert.equal(O.candidates(a,'sa').length,0);
        assert.deepEqual(Array.from(O.candidates(a,'sar').map(O.fullName)),
            ['Sarah Persan','Saralala Hourtignol','Sari Prout'].sort((a,b)=>a.localeCompare(b,undefined,{sensitivity:'base'})));
        assert.deepEqual(Array.from(O.candidates(a,'sarah').map(O.fullName)),['Sarah Persan']);
        assert.equal(O.candidates(a,'bada_search')[0],undefined);
    });
    test('cannot reveal unknown names or use a guessed resident ID',()=>{
        const {a,b,c,O}=fresh('knowledge');
        setup.NPC.ensureKnowledge(c).nameLevel=0;
        assert(!O.candidates(a,'sari').some(x=>x.id===c.id));
        const invalid=O.answer(a,c);
        assert.equal(invalid.text,O.terms('unavailable'));
        assert(O.isAllowedTarget(a,b));
    });
    test('keeps only the two latest witnessed events for each ordered relationship',()=>{
        const {a,b,O}=fresh('last-two');
        event(a,b,'quarrel',3);event(a,b,'reconcile',8);
        event(a,b,'loan',12);event(b,a,'repayment',18);
        assert.deepEqual(Array.from(O.reminders(a,b).map(r=>r.kind)),['loan','repayment']);
        assert.deepEqual(Array.from(O.reminders(b,a).map(r=>r.kind)),['loan','repayment']);
        assert.deepEqual(Array.from(O.reminders(a,b).map(r=>r.role)),['actor','target']);
        assert(O.state().pairs[O.pairKey(a.id,b.id)].length<=2);
    });
    test('two events on the same day are not accidentally merged',()=>{
        const {a,b,O}=fresh('same-day');
        event(a,b,'quarrel',5);event(a,b,'reconcile',5);event(a,b,'aid',6);
        assert.deepEqual(Array.from(O.reminders(a,b).map(r=>r.kind)),['reconcile','aid']);
    });
    test('when recent memories expire, the relationship remains intact',()=>{
        const {a,b,O}=fresh('expiry');
        const link=setup.NPC.ensureLink(a,b.id);link.trust=63;link.affinity=58;
        event(a,b,'quarrel',3);event(a,b,'loan',8);
        assert.equal(O.reminders(a,b,15).length,1);
        setup.WorldState.setClock(90,12,0);O.prune(90,true);
        assert.equal(O.reminders(a,b).length,0);
        assert.equal(link.trust,63);assert.equal(link.affinity,58);
        assert.equal(O.disposition(a,b),'trust');
    });
    test('a lender can mention a real loan and later repayment, not an old quarrel',()=>{
        const {a,b,O}=fresh('debt');
        const link=setup.NPC.ensureLink(a,b.id);link.trust=58;link.affinity=48;
        a.playerRelation.trust=90;
        event(a,b,'quarrel',3);event(a,b,'reconcile',8);
        event(a,b,'loan',12);event(b,a,'repayment',18);
        const prior=setup.RNG.unitFrom;
        setup.RNG.unitFrom=()=>.04;
        try {
            const reply=O.answer(a,b);
            assert(reply.text.includes('Sarah Persan'));
            assert(/rembours|paid me back|me las devolvió|visszakaptam/i.test(reply.text));
            assert(!reply.text.includes('disput'));
        } finally {setup.RNG.unitFrom=prior;}
    });
    test('opinion is directed: one resident may trust the other who resents them',()=>{
        const {a,b,O}=fresh('asymmetric');
        setup.NPC.revealPublicName(a);
        Object.assign(setup.NPC.ensureLink(a,b.id),{trust:55,affinity:43});
        Object.assign(setup.NPC.ensureLink(b,a.id),{resentment:75,affinity:-65});
        assert.equal(O.disposition(a,b),'trust');
        assert.equal(O.disposition(b,a),'hostile');
        assert.notEqual(O.answer(a,b).text,O.answer(b,a).text);
    });
    test('cannot keep an old incident alive through a JSON save/reload',()=>{
        const {a,b,O}=fresh('persist');event(a,b,'quarrel',5);event(a,b,'loan',6);
        State.variables=JSON.parse(JSON.stringify(State.variables));
        const na=setup.NPC.personById(a.id),nb=setup.NPC.personById(b.id);
        assert.equal(O.reminders(na,nb,8).length,2);
        setup.WorldState.setClock(80,12,0);O.prune(80,true);
        assert.equal(O.reminders(na,nb).length,0);
    });
    test('discarded, unobserved social anecdotes retain their processed receipt',()=>{
        const {a,b,O}=fresh('forget');
        setup.WorldState.setClock(2,12,0);
        const record=setup.EventLedger.emit({id:'test:private050',source:'socialFabric021',family:'personalLife041',
            type:'privateLifeMoment',actorIds:[a.id,b.id],witnessIds:[a.id,b.id],
            truth:{kind:'friendship',phase:'ending',outcome:'closer',aId:a.id,bId:b.id}});
        // The historical v050 test invented a terminal event without any
        // real episode. v055 requires a verifiable closed producer case.
        const episode={id:'test:case:private050',status:'closed',startDay:1,closedDay:13};
        record.threadId=episode.id;
        setup.PrivateLives.state().episodes.push(episode);
        assert(record && O.canForgetRecord(record,70));
        setup.WorldState.setClock(70,12,0);
        const ledger=setup.EventLedger.ensure();ledger.lastArchivePruneDay=0;
        setup.EventLedger.pruneArchive(ledger,70);
        assert(!setup.EventLedger.findRecord(record.id));
        assert(setup.EventLedger.has(record.id),'the same event can never apply twice');
    });
    test('previously heard events, tasks and active consequences cannot be purged',()=>{
        const {a,b,O}=fresh('protections');
        const base={day:1,source:'socialFabric021',type:'privateLifeMoment',actorIds:[a.id,b.id]};
        assert(!O.canForgetRecord({...base,knownTo:['player']},100));
        assert(!O.canForgetRecord({...base,task:{action:'upsert'}},100));
        assert(!O.canForgetRecord({...base,player:{text:'known'}},100));
        assert(!O.canForgetRecord({...base,knownTo:[]},20));
    });
    test('the target picker is a genuine inline input with live suggestions and no invented names',()=>{
        const {a,O}=fresh('dom');
        const original=context.document.createElement;
        const elements=[];
        context.document.createElement=tag=>{
            const el={tagName:tag.toUpperCase(),children:[],textContent:'',value:'',
                disabled:false,style:{},className:'',attrs:{},events:{},
                setAttribute(key,value){this.attrs[key]=value;},
                appendChild(child){this.children.push(child);},
                replaceChildren(){this.children=[];},
                addEventListener(key,fn){this.events[key]=fn;},focus(){}};
            elements.push(el);return el;
        };
        const content={children:[],appendChild(el){this.children.push(el);}};
        const selected=[];
        try {
            O.renderSearch(content,a,id=>selected.push(id));
            const input=elements.find(e=>e.tagName==='INPUT');
            const list=elements.find(e=>e.attrs.role==='listbox');
            assert(input && list && input.attrs['aria-autocomplete']==='list');
            input.value='sa';input.events.input();assert.equal(list.children.length,0);
            input.value='sar';input.events.input();assert.equal(list.children.length,3);
            input.value='sarah';input.events.input();assert.equal(list.children.length,1);
            list.children[0].events.click();assert.equal(selected.length,1);
            assert.equal(setup.NPC.personById(selected[0]).firstName,'Sarah');
        } finally {context.document.createElement=original;}
    });
    test('four complete locales, conversation provider and cancellation use the common dispatcher',()=>{
        const {a,O}=fresh('translations');
        const provider=setup.ConversationProviders.list().find(p=>p.id==='opinions050');assert(provider);
        const open=provider.resolveAction(a,'opinion050:open');
        assert.equal(open.mode,'opinion050Search');
        assert(provider.mode(a,open).preemptActive);
        assert(provider.resolveAction(a,'opinion050:cancel').text);
        for(const lang of ['fr','en','es','hu']){
            const dictionary=setup.translations[lang];
            for(const key of ['ask','minimum','noMatches','view.trust','view.hostile','story.loanRepaid','story.quarrel.actor'])
                assert(typeof dictionary[`opinion050.${key}`]==='string',`${lang}:${key}`);
        }
        assert(O.hasCandidates(a));
    });
}
