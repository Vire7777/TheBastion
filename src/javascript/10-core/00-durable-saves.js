"use strict";

/* Optional Android/WebView backup and low-frequency autosaves.
 * SugarCube 2.30 persists manual slots in localStorage, but a WebView may
 * terminate before its disk journal is durable. A second, independently
 * committed IndexedDB copy protects the latest *completed* Save transaction.
 * No code can guarantee survival of an instantaneous SIGKILL on every device.
 * Recovery never silently overwrites an existing SugarCube slot container. */
setup.SaveSystem.Durable = setup.SaveSystem.Durable || {};
setup.SaveSystem.Durable.DB_NAME = "soupir-the-bastion-backups-v1";
setup.SaveSystem.Durable.STORE_NAME = "records";
setup.SaveSystem.Durable.ENTRY_KEY = "v3-slots";
setup.SaveSystem.Durable._queued = Promise.resolve(false);
setup.SaveSystem.Durable._timer = null;
setup.SaveSystem.Durable._lastHash = null;
setup.SaveSystem.Durable._recoveryOffered = false;
setup.SaveSystem.Durable._lastCheckpoint = null;
setup.SaveSystem.Durable.DELETION_KEY = "soupir-the-bastion.saves-deletion-v1";
setup.SaveSystem.Durable.DISMISSAL_KEY = "soupir-the-bastion.recovery-dismissed-v1";
setup.SaveSystem.Durable._sequence = 0;
setup.SaveSystem.Durable._recoveryPending = false;
setup.SaveSystem.Durable._cached = null;
setup.SaveSystem.Durable._pendingTarget = null;
setup.SaveSystem.Durable._pendingWrite = null;
setup.SaveSystem.Durable._explicitSaveAfterDeletion = false;
setup.SaveSystem.Durable.DELETION_INTENTS_KEY = "v3-deletion-intents";
setup.SaveSystem.Durable._deleteReplay = null;

/* The current save payload and its SimpleStore date are written together.
 * A monotonic microsecond-scale token (inside the payload, not in a separate
 * localStorage key) lets a backup of an overwritten slot be compared to the
 * old slot that a WebView may restore after a hard process kill. */
setup.SaveSystem.Durable.nextSequence = function () {
    const durable = setup.SaveSystem.Durable;
    const tick = Date.now() * 1000;
    durable._sequence = Math.max(tick, durable._sequence + 1);
    return durable._sequence;
};

setup.SaveSystem.Durable.summarize = function () {
    if (typeof Save === "undefined" || !Save.slots) return null;
    const describe = save => save && typeof save === "object" ? {
        id: String(save.id || ""), date: Number(save.date) || 0,
        sequence: Number(save.bastionWriteSequence) || 0
    } : null;
    const slots = [];
    try {
        for (let index = 0; index < Math.min(32, Number(Save.slots.length) || 0); index += 1) {
            slots.push(describe(Save.slots.get(index)));
        }
        const autosave = Save.autosave && typeof Save.autosave.get === "function"
            ? describe(Save.autosave.get()) : null;
        return { slots, autosave };
    } catch (_) { return null; }
};

/* Only the single slot being written changes.  Reading the other slots
 * through Save.slots.get() decompresses each whole SugarCube game and must
 * never be on the every-autosave hot path.  The old backup already contains
 * the preceding metadata, so the changed slot alone is sufficient. */
