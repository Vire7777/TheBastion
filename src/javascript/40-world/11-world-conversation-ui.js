"use strict";

/*
 * Conversation modal rendering and dispatch.
 * Kept separate from the generic world modal/system so the conversation
 * lifecycle, action dispatch and DOM rendering can evolve independently.
 */

setup.GameModal.prepareConversation = function (person, result, continuing, playerLocation) {
    let conversationResult = typeof result === "string" ? { text: result } : (result || {});
    if (!person || continuing) return conversationResult;

    setup.NPC.beginConversation(person);
    const providerInitial = setup.ConversationProviders
        && typeof setup.ConversationProviders.initialResult === "function"
        ? setup.ConversationProviders.initialResult(person, { playerLocation })
        : null;
    if (providerInitial) return providerInitial;

    if (!setup.SocialActions || typeof setup.SocialActions.prepareConversation !== "function") {
        return conversationResult;
    }

    const session = setup.SocialActions.prepareConversation(person);
    const initiative = setup.SocialActions.activeNpcInitiative(person);
    if (initiative) {
        return {
            text: setup.SocialActions.npcInitiativeText(person, initiative),
            npcInitiative: true
        };
    }

    const openingAddons = [];
    if (session.openingAddon) openingAddons.push(session.openingAddon);
    if (setup.ConversationProviders && typeof setup.ConversationProviders.openingAddons === "function") {
        openingAddons.push(...setup.ConversationProviders.openingAddons(person, { playerLocation }));
    }
    if (openingAddons.length > 0) {
        conversationResult = { text: [setup.NPC.conversationOpening(person), ...openingAddons].join("\n\n") };
    }
    return conversationResult;
};

setup.GameModal.conversationPersonVisible = function (person, playerLocation) {
    return setup.NPC && typeof setup.NPC.isVisibleToPlayer === "function"
        ? setup.NPC.isVisibleToPlayer(person)
        : Boolean(person && person.alive && Number(person.state.currentLocation) === playerLocation);
};

setup.GameModal.dispatchConversationAction = function (person, actionId, conversationResult) {
    if (setup.NPC && typeof setup.NPC.noteConversationAction === "function") {
        setup.NPC.noteConversationAction(person, actionId);
    }
    if (actionId === "debug:relation:max" && setup.Debug && typeof setup.Debug.setRelationExtreme === "function") {
        return setup.Debug.setRelationExtreme(person, "max");
    }
    if (actionId === "debug:relation:min" && setup.Debug && typeof setup.Debug.setRelationExtreme === "function") {
        return setup.Debug.setRelationExtreme(person, "min");
    }
    if (actionId === "gift") return { mode: "giftSelection", text: setup.t("social.gift.prompt") };
    if (actionId === "gift:cancel") return { text: setup.NPC.conversationOpening(person) };
    if (String(actionId).startsWith("gift:")) {
        return setup.EventLedger.prepareConversationResult("social", person && person.id, actionId,
            setup.SocialActions.resolveGift(person, String(actionId).slice(5)));
    }
    if (String(actionId).startsWith("social:")) {
        return setup.EventLedger.prepareConversationResult("social", person && person.id, actionId,
            setup.SocialActions.resolveAction(person, String(actionId).slice(7)));
    }
    if (String(actionId).startsWith("intimidate:")) {
        return setup.EventLedger.prepareConversationResult("intimidation", person && person.id, actionId,
            setup.SocialActions.resolveIntimidationReward(person, String(actionId).slice("intimidate:".length)));
    }
    if (String(actionId).startsWith("npc:")) {
        return setup.EventLedger.prepareConversationResult("npcInitiative", person && person.id, actionId,
            setup.SocialActions.resolveNpcInitiative(person, actionId));
    }

    const providerResolution = setup.ConversationProviders
        && typeof setup.ConversationProviders.resolveAction === "function"
        ? setup.ConversationProviders.resolveAction(person, actionId, { conversationResult })
        : { handled: false };
    if (providerResolution.handled) {
        return setup.EventLedger.prepareConversationResult(
            providerResolution.providerId, person && person.id, actionId, providerResolution.result
        );
    }

    if (["name", "work", "bastion", "wellbeing", "smallTalk"].includes(actionId)) {
        const session = setup.NPC.currentConversationSession(person);
        session.closedTopics = session.closedTopics || {};
        session.closedTopics[actionId] = true;
    }
    const result = setup.NPC.performConversationAction(person, actionId);
    const answer = setup.NPCPrivate && typeof setup.NPCPrivate.afterTopic === "function"
        ? setup.NPCPrivate.afterTopic(person, actionId, result) : result;
    if (["bastion", "wellbeing"].includes(actionId) && answer && !answer._npcPrivate245
        && !answer.mode && !answer.followUp && !answer._eventLedgerConversation)
        answer._ordinaryTopic247 = actionId;
    return answer;
};

