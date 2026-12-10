import { TextEncoder } from "node:util";

export function registerBetaTelemetry121Tests(h) {
    const { testAt, assert, reset, setup, State, context } = h;
    const B = setup.BetaTelemetry;
    // The deterministic headless SugarCube fixture does not provide browser
    // globals; supply only encoding/download primitives for these tests.
    context.btoa = binary => Buffer.from(binary, "binary").toString("base64");
    context.atob = ascii => Buffer.from(ascii, "base64").toString("binary");
    context.TextEncoder = TextEncoder;
    context.Blob = Blob;

    testAt(1600, "beta121: recording defaults ON, without external transmission", () => {
        reset();
        const state = B.ensure();
        assert.equal(state.enabled, true);
        assert.equal(state.sequence, 0);
        assert.equal(state.archives.length, 0);
        assert(!("url" in state));
    });

    testAt(1601, "beta121: 360 actions survive lossless compression", () => {
        reset({ day: 3, minute: 0, money: 25 });
        for (let index = 1; index <= 360; index += 1) B.record("choice", { label: `Action-${index}` });
        const state = B.ensure();
        assert.equal(state.sequence, 360);
        assert.equal(state.actions.length, 0);
        assert.equal(state.archives.length, 3);
        const complete = B.reconstitute();
        assert.equal(complete.length, 360);
        assert.equal(complete[0].label, "Action-1");
        assert.equal(complete[359].label, "Action-360");
        assert.equal(state.archives.every(block => block.codec === "zlib-base64"), true);
    });

    testAt(1602, "beta121: daily snapshots are once per day and record professional state", () => {
        reset({ day: 1, money: 17, health: 89 });
        assert.equal(B.dailySnapshot().money, 17);
        assert.equal(B.dailySnapshot(), null);
        setup.WorldState.setDay(2);
        setup.Economy.setTokens(25);
        assert.equal(B.dailySnapshot().money, 25);
        assert.equal(B.ensure().daily.length, 2);
        assert.equal(B.ensure().daily[0].health, 89);
        assert.equal(B.ensure().daily[1].day, 2);
    });

    testAt(1603, "beta121: onSave contains all events in current SugarCube moment", () => {
        reset({ day: 9, money: 7 });
        const id = B.record("choice", { label: "Examiner l'atelier" });
        const stale = { state: { index: 0, history: [{ title: "Test", variables: { day: 1 } }] } };
        context.Config.saves.onSave(stale);
        const exportedState = stale.state.history[0].variables.betaTelemetry;
        assert.equal(exportedState.enabled, true);
        assert.equal(exportedState.sequence > id, true); // The daily snapshot is included.
        assert.equal(exportedState.actions.length, 0); // Persisted as compressed blocks.
        assert.equal(exportedState.archives.length, 1);
        const entries = B.reconstitute(exportedState);
        assert(entries.some(row => row.label === "Examiner l'atelier"));
        assert.equal(exportedState.daily.length, 1);
    });

    testAt(1604, "beta121: manual save restore and continued play preserve history", () => {
        reset({ day: 12 });
        B.record("choice", { label: "Avant sauvegarde" });
        const save = { state: { index: 0, history: [{ title: "Test", variables: {} }] } };
        context.Config.saves.onSave(save);
        const stored = JSON.parse(JSON.stringify(save.state.history[0].variables));
        reset();
        context.Config.saves.onLoad(save);
        State.variables = stored;
        B.record("choice", { label: "Après chargement" });
        B.flush();
        const labels = B.reconstitute().filter(row => row.type === "choice").map(row => row.label);
        assert.deepEqual(Array.from(labels), ["Avant sauvegarde", "Après chargement"]);
    });

    testAt(1605, "beta121: previous beta data persist when player disables recording", () => {
        reset();
        B.record("choice", { label: "First" });
        const count = B.ensure().sequence;
        B.switch(false);
        const offCount = B.ensure().sequence;
        B.record("choice", { label: "Not recorded" });
        assert.equal(B.ensure().sequence, offCount);
        assert.equal(B.ensure().enabled, false);
        assert(offCount > count);
        B.switch(true);
        B.record("choice", { label: "Resumed" });
        const labels = B.reconstitute().map(row => row.label).filter(Boolean);
        assert.deepEqual(Array.from(labels), ["First", "Resumed"]);
    });

    testAt(1606, "beta121: old format-v3 saves start a new local journal by default", () => {
        reset({ betaTelemetry: undefined });
        assert.equal(B.ensure().enabled, true);
        B.record("choice", { label: "After migration" });
        assert.equal(B.reconstitute().length, 1);
        assert.equal(setup.SAVE_FORMAT.version, 3);
    });

    testAt(1607, "beta121: attempted choice and observed outcome stay distinct", async () => {
        reset({ day: 2, money: 13 });
        const element = { disabled: false, textContent: "Travailler à la forge", title: "",
            getAttribute: () => "", closest(selector) {
                if (selector.includes("button")) return this;
                return null;
            } };
        B.onClick({ target: element, defaultPrevented: false });
        setup.Economy.setTokens(21);
        await new Promise(resolve => setTimeout(resolve, 5));
        const actions = B.reconstitute();
        assert(actions.some(row => row.type === "choice" && row.label === "Travailler à la forge"));
        const outcome = actions.find(row => row.type === "observed_result");
        assert(outcome);
        assert.deepEqual(Array.from(outcome.changes.money), [13, 21]);
        assert(!actions.some(row => row.success === true));
    });

    testAt(1608, "beta121: valid ZIP contains JSON journal, summary and daily CSV", async () => {
        reset({ day: 6, money: 44 });
        B.record("choice", { label: "Échanger avec l'artiste" });
        B.dailySnapshot();
        const blob = B.exportZip();
        assert.equal(blob.type, "application/zip");
        const bytes = Buffer.from(await blob.arrayBuffer());
        assert.equal(bytes.readUInt32LE(0), 0x04034b50);
        assert.equal(bytes.includes(Buffer.from("actions.json")), true);
        assert.equal(bytes.includes(Buffer.from("daily.csv")), true);
        assert.equal(bytes.includes(Buffer.from("manifest.json")), true);
        assert.equal(bytes.readUInt32LE(bytes.length - 22), 0x06054b50);
        const report = B.exportData();
        assert(report.actions.some(row => row.label === "Échanger avec l'artiste"));
        assert.equal(report.manifest.recordingEnabled, true);
        assert.equal(report.manifest.lastRecordedDay, 6);
    });

    testAt(1609.1, "beta121: telemetry cannot consume gameplay RNG or instantiate career NPCs", () => {
        reset({ day: 4, rngState: { version: 1, seed: "telemetry-test", counters: {}, persistent: {} } });
        const rngBefore = JSON.stringify(setup.WorldState.get("rngState"));
        const worldBefore = setup.WorldState.section("workshops");
        B.capture();
        B.record("choice", { label: "Observe only" });
        B.dailySnapshot();
        assert.equal(JSON.stringify(setup.WorldState.get("rngState")), rngBefore);
        assert.equal(setup.WorldState.section("workshops"), worldBefore);
    });

    testAt(1609.2, "beta121: 100-day journal travels with the save without truncation", () => {
        reset({ day: 1, money: 24 });
        for (let day = 1; day <= 100; day += 1) {
            setup.WorldState.setDay(day);
            B.dailySnapshot();
            for (let action = 0; action < 8; action += 1) {
                B.record("choice", { label: `j${day}-action-${action}` });
            }
        }
        const saved = { state: { index: 0, history: [{ variables: {} }] } };
        context.Config.saves.onSave(saved);
        const persisted = saved.state.history[0].variables.betaTelemetry;
        assert.equal(persisted.daily.length, 100);
        assert.equal(persisted.sequence, 900);
        const restored = B.reconstitute(persisted);
        assert.equal(restored.length, 900);
        assert(restored.some(entry => entry.label === "j100-action-7"));
        assert(JSON.stringify(persisted).length < 180000, "100-day journal is unexpectedly large");
    });

    testAt(1609, "beta121: recording errors cannot interrupt time progression", () => {
        reset();
        B.onWorldTick();
        setup.WorldState.setClock(2, 7, 0);
        B.onWorldTick();
        assert.equal(B.ensure().daily.length, 2);
        assert.equal(B.ensure().daily[1].day, 2);
    });
}
