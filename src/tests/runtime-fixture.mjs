import vm from "node:vm";

const noop = () => {};

function jqueryStub() {
    const object = { length: 0 };
    for (const method of [
        "on", "off", "one", "append", "appendTo", "empty", "remove", "addClass",
        "removeClass", "toggleClass", "attr", "prop", "css", "text", "html", "val",
        "find", "closest", "each", "hide", "show", "trigger"
    ]) object[method] = () => object;
    return object;
}

function elementStub(tagName = "div") {
    const listeners = new Map();
    return {
        tagName: String(tagName).toUpperCase(),
        className: "",
        textContent: "",
        innerHTML: "",
        type: "",
        value: "",
        disabled: false,
        style: {},
        dataset: {},
        children: [],
        classList: { add: noop, remove: noop, contains: () => false, toggle: noop },
        append(...children) { this.children.push(...children); },
        appendChild(child) { this.children.push(child); return child; },
        replaceChildren(...children) { this.children = children; },
        insertBefore(child, reference) {
            const index = this.children.indexOf(reference);
            if (index < 0) this.children.push(child);
            else this.children.splice(index, 0, child);
            return child;
        },
        setAttribute: noop,
        focus: noop,
        remove: noop,
        addEventListener(type, handler) { if (!listeners.has(type)) listeners.set(type, []); listeners.get(type).push(handler); },
        click() { if (!this.disabled) for (const handler of listeners.get("click") || []) handler({ target: this, preventDefault: noop, stopPropagation: noop }); },
        removeEventListener: noop,
        insertAdjacentElement: noop,
        closest: () => null,
        matches: () => false,
        querySelector: () => null,
        querySelectorAll: () => []
    };
}

export function createRuntime(bundleSource) {
    const macroHandlers = new Map();
    const settingValues = new Map();
    const userSettings = {};
    const engineCalls = [];
    const config = { saves: {} };
    Object.defineProperty(config, "history", {
        value: {},
        writable: false,
        enumerable: true,
        configurable: false
    });
    const context = {
        console,
        setTimeout,
        clearTimeout,
        setInterval,
        clearInterval,
        setup: {},
        State: { variables: {}, passage: "" },
        Macro: { add(name, definition) { macroHandlers.set(name, definition); } },
        settings: userSettings,
        Setting: {
            addList(name, options) { settingValues.set(name, options?.default); userSettings[name] = options?.default; },
            addToggle(name, options) { settingValues.set(name, options?.default); userSettings[name] = options?.default; },
            addHeader: noop
        },
        Engine: {
            play(title, noHistory) { engineCalls.push({ title, noHistory: Boolean(noHistory) }); return null; },
            show: noop
        },
        Config: config,
        Save: {},
        Story: { has: () => true, get: () => ({ processText: () => "" }) },
        Dialog: { setup: noop, wiki: noop, open: noop, close: noop },
        Scripting: { evalJavaScript: () => undefined },
        Wikifier: function Wikifier() {},
        UIBar: { update: noop },
        document: {
            documentElement: { lang: "en" },
            addEventListener: noop,
            removeEventListener: noop,
            querySelector: () => null,
            querySelectorAll: () => [],
            createElement: elementStub,
            createTextNode: text => ({ nodeType: 3, textContent: String(text) }),
            body: { classList: { add: noop, remove: noop } }
        },
        navigator: { language: "en" },
        crypto: { getRandomValues(array) { array[0] = 0x12345678; return array; } },
        performance: { now: () => 1 },
        jQuery: jqueryStub,
        $: jqueryStub,
        passage: () => "",
        tags: () => [],
        either: (...values) => values[0],
        random: (minimum) => minimum,
        alert: noop,
        confirm: () => true
    };
    context.window = context;
    context.globalThis = context;
    vm.createContext(context);
    new vm.Script(bundleSource, { filename: "the-bastion.js" }).runInContext(context);
    return { context, setup: context.setup, State: context.State, macroHandlers, settingValues, engineCalls };
}

export function baseVariables(setup, overrides = {}) {
    return {
        saveFormatVersion: setup.SAVE_FORMAT.version,
        rngState: { version: 1, seed: "automated-test-seed", counters: {}, persistent: {} },
        bastionName: "Fer-Creux",
        bastionIdentityVersion: 1,
        day: 1,
        hour: 7,
        minute: 0,
        location: "quarantine",
        locationId: 1,
        health: 100,
        hunger: 15,
        thirst: 10,
        fatigue: 10,
        stress: 35,
        injuries: [],
        survivalState: {},
        inventory: [],
        equipment: {},
        foodRations: 0,
        rondePortions: 0,
        waterFlasks: 0,
        money: 0,
        inventoryUnlocked: true,
        bastionMapSeen: true,
        tasks: [],
        bastionStatus: "resident",
        bastionArrivalDay: 1,
        housing: "none",
        employment: "none",
        districtReputation: {},
        bastionReputation: 0,
        character: setup.CharacterCreation.newCharacter(),
        ...overrides
    };
}
