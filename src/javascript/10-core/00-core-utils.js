"use strict";

/*
 * SOUPIR: The Bastion
 * Small dependency-free helpers shared by the gameplay systems.
 * Keeping these operations here prevents each module from maintaining its
 * own subtly different randomisation, clamping and interpolation code.
 */


/* Stable v3 SugarCube payload id. Internal schema revisions may be migrated
 * without changing that id; truly unknown/pre-v3 formats remain rejected.
 * Do not silently reinterpret a v2 snapshot without an authentic schema. */
setup.SAVE_FORMAT = Object.freeze({
    id: "soupir-the-bastion-save-v3",
    /* SugarCube 2.30 stores the ACTIVE session using the story slug, not
       Config.saves.id (which belongs to manual save slots). In real Chrome
       this is soupir-the-bastion.state, even for current v3 campaigns. */
    sessionStateKey: "soupir-the-bastion.state",
    /* In SugarCube 2.30, the native persistent SimpleStore is constructed
       with Story.domId, NOT Config.saves.id. Its physical localStorage key is
       <story-slug>.saves, while each slot payload has our v3 id/marker.
       Retain that physical store and reject legacy slots individually. */
    manualStoreKey: "soupir-the-bastion.saves",
    marker: "SOUPIR_THE_BASTION_SAVE_V3",
    version: 3,
    schemaRevision: 2
});
/* The current Story.domId is still "soupir-the-bastion". Never retire that
 * bare slug: SugarCube settings, its physical save container, current session,
 * and the independent 18+ choice all use it. Restrict cleanup to explicitly
 * versioned obsolete namespaces; slot payload ids are checked separately. */
setup.SAVE_FORMAT_RETIRED_IDS = Object.freeze([
    "soupir-the-bastion-save-v2",
    "soupir-the-bastion-v0-0",
    "soupir-the-bastion-v0-1"
]);

/* SugarCube 2.30 keeps two different objects: the active moment and the
 * history snapshot. Modal mutations change only the active one until another
 * moment is created. This helper commits a snapshot WITHOUT rerendering the
 * passage or executing its story macros again. */
setup.SaveSystem = setup.SaveSystem || {};
setup.SaveSystem.commitActiveState = function () {
    if (typeof State === "undefined" || !State.passage || typeof State.create !== "function"
        || !State.size || typeof Config === "undefined" || !Config.history) return false;
    if (!setup.StateAccess || typeof setup.StateAccess.commitActiveMoment !== "function") return false;
    setup.StateAccess.commitActiveMoment(State.passage);
    return true;
};

setup.SaveSystem.incompatibleMessage = function () {
    const language = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
    return ({
        en: "This save belongs to an older, incompatible version of SOUPIR: The Bastion",
        fr: "Cette sauvegarde appartient à une ancienne version incompatible de SOUPIR: The Bastion",
        es: "Esta partida pertenece a una versión anterior e incompatible de SOUPIR: The Bastion",
        hu: "Ez a mentés a SOUPIR: The Bastion egy régebbi, nem kompatibilis verziójához tartozik"
    })[language] || "This save belongs to an older, incompatible version of SOUPIR: The Bastion";
};

/* Older v3 saves contain redundant, deterministic appearance-rating tables.
 * Compact on real save/import and restored-session boundaries, without
 * changing SAVE_FORMAT or rejecting historical story state. */
setup.SaveSystem.compactNPCPreferences = function (variables) {
    if (!variables || !setup.NPC || typeof setup.NPC.compactAppearancePreferences !== "function") return 0;
    return setup.NPC.compactAppearancePreferences(variables.npcPopulation);
};

/* E12: explicit *within-v3* migration for saves made before schema revision
 * stamps existed. Each step must be monotonic, idempotent and data-preserving.
 * v2 is NOT assumed to have the v3 layout and remains unsupported. */
