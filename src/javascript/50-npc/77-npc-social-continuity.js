"use strict";
/* v057: player-aware selection of ACTUAL NPC social chapters.
 * Existing producers create all world facts as before. Only an eligible
 * eyewitness at their real location can tell an unheard chapter, and the
 * current ConversationProviders rendered-observation gate records it.
 * No invented story, second EventLedger, extra world tick or free knowledge.
 */
(() => {
    const S=setup.SocialFabric, E=setup.EventLedger;
    const recordsOf=type=>{
        const ledger=E.ensure();
        return [...Object.values(ledger.archive),...ledger.records]
            .filter(rec=>rec?.source==="socialFabric021" && rec.type===type && rec.threadId);
    };
    const priorMaterial=S.materialPersonalAccount;
    S.materialPersonalAccount=function(person){
        if(!S.present(person) || !setup.NPC.isVisibleToPlayer(person))return null;
        const previous=priorMaterial(person);
        const followed=S.followedSocialThreads();
        const options=recordsOf("materialSocialEncounter")
            .sort((a,b)=>Number(a.day)-Number(b.day)||a.id.localeCompare(b.id))
            .filter(rec=>rec.actorIds?.includes(person.id) && !S.materialWasHeard(rec,person.id)
                && followed.has(`material:${rec.threadId}`))
            .filter(rec=>{
                const other=rec.actorIds.find(id=>id!==person.id);
                return other && S.present(S.person(other));
            }).map(record=>({record,threadId:record.threadId}));
        // Never skip the opening of a thread merely because a later chapter
        // was selected first: this would also break rendered-action receipts.
        const earliest=new Set();
        const chapters=options.filter(item=>{
            if(earliest.has(item.threadId))return false;
            earliest.add(item.threadId);return true;
        });
        if(previous && !chapters.some(item=>item.threadId===previous.threadId))
            chapters.push({record:previous,threadId:previous.threadId});
        return S.pickSocialAccount(chapters,person,"material")?.record || null;
    };
    const priorBio=S.biographicalAccount;
    S.biographicalAccount=function(person){
        if(!S.present(person) || !setup.NPC.isVisibleToPlayer(person))return null;
        const previous=priorBio(person);
        const followed=S.followedSocialThreads();
        const options=recordsOf("biographicalEncounter")
            .sort((a,b)=>Number(a.day)-Number(b.day)||a.id.localeCompare(b.id))
            .filter(rec=>rec.actorIds?.includes(person.id) && !S.biographicalHeard(rec,person.id)
                && followed.has(`biographical:${rec.threadId}`))
            .filter(rec=>S.present(S.person(rec.truth?.subjectId))
                && S.present(S.person(rec.truth?.allyId)))
            .map(record=>({record,threadId:record.threadId}));
        const earliest=new Set();
        const chapters=options.filter(item=>{
            if(earliest.has(item.threadId))return false;
            earliest.add(item.threadId);return true;
        });
        if(previous && !chapters.some(item=>item.threadId===previous.threadId))
            chapters.push({record:previous,threadId:previous.threadId});
        return S.pickSocialAccount(chapters,person,"biographical")?.record || null;
    };
})();
