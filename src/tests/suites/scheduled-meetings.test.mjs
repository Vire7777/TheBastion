export function registerScheduledMeetingsTests(h) {
    const { testAt, assert, setup, State, context, reset } = h;
    let n = 752;
    const test = (name, fn) => testAt(n++, `scheduled gatherings: ${name}`, fn);

    test("two distinct fixed evenings per week with pit open after midnight", () => {
        reset({ day: 1, hour: 10, minute: 0, locationId: 5, tasks: [] });
        assert.deepEqual(Array.from({ length: 14 }, (_, i) => i + 1).filter(day => setup.FightClub.isMeetingDay(day)), [3, 6, 10, 13]);
        assert.deepEqual(Array.from({ length: 14 }, (_, i) => i + 1).filter(day => setup.InsectWorks.isPitMeetingDay(day)), [2, 5, 9, 12]);
        assert.equal(setup.InsectWorks.pitSessionDay(2, 18 * 60 - 1), null);
        assert.equal(setup.InsectWorks.pitSessionDay(2, 18 * 60), 2);
        assert.equal(setup.InsectWorks.pitSessionDay(3, 0), 2);
        assert.equal(setup.InsectWorks.pitSessionDay(3, 119), 2);
        assert.equal(setup.InsectWorks.pitSessionDay(3, 120), null);
        assert.equal(setup.InsectWorks.pitSessionDay(4, 1300), null);
        assert.equal(setup.InsectWorks.nextPitMeetingDay(3, 30), 2);
        assert.equal(setup.InsectWorks.nextPitMeetingDay(3, 30, 2), 5);
        assert.equal(setup.InsectWorks.nextPitMeetingDay(3, 120), 5);
    });

    test("no underground meeting is revealed before the player's discovery", () => {
        reset({ day: 1, hour: 14, locationId: 5, tasks: [] });
        assert.equal(setup.Tasks.syncScheduledMeetings().length, 0);
        assert.equal(setup.WorldState.tasks().length, 0);
        const pit = setup.InsectWorks.ensure().pit;
        pit.discovered = true;
        pit.entranceInspected = false;
        assert.equal(setup.Tasks.syncScheduledMeetings().length, 0);
        pit.entranceInspected = true;
        const task = setup.Tasks.syncScheduledMeetings()[0];
        assert.equal(task.type, "insectPit");
        assert.equal(task.day, 2);
        assert.equal(setup.WorldState.tasks()[0].deadline.day, 3);
        assert.equal(setup.WorldState.tasks()[0].deadline.hour, 2);
    });

    test("invitation and visits create and complete optional reminders", () => {
        reset({ day: 3, hour: 19, minute: 0, locationId: 1, tasks: [] });
        setup.FightClub.acceptInvitation(10, null);
        const id = setup.Tasks.meetingTaskId("fightClub", 3);
        assert.equal(setup.WorldState.tasks().find(t => t.id === id).status, "active");
        setup.Tasks.syncScheduledMeetings();
        assert.equal(setup.WorldState.tasks().filter(t => t.id === id).length, 1);
        const attended = setup.Tasks.attendScheduledMeeting("fightClub", 3);
        assert.equal(attended.status, "completed");
        setup.FightClub.ensure().lastVisitDay = 3;
        const upcoming = setup.Tasks.syncScheduledMeetings().find(item => item.type === "fightClub");
        assert.equal(upcoming.day, 6);
        assert.equal(setup.WorldState.tasks().find(t => t.id === id).status, "completed");
        assert.equal(setup.WorldState.tasks().find(t => t.id === setup.Tasks.meetingTaskId("fightClub", 6)).status, "active");
        assert(setup.Chronicle.entries().some(entry => entry.id === "fight-club-invitation:3"));
    });

    test("missing an optional night is not logged as a failed mission", () => {
        reset({ day: 2, hour: 15, minute: 0, locationId: 5, tasks: [] });
        const pit = setup.InsectWorks.ensure().pit;
        pit.discovered = true;
        pit.entranceInspected = true;
        setup.Tasks.syncScheduledMeetings();
        assert.equal(setup.WorldState.tasks()[0].meetingDay, 2);
        setup.WorldState.setClock(3, 3, 0);
        setup.Tasks.syncScheduledMeetings();
        assert.equal(setup.WorldState.tasks().some(t => t.meetingDay === 2), false);
        assert.equal(setup.WorldState.tasks().find(t => t.type === "optionalMeeting").meetingDay, 5);
        assert.equal(setup.WorldState.tasks().filter(t => t.status === "failed").length, 0);
    });

    test("midnight does not replace fighters and only one bout is available per gathering", () => {
        reset({ day: 2, hour: 23, minute: 30, locationId: 5, tasks: [] });
        const state = setup.InsectWorks.ensure();
        state.pit.discovered = true;
        state.pit.entranceInspected = true;
        const bout = setup.InsectWorks.ensureBout();
        assert(bout && bout.sessionDay === 2);
        setup.WorldState.setClock(3, 0, 15);
        assert.equal(setup.InsectWorks.ensureBout(), bout, "same bout and participants across midnight");
        state.pit.lastBoutSessionDay = 2;
        assert.equal(setup.InsectWorks.ensureBout(), null, "a completed bout cannot be regenerated before 02:00");
        assert.equal(setup.InsectWorks.placeBet("left", 1), false, "no second stake in the same session");
        setup.WorldState.setClock(5, 18, 0);
        assert(setup.InsectWorks.ensureBout(), "new session gets its own fighters");
    });

    test("appointments persist over a save round-trip and labels translate in four languages", () => {
        reset({ day: 5, hour: 9, minute: 0, locationId: 5, tasks: [] });
        const pit = setup.InsectWorks.ensure().pit;
        pit.discovered = true;
        pit.entranceInspected = true;
        setup.Tasks.syncScheduledMeetings();
        const before = setup.Tasks.meetingTaskId("insectPit", 5);
        const saved = JSON.parse(JSON.stringify(State.variables));
        reset({ day: 55, tasks: [] });
        State.variables = saved;
        assert.equal(setup.WorldState.tasks().find(t => t.id === before).deadline.day, 6);
        const originalLanguage = context.settings.soupirLanguage;
        try {
            for (const [lang, code] of [["Français","fr"], ["English","en"], ["Español","es"], ["Magyar","hu"]]) {
                context.settings.soupirLanguage = lang;
                const description = setup.t("task.meeting.insectPit.description", { date: setup.GameCalendar.formatDate(5) });
                assert(description.length > 50, `${code} missing meaningful event description`);
                assert(!description.includes("[task.meeting"), `${code} has missing translation`);
            }
        } finally { context.settings.soupirLanguage = originalLanguage; }
    });
    test("Council files enter tasks only after the player chooses to work them", () => {
        reset({ day: 4, hour: 9, minute: 0, locationId: 11, infirmaryAssessmentComplete: true, tasks: [] });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 1;
        const record = { id: "selected-case-task-test", templateId: "openedDispatch",
            week: setup.CouncilHouse.caseWeek(), status: "open", progress: 0, required: 3,
            stepIndex: 0, sessions: 0, actors: {}, choices: [] };
        council.caseBoard.week = setup.CouncilHouse.caseWeek();
        council.caseBoard.cases = [record];
        assert.equal(setup.WorldState.tasks().filter(t => t.type === "investigation").length, 0);
        const originalOpen = setup.CouncilHouse.openCaseAreas;
        setup.CouncilHouse.openCaseAreas = () => true;
        try {
            assert.equal(setup.CouncilHouse.workCase(record.id), true);
            const entry = setup.WorldState.tasks().find(t => t.id === "investigation:selected-case-task-test");
            assert(entry && entry.status === "active" && entry.locationId === 11);
            assert.equal(entry.descriptionValues.nameKey, "council.investigator.case.openedDispatch.name");
            setup.CouncilHouse.workCase(record.id);
            assert.equal(setup.WorldState.tasks().filter(t => t.id === entry.id).length, 1);
            setup.Tasks.complete(entry.id);
            assert.equal(entry.status, "completed");
        } finally { setup.CouncilHouse.openCaseAreas = originalOpen; }
    });

    test("chronicle localizes consequential cases without exposing sealed conclusions", () => {
        reset({ day: 8, hour: 15, locationId: 11 });
        const entry = setup.Chronicle.note("advanced-filed:test", "chronicle.investigation.closed.title",
            "chronicle.investigation.advancedFiled.text",
            { nameKey: "council.investigator.advanced.borrowedMedicine.name", pay: 20 },
            { kind: "mission", family: "investigation", locationId: 11 });
        assert(entry);
        const previous = context.settings.soupirLanguage;
        try {
            context.settings.soupirLanguage = "English";
            const english = setup.Chronicle.localized(entry).text;
            context.settings.soupirLanguage = "Français";
            const french = setup.Chronicle.localized(entry).text;
            assert.notEqual(english, french);
            assert(english.includes("20") && french.includes("20"));
            assert(!JSON.stringify(entry).includes("resultTruth"));
            assert(!JSON.stringify(entry).includes("secretCulprit"));
        } finally { context.settings.soupirLanguage = previous; }
    });

}
