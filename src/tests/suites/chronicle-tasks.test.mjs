export function registerChronicleTaskTests(h) {
    const { testAt, assert, setup, State, context, reset } = h;
    let order = 730;
    const test = (name, fn) => testAt(order++, `chronicle and missions: ${name}`, fn);

    test("persistent, unique, bounded entries with real dates", () => {
        reset({ day: 7, hour: 16, minute: 30, locationId: 9 });
        const c = setup.Chronicle;
        assert.equal(c.record({ id: "first", title: "Le repas", text: "Mara m'a aidé." }).day, 7);
        assert.equal(c.record({ id: "first", title: "Duplicate", text: "Again" }), null);
        assert.equal(c.entries().length, 1);
        assert.equal(c.entries()[0].locationId, 9);
        for (let i = 0; i < c.LIMIT + 5; i++) c.record({ id: `day-${i}`, title: "Note", text: "Visible outcome" });
        assert.equal(c.entries().length, c.LIMIT);
        assert.equal(c.entries()[0].id, "day-5");
        const snapshot = JSON.parse(JSON.stringify(State.variables));
        State.variables = reset({ day: 100 });
        assert.equal(c.entries().length, 0, "No stale cross-save cache");
        State.variables = snapshot;
        assert.equal(c.entries().length, c.LIMIT, "Saved memories recover after state replacement");
    });

    test("important old events are recorded from displayed outcomes, not secret flags", () => {
        reset({ day: 5, hour: 12, locationId: 7 });
        const e = { instanceId: "letter-5", eventId: "arc_locker47", family: "locker47", actorIds: ["secret-witness"], context: { locationId: 7 } };
        const definition = { repeatPolicy: "once" };
        assert(setup.Chronicle.fromEvent(e, { title: "Casier 47", text: "Le joueur a entendu les pas.", details: { secretCulpritId: "should-never-appear" } }, definition));
        assert.equal(setup.Chronicle.fromEvent(e, { title: "Casier 47", text: "Le joueur a entendu les pas." }, definition), null);
        const saved = JSON.stringify(setup.Chronicle.entries());
        assert(!saved.includes("secret-witness"));
        assert(!saved.includes("should-never-appear"));
        assert(saved.includes("Le joueur a entendu les pas"));
        assert.equal(setup.Chronicle.fromEvent({ ...e, instanceId: "small-talk", eventId: "generic_weather" }, { title: "Vent", text: "Le vent souffle" }, { repeatPolicy: "repeatable" }), null);
    });

    test("living story entries keep the known names and support translation keys", () => {
        reset({ day: 12, locationId: 10 });
        const e = setup.Chronicle.record({ id: "living-one", kind: "living", family: "living_relations", titleKey: "living.bottle_ledger.opening.title", textKey: "living.bottle_ledger.opening.keep.result", values: { a: "Mara", b: "Odo" }, title: "A ledger", text: "Known outcome" });
        assert(e);
        const copy = setup.Chronicle.localized(e);
        assert(copy.title && copy.text);
        assert.equal(e.values.a, "Mara");
    });

    test("fanatic orders populate existing task journal, with actual stage and deadlines", () => {
        reset({ day: 14, hour: 20, minute: 0, locationId: 12, tasks: [] });
        const orderRecord = { id: "forgeBellows", status: "active", acceptedDay: 14, earliestDay: 15, deadlineDay: 17, attempts: 0 };
        const task = setup.AssemblyHouse.syncOrderTask(orderRecord);
        assert(task);
        assert.equal(task.titleKey, "assembly.fanatic.order.forgeBellows.name");
        assert.equal(task.locationId, 8);
        assert.equal(task.status, "active");
        assert.equal(task.deadline.day, 17);
        assert.equal(setup.AssemblyHouse.syncOrderTask(orderRecord).id, task.id);
        assert.equal(setup.WorldState.tasks().length, 1, "No duplicate order per refresh");
        orderRecord.status = "completed";
        setup.AssemblyHouse.syncOrderTask(orderRecord);
        assert.equal(task.locationId, 12, "Back to assembly for secret report");
        assert.equal(task.status, "active", "Do not complete until reported");
        setup.Tasks.complete(task.id);
        assert.equal(task.status, "completed");
        setup.AssemblyHouse.syncOrderTask(orderRecord);
        assert.equal(task.status, "completed", "Never reopen an already completed report");
    });

    test("chronicle remains purely private and fanatics leave distinct remembered stages", () => {
        reset({ day: 14, locationId: 12 });
        const orderRecord = { id: "insectMash", acceptedDay: 14, earliestDay: 14, deadlineDay: 17 };
        setup.AssemblyHouse.rememberOrder(orderRecord, "accepted");
        setup.AssemblyHouse.rememberOrder(orderRecord, "field-failed", { detectedKey: "task.fanatic.detected" });
        setup.AssemblyHouse.rememberOrder(orderRecord, "reported-failed");
        assert.equal(setup.Chronicle.entries().length, 3);
        assert(setup.Chronicle.entries().every(entry => entry.kind === "mission"));
        const field = setup.Chronicle.entries()[1];
        assert(setup.Chronicle.localized(field).text.includes(setup.t("task.fanatic.detected").trim()));
        assert.equal(typeof setup.Chronicle.entries()[0].values.earliestDay, "number");
        assert(!JSON.stringify(setup.WorldState.tasks()).includes("secretCulprit"));
    });
}
