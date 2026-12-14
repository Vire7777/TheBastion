"use strict";

/* Hungarian texts for 62-discovery-opportunities.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const messages = {
        hu: {
            "ask.youth": "Megkérdezni, mi történt a többiekkel",
            "ask.mentor": "Megkérdezni, ki hiányzik még innen",
            "ask.bystander": "Megkérdezni, mi tűnt fel neki",
            unavailable: "„Most nem.”",
            "cue.youth.work.a": "„Könnyebb a munka, ha valaki segít.”",
            "cue.youth.work.b": "„Tegnap valaki kérés nélkül megfogta a ládám másik végét. Az egész nap könnyebb lett tőle.”",
            "cue.youth.strain.a": "„Van, hogy a másik irányból megyek haza. Hosszabb, de kevesebb emberbe botlik az ember.”",
            "cue.youth.strain.b": "„Akik mindig mindenki helyett döntenek, azokat most hagyom beszélni, és azt csinálom, amit akarok.”",
            "cue.youth.loss.a": "„Eggyel kevesebben vagyunk a munkánál. Többet gondolok rá, mint amennyit mondok.”",
            "cue.youth.loss.b": "„Néha addig bámulok egy üres helyet, amíg valaki meg nem bök, hogy folytassam.”",
            "cue.mentor.loss.a": "„A munka megy tovább. De van egy munkapad, amelyhez senki sem ül le.”",
            "cue.mentor.loss.b": "„Az órák újraindultak, igen. De minden mozdulatnál valaki megjegyzi: »régen ezt másképp csináltuk«.”",
            "cue.bystander.work.a": "„Munka után néhány fiatal ottmarad segíteni a többieknek. Ez új.”",
            "cue.bystander.work.b": "„Látok kettőt-hármat, akik munka után is együtt dolgoznak. Most kivételesen nem rosszaságból.”",
            "cue.bystander.strain.a": "„Van néhány fiatal, aki már nem néz egymás szemébe.”",
            "cue.bystander.strain.b": "„A munkánál már nem olyan a hangulat. Rögtön érezni.”",
            "cue.bystander.loss.a": "„Mostanában van egy arc, amit már nem látunk.”",
            "cue.bystander.loss.b": "„A fiatalok között van egy hely, amit senki sem foglal el.”",
            "observer.work": "„Naponta látom, hogyan viselkednek a közös munka közben, de a magánbeszélgetéseikről semmit sem tudok. Ha érdekel, kérdezd meg őket.”",
            "observer.strain": "„Látom, hogy kerülik egymást, igen. Hogy mi történt köztük, nem tudom, és nem is kérdezem.”",
            "observer.loss": "„Van egy üres hely. A többiről mást kell kérdezni.”"
        }
    };
    for (const [language, copy] of Object.entries(messages))
        for (const [key, value] of Object.entries(copy))
            setup.translations[language][`discovery019.${key}`] = value;
}
