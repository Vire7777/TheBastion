"use strict";

/*
 * SOUPIR: The Bastion
 * Sidebar clock, carried-object capacity and equipped gear.
 */
setup.GameUI = setup.GameUI || {};

/* v0.3.29: the inventory scroll panel cannot own its hover tooltip. An
 * overlay attached to document.body escapes every clipping ancestor; it is
 * positioned against the visible viewport and never changes game state. */
setup.InventoryHintOverlay = {
    node: null,
    anchor: null,
    initialized: false,

    ensure() {
        if (!this.node || !this.node.isConnected) {
            this.node = document.createElement("div");
            this.node.id = "inventory-floating-hint";
            this.node.className = "inventory-floating-hint";
            this.node.setAttribute("role", "tooltip");
            this.node.hidden = true;
            document.body.appendChild(this.node);
        }
        if (this.initialized) return;
        this.initialized = true;
        document.addEventListener("scroll", () => this.position(), true);
        window.addEventListener("resize", () => this.position());
        if (window.visualViewport) {
            window.visualViewport.addEventListener("resize", () => this.position());
            window.visualViewport.addEventListener("scroll", () => this.position());
        }
        document.addEventListener("keydown", event => {
            if (event.key === "Escape") this.hide();
        }, true);
        // Closing the inventory or opening a different modal must never leave
        // an orphaned explanation floating above the new panel.
        if (typeof MutationObserver !== "undefined") {
            this.observer = new MutationObserver(() => {
                if (this.anchor && !this.anchor.isConnected) this.hide();
            });
            this.observer.observe(document.body, { childList: true });
        }
    },

    show(anchor, description) {
        if (!anchor || !anchor.isConnected || !description) return;
        this.ensure();
        this.anchor = anchor;
        this.node.textContent = description;
        this.node.hidden = false;
        this.node.style.visibility = "hidden";
        this.position();
        if (!this.node.hidden) this.node.style.visibility = "visible";
    },

    hide(anchor) {
        if (anchor && this.anchor !== anchor) return;
        this.anchor = null;
        if (this.node) this.node.hidden = true;
    },

    position() {
        if (!this.anchor || !this.node || this.node.hidden) return;
        const anchor = this.anchor;
        const modal = anchor.closest(".inventory-modal");
        if (!anchor.isConnected || !modal || !modal.isConnected) {
            this.hide(); return;
        }
        const rect = anchor.getBoundingClientRect();
        const clip = anchor.closest(".soupir-modal-content")?.getBoundingClientRect();
        if (clip && (rect.bottom <= clip.top || rect.top >= clip.bottom || rect.right <= clip.left || rect.left >= clip.right)) {
            this.hide(); return;
        }
        const visual = window.visualViewport;
        const x0 = visual ? visual.offsetLeft : 0;
        const y0 = visual ? visual.offsetTop : 0;
        const visibleWidth = visual ? visual.width : window.innerWidth;
        const visibleHeight = visual ? visual.height : window.innerHeight;
        const margin = 10;
        const gap = 8;
        this.node.style.maxWidth = `${Math.max(110, visibleWidth - margin * 2)}px`;
        this.node.style.maxHeight = `${Math.max(80, visibleHeight - margin * 2)}px`;
        this.node.style.left = "0px";
        this.node.style.top = "0px";
        const bubble = this.node.getBoundingClientRect();
        const width = bubble.width;
        const height = bubble.height;
        // Stay within visible bounds even for the first item at the left edge.
        const left = Math.max(x0 + margin, Math.min(rect.left + rect.width / 2 - width / 2, x0 + visibleWidth - margin - width));
        const below = rect.bottom + gap;
        const above = rect.top - gap - height;
        const preferredTop = below + height <= y0 + visibleHeight - margin ? below : above;
        const top = Math.max(y0 + margin, Math.min(preferredTop, y0 + visibleHeight - margin - height));
        this.node.style.left = `${Math.round(left)}px`;
        this.node.style.top = `${Math.round(top)}px`;
    }
};

setup.GameUI.formatTime = function () {
    const hour = setup.WorldState.currentHour();
    const minute = setup.WorldState.currentMinute();
    return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
};

/* Bottles are individually persistent even though the legacy bag stores only
 * item identifiers. The nth bottle of a type owns the nth serving counter.
 * Pre-v0.3.38 saves automatically receive full bottles; removal keeps counters
 * aligned, so an opened bottle is never mistaken for a fresh sealed copy. */
setup.SpiritBottles = {
    IDS: Object.freeze(["strongSpiritFlask", "whiteDeathRakiaFlask"]),
    PORTIONS: 10,
    isBottle(id) { return this.IDS.includes(String(id || "")); },
    state() {
        let data = setup.Economy.get("spiritBottleServings", null);
        if (!data || typeof data !== "object" || Array.isArray(data)) {
            data = {};
            setup.Economy.set("spiritBottleServings", data);
        }
        return data;
    },
    sync() {
        const state = this.state();
        const bag = setup.Economy.inventory();
        this.IDS.forEach(id => {
            const count = bag.filter(x => x === id).length;
            const values = Array.isArray(state[id]) ? state[id] : [];
            const normalized = values.slice(0, count).map(n => Math.max(1, Math.min(10, Math.floor(Number(n) || 10))));
            while (normalized.length < count) normalized.push(10);
            state[id] = normalized;
        });
        return state;
    },
    ordinalAt(index) {
        const bag = setup.Economy.inventory();
        if (!Number.isInteger(index) || !this.isBottle(bag[index])) return -1;
        return bag.slice(0, index + 1).filter(id => id === bag[index]).length - 1;
    },
    portionsAt(index) {
        const bag = setup.Economy.inventory();
        const ordinal = this.ordinalAt(Number(index));
        if (ordinal < 0) return 0;
        return this.sync()[bag[index]][ordinal] || 10;
    },
    isSealedAt(index) {
        return this.portionsAt(index) === this.PORTIONS;
    },
    sealedCount(id) {
        if (!this.isBottle(id)) return 0;
        return this.sync()[id].filter(n => n === this.PORTIONS).length;
    },
    sealedIndex(id) {
        if (!this.isBottle(id)) return -1;
        const bag = setup.Economy.inventory();
        const counters = this.sync()[id];
        let ordinal = 0;
        for (let index = 0; index < bag.length; index++) {
            if (bag[index] !== id) continue;
            if (counters[ordinal++] === 10) return index;
        }
        return -1;
    },
    drinkAt(index) {
        const bag = setup.Economy.inventory();
        const id = bag[index];
        if (!this.isBottle(id)) return false;
        const servings = this.portionsAt(index);
        if (servings <= 0) return false;
        if (servings === 1) return setup.Inventory.removeAt(index, { silent: true }) === id;
        this.sync()[id][this.ordinalAt(index)] = servings - 1;
        return true;
    }
};

