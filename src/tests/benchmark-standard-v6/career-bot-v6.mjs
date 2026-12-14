/* v0.2.115: a career benchmark whose player learns by actually working,
 * choosing books from the physical Council catalogue, buying them, reading
 * over time, and training at the barracks. No XP, grade or trust injection. */
import {createCareerBotV5} from '../benchmark-standard-v5/career-bot-v5.mjs';

const STUDY_DAYS = new Set([2, 5]); // 2 days each 7-day week.
const round = value => Math.round((Number(value)||0)*100)/100;
const unique = items => [...new Set(items.filter(Boolean))];

export function careerRequirementsV6(setup, career, grade) {
    const [provider,type] = String(career.adapter||'').split(':');
    const next = Number(grade) + 1;
    if (grade === null || !Number.isFinite(Number(grade)) || grade < 0) return null;
    if (provider === 'central') return type==='courier' ? setup.CentralSquare.courierPromotionRequirements(next) : setup.CentralSquare.marketPromotionRequirements(next);
    if (provider === 'workshops') return setup.Workshops.promotionRequirements(type,next);
    if (provider === 'myceliumWorks') return setup.MyceliumWorks.promotionRequirements(type,next);
    if (provider === 'insectWorks') return setup.InsectWorks.PROMOTIONS[next]||null;
    if (provider === 'warehouses') return setup.Warehouses.promotionRequirements(next);
    if (provider === 'communalRestaurant') return setup.CommunalRestaurant.promotionRequirements(next);
    if (provider === 'infirmary') return setup.InfirmaryDistrict.promotionRequirements(next);
    // Other career paths have their own progression logic; do not invent it.
    return null;
}