setup.SaveSystem.SCHEMA_MIGRATIONS = Object.freeze({
    1(variables) {
        // E7 introduced the durable factual archive. Existing witness/rumour
        // records must survive; already lost facts cannot be reconstructed.
        const ledger = variables.eventLedger;
        if (ledger && typeof ledger === "object" && !Array.isArray(ledger)
            && (!ledger.archive || typeof ledger.archive !== "object" || Array.isArray(ledger.archive))) {
            ledger.archive = {};
        }
        // Illness counters and compressed NPC ratings are migrated lazily by
        // their owning domains. Do not reset those records here.
    }
});
setup.SaveSystem.migrateSave = function (save) {
    if (!save || !save.state || !Array.isArray(save.state.history)) return false;
    const revision = save.bastionSchemaRevision == null ? 1 : Number(save.bastionSchemaRevision);
    if (!Number.isSafeInteger(revision) || revision < 1 || revision > setup.SAVE_FORMAT.schemaRevision) {
        throw new Error("Unsupported Bastion save schema revision: " + String(save.bastionSchemaRevision));
    }
    // First validate ALL moments; never partially upgrade a mismatched format.
    for (const moment of save.state.history) {
        if (!moment || !moment.variables || typeof moment.variables !== "object" || Array.isArray(moment.variables)) {
            throw new Error("Invalid Bastion save state history");
        }
        const version = moment.variables.saveFormatVersion;
        if (version !== undefined && Number(version) !== setup.SAVE_FORMAT.version) {
            throw new Error(setup.SaveSystem.incompatibleMessage());
        }
    }
    for (let step = revision; step < setup.SAVE_FORMAT.schemaRevision; step += 1) {
        const migrate = setup.SaveSystem.SCHEMA_MIGRATIONS[step];
        if (typeof migrate !== "function") throw new Error("Missing Bastion migration step " + step);
        for (const moment of save.state.history) migrate(moment.variables);
    }
    save.bastionSchemaRevision = setup.SAVE_FORMAT.schemaRevision;
    for (const moment of save.state.history) setup.SaveSystem.settlePlayerSex(moment.variables.character);
    return revision !== setup.SAVE_FORMAT.schemaRevision;
};

/* v0.3.94: the player is a woman or a man. A character created earlier with
   the intersex option becomes one or the other: the first name decides when
   it is a woman's or a man's name, otherwise a stable roll on the name. */
setup.SaveSystem.PLAYER_SEX_BY_NAME = Object.freeze({
    female: ["Ada", "Alina", "Anja", "Clara", "Dara", "Elena", "Irena", "Jana", "Klara", "Lina", "Mara",
        "Mila", "Nadia", "Nika", "Petra", "Rina", "Sara", "Tessa", "Vera", "Zora", "Ira", "Noa", "Mika"],
    male: ["Adrian", "Anton", "Boris", "Darin", "Elias", "Ivan", "Jaro", "Leon", "Luka", "Marek", "Milan",
        "Niko", "Oren", "Pavel", "Rian", "Samo", "Tomas", "Viktor", "Yuri", "Zoran", "Kai", "Ren", "Eren", "Sol"]
});
setup.SaveSystem.settlePlayerSex = function (character) {
    if (!character || typeof character !== "object" || !character.sex) return false;
    if (character.sex === "female" || character.sex === "male") return false;
    const name = String(character.name || "");
    const lists = setup.SaveSystem.PLAYER_SEX_BY_NAME;
    let hash = 0;
    for (const letter of name) hash = (hash * 31 + letter.charCodeAt(0)) >>> 0;
    character.sex = lists.female.includes(name) ? "female" : lists.male.includes(name) ? "male"
        : (hash % 2 ? "male" : "female");
    return true;
};
if (typeof $ === "function") {
    /* A restored browser session skips Config.saves.onLoad on SugarCube 2.30. */
    $(document).on(":passagestart", () => {
        const root = setup.StateAccess && setup.StateAccess.root ? setup.StateAccess.root() : null;
        if (root) setup.SaveSystem.settlePlayerSex(root.character);
    });
}

