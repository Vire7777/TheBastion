"use strict";

/*
 * SOUPIR: The Bastion
 * Admission sequence, starting supplies and recurring intake guard.
 */
setup.Admission = class Admission {
    static guardNames() {
        return [
            "Karel", "Miro", "Damir", "Viktor", "Jarek", "Tomas",
            "Ilija", "Boris", "Samo", "Marek", "Davor", "Niko"
        ];
    }

    static occupationItems() {
        return {
            "insectKeeper": [
                        "workGloves",
                        "insectBar"
            ],
            "myceliumHarvester": [
                        "acidSleeves",
                        "myceliumSkewer"
            ],
            "rondeCollector": [
                        "workGloves",
                        "rootFlatbread"
            ],
            "blacksmith": [
                        "protectiveGloves",
                        "toolRoll"
            ],
            "scavenger": [
                        "toolRoll",
                        "sturdySatchel"
            ],
            "hunter": [
                        "sturdySatchel",
                        "rootFlatbread"
            ],
            "mechanic": [
                        "toolRoll",
                        "reinforcedBelt"
            ],
            "medic": [
                        "workGloves",
                        "mushroomBroth"
            ],
            "cookPreserver": [
                        "mushroomBroth",
                        "rootFlatbread"
            ],
            "guard": [
                        "patchedCoat",
                        "workGloves"
            ],
            "smuggler": [
                        "sturdySatchel",
                        "cutSpiritFlask"
            ],
            "fence": [
                        "sturdySatchel",
                        "rootFlatbread"
            ],
            "dealer": [
                        "cutSpiritFlask",
                        "rootFlatbread"
            ],
            "escort": [
                        "patchedCoat",
                        "mushroomBroth"
            ],
            "artist": [
                        "scrapCloth",
                        "salvagedMetal"
            ],
            "politicalAdviser": [
                        "rootFlatbread",
                        "sturdySatchel"
            ],
            "preacher": [
                        "rootFlatbread",
                        "mushroomBroth"
            ],
            "drifter": [
                        "sturdySatchel",
                        "insectBar"
            ]
        };
    }

    static randomChoice(items) {
        return setup.Utils.pick(items);
    }

    static prepare() {
        if (!setup.PlayerState.get("admissionGuardName", "")) {
            setup.PlayerState.set("admissionGuardName", Admission.randomChoice(Admission.guardNames()));
        }

        if (typeof setup.PlayerState.get("guardAttitude") !== "number") {
            setup.PlayerState.set("guardAttitude", 0);
        }

        const inventory = setup.Economy.inventory();

        if (!setup.PlayerState.boolean("admissionDecisionReceived", false)) {
            setup.PlayerState.set("admissionDecisionReceived", true);
            setup.PlayerState.set("admissionAccepted", true);
            setup.PlayerState.set("quarantineComplete", true);
            setup.WorldState.setLocationKey("admission corridor");

            const totalHours = setup.WorldState.currentHour() + 4;
            setup.WorldState.setClock(
                setup.WorldState.currentDay() + Math.floor(totalHours / 24),
                totalHours % 24,
                30
            );
            /* The initial four-hour medical intake passes real survival time.
             * Avoid running resident/NPC world hooks before the Bastion exists. */
            if (setup.Survival && setup.Survival.PASSIVE_PER_15_MINUTES) {
                Object.entries(setup.Survival.PASSIVE_PER_15_MINUTES).forEach(([need, rate]) => {
                    setup.PlayerState.setStat(need, setup.Utils.clamp(
                        setup.PlayerState.stat(need) + (Number(rate) || 0) * 16, 0, 100));
                });
            }
        }

        if (!setup.PlayerState.boolean("admissionSuppliesGranted", false)) {
            const character = setup.PlayerState.character() || {};
            const loadouts = Admission.occupationItems();
            const itemIds = loadouts[character.occupation] || loadouts.drifter;

            setup.Inventory.addSupply("foodRations", 2, { ignoreCapacity: true, silent: true });
            setup.Inventory.addSupply("waterFlasks", 1, { ignoreCapacity: true, silent: true });
            setup.Economy.credit(12);
            setup.PlayerState.set("admissionProfessionItems", [...itemIds]);

            itemIds.forEach(itemId => {
                if (!inventory.includes(itemId)) {
                    setup.Inventory.addItem(itemId, { silent: true, ignoreCapacity: true });
                }
            });

            setup.PlayerState.set("admissionSuppliesGranted", true);
            setup.PlayerState.set("inventoryUnlocked", true);

            /* StoryCaption may already have been drawn for this passage. */
            if (typeof UIBar !== "undefined" && typeof UIBar.update === "function") {
                setTimeout(() => UIBar.update(), 0);
            }
        }
    }

    static professionItemsText() {
        const itemIds = setup.PlayerState.list("admissionProfessionItems") || [];
        const names = itemIds.map(itemId => setup.t(`item.${itemId}`));

        if (names.length === 0) {
            return "";
        }
        if (names.length === 1) {
            return names[0];
        }

        const conjunction = setup.t("admission.list.and");
        return `${names.slice(0, -1).join(", ")} ${conjunction} ${names[names.length - 1]}`;
    }

    static recordResponse(response) {
        if (setup.PlayerState.get("admissionResponse")) {
            return;
        }

        setup.PlayerState.set("admissionResponse", response);

        if (response === "grateful") {
            setup.PlayerState.changeNumber("guardAttitude", 1);
        } else if (response === "defiant") {
            setup.PlayerState.changeNumber("guardAttitude", -2);
        }
    }

    /* The guide is an introduction, not a recurring map tutorial.
       Only new campaigns initialized with an explicit false flag are eligible:
       older saves lacking this field do not receive a surprise pop-up. */
    static shouldShowWelcome() {
        return typeof State !== "undefined"
            && State.passage === "BastionFirstEntry"
            && setup.PlayerState.boolean("admissionAccepted", false)
            && setup.WorldState.hasSeenMap()
            && setup.PlayerState.get("admissionWelcomeSeen", null) === false;
    }

    static showWelcome() {
        if (!Admission.shouldShowWelcome() || !setup.GameModal || typeof setup.GameModal.open !== "function") {
            return false;
        }
        setup.GameModal.open(setup.t("admission.welcome.title"), content => {
            const lead = document.createElement("p");
            lead.className = "admission-welcome-lead";
            lead.textContent = setup.t("admission.welcome.lead");
            content.appendChild(lead);

            for (const key of ["world", "people", "choices"]) {
                const paragraph = document.createElement("p");
                paragraph.className = "admission-welcome-paragraph";
                paragraph.textContent = setup.t(`admission.welcome.${key}`);
                content.appendChild(paragraph);
            }

            const suggestion = document.createElement("p");
            suggestion.className = "admission-welcome-hint";
            suggestion.textContent = setup.t("admission.welcome.firstStep");
            content.appendChild(suggestion);

            const actions = document.createElement("div");
            actions.className = "admission-welcome-actions";
            const continueButton = document.createElement("button");
            continueButton.type = "button";
            continueButton.className = "admission-welcome-continue";
            continueButton.textContent = setup.t("admission.welcome.continue");
            continueButton.addEventListener("click", () => setup.GameModal.close());
            actions.appendChild(continueButton);
            content.appendChild(actions);
        }, "admission-welcome-modal", () => {
            setup.PlayerState.set("admissionWelcomeSeen", true);
        });
        return true;
    }
};