setup.SaveSystem.Durable.noteSave = function (save) {
    const durable = setup.SaveSystem.Durable;
    const target = durable._pendingTarget;
    let before = null;
    try { before = localStorage.getItem(setup.SAVE_FORMAT.manualStoreKey); } catch (_) {}
    durable._pendingWrite = {
        before, target,
        value: save && typeof save === "object" ? {
            id: String(save.id || ""), date: Number(save.date) || 0,
            sequence: Number(save.bastionWriteSequence) || 0
        } : null
    };
    durable._pendingTarget = null;
    if (durable.deletedLocally() && target && target.type === "slot") {
        durable._explicitSaveAfterDeletion = true;
    }
};
setup.SaveSystem.Durable.snapshotAfterWrite = async function (raw) {
    const durable = setup.SaveSystem.Durable;
    const write = durable._pendingWrite;
    if (write && write.target && write.value) {
        let preceding = durable._cached && durable._cached.raw === write.before
            ? durable._cached.summary : null;
        if (!preceding) {
            const previous = await durable.latest();
            if (previous && previous.raw === write.before && previous.summary)
                preceding = previous.summary;
        }
        if (!preceding && write.before === null) {
            preceding = { slots: Array(Math.min(32, Number(Save.slots.length) || 0)).fill(null), autosave: null };
        }
        if (preceding) {
            const summary = { slots: (preceding.slots || []).slice(), autosave: preceding.autosave || null };
            if (write.target.type === "autosave") summary.autosave = write.value;
            else if (write.target.type === "slot" && Number.isInteger(write.target.index)
                && write.target.index >= 0 && write.target.index < summary.slots.length)
                summary.slots[write.target.index] = write.value;
            else return durable.summarize();
            return summary;
        }
    }
    // A legacy or programmatic write without a known target requires a
    // one-time full summary. Ordinary writes thereafter reuse cached metadata.
    return durable.summarize();
};

setup.SaveSystem.Durable.deletedLocally = function () {
    try { return typeof localStorage !== "undefined"
        && localStorage.getItem(setup.SaveSystem.Durable.DELETION_KEY) !== null; }
    catch (_) { return false; }
};

/* A durable deletion marker is written BEFORE SugarCube's unmodifiable,
 * frozen Save.clear / Save.slots.delete callbacks run.  If the WebView dies
 * before IndexedDB catches up, a stale backup must not resurrect deleted
 * games.  The marker is cleared only after a subsequent complete backup. */