setup.Inventory = class Inventory {
    static get BASE_CAPACITY() { return 10; }

    static get SLOTS() {
        return ["face", "torso", "arms", "hands", "belt", "back", "tool"];
    }

    static get ITEM_RULES() {
        return setup.Items.equipmentRules();
    }

    static stateView() {
        if (Inventory._stateView) return Inventory._stateView;
        const view = {};
        const define = (name, getter, setter) => {
            Object.defineProperty(view, name, {
                enumerable: true,
                configurable: false,
                get: getter,
                set: setter || (() => { throw new TypeError(`Inventory state field is read-only: ${name}`); })
            });
        };
        define("inventory", () => setup.Economy.inventory(), value => setup.Economy.setInventory(value));
        define("foodRations", () => setup.Economy.supply("foodRations"), value => setup.Economy.setSupply("foodRations", value));
        define("rondePortions", () => setup.Economy.supply("rondePortions"), value => setup.Economy.setSupply("rondePortions", value));
        define("waterFlasks", () => setup.Economy.supply("waterFlasks"), value => setup.Economy.setSupply("waterFlasks", value));
        define("money", () => setup.Economy.tokens());
        define("day", () => setup.WorldState.currentDay());
        define("hour", () => setup.WorldState.currentHour());
        define("minute", () => setup.WorldState.currentMinute());
        define("locationId", () => setup.WorldState.locationId());
        define("equipment", () => setup.Economy.get("equipment", null), value => setup.Economy.set("equipment", value));
        define("pendingInventoryRewards", () => setup.Economy.get("pendingInventoryRewards", null), value => setup.Economy.set("pendingInventoryRewards", value));
        define("inventoryResult", () => setup.Economy.get("inventoryResult", null), value => setup.Economy.set("inventoryResult", value));
        Inventory._stateView = view;
        return view;
    }

    static ensureState() {
        const variables = Inventory.stateView();
        variables.inventory = Array.isArray(variables.inventory) ? variables.inventory : [];

        // Old reinforced carrying bags become the surviving advanced backpack.
        // Conversion is idempotent, and repairs the previous equipped slot.
        const replacements = setup.Items.RETIRED_ITEM_REPLACEMENTS || {};
        if (variables.inventory.some(id => replacements[id])) {
            variables.inventory = variables.inventory.map(id => replacements[id] || id);
            const oldGear = setup.Economy.get("equipment", null);
            if (oldGear && typeof oldGear === "object") {
                for (const slot of Object.keys(oldGear)) {
                    if (replacements[oldGear[slot]]) oldGear[slot] = replacements[oldGear[slot]];
                }
            }
        }
        // v0.3.27: older saves can still contain withdrawn market-only items.
        // Converting physical copies to their former resale value is idempotent.
        const retired = setup.Items && setup.Items.RETIRED_RESALE || {};
        let refund = 0;
        if (variables.inventory.some(id => Object.prototype.hasOwnProperty.call(retired, id))) {
            variables.inventory = variables.inventory.filter(id => {
                if (!Object.prototype.hasOwnProperty.call(retired, id)) return true;
                refund += Number(retired[id]) || 0;
                return false;
            });
            if (refund > 0) setup.Economy.changeTokens(refund);
        }

        variables.foodRations = Math.max(0, Math.floor(Number(variables.foodRations) || 0));
        variables.rondePortions = Math.max(0, Math.floor(Number(variables.rondePortions) || 0));
        variables.waterFlasks = Math.max(0, Math.floor(Number(variables.waterFlasks) || 0));
        variables.equipment = variables.equipment && typeof variables.equipment === "object" ? variables.equipment : {};
        setup.SpiritBottles.sync();
        variables.pendingInventoryRewards = Array.isArray(variables.pendingInventoryRewards)
            ? variables.pendingInventoryRewards.filter(reward => reward && reward.itemId && reward.locationKey).map(reward => ({
                id: reward.id || setup.RNG.id("reward"),
                itemId: reward.itemId,
                source: reward.source || "unknown",
                locationKey: String(reward.locationKey),
                day: Math.max(1, Number(reward.day) || setup.WorldState.currentDay())
            }))
            : [];
        // Pending rewards from older saves cannot reintroduce a retired object.
        variables.pendingInventoryRewards = variables.pendingInventoryRewards.map(reward => {
            if (replacements[reward.itemId]) return { ...reward, itemId: replacements[reward.itemId] };
            if (!setup.Items.isRetired(reward.itemId)) return reward;
            if (reward.itemId === "wireBundle" || reward.itemId === "humCharm") return { ...reward, itemId: "wire" };
            if (reward.itemId === "rondeFuelVial") return { ...reward, itemId: "salvagedMetal" };
            return null;
        }).filter(Boolean);
        Inventory.SLOTS.forEach(slot => {
            const itemId = variables.equipment[slot];
            variables.equipment[slot] = itemId && variables.inventory.includes(itemId) ? itemId : null;
        });
        return variables;
    }

    static itemName(itemId) {
        if (setup.ArtCareer?.isToken?.(itemId)) return setup.ArtCareer.name(setup.ArtCareer.fromToken(itemId));
        return setup.Items.name(itemId);
    }

    /* Accessible hint for every physical item. The extra button makes the
     * explanation usable by touch as well as by hover and keyboard focus. */
    static hintedName(itemId, displayedName) {
        const wrapper = document.createElement("span");
        wrapper.className = "inventory-item-name-wrap";
        const name = document.createElement("span");
        name.textContent = displayedName === undefined ? Inventory.itemName(itemId) : displayedName;
        wrapper.appendChild(name);
        const description = setup.Items && typeof setup.Items.description === "function"
            ? setup.Items.description(itemId) : "";
        if (!description) return { wrapper, detail: null };
        name.classList.add("record-help-tooltip");
        name.dataset.tooltip = description;
        name.tabIndex = 0;
        name.setAttribute("aria-label", `${name.textContent}. ${description}`);
        // The global record tooltip uses CSS ::after, which is clipped by the
        // inventory scroller. Inventory uses a body-level floating hint instead.
        name.addEventListener("mouseenter", () => setup.InventoryHintOverlay.show(name, description));
        name.addEventListener("mouseleave", () => {
            if (document.activeElement !== name) setup.InventoryHintOverlay.hide(name);
        });
        name.addEventListener("focus", () => setup.InventoryHintOverlay.show(name, description));
        name.addEventListener("blur", () => setup.InventoryHintOverlay.hide(name));
        const detail = document.createElement("small");
        detail.className = "inventory-item-hint-detail";
        detail.textContent = description;
        detail.hidden = true;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "inventory-item-help-button";
        setup.PilotUI.presentationControl(button);
        button.textContent = "ⓘ";
        button.setAttribute("aria-label", setup.t("inventory.itemHint.show", { item: name.textContent }));
        button.setAttribute("aria-expanded", "false");
        button.addEventListener("click", () => {
            detail.hidden = !detail.hidden;
            button.setAttribute("aria-expanded", String(!detail.hidden));
        });
        wrapper.appendChild(button);
        return { wrapper, detail };
    }

    static itemRule(itemId) {
        return Inventory.ITEM_RULES[itemId] || null;
    }

    static itemSlot(itemId) {
        const rule = Inventory.itemRule(itemId);
        return rule ? rule.slot : null;
    }

    /* v0.3.30: physical provisions share the existing survival clock and
     * intoxication state. No free effect, duplicate consumption or resale. */
    static consumeProvision(itemId, index) {
        if (setup.GameTime.terminalState()) return false;
        const item = setup.Items.get(itemId);
        const effect = item && item.effects && item.effects.provision;
        if (!effect || !setup.Survival || !setup.Survival.consumeSafely) return false;
        const items = Inventory.ensureState().inventory;
        const at = Number(index);
        if (!Number.isInteger(at) || items[at] !== itemId || !Inventory.canRemoveAt(at, { silent: true })) return false;
        // Strong spirits contain ten individual drinks, not a disposable flask.
        if (setup.SpiritBottles.isBottle(itemId)) {
            if (!setup.SpiritBottles.drinkAt(at)) return false;
        } else if (Inventory.removeAt(at, { silent: true }) !== itemId) return false;
        setup.Survival.consumeSafely(() => {
            if (Number(effect.hunger)) setup.Survival.adjustNeed("hunger", Number(effect.hunger));
            if (Number(effect.thirst)) setup.Survival.adjustNeed("thirst", Number(effect.thirst));
            if (Number(effect.stress)) setup.PlayerState.adjustStress(Number(effect.stress));
            if (Number(effect.fatigue)) setup.PlayerState.setFatigue(setup.Utils.clamp(
                (Number(setup.PlayerState.fatigue()) || 0) + Number(effect.fatigue), 0, 100));
            if (Number(effect.intoxication)) {
                const effective = setup.Substances?.effectiveAlcoholIntoxication?.(effect.intoxication)
                    ?? Number(effect.intoxication);
                setup.PlayerState.setIntoxication(setup.Utils.clamp(
                    (Number(setup.PlayerState.intoxication()) || 0) + effective, 0, 100));
            }
        });
        if (setup.GameTime.terminalState()) return true;
        if (Number(effect.intoxication)) setup.Substances?.recordAlcohol?.(itemId,effect.intoxication);
        if (item.effects?.substance039) setup.Substances?.consume?.(itemId);
        if (Number(effect.foodPoison) > 0 && setup.Survival.maybeFoodPoisoning) {
            setup.Survival.maybeFoodPoisoning("ration", Number(effect.foodPoison));
        }
        let blackoutLoss = null;
        if (Number(effect.intoxication) && Number(setup.PlayerState.intoxication()) >= 70
            && setup.Utils.randomInt(1, 100) <= setup.Difficulty.adverseChance(28)) {
            blackoutLoss = Math.min(setup.Utils.randomInt(1, 3), Number(setup.Economy.tokens()) || 0);
            setup.Economy.changeTokens(-blackoutLoss);
            setup.GameTime.advance(60);
        }
        if (setup.GameTime.terminalState()) return true;
        Inventory.setResult(blackoutLoss === null ? "inventory.provision.result" : "substances041.blackout",
            { item: Inventory.itemName(itemId), loss: blackoutLoss }, blackoutLoss === null ? "good" : "bad");
        setup.Survival.refreshUI();
        return true;
    }

    static locationFromState(variables) {
        const passage = typeof State !== "undefined" ? String(State.passage || "") : "";
        const byPassage = {
            BastionInfirmaryArrival: "infirmary",
            BastionExpeditionYard: "expedition",
            BastionCentralSquare: "central",
            BastionWorkshopsForge: "workshops",
            BastionMyceliumWorks: "mycelium",
            BastionWarehouses: "warehouses",
            BastionLowerDistrict: "lower",
            BastionHome: "home",
            BastionLowerBar: "lower:bar",
            BastionLowerRestaurant: "lower:restaurant",
            BastionLowerLender: "lower:lender",
            BastionLowerHealer: "lower:healer",
            BastionLowerJunkRoom: "lower:junk",
            BastionLowerMaterialDealer: "lower:blackMarket"
        };
        if (byPassage[passage]) return byPassage[passage];
        const locationId = Math.max(1, Math.floor(Number((variables || {}).locationId) || 1));
        if (locationId === 2) return "expedition";
        if (locationId === 3) return "infirmary";
        if (locationId === 4) return "central";
        if (locationId === 6) return "mycelium";
        if (locationId === 7) return "warehouses";
        if (locationId === 8) return "workshops";
        if (locationId === 10) return "lower";
        return `location:${locationId}`;
    }

    static currentLocationKey() {
        return Inventory.locationFromState(Inventory.stateView());
    }

    static rewardLocation(options) {
        const settings = options || {};
        if (settings.locationKey) return String(settings.locationKey);
        const source = String(settings.source || "");
        if (source.startsWith("workshop")) return "workshops";
        if (source.startsWith("mycelium")) return "mycelium";
        if (source.startsWith("warehouse")) return "warehouses";
        if (source === "housingEvent") return "home";
        return Inventory.currentLocationKey();
    }

    static locationName(locationKey) {
        const key = String(locationKey || "unknown");
        const venue = key.startsWith("lower:") ? key.slice(6) : null;
        if (venue) return setup.t(`lower.venue.${venue}.name`);
        if (key === "expedition") return setup.t("bastion.map.location.2");
        if (key === "central") return setup.t("bastion.map.location.4");
        if (key === "mycelium") return setup.t("bastion.map.location.6");
        if (key === "warehouses") return setup.t("bastion.map.location.7");
        if (key === "infirmary") return setup.t("bastion.map.location.3");
        if (key === "workshops") return setup.t("bastion.map.location.8");
        if (key === "lower") return setup.t("bastion.map.location.10");
        if (key === "home") return setup.t("inventory.rewardLocation.home");
        if (key.startsWith("location:") && setup.World && typeof setup.World.locationName === "function") {
            return setup.World.locationName(Number(key.slice(9)) || 1);
        }
        return setup.t("inventory.rewardLocation.unknown");
    }

    static capacity() {
        const variables = Inventory.ensureState();
        return Inventory.BASE_CAPACITY + Inventory.SLOTS.reduce((total, slot) => {
            const itemId = variables.equipment[slot];
            const rule = itemId ? Inventory.itemRule(itemId) : null;
            return total + (rule ? Number(rule.capacity) || 0 : 0);
        }, 0);
    }

    static carriedSupplyCount() {
        const variables = Inventory.ensureState();
        return Math.max(0, Math.floor(Number(variables.foodRations) || 0))
            + Math.max(0, Math.floor(Number(variables.rondePortions) || 0))
            + Math.max(0, Math.floor(Number(variables.waterFlasks) || 0));
    }

    static count() {
        const variables = Inventory.ensureState();
        return variables.inventory.length + Inventory.carriedSupplyCount();
    }

    static freeSpace() {
        return Math.max(0, Inventory.capacity() - Inventory.count());
    }

    static capacityLostByRemoving(itemId) {
        const rule = Inventory.itemRule(itemId);
        return rule ? Math.max(0, Number(rule.capacity) || 0) : 0;
    }

    static equippedIndex(itemId) {
        const variables = Inventory.ensureState();
        if (!Inventory.isEquipped(itemId)) return -1;
        return variables.inventory.indexOf(itemId);
    }

    static removalWouldOverload(index) {
        const variables = Inventory.ensureState();
        const numericIndex = Number(index);
        const itemId = variables.inventory[numericIndex];
        if (!itemId) return false;
        const isEquippedCopy = Inventory.equippedIndex(itemId) === numericIndex;
        const capacityLoss = isEquippedCopy ? Inventory.capacityLostByRemoving(itemId) : 0;
        const resultingCount = Math.max(0, Inventory.count() - 1);
        const resultingCapacity = Math.max(Inventory.BASE_CAPACITY, Inventory.capacity() - capacityLoss);
        const currentExcess = Math.max(0, Inventory.count() - Inventory.capacity());
        const remainingExcess = Math.max(0, resultingCount - resultingCapacity);
        return remainingExcess > 0 && (currentExcess === 0 || remainingExcess >= currentExcess);
    }

    static canRemoveAt(index, options) {
        const settings = options || {};
        const numericIndex = Number(index);
        if (!Number.isInteger(numericIndex) || numericIndex < 0 || numericIndex >= Inventory.ensureState().inventory.length) return false;
        // Artworks belong to the artist-career transfer API. A generic sale,
        // gift or deletion must not orphan its unique persistent work record.
        const itemId=Inventory.ensureState().inventory[numericIndex];
        if (setup.SpiritBottles.isBottle(itemId) && options?.sealedOnly && !setup.SpiritBottles.isSealedAt(numericIndex)) return false;
        if (setup.ArtCareer?.isToken?.(itemId) && !settings.artTransfer) return false;
        if (!Inventory.removalWouldOverload(numericIndex)) return true;
        if (!settings.silent) {
            Inventory.setResult("inventory.containerRequired", {
                count: Inventory.count(),
                capacity: Inventory.capacity()
            }, "bad");
        }
        return false;
    }

    static findRemovableIndex(itemId, options) {
        const variables = Inventory.ensureState();
        const settings = options || {};
        for (let index = 0; index < variables.inventory.length; index += 1) {
            if (variables.inventory[index] === itemId && !Inventory.removalWouldOverload(index)
                && !(settings.sealedOnly && setup.SpiritBottles.isBottle(itemId) && !setup.SpiritBottles.isSealedAt(index))
                && !setup.ArtCareer?.isToken?.(itemId)) return index;
        }
        return -1;
    }

    static canEquip(itemId, options) {
        const settings = options || {};
        const variables = Inventory.ensureState();
        const rule = Inventory.itemRule(itemId);
        const slot = rule ? rule.slot : null;
        if (!slot || !variables.inventory.includes(itemId)) return false;
        const currentItem = variables.equipment[slot];
        const currentRule = currentItem ? Inventory.itemRule(currentItem) : null;
        const currentBonus = currentRule ? Math.max(0, Number(currentRule.capacity) || 0) : 0;
        const newBonus = Math.max(0, Number(rule.capacity) || 0);
        const resultingCapacity = Math.max(Inventory.BASE_CAPACITY, Inventory.capacity() - currentBonus + newBonus);
        if (Inventory.count() <= resultingCapacity) return true;
        if (!settings.silent) {
            Inventory.setResult("inventory.containerRequired", {
                count: Inventory.count(),
                capacity: resultingCapacity
            }, "bad");
        }
        return false;
    }

    static canUnequip(slot, options) {
        const settings = options || {};
        const variables = Inventory.ensureState();
        const itemId = variables.equipment[slot];
        if (!itemId) return false;
        const resultingCapacity = Math.max(
            Inventory.BASE_CAPACITY,
            Inventory.capacity() - Inventory.capacityLostByRemoving(itemId)
        );
        if (Inventory.count() <= resultingCapacity) return true;
        if (!settings.silent) {
            Inventory.setResult("inventory.containerRequired", {
                count: Inventory.count(),
                capacity: resultingCapacity
            }, "bad");
        }
        return false;
    }

    static canAdd(count = 1) {
        return Inventory.count() + Math.max(0, Math.floor(Number(count) || 0)) <= Inventory.capacity();
    }

    static addSupply(resource, amount = 1, options) {
        const settings = options || {};
        const variables = Inventory.ensureState();
        if (!["foodRations", "rondePortions", "waterFlasks"].includes(resource)) return 0;
        const requested = Math.max(0, Math.floor(Number(amount) || 0));
        if (requested <= 0) return 0;

        let added = requested;
        if (!settings.ignoreCapacity) {
            const available = Inventory.freeSpace();
            if (available < requested && !settings.allowPartial) {
                if (!settings.silent) Inventory.setResult("inventory.full", { count: Inventory.count(), capacity: Inventory.capacity() }, "bad");
                return 0;
            }
            added = Math.min(requested, available);
        }
        if (added <= 0) {
            if (!settings.silent) Inventory.setResult("inventory.full", { count: Inventory.count(), capacity: Inventory.capacity() }, "bad");
            return 0;
        }
        variables[resource] = (Number(variables[resource]) || 0) + added;
        return added;
    }

    static setResult(key, values, tone) {
        const variables = Inventory.ensureState();
        variables.inventoryResult = { key, values: values || {}, tone: tone || "neutral" };
    }

    static addItem(itemId, options) {
        const settings = options || {};
        const variables = Inventory.ensureState();
        if (!settings.ignoreCapacity && !Inventory.canAdd(1)) {
            Inventory.setResult("inventory.full", { count: Inventory.count(), capacity: Inventory.capacity() }, "bad");
            return false;
        }
        const bottleState = setup.SpiritBottles.isBottle(itemId) ? setup.SpiritBottles.sync() : null;
        variables.inventory.push(itemId);
        if (bottleState) bottleState[itemId].push(10);
        if (!settings.silent) Inventory.setResult("inventory.added", { item: Inventory.itemName(itemId) }, "good");
        return true;
    }

    static removeAt(index, options) {
        const variables = Inventory.ensureState();
        const numericIndex = Number(index);
        if (!Inventory.canRemoveAt(numericIndex, options)) return null;
        const spiritId = variables.inventory[numericIndex];
        const spiritOrdinal = setup.SpiritBottles.ordinalAt(numericIndex);
        const spiritState = spiritOrdinal >= 0 ? setup.SpiritBottles.sync() : null;
        const isWaterDose = spiritId === "myceliumWaterFlask" && Boolean(setup.Drugs);
        const waterOrdinal = isWaterDose ? setup.Drugs.drugOrdinalForInventoryIndex(numericIndex) : -1;
        const lots = isWaterDose ? setup.Drugs.ensure().carriedLots : null;
        const removeWaterLot = lots && waterOrdinal >= 0;
        const item = variables.inventory.splice(numericIndex, 1)[0] || null;
        if (spiritState && setup.SpiritBottles.isBottle(spiritId)) spiritState[spiritId].splice(spiritOrdinal, 1);
        if (removeWaterLot) lots.splice(waterOrdinal, 1);
        if (item && setup.StoryObjects && setup.StoryObjects.isToken(item) && !(options && options.storyTransfer)) {
            setup.StoryObjects.onGenericRemoval(item);
        }
        Inventory.ensureState();
        return item;
    }

    static isEquipped(itemId) {
        const equipment = Inventory.ensureState().equipment;
        return Inventory.SLOTS.some(slot => equipment[slot] === itemId);
    }

    static equippedInSlot(slot) {
        return Inventory.ensureState().equipment[slot] || null;
    }

    static equip(itemId) {
        const variables = Inventory.ensureState();
        const slot = Inventory.itemSlot(itemId);
        if (!slot || !variables.inventory.includes(itemId) || !Inventory.canEquip(itemId)) return false;
        variables.equipment[slot] = itemId;
        Inventory.setResult("inventory.equippedResult", { item: Inventory.itemName(itemId) }, "good");
        return true;
    }

    static unequip(slot) {
        const variables = Inventory.ensureState();
        const itemId = variables.equipment[slot];
        if (!itemId || !Inventory.canUnequip(slot)) return false;
        variables.equipment[slot] = null;
        Inventory.setResult("inventory.unequippedResult", { item: Inventory.itemName(itemId) }, "neutral");
        return true;
    }

    static queueReward(itemId, options) {
        const settings = options || {};
        const variables = Inventory.ensureState();
        const reward = {
            id: setup.RNG.id("reward"),
            itemId,
            source: settings.source || "unknown",
            locationKey: Inventory.rewardLocation(settings),
            day: Math.max(1, Number(variables.day) || 1)
        };
        variables.pendingInventoryRewards.push(reward);
        Inventory.setResult("inventory.rewardQueued", {
            item: Inventory.itemName(itemId),
            place: Inventory.locationName(reward.locationKey)
        }, "neutral");
        if (typeof document !== "undefined" && typeof setTimeout === "function") {
            setTimeout(() => Inventory.injectPickupPanel(), 0);
        }
        return reward;
    }

    static grantReward(itemId, options) {
        itemId = setup.Items.RETIRED_ITEM_REPLACEMENTS?.[itemId] || itemId;
        if (setup.Items.isRetired(itemId)) {
            const tokens = setup.Items.retiredValue(itemId);
            if (tokens > 0) setup.Economy.changeTokens(tokens);
            return { added: false, queued: false, converted: true, tokens, itemId };
        }
        const settings = options || {};
        if (Inventory.canAdd(1) && Inventory.addItem(itemId, { silent: true })) {
            if (!settings.silent) Inventory.setResult("inventory.rewardAdded", { item: Inventory.itemName(itemId) }, "good");
            return { added: true, queued: false, itemId };
        }
        const reward = Inventory.queueReward(itemId, settings);
        return { added: false, queued: true, itemId, reward };
    }

    static pendingAt(locationKey) {
        const key = String(locationKey || Inventory.currentLocationKey());
        return Inventory.ensureState().pendingInventoryRewards.filter(reward => reward.locationKey === key);
    }

    static hasPendingAt(locationKey) {
        return Inventory.pendingAt(locationKey).length > 0;
    }

    static claimPendingReward(rewardId, locationKey) {
        const variables = Inventory.ensureState();
        const key = String(locationKey || Inventory.currentLocationKey());
        const index = variables.pendingInventoryRewards.findIndex(reward => reward.id === rewardId && reward.locationKey === key);
        if (index < 0) return false;
        const reward = variables.pendingInventoryRewards[index];
        if (!Inventory.canAdd(1)) {
            Inventory.setResult("inventory.full", { count: Inventory.count(), capacity: Inventory.capacity() }, "bad");
            return false;
        }
        variables.pendingInventoryRewards.splice(index, 1);
        Inventory.addItem(reward.itemId, { silent: true });
        Inventory.setResult("inventory.rewardClaimed", { item: Inventory.itemName(reward.itemId) }, "good");
        return true;
    }

    static renderPickupPanel(container, locationKey, options) {
        const settings = options || {};
        const key = String(locationKey || Inventory.currentLocationKey());
        const rewards = Inventory.pendingAt(key);
        if (!container || rewards.length === 0) return false;

        const section = document.createElement("section");
        section.className = "central-action-group inventory-pickup-group";
        const title = document.createElement("h2");
        title.textContent = setup.t("inventory.pickup.title");
        const description = document.createElement("p");
        description.textContent = setup.t("inventory.pickup.description", { place: Inventory.locationName(key) });
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        rewards.forEach(reward => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "central-action";
            button.textContent = setup.t("inventory.pickup.button", { item: Inventory.itemName(reward.itemId) });
            button.disabled = !Inventory.canAdd(1);
            if (button.disabled) button.title = setup.t("inventory.full", { count: Inventory.count(), capacity: Inventory.capacity() });
            button.addEventListener("click", () => {
                Inventory.claimPendingReward(reward.id, key);
                if (typeof settings.refresh === "function") settings.refresh();
                else if (State.passage) setup.Navigation.refresh(State.passage);
            });
            actions.appendChild(button);
        });
        section.append(title, description, actions);
        container.appendChild(section);
        return true;
    }

    /* DOM builders are kept separate from the screen's composition order. */
    static renderCapacity() {
        const bar = document.createElement("div");
        bar.className = "pilot-capacity-bar";
        const label = document.createElement("strong");
        label.textContent = setup.t("inventory.capacity");
        const count = document.createElement("span");
        count.textContent = setup.t("inventory.capacityValue", { count: Inventory.count(), capacity: Inventory.capacity() });
        const meter = document.createElement("div");
        meter.className = "pilot-capacity-meter";
        meter.setAttribute("role", "meter");
        meter.setAttribute("aria-label", label.textContent);
        meter.setAttribute("aria-valuemin", "0");
        meter.setAttribute("aria-valuemax", String(Math.max(Inventory.count(), Inventory.capacity())));
        meter.setAttribute("aria-valuenow", String(Inventory.count()));
        meter.setAttribute("aria-valuetext", count.textContent);
        const fill = document.createElement("span");
        fill.style.width = `${Math.min(100, 100 * Inventory.count() / Math.max(1, Inventory.capacity()))}%`;
        meter.appendChild(fill);
        bar.append(setup.PilotUI.image("ui/bag"), label, count, meter);
        return bar;
    }

    static renderEquipment(variables, selectEquipment) {
        const equipmentSection = document.createElement("section");
        equipmentSection.className = "inventory-section pilot-panel pilot-equipment";
        const equipmentTitle = document.createElement("h3");
        equipmentTitle.className = "inventory-section-title";
        setup.PilotUI.heading(equipmentTitle, "inventory.equipment", "ui/profile");
        const equipmentGrid = document.createElement("div");
        equipmentGrid.className = "inventory-equipment-grid";
        Inventory.SLOTS.forEach(slot => {
            const row = document.createElement("div");
            row.className = `inventory-equipment-row pilot-slot pilot-slot-${slot}`;
            row.dataset.slot = slot;
            const label = document.createElement("strong");
            label.textContent = setup.t(`inventory.slot.${slot}`);
            const current = document.createElement("span");
            const itemId = variables.equipment[slot];
            current.textContent = itemId ? Inventory.itemName(itemId) : setup.t("inventory.slot.empty");
            const slotIcons = { face: "items/filter_mask", torso: "items/patched_coat", arms: "items/sleeves", hands: "items/gloves", belt: "items/utility_belt", back: "items/backpack", tool: "items/wrench" };
            const select = setup.PilotUI.presentationControl(document.createElement("button"));
            select.type = "button";
            select.className = "pilot-slot-select";
            select.disabled = !itemId;
            select.append(label, itemId ? setup.PilotUI.itemImage(itemId) : setup.PilotUI.image(slotIcons[slot], "pilot-item-icon pilot-empty-slot-icon"), current);
            if (itemId) select.addEventListener("click", () => selectEquipment(slot, itemId));
            row.appendChild(select);
            equipmentGrid.appendChild(row);
        });
        const body = Inventory.renderBody();
        equipmentGrid.appendChild(body);
        equipmentSection.append(equipmentTitle, equipmentGrid);

        return equipmentSection;
    }

    static presentationInjuries() {
        return setup.PlayerState.injuries().filter(w => Number(w.severity) > 0)
            .sort((a, b) => Number(b.severity) - Number(a.severity));
    }

    static renderBody() {
        const body = document.createElement("div");
        body.className = "pilot-health-body";
        body.appendChild(setup.PilotUI.image("ui/paper_doll", "pilot-body-image"));
        const regions = { head: "head", face: "head", eye: "head", arm: "arm", hand: "hand", torso: "torso", leg: "leg", foot: "foot" };
        const grouped = new Map();
        for (const injury of Inventory.presentationInjuries()) {
            const region = regions[injury.bodyPart];
            if (!region) continue;
            if (!grouped.has(region)) grouped.set(region, []);
            grouped.get(region).push(injury);
        }
        for (const [region, injuries] of grouped) {
            const marker = document.createElement("span");
            const severity = setup.Survival.injurySeverityLevel(Math.max(...injuries.map(w => Number(w.severity) || 0)));
            marker.className = `pilot-body-marker pilot-region-${region} injury-${severity}`;
            marker.dataset.region = region;
            marker.title = injuries.map(w => setup.Survival.injuryLabel(w)).join("; ");
            marker.setAttribute("aria-hidden", "true");
            marker.textContent = String(injuries.length);
            body.appendChild(marker);
        }
        return body;
    }

    static renderHealth() {
        const section = document.createElement("section");
        section.className = "inventory-section pilot-panel pilot-health";
        const title = document.createElement("h3");
        title.className = "inventory-section-title";
        setup.PilotUI.heading(title, "pilot.health.title", "ui/heart");
        const state = document.createElement("div");
        state.className = "pilot-health-summary";
        const value = Number(setup.PlayerState.health()) || 0;
        const healthState = setup.Survival.healthStateKey(value);
        const label = document.createElement("strong");
        label.textContent = setup.t(`survival.health.state.${healthState}`);
        const percent = document.createElement("span");
        percent.textContent = `${Math.round(value)} %`;
        const meter = document.createElement("div");
        meter.className = `pilot-health-meter health-${healthState}`;
        meter.setAttribute("aria-hidden", "true");
        const fill = document.createElement("span");
        fill.style.width = `${Math.max(0, Math.min(100, value))}%`;
        meter.appendChild(fill);
        state.append(label, percent, meter);
        section.append(title, state);
        const injuries = Inventory.presentationInjuries();
        const illness = setup.Survival.currentIllness();
        const list = document.createElement("div");
        list.className = "pilot-health-list";
        const addCondition = (name, description, kind = "moderate") => {
            const card = document.createElement("div");
            card.className = `pilot-condition injury-${kind}`;
            const primary = document.createElement("strong");
            primary.textContent = name;
            card.appendChild(primary);
            if (description) {
                const detail = document.createElement("small");
                detail.textContent = description;
                card.appendChild(detail);
            }
            list.appendChild(card);
            return card;
        };
        for (const injury of injuries) {
            const known = ["head", "face", "eye", "arm", "hand", "torso", "leg", "foot"].includes(injury.bodyPart);
            const display = known ? setup.Survival.injuryLabel(injury) : `${setup.t(`survival.injury.type.${injury.type}`)} — ${setup.t("pilot.health.unknownLocation")}`;
            const condition = addCondition(display, setup.Survival.injuryPrognosis(injury), setup.Survival.injurySeverityLevel(injury.severity));
            condition.dataset.injuryId = injury.id;
        }
        if (illness) addCondition(setup.t("survival.illness.sidebarLabel"), setup.t(`survival.illness.type.${illness.type}`));
        const permanent = (setup.CharacterCreation.ensureCharacter().traits || []).filter(id => Object.prototype.hasOwnProperty.call(setup.Survival.ACQUIRED_TRAITS, id));
        if (permanent.length) addCondition(setup.t("pilot.health.permanent"), permanent.map(id => setup.CharacterCreation.label("traits", id)).join(" · "), "serious");
        if (!injuries.length && !illness) {
            const clear = document.createElement("p");
            clear.className = "inventory-empty";
            clear.textContent = setup.t("pilot.health.clear");
            list.appendChild(clear);
        }
        if (injuries.length) {
            const note = document.createElement("small");
            note.className = "pilot-location-note";
            note.textContent = setup.t("pilot.health.locationNote");
            list.appendChild(note);
        }
        const intoxication = Number(setup.PlayerState.intoxication()) || 0;
        if (intoxication > 0) addCondition(setup.t("pilot.health.intoxication"), `${Math.round(intoxication)}/100`);
        if (setup.Drugs?.renderSidebar) setup.Drugs.renderSidebar(list);
        section.appendChild(list);
        return section;
    }

    static presentationCategory(itemId) {
        const item = setup.Items.get(itemId);
        if (item?.consumable || item?.effects?.provision || setup.Drugs?.isDrugItem?.(itemId)) return "consumable";
        if (item?.equippable || Inventory.itemSlot(itemId)) return "equipment";
        return ["material", "resource", "relic", "object"].includes(item?.category) ? item.category : "object";
    }

    static render(container) {
        // The old anchor may be destroyed when a new inventory row is drawn.
        setup.InventoryHintOverlay.hide();
        const variables = Inventory.ensureState();
        const inventory = variables.inventory;
        const renderedItems = inventory.slice();
        const initialSelection = container.dataset.pilotSelected || "";
        const initialScroll = container.querySelector(".pilot-possession-scroll")?.scrollTop || 0;
        container.innerHTML = "";
        const existingClasses = String(container.className || "").split(/\s+/).filter(Boolean);
        if (!existingClasses.includes("inventory-screen")) existingClasses.push("inventory-screen");
        container.className = [...existingClasses.filter(c => c !== "pilot-inventory"), "pilot-inventory"].join(" ");

        const capacity = Inventory.renderCapacity();

        let pendingRewards = null;
        if (variables.pendingInventoryRewards.length > 0) {
            pendingRewards = document.createElement("section");
            pendingRewards.className = "inventory-section pilot-panel pilot-pending";
            const pendingTitle = document.createElement("h3");
            pendingTitle.className = "inventory-section-title";
            setup.PilotUI.heading(pendingTitle, "inventory.pendingRewards", "items/crate");
            const pendingList = document.createElement("div");
            pendingList.className = "inventory-item-list";
            variables.pendingInventoryRewards.forEach(reward => {
                const row = document.createElement("div");
                row.className = "inventory-item-row";
                const hinted = Inventory.hintedName(reward.itemId, setup.t("inventory.pendingRewardAt", {
                    item: Inventory.itemName(reward.itemId),
                    place: Inventory.locationName(reward.locationKey)
                }));
                row.appendChild(hinted.wrapper);
                if (hinted.detail) row.appendChild(hinted.detail);
                pendingList.appendChild(row);
            });
            pendingRewards.append(pendingTitle, pendingList);
        }

        const possessions = document.createElement("section");
        possessions.className = "inventory-section pilot-panel pilot-possessions";
        const possessionsTitle = document.createElement("h3");
        possessionsTitle.className = "inventory-section-title";
        setup.PilotUI.heading(possessionsTitle, "inventory.items", "ui/bag");
        const filters = ["all", "consumable", "equipment", "material", "resource", "object", "relic"];
        const filter = setup.PilotUI.presentationControl(document.createElement("select"));
        filter.className = "pilot-inventory-filter";
        filter.setAttribute("aria-label", setup.t("pilot.filter.label"));
        for (const id of filters) {
            const option = document.createElement("option");
            option.value = id;
            option.textContent = setup.t(`pilot.filter.${id}`);
            filter.appendChild(option);
        }
        filter.value = filters.includes(container.dataset.pilotFilter) ? container.dataset.pilotFilter : "all";
        const header = document.createElement("div");
        header.className = "pilot-possession-heading";
        header.append(possessionsTitle, filter);
        const rows = [];
        const entries = [];
        const filteredEmpty = document.createElement("p");
        filteredEmpty.className = "inventory-empty pilot-filter-empty";
        filteredEmpty.textContent = setup.t("pilot.filter.empty");
        const itemList = document.createElement("div");
        itemList.className = "inventory-item-list";
        const scroll = document.createElement("div");
        scroll.className = "pilot-possession-scroll";
        scroll.append(itemList, filteredEmpty);
        const examination = document.createElement("section");
        examination.className = "pilot-examination";
        const examTitle = document.createElement("h4");
        const examDetails = document.createElement("div");
        examDetails.className = "pilot-exam-details";
        const examActions = document.createElement("div");
        examActions.className = "pilot-exam-actions";
        examination.append(examTitle, examDetails, examActions);
        let selected = null;
        const buttonFor = (label, handler, disabled = false) => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = label;
            button.disabled = Boolean(disabled);
            button.addEventListener("click", handler);
            return button;
        };
        const redraw = () => {
            // Physical indices are meaningful only for the same ordered inventory.
            // Preserve a selected bottle/tool after a non-removing action, but
            // never select another physical copy after a removal or reorder.
            const now = setup.Economy.inventory();
            if (selected?.index !== undefined && (now.length !== renderedItems.length || now.some((id, i) => id !== renderedItems[i]))) {
                delete container.dataset.pilotSelected;
            }
            Inventory.render(container);
        };
        const choose = entry => {
            selected = entry || null;
            container.dataset.pilotSelected = selected?.key || "";
            setup.InventoryHintOverlay.hide();
            for (const e of entries) {
                e.row.classList.toggle("is-selected", e === selected);
                e.select.setAttribute("aria-pressed", String(e === selected));
            }
            examTitle.textContent = selected ? selected.name : setup.t("pilot.selection.title");
            examDetails.replaceChildren();
            examActions.replaceChildren();
            if (selected) {
                const text = document.createElement("p");
                text.textContent = selected.description || setup.t("pilot.selection.noDescription");
                examDetails.appendChild(text);
                for (const line of selected.details) {
                    const detail = document.createElement("small");
                    detail.textContent = line;
                    examDetails.appendChild(detail);
                }
            } else {
                const text = document.createElement("p");
                text.textContent = setup.t("pilot.selection.prompt");
                examDetails.appendChild(text);
            }
            const actions = selected?.actions || [];
            const host = document.createElement("div");
            host.className = "pilot-primary-action";
            if (!actions.length) {
                const placeholder = document.createElement("button");
                placeholder.type = "button";
                placeholder.disabled = true;
                placeholder.textContent = setup.t("pilot.selection.use");
                host.appendChild(placeholder);
            } else {
                const preferred = Math.max(0, actions.findIndex(button => !button.disabled));
                host.appendChild(actions[preferred]);
                if (actions.length > 1) {
                    const selectAction = setup.PilotUI.presentationControl(document.createElement("select"));
                    selectAction.className = "pilot-action-choice";
                    selectAction.setAttribute("aria-label", setup.t("pilot.selection.action"));
                    actions.forEach((action, index) => {
                        const option = document.createElement("option");
                        option.value = String(index);
                        option.textContent = action.textContent;
                        option.disabled = action.disabled;
                        selectAction.appendChild(option);
                    });
                    selectAction.value = String(preferred);
                    selectAction.addEventListener("change", () => host.replaceChildren(actions[Number(selectAction.value)]));
                    examActions.appendChild(selectAction);
                }
            }
            examActions.appendChild(host);
        };
        const addEntry = entry => {
            entry.key = entry.index !== undefined ? `item:${entry.index}` : entry.book ? `book:${entry.book}` : `supply:${entry.supply}`;
            const row = document.createElement("div");
            row.className = "inventory-item-row pilot-item-card";
            row.dataset.category = entry.category;
            if (entry.index !== undefined) row.dataset.index = String(entry.index);
            if (entry.supply) row.dataset.supply = entry.supply;
            if (entry.book) row.dataset.book = entry.book;
            const select = setup.PilotUI.presentationControl(document.createElement("button"));
            select.type = "button";
            select.className = "pilot-item-select";
            select.setAttribute("aria-pressed", "false");
            select.title = entry.description || entry.name;
            const text = document.createElement("span");
            text.className = "pilot-item-text";
            const name = document.createElement("strong");
            name.textContent = entry.name;
            const quantity = document.createElement("small");
            quantity.textContent = `× ${entry.quantity}`;
            text.append(name, quantity);
            for (const line of entry.tileDetails || []) {
                const small = document.createElement("small");
                small.textContent = line;
                text.appendChild(small);
            }
            select.append(entry.image, text);
            select.addEventListener("click", () => choose(entry));
            row.appendChild(select);
            entry.row = row;
            entry.select = select;
            entries.push(entry);
            rows.push(row);
            itemList.appendChild(row);
        };
        const supplies = [
            ["foodRations", "foodRation", "inventory.food", "survival.consume.food", setup.Survival.consumeRation],
            ["rondePortions", "rondePortion", "inventory.ronde", "survival.consume.ronde", setup.Survival.consumeRondePortion],
            ["waterFlasks", "waterFlask", "inventory.water", "survival.consume.water", setup.Survival.drinkFlask]
        ];
        for (const [resource, itemId, label, action, handler] of supplies) {
            const quantity = Math.max(0, Number(variables[resource]) || 0);
            if (!quantity) continue;
            const consume = buttonFor(setup.t(action), () => {
                variables.inventoryResult = null;
                const consumed = handler();
                if (consumed && setup.ActionResults && typeof setup.ActionResults.note === "function") {
                    const result = setup.Survival.ensure().lastConsumptionResult;
                    if (result && result.key) setup.ActionResults.note(result, "Survival");
                }
                redraw();
            });
            addEntry({ supply: resource, name: setup.t(label), category: "consumable", quantity,
                image: setup.PilotUI.itemImage(itemId), description: setup.Items.description(itemId), details: [], actions: [consume] });
        }
        // Tokens remain a non-load-bearing balance, not a physical inventory item.
        addEntry({ supply: "money", name: setup.t("inventory.money"), category: "resource", quantity: Number(variables.money) || 0,
            image: setup.PilotUI.image("items/tokens", "pilot-item-icon"), description: setup.t("pilot.selection.tokens"), details: [], actions: [] });
        inventory.forEach((itemId, index) => {
            const details = [], tileDetails = [], actions = [];
            if (setup.OldWorldRelics?.definition?.(itemId)) {
                const charges = setup.OldWorldRelics.charges?.(itemId) ?? null;
                details.push(setup.t(setup.OldWorldRelics.inventoryDescriptionKey(itemId), { charges: charges === null ? "—" : charges }));
                const actionId = setup.OldWorldRelics.inventoryAction?.(itemId);
                if (actionId) actions.push(buttonFor(setup.t(`relic.utility.action.${actionId}`, { charges: charges === null ? "—" : charges }), () => {
                    setup.Economy.set("inventoryResult", null);
                    setup.OldWorldRelics.performInventoryAction(itemId);
                    redraw();
                }));
            }
            if (setup.Items.get(itemId)?.effects?.provision) {
                actions.push(buttonFor(setup.t("inventory.provision.use"), () => { Inventory.consumeProvision(itemId, index); redraw(); }));
            }
            if (setup.SpiritBottles.isBottle(itemId)) {
                const portions = setup.SpiritBottles.portionsAt(index);
                const label = setup.t(portions === 10 ? "inventory.spirit.sealed" : "inventory.spirit.opened", { remaining: portions, total: 10 });
                details.push(label); tileDetails.push(label);
            }
            if (setup.Drugs?.isDrugItem?.(itemId)) {
                const lotIndex = setup.Drugs.drugOrdinalForInventoryIndex?.(index) ?? 0;
                const lot = setup.Drugs.inventoryLot?.(index);
                const shown = setup.Drugs.displayedQuality ? setup.Drugs.displayedQuality(lot) : lot?.quality;
                const label = setup.t("drugs.inventory.quality", { quality: setup.t(`drugs.quality.${setup.Drugs.normalizeQuality(shown)}`) });
                details.push(label); tileDetails.push(label);
                const note = setup.Drugs.inventoryLotNote ? setup.Drugs.inventoryLotNote(lot) : null;
                if (note) { details.push(note); tileDetails.push(note); }
                actions.push(buttonFor(setup.t("drugs.consume.action"), () => { setup.Drugs.consumeMyceliumWater({ lotIndex }); redraw(); }));
            }
            const slot = Inventory.itemSlot(itemId);
            const equipped = slot && Inventory.equippedIndex(itemId) === index;
            if (slot) {
                const label = equipped ? setup.t("inventory.equipped") : setup.t(`inventory.slot.${slot}`);
                details.push(label); if (equipped) tileDetails.push(label);
                const allowed = equipped ? Inventory.canUnequip(slot, { silent: true }) : Inventory.canEquip(itemId, { silent: true });
                const action = buttonFor(setup.t(equipped ? "inventory.unequip" : "inventory.equip"), () => {
                    if (equipped) Inventory.unequip(slot); else Inventory.equip(itemId);
                    redraw();
                }, !allowed);
                if (!allowed) action.title = setup.t("inventory.containerRequired");
                actions.push(action);
            }
            if (setup.StoryObjects?.isToken?.(itemId)) {
                const host = document.createElement("div");
                setup.StoryObjects.renderInInventory(host, itemId, redraw);
                actions.push(...Array.from(host.children));
            }
            addEntry({ index, itemId, equipped, name: Inventory.itemName(itemId), category: Inventory.presentationCategory(itemId), quantity: 1,
                image: setup.PilotUI.itemImage(itemId), description: setup.Items.description(itemId), details, tileDetails, actions });
        });
        // Owned books are separate persistent records; reuse their existing reading
        // controls and durations rather than creating duplicate physical objects.
        if (setup.Learning?.renderOwnedBooks && setup.Learning?.ownedBookIds) {
            const ids = setup.Learning.ownedBookIds();
            if (ids.length) {
                const host = document.createElement("div");
                setup.Learning.renderOwnedBooks(host, { inventory: true, refresh: redraw, onCard: book => {
                    addEntry({ book: book.id, name: book.name, category: "object", quantity: 1,
                        image: setup.PilotUI.image("ui/journal", "pilot-item-icon"), description: book.description, details: book.details, actions: book.actions });
                }});
            }
        }
        const applyFilter = () => {
            container.dataset.pilotFilter = filter.value;
            for (const row of rows) row.hidden = filter.value !== "all" && row.dataset.category !== filter.value;
            filteredEmpty.hidden = rows.some(row => !row.hidden);
            if (selected?.row.hidden) choose(null);
            else setup.InventoryHintOverlay.hide();
        };
        filter.addEventListener("change", applyFilter);
        applyFilter();
        choose(entries.find(e => e.key === initialSelection && !e.row.hidden) || null);
        possessions.append(header, scroll, examination);
        const equipmentSection = Inventory.renderEquipment(variables, (slot, itemId) => {
            const entry = entries.find(e => e.itemId === itemId && e.equipped);
            if (!entry) return;
            if (entry.row.hidden) { filter.value = "all"; applyFilter(); }
            choose(entry);
            examination.scrollIntoView({ block: "nearest", behavior: "auto" });
        });
        const healthSection = Inventory.renderHealth();
        const side = document.createElement("aside");
        side.className = "pilot-inventory-side";
        side.append(equipmentSection, healthSection);
        const jumps = document.createElement("div");
        jumps.className = "pilot-section-jumps";
        for (const [key, destination] of [["inventory.items", possessions], ["pilot.selection.title", examination], ["inventory.equipment", equipmentSection], ["pilot.health.title", healthSection]]) {
            const jump = setup.PilotUI.presentationControl(document.createElement("button"));
            jump.type = "button";
            jump.textContent = setup.t(key);
            jump.addEventListener("click", () => destination.scrollIntoView({ block: "start", behavior: "auto" }));
            jumps.appendChild(jump);
        }
        container.append(capacity, jumps, possessions, side);
        if (pendingRewards) container.appendChild(pendingRewards);
        scroll.scrollTop = initialScroll;

        // v0.3.26: never render remembered action feedback inside the inventory.
        // A fresh consumption appears in the shared action-result modal; an
        // older save's lastConsumptionResult is historical display state, not
        // a notice to repeat every time the player opens Possessions.

    }
};