setup.GameModal.conversationActionClass = function (actionId) {
    if (["name", "work", "bastion", "wellbeing", "smallTalk"].includes(actionId)) return "is-discussion";
    if (String(actionId).startsWith("convince:")) {
        if (String(actionId).endsWith(":deception")) return "is-devious";
        if (String(actionId).endsWith(":intimidation")) return "is-hostile";
        return "is-discussion";
    }
    if (String(actionId).startsWith("abandon:") || actionId === "gift:cancel") return "is-cancel";
    if (actionId === "leave") return "is-leave";
    return "";
};

setup.GameModal.addConversationAction = function (actions, person, conversationResult, onClose, definition) {
    const { labelKey, actionId, variables, cssClass, directLabel } = definition;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = directLabel || setup.t(labelKey, variables || {});
    if (cssClass) String(cssClass).split(/\s+/).filter(Boolean).forEach(token => button.classList.add(token));
    const semanticClass = setup.GameModal.conversationActionClass(actionId);
    if (semanticClass) button.classList.add(semanticClass);

    button.addEventListener("click", () => {
        // The same old node must never dispatch twice while a replacement
        // window is being rendered or a durable snapshot is compressed.
        if (button.disabled) return;
        button.disabled = true;
        if (actionId === "leave") {
            const interception = !conversationResult._leaveIntercepted
                && setup.ConversationProviders && setup.ConversationProviders.beforeLeave
                && setup.ConversationProviders.beforeLeave(person, { conversationResult,
                    playerLocation: setup.WorldState.locationId() });
            if (interception) {
                setup.GameModal.openConversation(person.id, interception, true, onClose);
                // The new dialogue list may sit under the old Leave button.
                // Swallow delayed physical clicks for the complete transition.
                setup.GameModal.guardTransition(900);
            } else setup.GameModal.close();
            return;
        }
        let nextResult = setup.GameModal.dispatchConversationAction(person, actionId, conversationResult);
        if (nextResult && nextResult.launchLiving246 && setup.LivingConnections) {
            const launch = nextResult.launchLiving246;
            if (setup.LivingConnections.openNext(launch.storyId, launch.personId)) return;
            nextResult = { text: setup.t("living246.unavailable"), chronicle: false };
        }
        if (nextResult && nextResult.launchIntimacy && setup.RomanceDates && typeof setup.RomanceDates.openIntimacy === "function") {
            setup.GameModal.close();
            setup.RomanceDates.openIntimacy(nextResult.personId || person.id, {
                source: nextResult.source || "immediate",
                profileId: nextResult.profileId || undefined
            });
            return;
        }
        if (nextResult && nextResult.launchFight && nextResult.fight && setup.FightMinigame && typeof setup.FightMinigame.start === "function") {
            setup.GameModal.close();
            setup.FightMinigame.start(nextResult.fight);
            return;
        }
        setup.GameModal.openConversation(person.id, nextResult, true, onClose);
    });
    actions.appendChild(button);
};