setup.SaveSystem.Durable.deletionJournal = function () {
    try {
        const raw = localStorage.getItem(setup.SaveSystem.Durable.DELETION_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed && parsed.version === 2 ? parsed : { version: 1 };
    } catch (_) { return { version: 1 }; }
};
setup.SaveSystem.Durable.markDeletion = function (buttonId = "saves-clear") {
    const durable = setup.SaveSystem.Durable;
    try {
        const raw = localStorage.getItem(setup.SAVE_FORMAT.manualStoreKey);
        const match = /^saves-delete-(\d+)$/.exec(String(buttonId));
        let slot = null;
        if (match && typeof Save !== "undefined" && Save.slots && typeof Save.slots.get === "function") {
            try {
                const saved = Save.slots.get(Number(match[1]));
                if (saved) slot = { id: String(saved.id || ""), date: Number(saved.date) || 0,
                    sequence: Number(saved.bastionWriteSequence) || 0 };
            } catch (_) {}
        }
        localStorage.setItem(durable.DELETION_KEY, JSON.stringify({
            version: 2, action: match ? "slot" : "clear",
            index: match ? Number(match[1]) : null,
            beforeHash: typeof raw === "string" ? durable.checksum(raw) : null,
            slot
        }));
        durable._lastHash = null;
        durable._pendingWrite = null;
        durable._cached = null;
        durable._explicitSaveAfterDeletion = false;
        return true;
    } catch (_) { return false; }
};
/* A deleted slot may reappear if an OS rollback restores the *old* store
 * after a hard kill.  The separate deletion intent survives that rollback.
 * Only undo the exact pre-deletion store; never erase later intentional saves. */
/* The deletion journal also lives in IndexedDB independently of the backup.
 * We commit the intent BEFORE triggering SugarCube's native deletion. If a
 * browser rolls back localStorage after a hard shutdown, the old slot cannot
 * silently come back from either store. */
setup.SaveSystem.Durable.readDeletionIntents = async function () {
    const durable = setup.SaveSystem.Durable, db = await durable.open();
    if (!db) return [];
    return new Promise(resolve => {
        let settled = false;
        const finish = value => {
            if (settled) return;
            settled = true;
            try { db.close(); } catch (_) {}
            resolve(value);
        };
        try {
            const transaction = db.transaction(durable.STORE_NAME, "readonly");
            const request = transaction.objectStore(durable.STORE_NAME).get(durable.DELETION_INTENTS_KEY);
            request.onsuccess = () => finish(Array.isArray(request.result?.intents) ? request.result.intents : []);
            request.onerror = () => finish([]);
            transaction.onerror = () => finish([]);
        } catch (_) { finish([]); }
    });
};
setup.SaveSystem.Durable.persistDeletionIntent = async function () {
    const durable = setup.SaveSystem.Durable;
    const intent = durable.deletionJournal();
    if (!intent || intent.version !== 2) return false;
    const prior = await durable.readDeletionIntents();
    const next = prior.filter(x => !(x.action === intent.action && x.index === intent.index));
    next.push({ ...intent, stampedAt: Date.now() });
    return durable.writeRecord({ version: 1, intents: next.slice(-32) }, durable.DELETION_INTENTS_KEY);
};
setup.SaveSystem.Durable.reconcileDeletionDurably = async function () {
    const durable = setup.SaveSystem.Durable;
    const intents = await durable.readDeletionIntents();
    const local = durable.deletionJournal();
    if (local?.version === 2 && !intents.some(x => x.action === local.action && x.index === local.index
        && x.beforeHash === local.beforeHash)) intents.push(local);
    if (typeof Save === "undefined" || !Save.slots) return false;
    let removed = false;
    for (const intent of intents) {
        if (!intent || !intent.beforeHash) continue;
        let raw;
        try { raw = localStorage.getItem(setup.SAVE_FORMAT.manualStoreKey); } catch (_) { continue; }
        if (!raw) continue;
        const exactRollback = durable.checksum(raw) === intent.beforeHash;
        if (intent.action === "clear") {
            if (exactRollback && typeof Save.clear === "function") {
                removed = Boolean(Save.clear()) || removed;
            }
            continue;
        }
        if (intent.action !== "slot" || !Number.isInteger(intent.index)
            || intent.index < 0 || intent.index >= Save.slots.length || !Save.slots.has(intent.index)) continue;
        let matchesOriginalSlot = exactRollback;
        if (!matchesOriginalSlot && intent.slot) {
            try {
                const saved = Save.slots.get(intent.index);
                matchesOriginalSlot = Boolean(saved && String(saved.id || "") === intent.slot.id
                    && Number(saved.date || 0) === intent.slot.date
                    && Number(saved.bastionWriteSequence || 0) === intent.slot.sequence);
            } catch (_) {}
        }
        if (matchesOriginalSlot && typeof Save.slots.delete === "function") {
            removed = Boolean(Save.slots.delete(intent.index)) || removed;
        }
    }
    if (removed) await durable.captureNow().catch(() => false);
    return removed;
};
setup.SaveSystem.Durable.reconcileDeletion = function () {
    const durable = setup.SaveSystem.Durable;
    const journal = durable.deletionJournal();
    if (!journal || journal.version !== 2 || !journal.beforeHash || typeof Save === "undefined") return false;
    let current;
    try { current = localStorage.getItem(setup.SAVE_FORMAT.manualStoreKey); } catch (_) { return false; }
    if (!current || durable.checksum(current) !== journal.beforeHash) return false;
    try {
        if (journal.action === "clear" && typeof Save.clear === "function") Save.clear();
        else if (journal.action === "slot" && Save.slots && typeof Save.slots.delete === "function")
            Save.slots.delete(journal.index);
        else return false;
        durable.captureNow().catch(() => false);
        return true;
    } catch (_) { return false; }
};

/* SugarCube 2.30 freezes its Save object, including the slot-delete methods.
 * Observe its actual native save-dialog buttons at the CAPTURE phase instead
 * of attempting to monkey-patch those frozen methods. */
setup.SaveSystem.Durable.watchSaveDeletions = function () {
    const durable = setup.SaveSystem.Durable;
    if (typeof document === "undefined" || !document.addEventListener || durable._deleteWatcherInstalled) return;
    durable._deleteWatcherInstalled = true;
    document.addEventListener("click", event => {
        const button = event.target && typeof event.target.closest === "function"
            ? event.target.closest("button[id='saves-clear'],button[id^='saves-delete-']") : null;
        if (!button || button.disabled) return;
        // Do not let SugarCube delete synchronously while the independent
        // IndexedDB intent has not yet committed. Replay this single click
        // after the strict transaction, using a one-shot bypass to avoid a loop.
        if (durable._deleteReplay === button) {
            durable._deleteReplay = null;
            if (typeof setTimeout === "function") setTimeout(() => durable.captureNow().catch(() => false), 0);
            return;
        }
        durable.markDeletion(button.id);
        if (typeof event.preventDefault === "function") event.preventDefault();
        if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
        else if (typeof event.stopPropagation === "function") event.stopPropagation();
        durable.persistDeletionIntent().catch(() => false).then(() => {
            if (!button.isConnected && typeof button.isConnected === "boolean") return;
            durable._deleteReplay = button;
            try { button.click(); } catch (_) { durable._deleteReplay = null; }
        });
    }, true);
};

/* Returns 1 only when the snapshot is verifiably newer.  A backup with a
 * mixed set of newer and older slots cannot be safely restored wholesale. */
setup.SaveSystem.Durable.compareSnapshots = function (backup, current) {
    if (!backup || !current) return 0;
    const compare = (a, b) => {
        if (!a && !b) return 0;
        if (a && !b) return 1;
        if (!a && b) return -1;
        const as = Number(a.sequence) || 0, bs = Number(b.sequence) || 0;
        if (as && bs && as !== bs) return as > bs ? 1 : -1;
        const ad = Number(a.date) || 0, bd = Number(b.date) || 0;
        if (ad === bd) return 0;
        return ad > bd ? 1 : -1;
    };
    let newer = false, older = false;
    const n = Math.max((backup.slots || []).length, (current.slots || []).length);
    for (let index = 0; index < n; index += 1) {
        const result = compare((backup.slots || [])[index], (current.slots || [])[index]);
        newer ||= result > 0;
        older ||= result < 0;
    }
    const auto = compare(backup.autosave, current.autosave);
    newer ||= auto > 0;
    older ||= auto < 0;
    return newer && !older ? 1 : older && !newer ? -1 : 0;
};

/* This checksum detects accidental truncation/corruption; it is not a
 * cryptographic signature and never authorizes untrusted save code. */
setup.SaveSystem.Durable.checksum = function (value) {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index += 1) {
        hash = Math.imul(hash ^ value.charCodeAt(index), 16777619);
    }
    return (hash >>> 0).toString(16).padStart(8, "0");
};

