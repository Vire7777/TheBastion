"use strict";
/* Rendezvous, personal milestones, and the two weekly clandestine calendars. */
const meetingCopy = {
    en: {
        "task.investigation.title": "Investigation under way",
        "task.investigation.description": "You have begun examining {name}. The file remains open: follow up the leads at the Council investigation office or submit your report.",
        "chronicle.investigation.closed.title": "A report filed with the Council",
        "chronicle.investigation.advancedFiled.text": "Conclusion filed for {name}. The office paid {pay} tokens. What the report has changed, you'll find out later. Or never.",
        "task.meeting.fightClub.title": "Next underground fight-club night",
        "task.meeting.fightClub.description": "You know the hidden fighting circle in the barracks. Next gathering: {date}, entry from 21:00 to 22:00 in the training room. Attendance is optional.",
        "task.meeting.insectPit.title": "Next insect-pit bouts",
        "task.meeting.insectPit.description": "You have found the pit beneath the breeding halls. Next meeting: {date}, from 18:00 until 02:00. You may watch or bet; nobody is waiting for you specifically.",
        "insect.pit.closedScheduled": "There are no bouts at the pit tonight. Next meeting: {meeting} (18:00–02:00).",
        "insect.pit.finishedTonight": "Your fights are over for tonight. Next evening: {meeting}.",
        "chronicle.fightClub.invitation.title": "An invitation below the barracks",
        "chronicle.fightClub.invitation.text": "You accepted an invitation to the barracks' hidden fighting circle. The next gathering is announced for {date}, at 22:00.",
        "chronicle.expedition.enrolled.title": "A place on an expedition",
        "chronicle.expedition.enrolled.text": "You've signed on for {name}. Departure is set for {date} at {time}; you'll need to report to the Expedition Yard.",
        "chronicle.expedition.returned.title": "The expedition returns",
        "chronicle.expedition.returned.text": "You returned from {name}. The record says: {outcome}. A short line for everything that happened outside.",
        "chronicle.expedition.missed.title": "A missed departure",
        "chronicle.expedition.missed.text": "{name} left without you. Your name was in the departure register; someone crossed it out, pressing hard.",
        "chronicle.romance.date.title": "A meeting arranged",
        "chronicle.romance.date.text": "You arranged to meet {name} at {place} on {date} at {time}.",
        "chronicle.romance.completed.title": "A meeting remembered",
        "chronicle.romance.completed.text": "You did meet {name} as arranged. This time it isn't just a date marked down for later.",
        "chronicle.romance.missed.title": "A meeting missed",
        "chronicle.romance.missed.text": "You didn't meet {name} as planned. The appointment is still written down, but it never happened."
    }
};
for (const [lang, copy] of Object.entries(meetingCopy)) {
    setup.translations[lang] = setup.translations[lang] || {};
    Object.assign(setup.translations[lang], copy);
}