setup.SaveSystem.configure = function () {
    if (typeof Config === "undefined" || !Config.saves) return;

    Config.saves.id = setup.SAVE_FORMAT.id;
    Config.saves.version = setup.SAVE_FORMAT.version;

    Config.saves.onSave = function (save) {
        /* A manual save may happen while a legacy resident is still loaded. */
        if (setup.StateAccess) setup.SaveSystem.compactNPCPreferences(setup.StateAccess.root());
        /* 2.30 marshals State.history, not live live story variables. A save made
         * while a conversation/inventory modal is open must include the
         * choices already made inside it, even before modal closure. */
        /* 2.30 offers only Config.saves.onSave. Trim the CURRENT records before
           taking the snapshot; Save.onSave.add does not exist in this engine. */
        if (setup.BetaTelemetry && typeof setup.BetaTelemetry.beforeSave === "function") {
            setup.BetaTelemetry.beforeSave();
        }
        if (setup.Journal && typeof setup.Journal.trimCurrentState === "function") {
            setup.Journal.trimCurrentState();
        }
        if (setup.Chronicle && typeof setup.Chronicle.ensure === "function") {
            const journal = setup.Chronicle.ensure();
            if (journal && Array.isArray(journal.entries) && journal.entries.length > setup.Chronicle.LIMIT) {
                journal.entries.splice(0, journal.entries.length - setup.Chronicle.LIMIT);
            }
        }
        if (save && save.state && Array.isArray(save.state.history)
            && setup.StateAccess && typeof setup.StateAccess.snapshotForSave === "function") {
            const index = Number(save.state.index);
            const moment = save.state.history[index];
            if (moment) moment.variables = setup.StateAccess.snapshotForSave();
            save.state.history.forEach(entry => {
                if (!entry || !entry.variables) return;
                setup.SaveSystem.compactNPCPreferences(entry.variables);
                if (setup.Journal && typeof setup.Journal.trimVariables === "function") setup.Journal.trimVariables(entry.variables);
                if (setup.Chronicle && typeof setup.Chronicle.trimVariables === "function") setup.Chronicle.trimVariables(entry.variables);
            });
        }
        save.bastionSaveFormat = setup.SAVE_FORMAT.marker;
        save.bastionSaveFormatVersion = setup.SAVE_FORMAT.version;
        save.bastionGameVersion = setup.GAME_VERSION;
        save.bastionSchemaRevision = setup.SAVE_FORMAT.schemaRevision;
        if (setup.SaveSystem.Durable && typeof setup.SaveSystem.Durable.nextSequence === "function") {
            save.bastionWriteSequence = setup.SaveSystem.Durable.nextSequence();
            if (typeof setup.SaveSystem.Durable.noteSave === "function")
                setup.SaveSystem.Durable.noteSave(save);
        }
        /* SugarCube writes the SimpleStore AFTER onSave returns. A deferred
           post-write capture backs up the actual current slots, never the
           stale content that was present before this save. */
        if (setup.SaveSystem.Durable) setup.SaveSystem.Durable.scheduleBackup();
    };

    Config.saves.onLoad = function (save) {
        if (setup.AgeGate && typeof setup.AgeGate.requiresConfirmation === "function"
            && setup.AgeGate.requiresConfirmation() && typeof localStorage !== "undefined") {
            throw new Error("Adult confirmation is required before loading this campaign.");
        }
        const validMarker = save && save.bastionSaveFormat === setup.SAVE_FORMAT.marker;
        const validVersion = save && Number(save.bastionSaveFormatVersion) === setup.SAVE_FORMAT.version;
        if (!validMarker || !validVersion) throw new Error(setup.SaveSystem.incompatibleMessage());
        setup.SaveSystem.migrateSave(save);
        /* The beta journal belongs to the campaign state, not browser-local storage. */
        /* SugarCube 2.30 has already decoded the delta history here. Only
         * exact generated v3 preferences are stripped; all other fields stay. */
        if (save && save.state && Array.isArray(save.state.history)) {
            save.state.history.forEach(moment => {
                if (moment && moment.variables) setup.SaveSystem.compactNPCPreferences(moment.variables);
            });
        }
    };
};

setup.SaveSystem.removeRetiredStorageKeys = function () {
    let removed = 0;
    const stores = [];
    if (typeof localStorage !== "undefined") stores.push(localStorage);
    if (typeof sessionStorage !== "undefined") stores.push(sessionStorage);
    stores.forEach(store => {
        try {
            const keys = [];
            for (let index = 0; index < store.length; index += 1) keys.push(store.key(index));
            keys.filter(Boolean).forEach(key => {
                const storageKey = String(key);
                const belongsTo = id => storageKey === id || storageKey.startsWith(`${id}.`) || storageKey.startsWith(`sugarcube:${id}:`);
                /* SugarCube 2.30 has TWO active keys under the unchanged Story.domId:
                   <slug>.state (sessionStorage) and <slug>.saves (localStorage).
                   Config.saves.id names the payload, not the physical store.
                   Deleting either at :passagestart loses current v3 progress.
                   Old entries inside <slug>.saves are pruned via Save.slots
                   and Save.autosave below, after preserving the container. */
                const isSugarCubeStore = storageKey === setup.SAVE_FORMAT.sessionStateKey
                    || storageKey === setup.SAVE_FORMAT.manualStoreKey;
                const isCurrent = belongsTo(setup.SAVE_FORMAT.id) || isSugarCubeStore;
                const isRetired = setup.SAVE_FORMAT_RETIRED_IDS.some(id => belongsTo(id)) && !isCurrent;
                if (isRetired) {
                    store.removeItem(key);
                    removed += 1;
                }
            });
        } catch (error) {
            /* Browser privacy modes may expose storage but deny enumeration. */
        }
    });
    return removed;
};

setup.SaveSystem.removeIncompatibleBrowserSaves = function () {
    let removed = setup.SaveSystem.removeRetiredStorageKeys();
    if (typeof Save === "undefined") return removed;

    if (Save.autosave && typeof Save.autosave.has === "function" && Save.autosave.has()) {
        const autosave = typeof Save.autosave.get === "function" ? Save.autosave.get() : null;
        if (!autosave || autosave.id !== setup.SAVE_FORMAT.id) {
            if (typeof Save.autosave.delete === "function" && Save.autosave.delete()) removed += 1;
        }
    }

    if (Save.slots && Number.isFinite(Number(Save.slots.length))) {
        for (let index = Number(Save.slots.length) - 1; index >= 0; index -= 1) {
            if (typeof Save.slots.has !== "function" || !Save.slots.has(index)) continue;
            const slot = typeof Save.slots.get === "function" ? Save.slots.get(index) : null;
            if (!slot || slot.id !== setup.SAVE_FORMAT.id) {
                if (typeof Save.slots.delete === "function" && Save.slots.delete(index)) removed += 1;
            }
        }
    }

    return removed;
};