setup.SaveSystem.Durable.open = function () {
    if (typeof indexedDB === "undefined" || !indexedDB || typeof indexedDB.open !== "function") {
        return Promise.resolve(null);
    }
    return new Promise(resolve => {
        let settled = false;
        const finish = value => { if (!settled) { settled = true; resolve(value); } };
        try {
            const request = indexedDB.open(setup.SaveSystem.Durable.DB_NAME, 1);
            request.onupgradeneeded = () => {
                if (!request.result.objectStoreNames.contains(setup.SaveSystem.Durable.STORE_NAME)) {
                    request.result.createObjectStore(setup.SaveSystem.Durable.STORE_NAME);
                }
            };
            request.onerror = () => finish(null);
            request.onblocked = () => finish(null);
            request.onsuccess = () => finish(request.result);
        } catch (_) { finish(null); }
    });
};

setup.SaveSystem.Durable.writeRecord = async function (record, entryKey = setup.SaveSystem.Durable.ENTRY_KEY) {
    const durable = setup.SaveSystem.Durable;
    const db = await durable.open();
    if (!db) return false;
    return new Promise(resolve => {
        let settled = false;
        const finish = ok => { if (!settled) { settled = true; try { db.close(); } catch (_) {} resolve(ok); } };
        try {
            let transaction;
            try {
                transaction = db.transaction(durable.STORE_NAME, "readwrite", { durability: "strict" });
            } catch (_) {
                transaction = db.transaction(durable.STORE_NAME, "readwrite");
            }
            transaction.oncomplete = () => finish(true);
            transaction.onabort = () => finish(false);
            transaction.onerror = () => finish(false);
            transaction.objectStore(durable.STORE_NAME).put(record, entryKey);
        } catch (_) { finish(false); }
    });
};

