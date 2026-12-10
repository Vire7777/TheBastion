#!/usr/bin/env node
/* Validates the complete offline novels without including chapter text in the
 * startup bundle. Also checks that the unmodified author PDF files remain
 * alongside the exact generated English chapter catalogue. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogue = JSON.parse(fs.readFileSync(path.join(root, "reference/books/en/catalogue.json"), "utf8"));
const issues = [];
const fail = message => issues.push(message);
const assertFile = relative => {
    const file = path.join(root, relative);
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
        fail(`Missing ${relative}`); return null;
    }
    return file;
};
if (!Array.isArray(catalogue.books) || catalogue.books.length !== 3) fail("The library must have 3 complete books");
let chapterCount = 0, letters = 0;
for (const [index, book] of (catalogue.books || []).entries()) {
    if (book.id !== `soupir-${index + 1}` || book.volume !== index + 1 || book.author !== "Vivien René") {
        fail(`Unexpected metadata for volume ${index + 1}`);
    }
    const cover = assertFile(book.cover.replace(/^assets\//, "assets/"));
    if (cover && fs.readFileSync(cover).subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") fail(`Invalid PNG cover ${book.cover}`);
    const en = assertFile(`reference/books/en/${book.source}`);
    assertFile(`reference/books/fr/SOUPIR-${index + 1}-FR.docx`);
    if (en && crypto.createHash("sha256").update(fs.readFileSync(en)).digest("hex") !== book.sourceSHA256) fail(`Changed English source ${book.source}`);
    if (!Array.isArray(book.chapters) || book.chapters.length !== (index === 0 ? 14 : 15)) fail(`Unexpected chapter count for ${book.id}`);
    for (const chapter of book.chapters || []) {
        chapterCount += 1;
        if (chapter.number !== chapterCount - (index === 0 ? 0 : index === 1 ? 14 : 29) || !chapter.title) fail(`Bad chapter order for ${book.id}`);
        const file = assertFile(chapter.path.replace(/^assets\//, "assets/"));
        if (!file) continue;
        let registered = null;
        try {
            vm.runInNewContext(fs.readFileSync(file, "utf8"), { window: { SugarCube: { setup: { BookLibrary: {
                registerChapter(id, number, data) { registered = { id, number, data }; }
            } } } } }, { filename: file, timeout: 1000 });
        } catch (error) { fail(`Invalid JS chapter asset ${chapter.path}: ${error.message}`); continue; }
        if (!registered || registered.id !== book.id || registered.number !== chapter.number
            || !registered.data || registered.data.title !== chapter.title || !Array.isArray(registered.data.paragraphs)
            || registered.data.paragraphs.length !== chapter.paragraphs || registered.data.paragraphs.some(p => typeof p !== "string")) {
            fail(`Corrupt content or chapter index ${chapter.path}`); continue;
        }
        const length = registered.data.paragraphs.reduce((sum, p) => sum + p.length, 0);
        if (length !== chapter.characters || length < 100) fail(`Incomplete chapter ${chapter.path}`);
        letters += length;
    }
}
if (chapterCount !== 44 || letters < 650000) fail(`Incomplete novels: ${chapterCount} chapters, ${letters} characters`);
if (issues.length) { console.error("Library validation failed:\n" + issues.join("\n")); process.exit(1); }
console.log(`Library validated: ${catalogue.books.length} English books, ${chapterCount} chapters, ${letters} text characters, 3 PNG covers, 6 author references.`);