setup.GameModal.renderConversationProviderGroups = function (actions, groups, addHeading, addAction) {
    (groups || []).forEach(group => {
        if (!group) return;
        if (group.headingKey) addHeading(group.headingKey);
        const groupActions = Array.isArray(group.actions) ? group.actions : [];
        if (groupActions.length === 0 && group.emptyKey) {
            const empty = document.createElement("p");
            empty.className = group.emptyClass || "conversation-gift-empty";
            empty.textContent = setup.t(group.emptyKey, group.emptyVariables || {});
            actions.appendChild(empty);
            return;
        }
        groupActions.forEach(action => addAction(
            action.labelKey || null,
            action.id,
            action.variables || null,
            action.cssClass || null,
            action.label || null
        ));
    });
};

setup.GameModal.renderConversationActions = function (actions, person, conversationResult, playerLocation, onClose) {
    const addHeading = (labelKey, directLabel) => {
        const heading = document.createElement("h4");
        heading.className = "conversation-action-group-title";
        heading.textContent = directLabel || setup.t(labelKey);
        actions.appendChild(heading);
    };
    const addAction = (labelKey, actionId, variables, cssClass, directLabel) => {
        setup.GameModal.addConversationAction(actions, person, conversationResult, onClose, {
            labelKey, actionId, variables, cssClass, directLabel
        });
    };
    const renderProviderGroups = groups => setup.GameModal.renderConversationProviderGroups(
        actions, groups, addHeading, addAction
    );

    const providerMode = setup.ConversationProviders && typeof setup.ConversationProviders.mode === "function"
        ? setup.ConversationProviders.mode(person, conversationResult, { playerLocation })
        : null;
    const activeInitiative = setup.SocialActions && typeof setup.SocialActions.activeNpcInitiative === "function"
        ? setup.SocialActions.activeNpcInitiative(person)
        : null;

    if (providerMode && providerMode.preemptActive) {
        renderProviderGroups(providerMode.groups);
    } else if (activeInitiative) {
        addHeading("conversation.category.hostile");
        setup.SocialActions.npcInitiativeActions(person, activeInitiative).forEach(action => {
            addAction(action.labelKey, action.id, action.variables, action.cssClass);
        });
    } else if (conversationResult.mode === "intimidationReward") {
        addHeading("conversation.category.hostile");
        setup.SocialActions.intimidationRewardActions(person).forEach(action => {
            addAction(action.labelKey, `intimidate:${action.id}`, action.variables, "is-hostile");
        });
    } else if (providerMode) {
        renderProviderGroups(providerMode.groups);
    } else if (conversationResult.mode === "giftSelection") {
        addHeading("conversation.category.common");
        const gifts = setup.SocialActions.availableGifts(person);
        if (gifts.length === 0) {
            const empty = document.createElement("p");
            empty.className = "conversation-gift-empty";
            empty.textContent = setup.t("social.gift.none");
            actions.appendChild(empty);
        } else {
            gifts.forEach(gift => addAction(null, `gift:${gift.id}`, null, "is-gift", gift.label));
        }
        addAction("social.gift.cancel", "gift:cancel");
    } else if (!conversationResult.endConversation) {
        setup.GameModal.renderConversationOrdinaryActions(
            person, conversationResult, playerLocation, addHeading, addAction, renderProviderGroups
        );
    }

    if (setup.Debug && typeof setup.Debug.enabled === "function" && setup.Debug.enabled()) {
        const debugCopy = setup.Debug.copy();
        addHeading(null, debugCopy.conversationGroup);
        addAction(null, "debug:relation:max", null, "is-debug", debugCopy.relationMaxButton);
        addAction(null, "debug:relation:min", null, "is-debug is-debug-danger", debugCopy.relationMinButton);
    }

    addHeading("conversation.category.departure");
    addAction("conversation.leave", "leave");
};

