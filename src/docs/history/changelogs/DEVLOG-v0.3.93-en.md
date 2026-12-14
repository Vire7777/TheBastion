# SOUPIR: The Bastion — v0.3.93: Making a Living

_Development update — from v0.3.76 to v0.3.93_

In my [previous development update](https://vivi-crazy-writer.itch.io/soupir-the-bastion/devlog/1839260/advancements-v0376), I presented a new face for the Bastion: a redesigned visual identity, a new inventory, illustrated navigation and four main windows that finally looked as though they belonged to the same game.

A new face, however, is only convincing if it holds up everywhere. So this cycle began in the less glamorous corners of the game: the back rooms, the shop counters, the dialogue windows and the forms nobody looks at twice.

Then it turned towards a question I had been postponing for a long time:

**Can a character actually live from their job?**

That question ended up shaping most of the journey to **v0.3.93**.

## 1. The rest of the Bastion catches up

v0.3.76 redesigned the main windows. Many secondary places still used older layouts, and the difference was noticeable as soon as you stepped into a bar or a council office.

This has now been harmonised across a large part of the city:

* The parrain's residence, with distinct symbols for conversation, alliances, business, rank and network.
* The casino, with separate pictograms for cards, dice, roulette, drinks and management.
* The four public cults, and the hidden one, which only shows its roots once you are actually allowed to see them.
* The Lower District: bar, restaurant, lender, healer, junk dealer, clandestine materials and the artists' workshop.
* Public shops, market stalls and the forge's services.
* The Council library, whose catalogue now looks like a shelf of books rather than a list.

Thirteen new pictograms were added. No existing illustration or sound was replaced.

### Dialogue that shows its tone

Conversation choices now take the full width of the window and carry a small symbol indicating their tone: friendly, romantic, hostile and so on. The words, the order and the consequences are unchanged. You simply see, before clicking, what kind of person you are about to be.

### A proper professional file

The bar and the clandestine restaurant lost their shop grids. Their drinks, the cigarette and the dishes now appear as real described items, each with its own price, effects and risks.

The professional file was rebuilt to match the bag, the profile, the journal and People. Your career, its conditions, your skills, your progress and your perks are laid out side by side on a large screen and stacked on a phone.

## 2. Tell me what you think

The game now opens with a small window inviting players to send ideas and feedback to **soupirgames@gmail.com**.

It appears once, on the title screen, and never in the middle of a restored game. It is available in all four languages and can be closed with a single click. Nothing is ever sent automatically: it is simply an address.

I mean it. Many of the problems fixed in the past months were found because someone noticed that a character knew something they could not possibly know, or that a button led nowhere.

## 3. Saves and stories you can trust

### Expeditions you cannot lose to a bad save

An expedition is a long, risky journey. Losing one to a damaged save would be particularly cruel.

Every expedition now keeps an exact backup copy of its current stage, with a fingerprint to detect damage. If a save becomes unreadable, a recovery screen offers to restore the reliable copy, open your saves or export a diagnostic. It does not invent missing data, pay a fictional wage or release your companions. If nothing can be recovered, it says so.

### Living Stories that pay in real coins

The 50 Living Stories contain 32 choices involving money. Until now, some of them simply made tokens appear or disappear.

They now move real money: from the wallet of the person concerned, to yours, or the other way round. If someone cannot pay, the choice is not available, and the game tells you so without revealing what is in their purse. No story text, amount or outcome was changed.

**The Bastion's economy should not have a hidden printing press.**

## 4. The first working days

I wanted to know what actually happens to a character who takes a job and tries to live from it for fifty days. Not in theory, but in the game itself, with real hunger, thirst, rent, injuries, colleagues and bosses.

So I started playing complete careers through the game's own engine: a blacksmith at the forge, a cook in the communal kitchen, a nurse at the infirmary and a guard at the gate. Fifty days each, with recruitment, promotions, meals, water, accidents, training and housing.

The first lessons came quickly:

* The forge worked its people hard and paid them too little to recover.
* Free water at work matters far more than I expected. A worker who leaves the forge dehydrated has already lost the next day.
* A nurse could work forty-three shifts, stay perfectly healthy and still finish with very little.
* The guard's promotions were almost out of reach.

Each profession was adjusted in turn. The infirmary gained real staff perks: its employees pay less for their own care, and each new nursing grade brings a flask of mycelium water. The guard received easier shifts, free barracks training, and composure and survival exercises reserved for its members.

The results looked encouraging. They were also misleading.

## 5. One lucky day is not a career

Every one of those tests had been played in the same world, with the same starting conditions. That world turned out to be a fortunate one.

When I replayed the same careers in five different worlds, the picture changed completely. Roughly one character in three died or lost their home before the thirtieth day. Not through recklessness, but through a chain of events that any player could fall into:

* A bad first shift brings in nothing and leaves an injury.
* Treating the injury eats the small savings you started with.
* Untreated, the wound makes the next shift harder.
* The boss loses patience, the neighbourhood talks, and every new failure counts several times against you.

There was no floor. A worker in difficulty could sink until their chance of success fell to almost nothing.

**Difficulty should come from the world, not from a trap with no way out.**

## 6. Breaking the spiral

v0.3.93 changes how a bad start weighs on the following days, without making the Bastion gentle:

* **Late debts** now cost one penalty per creditor and per day, instead of one per item bought on credit. Four unpaid water flasks no longer ruin you four times over.
* **Your boss's opinion** still matters, but a first impression weighs less than trust and respect, and its effect on a work roll is limited.
* **Disasters at work** are now rare: a struggling worker fails rather than causing an accident every other day.
* **Reputation penalties** on a single work roll are capped. A bad reputation hurts; it no longer crushes.
* **Newcomers** receive a small bonus during their first ten shifts, while they learn the job.
* **The forge** was much harder at its first grade than the kitchen or the infirmary. Its early shifts are now easier.
* **A first promotion** no longer requires your boss to like you, only not to dislike you.

Some things deliberately did not change. **Care remains paid**, including for injuries suffered at work. Water is not free on the forge's day off. A character can still die from bad luck.

**You cannot always win. Sometimes the Bastion is simply unkind.** What matters is that a careful player can usually avoid the worst.

## 7. A goal for every profession

With the spiral broken, I set a clear target for the **Medium** difficulty: a sensible player should reach the top grade of their profession after about fifty days, with roughly **200 tokens** saved.

Measuring that meant playing every salaried profession in five different worlds. The results led to a wide rebalancing:

* **Wages** were raised for day labourers, merchants, couriers, warehouse workers, cooks, the restaurant's stores and the mycelium press. They were lowered for the trades that had become too comfortable: repair, forge, guard, nursing and pharmacy.
* **Promotions** in the warehouses, the restaurant, the infirmary and the pharmacy now accept one skill being a level behind.
* **Learning** is faster: work teaches a little more per shift, and books teach twice as much.
* **Difficulty settings** now add a bonus to work rolls: generous in Easy, moderate in Medium, none in Hard.
* **Couriers** and the **restaurant stores** were made more forgiving at their lower grades.
* **The Council inspector** handles more cases and receives a daily allowance on the days they work one.

In Medium, almost every tested career now survives its fifty days, and most reach the top of their trade. About one in five still gets stuck at the bottom with a hostile boss, which is, I suspect, how real jobs sometimes go.

### Small jobs, colleagues and mentors

Watching these careers made one thing obvious: having a job does not mean doing only that job.

A sensible resident picks up small jobs around the city to cover a rent payment, talks with colleagues, reads the books that matter for their next promotion and seeks out mentors. The careers that went well were the ones that lived like that.

### The library breathes

The Council library used to offer the same shelves forever. Now, **every two days, one volume leaves and another, previously absent, arrives**. Books you have bought are yours to keep, and a borrowed book never disappears while you hold it. If you are hoping for a particular title, it is worth coming back.

## 8. The trades without a boss

Not every profession comes with a wage. The artist, the underworld and the expeditions follow their own rules, and in the first tests all three were fatal.

### The artist

Someone who arrives with twelve tokens and needs tools and materials before their first sale rarely survives long enough to make one.

* **Ash statuettes** are new. An artist can shape a small statuette from ash, without any material, at home or at the public workshop. It takes two hours. The art dealer buys them for **4 tokens** each, up to three a day. It will not make you rich, but it can keep you fed.
* The dealer now accepts **consignment** from your very first sale, or whenever they cannot afford to buy a piece outright.
* Crafted works are worth **twice** what they used to be.
* But making one is now a real roll, like a shift. An inspired piece comes out one quality higher; a shaky one, one lower; a botched one sells for half; and sometimes the whole thing falls apart in your hands, parts and fee gone. The roll follows the difficulty you chose.

### The underworld

* Courier runs pay far better, count as real work rather than a social gamble, and are always paid by someone real: the network's treasury, the boss's own pocket or the person receiving the parcel.
* Burglaries are easier for apprentices. A partial break-in still counts, with half the haul.
* **Offices now pay.** Managers of the casino, the insect pit and the other businesses, as well as the parrain, take a daily share from the network's treasury. When the treasury is empty, nobody is paid. Under a player parrain, the crew hands in a small daily tribute from their own purses.
* **Overthrowing the parrain is harder.** His fondness for you no longer helps you betray him. What counts is the support of the crew. In the tests, two characters in five took the throne within fifty days. One tried and was exiled.

### Expeditions

Expeditions are now a **second job**: dangerous, but well paid. Contracts are much higher than before, especially for the riskiest journeys, and you can combine them with regular work.

## 9. Fixed along the way

* A full expedition crew, six residents plus you, made the expedition's save unreadable right after departure.
* The relic peddler at the expedition yard could leave you stuck in a scene with every button disabled.
* The "What people are saying" window could refuse to close.
* The guard's recruitment examination could be interrupted by another window.
* In several Council investigations, a summoned witness could leave on an expedition while the investigation was still waiting for them.
* Thirteen workshop orders showed raw text codes instead of their descriptions. They now have proper descriptions in all four languages.

## 10. A lighter Bastion

The game file had grown heavy, especially on phones. It now loads **only the language you are playing in**, rather than all four at once. The main file is roughly 40 % lighter. Switching language reloads the page; your current game is kept.

## 11. What comes next?

The salaried professions are close to where I want them. The independent ones are viable, but the artist still ends with less money than the others, and the independent merchant's stall arrives too late to matter.

I also want to look at the mushroom farm and at the housing projects, which no tested career has yet bothered to build.

And, as always, I want to hear from you. If your character starves on a day that should have been survivable, or climbs to the top far too easily, tell me at **soupirgames@gmail.com**.

**A city is not only its streets. It is also the people trying to pay their rent in it.**

**Welcome back to SOUPIR: The Bastion.**

_Development milestone v0.3.93 — a living to be made, and a little luck still required._