setup.Inventory.injectPickupPanel = function () {
    const location = setup.Inventory.currentLocationKey();
    const hasPending = setup.Inventory.hasPendingAt(location);
    const hasStoryGround = setup.StoryObjects && setup.StoryObjects.groundAt(location).length > 0;
    if (!hasPending && !hasStoryGround) return false;
    const host = document.querySelector("#passages .central-square-panel")
        || document.querySelector("#passages .bastion-location-screen")
        || document.querySelector("#passages .passage");
    if (!host) return false;
    let rendered = false;
    if (hasPending && !document.querySelector(".inventory-pickup-group")) {
        rendered = setup.Inventory.renderPickupPanel(host, location, {
            refresh: () => { if (State.passage) setup.Navigation.refresh(State.passage); }
        }) || rendered;
    }
    if (hasStoryGround && !document.querySelector(".story-object-ground")) {
        rendered = setup.StoryObjects.renderGround(host, location) || rendered;
    }
    return rendered;
};

setup.GameModal = setup.GameModal || {};
setup.GameModal.openInventory = function () {
    setup.GameModal.open(setup.t("inventory.title"), content => setup.Inventory.render(content), "inventory-modal");
};

$(document).on(":passagedisplay.inventory-pickups", () => {
    setTimeout(setup.Inventory.injectPickupPanel, 0);
});
