"use strict";
/* Add the civic board to the existing Council modal; no parallel Council. */
setup.CouncilCrisis.render = function (content, button) {
    const A = setup.CouncilCrisis, s=A.state();
    const title=document.createElement("h3");title.textContent=setup.t("council.affairs093.title");content.appendChild(title);
    const active=A.active();
    const describe=document.createElement("p");
    describe.textContent=active?setup.t("council.affairs093.crisis",{
        kind:setup.t("council.affairs093.kind."+active.kind),
        count:active.affectedIds.length, date:setup.GameCalendar.formatDate(active.day)}):setup.t("council.affairs093.none");
    content.appendChild(describe);
    if(active){
        if(A.canPetition()) button(content,setup.t("council.affairs093.petition"),()=>A.petition());
        if(active.status==="petition") {
            const pending=document.createElement("p");pending.textContent=setup.t("council.affairs093.pending",{date:setup.GameCalendar.formatDate(active.decisionDay)});content.appendChild(pending);
        }
    }
    const recent=s.cases.filter(x=>!["open","petition"].includes(x.status)).slice(-1)[0];
    if(recent){const p=document.createElement("p");p.textContent=setup.t(["housing","labor"].includes(recent.kind)?"council.affairs097.recent":"council.affairs093.recent",{
        kind:setup.t("council.affairs093.kind."+recent.kind),
        result:setup.t("council.affairs093.result."+recent.status),
        count:recent.transfers.length});content.appendChild(p);}
    const endorsements=document.createElement("h3"); endorsements.textContent=setup.t("council.affairs093.support.title",{count:A.supporters().length});content.appendChild(endorsements);
    const description=document.createElement("p");description.textContent=setup.t("council.affairs093.support.intro");content.appendChild(description);
    for(const person of A.availableContacts().slice(0,8)) {
        if(A.canAsk(person.id)) button(content,setup.t("council.affairs093.support.ask",{
            name:setup.NPC.revealPublicName(person)}),()=>A.ask(person.id));
    }
    if(s.lastDecision && !setup.ActionResults.shouldHideInline(s.lastDecision)){const p=document.createElement("p");p.className="central-result is-neutral";
        p.textContent=setup.t(s.lastDecision.key,s.lastDecision.values||{});content.appendChild(p);}
    if (setup.CouncilSuccession?.render) setup.CouncilSuccession.render(content, button);
};
