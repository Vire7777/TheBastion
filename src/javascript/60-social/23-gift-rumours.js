"use strict";
/* v0.3.39: a generous present can become local hearsay among real acquaintances.
 * Delayed one day, limited to existing ties, bounded, never economy production. */
setup.GiftRumours = setup.GiftRumours || {};
setup.GiftRumours.ensure = function(){
    const state=setup.WorldState.section("giftRumours039",{version:1,recent:[],queue:[],
        lastPerson:{},lastDistrict:{},districtAwards:{}});
    if(!Array.isArray(state.recent))state.recent=[];
    if(!Array.isArray(state.queue))state.queue=[];
    for(const id of ["lastPerson","lastDistrict","districtAwards"])
        if(!state[id]||typeof state[id]!=="object")state[id]={};
    return state;
};
setup.GiftRumours.onGift = function(person,gift,score){
    if(!person?.id || score<6 || (Number(gift?.value)||0)<3)return false;
    // Satisfying an addiction must not buy public reputation as "generosity".
    const tags=gift?.tags||setup.Items.get(gift?.id)?.giftTags||[];
    if(tags.includes("drug") || (tags.includes("alcohol")
        && setup.SocialActions.alcoholGiftStance(person)==="dependent"))return false;
    const state=setup.GiftRumours.ensure(), day=setup.WorldState.currentDay();
    state.recent=state.recent.filter(x=>day-x.day<=8).slice(-30);
    state.recent.push({day,recipientId:String(person.id),giftId:String(gift.id),score:Number(score)||0});
    const location=Number(person.homeLocation)||Number(setup.WorldState.locationId())||4;
    if(!setup.Reputation.district?.isValid?.(location))return false;
    const strong=score>=12 && Number(gift.value)>=12;
    const recentDays=new Set(state.recent.filter(x=>x.recipientId===String(person.id)).map(x=>x.day));
    const recurring=recentDays.size>=3 && state.recent.filter(x=>x.recipientId===String(person.id)).length>=3;
    if(!strong && !recurring)return false;
    if(day-(Number(state.lastPerson[person.id])||-100)<7)return false;
    if(day-(Number(state.lastDistrict[location])||-100)<3)return false;
    state.lastPerson[person.id]=day;state.lastDistrict[location]=day;
    state.queue.push({id:`gift:${person.id}:${day}`,personId:String(person.id),day,location});
    if(state.queue.length>32)state.queue.splice(0,state.queue.length-32);
    return true;
};
setup.GiftRumours.onTimeStep = function(){
    const state=setup.GiftRumours.ensure(),today=setup.WorldState.currentDay();
    for(const news of state.queue.slice().filter(x=>x.day<today && today-x.day<=5)){
        const person=setup.NPC.personById(news.personId);
        if(!person || !person.alive)continue;
        const links=Array.isArray(person.socialLinks)?person.socialLinks.slice():[];
        // Close friends and open rivals speak first; arbitrary link-array order
        // must not drown out the relationships with the most to say.
        const strength=link=>{
            const roles=Array.isArray(link?.roles)?link.roles:[];
            return (roles.includes("rival")?100:0) +
                (roles.includes("bestFriend")||roles.includes("friend")?80:0) +
                (roles.includes("partner")||roles.includes("spouse")?70:0) +
                Math.min(25,Math.abs(Number(link?.affinity)||0)/4);
        };
        links.sort((a,b)=>strength(b)-strength(a)||String(a.targetId).localeCompare(String(b.targetId)));
        let heard=0;
        for(const link of links){
            if(heard>=3)break;
            if(!link||link.secret||!Array.isArray(link.roles))continue;
            if(!link.roles.some(role=>["friend","bestFriend","partner","spouse","sibling","parent","child","neighbour","rival"].includes(role)))continue;
            const receiver=setup.NPC.personById(link.targetId);
            if(!receiver||!receiver.alive||Number(receiver.age)<6)continue;
            if(Number(receiver.homeLocation)!==Number(news.location))continue;
            const stance=setup.SocialRipples?.aidStance?.(receiver,person)||"reserved";
            if(stance==="friendly")setup.Reputation.individual.change(receiver,{trust:1,respect:1});
            else if(stance==="hostile")setup.Reputation.individual.change(receiver,{trust:-1,resentment:1});
            heard++;
        }
        // Only actual contacts may start a district whisper. Even a generous
        // player cannot buy a Bastion-wide reputation by gifting repeatedly.
        if(heard>0){
            setup.Rumours?.publishFact?.({id:news.id,source:"playerGift",
                key:"rumour.gift039.generous",topics:["social","economy"],
                importance:3,valence:1,durationDays:5,scope:"local",
                originLocation:news.location,locations:[news.location],
                gazetteVisibility:0,recordPublication:false});
            const awards=state.districtAwards[news.location]||[];
            state.districtAwards[news.location]=awards.filter(day=>today-day<=7);
            if(state.districtAwards[news.location].length<2){
                setup.Reputation.district?.change?.(news.location,1,"giftGenerosity039");
                state.districtAwards[news.location].push(today);
            }
        }
    }
    state.queue=state.queue.filter(news=>news.day>=today && today-news.day<=5);
};
setup.WorldTimeHooks.register("giftRumours039",()=>setup.GiftRumours.onTimeStep(),22);
