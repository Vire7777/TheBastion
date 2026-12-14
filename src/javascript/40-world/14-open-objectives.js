"use strict";
/* Open-ended ambitions/problems in the existing Tasks ledger. They are
 * observations of the player's situation, not instructions or quest chains. */
setup.Tasks = setup.Tasks || {};
(function (T) {
    T.goal = function (id, titleKey, descriptionKey, locationId, values) {
        return T.upsert({ id, type: "openGoal", status: "active", titleKey, descriptionKey,
            descriptionValues: values || {}, locationId: Number(locationId) || 1, deadline: null });
    };
    T.withdrawOpenGoal = function (id, reason) {
        const tasks = setup.WorldState.tasks();
        const index = tasks.findIndex(task => task && task.id === id && task.status === "active");
        if (index < 0) return false;
        // Withdrawal is neither success nor failure. Do not pollute the task
        // history with the player's voluntary resignation.
        const task = tasks[index];
        tasks.splice(index, 1);
        if (setup.EventLedger) setup.EventLedger.emit({
            id: `task:${id}:withdraw:${setup.WorldState.currentDay()}`,
            source: "tasks", family: "openGoal", threadId: id,
            type: "taskStatus", outcome: "withdrawn", knownTo: ["player"],
            truth: { taskId: id, reason: reason || null }, locationId: task.locationId
        });
        return true;
    };
    T.syncUpperGoal064 = function (refused) {
        const id = "goal:upperAccess";
        const exists = setup.WorldState.tasks().find(t => t && t.id === id);
        if (exists && exists.status !== "active") return;
        if (setup.UpperDistrict && setup.UpperDistrict.hasAccess && setup.UpperDistrict.hasAccess()) {
            if (exists) T.complete(id);
        } else if (refused && !exists) {
            T.goal(id, "goal064.upper.title", "goal064.upper.description", 13);
        }
    };
    T.syncOpenGoals = function () {
        if (!setup.WorldState.hasSeenMap()) return;
        const tasks = setup.WorldState.tasks();
        const oldJob = tasks.find(t => t && t.id === "goal:firstJob");
        const active = setup.Careers && setup.Careers.active ? setup.Careers.active() : null;
        if (active) {
            if (oldJob && oldJob.status === "active") T.complete("goal:firstJob");
        } else if (!oldJob) T.goal("goal:firstJob", "goal064.job.title", "goal064.job.description", 4);
        const housing = setup.Housing && setup.Housing.ensure ? setup.Housing.ensure() : null;
        const hasHome = Boolean(housing && housing.assigned);
        const homeTask = tasks.find(t => t && t.id === "goal:firstHome");
        if (hasHome && homeTask && homeTask.status === "active") T.complete("goal:firstHome");
        else if (!hasHome && !homeTask)
            T.goal("goal:firstHome", "goal064.home.title", "goal064.home.description", 10);
        const oldCareers = tasks.filter(t => t && t.status === "active" && String(t.id).startsWith("goal:career:"));
        const jobKey = active ? `goal:career:${active.district}:${active.type || "default"}` : null;
        oldCareers.forEach(task => { if (task.id !== jobKey) T.withdrawOpenGoal(task.id, "employmentChanged"); });
        if (active && jobKey) {
            const rank = T.careerFinalRank064(active);
            if (rank && Number(active.grade) >= rank.number) {
                const existing = tasks.find(t => t.id === jobKey);
                if (existing && existing.status === "active") T.complete(jobKey);
            } else {
                if (rank) T.goal(jobKey, "goal064.career.title", "goal064.career.description",
                    setup.Careers.activeLocationId(active), { gradeKey: rank.nameKey });
            }
        }
        T.syncUpperGoal064(false);
        if (setup.HousingRacket && setup.HousingRacket.task) setup.HousingRacket.task();
        // Restore a pending mafia audience in pre-102 saves, without creating
        // a gang identity or revealing an unknown boss from the task panel.
        if (setup.UnderworldCareer?.syncIntroductionTask) setup.UnderworldCareer.syncIntroductionTask();
        // v0.3.25: restore an accepted criminal mission when opening Tasks
        // from an older save, without re-accepting or rerolling its target.
        if (setup.UnderworldCareer?.syncMissionTask035) setup.UnderworldCareer.syncMissionTask035();
    };
    // Read the actual terminal rank of the registered trade rather than a
    // hand-maintained numeric guess. The UI translates gradeKey when opened,
    // so changing languages never leaves a stale rank name in the task.
    T.careerFinalRank064 = function (active) {
        if (!active) return null;
        const district = String(active.district || "");
        const type = String(active.type || "default");
        const systems = {
            central: setup.CentralSquare, workshops: setup.Workshops,
            myceliumWorks: setup.MyceliumWorks, warehouses: setup.Warehouses,
            communalRestaurant: setup.CommunalRestaurant, infirmary: setup.InfirmaryDistrict
        };
        const system = systems[district];
        let data = system && typeof system.careerData === "function"
            ? system.careerData(type, active.state) : null;
        if (district === "insectWorks") data = {
            grades: setup.InsectWorks.CAREER_GRADES, gradePrefix: "insect.career.grade"
        };
        if (district === "entranceBarracks") data = {
            grades: setup.EntranceBarracks.GRADES, gradePrefix: "barracks.grade"
        };
        if (district === "councilHouse") data = {
            grades: setup.CouncilHouse.INSPECTOR_GRADES, gradePrefix: "council.inspector.grade"
        };
        if (district === "underworld" && type === "underworld" && setup.UnderworldCareer) data = {
            grades: setup.UnderworldCareer.GRADES, gradePrefix: "underworld.rank"
        };
        /* The infirmary names its key "prefix": accept both, or nurses and pharmacists
         * never reach "the top of their trade". */
        const prefix = data && (data.gradePrefix || data.prefix);
        if (!data || !data.grades || !prefix) return null;
        const numbers = Object.keys(data.grades).map(Number).filter(Number.isFinite);
        if (!numbers.length) return null;
        const number = Math.max(...numbers);
        return { number, nameKey: `${prefix}.${number}` };
    };

})(setup.Tasks);