setup.SaveSystem.Durable.write = function (raw, summary) {
    if (typeof raw !== "string" || raw.length < 20) return Promise.resolve(false);
    const durable = setup.SaveSystem.Durable;
    const record = { storageKey: setup.SAVE_FORMAT.manualStoreKey, formatVersion: 3,
        raw, length: raw.length, checksum: durable.checksum(raw),
        summary: summary === undefined ? durable.summarize() : summary,
        recordedAt: Date.now() };
    return durable.writeRecord(record);
};

setup.SaveSystem.Durable.writeDeletion = function () {
    return setup.SaveSystem.Durable.writeRecord({
        storageKey: setup.SAVE_FORMAT.manualStoreKey, formatVersion: 3,
        deleted: true, raw: null, recordedAt: Date.now()
    });
};

setup.SaveSystem.Durable.captureNow = function () {
    const durable = setup.SaveSystem.Durable;
    if (typeof localStorage === "undefined") return Promise.resolve(false);
    durable._queued = durable._queued.catch(() => false).then(async () => {
        let raw;
        try { raw = localStorage.getItem(setup.SAVE_FORMAT.manualStoreKey); }
        catch (_) { return false; }
        if (!raw || raw.length < 20) {
            if (!durable.deletedLocally()) return false;
            const written = await durable.writeDeletion();
            if (written) durable._lastHash = null;
            /* Retain the deletion marker even after a successful tombstone.
             * It also guards against older v218 copies on fallback devices. */
            return written;
        }
        const hash = durable.checksum(raw);
        if (hash === durable._lastHash && !durable.deletedLocally()) return true;
        const journal = durable.deletionJournal();
        // A capture triggered by the deletion *click* must not back up the
        // old contents if SugarCube has not finished deleting the slot yet.
        if (journal && journal.version === 2 && hash === journal.beforeHash) return false;
        const summary = journal ? durable.summarize() : await durable.snapshotAfterWrite(raw);
        const written = await durable.write(raw, summary);
        if (written) {
            durable._lastHash = hash;
            durable._cached = { raw, summary };
            durable._pendingWrite = null;
            // A deletion is not consent to restore older slots. Preserve its
            // tombstone through autosaves; retire only after an explicit new
            // manual slot save has been backed up successfully.
            if (journal && durable._explicitSaveAfterDeletion) {
                try { localStorage.removeItem(durable.DELETION_KEY); } catch (_) {}
                durable._explicitSaveAfterDeletion = false;
            }
        }
        return written;
    });
    return durable._queued;
};

setup.SaveSystem.Durable.scheduleBackup = function () {
    const durable = setup.SaveSystem.Durable;
    if (typeof setTimeout !== "function" || typeof indexedDB === "undefined") return false;
    if (durable._timer !== null && typeof clearTimeout === "function") clearTimeout(durable._timer);
    durable._timer = setTimeout(() => {
        durable._timer = null;
        durable.captureNow().catch(() => false);
    }, 0);
    return true;
};

setup.SaveSystem.Durable.latest = async function () {
    const durable = setup.SaveSystem.Durable;
    const db = await durable.open();
    if (!db) return null;
    return new Promise(resolve => {
        let settled = false;
        const finish = result => { if (!settled) { settled = true; try { db.close(); } catch (_) {} resolve(result); } };
        try {
            const transaction = db.transaction(durable.STORE_NAME, "readonly");
            const request = transaction.objectStore(durable.STORE_NAME).get(durable.ENTRY_KEY);
            request.onerror = () => finish(null);
            request.onsuccess = () => {
                const row = request.result;
                finish(row && !row.deleted && row.formatVersion === setup.SAVE_FORMAT.version
                    && row.storageKey === setup.SAVE_FORMAT.manualStoreKey
                    && typeof row.raw === "string" && row.raw.length === row.length
                    && row.checksum === durable.checksum(row.raw) ? row : null);
            };
            transaction.onerror = () => finish(null);
        } catch (_) { finish(null); }
    });
};

