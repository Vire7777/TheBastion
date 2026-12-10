# Interactive Encounter Architecture

`setup.InteractiveEncounter` is the reusable state-machine layer for choice-heavy scenes. It is deliberately scene-agnostic: the core module contains no Lysa, assault, district, quest, or DEBUG-specific content.

## Responsibilities

The engine owns:

- encounter registration and lookup;
- initial state creation;
- bounded meter normalization;
- stage-based or dynamic action discovery;
- hidden weighted skill checks;
- deterministic RNG through `setup.RNG`;
- generic action effects and transitions;
- scene hooks for custom resolution and ending rules;
- reusable linear and bipolar meter rendering;
- reusable choice, ending, footer, and modal rendering;
- a `debug` mode that suppresses persistent commits;
- a `commit` hook for real gameplay consequences when a non-debug encounter ends.

A scene definition owns only its content and rules: actors, initial values, stages/actions, text, visuals, meter labels, optional custom checks, optional custom resolution hooks, endings, and persistent consequences.

## Minimal definition

```js
setup.InteractiveEncounter.register({
    id: "story.negotiation.example",
    initialStage: "opening",
    meters: {
        patience: { min: 0, max: 100 },
        leverage: { min: 0, max: 100 }
    },
    initialState: {
        patience: 50,
        leverage: 10,
        stage: "opening",
        round: 0,
        ended: false,
        ending: ""
    },
    stages: {
        opening: [
            { id: "listen", automatic: true, effect: { patience: 10 }, next: "offer" }
        ],
        offer: [
            {
                id: "press",
                skills: [["oratory", 2]],
                difficulty: 12,
                success: { leverage: 30 },
                failure: { patience: -20 },
                successNext: "done",
                failureNext: "done"
            }
        ]
    },
    skillResolver(skillId) {
        return setup.NPC.playerSkillValue(skillId);
    },
    evaluateEnding(state) {
        if (state.stage === "done") {
            state.ended = true;
            state.ending = state.leverage >= 40 ? "deal" : "failure";
        }
    },
    commit(state) {
        // Real story consequences belong here: relation, injury, time, reputation, etc.
    }
});
```

Create a normal persistent encounter with:

```js
const state = setup.InteractiveEncounter.create("story.negotiation.example", { mode: "persistent" });
```

A DEBUG scene uses `mode: "debug"`; its `commit` hook is never called.

## Current examples

The DEBUG intimacy scene registers as `debug.intimacy.lysa`.
The DEBUG survival/aggression scene registers as `debug.assault.survival`.

They keep their bespoke content and visual presentation, but session creation, routing, checks/effects, rendering entry points, and modal launching now pass through `setup.InteractiveEncounter`.
