"use strict";

/* Hungarian texts for 71-art-studio-copy.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

(() => {
    const messages = {
    "hu": {
        "social.offer": "Közös műalkotást javasolsz",
        "social.unavailable": "Itt nem kezdeményezhetsz közös alkotást.",
        "social.collabAlready": "Ma már alkottatok együtt. {name} még dolgozik.",
        "social.toolsNeeded": "{name} azt javasolja, akkor kezdjetek hozzá, amikor már vannak saját szerszámaid.",
        "social.partsNeeded": "{name} alaposan átnézi a tervet, és az ujjain számolja végig, mi hiányzik még belőle: {parts}.",
        "social.feeNeeded": "{fee} zseton kell a kötőanyagokra és a befejező munkára, mielőtt együtt dolgoznál ezzel az alkotóval: {name}.",
        "social.storageFull": "Túl sok befejezetlen műved van ahhoz, hogy újba kezdj ezzel az alkotóval: {name}.",
        "home.limit": "Otthon csak két kisebb művet készíthetsz: a mobilt és a mozaikot. A másik négyhez keresd meg a művészek műhelyét az alsó negyedben.",
        "studio.allRecipes": "A közös munkaasztalok és szerszámok mind a hat alapmű elkészítését lehetővé teszik. Más művészekkel is találkozhatsz.",
        "demand": "Helyi kereslet: {percent}%",
        "social.heading": "A műhely törzsvendégei",
        "social.empty": "Ma egyik rendszeres művész sem dolgozik itt. Máshol is élik az életüket.",
        "social.working": "{name} az asztalánál dolgozik, összegyűjtött alkatrészek között.",
        "social.talk": "Beszélgetés vele: {name}",
        "social.exchange": "Ötletcsere (30 perc)",
        "social.done": "Ma már beszélgettetek a munkáról.",
        "social.good": "{name} a terved fölé hajol, és ujjheggyel arrébb tol két darabot. \"Ide. Nem, ide. Látod? Most már lélegzik.\" Látod, és ez egy kicsit bosszantó.",
        "social.bad": "{name} fél füllel hallgat, a keze közben is jár. \"Hm. Igen. Add ide a cérnát.\" Odaadod a cérnát. Mára ennyit vártak tőled.",
        "social.collabTitle": "Közös alkotás",
        "social.collabDesc": "Két ember közös műve textilből, üvegből és drótból. Bizalom, alapanyagok és idő szükséges. {name} az eladás nettó bevételének 30%-át kapja.",
        "social.collab": "Közös alkotás készítése vele: {name}",
        "social.collabLocked": "Előbb jobban meg kell ismernetek egymást, és itt kell találkoznotok, a munkaasztalánál.",
        "social.collabSuccess": "Elkészült a közös mű. {name} rád bízza az eladást, mert együtt dolgoztatok a darabon, és megbízik benned, ha megkapja az őt megillető részt.",
        "recipe.jointAssemblage": "Négykezes összeállítás"
    }
};
    for (const [lang, dict] of Object.entries(messages)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key,value] of Object.entries(dict)) setup.translations[lang][`art117.${key}`] = value;
    }
})();

(() => {
    const copy = {
        hu: {
            "title": "A művészek közös készlete",
            "open": "Közös készlet",
            "intro": "A készlet az egész műhelyé. A művészek maguk is hoznak alapanyagot, és a közösből dolgoznak. Az adományok lassan elismerést hoznak; aki csak elvesz, azt idővel figyelmeztetik.",
            "status": "Közös készlet: {count}/{capacity} darab. Hozzájárulásod a közösséghez: {balance}.",
            "row": "Nálad: {held} · Közös: {shared}",
            "depositAll": "Minden anyag leadása (15 perc)",
            "depositOne": "Egy darab leadása (15 perc)",
            "takeOne": "Egy darab elvétele (15 perc)",
            "leave": "Távozás a műhelyből",
            "group": "a műhely művészei",
            "deposited": "A közös készletbe teszed a leleteidet. A gesztusod nem marad észrevétlen.",
            "taken": "Elviszel egy darabot a közös készletből.",
            "warning": "„Mostanában többet viszel el, mint amennyit hozol” – mondja {name}. „Ez mindannyiunké. Gondolj a többiekre is.”",
            "expelled": "„Szóltunk előre” – mondja {name}. „Egy hétig nem dolgozhatsz itt. Utána visszajöhetsz, ha másképp viselkedsz.”",
            "denied": "A művészek kitiltottak a műhelyből. {duration} múlva térhetsz vissza.",
            "oneDay": "egy nap",
            "days": "{days} nap",
            "return": "Egy hét elteltével a művészek visszaengednek, de továbbra is figyelnek rád."
        }
    };
    for (const [lang, texts] of Object.entries(copy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, text] of Object.entries(texts)) setup.translations[lang][`art139.${key}`] = text;
    }
})();