setup.SaveSystem.Durable.dismissRecovery = function (candidate) {
    if (!candidate || !candidate.backup) return false;
    try {
        const current = candidate.oldRaw;
        localStorage.setItem(setup.SaveSystem.Durable.DISMISSAL_KEY, JSON.stringify({
            backup: candidate.backup.checksum,
            current: current === null ? null : setup.SaveSystem.Durable.checksum(current)
        }));
        return true;
    } catch (_) { return false; }
};
setup.SaveSystem.Durable.recoveryDismissed = function (backup, current) {
    if (!backup || !backup.checksum) return false;
    try {
        const raw = localStorage.getItem(setup.SaveSystem.Durable.DISMISSAL_KEY);
        const decision = raw && JSON.parse(raw);
        return Boolean(decision && decision.backup === backup.checksum
            && decision.current === (current === null ? null : setup.SaveSystem.Durable.checksum(current)));
    } catch (_) { return false; }
};
setup.SaveSystem.Durable.candidate = async function () {
    const durable = setup.SaveSystem.Durable;
    if (typeof localStorage === "undefined" || durable.deletedLocally()) return null;
    const backup = await durable.latest();
    if (!backup) return null;
    let live;
    try { live = localStorage.getItem(setup.SAVE_FORMAT.manualStoreKey); }
    catch (_) { return null; }
    if (live === backup.raw || durable.recoveryDismissed(backup, live)) return null;
    if (live !== null) {
        /* Never automatically replace an existing container just because it
         * differs from IndexedDB. Only a demonstrably newer full backup can
         * be offered. Unknown/older v218 backups are left untouched. */
        if (!backup.summary || durable.compareSnapshots(backup.summary, durable.summarize()) !== 1) return null;
    }
    return { backup, oldRaw: live, reason: live === null ? "missing" : "newer" };
};

setup.SaveSystem.Durable.applyRecovery = async function (candidate) {
    const durable = setup.SaveSystem.Durable;
    if (!candidate || !candidate.backup) return false;
    const fresh = await durable.candidate();
    if (!fresh || fresh.backup.checksum !== candidate.backup.checksum) return false;
    try {
        /* A user may save/delete a slot while the dialog is open. */
        if (localStorage.getItem(setup.SAVE_FORMAT.manualStoreKey) !== candidate.oldRaw
            || durable.deletedLocally()) return false;
        localStorage.setItem(setup.SAVE_FORMAT.manualStoreKey, candidate.backup.raw);
        if (typeof window !== "undefined" && window.location && typeof window.location.reload === "function") {
            window.location.reload();
        }
        return true;
    } catch (_) { return false; }
};

setup.SaveSystem.Durable.askRecovery = function (candidate) {
    const durable = setup.SaveSystem.Durable;
    if (!candidate || !setup.GameModal || typeof setup.GameModal.open !== "function") return false;
    const lang = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
    const copy = {
        en: {title:"Recover saved games",missing:"Your saved games are missing, but a backup is available. Restore it?",newer:"A more recent emergency backup is available. Restoring it will replace your current save slots. Continue?",yes:"Restore backup",no:"Keep current saves"},
        fr: {title:"Récupérer les sauvegardes",missing:"Les sauvegardes sont absentes, mais une copie de secours est disponible. La restaurer ?",newer:"Une copie de secours plus récente est disponible. Sa restauration remplacera vos sauvegardes actuelles. Continuer ?",yes:"Restaurer la copie",no:"Conserver les sauvegardes"},
        es: {title:"Recuperar partidas",missing:"Faltan partidas, pero existe una copia de seguridad. ¿Restaurarla?",newer:"Hay una copia de seguridad más reciente. Restaurarla reemplazará las partidas actuales. ¿Continuar?",yes:"Restaurar copia",no:"Mantener partidas"},
        hu: {title:"Mentések visszaállítása",missing:"A mentések hiányoznak, de van biztonsági másolat. Visszaállítja?",newer:"Újabb biztonsági másolat érhető el. Visszaállítása lecseréli a jelenlegi mentéseket. Folytatja?",yes:"Másolat visszaállítása",no:"Jelenlegi mentések megtartása"}
    }[lang] || null;
    const labels = copy || {title:"Recover saved games",missing:"Restore emergency backup?",newer:"Replace current saves with newer backup?",yes:"Restore backup",no:"Keep current saves"};
    durable._recoveryPending = true;
    setup.GameModal.open(labels.title, content => {
        const message = document.createElement("p");
        message.textContent = candidate.reason === "newer" ? labels.newer : labels.missing;
        content.appendChild(message);
        const actions = document.createElement("div");
        actions.className = "durable-recovery-actions";
        const no = document.createElement("button");
        no.type = "button"; no.textContent = labels.no;
        no.addEventListener("click", () => {
            durable.dismissRecovery(candidate);
            durable._recoveryPending = false;
            setup.GameModal.close({silent:true, force:true});
            // The player deliberately keeps the live store. Refresh its backup
            // rather than offering the rejected copy again after another crash.
            durable.captureNow().catch(() => false);
        });
        const yes = document.createElement("button");
        yes.type = "button"; yes.textContent = labels.yes;
        yes.addEventListener("click", async () => {
            yes.disabled = true;
            const done = await durable.applyRecovery(candidate);
            durable._recoveryPending = false;
            if (!done) setup.GameModal.close({silent:true, force:true});
        });
        actions.append(no, yes);
        content.appendChild(actions);
    }, "backup-recovery-modal", null, {locked:true, recoveryLock:true});
    return true;
};

