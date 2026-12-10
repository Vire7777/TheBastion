"use strict";

/*
 * SOUPIR: The Bastion v0.2.121 — opt-out, local-only beta play journal.
 *
 * A bounded, recent journal is stored INSIDE the SugarCube campaign state.
 * Older events are compressed, and the oldest blocks are pruned at a fixed limit. There
 * is no network request, analytics endpoint, cookie or separate indispensable
 * browser store. Loading a manual/exported/autosave restores the journal.
 *
 * Capture is observation only: it must never change gameplay values, RNG,
 * employment, social reputation, or the success of an attempted action.
 */
setup.BetaTelemetry = setup.BetaTelemetry || {};
(() => {
    const B = setup.BetaTelemetry;
    B.VERSION = 2;
    B.MAX_EVENTS = 1800; // most recent actions (roughly 45 days at 40 actions/day)
    B.MAX_DAILY = 120; // daily snapshots (four months)
    B.BATCH = 120;
    B.MAX_LABEL = 130;
    B.COPY = Object.freeze({
        fr: {
            menu: "Journal bêta", title: "Journal de la partie", status: "Enregistrement local",
            active: "Activé", inactive: "Désactivé", toggle: "Enregistrer mes actions (activé par défaut)",
            actions: "Actions enregistrées", days: "Bilans quotidiens", day: "Jour", export: "Exporter le journal (.zip)",
            close: "Fermer", explanation: "Le journal est contenu dans vos sauvegardes. Il ne transmet aucune donnée automatiquement. Exportez le ZIP pour le partager avec le créateur du jeu.",
            note: "Le fichier contient les choix, résultats, bilans et erreurs du jeu, sans texte saisi au clavier. Si vous désactivez l'enregistrement, les données déjà recueillies restent dans la sauvegarde.",
            unavailable: "L’exportation est indisponible dans ce navigateur. Conservez votre sauvegarde ; elle contient le journal.",
            error: "L’exportation a échoué. Votre journal reste dans la sauvegarde.",
            limited: "Les 1 800 dernières actions et 120 derniers bilans sont conservés. Les plus anciens sont retirés des sauvegardes.",
            privacy: "Le journal peut contenir les libellés de choix personnels ou intimes du jeu. Vérifiez le ZIP avant de le partager.",
            cleared: "Effacer le journal courant", clearConfirm: "Effacer définitivement ce journal de la partie actuelle ? Les anciennes sauvegardes peuvent encore en contenir une copie.",
            welcome: "Journal bêta ACTIVÉ par défaut : les choix du jeu (y compris personnels ou intimes) et leurs conséquences sont enregistrés localement et inclus dans les sauvegardes. Seules les 1 800 dernières actions sont conservées. Désactivation et export : menu Journal bêta."
        },
        en: {
            menu: "Beta journal", title: "Playtest journal", status: "Local recording",
            active: "Enabled", inactive: "Disabled", toggle: "Record my actions (enabled by default)",
            actions: "Recorded actions", days: "Daily summaries", day: "Day", export: "Export journal (.zip)",
            close: "Close", explanation: "The journal is included in your game saves. Nothing is sent automatically. Export the ZIP to share it with the game creator.",
            note: "The file contains choices, outcomes, daily status and game errors, not text entered in input fields. Disabling recording keeps already collected data in your save.",
            unavailable: "Export is not available in this browser. Keep your save: it includes the journal.",
            error: "Export failed. Your journal is still in the save.",
            limited: "Only the most recent 1,800 actions and 120 daily summaries are kept in saves.",
            privacy: "The report may include personal or intimate in-game choice labels. Review the ZIP before sharing.",
            cleared: "Clear current journal", clearConfirm: "Permanently clear this campaign's current journal? Older saves may still contain a copy.",
            welcome: "Beta journal ON by default: in-game choices (including personal or intimate ones) and outcomes are recorded locally and included in saves. Only the most recent 1,800 actions are kept. Disable or export from the Beta journal menu."
        },
        es: {
            menu: "Diario beta", title: "Diario de prueba", status: "Registro local",
            active: "Activado", inactive: "Desactivado", toggle: "Registrar mis acciones (activado por defecto)",
            actions: "Acciones registradas", days: "Resúmenes diarios", day: "Día", export: "Exportar diario (.zip)",
            close: "Cerrar", explanation: "El diario se incluye en las partidas guardadas. Nada se envía automáticamente. Exporta el ZIP para compartirlo con el creador del juego.",
            note: "El archivo contiene decisiones, resultados, resúmenes y errores del juego, no textos escritos en formularios. Desactivar el registro conserva los datos existentes.",
            unavailable: "La exportación no está disponible aquí. Guarda tu partida: contiene el diario.",
            error: "La exportación ha fallado. El diario sigue en tu partida guardada.",
            limited: "Solo se guardan las últimas 1800 acciones y 120 resúmenes diarios.",
            privacy: "El informe puede contener decisiones íntimas del juego. Revísalo antes de compartirlo.",
            cleared: "Borrar diario actual", clearConfirm: "¿Borrar el diario de esta partida? Las partidas guardadas anteriores pueden conservarlo.",
            welcome: "Diario beta ACTIVADO por defecto: se registran localmente decisiones del juego, incluso íntimas, y se guardan con la partida. Se conservan las últimas 1800 acciones. Opciones en el menú Diario beta."
        },
        hu: {
            menu: "Bétanapló", title: "Játékteszt-napló", status: "Helyi rögzítés",
            active: "Bekapcsolva", inactive: "Kikapcsolva", toggle: "Műveleteim rögzítése (alapból bekapcsolva)",
            actions: "Rögzített műveletek", days: "Napi összegzések", day: "Nap", export: "Napló exportálása (.zip)",
            close: "Bezárás", explanation: "A napló a mentett játék része. Semmi nem kerül automatikusan továbbításra. A ZIP-fájlt megoszthatod a játék készítőjével.",
            note: "A fájl döntéseket, eredményeket, napi állapotokat és játékhibákat tartalmaz, beírt szöveget nem. Kikapcsolás után a korábbi adatok megmaradnak.",
            unavailable: "Ebben a böngészőben nincs exportálás. A mentés tartalmazza a naplót.",
            error: "Az exportálás sikertelen. A napló megmaradt a mentésben.",
            limited: "Csak a legutóbbi 1800 művelet és 120 napi összegzés marad a mentésben.",
            privacy: "A jelentés személyes vagy intim játékbeli döntéseket is tartalmazhat. Megosztás előtt ellenőrizd.",
            cleared: "Aktuális napló törlése", clearConfirm: "Végleg törlöd az aktuális naplót? Régi mentések még tartalmazhatják.",
            welcome: "A bétanapló alapból BE van kapcsolva: a játékbeli döntések, akár személyesek vagy intimek is, helyben rögzülnek és a mentés részei. Csak az utolsó 1800 művelet marad meg. Kikapcsolás és export a Bétanapló menüben."
        }
    });
    B.language = () => {
        const lang = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
        return B.COPY[lang] ? lang : "en";
    };
    B.t = key => B.COPY[B.language()][key] || B.COPY.en[key] || key;
    B.plain = value => String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, B.MAX_LABEL);
    B.number = value => Number.isFinite(Number(value)) ? Math.round(Number(value) * 100) / 100 : 0;

    B.ensure = function () {
        const state = setup.WorldState.section("betaTelemetry", {
            version: B.VERSION, enabled: true, campaignId: "", sequence: 0,
            actions: [], archives: [], daily: [], lastDaily: 0, lastPassage: "", droppedEvents: 0, droppedDays: 0
        });
        if (!Array.isArray(state.actions)) state.actions = [];
        if (!Array.isArray(state.archives)) state.archives = [];
        if (!Array.isArray(state.daily)) state.daily = [];
        if (typeof state.enabled !== "boolean") state.enabled = true;
        if (!Number.isSafeInteger(state.sequence) || state.sequence < 0) state.sequence = 0;
        if (!state.campaignId) state.campaignId = `bastion-${Date.now().toString(36)}-${setup.WorldState.currentDay()}`;
        state.version = B.VERSION;
        B.trimState(state); // also migrates oversized journals from v0.2.121-v0.2.125
        return state;
    };
    B.trimState = function (state) {
        // Keep every action in the current compact block until its bound is
        // exceeded. Never reset sequence numbers: follow-up results and
        // restored saves rely on stable event ids.
        if (!Number.isFinite(state.droppedEvents)) state.droppedEvents = 0;
        if (!Number.isFinite(state.droppedDays)) state.droppedDays = 0;
        let total = state.actions.length + state.archives.reduce((sum, block) =>
            sum + Math.max(0, Number(block?.count) || (Array.isArray(block?.rows) ? block.rows.length : 0)), 0);
        while (total > B.MAX_EVENTS && state.archives.length) {
            const old = state.archives.shift();
            const removed = Math.max(0, Number(old?.count) || (Array.isArray(old?.rows) ? old.rows.length : 0));
            total -= removed;
            state.droppedEvents += removed;
        }
        if (total > B.MAX_EVENTS) {
            const extra = total - B.MAX_EVENTS;
            state.actions.splice(0, extra);
            state.droppedEvents += extra;
        }
        if (state.daily.length > B.MAX_DAILY) {
            const extra = state.daily.length - B.MAX_DAILY;
            state.daily.splice(0, extra);
            state.droppedDays += extra;
        }
        return state;
    };
    B.keptEvents = function (state) {
        return state.actions.length + state.archives.reduce((n, block) =>
            n + Math.max(0, Number(block?.count) || (Array.isArray(block?.rows) ? block.rows.length : 0)), 0);
    };
    B.clearJournal = function () {
        const state = B.ensure();
        state.actions = []; state.archives = []; state.daily = [];
        state.droppedEvents = 0; state.droppedDays = 0;
        state.lastDaily = 0; state.lastPassage = "";
        // Preserve campaignId and the monotonic sequence; existing saves do
        // not change when a later state is cleared.
        if (setup.SaveSystem?.commitActiveState) setup.SaveSystem.commitActiveState();
        return true;
    };
    B.capture = function () {
        const world = setup.WorldState;
        const player = setup.PlayerState;
        const char = player.character() || {};
        let grade = null;
        let standing = null;
        let shifts = null;
        // Read stored career data without calling Careers.active(): its
        // providers may lazily create NPCs, consume RNG, or mutate the world.
        const storedCareers = [
            ["centralSquare", "marketCareer", "courierCareer"],
            ["workshops", "forgeCareer", "repairCareer"],
            ["insectWorks", "career"],
            ["myceliumWorks", "pressCareer", "cutterCareer"],
            ["communalRestaurant", "kitchenCareer", "storesCareer"],
            ["warehouses", "handlingCareer", "recordsCareer"],
            ["infirmaryDistrict", "careCareer", "pharmacyCareer"],
            ["entranceBarracks", "career"],
            ["councilHouse", "inspectorCareer"]
        ];
        for (const [section, ...names] of storedCareers) {
            const value = world.section(section);
            if (!value || typeof value !== "object") continue;
            for (const name of names) {
                const job = value[name];
                if (!job || Number(job.grade) < 0 || !Number.isFinite(Number(job.grade))) continue;
                grade = Number(job.grade);
                standing = Number.isFinite(Number(job.standing)) ? Number(job.standing) : null;
                shifts = Number.isFinite(Number(job.shifts)) ? Number(job.shifts) : null;
                break;
            }
            if (grade !== null) break;
        }
        const skills = {};
        for (const key of ["skillAllocations", "skillAdvances", "skillExperience"]) {
            if (!char[key] || typeof char[key] !== "object") continue;
            const active = Object.entries(char[key]).filter(([, value]) => Number.isFinite(Number(value)) && Number(value) !== 0);
            if (active.length) skills[key] = Object.fromEntries(active.map(([id, value]) => [id, B.number(value)]));
        }
        return {
            day: world.currentDay(), hour: world.currentHour(), minute: world.currentMinute(),
            passage: typeof State !== "undefined" ? B.plain(State.passage) : "",
            location: world.locationId(), employment: world.employment(),
            grade, standing, shifts, money: setup.Economy.tokens(),
            health: player.health(), fatigue: player.fatigue(), hunger: player.hunger(),
            thirst: player.thirst(), stress: player.stress(),
            food: setup.Economy.supply("foodRations"), water: setup.Economy.supply("waterFlasks"),
            housing: B.plain(world.get("housing", "none")),
            skills
        };
    };
    B.delta = function (before, after) {
        if (!before || !after) return {};
        const changed = {};
        for (const field of ["day", "hour", "minute", "passage", "location", "employment", "grade", "standing", "shifts", "money", "health", "fatigue", "hunger", "thirst", "stress", "food", "water", "housing"]) {
            if (before[field] !== after[field]) changed[field] = [before[field], after[field]];
        }
        if (JSON.stringify(before.skills) !== JSON.stringify(after.skills)) changed.skills = after.skills;
        return changed;
    };
    B.record = function (kind, details = {}) {
        const state = B.ensure();
        if (!state.enabled) return null;
        const clock = setup.WorldState.clock();
        const entry = {
            i: ++state.sequence, d: clock.day, h: clock.hour, m: clock.minute,
            type: B.plain(kind), ...details
        };
        state.actions.push(entry);
        if (state.actions.length >= B.BATCH) B.flush();
        return entry.i;
    };
    B.toBase64 = function (bytes) {
        let binary = "";
        for (let offset = 0; offset < bytes.length; offset += 8192) {
            binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
        }
        return btoa(binary);
    };
    B.fromBase64 = function (str) {
        const binary = atob(str);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
        return bytes;
    };
    B.flush = function () {
        const state = B.ensure();
        if (!state.actions.length) return 0;
        const rows = state.actions;
        const text = JSON.stringify(rows);
        let block;
        if (typeof pako !== "undefined" && typeof pako.deflate === "function" && typeof btoa === "function") {
            try {
                block = { codec: "zlib-base64", count: rows.length, first: rows[0].i,
                    last: rows[rows.length - 1].i, data: B.toBase64(pako.deflate(text, { level: 4 })) };
            } catch (_error) { /* Lossless fallback instead of truncating any actions. */ }
        }
        if (!block) block = { codec: "json", count: rows.length, first: rows[0].i,
            last: rows[rows.length - 1].i, rows };
        state.archives.push(block);
        state.actions = [];
        B.trimState(state);
        return rows.length;
    };
    B.reconstitute = function (state = B.ensure()) {
        const result = [];
        for (const block of state.archives) {
            if (block.codec === "json") {
                if (!Array.isArray(block.rows)) throw new Error("Malformed beta journal block");
                result.push(...block.rows);
            } else if (block.codec === "zlib-base64") {
                if (typeof pako === "undefined" || typeof pako.inflate !== "function" || typeof atob !== "function")
                    throw new Error("Missing journal decompressor");
                const decoded = JSON.parse(pako.inflate(B.fromBase64(block.data), { to: "string" }));
                if (!Array.isArray(decoded) || decoded.length !== block.count)
                    throw new Error("Corrupted beta journal block");
                result.push(...decoded);
            } else throw new Error("Unknown beta journal codec");
        }
        result.push(...state.actions);
        return result;
    };
    B.dailySnapshot = function (force = false) {
        const state = B.ensure();
        if (!state.enabled) return null;
        const current = setup.WorldState.currentDay();
        if (!force && Number(state.lastDaily) >= current) return null;
        // Store one snapshot per day, not every 15-minute time pulse.
        const row = B.capture();
        const previous = state.daily[state.daily.length - 1];
        if (previous && previous.day === current) state.daily[state.daily.length - 1] = row;
        else state.daily.push(row);
        state.lastDaily = current;
        B.trimState(state);
        B.record("daily", { snapshot: { money: row.money, health: row.health,
            fatigue: row.fatigue, hunger: row.hunger, thirst: row.thirst,
            employment: row.employment, grade: row.grade, housing: row.housing } });
        return row;
    };
    B.beforeSave = function () {
        const state = B.ensure();
        if (state.enabled) B.dailySnapshot();
        B.flush();
        return state;
    };
    B.afterLoad = function () {
        // Old v3 saves that predate v121 start a NEW journal on first load.
        // Modern saves already contain all compressed blocks in their moments.
        B.ensure();
    };
    B.switch = function (enabled) {
        const state = B.ensure();
        if (enabled === state.enabled) return state.enabled;
        if (!enabled) {
            B.record("recording_disabled");
            state.enabled = false;
        } else {
            state.enabled = true;
            B.record("recording_enabled");
            B.dailySnapshot();
        }
        if (setup.SaveSystem && typeof setup.SaveSystem.commitActiveState === "function")
            setup.SaveSystem.commitActiveState();
        return state.enabled;
    };
    B.cleanError = message => B.plain(String(message || "error")
        // Redact complete Windows paths even when folder or usernames contain spaces.
        .replace(/file:\/\/[^\r\n)]+/gi, "[local path]")
        .replace(/[A-Z]:\\[^\r\n)]+/gi, "[local path]")
        .replace(/\\\\[^\\\s]+\\[^\r\n)]+/g, "[local path]")
        .replace(/(?:https?:\/\/|file:\/\/|content:\/\/)[^\s)]+/gi, "[local path]")
        .replace(/[A-Z]:\\(?:[^\\\s)]+\\)+[^\s)]*/gi, "[local path]")
        .replace(/(?:\/(?:[^\/\s)]+)){2,}/g, "[local path]"));
    B.onError = function (error) {
        try { B.record("game_error", { message: B.cleanError(error) }); }
        catch (_ignored) { /* Recording must never crash the game. */ }
    };
    B.onClick = function (event) {
        try {
            if (event.defaultPrevented || !event.target || typeof event.target.closest !== "function") return;
            const control = event.target.closest("button, a, [role='button']");
            if (!control || control.disabled || control.matches?.(".record-skill-tab, [data-pilot-ui-only]") || control.closest(".soupir-beta-overlay, #menu, .ui-dialog, .debug-console-modal, .expedition-test-overlay, #menu-item-expedition-test, #soupir-expedition-test-settings")) return;
            if (!B.ensure().enabled) return;
            const label = B.plain(control.getAttribute("aria-label") || control.textContent || control.title);
            if (!label) return;
            const before = B.capture();
            const id = B.record("choice", { label, passage: before.passage });
            // The handler, modal effects and Twine navigation run first. Keep
            // actual outcome separate from the click: a click is not a success.
            if (id != null && typeof setTimeout === "function") setTimeout(() => {
                try {
                    const after = B.capture();
                    const changes = B.delta(before, after);
                    if (Object.keys(changes).length) B.record("observed_result", { of: id, changes });
                } catch (_ignored) { /* Never interfere with a player action. */ }
            }, 0);
        } catch (_ignored) { /* Never interfere with a player action. */ }
    };
    B.onPassage = function () {
        try {
            const state = B.ensure();
            B.mountMenu();
            if (!state.enabled) return;
            const passage = typeof State !== "undefined" ? B.plain(State.passage) : "";
            if (passage && passage !== state.lastPassage) {
                state.lastPassage = passage;
                B.record("passage", { name: passage, location: setup.WorldState.locationId() });
            }
            B.dailySnapshot();
        } catch (_ignored) { /* No interruption of rendering. */ }
    };
    B.onWorldTick = function () {
        try { if (B.ensure().enabled) B.dailySnapshot(); }
        catch (_ignored) { /* No interruption of world time. */ }
    };
    B.onEventLedger = function (event) {
        try {
            const known = Array.isArray(event.knownTo) && event.knownTo.includes("player");
            const actor = Array.isArray(event.actorIds) && event.actorIds.includes("player");
            if (!known && !actor && !event.player) return;
            B.record("world_event", {
                source: B.plain(event.source), family: B.plain(event.family),
                outcome: B.plain(event.outcome), eventType: B.plain(event.type),
                eventId: B.plain(event.id), location: Number(event.locationId) || 0
            });
        } catch (_ignored) { /* EventLedger remains authoritative. */ }
    };
    B.csv = function (rows) {
        if (!rows.length) return "";
        const columns = ["day", "hour", "minute", "money", "health", "fatigue", "hunger", "thirst", "stress", "food", "water", "housing", "employment", "grade", "standing", "shifts", "location", "skills"];
        const quote = value => `"${String(value == null ? "" : typeof value === "object" ? JSON.stringify(value) : value).replace(/"/g, '""')}"`;
        return [columns.join(","), ...rows.map(row => columns.map(key => quote(row[key])).join(","))].join("\r\n") + "\r\n";
    };
    // Small dependency-free ZIP writer. pako already ships with the game.
    B.crc = function (bytes) {
        let crc = 0xffffffff;
        for (const byte of bytes) {
            crc ^= byte;
            for (let i = 0; i < 8; i += 1) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
        }
        return (crc ^ 0xffffffff) >>> 0;
    };
    B.zip = function (entries) {
        const encoder = new TextEncoder();
        const parts = [];
        const central = [];
        let offset = 0;
        const uint16 = (view, position, value) => view.setUint16(position, value, true);
        const uint32 = (view, position, value) => view.setUint32(position, value >>> 0, true);
        for (const [name, value] of entries) {
            const filename = encoder.encode(name);
            const body = encoder.encode(value);
            const zipped = typeof pako !== "undefined" && typeof pako.deflateRaw === "function"
                ? pako.deflateRaw(body, { level: 5 }) : body;
            const method = zipped === body ? 0 : 8;
            const crc = B.crc(body);
            const localHeader = new Uint8Array(30 + filename.length);
            let view = new DataView(localHeader.buffer);
            uint32(view, 0, 0x04034b50); uint16(view, 4, 20); uint16(view, 6, 0);
            uint16(view, 8, method); uint32(view, 14, crc);
            uint32(view, 18, zipped.length); uint32(view, 22, body.length);
            uint16(view, 26, filename.length); localHeader.set(filename, 30);
            parts.push(localHeader, zipped);
            const record = new Uint8Array(46 + filename.length);
            view = new DataView(record.buffer);
            uint32(view, 0, 0x02014b50); uint16(view, 4, 20); uint16(view, 6, 20);
            uint16(view, 8, 0); uint16(view, 10, method); uint32(view, 16, crc);
            uint32(view, 20, zipped.length); uint32(view, 24, body.length);
            uint16(view, 28, filename.length); uint32(view, 42, offset);
            record.set(filename, 46);
            central.push(record);
            offset += localHeader.length + zipped.length;
        }
        const centralSize = central.reduce((sum, part) => sum + part.length, 0);
        parts.push(...central);
        const footer = new Uint8Array(22);
        const view = new DataView(footer.buffer);
        uint32(view, 0, 0x06054b50);
        uint16(view, 8, entries.length); uint16(view, 10, entries.length);
        uint32(view, 12, centralSize); uint32(view, 16, offset);
        parts.push(footer);
        return new Blob(parts, { type: "application/zip" });
    };
    B.exportData = function () {
        B.beforeSave();
        const state = B.ensure();
        const journal = B.reconstitute(state);
        const latest = B.capture();
        return {
            manifest: {
                format: "soupir-bastion-beta-telemetry", formatVersion: B.VERSION,
                gameVersion: setup.GAME_VERSION || "unknown", campaignId: state.campaignId,
                recordingEnabled: state.enabled, totalEvents: journal.length,
                retainedEventLimit: B.MAX_EVENTS, retainedDayLimit: B.MAX_DAILY,
                olderEventsRemoved: state.droppedEvents, olderDaysRemoved: state.droppedDays,
                dailySnapshots: state.daily.length, lastRecordedDay: latest.day,
                extractedFrom: "SugarCube persistent save state", transmission: "manual export only"
            },
            actions: journal, daily: state.daily.slice(), latest
        };
    };
    B.exportZip = function () {
        const data = B.exportData();
        const contents = [
            ["manifest.json", JSON.stringify(data.manifest, null, 2)],
            ["actions.json", JSON.stringify(data.actions)],
            ["daily.csv", B.csv(data.daily)],
            ["daily.json", JSON.stringify(data.daily)],
            ["latest.json", JSON.stringify(data.latest, null, 2)],
            ["README.txt", "SOUPIR: The Bastion - Local beta telemetry\n\nAll records came from this campaign's save. The recent, bounded journal travels inside the game save and resumes when the player reloads it. Older entries are removed when limits are reached.\nNothing was uploaded automatically.\n'choice' means attempted action, not guaranteed success. 'observed_result' records changes visible immediately after the click.\nThe report may include labels of intimate or personal in-game choices. Review before sharing.\nDo not use this report as evidence of actions not recorded by the game client.\n"]
        ];
        return B.zip(contents);
    };
    B.download = function () {
        if (typeof document === "undefined" || typeof URL === "undefined"
            || typeof URL.createObjectURL !== "function" || typeof TextEncoder === "undefined") return false;
        const blob = B.exportZip();
        const link = document.createElement("a");
        const day = setup.WorldState.currentDay();
        link.href = URL.createObjectURL(blob);
        link.download = `SOUPIR_Beta_${B.ensure().campaignId}_J${day}.zip`;
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        link.remove();
        if (typeof setTimeout === "function") setTimeout(() => URL.revokeObjectURL(link.href), 15000);
        return true;
    };
    B.el = function (tag, className, content) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (content != null) node.textContent = String(content);
        return node;
    };
    B.button = function (label, onClick, style = "") {
        const node = B.el("button", style, label);
        node.type = "button";
        node.addEventListener("click", onClick);
        return node;
    };
    B.mountMenu = function () {
        if (typeof document === "undefined" || typeof document.getElementById !== "function") return;
        const menu = document.getElementById("menu");
        if (!menu) return;
        const list = menu.querySelector("#menu-core") || menu.querySelector("ul");
        if (!list) return;
        let item = document.getElementById("menu-item-beta-telemetry");
        if (!item) {
            item = B.el("li", "soupir-beta-menu-item");
            item.id = "menu-item-beta-telemetry";
            const link = B.el("a", "", B.t("menu"));
            link.href = "#";
            link.addEventListener("click", event => { event.preventDefault(); B.open(); });
            item.appendChild(link);
        }
        const settings = document.getElementById("menu-item-settings");
        if (settings && settings.parentElement === list) list.insertBefore(item, settings);
        else if (item.parentElement !== list) list.appendChild(item);
        const locked = !!(setup.AgeGate && typeof setup.AgeGate.requiresConfirmation === "function"
            && setup.AgeGate.requiresConfirmation());
        item.hidden = locked;
        item.querySelector("a").textContent = B.t("menu");
    };
    B.close = function () {
        if (B.overlay) B.overlay.remove();
        B.overlay = null;
        if (B.previousFocus && B.previousFocus.isConnected) B.previousFocus.focus();
        B.previousFocus = null;
    };
    B.open = function () {
        if (typeof document === "undefined" || !document.body || B.overlay) return;
        if (setup.AgeGate && typeof setup.AgeGate.requiresConfirmation === "function"
            && setup.AgeGate.requiresConfirmation()) return;
        B.previousFocus = document.activeElement;
        const overlay = B.el("div", "soupir-beta-overlay");
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-label", B.t("title"));
        overlay.addEventListener("click", event => { if (event.target === overlay) B.close(); });
        overlay.addEventListener("keydown", event => {
            if (event.key === "Escape") { event.preventDefault(); B.close(); }
        });
        const panel = B.el("div", "soupir-beta-panel");
        const header = B.el("header", "soupir-beta-head");
        header.append(B.el("h2", "", B.t("title")), B.button("×", B.close, "soupir-beta-close"));
        const info = B.el("p", "", B.t("explanation"));
        const state = B.ensure();
        const toggle = B.el("label", "soupir-beta-toggle");
        const checkbox = B.el("input");
        checkbox.type = "checkbox";
        checkbox.checked = state.enabled;
        checkbox.addEventListener("change", () => { B.switch(checkbox.checked); B.render(); });
        toggle.append(checkbox, B.el("span", "", B.t("toggle")));
        const facts = B.el("div", "soupir-beta-facts");
        facts.append(B.el("p", "", `${B.t("status")}: ${state.enabled ? B.t("active") : B.t("inactive")}`),
            B.el("p", "", `${B.t("day")}: ${setup.WorldState.currentDay()}`),
            B.el("p", "", `${B.t("actions")}: ${B.keptEvents(state)} / ${state.sequence}`),
            B.el("p", "", `${B.t("days")}: ${state.daily.length}`));
        const buttons = B.el("div", "soupir-beta-actions");
        buttons.append(B.button(B.t("export"), () => {
            try { if (!B.download()) window.alert(B.t("unavailable")); }
            catch (error) { B.onError(error && error.message); window.alert(B.t("error")); }
        }), B.button(B.t("cleared"), () => {
            if (buttons.querySelector(".soupir-beta-confirm")) return;
            const confirmBox=B.el("div","soupir-beta-confirm");
            confirmBox.setAttribute("role","group");
            confirmBox.append(B.el("p","",B.t("clearConfirm")),
                B.button(B.t("cleared"),()=>{B.clearJournal();B.render();}),
                B.button(B.t("close"),()=>confirmBox.remove()));
            buttons.appendChild(confirmBox);
        }), B.button(B.t("close"), B.close));
        panel.append(header, info, toggle, facts,
            B.el("p", "soupir-beta-note", B.t("note")),
            B.el("p", "soupir-beta-note", B.t("limited")),
            B.el("p", "soupir-beta-note", B.t("privacy")), buttons);
        overlay.appendChild(panel);
        document.body.appendChild(overlay);
        B.overlay = overlay;
        header.querySelector("button").focus();
    };
    B.render = function () {
        if (!B.overlay) return;
        B.close();
        B.open();
    };
    B.refreshLanguage = function () {
        B.mountMenu();
        if (B.overlay) B.render();
        if (typeof document!=="undefined")document.querySelectorAll(".intro-beta-notice")
            .forEach(node=>{node.textContent=B.t("welcome");});
    };

    if (setup.WorldTimeHooks && typeof setup.WorldTimeHooks.register === "function")
        setup.WorldTimeHooks.register("beta-telemetry-121", B.onWorldTick, -150);
    if (setup.EventLedger && typeof setup.EventLedger.subscribe === "function")
        setup.EventLedger.subscribe("beta-telemetry-121", B.onEventLedger);
    if (typeof document !== "undefined" && typeof $ === "function") {
        $(document).on(":passagedisplay.beta-telemetry-121", B.onPassage);
        document.addEventListener("click", B.onClick, true);
        if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
            window.addEventListener("error", event => B.onError(event && event.message));
            window.addEventListener("unhandledrejection", event => B.onError(event && event.reason && event.reason.message));
        }
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", B.mountMenu);
        else B.mountMenu();
    }
})();
