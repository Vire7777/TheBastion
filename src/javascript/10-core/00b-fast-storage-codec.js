"use strict";

/* Fast storage codec for SugarCube 2.30.
 *
 * SugarCube's SimpleStore calls LZString.compressToUTF16 synchronously for
 * BOTH session resume checkpoints and full native save containers. On a long
 * Bastion campaign this blocks the UI for hundreds of milliseconds per move.
 *
 * This adapter keeps the engine's synchronous calls and keys unchanged. It
 * writes a marked zlib/deflate payload, packed into SAFE UTF16 values with
 * the same 15-bit +32 convention as SugarCube's own UTF16 storage. This is
 * significantly faster than LZString and usually occupies fewer code units.
 * All pre-existing, unmarked SugarCube v3 data still uses the ORIGINAL
 * decoder, so old manual slots and F5 session data remain readable.
 * Export/Import remains SugarCube's unmodified Base64 codec and format.
 * No save is deferred, discarded, or re-created merely to speed navigation.
 *
 * Original deflate implementation: pako 1.0.11 (MIT).
 * See build/THIRD-PARTY-PAKO-LICENSE.txt for the complete license.
 */
setup.SaveSystem = setup.SaveSystem || {};
setup.SaveSystem.FastStorageCodec = setup.SaveSystem.FastStorageCodec || {};
setup.SaveSystem.FastStorageCodec.MARKER = "!B5Z2!";
setup.SaveSystem.FastStorageCodec.installed = false;
setup.SaveSystem.FastStorageCodec.install = function () {
    const codec = setup.SaveSystem.FastStorageCodec;
    if (codec.installed) return true;
    if (typeof LZString === "undefined" || typeof pako === "undefined"
        || typeof pako.deflate !== "function" || typeof pako.inflate !== "function"
        || typeof Uint8Array === "undefined") return false;
    const originalCompress = LZString.compressToUTF16;
    const originalDecompress = LZString.decompressFromUTF16;
    if (typeof originalCompress !== "function" || typeof originalDecompress !== "function") return false;
    const marker = codec.MARKER;
    const checksum = text => {
        let hash = 2166136261;
        for (let index = 0; index < text.length; index += 1) {
            hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
        }
        return (hash >>> 0).toString(36);
    };
    /* Keep the compressed representation byte-for-byte compatible with the
     * existing marked records.  Large worlds previously allocated one JS
     * string entry per packed 15-bit word (hundreds of thousands of array
     * entries on Android WebView) before joining.  Flush fixed-size blocks
     * instead, so the peak temporary array stays small on low-memory phones.
     * The 15-bit +32 format, marker and checksum are unchanged. */
    const packBytes = bytes => {
        const blocks = [];
        let chars = [];
        let buffer = 0, bits = 0;
        const pushWord = word => {
            chars.push(String.fromCharCode(word + 32));
            if (chars.length === 2048) {
                blocks.push(chars.join(""));
                chars = [];
            }
        };
        for (let index = 0; index < bytes.length; index += 1) {
            buffer = (buffer << 8) | bytes[index];
            bits += 8;
            while (bits >= 15) {
                bits -= 15;
                pushWord((buffer >> bits) & 32767);
                buffer &= (1 << bits) - 1;
            }
        }
        if (bits) pushWord(buffer << (15 - bits));
        if (chars.length) blocks.push(chars.join(""));
        return blocks.join("");
    };
    const unpackBytes = (encoded, length) => {
        if (encoded.length !== Math.ceil(length * 8 / 15)) throw new Error("Unexpected compressed length");
        const bytes = new Uint8Array(length);
        let cursor = 0, buffer = 0, bits = 0;
        for (let index = 0; index < encoded.length; index += 1) {
            const word = encoded.charCodeAt(index) - 32;
            if (word < 0 || word > 32767) throw new Error("Invalid packed storage character");
            buffer = (buffer << 15) | word;
            bits += 15;
            while (bits >= 8 && cursor < length) {
                bits -= 8;
                bytes[cursor++] = (buffer >> bits) & 255;
            }
            buffer &= (1 << bits) - 1;
        }
        if (cursor !== length || buffer !== 0) throw new Error("Truncated or corrupt packed storage");
        return bytes;
    };

    LZString.compressToUTF16 = function (plain) {
        if (plain == null) return originalCompress(plain);
        try {
            const text = String(plain);
            const compressed = pako.deflate(text, { level: 3 });
            return marker + text.length.toString(36) + "." + checksum(text)
                + "." + compressed.length.toString(36) + "!" + packBytes(compressed);
        } catch (_) {
            /* Preserve the save even if an old Android WebView rejects deflate. */
            return originalCompress(plain);
        }
    };
    LZString.decompressFromUTF16 = function (encoded) {
        if (typeof encoded !== "string" || !encoded.startsWith(marker)) {
            return originalDecompress(encoded);
        }
        try {
            const delimiter = encoded.indexOf("!", marker.length);
            if (delimiter < 0) return null;
            const meta = encoded.slice(marker.length, delimiter).split(".");
            if (meta.length !== 3 || meta.some(part => !/^[0-9a-z]+$/.test(part))) return null;
            const expectedLength = parseInt(meta[0], 36);
            const compressedLength = parseInt(meta[2], 36);
            if (!Number.isSafeInteger(expectedLength) || expectedLength < 0
                || !Number.isSafeInteger(compressedLength) || compressedLength < 0
                || compressedLength > 50000000) return null;
            const compressed = unpackBytes(encoded.slice(delimiter + 1), compressedLength);
            const text = pako.inflate(compressed, { to: "string" });
            return text.length === expectedLength && checksum(text) === meta[1] ? text : null;
        } catch (_) {
            /* A corrupt marked record is NEVER treated as a legacy save. */
            return null;
        }
    };
    codec.originalCompress = originalCompress;
    codec.originalDecompress = originalDecompress;
    codec.installed = true;
    return true;
};
setup.SaveSystem.FastStorageCodec.install();