setup.SaveSystem.Durable.restoreMissing = async function (askUser = true) {
    const durable = setup.SaveSystem.Durable;
    const candidate = await durable.candidate();
    if (!candidate) return false;
    if (!askUser) return durable.applyRecovery(candidate);
    return durable.askRecovery(candidate);
};

setup.SaveSystem.Durable.offerRecovery = function () {
    const durable = setup.SaveSystem.Durable;
    if (durable._recoveryOffered) return;
    // Do not offer a stale emergency backup until every independently
    // committed deletion intent has been checked against the live slots.
    if (setup.AgeGate && typeof setup.AgeGate.requiresConfirmation === "function"
        && setup.AgeGate.requiresConfirmation()) return;
    durable._recoveryOffered = true;
    durable.reconcileDeletionDurably().catch(() => false).then(() =>
        durable.restoreMissing(true).catch(() => false));
};

/* SugarCube calls Config.saves.autosave on each rendered passage. Only a
 * meaningful new day or location deserves an autosave. The first candidate
 * establishes a baseline; decorative refreshes never write a slot. */
setup.SaveSystem.Durable.shouldAutosave = function () {
    if (!setup.StateAccess || typeof State === "undefined") return false;
    const variables = setup.StateAccess.root();
    if (!variables.character || variables.character.creationComplete !== true
        || Number(variables.saveFormatVersion) !== setup.SAVE_FORMAT.version) return false;
    if (setup.AgeGate && typeof setup.AgeGate.requiresConfirmation === "function"
        && setup.AgeGate.requiresConfirmation()) return false;
    const day = Number(variables.day), location = Number(variables.locationId);
    if (!Number.isFinite(day) || !Number.isFinite(location)) return false;
    const current = `${day}:${location}`;
    const last = setup.SaveSystem.Durable._lastCheckpoint;
    setup.SaveSystem.Durable._lastCheckpoint = current;
    const should = last !== null && current !== last;
    if (should) setup.SaveSystem.Durable._pendingTarget = { type: "autosave" };
    return should;
};

setup.SaveSystem.Durable.watchSaveDeletions();
/* SugarCube 2.30 has frozen slot-save methods; the native dialog buttons
 * supply their slot index at capture time, without monkey-patching SugarCube. */
if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("click", event => {
        const button = event.target && typeof event.target.closest === "function"
            ? event.target.closest("button[id^='saves-save-']") : null;
        const match = button && /^saves-save-(\d+)$/.exec(button.id);
        if (match && !button.disabled) setup.SaveSystem.Durable._pendingTarget = {
            type: "slot", index: Number(match[1])
        };
    }, true);
}

if (typeof Config !== "undefined" && Config.saves) {
    Config.saves.autosave = setup.SaveSystem.Durable.shouldAutosave;
}
if (typeof $ === "function") {
    $(document).on(":passageend", function () {
        if (typeof setTimeout === "function") setTimeout(setup.SaveSystem.Durable.offerRecovery, 0);
    });
}