export function createCareerBotV6(setup,State,{career,development='work-and-study'}) {
    if (!['work-only','work-and-study'].includes(development)) throw Error('Invalid development policy '+development);
    const delegated=createCareerBotV5(setup,State,{career});
    const [provider,type]=String(career.adapter||'').split(':');
    const stats={policy:development,studyAttempts:0,studyCompleted:0,booksBought:0,bookCost:0,
        readingSessions:0,readingMinutes:0,trainingSessions:0,trainingCost:0,
        studyBlocked:{},events:[],levelUpsByWork:{},levelUpsByStudy:{},
        workshopFallbackAttempts:0,workshopFallbackCrafts:0,workshopUnavailableDays:0,
        housingEvictionDay:null};
    const logBlocked=reason=>stats.studyBlocked[reason]=(stats.studyBlocked[reason]||0)+1;
    const C=setup.CharacterCreation,L=setup.Learning;
    const focus=unique([...(career.skills||[]),...(career.id==='forgeron'?['fireHandling']:[])]);
    const levels=()=>Object.fromEntries(C.data.skills.map(s=>[s.id,C.skillValue(s.id)]));
    const levelDiff=(before,after,target)=>{
        for(const [id,value] of Object.entries(after)) {
            const delta=value-(Number(before[id])||0);
            if(delta>0)target[id]=(target[id]||0)+delta;
        }
    };
    const currentState=()=>{
        try {
            if(provider==='central')return setup.CentralSquare.ensure()[type==='courier'?'courierCareer':'marketCareer'];
            if(provider==='workshops')return setup.Workshops.careerData(type).career;
            if(provider==='myceliumWorks')return setup.MyceliumWorks.careerData(type).career;
            if(provider==='insectWorks')return setup.InsectWorks.ensure().career;
            if(provider==='warehouses')return setup.Warehouses.careerData(type).career;
            if(provider==='communalRestaurant')return setup.CommunalRestaurant.careerData(type).career;
            if(provider==='infirmary')return setup.InfirmaryDistrict.careerData(type).career;
            if(provider==='entranceBarracks')return setup.EntranceBarracks.ensure().career;
        } catch {}
        return null;
    };
    const currentGradeSkills=grade=>{
        if(!Number.isFinite(Number(grade))||grade<0)return focus;
        try {
            if(provider==='central')return (type==='courier' ? setup.CentralSquare.COURIER_GRADES[grade] : setup.CentralSquare.MARKET_GRADES[grade])?.skills||focus;
            if(provider==='workshops')return setup.Workshops.careerData(type).grades[grade]?.skills||focus;
            if(provider==='myceliumWorks')return setup.MyceliumWorks.careerData(type).grades[grade]?.skills||focus;
            if(provider==='insectWorks')return setup.InsectWorks.CAREER_GRADES[grade]?.skills||focus;
            if(provider==='warehouses')return setup.Warehouses.careerData(type).grades[grade]?.skills||focus;
            if(provider==='communalRestaurant')return setup.CommunalRestaurant.careerData(type).grades[grade]?.skills||focus;
            if(provider==='infirmary')return setup.InfirmaryDistrict.careerData(type).grades[grade]?.skills||focus;
            if(provider==='entranceBarracks')return setup.EntranceBarracks.GRADES[grade]?.skills||focus;
        } catch {}
        return focus;
    };
    const requiredSkills=()=>{
        const state=currentState(), grade=state&&Number(state.grade);
        const req=state&&grade>=0?careerRequirementsV6(setup,career,grade):null;
        let requirements={};
        if(req && req.skills && typeof req.skills==='object')requirements={...req.skills};
        else if(req && Number.isFinite(Number(req.skills))){
            requirements=Object.fromEntries(currentGradeSkills(grade).map(skill=>[skill,Number(req.skills)]));
        }
        return {req,requirements};
    };
    const studyTargets=()=>{
        const {requirements}=requiredSkills();
        const grade=currentState()&&Number(currentState().grade);
        const candidates=unique([...Object.keys(requirements),...currentGradeSkills(grade),...focus]);
        return candidates.filter(id=>C.skillValue(id)<C.skillCap(id))
            .sort((a,b)=>Math.max(0,(requirements[b]||0)-C.skillValue(b))-Math.max(0,(requirements[a]||0)-C.skillValue(a))
              || C.skillValue(a)-C.skillValue(b) || a.localeCompare(b));
    };
    const relocate=(day,hour,id,passage)=>{
        setup.WorldState.setClock(day,hour,0);
        setup.WorldState.setLocationId(id);
        State.passage=passage;
    };
    const bookFor=skill=>{
        const ids=L.availableBookIds().filter(id=>L.BOOKS[id]?.skill===skill&&!L.bookProgress(id).complete);
        // Finish a paid book first; buying many incomplete manuals is wasteful.
        ids.sort((a,b)=>Number(L.ownsBook(b))-Number(L.ownsBook(a))
          || L.BOOKS[a].price-L.BOOKS[b].price || L.BOOKS[a].level-L.BOOKS[b].level);
        return ids[0]||null;
    };
    function study(day){
        if (development==='work-only'||!STUDY_DAYS.has(day%7))return;
        const hour=Number(setup.WorldState.clock()?.hour)||0;
        if (Number(setup.WorldState.currentDay())!==day || hour>=21){logBlocked('tooLateAfterWork');return;}
        if (setup.PlayerState.health()<60 || setup.PlayerState.fatigue()>72){logBlocked('healthOrFatigue');return;}
        const targets=studyTargets();
        if(!targets.length){logBlocked('allRelevantSkillsCapped');return;}
        stats.studyAttempts++;
        const candidate=targets.find(s=>L.TRAINING_SKILLS.includes(s)||bookFor(s));
        if(!candidate){logBlocked('noAvailableBookForTarget');return;}
        const before=levels();
        if(L.TRAINING_SKILLS.includes(candidate)){
            const fee=L.trainingFee();
            if(setup.Economy.tokens()<fee+8){logBlocked('trainingUnaffordable');return;}
            relocate(day,Math.max(17,hour),setup.EntranceBarracks.LOCATION_ID,'BastionEntranceBarracks');
            if(!L.train(candidate)){logBlocked('trainingRefused');return;}
            stats.trainingSessions++;
            stats.trainingCost+=fee;
            stats.studyCompleted++;
            stats.events.push({day,action:'training',skill:candidate,fee});
        }else{
            const id=bookFor(candidate),book=L.BOOKS[id];
            if(!id)return;
            if(!L.ownsBook(id)){
                if(setup.Economy.tokens()<book.price+8){logBlocked('bookUnaffordable');return;}
                relocate(day,Math.max(17,hour),setup.CouncilHouse.LOCATION_ID,'BastionCouncilHouse');
                if(!L.buyBook(id)){logBlocked('bookPurchaseRefused');return;}
                stats.booksBought++;
                stats.bookCost+=book.price;
            }
            relocate(day,Math.max(18,hour),10,'BastionLowerDistrict');
            const options=L.bookReadingOptions(id).filter(minutes=>minutes<=120);
            const minutes=options.includes(120)?120:(options.includes(60)?60:options[0]);
            if(!minutes){logBlocked('noReadingSlot');return;}
            const previous=L.bookProgress(id).minutesRead;
            if(!L.readOwnedBook(id,minutes)){logBlocked('readingInterrupted');return;}
            const actual=Math.max(0,L.bookProgress(id).minutesRead-previous);
            stats.readingMinutes+=actual;
            stats.readingSessions++;
            stats.studyCompleted++;
            stats.events.push({day,action:'reading',skill:candidate,book:id,minutes:actual});
        }
        levelDiff(before,levels(),stats.levelUpsByStudy);
    }
    function publicArtistFallback(day){
        if(career.id!=='artiste')return;
        const a=setup.ArtCareer,h=setup.Housing.ensure();
        if (Number(setup.PlayerState.get('housingEvictionDay',0))>0)
            stats.housingEvictionDay=Number(setup.PlayerState.get('housingEvictionDay',0));
        if(h.assigned)return; // Artist uses the personal workbench while housed.
        stats.workshopFallbackAttempts++;
        relocate(day,19,10,'BastionLowerDistrict');
        if(!a.atWorkshop()){stats.workshopUnavailableDays++;return;}
        if(!a.state().tools && setup.Economy.tokens()>=6)a.buyTools();
        const recipe=Object.keys(a.RECIPES).find(id=>a.canCraft(id));
        if(recipe&&a.craft(recipe)){stats.workshopFallbackCrafts++;stats.events.push({day,action:'publicArtwork',recipe});}
    }
    return {
        step(day){
            const before=levels();
            delegated.step(day); // Natural work XP and legal promotion offers/acceptances.
            levelDiff(before,levels(),stats.levelUpsByWork);
            publicArtistFallback(day);
            study(day);
        },
        summary(){
            const state=currentState(), currentLevels=levels(), {req,requirements}=requiredSkills();
            const observed=unique([...focus,...Object.keys(requirements)]);
            const missing=Object.fromEntries(Object.entries(requirements)
              .filter(([id,needed])=>currentLevels[id]<needed)
              .map(([id,needed])=>[id,{current:currentLevels[id],required:needed}]));
            const h=career.id==='artiste'?setup.Housing.ensure():null;
            return {...delegated.summary(),developmentV6:{...stats,observedSkills:Object.fromEntries(observed.map(id=>[id,{
                level:currentLevels[id],xp:round(L.experience(id)),cap:C.skillCap(id)
            }])),nextPromotionRequirement:req||null,missingSkillsForNextGrade:missing,
                housing:h?{assigned:!!h.assigned,arrears:h.billing?.arrears||0,evictionDebt:setup.Housing.evictionDebt(),
                    evictionDay:setup.PlayerState.get('housingEvictionDay',null),publicBenchAccessible:true}:null}};
        }
    };
}
