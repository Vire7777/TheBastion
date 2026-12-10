"use strict";

/*
 * SOUPIR: The Bastion
 * Small presentation macros shared by narrative passages.
 *
 * The story structure and choices remain in Twee. This module only turns
 * dynamic arrays of plain text into the same line-based markup used by the
 * handwritten passages.
 */
setup.StoryUI = setup.StoryUI || {};

setup.StoryUI.appendTextLines = function (container, lines, values) {
    (Array.isArray(lines) ? lines : [lines])
        .filter(line => line !== undefined && line !== null && String(line) !== "")
        .forEach(line => {
            const element = document.createElement("div");
            element.textContent = setup.Utils.interpolate(line, values || {});
            container.appendChild(element);
        });
};

Macro.add("textlines", {
    handler() {
        const lines = this.args[0];
        const values = this.args[1] || {};

        if (lines === undefined || lines === null) {
            return;
        }

        setup.StoryUI.appendTextLines(this.output, lines, values);
    }
});

/*
 * Dialogue typography
 * -------------------
 * A spoken turn may span several visual paragraphs.  The opening quotation
 * mark belongs only to the first paragraph and the closing mark only to the
 * last one.  Narration between two spoken turns therefore naturally closes
 * the first turn and opens the next.
 */
setup.StoryUI.dialogueMarks = function () {
    const language = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
    const marks = {
        en: { open: "“", close: "”" },
        fr: { open: "« ", close: " »" },
        es: { open: "«", close: "»" },
        hu: { open: "„", close: "”" }
    };
    return marks[language] || marks.en;
};

setup.StoryUI.normaliseTextSegments = function (segments) {
    const source = Array.isArray(segments) ? segments : [segments];
    return source
        .filter(item => item !== undefined && item !== null)
        .map(item => {
            if (typeof item === "object" && !Array.isArray(item) && Object.prototype.hasOwnProperty.call(item, "text")) {
                return {
                    text: item.text,
                    dialogue: Boolean(item.dialogue)
                };
            }
            return {
                text: item,
                dialogue: false
            };
        })
        .filter(item => String(item.text || "") !== "");
};

setup.StoryUI.appendTextSegments = function (container, segments, values) {
    const items = setup.StoryUI.normaliseTextSegments(segments);
    const marks = setup.StoryUI.dialogueMarks();

    items.forEach((item, index) => {
        const previous = items[index - 1];
        const next = items[index + 1];
        const startsTurn = item.dialogue && (!previous || !previous.dialogue);
        const endsTurn = item.dialogue && (!next || !next.dialogue);
        /* Housing and other prose arrays are not translation dictionary keys.
         * Inflect their trusted French markers before interpolating dynamic
         * values.  Append as textContent, never as Wikifier source. */
        const prose = typeof setup.inflectTranslationGender === "function"
            ? setup.inflectTranslationGender(item.text, values || {}) : item.text;
        let text = setup.Utils.interpolate(prose, values || {});

        if (startsTurn) {
            text = marks.open + text;
        }
        if (endsTurn) {
            text += marks.close;
        }

        const element = document.createElement("div");
        element.textContent = text;
        container.appendChild(element);
    });
};

Macro.add("textsegments", {
    handler() {
        const segments = this.args[0];
        const values = this.args[1] || {};

        if (segments === undefined || segments === null) {
            return;
        }

        setup.StoryUI.appendTextSegments(this.output, segments, values);
    }
});

Macro.add("dialogue", {
    tags: null,
    handler() {
        const staging = document.createElement("div");
        new Wikifier(staging, this.payload[0].contents);

        const candidates = Array.from(staging.children).filter(element => String(element.textContent || "").trim() !== "");
        if (candidates.length > 0) {
            const marks = setup.StoryUI.dialogueMarks();
            const first = candidates[0];
            const last = candidates[candidates.length - 1];
            first.insertBefore(document.createTextNode(marks.open), first.firstChild);
            last.appendChild(document.createTextNode(marks.close));
        }

        while (staging.firstChild) {
            this.output.appendChild(staging.firstChild);
        }
    }
});

