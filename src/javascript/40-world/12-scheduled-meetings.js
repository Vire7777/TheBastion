"use strict";

/* Public commitments and discovered clandestine rendezvous.  Optional
 * gatherings are reminders, not obligations: missing one carries no penalty.
 * Keep at most a few attended sessions in the journal.  The date is part of
 * the ID, so refreshing the journal cannot duplicate a meeting. */
setup.Tasks.MEETING_PREFIX = "rendezvous:";
setup.Tasks.meetingTaskId = function (type, day) {
    return `${setup.Tasks.MEETING_PREFIX}${type}:${Math.max(1, Number(day) || 1)}`;
};
setup.Tasks.meetingDefinitions = function () {
    const definitions = [];
    if (setup.FightClub && setup.FightClub.ensure && setup.FightClub.ensure().accepted) {
        definitions.push({
            type: "fightClub", locationId: setup.FightClub.DISTRICT_BARRACKS,
            day: setup.FightClub.nextMeetingDay(), hour: 22, minute: 0,
            taskTitle: "task.meeting.fightClub.title", description: "task.meeting.fightClub.description",
            attendedDay: Math.max(Number(setup.FightClub.ensure().lastEventDay) || 0, Number(setup.FightClub.ensure().lastVisitDay) || 0)
        });
    }
    if (setup.InsectWorks && setup.InsectWorks.ensure) {
        const pit = setup.InsectWorks.ensure().pit;
        if (pit.discovered && pit.entranceInspected) {
            definitions.push({
                type: "insectPit", locationId: setup.InsectWorks.LOCATION_ID,
                day: setup.InsectWorks.nextPitMeetingDay(undefined, undefined, pit.lastVisitSessionDay),
                hour: 18, minute: 0,
                taskTitle: "task.meeting.insectPit.title", description: "task.meeting.insectPit.description",
                attendedDay: Number(pit.lastVisitSessionDay) || 0
            });
        }
    }
    return definitions;
};
setup.Tasks.meetingTask = function (definition) {
    const id = setup.Tasks.meetingTaskId(definition.type, definition.day);
    return {
        id, type: "optionalMeeting", meetingType: definition.type,
        meetingDay: definition.day, locationId: definition.locationId,
        titleKey: definition.taskTitle, descriptionKey: definition.description,
        descriptionValues: { dateDay: definition.day, time: `${String(definition.hour).padStart(2, "0")}:00` },
        deadline: definition.type === "insectPit"
            ? { day: definition.day + 1, hour: 2, minute: 0 }
            : { day: definition.day, hour: 22, minute: 0 },
        status: "active"
    };
};
setup.Tasks.syncScheduledMeetings = function () {
    const available = setup.Tasks.meetingDefinitions();
    const expectedIds = new Set(available.map(spec => setup.Tasks.meetingTaskId(spec.type, spec.day)));
    const tasks = setup.WorldState.tasks();
    // Old invitations are removed, not classified as failed quests.
    for (let index = tasks.length - 1; index >= 0; index -= 1) {
        const task = tasks[index];
        if (task && task.type === "optionalMeeting" && task.status === "active" && !expectedIds.has(task.id)) tasks.splice(index, 1);
    }
    available.forEach(spec => {
        const task = setup.Tasks.meetingTask(spec);
        if (spec.attendedDay === spec.day) return;
        setup.Tasks.upsert(task);
    });
    // Long-running saves should not fill the journal with years of old nights.
    for (const type of ["fightClub", "insectPit"]) {
        const closed = tasks.filter(task => task && task.meetingType === type && task.status !== "active")
            .sort((a, b) => Number(b.meetingDay) - Number(a.meetingDay));
        closed.slice(4).forEach(task => {
            const index = tasks.indexOf(task);
            if (index >= 0) tasks.splice(index, 1);
        });
    }
    return available;
};
setup.Tasks.attendScheduledMeeting = function (type, day) {
    const meetingDay = Math.max(1, Number(day) || 1);
    const current = setup.Tasks.meetingDefinitions().find(spec => spec.type === type);
    // At the arena the state may already mark the evening as attended.  The
    // current clock and venue, never guessed task data, authorize completion.
    if (!current && type !== "fightClub" && type !== "insectPit") return null;
    const valid = type === "fightClub"
        ? setup.FightClub.ensure().accepted && setup.FightClub.isMeetingDay(meetingDay)
        : setup.InsectWorks.ensure().pit.entranceInspected && setup.InsectWorks.pitSessionDay() === meetingDay;
    if (!valid) return null;
    const spec = current && current.day === meetingDay ? current : {
        type, day: meetingDay,
        locationId: type === "fightClub" ? 1 : setup.InsectWorks.LOCATION_ID,
        hour: type === "fightClub" ? 22 : 18,
        taskTitle: `task.meeting.${type}.title`, description: `task.meeting.${type}.description`
    };
    const task = setup.Tasks.upsert(setup.Tasks.meetingTask(spec));
    setup.Tasks.complete(task.id);
    return task;
};