setup.SaveSystem.assertCurrentState = function () {
    const version = Number(setup.WorldState.get("saveFormatVersion", 0));
    if (version !== setup.SAVE_FORMAT.version) {
        throw new Error(`Unsupported save format ${version || "unknown"}; expected ${setup.SAVE_FORMAT.version}`);
    }
    /* Current saves always use the fifteen-minute gameplay grid. Unknown
       format versions are rejected; known v3 revisions migrate on load. */
    if (setup.WorldState && typeof setup.WorldState.alignClockToTimeGrid === "function") {
        setup.WorldState.alignClockToTimeGrid(15);
    }
    /* This also handles v205 browser-session restores, which bypass onLoad. */
    setup.SaveSystem.compactNPCPreferences(setup.StateAccess.root());
    return true;
};

setup.SaveSystem.configure();
if (typeof $ === "function") {
    /* :storyready was introduced after 2.30. Use the first passage-start event
       from the actual shipped engine instead. */
    $(document).one(":passagestart", setup.SaveSystem.removeIncompatibleBrowserSaves);
    $(document).on(":passagestart", setup.SaveSystem.assertCurrentState);
}

setup.Utils = setup.Utils || {};
/* Fail-closed age policy: missing/NaN age, explicit isMinor flag and
 * deceased actors are not eligible for adult-only activities. */
setup.Utils.isAdult = function (person) {
    if (!person || person.isMinor === true || person.alive === false) return false;
    const age = Number(person.age);
    return Number.isFinite(age) && age >= 18;
};
/* Do not call CharacterCreation.ensureCharacter here: it clamps corrupted ages
 * to 18 and would thereby authorize an adult scene in the same click. An
 * imported or edited save must be checked against the unmodified raw age. */
setup.Utils.isAdultPlayer = function () {
    const character = setup.PlayerState && typeof setup.PlayerState.character === "function"
        ? setup.PlayerState.character() : null;
    if (!character || character.isMinor === true) return false;
    const age = Number(character.age);
    return Number.isFinite(age) && age >= 18;
};

setup.Utils._randomChannel = null;

setup.Utils.withRandomChannel = function (channel, callback) {
    const previous = setup.Utils._randomChannel;
    setup.Utils._randomChannel = String(channel || "utils-random-int");
    try {
        return callback();
    } finally {
        setup.Utils._randomChannel = previous;
    }
};

setup.Utils.randomInt = function (minimum, maximum) {
    const min = Math.ceil(Number(minimum));
    const max = Math.floor(Number(maximum));

    if (!Number.isFinite(min) || !Number.isFinite(max)) {
        return 0;
    }
    if (max <= min) {
        return min;
    }
    return setup.RNG.int(min, max, setup.Utils._randomChannel || "utils-random-int");
};

setup.Utils.pick = function (values) {
    if (!Array.isArray(values) || values.length === 0) {
        return null;
    }
    return values[setup.Utils.randomInt(0, values.length - 1)];
};

setup.Utils.shuffle = function (values) {
    const result = Array.isArray(values) ? values.slice() : [];
    for (let index = result.length - 1; index > 0; index -= 1) {
        const other = setup.Utils.randomInt(0, index);
        [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
};

setup.Utils.clamp = function (value, minimum, maximum) {
    const numericValue = Number(value) || 0;
    return Math.max(Number(minimum), Math.min(Number(maximum), numericValue));
};

setup.Utils.interpolate = function (text, values) {
    return String(text || "").replace(/\{([^}]+)\}/g, (match, key) => (
        values && Object.prototype.hasOwnProperty.call(values, key)
            ? String(values[key])
            : match
    ));
};

setup.Utils.stringHash = function (value) {
    return String(value || "").split("").reduce((hash, character) => (
        ((hash * 31) + character.charCodeAt(0)) >>> 0
    ), 17);
};

setup.Utils.deepClone = function (value) {
    if (value === undefined || value === null || typeof value !== "object") return value;
    return JSON.parse(JSON.stringify(value));
};

setup.Utils.ensureDefaults = function (target, defaults) {
    const object = target && typeof target === "object" && !Array.isArray(target) ? target : {};
    Object.keys(defaults || {}).forEach(key => {
        if (object[key] === undefined) object[key] = setup.Utils.deepClone(defaults[key]);
    });
    return object;
};