setup.GameModal.renderConversationOrdinaryActions = function (person, conversationResult, playerLocation, addHeading, addAction, renderProviderGroups) {
    if (conversationResult.followUp && conversationResult.followUp.topic) {
        addHeading("conversation.category.discussion");
        setup.NPC.availableConversationMethods(person, conversationResult.followUp.topic).forEach(method => {
            addAction(
                `conversation.convince.${method.id}`,
                `convince:${conversationResult.followUp.topic}:${method.id}`,
                { value: method.value }
            );
        });
        addAction("conversation.doNotInsist", `abandon:${conversationResult.followUp.topic}`);
        return;
    }

    /* v0.4.0: a follow-up on what was just said comes first, under its own heading. */
    const providerGroups = setup.ConversationProviders && typeof setup.ConversationProviders.actionGroups === "function"
        ? setup.ConversationProviders.actionGroups(person, { conversationResult, playerLocation }) : [];
    renderProviderGroups(providerGroups.filter(group => group && group.first));

    const discussionActions = [];
    if (setup.NPC.canAskConversationTopic(person, "name")) {
        const nameLevel = Number(setup.NPC.ensureKnowledge(person).nameLevel) || 0;
        discussionActions.push({ labelKey: nameLevel > 0 ? "conversation.askFullName" : "conversation.askName", id: "name" });
    }
    if (setup.NPC.canAskConversationTopic(person, "work")) {
        const occupationLevel = Number(setup.NPC.ensureKnowledge(person).occupationLevel) || 0;
        discussionActions.push({ labelKey: Number(person.age) < 18 ? "npc.child.askWork"
            : occupationLevel > 0 ? "conversation.askWorkDetails" : "conversation.askWork", id: "work" });
    }
    if (setup.NPC.canAskConversationTopic(person, "bastion")) discussionActions.push({ labelKey: "conversation.askBastion", id: "bastion" });
    if (setup.NPC.canAskConversationTopic(person, "wellbeing")) discussionActions.push({ labelKey: "conversation.askWellbeing", id: "wellbeing" });
    if (setup.NPC.canAskConversationTopic(person, "smallTalk")) discussionActions.push({ labelKey: "conversation.smallTalk", id: "smallTalk" });
    if (setup.NPCOpinions?.hasCandidates(person))
        discussionActions.push({ labelKey: Number(person.age)<18 ? "opinion050.askYoung" : "opinion050.ask", id: "opinion050:open" });

    if (discussionActions.length > 0) {
        addHeading("conversation.category.discussion");
        discussionActions.forEach(action => addAction(action.labelKey, action.id));
    }
    renderProviderGroups(providerGroups.filter(group => group && !group.first));
    if (setup.SocialActions && typeof setup.SocialActions.availableConversationActions === "function") {
        setup.SocialActions.availableConversationActions(person).forEach(group => {
            addHeading(group.key);
            group.actions.forEach(action => {
                addAction(
                    action.labelKey,
                    action.special === "gift" ? "gift" : `social:${action.id}`,
                    action.variables,
                    action.cssClass
                );
            });
        });
    }
};

