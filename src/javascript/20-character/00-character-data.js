"use strict";

/*
 * SOUPIR: The Bastion
 * Static character-creation options, occupations, backgrounds, traits and skills.
 */

setup.characterData = {
    options: {
        sex: [
            { id: "female", name: "Female" },
            { id: "male", name: "Male" },
            { id: "intersex", name: "Intersex variation" }
        ],
        skinTone: [
            { id: "pale", name: "Pale" },
            { id: "fair", name: "Fair" },
            { id: "olive", name: "Olive" },
            { id: "beige", name: "Beige" },
            { id: "tan", name: "Tan" },
            { id: "lightBrown", name: "Light brown" },
            { id: "brown", name: "Brown" },
            { id: "darkBrown", name: "Dark brown" },
            { id: "deepBrown", name: "Deep brown" }
        ],
        eyeColor: [
            { id: "blue", name: "Blue" },
            { id: "green", name: "Green" },
            { id: "hazel", name: "Hazel" },
            { id: "gray", name: "Gray" },
            { id: "lightBrown", name: "Light brown" },
            { id: "brown", name: "Brown" },
            { id: "darkBrown", name: "Dark brown" },
            { id: "black", name: "Black" }
        ],
        hairColor: [
            { id: "blonde", name: "Blonde" },
            { id: "darkBlonde", name: "Dark blonde" },
            { id: "ginger", name: "Ginger" },
            { id: "red", name: "Red" },
            { id: "lightBrown", name: "Light brown" },
            { id: "brown", name: "Brown" },
            { id: "darkBrown", name: "Dark brown" },
            { id: "black", name: "Black" },
            { id: "gray", name: "Gray" },
            { id: "white", name: "White" }
        ],
        hairLength: [
            { id: "shaved", name: "Shaved" },
            { id: "cropped", name: "Close-cropped" },
            { id: "short", name: "Short" },
            { id: "earLength", name: "Ear-length" },
            { id: "chinLength", name: "Chin-length" },
            { id: "shoulderLength", name: "Shoulder-length" },
            { id: "long", name: "Long" }
        ],
        height: [
            { id: "short", name: "Short" },
            { id: "average", name: "Average height" },
            { id: "tall", name: "Tall" }
        ],
        musculature: [
            { id: "veryLow", name: "Very low" },
            { id: "light", name: "Light" },
            { id: "developed", name: "Developed" },
            { id: "powerful", name: "Powerful" }
        ],
        bodyMass: [
            { id: "underweight", name: "Underweight" },
            { id: "slim", name: "Slim" },
            { id: "average", name: "Average" },
            { id: "plump", name: "Plump" },
            { id: "heavy", name: "Heavy" }
        ],
        distinguishingFeature: [
            { id: "none", name: "None" },
            { id: "facialScar", name: "Facial scar" },
            { id: "burnScars", name: "Burn scars" },
            { id: "surgicalScar", name: "Old surgical scar" },
            { id: "missingFinger", name: "Missing finger" },
            { id: "tattoos", name: "Visible tattoos" },
            { id: "paleEyes", name: "Unusually pale eyes" },
            { id: "damagedEar", name: "Damaged ear" }
        ]
    },

    skillLevels: [
        "Untrained",
        "Familiar",
        "Competent",
        "Skilled",
        "Expert",
        "Master"
    ],

    skillCategories: [
        { id: "physical", name: "Physical" },
        { id: "survival", name: "Survival" },
        { id: "practical", name: "Practical" },
        { id: "mental", name: "Mental and social" }
    ],

    skills: [
        { id: "strength", name: "Strength", category: "physical", description: "Lifting, forcing and overpowering." },
        { id: "endurance", name: "Endurance", category: "physical", description: "Sustained effort, fatigue and physical hardship." },
        { id: "agility", name: "Agility", category: "physical", description: "Balance, speed and sudden movement." },
        { id: "combat", name: "Combat", category: "physical", description: "Fighting with weapons or bare hands." },

        { id: "survival", name: "Survival", category: "survival", description: "General life beyond protected settlements." },
        { id: "navigation", name: "Navigation", category: "survival", description: "Finding routes through hostile terrain." },
        { id: "stealth", name: "Stealth", category: "physical", description: "Moving and acting without being noticed." },
        { id: "scavenging", name: "Scavenging", category: "survival", description: "Recovering useful materials from dangerous places." },
        { id: "trapping", name: "Trapping & Gathering", category: "survival", description: "Setting traps and finding useful wild plants, fungi, insects and materials." },
        { id: "fireHandling", name: "Fire Handling", category: "survival", description: "Using fuel and flame without losing control." },

        { id: "cooking", name: "Cooking", category: "practical", description: "Preparing limited or unfamiliar food safely." },
        { id: "preservation", name: "Food Preservation", category: "practical", description: "Drying, fermenting, salting and storing food." },
        { id: "medicine", name: "Medicine", category: "practical", description: "Illness, diagnosis and longer-term treatment." },
        { id: "mycology", name: "Mycology", category: "practical", description: "Identifying and working with fungal growths." },
        { id: "metalworking", name: "Metalworking", category: "practical", description: "Repairing and shaping metal." },
        { id: "crafting", name: "Crafting", category: "practical", description: "Building and repairing ordinary objects, structures, wood, cloth and leather." },
        { id: "mechanics", name: "Mechanics", category: "practical", description: "Understanding and repairing machines, mechanisms, pumps and complex devices." },

        { id: "learning", name: "Learning", category: "mental", description: "Learning, studying and retaining new information." },
        { id: "reasoning", name: "Reasoning", category: "mental", description: "Deducing, comparing evidence and reconstructing how things fit together." },
        { id: "observation", name: "Observation", category: "mental", description: "Examining visible details, traces and physical inconsistencies." },
        { id: "instinct", name: "Instinct", category: "mental", description: "Sensing danger, tension and subtle warning signs before they become obvious." },
        { id: "persuasion", name: "Persuasion", category: "mental", description: "Convincing an individual through reason, charm or negotiation of ideas." },
        { id: "empathy", name: "Empathy", category: "mental", description: "Reading emotions, reassuring people and understanding what they need." },
        { id: "intimidation", name: "Intimidation", category: "mental", description: "Using fear and pressure to influence others." },
        { id: "deception", name: "Deception", category: "mental", description: "Lying, concealing and maintaining a false story." },
        { id: "willpower", name: "Willpower", category: "mental", description: "Resisting fear, coercion, craving and despair internally." },
        { id: "composure", name: "Composure", category: "mental", description: "Keeping control of your face, voice and actions under immediate pressure." },
        { id: "oratory", name: "Oratory", category: "mental", description: "Speaking to groups, formal institutions and public audiences." },
        { id: "streetwise", name: "Streetwise", category: "mental", description: "Black markets, criminal codes, favours and informal power." },
        { id: "appraisal", name: "Appraisal", category: "mental", description: "Judging material quality, rarity, condition and authenticity." },
        { id: "commerce", name: "Commerce", category: "mental", description: "Prices, margins, bargaining, trade leverage and commercial deception." },
        { id: "pharmacology", name: "Pharmacology", category: "mental", description: "Medicines, drugs, poisons, dosage and their effects on the body." }
    ],
    occupations: [
        {
            id: "insectKeeper",
            name: "Insect Keeper",
            description: "You bred and processed insects for food, materials, bait or specialised traps.",
            skills: { trapping: 2, combat: 1, preservation: 1, observation: 1, cooking: 1 }
        },
        {
            id: "myceliumHarvester",
            name: "Mycelium Harvester",
            description: "You collected useful fungal growth while avoiding forms considered too dangerous to touch.",
            skills: { mycology: 3, preservation: 2, trapping: 1 }
        },
        {
            id: "rondeCollector",
            name: "Ronde Collector",
            description: "You approached, cut free and transported Rondes without provoking them.",
            skills: { trapping: 2, agility: 2, mycology: 2 },
            minAge: 18,
            maxAge: 24
        },
        {
            id: "blacksmith",
            name: "Blacksmith",
            description: "You shaped metal and built pipes, weapons and specialised components for daily and technical use.",
            skills: { metalworking: 2, crafting: 2, fireHandling: 2 }
        },
        {
            id: "scavenger",
            name: "Scavenger",
            description: "You entered ruins and abandoned settlements to recover anything still worth carrying.",
            skills: { scavenging: 3, observation: 1, instinct: 1, stealth: 1 }
        },
        {
            id: "hunter",
            name: "Hunter",
            description: "You found game, read signs of animal activity, set traps and prepared what you caught.",
            skills: { trapping: 2, observation: 1, instinct: 1, cooking: 1, stealth: 1 }
        },
        {
            id: "mechanic",
            name: "Mechanic",
            description: "You repaired pumps, gates, generators, carts and the machines that kept a settlement alive.",
            skills: { mechanics: 3, metalworking: 2, scavenging: 1 }
        },
        {
            id: "medic",
            name: "Medic",
            description: "You treated injuries, illness and the damage caused by life beyond the walls.",
            skills: {  medicine: 3, pharmacology: 2,  observation: 1 }
        },
        {
            id: "cookPreserver",
            name: "Cook",
            description: "You made scarce, unpleasant or unfamiliar resources edible and kept them from spoiling.",
            skills: { cooking: 3, preservation: 3 }
        },
        {
            id: "guard",
            name: "Guard",
            description: "You protected a gate, quarter, convoy, official or storehouse.",
            skills: { combat: 2, endurance: 2, intimidation: 1, willpower: 1 }
        },
        {
            id: "smuggler",
            name: "Smuggler",
            description: "You moved people and forbidden goods through routes that were not supposed to exist.",
            skills: { stealth: 2, navigation: 2, deception: 1, streetwise: 1 }
        },
        {
            id: "fence",
            name: "Fence",
            description: "You valued, bought and resold stolen, forbidden or difficult-to-obtain objects.",
            skills: { appraisal: 2, commerce: 1, streetwise: 2, deception: 1 }
        },
        {
            id: "dealer",
            name: "Dealer",
            description: "You traded drugs, diverted medicine and other products people wanted kept discreet.",
            skills: { pharmacology: 3, streetwise: 1, commerce: 1, persuasion: 1 }
        },
        {
            id: "escort",
            name: "Sex Worker or Escort",
            description: "You negotiated intimacy, performed identities and survived clients whose intentions were not always safe.",
            skills: { empathy: 2, observation: 1, persuasion: 1, deception: 1, composure: 1 }
        },
        {
            id: "artist",
            name: "Artist",
            description: "You created things people still found beautiful, even when beauty had become difficult to justify.",
            skills: { empathy: 2, reasoning: 2, observation: 1, willpower: 1 }
        },
        {
            id: "politicalAdviser",
            name: "Political Adviser",
            description: "You worked beside a leader, council, faction chief or influential household.",
            skills: { oratory: 3, persuasion: 2, deception: 1 },
            minAge: 30
        },
        {
            id: "preacher",
            name: "Preacher",
            description: "You explained doctrine, led ceremonies and persuaded people to believe or obey.",
            skills: { persuasion: 2, oratory: 2, empathy: 1, composure: 1 }
        },
        {
            id: "drifter",
            name: "Drifter",
            description: "You survived through temporary work and whatever knowledge the next day demanded.",
            skills: {},
            extraSkillPoints: 6
        }
    ],

    backgrounds: [
        {
            id: "formerBurner",
            name: "Former Burner",
            description: "You served among those who used fuel and flame to burn back fungal growth and clear threatened ground.",
            coverDescription: "You claim to have left a Burner unit after a failed operation.",
            skills: { fireHandling: 3, observation: 1, instinct: 1, intimidation: 1 }
        },
        {
            id: "anotherBastion",
            name: "Citizen of Another Bastion",
            description: "You were shaped by another settlement's laws, hierarchy and doctrine.",
            coverDescription: "You claim to be a displaced citizen of another bastion.",
            skills: { observation: 1, reasoning: 1, persuasion: 1, empathy: 1, crafting: 1, mechanics: 1 }
        },
        {
            id: "circleMember",
            name: "Member of the Circle",
            description: "You lived within the rites, language and authority of the Circle.",
            coverDescription: "You admit former ties to the Circle, while presenting them as harmless or abandoned.",
            skills: { oratory: 3, mycology: 2, empathy: 1 }
        },
        {
            id: "fungalFanatic",
            name: "Fungal Fanatic",
            description: "In secret, you believe humanity should end and the mycelium should inherit the world.",
            skills: { mycology: 3, deception: 2, stealth: 1 },
            secret: true
        },
        {
            id: "formerCaptive",
            name: "Former Slave or Captive",
            description: "You escaped a life controlled by force, debt, ownership or confinement.",
            coverDescription: "You describe yourself as an escaped captive seeking protection.",
            skills: { willpower: 2, composure: 1, stealth: 2, instinct: 1 }
        },
        {
            id: "exile",
            name: "Exile",
            description: "A community expelled you, correctly or otherwise, and you survived the consequences.",
            coverDescription: "You admit being exiled but control which reason the bastion hears.",
            skills: { survival: 2, navigation: 2, willpower: 2 }
        },
        {
            id: "bandit",
            name: "Bandit",
            description: "You belonged to a group that lived through robbery, ambush, ransom or force.",
            coverDescription: "You present your bandit past as coercion, necessity or something already abandoned.",
            skills: { intimidation: 3, scavenging: 1, combat: 2 }
        },
        {
            id: "underclass",
            name: "Bastion Underclass",
            description: "You grew up among black markets, neglected quarters and unofficial systems of survival.",
            coverDescription: "You claim familiarity with a bastion's poor quarters and informal economy.",
            skills: { streetwise: 3, commerce: 2, stealth: 1 }
        },
        {
            id: "beyondWalls",
            name: "Beyond-the-Walls Survivor",
            description: "You lived for years outside organised settlements, alone or in small unstable groups.",
            coverDescription: "You claim to have survived beyond the walls with little lasting allegiance.",
            skills: { survival: 2, trapping: 1, navigation: 1, stealth: 1, instinct: 1 }
        }
    ],

    traits: [
        { id: "tough", name: "Tough", cost: 4, description: "You endure injury and physical hardship better than most.", skills: { endurance: 1 }, conflicts: ["frailConstitution"] },
        { id: "keenEyes", name: "Keen Eyes", cost: 4, description: "You notice small objects, tracks and warning signs.", skills: { observation: 1 }, conflicts: ["poorEyesight"] },
        { id: "steadyHands", name: "Steady Hands", cost: 4, description: "Pressure rarely ruins your precision.", skills: { agility: 1 }, conflicts: ["unsteadyHands"] },
        { id: "ironStomach", name: "Iron Stomach", cost: 3, description: "Food poisoning cannot take hold of you.", conflicts: ["weakStomach"] },
        { id: "lightSleeper", name: "Light Sleeper", cost: 2, description: "You wake easily and are harder to surprise at home, but your sleep restores less fatigue.", conflicts: ["heavySleeper"] },
        { id: "inventive", name: "Inventive", cost: 5, description: "You find unconventional uses for limited materials.", skills: { mechanics: 1 } },
        { id: "quietStep", name: "Quiet Step", cost: 3, description: "Your movement is naturally difficult to hear.", skills: { stealth: 1 } },
        { id: "resistant", name: "Resistant", cost: 3, description: "The illness check made after sleep is much less likely to affect you.", conflicts: ["sickly"] },
        { id: "artisticMind", name: "Artistic Mind", cost: 4, description: "You recognise form, symbolism and unusual possibilities.", skills: { reasoning: 1 } },
        { id: "charismatic", name: "Charismatic", cost: 5, description: "People are more inclined to listen to you.", skills: { persuasion: 1 } },
        { id: "strongWilled", name: "Strong-Willed", cost: 5, description: "You resist fear, pressure and destructive impulses.", skills: { willpower: 1 }, conflicts: ["cowardly"] },
        { id: "lucky", name: "Lucky", cost: 5, description: "Chance favours your bets at the gambling house and insect pit; the manager still keeps an advantage." },

        { id: "sickly", name: "Sickly", cost: -3, description: "The illness check made after sleep is much more likely to affect you.", conflicts: ["resistant"] },
        { id: "poorEyesight", name: "Poor Eyesight", cost: -3, ageBurden: true, description: "Distant or subtle details are easy to miss. Observation is reduced and visual precision suffers.", skills: { observation: -1 }, conflicts: ["keenEyes"] },
        { id: "weakStomach", name: "Weak Stomach", cost: -2, description: "Food poisoning is twice as likely and more severe.", conflicts: ["ironStomach"] },
        { id: "heavySleeper", name: "Heavy Sleeper", cost: -1, description: "Sleep restores more fatigue, but intruders are more likely to catch you unaware.", conflicts: ["lightSleeper"] },
        { id: "claustrophobic", name: "Claustrophobic", cost: -2, description: "Time spent in cells, tunnels and sealed rooms steadily increases your stress." },
        { id: "fearOfFire", name: "Fear of Fire", cost: -4, description: "You cannot undertake work involving open flame, furnaces or intense heat." },
        { id: "hotHeaded", name: "Hot-Headed", cost: -3, description: "Impatience penalises Persuasion, Oratory, Deception and Streetwise tests." },
        { id: "cowardly", name: "Cowardly", cost: -3, description: "Fear rises quickly when danger becomes real.", skills: { willpower: -1 }, conflicts: ["strongWilled"] },
        { id: "chronicPain", name: "Chronic Pain", cost: -4, ageBurden: true, description: "Old pain returns during prolonged effort, reducing Endurance and increasing stress during demanding work.", skills: { endurance: -1 } },
        { id: "oldInjury", name: "Old Injury", cost: -4, ageBurden: true, description: "A previous injury reduces Agility and makes demanding work accidents more likely.", skills: { agility: -1 } },
        { id: "slowRecovery", name: "Slow Recovery", cost: -4, ageBurden: true, description: "Injuries and lost health recover more slowly, even after proper rest." },
        { id: "frailConstitution", name: "Frail Constitution", cost: -5, ageBurden: true, description: "Injuries are more severe, deprivation harms you faster and collapse becomes more likely.", conflicts: ["tough"] },
        { id: "shortBreath", name: "Short of Breath", cost: -4, ageBurden: true, description: "Moderate and heavy exertion produces more fatigue." },
        { id: "unsteadyHands", name: "Unsteady Hands", cost: -4, ageBurden: true, description: "Fine technical and medical work is less reliable, and tool accidents are more likely.", conflicts: ["steadyHands"] },

        { id: "oneLegged", name: "One-Legged", cost: 0, acquiredOnly: true, description: "You permanently lost a leg.", skills: { agility: -2, endurance: -1 } },
        { id: "oneArmed", name: "One-Armed", cost: 0, acquiredOnly: true, description: "You permanently lost an arm.", skills: { strength: -1, combat: -1, crafting: -1, mechanics: -1, metalworking: -2 } },
        { id: "blindInOneEye", name: "Blind in One Eye", cost: 0, acquiredOnly: true, description: "You permanently lost the sight of one eye.", skills: { observation: -2, combat: -1 } }
    ]
};
