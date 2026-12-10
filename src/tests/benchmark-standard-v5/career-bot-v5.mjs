/* V5: V3's dispatcher inspected a reduced Careers.active() record that never
 * contained pendingPromotion. V5 observes the real district career and accepts
 * a promotion only when the game itself has already offered it. No grade is
 * granted directly and historical benchmarks V1-V4 remain unchanged. */
import {createCareerBotV4} from '../benchmark-standard-v4/career-bot-v4.mjs';

export function createCareerBotV5(setup, State, {career}) {
    const delegated = createCareerBotV4(setup,State,{career});
    // V4's forge summary did not display fireHandling although the chosen
    // blacksmith occupation already grants it. Expose the real value for QA;
    // do NOT change initial points or skills to make promotion more likely.
    let refinedBuild = null;
    if (career.id === 'forgeron') {
        const C = setup.CharacterCreation;
        const old = delegated.summary().professionalBuild;
        refinedBuild = {...old, relevantSkills: {...old.relevantSkills,
            fireHandling: C.skillValue('fireHandling')}};
    }
    const [provider,type] = String(career.adapter).split(':');
    const careerState = () => {
        if (provider==='central') return setup.CentralSquare.ensure()[type==='courier'?'courierCareer':'marketCareer'];
        if (provider==='workshops') return setup.Workshops.careerData(type).career;
        if (provider==='myceliumWorks') return setup.MyceliumWorks.careerData(type).career;
        if (provider==='insectWorks') return setup.InsectWorks.ensure().career;
        if (provider==='warehouses') return setup.Warehouses.careerData(type).career;
        if (provider==='communalRestaurant') return setup.CommunalRestaurant.careerData(type).career;
        if (provider==='infirmary') return setup.InfirmaryDistrict.careerData(type).career;
        if (provider==='entranceBarracks') return setup.EntranceBarracks.ensure().career;
        return null;
    };
    const accept = () => {
        if (provider==='central') return setup.CentralSquare.acceptPromotion(type);
        if (provider==='workshops') return setup.Workshops.acceptPromotion(type);
        if (provider==='myceliumWorks') return setup.MyceliumWorks.acceptPromotion(type);
        if (provider==='insectWorks') return setup.InsectWorks.acceptPromotion();
        if (provider==='warehouses') return setup.Warehouses.acceptPromotion(type);
        if (provider==='communalRestaurant') return setup.CommunalRestaurant.acceptPromotion(type);
        if (provider==='infirmary') return setup.InfirmaryDistrict.acceptPromotion(type);
        if (provider==='entranceBarracks') return setup.EntranceBarracks.acceptPromotion();
        return false;
    };
    const stats={accepted:0,offered:0,unaccepted:0,events:[]};
    return {
        step(day) {
            delegated.step(day);
            const state=careerState();
            if (!state || state.pendingPromotion===null || state.pendingPromotion===undefined) return;
            stats.offered++;
            const previous=Number(state.grade);
            const next=Number(state.pendingPromotion);
            // The only transition is the normal in-game acceptance API.
            try {accept();}catch(error){stats.lastError=String(error.stack||error).slice(0,300);}
            if (Number(state.grade)>previous) {
                stats.accepted++;
                if(stats.events.length<16)stats.events.push({day,from:previous,to:Number(state.grade)});
            } else {
                stats.unaccepted++;
                stats.lastBlocked={day,expected:next};
            }
        },
        summary() {
            const state=careerState();
            const supervisor = provider==='workshops' ? setup.Workshops.supervisor(type)
                : provider==='myceliumWorks' ? setup.MyceliumWorks.supervisor(type)
                : provider==='insectWorks' ? setup.InsectWorks.supervisor()
                : provider==='central' ? (type==='courier'?setup.CentralSquare.courierSupervisor():setup.CentralSquare.marketSupervisor())
                : provider==='communalRestaurant' ? setup.CommunalRestaurant.supervisor(type)
                : provider==='warehouses' ? setup.Warehouses.supervisor(type)
                : provider==='infirmary' ? setup.InfirmaryDistrict.supervisor(type) : null;
            return {...delegated.summary(),...(refinedBuild ? {professionalBuild:refinedBuild} : {}),promotionsV5:{...stats},
                careerStateV5:state?{grade:state.grade,shifts:state.shifts??state.routes??null,
                    standing:state.standing,pendingPromotion:state.pendingPromotion,
                    trust:supervisor?.playerRelation?.trust??null,respect:supervisor?.playerRelation?.respect??null}:null};
        }
    };
}