setup.GameModal.renderConversationContent = function (content, person, conversationResult, continuing, playerLocation, onClose) {
    if (!setup.GameModal.conversationPersonVisible(person, playerLocation)) {
        if (continuing && conversationResult?.artStudioCompletion) {
            const finished = document.createElement("p");
            finished.className = "conversation-response";
            finished.textContent = conversationResult.text;
            content.appendChild(finished);
            const close = document.createElement("button");
            close.type = "button";
            close.className = "is-leave";
            close.textContent = setup.t("conversation.leave");
            close.addEventListener("click",()=>setup.GameModal.close({finalizeConversation:true}));
            content.appendChild(close);
            return;
        }
        const missing = document.createElement("p");
        missing.className = "modal-empty";
        missing.textContent = setup.t("conversation.personMissing");
        content.appendChild(missing);
        const close=document.createElement("button");
        close.type="button";close.className="is-leave";
        close.textContent=setup.t("burner200.conversationClosed");
        close.addEventListener("click",()=>setup.GameModal.close({finalizeConversation:true}));
        content.appendChild(close);
        return;
    }
    if (!continuing) {
        const availability = setup.NPC.conversationAvailability(person);
        if (!availability.available) {
            const unavailable = document.createElement("p");
            unavailable.className = "conversation-response";
            unavailable.textContent = setup.t(availability.reasonKey);
            content.appendChild(unavailable);
            return;
        }
    }

    if (setup.ConversationProviders && typeof setup.ConversationProviders.decorateResult === "function") {
        conversationResult = setup.ConversationProviders.decorateResult(person, conversationResult, {
            continuing: Boolean(continuing), playerLocation
        });
    }

    const portrait = setup.PilotUI.residentPortrait(person, "conversation-person-portrait");
    let identity = content;
    if (portrait) {
        const header = document.createElement("div");
        header.className = "conversation-person-header";
        identity = document.createElement("div");
        identity.className = "conversation-person-identity";
        header.append(portrait, identity);
        content.appendChild(header);
    }

    const name = document.createElement("h3");
    name.className = "conversation-person-name";
    name.textContent = setup.NPC.displayName(person);
    identity.appendChild(name);
    if (setup.NPC.isNameKnown(person)) {
        const description = document.createElement("p");
        description.className = "conversation-person-description";
        description.textContent = setup.NPC.physicalDescription(person, false);
        identity.appendChild(description);
    }
    if (setup.NPCEconomy && typeof setup.NPCEconomy.financialSign === "function") {
        const financialSign = setup.NPCEconomy.financialSign(person);
        if (financialSign) {
            const economicCue = document.createElement("p");
            economicCue.className = "conversation-person-description conversation-economic-sign";
            economicCue.textContent = setup.t(financialSign.key);
            identity.appendChild(economicCue);
        }
    }
    const opening = document.createElement("p");
    opening.className = "conversation-opening";
    opening.textContent = conversationResult.text || setup.NPC.conversationOpening(person);
    content.appendChild(opening);
    // One shared observation boundary for adults and young residents. No
    // testimony/knowledge is committed during preparation of this result.
    setup.ConversationProviders.observeRendered(person, conversationResult, opening.textContent);

    // The target picker is part of the existing conversation, not a separate
    // modal or a database of unknown names. Three typed characters are needed.
    if (conversationResult.mode === "opinion050Search" && setup.NPCOpinions) {
        setup.NPCOpinions.renderSearch(content, person, targetId => {
            const response=setup.GameModal.dispatchConversationAction(person,
                `opinion050:target:${targetId}`, conversationResult);
            setup.GameModal.openConversation(person.id,response,true,onClose);
        });
    }

    const actions = document.createElement("div");
    actions.className = "conversation-actions";
    setup.GameModal.renderConversationActions(actions, person, conversationResult, playerLocation, onClose);
    content.appendChild(actions);
};

setup.GameModal.openConversation = function (npcId, result, continuing, onClose) {
    const person = setup.NPC.personById(npcId);
    const playerLocation = Number(setup.WorldState.locationId()) || 1;
    const conversationResult = setup.GameModal.prepareConversation(person, result, continuing, playerLocation);

    setup.GameModal.open(setup.t("conversation.title"), content => {
        setup.GameModal.renderConversationContent(
            content, person, conversationResult, continuing, playerLocation, onClose
        );
    }, "conversation-modal", () => {
        /* Clear first: a time-step may itself navigate to death/expulsion. */
        if (setup.PlayerState.get("activeConversationId", null) === npcId) {
            setup.PlayerState.set("activeConversationId", null);
        }
        const currentPerson = setup.NPC.personById(npcId);
        if (currentPerson) setup.NPC.finishConversation(currentPerson);
        if (typeof onClose === "function") onClose();
    }, { persistOnOpen: !continuing });
    /* This marker is serialized with the NPC session. A full F5 destroys the
     * DOM/callback, but not the owed duration. The recovery hook settles once. */
    setup.PlayerState.set("activeConversationId", npcId);
};
