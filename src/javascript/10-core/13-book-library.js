"use strict";

/* The novels are optional, offline, extra-diegetic reading material. Nothing
 * in this UI is stored in the SugarCube story state or calls GameTime/Engine.play.
 * Source PDFs and French manuscripts live in src/reference/books; only the
 * covers and one English chapter script at a time are used at runtime. */
setup.BookLibrary = setup.BookLibrary || {};
setup.BookLibrary.PROGRESS_KEY = "soupir-the-bastion.books.v1";
setup.BookLibrary.books = setup.BookLibraryCatalog || [];
setup.BookLibrary._cache = new Map();
setup.BookLibrary._requestGeneration = 0;
setup.BookLibrary._view = "catalogue";
setup.BookLibrary._section = "novels";
setup.BookLibrary._creatureId = null;
setup.BookLibrary._bookId = null;
setup.BookLibrary._chapter = 1;
setup.BookLibrary._overlay = null;
setup.BookLibrary._previousFocus = null;
setup.BookLibrary._scrollTimer = null;
setup.BookLibrary._openingAtSavedPosition = false;

setup.BookLibrary.copy = {
    en: {
        menu: "Encyclopedia", title: "The novels of SOUPIR", intro: "Read the three complete novels that inspired The Bastion, free and offline.",
        note: "English editions. These books may reveal creatures, locations and events you have not yet encountered in the game.",
        chapters: "Chapters", read: "Read", continue: "Continue reading", close: "Close encyclopedia", returnBooks: "All books",
        contents: "Contents", previous: "Previous", next: "Next", small: "Smaller type", big: "Larger type",
        progress: "Resume at chapter {chapter}", loading: "Opening chapter…", error: "This chapter could not be loaded. Check the books folder in the game assets.",
        retry: "Try again", english: "Full novel · English", noProgress: "Start reading", chapter: "Chapter {number}", position: "Reading position saved locally",
        tabNovels: "Novels", tabBestiary: "Bestiary", bestiaryTitle: "The bestiary of SOUPIR",
        bestiaryIntro: "What lives beyond the walls, and sometimes within them.",
        bestiaryNote: "The others appear as you meet them: on expeditions, during the crises, in the works.",
        habitat: "Habitat:", returnBestiary: "All creatures", bestiaryCount: "Creatures discovered: {known} of {total}", unknownCreature: "Unknown creature"
    },
    fr: {
        menu: "Encyclopédie", title: "Les romans de SOUPIR", intro: "Retrouvez gratuitement et hors connexion les trois romans à l'origine du Bastion.",
        note: "Éditions anglaises. Ces livres peuvent révéler des créatures, lieux et événements encore inconnus dans le jeu.",
        chapters: "Chapitres", read: "Lire", continue: "Reprendre la lecture", close: "Fermer l'encyclopédie", returnBooks: "Tous les livres",
        contents: "Sommaire", previous: "Précédent", next: "Suivant", small: "Réduire le texte", big: "Agrandir le texte",
        progress: "Reprendre au chapitre {chapter}", loading: "Ouverture du chapitre…", error: "Ce chapitre n'a pas pu être chargé. Vérifiez le dossier des livres dans les ressources du jeu.",
        retry: "Réessayer", english: "Roman intégral · Anglais", noProgress: "Commencer la lecture", chapter: "Chapitre {number}", position: "Progression mémorisée sur cet appareil",
        tabNovels: "Romans", tabBestiary: "Bestiaire", bestiaryTitle: "Le bestiaire de SOUPIR",
        bestiaryIntro: "Ce qui vit au-delà des murs, et parfois en deçà.",
        bestiaryNote: "Les autres apparaissent quand vous les croisez : en expédition, pendant les crises, dans les ateliers.",
        habitat: "Habitat :", returnBestiary: "Toutes les créatures", bestiaryCount: "Créatures découvertes : {known} sur {total}", unknownCreature: "Créature inconnue"
    },
    es: {
        menu: "Enciclopedia", title: "Las novelas de SOUPIR", intro: "Lee gratuitamente y sin conexión las tres novelas que inspiraron The Bastion.",
        note: "Ediciones en inglés. Los libros pueden revelar criaturas, lugares y acontecimientos que aún no conoces en el juego.",
        chapters: "Capítulos", read: "Leer", continue: "Continuar leyendo", close: "Cerrar enciclopedia", returnBooks: "Todos los libros",
        contents: "Índice", previous: "Anterior", next: "Siguiente", small: "Texto más pequeño", big: "Texto más grande",
        progress: "Retomar en el capítulo {chapter}", loading: "Abriendo capítulo…", error: "No se pudo cargar el capítulo. Comprueba los archivos de los libros en los recursos del juego.",
        retry: "Reintentar", english: "Novela completa · Inglés", noProgress: "Empezar a leer", chapter: "Capítulo {number}", position: "Progreso guardado en este dispositivo",
        tabNovels: "Novelas", tabBestiary: "Bestiario", bestiaryTitle: "El bestiario de SOUPIR",
        bestiaryIntro: "Lo que vive más allá de los muros, y a veces dentro de ellos.",
        bestiaryNote: "Las demás aparecen cuando te cruzas con ellas: en las expediciones, durante las crisis, en los talleres.",
        habitat: "Hábitat:", returnBestiary: "Todas las criaturas", bestiaryCount: "Criaturas descubiertas: {known} de {total}", unknownCreature: "Criatura desconocida"
    },
    hu: {
        menu: "Enciklopédia", title: "A SOUPIR regényei", intro: "Olvasd el ingyen és offline a The Bastion világát ihlető három teljes regényt.",
        note: "Angol nyelvű kiadások. A könyvek a játékban még ismeretlen lényeket, helyeket és eseményeket fedhetnek fel.",
        chapters: "Fejezetek", read: "Olvasás", continue: "Olvasás folytatása", close: "Enciklopédia bezárása", returnBooks: "Összes könyv",
        contents: "Tartalomjegyzék", previous: "Előző", next: "Következő", small: "Kisebb betűk", big: "Nagyobb betűk",
        progress: "Folytatás a(z) {chapter}. fejezettől", loading: "Fejezet megnyitása…", error: "A fejezet nem tölthető be. Ellenőrizd a játék könyvfájljait.",
        retry: "Újrapróbálás", english: "Teljes regény · Angol", noProgress: "Olvasás kezdése", chapter: "{number}. fejezet", position: "Az olvasási helyzetet a készülék menti",
        tabNovels: "Regények", tabBestiary: "Bestiárium", bestiaryTitle: "A SOUPIR bestiáriuma",
        bestiaryIntro: "Ami a falakon túl él, és néha azokon belül is.",
        bestiaryNote: "A többi akkor jelenik meg, amikor találkozol velük: expedíciókon, válságok idején, a műhelyekben.",
        habitat: "Élőhely:", returnBestiary: "Összes lény", bestiaryCount: "{total} lényből {known} felfedezve", unknownCreature: "Ismeretlen lény"
    }
};
setup.BookLibrary.language = function () {
    const result = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
    return setup.BookLibrary.copy[result] ? result : "en";
};
setup.BookLibrary.text = function (key, values) {
    const source = setup.BookLibrary.copy[setup.BookLibrary.language()];
    return String(source[key] || setup.BookLibrary.copy.en[key] || key).replace(/\{([a-z]+)\}/g, (_, name) =>
        String(values && Object.prototype.hasOwnProperty.call(values, name) ? values[name] : ""));
};
/* Non-spoiler introductions grounded in the opening chapters. */
setup.BookLibrary.summaries = {
    en: {
        "soupir-1": "In Verd-Steel, Jure grows up surrounded by hunger, ash and the unending Drone.",
        "soupir-2": "After a convoy disaster, Ilan must cross a world where the earth itself can kill.",
        "soupir-3": "A family shelters in a secluded mountain garden while danger waits beyond its cliffs."
    },
    fr: {
        "soupir-1": "À Verd-Steel, Jure grandit parmi la faim, les cendres et le Bourdon incessant.",
        "soupir-2": "Après la catastrophe d'un convoi, Ilan traverse un monde où la terre elle-même est mortelle.",
        "soupir-3": "Une famille vit à l'abri dans un jardin de montagne, tandis que le danger attend au-delà des falaises."
    },
    es: {
        "soupir-1": "En Verd-Steel, Jure crece entre el hambre, la ceniza y el incesante Zumbido.",
        "soupir-2": "Tras la catástrofe de un convoy, Ilan debe atravesar un mundo donde la propia tierra puede matar.",
        "soupir-3": "Una familia se refugia en un jardín de montaña mientras el peligro acecha más allá de los acantilados."
    },
    hu: {
        "soupir-1": "Verd-Steelben Jure az éhség, a hamu és a szüntelen Zúgás világában nő fel.",
        "soupir-2": "Egy konvoj pusztulása után Ilannak át kell kelnie egy világon, ahol maga a föld is ölhet.",
        "soupir-3": "Egy család eldugott hegyi kertben talál menedéket, a sziklákon túl azonban veszély leselkedik."
    }
};
setup.BookLibrary.summary = function (id) {
    const summaries = setup.BookLibrary.summaries[setup.BookLibrary.language()] || setup.BookLibrary.summaries.en;
    return summaries[id] || setup.BookLibrary.summaries.en[id] || "";
};
setup.BookLibrary.book = function (id) {
    return setup.BookLibrary.books.find(book => book.id === id) || null;
};
setup.BookLibrary.progress = function () {
    let raw = null;
    try { raw = typeof localStorage !== "undefined" ? localStorage.getItem(setup.BookLibrary.PROGRESS_KEY) : null; }
    catch (error) { /* Private storage is optional. */ }
    let parsed = null;
    try { parsed = raw ? JSON.parse(raw) : null; } catch (error) { /* Malformed preference: reset safely. */ }
    const state = parsed && parsed.version === 1 && typeof parsed === "object" ? parsed : {};
    return { version: 1, fontSize: Number.isFinite(state.fontSize) ? Math.max(16, Math.min(28, state.fontSize)) : 19,
        positions: state.positions && typeof state.positions === "object" && !Array.isArray(state.positions) ? state.positions : {} };
};
setup.BookLibrary.position = function (id) {
    const book = setup.BookLibrary.book(id);
    if (!book) return null;
    const value = setup.BookLibrary.progress().positions[id];
    return value && Number.isInteger(value.chapter) && value.chapter >= 1
        && value.chapter <= book.chapters.length ? value : null;
};
setup.BookLibrary.saveProgress = function (progress) {
    try {
        if (typeof localStorage !== "undefined") localStorage.setItem(setup.BookLibrary.PROGRESS_KEY, JSON.stringify(progress));
    } catch (error) { /* Reading is available even if storage is blocked. */ }
};
setup.BookLibrary.markPosition = function (bookId, number, fraction) {
    const book = setup.BookLibrary.book(bookId);
    if (!book || !Number.isInteger(number) || number < 1 || number > book.chapters.length) return;
    const progress = setup.BookLibrary.progress();
    progress.positions[bookId] = { chapter: number, scroll: Number.isFinite(fraction) ? Math.max(0, Math.min(1, fraction)) : 0 };
    setup.BookLibrary.saveProgress(progress);
};
setup.BookLibrary.saveScroll = function () {
    if (setup.BookLibrary._scrollTimer) clearTimeout(setup.BookLibrary._scrollTimer);
    setup.BookLibrary._scrollTimer = null;
    if (setup.BookLibrary._view !== "reader" || !setup.BookLibrary._overlay) return;
    const scroll = setup.BookLibrary._overlay.querySelector(".soupir-books-reading-scroll");
    if (!scroll) return;
    const max = Math.max(0, scroll.scrollHeight - scroll.clientHeight);
    setup.BookLibrary.markPosition(setup.BookLibrary._bookId, setup.BookLibrary._chapter, max ? scroll.scrollTop / max : 0);
};
setup.BookLibrary.close = function () {
    setup.BookLibrary.saveScroll();
    setup.BookLibrary._requestGeneration += 1;
    if (setup.BookLibrary._overlay) setup.BookLibrary._overlay.remove();
    setup.BookLibrary._overlay = null;
    if (typeof document !== "undefined") document.body.classList.remove("soupir-books-open");
    if (setup.BookLibrary._previousFocus && typeof setup.BookLibrary._previousFocus.focus === "function"
        && setup.BookLibrary._previousFocus.isConnected) setup.BookLibrary._previousFocus.focus();
    setup.BookLibrary._previousFocus = null;
};
setup.BookLibrary.element = function (tag, css, value) {
    const element = document.createElement(tag);
    if (css) element.className = css;
    if (value !== undefined && value !== null) element.textContent = String(value);
    return element;
};
setup.BookLibrary.button = function (value, handler, css, label) {
    const button = setup.BookLibrary.element("button", css, value);
    button.type = "button";
    if (label) button.setAttribute("aria-label", label);
    button.addEventListener("click", handler);
    return button;
};
setup.BookLibrary.open = function () {
    if (setup.AgeGate && typeof setup.AgeGate.requiresConfirmation === "function"
        && setup.AgeGate.requiresConfirmation()) return;
    if (typeof document === "undefined" || !document.body) return;
    if (setup.BookLibrary._overlay) return;
    setup.BookLibrary._previousFocus = document.activeElement;
    const overlay = setup.BookLibrary.element("div", "soupir-books-overlay");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", setup.BookLibrary.text("title"));
    overlay.addEventListener("keydown", event => {
        if (event.key === "Escape") { event.preventDefault(); setup.BookLibrary.close(); }
        if (event.key === "Tab") {
            const buttons = Array.from(overlay.querySelectorAll("button:not([disabled])"));
            if (!buttons.length) return;
            const first = buttons[0], last = buttons[buttons.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
    });
    const dialog = setup.BookLibrary.element("div", "soupir-books-dialog");
    const top = setup.BookLibrary.element("header", "soupir-books-top");
    const title = setup.BookLibrary.element("div", "soupir-books-brand", "SOUPIR  /  " + setup.BookLibrary.text("menu"));
    const close = setup.BookLibrary.button("×", setup.BookLibrary.close, "soupir-books-close", setup.BookLibrary.text("close"));
    top.append(title, close);
    const content = setup.BookLibrary.element("div", "soupir-books-content");
    dialog.append(top, content);
    overlay.append(dialog);
    document.body.appendChild(overlay);
    document.body.classList.add("soupir-books-open");
    setup.BookLibrary._overlay = overlay;
    setup.BookLibrary._view = "catalogue";
    setup.BookLibrary._section = "novels";
    setup.BookLibrary.renderCatalogue();
    close.focus();
};
setup.BookLibrary.content = function () {
    return setup.BookLibrary._overlay && setup.BookLibrary._overlay.querySelector(".soupir-books-content");
};
setup.BookLibrary.renderCatalogue = function () {
    setup.BookLibrary.saveScroll();
    setup.BookLibrary._requestGeneration += 1;
    setup.BookLibrary._view = "catalogue";
    setup.BookLibrary._bookId = null;
    const host = setup.BookLibrary.content();
    if (!host) return;
    host.replaceChildren();
    host.appendChild(setup.BookLibrary.tabs());
    if (setup.BookLibrary._section === "bestiary") { setup.BookLibrary.renderBestiary(host); return; }
    const heading = setup.BookLibrary.element("h1", "soupir-books-heading", setup.BookLibrary.text("title"));
    host.append(heading, setup.BookLibrary.element("p", "soupir-books-intro", setup.BookLibrary.text("intro")),
        setup.BookLibrary.element("p", "soupir-books-warning", setup.BookLibrary.text("note")));
    const grid = setup.BookLibrary.element("div", "soupir-books-grid");
    for (const book of setup.BookLibrary.books) {
        const card = setup.BookLibrary.element("article", "soupir-books-card");
        const cover = setup.BookLibrary.element("img", "soupir-books-cover");
        cover.src = book.cover;
        cover.alt = book.title + " — " + book.author;
        cover.loading = "lazy";
        card.append(cover, setup.BookLibrary.element("h2", "", book.title),
            setup.BookLibrary.element("p", "soupir-books-meta", book.author + " · " + setup.BookLibrary.text("english")),
            setup.BookLibrary.element("p", "soupir-books-summary", setup.BookLibrary.summary(book.id)));
        const controls = setup.BookLibrary.element("div", "soupir-books-card-actions");
        const position = setup.BookLibrary.position(book.id);
        controls.appendChild(setup.BookLibrary.button(position ? setup.BookLibrary.text("continue") : setup.BookLibrary.text("read"),
            () => setup.BookLibrary.openChapter(book.id, position ? position.chapter : 1, true)));
        controls.appendChild(setup.BookLibrary.button(setup.BookLibrary.text("chapters"), () => setup.BookLibrary.renderContents(book.id), "soupir-books-subtle"));
        card.appendChild(controls);
        grid.appendChild(card);
    }
    host.appendChild(grid);
};
/* The encyclopedia has two sections: the novels and the bestiary. */
setup.BookLibrary.tabs = function () {
    const nav = setup.BookLibrary.element("nav", "soupir-books-tabs");
    nav.setAttribute("aria-label", setup.BookLibrary.text("menu"));
    for (const section of ["novels", "bestiary"]) {
        const label = setup.BookLibrary.text(section === "novels" ? "tabNovels" : "tabBestiary");
        const tab = setup.BookLibrary.button(label, () => {
            setup.BookLibrary._section = section;
            setup.BookLibrary.renderCatalogue();
        }, "soupir-books-tab");
        tab.setAttribute("aria-pressed", setup.BookLibrary._section === section ? "true" : "false");
        nav.appendChild(tab);
    }
    return nav;
};
setup.BookLibrary.creatures = function () {
    return setup.EncyclopediaBestiary || [];
};
setup.BookLibrary.creatureText = function (id, field) {
    return typeof setup.t === "function" ? setup.t("encyclopedia.creature." + id + "." + field) : id;
};
/* A page opens once the creature has been met (setup.Achievements keeps
 * what was met across games). Without that store, everything is open. */
setup.BookLibrary.creatureKnown = function (id) {
    const A = setup.Achievements;
    return !A || typeof A.creatureKnown !== "function" ? true : A.creatureKnown(id);
};
setup.BookLibrary.knownCreatures = function () {
    return setup.BookLibrary.creatures().filter(creature => setup.BookLibrary.creatureKnown(creature.id));
};
setup.BookLibrary.creatureImage = function (creature, css) {
    const image = setup.BookLibrary.element("img", css);
    image.src = creature.image;
    image.alt = setup.BookLibrary.creatureText(creature.id, "name");
    image.loading = "lazy";
    return image;
};
setup.BookLibrary.renderBestiary = function (host) {
    setup.BookLibrary._view = "catalogue";
    setup.BookLibrary._creatureId = null;
    host.append(setup.BookLibrary.element("h1", "soupir-books-heading", setup.BookLibrary.text("bestiaryTitle")),
        setup.BookLibrary.element("p", "soupir-books-intro", setup.BookLibrary.text("bestiaryIntro")),
        setup.BookLibrary.element("p", "soupir-books-bestiary-count", setup.BookLibrary.text("bestiaryCount",
            { known: setup.BookLibrary.knownCreatures().length, total: setup.BookLibrary.creatures().length })),
        setup.BookLibrary.element("p", "soupir-books-warning", setup.BookLibrary.text("bestiaryNote")));
    const grid = setup.BookLibrary.element("div", "soupir-books-bestiary-grid");
    for (const creature of setup.BookLibrary.creatures()) {
        if (!setup.BookLibrary.creatureKnown(creature.id)) {
            // A dark silhouette, no name: only meeting it opens the page.
            const card = setup.BookLibrary.element("div", "soupir-books-creature-card soupir-books-creature-unknown");
            const image = setup.BookLibrary.creatureImage(creature, "soupir-books-creature-thumb");
            image.alt = setup.BookLibrary.text("unknownCreature");
            card.setAttribute("aria-label", setup.BookLibrary.text("unknownCreature"));
            card.append(image, setup.BookLibrary.element("span", "soupir-books-creature-name", "???"));
            grid.appendChild(card);
            continue;
        }
        const card = setup.BookLibrary.button("", () => setup.BookLibrary.renderCreature(creature.id), "soupir-books-creature-card");
        card.append(setup.BookLibrary.creatureImage(creature, "soupir-books-creature-thumb"),
            setup.BookLibrary.element("span", "soupir-books-creature-name", setup.BookLibrary.creatureText(creature.id, "name")));
        grid.appendChild(card);
    }
    host.appendChild(grid);
};
setup.BookLibrary.renderCreature = function (id) {
    const host = setup.BookLibrary.content();
    const list = setup.BookLibrary.knownCreatures();
    const index = list.findIndex(creature => creature.id === id);
    if (!host || index < 0) return;
    const creature = list[index];
    setup.BookLibrary._view = "creature";
    setup.BookLibrary._section = "bestiary";
    setup.BookLibrary._creatureId = id;
    host.replaceChildren();
    const toolbar = setup.BookLibrary.element("div", "soupir-books-reader-toolbar");
    const back = setup.BookLibrary.button("← " + setup.BookLibrary.text("returnBestiary"), setup.BookLibrary.renderCatalogue, "soupir-books-back");
    const prev = setup.BookLibrary.button("‹ " + setup.BookLibrary.text("previous"), () => setup.BookLibrary.renderCreature(list[index - 1].id), "soupir-books-subtle");
    prev.disabled = index === 0;
    const next = setup.BookLibrary.button(setup.BookLibrary.text("next") + " ›", () => setup.BookLibrary.renderCreature(list[index + 1].id), "soupir-books-subtle");
    next.disabled = index === list.length - 1;
    toolbar.append(back, prev, next);
    const article = setup.BookLibrary.element("article", "soupir-books-creature");
    const text = setup.BookLibrary.element("div", "soupir-books-creature-text");
    const habitat = setup.BookLibrary.element("p", "soupir-books-creature-habitat");
    habitat.append(setup.BookLibrary.element("strong", "", setup.BookLibrary.text("habitat")),
        document.createTextNode(" " + setup.BookLibrary.creatureText(id, "habitat")));
    text.append(setup.BookLibrary.element("h1", "soupir-books-heading", setup.BookLibrary.creatureText(id, "name")),
        setup.BookLibrary.element("p", "soupir-books-creature-description", setup.BookLibrary.creatureText(id, "description")), habitat);
    article.append(setup.BookLibrary.creatureImage(creature, "soupir-books-creature-image"), text);
    host.append(toolbar, article);
};
setup.BookLibrary.renderContents = function (bookId) {
    setup.BookLibrary.saveScroll();
    const book = setup.BookLibrary.book(bookId), host = setup.BookLibrary.content();
    if (!book || !host) return;
    setup.BookLibrary._requestGeneration += 1;
    setup.BookLibrary._bookId = book.id;
    setup.BookLibrary._view = "contents";
    host.replaceChildren();
    host.append(setup.BookLibrary.button("← " + setup.BookLibrary.text("returnBooks"), setup.BookLibrary.renderCatalogue, "soupir-books-back"),
        setup.BookLibrary.element("h1", "soupir-books-heading", book.title),
        setup.BookLibrary.element("p", "soupir-books-intro", setup.BookLibrary.text("chapters")));
    const position = setup.BookLibrary.position(book.id);
    if (position) host.appendChild(setup.BookLibrary.button(setup.BookLibrary.text("progress", { chapter: position.chapter }),
        () => setup.BookLibrary.openChapter(book.id, position.chapter, true), "soupir-books-continue"));
    const list = setup.BookLibrary.element("div", "soupir-books-chapter-list");
    for (const chapter of book.chapters) {
        list.appendChild(setup.BookLibrary.button("" + chapter.number + ". " + chapter.title,
            () => setup.BookLibrary.openChapter(book.id, chapter.number, false), "soupir-books-chapter"));
    }
    host.appendChild(list);
};
setup.BookLibrary.registerChapter = function (bookId, chapterNumber, payload) {
    const book = setup.BookLibrary.book(bookId);
    if (!book || !Number.isInteger(chapterNumber) || chapterNumber < 1 || chapterNumber > book.chapters.length
        || !payload || payload.chapter !== chapterNumber || !Array.isArray(payload.paragraphs) || !payload.paragraphs.length
        || payload.paragraphs.some(value => typeof value !== "string")) return;
    const key = bookId + ":" + chapterNumber;
    setup.BookLibrary._cache.set(key, payload);
    while (setup.BookLibrary._cache.size > 2) {
        setup.BookLibrary._cache.delete(setup.BookLibrary._cache.keys().next().value);
    }
};
setup.BookLibrary.loadChapter = function (bookId, chapterNumber) {
    const book = setup.BookLibrary.book(bookId);
    if (!book || !book.chapters[chapterNumber - 1]) return Promise.reject(new Error("Unknown chapter"));
    const key = bookId + ":" + chapterNumber;
    if (setup.BookLibrary._cache.has(key)) return Promise.resolve(setup.BookLibrary._cache.get(key));
    return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = book.chapters[chapterNumber - 1].path;
        script.async = true;
        script.onload = () => {
            script.remove();
            const payload = setup.BookLibrary._cache.get(key);
            if (payload) resolve(payload);
            else reject(new Error("Chapter asset did not register"));
        };
        script.onerror = () => { script.remove(); reject(new Error("Chapter script unavailable")); };
        document.head.appendChild(script);
    });
};
setup.BookLibrary.openChapter = function (bookId, number, resume) {
    if (setup.BookLibrary._view === "reader") setup.BookLibrary.saveScroll();
    const book = setup.BookLibrary.book(bookId), host = setup.BookLibrary.content();
    if (!book || !host || !Number.isInteger(number) || number < 1 || number > book.chapters.length) return;
    const token = ++setup.BookLibrary._requestGeneration;
    setup.BookLibrary._view = "loading";
    setup.BookLibrary._bookId = bookId;
    setup.BookLibrary._chapter = number;
    host.replaceChildren(setup.BookLibrary.element("p", "soupir-books-loading", setup.BookLibrary.text("loading")));
    setup.BookLibrary.loadChapter(bookId, number).then(payload => {
        if (token === setup.BookLibrary._requestGeneration && setup.BookLibrary._overlay) {
            setup.BookLibrary.renderReader(bookId, number, payload, resume);
        }
    }).catch(() => {
        if (token !== setup.BookLibrary._requestGeneration || !setup.BookLibrary._overlay) return;
        host.replaceChildren(setup.BookLibrary.element("p", "soupir-books-warning", setup.BookLibrary.text("error")),
            setup.BookLibrary.button(setup.BookLibrary.text("retry"), () => setup.BookLibrary.openChapter(bookId, number, resume)),
            setup.BookLibrary.button(setup.BookLibrary.text("contents"), () => setup.BookLibrary.renderContents(bookId), "soupir-books-subtle"));
    });
};
setup.BookLibrary.renderReader = function (bookId, number, payload, resume) {
    const host = setup.BookLibrary.content(), book = setup.BookLibrary.book(bookId);
    if (!host || !book || !payload) return;
    setup.BookLibrary._view = "reader";
    setup.BookLibrary._bookId = bookId;
    setup.BookLibrary._chapter = number;
    host.replaceChildren();
    const toolbar = setup.BookLibrary.element("div", "soupir-books-reader-toolbar");
    toolbar.append(setup.BookLibrary.button("← " + setup.BookLibrary.text("contents"), () => setup.BookLibrary.renderContents(bookId), "soupir-books-back"));
    const prev = setup.BookLibrary.button("‹ " + setup.BookLibrary.text("previous"), () => setup.BookLibrary.openChapter(bookId, number - 1, false), "soupir-books-subtle");
    prev.disabled = number === 1;
    const next = setup.BookLibrary.button(setup.BookLibrary.text("next") + " ›", () => setup.BookLibrary.openChapter(bookId, number + 1, false), "soupir-books-subtle");
    next.disabled = number === book.chapters.length;
    const small = setup.BookLibrary.button("A−", () => setup.BookLibrary.changeFont(-2), "soupir-books-subtle", setup.BookLibrary.text("small"));
    const big = setup.BookLibrary.button("A+", () => setup.BookLibrary.changeFont(2), "soupir-books-subtle", setup.BookLibrary.text("big"));
    toolbar.append(prev, next, small, big);
    const scroll = setup.BookLibrary.element("div", "soupir-books-reading-scroll");
    scroll.setAttribute("tabindex", "0");
    scroll.setAttribute("aria-label", book.title + ", " + payload.title);
    const article = setup.BookLibrary.element("article", "soupir-books-reading-page");
    const progress = setup.BookLibrary.progress();
    article.style.fontSize = progress.fontSize + "px";
    article.append(setup.BookLibrary.element("p", "soupir-books-volume-label", book.title + " · " + setup.BookLibrary.text("chapter", { number })),
        setup.BookLibrary.element("h1", "", payload.title));
    const fragment = document.createDocumentFragment();
    for (const paragraph of payload.paragraphs) fragment.appendChild(setup.BookLibrary.element("p", "", paragraph));
    article.appendChild(fragment);
    scroll.appendChild(article);
    scroll.addEventListener("scroll", () => {
        if (setup.BookLibrary._scrollTimer) clearTimeout(setup.BookLibrary._scrollTimer);
        setup.BookLibrary._scrollTimer = setTimeout(setup.BookLibrary.saveScroll, 350);
    }, { passive: true });
    host.append(toolbar, scroll, setup.BookLibrary.element("div", "soupir-books-footer", setup.BookLibrary.text("position")));
    const previous = progress.positions[bookId];
    const fraction = resume && previous && previous.chapter === number ? Number(previous.scroll) || 0 : 0;
    // Restore only after layout has a height; do not trigger a game transition.
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => {
        if (!scroll.isConnected) return;
        scroll.scrollTop = Math.max(0, scroll.scrollHeight - scroll.clientHeight) * Math.max(0, Math.min(1, fraction));
    });
    setup.BookLibrary.markPosition(bookId, number, fraction);
};
setup.BookLibrary.changeFont = function (delta) {
    const state = setup.BookLibrary.progress();
    state.fontSize = Math.max(16, Math.min(28, state.fontSize + delta));
    setup.BookLibrary.saveProgress(state);
    if (!setup.BookLibrary._overlay) return;
    const page = setup.BookLibrary._overlay.querySelector(".soupir-books-reading-page");
    if (page) page.style.fontSize = state.fontSize + "px";
};
setup.BookLibrary.mountMenu = function () {
    if (typeof document === "undefined") return;
    const menu = document.querySelector("#menu");
    if (!menu) return;
    // SugarCube puts its framed entries in #menu-core (a UL). Inserting a LI
    // directly into #menu leaves an unframed bullet outside the menu.
    const list = menu.querySelector("#menu-core") || menu.querySelector("ul");
    if (!list) return;
    let item = document.getElementById("menu-item-library");
    if (!item) {
        item = setup.BookLibrary.element("li", "soupir-books-menu-item");
        item.id = "menu-item-library";
        const link = setup.BookLibrary.element("a", "", setup.BookLibrary.text("menu"));
        link.href = "#";
        link.addEventListener("click", event => { event.preventDefault(); setup.BookLibrary.open(); });
        item.appendChild(link);
    }
    // Stable ordering after either menu module remounts: Saves, Achievements,
    // Library, Settings, Restart. Also reparents an old misplaced LI, if any.
    const achievements = document.getElementById("menu-item-achievements");
    const settings = document.getElementById("menu-item-settings");
    if (achievements && achievements.parentElement === list) {
        const afterAchievements = achievements.nextElementSibling;
        if (afterAchievements !== item) list.insertBefore(item, afterAchievements);
    } else if (settings && settings.parentElement === list) {
        list.insertBefore(item, settings);
    } else if (item.parentElement !== list) {
        list.appendChild(item);
    }
    const locked = !!(setup.AgeGate && typeof setup.AgeGate.requiresConfirmation === "function" && setup.AgeGate.requiresConfirmation());
    item.hidden = locked;
    item.setAttribute("aria-hidden", locked ? "true" : "false");
    const label = item.querySelector("a");
    if (label) label.textContent = setup.BookLibrary.text("menu");
};
setup.BookLibrary.refreshLanguage = function () {
    setup.BookLibrary.mountMenu();
    if (!setup.BookLibrary._overlay) return;
    if (setup.BookLibrary._view === "reader") {
        setup.BookLibrary.saveScroll();
        const book = setup.BookLibrary.book(setup.BookLibrary._bookId);
        const current = setup.BookLibrary._cache.get(book.id + ":" + setup.BookLibrary._chapter);
        if (current) setup.BookLibrary.renderReader(book.id, setup.BookLibrary._chapter, current, true);
    } else if (setup.BookLibrary._view === "contents") setup.BookLibrary.renderContents(setup.BookLibrary._bookId);
    else if (setup.BookLibrary._view === "creature") setup.BookLibrary.renderCreature(setup.BookLibrary._creatureId);
    else if (setup.BookLibrary._view === "catalogue") setup.BookLibrary.renderCatalogue();
    const overlay = setup.BookLibrary._overlay;
    if (overlay) {
        overlay.setAttribute("aria-label", setup.BookLibrary.text("title"));
        const brand = overlay.querySelector(".soupir-books-brand");
        if (brand) brand.textContent = "SOUPIR  /  " + setup.BookLibrary.text("menu");
        const close = overlay.querySelector(".soupir-books-close");
        if (close) close.setAttribute("aria-label", setup.BookLibrary.text("close"));
    }
};
if (typeof $ === "function" && typeof document !== "undefined") {
    $(document).on(":passagedisplay", () => setup.BookLibrary.mountMenu());
}
if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setup.BookLibrary.mountMenu());
    else if (typeof setTimeout === "function") setTimeout(() => setup.BookLibrary.mountMenu(), 0);
}