/* Quarantine choices are actions, not passage render side effects. SugarCube
 * renders the current passage again after save/load/F5. Applying penalties in
 * <<set>> during rendering punished the player a second time for reloading.
 * i18nlink calls this BEFORE Engine.play via a capture-phase click listener.
 * A genuinely new click (including choosing to argue again) still counts. */
setup.Admission.applyQuarantineChoice = function (destination) {
    if (typeof State === "undefined" || !/^Quarantine/.test(String(State.passage || ""))) return false;
    switch (String(destination || "")) {
    case "QuarantineCallGuard":
        setup.PlayerState.set("calledGuard", true);
        return true;
    case "QuarantineArrivals":
        setup.PlayerState.set("observedArrivals", true);
        return true;
    case "QuarantineDemandRelease":
        if (setup.PlayerState.boolean("quarantineDemandedRelease", false)) return false;
        setup.PlayerState.set("quarantineDemandedRelease", true);
        setup.PlayerState.changeNumber("guardAttitude", -1, { min: -100, max: 100 });
        setup.Survival.adjustNeed("stress", 2);
        return true;
    case "QuarantineNeighbourOrigin":
    case "QuarantineNeighbourContaminated":
    case "QuarantineNeighbourBastion":
        setup.PlayerState.changeNumber("arrivalKnowledge", 1);
        return true;
    default:
        return false;
    }
};

if (typeof $ === "function" && typeof document !== "undefined") {
    $(document).on(":passagedisplay", () => setup.Admission.showWelcome());
}
