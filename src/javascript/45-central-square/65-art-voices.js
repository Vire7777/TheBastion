"use strict";

/* The sculpture is noticed only after a real buyer paid, or a real dealer
 * failed to sell it. Neither the preparation of a line nor a private event
 * tells the player anything; observeDisplayed is called after DOM insertion. */
(() => {
    const A = setup.ArtCareer;
    A.voiceCandidate = person => {
        if (!person || person.alive === false || Number(person.age) < 18 || !setup.WorldState.hasSeenMap()) return null;
        const day = A.day(), s = A.state();
        if (day - Number(s.lastHeard[person.id] || -100) < 6) return null;
        const recs = setup.EventLedger.forActor(person.id, {
            internal:true, sinceDay:Math.max(1,day-65), limit:50
        });
        for (const rec of recs.slice().reverse()) {
            if (!rec || rec.source !== "art107" || !["artSold","artUnsold"].includes(rec.type)
                || !setup.EventLedger.knows(rec.id, `npc:${person.id}`)
                || s.heard[`${person.id}:${rec.id}`]) continue;
            const work = A.work(rec.truth?.workId);
            if (!work) continue;
            const kind = rec.type === "artUnsold" ? (rec.truth?.sellerId === person.id ? "unsold" : null)
                : rec.truth?.buyerId === person.id ? "soldBuyer" : rec.truth?.sellerId === person.id ? "soldDealer" : null;
            if (kind) return {rec, kind, work};
        }
        return null;
    };
    A.voiceLine = item => setup.t(`art107.voice.${item.kind}`, {item:A.title(item.work)});
    A.voicePack = (person, item, base = "") => {
        const spoken = A.voiceLine(item);
        return {
            text: base ? `${base}\n\n${spoken}` : spoken,
            recordConversation:false,
            _art107Voice:{speakerId:person.id,eventId:item.rec.id,spoken,heard:false}
        };
    };
    A.observeDisplayed = (result, visibleText, person) => {
        const stamp = result?._art107Voice;
        if (!stamp || stamp.heard || stamp.speakerId !== person?.id
            || !String(visibleText || "").includes(stamp.spoken)
            || String(result.text || "") !== String(visibleText || "")) return false;
        const rec = setup.EventLedger.findRecord(stamp.eventId);
        if (!rec || !setup.EventLedger.knows(rec.id, `npc:${person.id}`)) return false;
        stamp.heard = true;
        const s = A.state();
        s.heard[`${person.id}:${rec.id}`] = A.day();
        s.lastHeard[person.id] = A.day();
        setup.EventLedger.teach(rec.id, "player", {
            key:`art107.voice.${rec.type}`, evidenceKind:"testimony",
            sourceId:person.id, firsthand:true, level:2, reliability:"personalAccount"
        });
        return true;
    };
    setup.ConversationProviders.register({
        id:"artist-recovery-107", priority:2,
        decorateResult(person, result, context) {
            if (context.continuing || result?.mode || result?.npcInitiative || result?.ended
                || result?.choice || result?._npcStoryVoice || result?._npcLivedReaction
                || result?._npcBiography248 || result?._npcPrivate245 || result?._eventLedgerConversation
                || result?._myceliumVoice106 || result?._art107Voice) return null;
            const item = A.voiceCandidate(person);
            return item ? {...result, ...A.voicePack(person, item, String(result?.text || setup.NPC.conversationOpening(person)))} : null;
        },
        actionGroups(person) {
            return A.voiceCandidate(person)
                ? [{headingKey:"conversation.category.discussion", actions:[{
                    id:"art107:ask",labelKey:"art107.voice.ask",cssClass:"is-discussion"
                }]}] : [];
        },
        resolveAction(person, actionId) {
            if (actionId !== "art107:ask") return undefined;
            const item = A.voiceCandidate(person);
            return item ? A.voicePack(person,item) : {text:setup.t("art107.voice.none"),recordConversation:false};
        }
    });
})();
