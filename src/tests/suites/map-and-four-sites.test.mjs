/* v0.2.133 - unrestricted four-site scavenging and clear map position. */
export function registerMapFourSites133Tests(h) {
    const {testAt,assert,setup,State,reset,context,flattenDom,fs,path,JAVASCRIPT,STYLES} = h;
    let serial=0;
    const test=(name,fn)=>testAt(42865+(++serial),`v133 map and four searches: ${name}`,fn);
    const open=(site='yard')=>{
        const sites={yard:['BastionExpeditionYard',2],warehouses:['BastionWarehouses',7],
            forge:['BastionWorkshopsForge',8],presses:['BastionMyceliumWorks',6]};
        const [passage,locationId]=sites[site];
        reset({day:18,hour:12,minute:0,locationId,location:site,money:100,inventory:[],
            bastionStatus:'resident',infirmaryAssessmentComplete:true,infirmaryStage:'finished'});
        State.passage=passage;
        setup.WorldState.setLocationId(locationId);
        return setup.ArtSites;
    };
    test('map renders one legend marker and no Accessible availability category',()=>{
        const source=fs.readFileSync(path.join(JAVASCRIPT,'40-world','20-bastion-map-system.js'),'utf8');
        const css=fs.readFileSync(path.join(STYLES,'40-world','10-bastion-map.css'),'utf8');
        assert.equal((source.match(/addLegend\(/g)||[]).length,1,'exactly one legend entry');
        assert(source.includes('addLegend("is-current", "bastion.map.legend.current")'));
        assert(!source.includes('addLegend("is-available"'));
        assert(!source.includes('current ? "is-current" : "is-available"'));
        assert(css.includes('background: rgba(221, 181, 126, 0.72)'));
        assert(!css.includes('.bastion-map-legend-item i.is-available'));
    });
    test('all four search locations use the exact same chance at three skill levels',()=>{
        const R=open(),A=setup.ArtCareer;
        assert.deepEqual(Object.keys(R.SITES).sort(),['forge','presses','warehouses','yard'].sort());
        const oldSkill=A.skill,oldArt=A.hasArtMind;
        try {
            for(const [observation,mind,expected] of [[0,false,16],[2,true,62],[8,true,88]]){
                A.skill=id=>id==='observation'?observation:0;
                A.hasArtMind=()=>mind;
                for(const site of Object.keys(R.SITES)) assert.equal(R.findChance(site),expected,site);
            }
        } finally {A.skill=oldSkill;A.hasArtMind=oldArt;}
    });
    test('courtyard gives identical 15-minute reward rules and no cash or stock creation',()=>{
        const R=open(),A=setup.ArtCareer;
        const origRand=setup.Utils.randomInt,origTime=setup.GameTime.advance;
        let minutes=0;
        const stock=JSON.stringify(A.yardStock()), money=setup.Economy.tokens();
        try{
            setup.Utils.randomInt=(min,max)=>min;
            setup.GameTime.advance=n=>{minutes+=n;};
            const result=R.scavenge('yard');
            assert.equal(result.chance,16);
            assert(result.found);
            assert(['mechanicalParts','radioShell','deadTelephone'].includes(result.id));
            assert.equal(minutes,15);
            assert.equal(setup.Economy.tokens(),money);
            assert.equal(JSON.stringify(A.yardStock()),stock);
        }finally{setup.Utils.randomInt=origRand;setup.GameTime.advance=origTime;}
    });
    test('unlimited searches across all four quarters ignore old 6-search quota',()=>{
        const R=open(),oldRandom=setup.Utils.randomInt,oldAdvance=setup.GameTime.advance;
        const data={yard:['BastionExpeditionYard',2],warehouses:['BastionWarehouses',7],
            forge:['BastionWorkshopsForge',8],presses:['BastionMyceliumWorks',6]};
        let spent=0;
        try{
            setup.Utils.randomInt=(min,max)=>max;
            setup.GameTime.advance=n=>{spent+=n;};
            R.state().day=18;R.state().dailyAttempts=500;
            for(const [site,[passage,id]] of Object.entries(data)){
                State.passage=passage;setup.WorldState.setLocationId(id);
                for(let i=0;i<6;i++) assert(R.scavenge(site),`${site}: ${i}`);
            }
            assert.equal(R.state().dailyAttempts,524);
            assert.equal(spent,360);
            assert.equal(setup.Economy.inventory().length,0);
        }finally{setup.Utils.randomInt=oldRandom;setup.GameTime.advance=oldAdvance;}
    });
    test('removed lower rummaging cannot spawn items or advance time',()=>{
        open('yard');
        State.passage='BastionLowerJunkRoom';setup.WorldState.setLocationId(10);
        const A=setup.ArtCareer,R=setup.ArtSites;
        const old={...A.state()};const inv=setup.Economy.inventory().slice();
        assert.equal(R.canScavenge('junk'),false);
        assert.equal(A.junkReady(),false);
        assert.equal(A.searchJunk(),null);
        assert.deepEqual(setup.Economy.inventory(),inv);
        assert.equal(A.state().junkAttempts,old.junkAttempts);
        assert.equal(A.renderJunkAction,undefined);
    });
}
