/* v0.2.140: proportional social respect with per-peer caps and net accounting. */
export function registerArtCollectiveFairness140Tests(h) {
    const {testAt,assert,setup,State,reset}=h;
    let serial=0;
    const test=(name,fn)=>testAt(43400+(++serial),'v140 atelier fairness: '+name,fn);
    const start=(day=20,hour=12)=>{
        reset({day,hour,minute:0,locationId:10,location:'lowerDistrict',money:200,
            inventory:[],housing:'none',employment:'none',bastionStatus:'resident',
            infirmaryAssessmentComplete:true,infirmaryStage:'finished'});
        setup.NPC.ensurePopulation();
        setup.Housing.ensure().assigned=false;
        setup.LowerDistrict.discoverPlace('artStudio');
        State.passage='BastionLowerArtStudio';
        setup.WorldState.setLocationId(10);
        setup.NPC.updateAllLocations();
        const S=setup.ArtStudio;
        S.state().sharedStock={};S.state().lastStockDay=day;
        return S;
    };
    test('exact social targets: +100 gifts gives +20, -30 use gives -20',()=>{
        const S=start();
        const examples=[[0,0],[4,0],[5,1],[20,4],[50,10],[99,19],
            [100,20],[240,20],[-1,0],[-3,-2],[-15,-10],[-29,-19],[-30,-20],[-90,-20]];
        examples.forEach(([n,score])=>assert.equal(S.socialTarget(n),score,String(n)));
    });
    test('100 net gifts, capped respect +20, later use removes the precise bonus',()=>{
        const S=start();
        const person=S.regulars()[0];
        assert(person,'a real, adult artist is required');
        S.syncCollectiveRespect([person]);
        const initial=Number(person.playerRelation?.respect)||0;
        S.onContribution(100);
        assert.equal(S.state().standing,100);
        S.syncCollectiveRespect([person]);
        assert.equal(S.state().relationImpactByNpc[person.id],20);
        assert.equal(Number(person.playerRelation.respect),initial+20);
        S.onUse(100);
        S.syncCollectiveRespect([person]);
        assert.equal(S.state().standing,0);
        assert.equal(S.state().relationImpactByNpc[person.id],0);
        assert.equal(Number(person.playerRelation.respect),initial,'taking back all gifts removes their respect bonus');
        assert.equal(S.isBanned(),false);
    });
    test('donate / withdraw cycles cannot be farmed into infinite esteem',()=>{
        const S=start(), person=S.regulars()[0];
        S.syncCollectiveRespect([person]);
        const initial=Number(person.playerRelation?.respect)||0;
        for(let i=0;i<25;i++){
            S.onContribution(10);S.syncCollectiveRespect([person]);
            S.onUse(10);S.syncCollectiveRespect([person]);
        }
        assert.equal(S.state().standing,0);
        assert.equal(S.state().relationImpactByNpc[person.id],0);
        assert.equal(Number(person.playerRelation.respect),initial);
        assert.equal(S.state().donated,250);
        assert.equal(S.state().taken,250);
    });
    test('a new artist learns from the stock while non-present peers are not updated remotely',()=>{
        const S=start(), [a,b]=S.regulars();
        assert(a&&b);
        S.syncCollectiveRespect([a,b]);
        const originalB=Number(b.playerRelation?.respect)||0;
        // The second artist is away from the atelier during this donation.
        b.state.currentVenue=null;
        S.onContribution(50);
        S.syncCollectiveRespect([a]);
        assert.equal(S.state().relationImpactByNpc[a.id],10);
        assert.equal(S.state().relationImpactByNpc[b.id]||0,0);
        assert.equal(Number(b.playerRelation.respect),originalB);
        S.syncCollectiveRespect([b]);
        assert.equal(S.state().relationImpactByNpc[b.id],10);
        assert.equal(Number(b.playerRelation.respect),originalB+10);
    });
    test('successive use leads to warning at -15, exclusion only at -30',()=>{
        const S=start();
        S.onUse(14);assert.equal(S.state().warned,false);
        S.onUse(1);assert.equal(S.state().warned,true);
        assert.equal(S.state().lastFeedback.key,'art139.warning');
        assert.equal(S.isBanned(),false);
        S.onUse(14);assert.equal(S.isBanned(),false);
        S.onUse(1);assert.equal(S.isBanned(),true);
        assert.equal(S.state().standing,-30);
        assert.equal(S.state().lastFeedback.key,'art139.expelled');
    });
    test('balanced player stays neutral: one hundred donations and one hundred uses',()=>{
        const S=start(), person=S.regulars()[0];
        S.syncCollectiveRespect([person]);
        S.onContribution(100);S.syncCollectiveRespect([person]);
        S.onUse(80,true);S.syncCollectiveRespect([person]);
        assert.equal(S.state().relationImpactByNpc[person.id],4);
        S.onUse(20);S.syncCollectiveRespect([person]);
        assert.equal(S.state().standing,0);
        assert.equal(S.state().relationImpactByNpc[person.id],0);
        assert.equal(S.isBanned(),false);
    });
    test('re-admission after seven days preserves debt and personal history',()=>{
        const S=start();
        S.onUse(15);S.onUse(15);
        assert(S.isBanned());
        setup.WorldState.setClock(27,12,0);
        assert.equal(S.isBanned(),false);
        assert.equal(S.state().standing,-30);
        S.onContribution(30);
        assert.equal(S.state().standing,0);
        assert.equal(S.state().warned,false);
        assert.equal(S.socialTarget(S.state().standing),0);
    });
    test('artists consume common stock over workdays, leaving room for a hundred gifts',()=>{
        const S=start(20,12);
        S.state().sharedStock={wire:45, radioShell:3};
        S.state().lastStockDay=10;
        const rareBefore=S.sharedCount('radioShell');
        const totalBefore=S.stockTotal();
        S.state().lastStockDay=10;
        S.restock();
        assert(S.state().npcConsumed>0,'artist workdays must consume common materials');
        assert.equal(S.sharedCount('radioShell'),rareBefore,'rare radio components stay intact');
        assert(S.stockTotal()<totalBefore,'the reserve opens spaces for recurring donations');
        assert(S.stockTotal()>=0&&S.stockTotal()<=S.STOCK_CAP);
    });
    test('existing v139 save retains donated, taken and used ledgers, and initializes new fields',()=>{
        const S=start();
        setup.WorldState.set('artistStudio117',{exchanged:{p1:8},collaborated:{},
            sharedStock:{wire:2},lastStockDay:20,donated:9,taken:2,used:3,
            standing:4,warned:false,banUntilDay:0});
        const old=S.state();
        assert.equal(old.standing,4);
        assert.equal(old.donated,9);
        assert.equal(old.taken,2);
        assert.equal(old.used,3);
        assert.equal(JSON.stringify(old.relationImpactByNpc),'{}');
        assert.equal(old.npcConsumed,0);
    });
    test('100 real contributions are possible with capacity 48 as colleagues work through stock',()=>{
        const S=start(20,19);
        let reached=false;
        for(let day=20;day<=150;day++) {
            setup.WorldState.setClock(day,19,0);
            S.restock();
            const bag=setup.Economy.inventory();
            while(bag.length<10) bag.push('wire'); // stand-in for daily scavenged materials
            S.depositAll();
            if (S.state().donated>=100) {reached=true;break;}
        }
        assert(reached,'the shared cupboard must not block 100 total net donations');
        assert(S.state().standing>=100);
        assert.equal(S.socialTarget(S.state().standing),20);
        assert(S.state().npcConsumed>0);
        assert(S.stockTotal()<=S.STOCK_CAP);
    });
    test('a capped underlying respect score reverses only the points actually added',()=>{
        const S=start(), p=S.regulars()[0];
        S.syncCollectiveRespect([p]);
        p.playerRelation.respect=95;
        S.onContribution(100); S.syncCollectiveRespect([p]);
        assert.equal(p.playerRelation.respect,100);
        assert.equal(S.state().relationImpactByNpc[p.id],5);
        S.onUse(100); S.syncCollectiveRespect([p]);
        assert.equal(p.playerRelation.respect,95);
        assert.equal(S.state().relationImpactByNpc[p.id],0);
    });
    test('a capped v139 standing migrates to the exact saved donations minus use',()=>{
        const S=start();
        setup.WorldState.set('artistStudio117',{
            sharedStock:{wire:8},lastStockDay:20,donated:120,taken:8,used:2,
            standing:30,warned:false,banUntilDay:0
        });
        assert.equal(S.state().standing,110);
        assert.equal(S.state().collectiveLedgerVersion,140);
        assert.equal(S.state().donated,120);
        assert.equal(S.state().taken,8);
        assert.equal(S.state().used,2);
    });
    test('collective relation effect caps to one dimension, not affection or trust',()=>{
        const S=start(), person=S.regulars()[0];
        S.syncCollectiveRespect([person]);
        const initial={...person.playerRelation};
        S.onContribution(500);
        S.syncCollectiveRespect([person]);
        assert.equal(S.state().relationImpactByNpc[person.id],20);
        assert.equal(Number(person.playerRelation.respect),Number(initial.respect)+20);
        for(const key of ['affinity','trust','familiarity'])
            assert.equal(Number(person.playerRelation[key]),Number(initial[key]),key);
    });
}
