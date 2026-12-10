extends Node

const BASTION_DEFINITIONS := preload("res://scripts/bastion_definitions.gd")
const CRAFTING_DEFINITIONS := preload("res://scripts/crafting_definitions.gd")
const CharacterContext := preload("res://scripts/characters/character_context.gd")

# Global state for the travelling group.
# Add this script as an Autoload named "GameState" in Project Settings.

const GAME_VERSION: String = "0.0.160"
var campaign_ref = null

# Startup hand-off from the presentation/character-creation scene to World.
# start_mode is intentionally transient and is not part of save data.
var start_mode: String = "direct"  # direct | new | load | running
var pending_load_slot: int = 0
var starting_party_prepared: bool = false
var difficulty_id: String = "normal"

const STARTING_GROUP_MIN: int = 1
const STARTING_GROUP_MAX: int = 5
const DIFFICULTIES: Dictionary = {
	"easy": {
		"name": "Facile",
		"description": "Davantage de réserves au départ et une pression initiale des Brûleurs plus faible.",
		"resource_multiplier": 1.30,
		"initial_heat": 5.0,
		"initial_hope": 62
	},
	"normal": {
		"name": "Normal",
		"description": "L'équilibre prévu pour la campagne.",
		"resource_multiplier": 1.0,
		"initial_heat": 8.0,
		"initial_hope": 55
	},
	"hard": {
		"name": "Difficile",
		"description": "Moins de réserves, moins d'espoir et une pression des Brûleurs plus forte dès le départ.",
		"resource_multiplier": 0.75,
		"initial_heat": 12.0,
		"initial_hope": 48
	}
}

# One turn is one day phase (morning / afternoon / evening / night). These
# values represent the slow accumulation of unmet needs for NPC companions.
const NPC_HUNGER_PER_PHASE: int = 7
const NPC_THIRST_PER_PHASE: int = 10
const NPC_FATIGUE_IDLE_PER_PHASE: int = 3
const NPC_FATIGUE_HIDE_PER_PHASE: int = 5
const NPC_FATIGUE_COOK_PER_PHASE: int = 5
const NPC_FATIGUE_GUARD_PER_PHASE: int = 5
const NPC_FATIGUE_SCOUT_PER_PHASE: int = 7
const NPC_FATIGUE_CRAFT_PER_PHASE: int = 9
const NPC_FATIGUE_SCAVENGE_PER_PHASE: int = 10
const NPC_FATIGUE_AMBUSH_PER_PHASE: int = 11
const NPC_FATIGUE_BUILD_PER_PHASE: int = 10
const NPC_FATIGUE_RESOURCE_DEFAULT_PER_PHASE: int = 9
const NPC_STARVATION_DAMAGE: int = 4
const NPC_DEHYDRATION_DAMAGE: int = 8
const NPC_EXHAUSTION_DAMAGE: int = 3

# Work efficiency penalties from unmet needs and pain. Values are expressed as
# fractions subtracted from 100% efficiency. Conditions use the same four
# thresholds throughout the expedition systems: 25 / 50 / 75 / 100.
const TASK_EFFICIENCY_MINIMUM: float = 0.25
const TASK_PENALTIES: Dictionary = {
	"hunger": [0.05, 0.10, 0.20, 0.35],
	"thirst": [0.05, 0.15, 0.30, 0.50],
	"fatigue": [0.05, 0.15, 0.30, 0.50],
	"stress": [0.05, 0.10, 0.20, 0.35],
	"pain": [0.05, 0.15, 0.30, 0.50],
	"disease": [0.05, 0.10, 0.20, 0.35],
	"cold": [0.03, 0.08, 0.15, 0.25],
	"indigestion": [0.05, 0.12, 0.25, 0.40]
}

var party: Array[CharacterData] = []
var leader_index: int = -1
var _next_character_serial: int = 1

# Organisation screen state.
# task_id -> Array of party indices assigned to that task.
var task_assignments: Dictionary = {}

# Per-task behaviour modes and the global Hide state. Assignments are preserved
# while hiding, but they are inactive for that phase.
var task_modes: Dictionary = {"guard": "guard", "scout": "scavenge"}
# The whole Craft team works on the same selected plan for the phase.
var craft_recipe_id: String = CRAFTING_DEFINITIONS.DEFAULT_RECIPE_ID
var expedition_hiding: bool = false

# Bastion state is separate from road organisation. Directives persist while the
# expedition remains inside the same Bastion, as do market stock and reputation.
const BASTION_PARTY_LIMIT: int = 8
var current_bastion_key: String = ""
var bastion_assignments: Dictionary = {}
var bastion_work_preferences: Dictionary = {}
# Per-character choices for paid Bastion services. Different companions can use
# different lodging tiers or train different skills during the same phase.
var bastion_rest_preferences: Dictionary = {}
var bastion_training_preferences: Dictionary = {}
var bastion_trade_plans: Dictionary = {}
# One shared market directive for the whole group. Who executes it is decided
# only by assigning companions to MARCHANDER in the Bastion assignment grid.
var bastion_group_trade_plan: Dictionary = {"buy": {}, "sell": {}, "coin_budget": 0}
# Coins assigned to the Bastion market and to training are escrowed immediately:
# they disappear from the spendable expedition purse until the phase resolves or
# the corresponding directive is cancelled.
var bastion_group_trade_plan_initialized: bool = false
# Once the player changes a Bastion directive, NPC autonomy no longer rewrites
# the assignment grid when the phase is passed.
var bastion_manual_plan_locked: bool = false
var bastion_market_reserved_pieces: int = 0
var bastion_training_reserved_pieces: Dictionary = {}
var bastion_markets: Dictionary = {}
var bastion_reputation: Dictionary = {}
# bastion_key -> Array of candidate dictionaries. Candidates persist across visits
# until hired, so recruitment is discovery rather than an automatic join roll.
var bastion_recruit_candidates: Dictionary = {}
# Only Brûleur Bastions expose this pool. Entries are people being sold rather
# than ordinary recruits; bought characters become normal party actors with an
# explicit enslaved status.
var bastion_slave_candidates: Dictionary = {}
var bastion_last_report: String = ""

# Set by World before resolving a phase. Character traits can use the phase to
# influence work without giving the player direct control over those decisions.
var current_day_phase_id: String = "morning"

# Inventory abstraction: character inventories contain only equipment actually
# attached to that person (weapons / armour / clothing as those systems grow).
# Everything else stays in shared_inventory and is considered distributed as
# evenly as possible across the travelling group without tracking each bundle.
var shared_inventory: Array[Dictionary] = []

# Ground loot is tile-local. ground_inventory is the live inventory for the
# current hex; it is swapped into ground_inventories_by_location when moving.
var ground_inventory: Array[Dictionary] = []
var ground_inventories_by_location: Dictionary = {}
var current_ground_location_key: String = "0,0"
var _inventory_seeded: bool = false

# General expedition log. Unlike personal journals, these entries describe
# shared events from the expedition's point of view rather than a character's.
var expedition_journal: Array[Dictionary] = []

# Consecutive exposure to slow inventory hazards on the current tile. Leaving
# the tile resets the exposure clock; returning later starts a fresh exposure.
var persistent_danger_exposure: Dictionary = {}
var persistent_danger_location_key: String = ""


func _ready() -> void:
	_ensure_task_assignment_keys()
	ensure_inventory_state()
	ensure_party_character_identities()


func clear_party() -> void:
	party.clear()
	leader_index = -1
	_next_character_serial = 1
	clear_task_assignments()
	shared_inventory.clear()
	ground_inventory.clear()
	ground_inventories_by_location.clear()
	current_ground_location_key = "0,0"
	expedition_journal.clear()
	persistent_danger_exposure.clear()
	persistent_danger_location_key = ""
	current_day_phase_id = "morning"
	craft_recipe_id = CRAFTING_DEFINITIONS.DEFAULT_RECIPE_ID
	current_bastion_key = ""
	bastion_assignments.clear()
	bastion_work_preferences.clear()
	bastion_rest_preferences.clear()
	bastion_training_preferences.clear()
	bastion_trade_plans.clear()
	bastion_group_trade_plan = {"buy": {}, "sell": {}, "coin_budget": 0}
	bastion_group_trade_plan_initialized = false
	bastion_manual_plan_locked = false
	bastion_market_reserved_pieces = 0
	bastion_training_reserved_pieces.clear()
	bastion_markets.clear()
	bastion_reputation.clear()
	bastion_recruit_candidates.clear()
	bastion_slave_candidates.clear()
	bastion_last_report = ""
	_inventory_seeded = false
	difficulty_id = "normal"
	starting_party_prepared = false


func difficulty_definition(id: String = "") -> Dictionary:
	var wanted := id if DIFFICULTIES.has(id) else difficulty_id
	if not DIFFICULTIES.has(wanted):
		wanted = "normal"
	return (DIFFICULTIES[wanted] as Dictionary).duplicate(true)


func difficulty_resource_multiplier() -> float:
	return float(difficulty_definition().get("resource_multiplier", 1.0))


func difficulty_initial_heat() -> float:
	return float(difficulty_definition().get("initial_heat", 8.0))


func difficulty_initial_hope() -> int:
	return int(difficulty_definition().get("initial_hope", 55))


func request_load_slot(slot: int) -> void:
	clear_party()
	start_mode = "load"
	pending_load_slot = clampi(slot, 1, 10)
	starting_party_prepared = false


func consume_pending_load_slot() -> int:
	var slot := pending_load_slot
	pending_load_slot = 0
	return slot


func prepare_new_game(player: CharacterData, requested_group_size: int, requested_difficulty: String) -> void:
	clear_party()
	start_mode = "new"
	pending_load_slot = 0
	difficulty_id = requested_difficulty if DIFFICULTIES.has(requested_difficulty) else "normal"
	starting_party_prepared = true

	if player == null:
		player = CharacterGenerator.create_player(28, "", -1)
	player.character_id = "player"
	CharacterGenerator.ensure_identity(player)
	party.append(player)
	leader_index = 0

	var wanted_size := clampi(requested_group_size, STARTING_GROUP_MIN, STARTING_GROUP_MAX)
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	var used_names: Dictionary = {player.display_name: true}
	var used_portraits: Dictionary = {}
	if not player.portrait_path.is_empty():
		used_portraits[player.portrait_path] = true

	for member_number: int in range(1, wanted_size):
		var companion: CharacterData = null
		for attempt: int in range(12):
			var seed_value := rng.randi_range(1, 2000000000)
			var npc_age := rng.randi_range(CharacterDefinitions.MIN_AGE, CharacterDefinitions.MAX_AGE)
			var candidate := CharacterGenerator.create_npc(npc_age, "", [], seed_value, "")
			var duplicate_name := used_names.has(candidate.display_name)
			var duplicate_portrait := not candidate.portrait_path.is_empty() and used_portraits.has(candidate.portrait_path)
			companion = candidate
			if not duplicate_name and not duplicate_portrait:
				break
		if companion == null:
			continue
		companion.character_id = "npc_%03d" % _next_character_serial
		_next_character_serial += 1
		party.append(companion)
		used_names[companion.display_name] = true
		if not companion.portrait_path.is_empty():
			used_portraits[companion.portrait_path] = true

	# Relationships begin neutral; journals establish that this group has already
	# chosen to travel together without forcing a canned named companion.
	for person: CharacterData in party:
		person.add_personal_journal_entry(1, "Le départ", "Nous avons décidé de partir ensemble. La route dira si ce choix était le bon.", "Voyage", "major")
	add_expedition_journal_entry(1, "Le départ", "%d survivant(s) prennent la route ensemble à la recherche d'un lieu sûr." % party.size(), "Voyage", "major")
	_ensure_task_assignment_keys()
	ensure_inventory_state()


func ensure_party_character_identities() -> void:
	# Repairs characters from older saves and any event-created actors that were
	# instantiated before occupation/background generation became mandatory.
	# Existing non-empty values are preserved.
	for index: int in range(party.size()):
		var character: CharacterData = party[index]
		if character == null:
			continue
		var stable_seed: int = 81001 + index * 977 + maxi(0, character.age) * 17
		CharacterGenerator.ensure_identity(character, [], stable_seed)


func ensure_default_player() -> CharacterData:
	# Temporary bridge until the real character-creation screen exists.
	# Even this temporary protagonist is now a full random inhabitant of Soupir:
	# name, sex, occupation, origin and portrait are generated at game start.
	if not party.is_empty():
		ensure_party_character_identities()
		return get_player_character()

	var character: CharacterData = CharacterGenerator.create_player(22, "", -1)
	character.character_id = "player"

	# Minimal emergency profile used only when World.tscn is run directly from
	# the editor instead of through the start screen.
	character.set_skill_level("survival", 1)
	character.set_skill_level("navigation", 1)
	# Re-roll the temporary protagonist's profession now that the starter skill
	# profile exists, so occupation and abilities usually tell a coherent story.
	character.occupation_id = ""
	CharacterGenerator.ensure_identity(character, ["survival", "navigation", "vigilance", "reconnaissance", "endurance"])
	character.unspent_skill_points = 0
	character.add_personal_journal_entry(1, "Reprendre la route", "Encore une route grise, encore un horizon qui ne promet rien. Pourtant rester immobile serait pire. Je veux voir ce qu'il y a plus loin.", "Voyage", "major")

	party.append(character)
	leader_index = 0
	add_expedition_journal_entry(1, "Reprendre la route", "L'expédition reprend la route et quitte son dernier point d'arrêt pour chercher un refuge plus sûr.", "Voyage", "major", [character.character_id])
	_ensure_task_assignment_keys()
	ensure_inventory_state()
	return character


func _ensure_test_companion() -> void:
	# TEMPORARY TEST MEMBER: lets us exercise the group and relationship UI
	# before recruitment/event systems are implemented. Remove this helper once
	# real companions can join the expedition through gameplay.
	if party.size() != 1:
		return

	var companion: CharacterData = CharacterGenerator.create_npc(31, "Mira", [
		"reconnaissance",
		"vigilance",
		"navigation",
		"survival",
		"hunting_trapping"
	], 2031, "Femme")
	companion.character_id = "test_mira"
	companion.occupation_id = "Éclaireuse"
	companion.background_id = "Née sur les routes"
	companion.combat_directive = "ranged"
	companion.equipment_directive = "ranged"
	companion.protection_directive = "light"
	companion.attitude_directive = "cautious"
	companion.ammo_use_directive = "conserve"
	companion.medical_use_directive = "normal"
	companion.consumable_use_directive = "conserve"
	companion.equipment_priority = "medium"

	add_npc(companion)

	var player := get_player_character()
	if player == null:
		return

	player.add_personal_journal_entry(1, "Mira", "Mira connaît les routes mieux que moi. Elle parle peu et observe tout. Je ne sais pas encore jusqu'où je peux compter sur elle, mais sa présence me rassure.", "Rencontre", "normal", [companion.character_id])
	companion.add_personal_journal_entry(1, player.display_name, "%s sait avancer et ne panique pas facilement. C'est déjà beaucoup. Je l'apprécie assez, mais je ne lui confierais pas encore ma peau les yeux fermés." % player.display_name, "Rencontre", "major", [player.character_id])
	add_expedition_journal_entry(1, "Mira rejoint l'expédition", "Mira, une éclaireuse née sur les routes, rejoint le groupe. Sa connaissance du terrain devrait faciliter la reconnaissance et la navigation.", "Recrutement", "major", [player.character_id, companion.character_id])
	companion.add_personal_journal_entry(1, "La route devant nous", "Le terrain devient plus mauvais vers l'est. Je vais devoir garder les yeux ouverts pour deux si le brouillard tombe encore.", "Exploration", "normal")

	# Deliberately asymmetric values so both directions and the conflict/synergy
	# panels are visible immediately during UI testing.
	player.set_relationship_metric(companion.character_id, "affinity", 78)
	player.set_relationship_metric(companion.character_id, "trust", 68)
	player.set_relationship_metric(companion.character_id, "respect", 82)
	companion.set_relationship_metric(player.character_id, "affinity", 62)
	companion.set_relationship_metric(player.character_id, "trust", 31)
	companion.set_relationship_metric(player.character_id, "respect", 71)


func create_player_character(age: int, display_name: String = "", seed_value: int = -1) -> CharacterData:
	var character: CharacterData = CharacterGenerator.create_player(
		age,
		display_name,
		seed_value
	)

	character.character_id = "player"
	CharacterGenerator.ensure_identity(character, [], seed_value)

	if party.is_empty():
		party.append(character)
		leader_index = 0
	else:
		# The player always occupies slot 0 for now. Preserve expedition gear
		# when replacing the temporary character with the future creator result.
		var previous_inventory: Array[Dictionary] = []
		for inventory_entry in party[0].inventory:
			previous_inventory.append(inventory_entry.duplicate(true))
		var previous_directive: String = party[0].equipment_directive
		var previous_combat: String = party[0].combat_directive
		var previous_protection: String = party[0].protection_directive
		var previous_attitude: String = party[0].attitude_directive
		var previous_ammo_use: String = party[0].ammo_use_directive
		var previous_medical_use: String = party[0].medical_use_directive
		var previous_consumable_use: String = party[0].consumable_use_directive
		var previous_priority: String = party[0].equipment_priority
		var previous_relationships: Dictionary = party[0].relationships.duplicate(true)
		var previous_journal: Array[Dictionary] = []
		for journal_entry in party[0].personal_journal:
			previous_journal.append(journal_entry.duplicate(true))
		var previous_locks: Array[String] = []
		for lock_id in party[0].locked_item_ids:
			previous_locks.append(lock_id)
		unassign_party_member(0)
		party[0] = character
		character.inventory = previous_inventory
		character.equipment_directive = previous_directive
		character.combat_directive = previous_combat
		character.protection_directive = previous_protection
		character.attitude_directive = previous_attitude
		character.ammo_use_directive = previous_ammo_use
		character.medical_use_directive = previous_medical_use
		character.consumable_use_directive = previous_consumable_use
		character.equipment_priority = previous_priority
		character.relationships = previous_relationships
		character.personal_journal = previous_journal
		character.locked_item_ids = previous_locks
		leader_index = 0

	_ensure_task_assignment_keys()
	ensure_inventory_state()
	return character


func add_npc(character: CharacterData) -> bool:
	if character == null:
		return false
	# Every newly added character gets a complete identity.  This also repairs
	# event/recruitment characters created through older or custom code paths.
	CharacterGenerator.ensure_identity(character)
	if character.character_id.is_empty():
		character.character_id = "npc_%03d" % _next_character_serial
		_next_character_serial += 1
	party.append(character)
	if leader_index < 0:
		leader_index = 0
	_ensure_task_assignment_keys()
	ensure_inventory_state()
	return true


func remove_party_member(index: int) -> bool:
	if index < 0 or index >= party.size():
		return false

	var removed_character_id: String = party[index].character_id
	var removed_bastion_task: String = String(bastion_assignments.get(removed_character_id, "")) if not removed_character_id.is_empty() else ""
	if not removed_character_id.is_empty():
		_release_bastion_training_reservation_by_id(removed_character_id)
	unassign_party_member(index)
	party.remove_at(index)
	if not removed_character_id.is_empty():
		bastion_assignments.erase(removed_character_id)
		bastion_work_preferences.erase(removed_character_id)
		bastion_rest_preferences.erase(removed_character_id)
		bastion_training_preferences.erase(removed_character_id)
		bastion_trade_plans.erase(removed_character_id)
	if removed_bastion_task == "trade" and get_bastion_assigned_members("trade").is_empty():
		set_bastion_group_trade_coin_budget(0)

	# Party indices above the removed slot shift down by one.
	for task_id in task_assignments.keys():
		var updated: Array[int] = []
		var members: Array = task_assignments.get(task_id, [])
		for raw_index in members:
			var member_index := int(raw_index)
			if member_index > index:
				updated.append(member_index - 1)
			elif member_index < index:
				updated.append(member_index)
		task_assignments[task_id] = updated

	if party.is_empty():
		leader_index = -1
	elif leader_index >= party.size():
		leader_index = party.size() - 1
	elif index < leader_index:
		leader_index -= 1

	return true


func set_leader(index: int) -> bool:
	if index < 0 or index >= party.size():
		return false
	leader_index = index
	return true


func get_leader() -> CharacterData:
	if leader_index < 0 or leader_index >= party.size():
		return null
	return party[leader_index]


func get_player_character() -> CharacterData:
	for person: CharacterData in party:
		if person.character_id == "player":
			return person
	return null


func reroll_player_sequelae(seed_value: int = -1) -> Array[String]:
	var player := get_player_character()
	if player == null:
		return []
	return CharacterGenerator.reroll_player_sequelae(player, seed_value)


# -----------------------------------------------------------------------------
# Expedition journal
# -----------------------------------------------------------------------------

func add_expedition_journal_entry(turn_number: int, title: String, entry_text: String, category: String = "Événement", importance: String = "normal", related_character_ids: Array[String] = []) -> void:
	var copied_ids: Array[String] = []
	for character_id in related_character_ids:
		copied_ids.append(character_id)
	expedition_journal.append({
		"turn": turn_number,
		"title": title,
		"text": entry_text,
		"category": category,
		"importance": importance,
		"related_character_ids": copied_ids
	})


# -----------------------------------------------------------------------------
# Expedition inventory
# -----------------------------------------------------------------------------

func ensure_inventory_state() -> void:
	if _inventory_seeded or party.is_empty():
		return

	var player: CharacterData = party[0]
	if player.inventory.is_empty() and shared_inventory.is_empty():
		# Personal inventory stores equipped gear only. The remaining expedition
		# supplies live in the shared pool and are conceptually spread between
		# members rather than being copied into each CharacterData.
		player.inventory = [
			{"item_id": "hunting_bow", "quantity": 1}
		]
		var start_rng := RandomNumberGenerator.new()
		start_rng.randomize()
		shared_inventory = []
		_append_starting_item("pieces", start_rng.randi_range(8, 16))
		_append_starting_item("water_canteen", start_rng.randi_range(2, 4))
		_append_starting_item("ration", start_rng.randi_range(4, 8))
		_append_starting_item("dry_food", start_rng.randi_range(1, 3))
		_append_starting_item("bandage", start_rng.randi_range(2, 5))
		_append_starting_item("medical_kit", start_rng.randi_range(0, 1))
		_append_starting_item("rifle_ammo", start_rng.randi_range(6, 16))
		_append_starting_item("rope", start_rng.randi_range(0, 2))
		_append_starting_item("tool_kit", start_rng.randi_range(0, 1))
		_append_starting_item("tarp", start_rng.randi_range(0, 1))
		_append_starting_item("map", 1)
		_append_starting_item("journal", 1)
		_append_starting_item("scrap_materials", start_rng.randi_range(2, 6))

	_ensure_food_metadata(shared_inventory)
	_inventory_seeded = true


func _append_starting_item(item_id: String, quantity: int) -> void:
	if quantity <= 0:
		return
	quantity = maxi(1, roundi(float(quantity) * difficulty_resource_multiplier()))
	shared_inventory.append({"item_id": item_id, "quantity": quantity})


func get_expedition_inventory_entries(category_id: String = "all") -> Array[Dictionary]:
	ensure_inventory_state()
	var quantities: Dictionary = {}

	for entry in shared_inventory:
		var item_id := String(entry.get("item_id", ""))
		if item_id.is_empty() or not InventoryDefinitions.item_exists(item_id):
			continue
		quantities[item_id] = int(quantities.get(item_id, 0)) + maxi(0, int(entry.get("quantity", 0)))

	for character in party:
		for entry in character.inventory:
			var item_id := String(entry.get("item_id", ""))
			if item_id.is_empty() or not InventoryDefinitions.item_exists(item_id):
				continue
			quantities[item_id] = int(quantities.get(item_id, 0)) + maxi(0, int(entry.get("quantity", 0)))

	var result: Array[Dictionary] = []
	for item_id in InventoryDefinitions.ITEM_ORDER:
		var quantity := int(quantities.get(item_id, 0))
		if quantity <= 0:
			continue
		var definition := InventoryDefinitions.get_item(item_id)
		if category_id != "all" and String(definition.get("category", "misc")) != category_id:
			continue
		var unit_weight := float(definition.get("unit_weight", 0.0))
		definition["item_id"] = item_id
		definition["quantity"] = quantity
		definition["total_weight"] = unit_weight * float(quantity)
		_apply_food_inventory_summary(definition, shared_inventory, item_id)
		result.append(definition)

	return result


func get_inventory_category_quantity(category_id: String) -> int:
	var total := 0
	for entry in get_expedition_inventory_entries(category_id):
		total += int(entry.get("quantity", 0))
	return total


func get_expedition_inventory_weight() -> float:
	var total := 0.0
	for entry in get_expedition_inventory_entries("all"):
		total += float(entry.get("total_weight", 0.0))
	return total


func get_member_carried_weight(index: int) -> float:
	if index < 0 or index >= party.size() or party.is_empty():
		return 0.0
	# Supplies are not physically assigned in code. The UI therefore reports the
	# same fair-share load used by death/drop logic: total expedition mass divided
	# by the number of current carriers.
	return get_expedition_inventory_weight() / float(party.size())


func get_member_equipped_weight(index: int) -> float:
	if index < 0 or index >= party.size():
		return 0.0
	return _inventory_entries_weight(party[index].inventory)


func get_member_carry_capacity(index: int) -> float:
	if index < 0 or index >= party.size():
		return 0.0
	var character: CharacterData = party[index]
	return 18.0 + float(character.get_skill_level("strength")) * 1.5 + float(character.get_skill_level("endurance"))


func get_group_carry_capacity() -> float:
	var total := 0.0
	for i in range(party.size()):
		total += get_member_carry_capacity(i)
	return total

func _collect_inventory_entries(source_entries: Array[Dictionary], category_id: String = "all") -> Array[Dictionary]:
	var quantities: Dictionary = {}

	for entry in source_entries:
		var item_id := String(entry.get("item_id", ""))
		if item_id.is_empty() or not InventoryDefinitions.item_exists(item_id):
			continue
		quantities[item_id] = int(quantities.get(item_id, 0)) + maxi(0, int(entry.get("quantity", 0)))

	var result: Array[Dictionary] = []
	for item_id in InventoryDefinitions.ITEM_ORDER:
		var quantity := int(quantities.get(item_id, 0))
		if quantity <= 0:
			continue
		var definition := InventoryDefinitions.get_item(item_id)
		if category_id != "all" and String(definition.get("category", "misc")) != category_id:
			continue
		var unit_weight := float(definition.get("unit_weight", 0.0))
		definition["item_id"] = item_id
		definition["quantity"] = quantity
		definition["total_weight"] = unit_weight * float(quantity)
		_apply_food_inventory_summary(definition, source_entries, item_id)
		result.append(definition)

	return result


func _inventory_entries_weight(entries: Array[Dictionary]) -> float:
	var total: float = 0.0
	for entry in entries:
		var item_id: String = String(entry.get("item_id", ""))
		if not InventoryDefinitions.item_exists(item_id):
			continue
		var definition: Dictionary = InventoryDefinitions.get_item(item_id)
		var quantity: int = maxi(0, int(entry.get("quantity", 0)))
		total += float(definition.get("unit_weight", 0.0)) * float(quantity)
	return total


func set_ground_location_key(location_key: String) -> void:
	var safe_key: String = location_key if not location_key.is_empty() else "0,0"
	if safe_key == current_ground_location_key:
		return

	# Slow environmental threats require consecutive exposure on one hex. Any
	# actual movement breaks that exposure, even if the group later returns.
	persistent_danger_exposure.clear()
	persistent_danger_location_key = safe_key

	# Persist the live tile before loading the next one. Empty arrays are kept out
	# of the dictionary to avoid accumulating useless entries while travelling.
	if ground_inventory.is_empty():
		ground_inventories_by_location.erase(current_ground_location_key)
	else:
		ground_inventories_by_location[current_ground_location_key] = ground_inventory.duplicate(true)

	current_ground_location_key = safe_key
	ground_inventory.clear()
	var stored: Variant = ground_inventories_by_location.get(current_ground_location_key, [])
	if stored is Array:
		for raw_entry in (stored as Array):
			if raw_entry is Dictionary:
				ground_inventory.append((raw_entry as Dictionary).duplicate(true))


func get_ground_location_key() -> String:
	return current_ground_location_key


func get_ground_inventory_entries(category_id: String = "all") -> Array[Dictionary]:
	return _collect_inventory_entries(ground_inventory, category_id)


func _find_total_quantity(entries: Array[Dictionary], item_id: String) -> int:
	var total := 0
	for entry in entries:
		if String(entry.get("item_id", "")) == item_id:
			total += maxi(0, int(entry.get("quantity", 0)))
	return total


func _add_item_to_inventory(entries: Array[Dictionary], item_id: String, quantity: int, metadata: Dictionary = {}) -> void:
	if quantity <= 0:
		return
	if InventoryDefinitions.has_food_profile(item_id):
		var age_phases: int = maxi(0, int(metadata.get("age_phases", 0)))
		var batch_quality: float = clampf(
			float(metadata.get("batch_quality", InventoryDefinitions.get_food_base_quality(item_id))),
			0.10,
			1.20
		)
		var spoil_override: int = maxi(0, int(metadata.get("spoil_phases_override", 0)))
		var meal_origin: String = String(metadata.get("meal_origin", ""))
		for i in range(entries.size()):
			var food_entry: Dictionary = entries[i]
			if String(food_entry.get("item_id", "")) != item_id:
				continue
			var existing_age: int = maxi(0, int(food_entry.get("age_phases", 0)))
			var existing_quality: float = float(food_entry.get("batch_quality", InventoryDefinitions.get_food_base_quality(item_id)))
			var existing_spoil_override: int = maxi(0, int(food_entry.get("spoil_phases_override", 0)))
			var existing_meal_origin: String = String(food_entry.get("meal_origin", ""))
			if existing_age == age_phases and absf(existing_quality - batch_quality) < 0.001 and existing_spoil_override == spoil_override and existing_meal_origin == meal_origin:
				food_entry["quantity"] = int(food_entry.get("quantity", 0)) + quantity
				entries[i] = food_entry
				return
		var new_entry: Dictionary = {
			"item_id": item_id,
			"quantity": quantity,
			"age_phases": age_phases,
			"batch_quality": batch_quality
		}
		if spoil_override > 0:
			new_entry["spoil_phases_override"] = spoil_override
		if not meal_origin.is_empty():
			new_entry["meal_origin"] = meal_origin
		entries.append(new_entry)
		return

	for i in range(entries.size()):
		var entry: Dictionary = entries[i]
		if String(entry.get("item_id", "")) == item_id:
			entry["quantity"] = int(entry.get("quantity", 0)) + quantity
			entries[i] = entry
			return
	entries.append({"item_id": item_id, "quantity": quantity})


func _ensure_food_metadata(entries: Array[Dictionary]) -> void:
	for i in range(entries.size()):
		var entry: Dictionary = entries[i]
		var item_id: String = String(entry.get("item_id", ""))
		if not InventoryDefinitions.has_food_profile(item_id):
			continue
		if not entry.has("age_phases"):
			entry["age_phases"] = 0
		if not entry.has("batch_quality"):
			entry["batch_quality"] = InventoryDefinitions.get_food_base_quality(item_id)
		entries[i] = entry


func _food_entry_spoil_phases(entry: Dictionary) -> int:
	var item_id: String = String(entry.get("item_id", ""))
	if not InventoryDefinitions.has_food_profile(item_id):
		return 0
	var base_spoil: int = InventoryDefinitions.get_food_spoil_phases(item_id)
	if entry.has("spoil_phases_override"):
		return maxi(1, int(entry.get("spoil_phases_override", base_spoil)))
	return base_spoil


func _food_entry_quality(entry: Dictionary) -> float:
	var item_id: String = String(entry.get("item_id", ""))
	if not InventoryDefinitions.has_food_profile(item_id):
		return 1.0
	var base_quality: float = clampf(
		float(entry.get("batch_quality", InventoryDefinitions.get_food_base_quality(item_id))),
		0.10,
		1.20
	)
	var spoil_phases: int = _food_entry_spoil_phases(entry)
	if spoil_phases <= 0:
		return base_quality
	var age_phases: int = maxi(0, int(entry.get("age_phases", 0)))
	var age_ratio: float = float(age_phases) / float(spoil_phases)
	var age_multiplier: float = 1.0
	if age_ratio <= 1.0:
		age_multiplier = lerpf(1.0, 0.45, age_ratio)
	else:
		age_multiplier = maxf(0.15, 0.45 - (age_ratio - 1.0) * 0.30)
	return clampf(base_quality * age_multiplier, 0.10, 1.20)


func _food_entry_indigestion_risk(entry: Dictionary) -> float:
	var item_id: String = String(entry.get("item_id", ""))
	if not InventoryDefinitions.has_food_profile(item_id):
		return 0.0
	var quality: float = _food_entry_quality(entry)
	var risk: float = InventoryDefinitions.get_food_indigestion_risk(item_id)
	risk += maxf(0.0, 0.60 - quality) * 0.55
	var spoil_phases: int = _food_entry_spoil_phases(entry)
	var age_phases: int = maxi(0, int(entry.get("age_phases", 0)))
	if spoil_phases > 0 and age_phases >= spoil_phases:
		risk += 0.20 + minf(0.25, float(age_phases - spoil_phases) * 0.03)
	if InventoryDefinitions.is_raw_meat(item_id):
		risk += 0.08
	return clampf(risk, 0.0, 0.90)


func _food_entry_hunger_recovery(entry: Dictionary) -> int:
	var item_id: String = String(entry.get("item_id", ""))
	var base_recovery: int = InventoryDefinitions.get_base_hunger_recovery(item_id)
	if base_recovery <= 0:
		return 0
	var quality: float = _food_entry_quality(entry)
	return maxi(1, roundi(float(base_recovery) * quality))


func _apply_food_inventory_summary(definition: Dictionary, entries: Array[Dictionary], item_id: String) -> void:
	if not InventoryDefinitions.has_food_profile(item_id):
		return
	var total_quantity: int = 0
	var quality_total: float = 0.0
	var min_spoil_remaining: int = 999999
	var spoiled_any: bool = false
	var origins: Array[String] = []
	for raw_entry in entries:
		if String(raw_entry.get("item_id", "")) != item_id:
			continue
		var quantity: int = maxi(0, int(raw_entry.get("quantity", 0)))
		if quantity <= 0:
			continue
		total_quantity += quantity
		quality_total += _food_entry_quality(raw_entry) * float(quantity)
		var spoil_phases: int = _food_entry_spoil_phases(raw_entry)
		if spoil_phases > 0:
			var remaining: int = spoil_phases - maxi(0, int(raw_entry.get("age_phases", 0)))
			if remaining <= 0:
				spoiled_any = true
			min_spoil_remaining = mini(min_spoil_remaining, remaining)
		var raw_origin: String = String(raw_entry.get("meal_origin", ""))
		if not raw_origin.is_empty() and not origins.has(raw_origin):
			origins.append(raw_origin)
	if total_quantity <= 0:
		return
	var average_quality: float = quality_total / float(total_quantity)
	definition["food_quality"] = average_quality
	definition["food_quality_percent"] = roundi(average_quality * 100.0)
	definition["food_spoiled"] = spoiled_any
	definition["food_spoil_remaining"] = min_spoil_remaining if min_spoil_remaining != 999999 else -1

	var base_description: String = String(definition.get("short_description", definition.get("description", "")))
	if InventoryDefinitions.is_prepared_portion(item_id):
		var quality_label: String = InventoryDefinitions.get_portion_quality_label(average_quality, spoiled_any)
		definition["name"] = "Portion (%s)" % quality_label
		if origins.is_empty():
			var static_origin: String = InventoryDefinitions.get_portion_origin(item_id)
			if not static_origin.is_empty():
				origins.append(static_origin)
		if not origins.is_empty():
			base_description = "Origine : %s" % ", ".join(PackedStringArray(origins.slice(0, 3)))

	var freshness_text: String = "Qualité ~%d%%" % roundi(average_quality * 100.0)
	if spoiled_any:
		freshness_text += " · gâtée"
	elif min_spoil_remaining != 999999:
		var safe_remaining: int = maxi(0, min_spoil_remaining)
		if safe_remaining >= 4:
			var remaining_days: float = float(safe_remaining) / 4.0
			freshness_text += " · ~%.1f jour(s) de conservation" % remaining_days
		else:
			freshness_text += " · %d phase(s) avant dégradation" % safe_remaining
	definition["short_description"] = "%s · %s" % [base_description, freshness_text]


func _extract_item_batches(entries: Array[Dictionary], item_id: String, quantity: int) -> Array[Dictionary]:
	var extracted: Array[Dictionary] = []
	if quantity <= 0:
		return extracted
	var remaining: int = quantity

	while remaining > 0:
		var chosen_index: int = -1
		var chosen_age: int = -1
		for i in range(entries.size()):
			var candidate: Dictionary = entries[i]
			if String(candidate.get("item_id", "")) != item_id:
				continue
			var available: int = maxi(0, int(candidate.get("quantity", 0)))
			if available <= 0:
				continue
			var age_value: int = maxi(0, int(candidate.get("age_phases", 0)))
			if chosen_index == -1 or age_value > chosen_age:
				chosen_index = i
				chosen_age = age_value
		if chosen_index == -1:
			break

		var entry: Dictionary = entries[chosen_index]
		var available: int = maxi(0, int(entry.get("quantity", 0)))
		var moved: int = mini(available, remaining)
		var copied: Dictionary = entry.duplicate(true)
		copied["quantity"] = moved
		extracted.append(copied)
		available -= moved
		remaining -= moved
		if available <= 0:
			entries.remove_at(chosen_index)
		else:
			entry["quantity"] = available
			entries[chosen_index] = entry
	return extracted


func _transfer_item_batches(source: Array[Dictionary], destination: Array[Dictionary], item_id: String, quantity: int) -> int:
	var batches: Array[Dictionary] = _extract_item_batches(source, item_id, quantity)
	var moved: int = 0
	for batch in batches:
		var batch_quantity: int = maxi(0, int(batch.get("quantity", 0)))
		if batch_quantity <= 0:
			continue
		var metadata: Dictionary = {}
		if batch.has("age_phases"):
			metadata["age_phases"] = int(batch.get("age_phases", 0))
		if batch.has("batch_quality"):
			metadata["batch_quality"] = float(batch.get("batch_quality", 1.0))
		if batch.has("spoil_phases_override"):
			metadata["spoil_phases_override"] = int(batch.get("spoil_phases_override", 0))
		if batch.has("meal_origin"):
			metadata["meal_origin"] = String(batch.get("meal_origin", ""))
		_add_item_to_inventory(destination, item_id, batch_quantity, metadata)
		moved += batch_quantity
	return moved


func _remove_item_from_inventory(entries: Array[Dictionary], item_id: String, quantity: int) -> int:
	if quantity <= 0:
		return 0
	var remaining := quantity
	for i in range(entries.size() - 1, -1, -1):
		var entry: Dictionary = entries[i]
		if String(entry.get("item_id", "")) != item_id:
			continue
		var available := maxi(0, int(entry.get("quantity", 0)))
		if available <= 0:
			entries.remove_at(i)
			continue
		var removed := mini(available, remaining)
		available -= removed
		remaining -= removed
		if available <= 0:
			entries.remove_at(i)
		else:
			entry["quantity"] = available
			entries[i] = entry
		if remaining <= 0:
			break
	return quantity - remaining


func get_expedition_item_quantity(item_id: String) -> int:
	if item_id.is_empty():
		return 0
	for entry in get_expedition_inventory_entries("all"):
		if String(entry.get("item_id", "")) == item_id:
			return maxi(0, int(entry.get("quantity", 0)))
	return 0


func get_ground_inventory_weight() -> float:
	var total := 0.0
	for entry in get_ground_inventory_entries("all"):
		total += float(entry.get("total_weight", 0.0))
	return total


func move_item_to_ground(item_id: String, requested_quantity: int = 1) -> bool:
	if item_id.is_empty() or not InventoryDefinitions.item_exists(item_id):
		return false
	if requested_quantity <= 0:
		return false

	var remaining := requested_quantity
	var moved := 0

	var removed: int = _transfer_item_batches(shared_inventory, ground_inventory, item_id, remaining)
	moved += removed
	remaining -= removed

	for character in party:
		if remaining <= 0:
			break
		removed = _remove_item_from_inventory(character.inventory, item_id, remaining)
		if removed > 0:
			_add_item_to_inventory(ground_inventory, item_id, removed)
		moved += removed
		remaining -= removed

	if moved <= 0:
		return false

	return true


func get_ground_item_quantity(item_id: String) -> int:
	if item_id.is_empty():
		return 0
	for entry in get_ground_inventory_entries("all"):
		if String(entry.get("item_id", "")) == item_id:
			return maxi(0, int(entry.get("quantity", 0)))
	return 0


func pickup_ground_item(item_id: String, requested_quantity: int = 999999) -> bool:
	if item_id.is_empty() or not InventoryDefinitions.item_exists(item_id):
		return false
	if requested_quantity <= 0:
		return false
	var quantity: int = _transfer_item_batches(ground_inventory, shared_inventory, item_id, requested_quantity)
	return quantity > 0


func pickup_all_ground_items() -> bool:
	if ground_inventory.is_empty():
		return false
	var moved_any := false
	var item_ids: Array[String] = []
	for entry in ground_inventory:
		var item_id: String = String(entry.get("item_id", ""))
		if not item_id.is_empty() and not item_ids.has(item_id):
			item_ids.append(item_id)
	for item_id in item_ids:
		var quantity: int = _find_total_quantity(ground_inventory, item_id)
		if quantity <= 0:
			continue
		if _transfer_item_batches(ground_inventory, shared_inventory, item_id, quantity) > 0:
			moved_any = true
	return moved_any


func get_member_equipment_directive(index: int) -> String:
	if index < 0 or index >= party.size():
		return "balanced"
	return party[index].equipment_directive


func advance_food_quality_phase(turn_number_value: int) -> Dictionary:
	var result: Dictionary = {"messages": [], "spoiled": {}}
	_ensure_food_metadata(shared_inventory)
	_ensure_food_metadata(ground_inventory)
	var spoiled_counts: Dictionary = {}
	_age_food_entries(shared_inventory, spoiled_counts)
	if campaign_ref == null:
		# Food left on the current tile and food abandoned on older tiles keeps aging.
		# Only carried spoilage is journalled, to avoid remote inventory spam.
		var ignored_spoilage: Dictionary = {}
		_age_food_entries(ground_inventory, ignored_spoilage)
		for raw_location_key in ground_inventories_by_location.keys():
			var stored: Variant = ground_inventories_by_location.get(raw_location_key, [])
			if not (stored is Array):
				continue
			var stored_entries: Array[Dictionary] = []
			for raw_entry in (stored as Array):
				if raw_entry is Dictionary:
					stored_entries.append((raw_entry as Dictionary).duplicate(true))
			_age_food_entries(stored_entries, ignored_spoilage)
			ground_inventories_by_location[raw_location_key] = stored_entries

	if not spoiled_counts.is_empty():
		var parts: Array[String] = []
		for raw_item_id in spoiled_counts.keys():
			var item_id: String = String(raw_item_id)
			var quantity: int = int(spoiled_counts.get(raw_item_id, 0))
			if quantity <= 0:
				continue
			var definition: Dictionary = InventoryDefinitions.get_item(item_id)
			parts.append("%s x%d" % [String(definition.get("name", item_id)), quantity])
		if not parts.is_empty():
			var line: String = "La nourriture suivante est devenue mauvaise : %s." % ", ".join(PackedStringArray(parts))
			(result["messages"] as Array).append(line)
			result["spoiled"] = spoiled_counts.duplicate(true)
			add_expedition_journal_entry(turn_number_value, "Nourriture qui se dégrade", line, "Ressources", "normal")
	return result


func _age_food_entries(entries: Array[Dictionary], spoiled_counts: Dictionary) -> void:
	_ensure_food_metadata(entries)
	for i in range(entries.size()):
		var entry: Dictionary = entries[i]
		var item_id: String = String(entry.get("item_id", ""))
		if not InventoryDefinitions.has_food_profile(item_id):
			continue
		var spoil_phases: int = _food_entry_spoil_phases(entry)
		if spoil_phases <= 0:
			continue
		var previous_age: int = maxi(0, int(entry.get("age_phases", 0)))
		var new_age: int = previous_age + 1
		entry["age_phases"] = new_age
		entries[i] = entry
		if previous_age < spoil_phases and new_age >= spoil_phases:
			var quantity: int = maxi(0, int(entry.get("quantity", 0)))
			spoiled_counts[item_id] = int(spoiled_counts.get(item_id, 0)) + quantity


func _advance_transient_npc_conditions() -> void:
	for member_index in range(party.size()):
		var character: CharacterData = party[member_index]
		if character == null or character.is_dead():
			continue
		character.conditions["indigestion"] = maxi(0, int(character.conditions.get("indigestion", 0)) - 8)


func _resolve_environmental_health_exposure(turn_number_value: int, terrain_id: String, result: Dictionary) -> void:
	var risk_definition: Dictionary = TerrainDefinitions.get_health_risk(terrain_id)
	var base_disease_chance: float = clampf(float(risk_definition.get("disease_chance", 0.005)), 0.0, 0.50)
	var cold_gain: int = maxi(0, int(risk_definition.get("cold_gain", 0)))
	var sick_names: Array[String] = []
	var related_ids: Array[String] = []

	for member_index in range(party.size()):
		var character: CharacterData = party[member_index]
		if character == null or character.is_dead():
			continue

		var cold_before: int = clampi(int(character.conditions.get("cold", 0)), 0, 100)
		var personal_cold_gain: int = roundi(float(cold_gain) * CharacterContext.environment_cold_multiplier(character, terrain_id))
		if personal_cold_gain > 0:
			character.conditions["cold"] = clampi(cold_before + personal_cold_gain, 0, 100)
		else:
			character.conditions["cold"] = maxi(0, cold_before - 8)

		var cold_now: int = clampi(int(character.conditions.get("cold", 0)), 0, 100)
		var disease_chance: float = base_disease_chance
		if cold_now >= 75:
			disease_chance += 0.055
		elif cold_now >= 50:
			disease_chance += 0.025
		elif cold_now >= 25:
			disease_chance += 0.010

		# Survival knowledge reduces environmental exposure without making any biome
		# completely safe. A strong survivor knows where to sleep, what water to avoid
		# and when a wet camp is becoming dangerous.
		var survival_skill: int = character.get_skill_level("survival")
		disease_chance *= 1.0 - minf(0.45, float(survival_skill) * 0.05)
		# Origin familiarity matters independently from raw Survival. Someone raised
		# in the marshes or mountains knows small habits that are hard to reduce to
		# a skill number: where to sleep, what water to avoid, how to dress, etc.
		disease_chance *= CharacterContext.environment_disease_multiplier(character, terrain_id)

		var rng: RandomNumberGenerator = RandomNumberGenerator.new()
		var identity_hash: int = int(character.character_id.hash()) if not character.character_id.is_empty() else member_index * 2017
		rng.seed = abs(turn_number_value * 32452843 + int(terrain_id.hash()) + identity_hash)
		if rng.randf() > disease_chance:
			continue

		var illness_id: String = character.illness_id
		if illness_id.is_empty() or int(character.conditions.get("disease", 0)) <= 0:
			illness_id = _roll_environmental_illness_id(terrain_id, cold_now, rng)
		var severity_gain: int = roundi(float(rng.randi_range(18, 32)) * IllnessDefinitions.get_severity_multiplier(illness_id))
		character.illness_id = illness_id
		character.conditions["disease"] = clampi(
			int(character.conditions.get("disease", 0)) + severity_gain, 0, 100
		)
		sick_names.append(character.display_name)
		related_ids.append(character.character_id)
		var illness_name: String = IllnessDefinitions.get_display_name(illness_id)
		var personal_text: String = "Je ne me sens pas bien. Le temps passé dans ce terrain m'a laissé fiévreux et faible."
		if illness_id == "marsh_fever":
			personal_text = "Je me sens fiévreux depuis le marais. L'humidité et l'eau stagnante n'ont probablement rien arrangé."
		elif terrain_id == "mountain" and cold_now >= 50:
			personal_text = "Le froid de la montagne me rentre dans les os. Je commence à me sentir malade."
		character.add_personal_journal_entry(turn_number_value, illness_name, personal_text, "Santé", "normal")

	if not sick_names.is_empty():
		var terrain_name: String = String(TerrainDefinitions.get_definition(terrain_id).get("name", terrain_id))
		var line: String = "%s présentent des signes de maladie après l'exposition au terrain %s." % [
			", ".join(PackedStringArray(sick_names)), terrain_name
		]
		add_expedition_journal_entry(turn_number_value, "Maladie dans le groupe", line, "Santé", "normal", related_ids)
		(result["messages"] as Array).append(line)


func _roll_environmental_illness_id(terrain_id: String, cold_value: int, rng: RandomNumberGenerator) -> String:
	var roll: float = rng.randf()
	match terrain_id:
		"marsh":
			if roll < 0.65:
				return "marsh_fever"
			return "influenza" if roll < 0.84 else "common_cold"
		"water":
			if roll < 0.40:
				return "marsh_fever"
			return "influenza" if roll < 0.70 else "common_cold"
		"dense_forest":
			if roll < 0.18:
				return "marsh_fever"
			return "influenza" if roll < 0.52 else "common_cold"
		"forest":
			return "influenza" if roll < 0.35 else "common_cold"
		"mountain":
			if cold_value >= 50:
				return "influenza" if roll < 0.28 else "common_cold"
			return "common_cold"
		_:
			return "influenza" if roll < 0.22 else "common_cold"


# -----------------------------------------------------------------------------
# NPC needs, health and death
# -----------------------------------------------------------------------------

func resolve_npc_survival_phase(turn_number_value: int, was_hidden: bool = false, current_resource_id: String = "", terrain_id: String = "plains") -> Dictionary:
	var result: Dictionary = {
		"messages": [],
		"deaths": [],
		"resource_use": []
	}
	if party.is_empty():
		return result

	# The fair share is frozen before anyone is removed. If the expedition carries
	# 200 kg with four people, a companion who dies on this phase is treated as
	# having carried 50 kg, regardless of which shared objects were abstractly in
	# their pack.
	var total_load_before_deaths: float = get_expedition_inventory_weight()
	var carrier_count_before_deaths: int = party.size()
	var fair_share_weight: float = total_load_before_deaths / float(carrier_count_before_deaths)

	# First, everybody lives through the phase. Resource decisions are resolved
	# only after all NPCs have accumulated the same phase of hunger/thirst/fatigue,
	# so scarce supplies can be prioritised by actual need rather than party order.
	for member_index in range(party.size()):
		var character: CharacterData = party[member_index]
		if character == null or character.is_dead():
			continue

		character.conditions["hunger"] = clampi(
			int(character.conditions.get("hunger", 0)) + NPC_HUNGER_PER_PHASE, 0, 100
		)
		character.conditions["thirst"] = clampi(
			int(character.conditions.get("thirst", 0)) + NPC_THIRST_PER_PHASE, 0, 100
		)

		var assignment: String = get_member_assignment(member_index)
		var fatigue_gain: int = _get_assignment_fatigue_gain(assignment, was_hidden, current_resource_id, character)
		character.conditions["fatigue"] = clampi(
			int(character.conditions.get("fatigue", 0)) + fatigue_gain, 0, 100
		)
		if character.is_slave and character.slave_treatment == "harsh":
			character.conditions["fatigue"] = clampi(int(character.conditions.get("fatigue", 0)) + 2, 0, 100)
			character.conditions["stress"] = clampi(int(character.conditions.get("stress", 0)) + 4, 0, 100)

	# Short-lived digestive problems fade naturally if no new bad meal makes them
	# worse. Environmental exposure is then applied before autonomous medicine so
	# a newly sick character may decide to treat themselves during the same phase.
	_advance_transient_npc_conditions()
	_resolve_environmental_health_exposure(turn_number_value, terrain_id, result)

	# NPCs control their own use of food, water and medical supplies. Directives
	# define their preferred intervention threshold, while expedition scarcity can
	# make even a "free" user wait longer. Most urgent eligible NPCs get first
	# access to a scarce shared resource.
	var use_result: Dictionary = _resolve_autonomous_npc_resource_use(turn_number_value)
	for raw_message in use_result.get("messages", []):
		(result["messages"] as Array).append(String(raw_message))
	for raw_use in use_result.get("resource_use", []):
		if raw_use is Dictionary:
			(result["resource_use"] as Array).append((raw_use as Dictionary).duplicate(true))

	for member_index in range(party.size()):
		var character: CharacterData = party[member_index]
		if character != null:
			character.sync_illness_state()

	var dead_indices: Array[int] = []
	for member_index in range(party.size()):
		var character: CharacterData = party[member_index]
		if character == null:
			continue

		var damage: int = 0
		if int(character.conditions.get("hunger", 0)) >= 100:
			damage += NPC_STARVATION_DAMAGE
		if int(character.conditions.get("thirst", 0)) >= 100:
			damage += NPC_DEHYDRATION_DAMAGE
		if int(character.conditions.get("fatigue", 0)) >= 100:
			damage += NPC_EXHAUSTION_DAMAGE
		if int(character.conditions.get("disease", 0)) >= 100:
			damage += 4
		if int(character.conditions.get("cold", 0)) >= 100:
			damage += 3
		if int(character.conditions.get("indigestion", 0)) >= 100:
			damage += 2

		if damage > 0:
			character.change_health(-damage)
			(result["messages"] as Array).append(
				"%s lost %d health from severe survival conditions." % [character.display_name, damage]
			)

		if character.is_dead():
			dead_indices.append(member_index)

	# Remove backwards so party indices remain valid while several NPCs can die in
	# the same phase. Each receives the same pre-death fair-share target.
	dead_indices.sort()
	dead_indices.reverse()
	for member_index in dead_indices:
		if member_index < 0 or member_index >= party.size():
			continue
		var character: CharacterData = party[member_index]
		var death_info: Dictionary = _drop_dead_npc_load(member_index, fair_share_weight, turn_number_value)
		death_info["character_id"] = character.character_id
		death_info["name"] = character.display_name
		(result["deaths"] as Array).append(death_info)
		(result["messages"] as Array).append(
			"%s died. %.1f kg of equipment and abstracted carried supplies were left on this tile."
			% [character.display_name, float(death_info.get("dropped_weight", 0.0))]
		)
		add_expedition_journal_entry(
			turn_number_value,
			"Mort de %s" % character.display_name,
			"%s est mort. Son équipement et la part du chargement qu'il transportait sont restés sur place." % character.display_name,
			"Mort",
			"major",
			[character.character_id]
		)
		remove_party_member(member_index)

	return result


func _resolve_autonomous_npc_resource_use(turn_number_value: int) -> Dictionary:
	var result: Dictionary = {"messages": [], "resource_use": []}
	if party.is_empty():
		return result

	_resolve_npc_condition_consumption("thirst", "consumable_use_directive", result, turn_number_value)
	_resolve_npc_condition_consumption("hunger", "consumable_use_directive", result, turn_number_value)
	_resolve_npc_medical_consumption(result)
	_write_resource_use_journals(turn_number_value, result)
	return result


func _resolve_npc_condition_consumption(condition_id: String, directive_property: String, result: Dictionary, turn_number_value: int) -> void:
	var candidates: Array[Dictionary] = []
	for member_index in range(party.size()):
		var character: CharacterData = party[member_index]
		if character == null or character.is_dead():
			continue
		var need: int = clampi(int(character.conditions.get(condition_id, 0)), 0, 100)
		candidates.append({
			"member_index": member_index,
			"need": need,
			"health": character.health
		})
	candidates.sort_custom(Callable(self, "_sort_need_candidate_desc"))

	for candidate in candidates:
		var member_index: int = int(candidate.get("member_index", -1))
		if member_index < 0 or member_index >= party.size():
			continue
		var character: CharacterData = party[member_index]
		var need: int = clampi(int(character.conditions.get(condition_id, 0)), 0, 100)
		if need <= 0:
			continue

		var supply_coverage: float = _get_condition_supply_coverage(condition_id)
		if supply_coverage <= 0.0:
			continue
		var directive: String = String(character.get(directive_property))
		var trigger: int = _resource_use_trigger_threshold(directive, supply_coverage, false, character, condition_id)
		if need < trigger and need < 100 and character.health > 25:
			continue

		var choice: Dictionary = _choose_condition_consumable(condition_id, need)
		var item_id: String = String(choice.get("item_id", ""))
		if item_id.is_empty():
			continue
		var consumed_batches: Array[Dictionary] = _extract_item_batches(shared_inventory, item_id, 1)
		if consumed_batches.is_empty():
			continue
		var consumed_entry: Dictionary = consumed_batches[0]
		var recovery: int = _condition_recovery_for_entry(consumed_entry, condition_id)
		if recovery <= 0:
			_restore_inventory_batch(shared_inventory, consumed_entry)
			continue

		character.conditions[condition_id] = maxi(0, need - recovery)
		var food_quality: float = 1.0
		var indigestion_added: int = 0
		if condition_id == "hunger" and InventoryDefinitions.has_food_profile(item_id):
			food_quality = _food_entry_quality(consumed_entry)
			indigestion_added = _apply_food_indigestion_risk(
				character, consumed_entry, turn_number_value, member_index
			)

		var definition: Dictionary = InventoryDefinitions.get_item(item_id)
		var action_verb: String = "drank" if condition_id == "thirst" else "ate"
		var display_name: String = _food_display_name_for_entry(consumed_entry) if condition_id == "hunger" else String(definition.get("name", item_id))
		(result["messages"] as Array).append(
			"%s %s %s according to their resource-use directive." % [character.display_name, action_verb, display_name]
		)
		(result["resource_use"] as Array).append({
			"character_id": character.character_id,
			"name": character.display_name,
			"item_id": item_id,
			"display_name": display_name,
			"quantity": 1,
			"reason": condition_id,
			"before": need,
			"after": int(character.conditions.get(condition_id, 0)),
			"directive": directive,
			"food_quality": food_quality,
			"indigestion_added": indigestion_added
		})


func _resolve_npc_medical_consumption(result: Dictionary) -> void:
	var candidates: Array[Dictionary] = []
	for member_index in range(party.size()):
		var character: CharacterData = party[member_index]
		if character == null or character.is_dead():
			continue
		var severity: int = _get_character_medical_severity(character)
		candidates.append({
			"member_index": member_index,
			"need": severity,
			"health": character.health
		})
	candidates.sort_custom(Callable(self, "_sort_need_candidate_desc"))

	for candidate in candidates:
		var member_index: int = int(candidate.get("member_index", -1))
		if member_index < 0 or member_index >= party.size():
			continue
		var character: CharacterData = party[member_index]
		var severity: int = _get_character_medical_severity(character)
		if severity <= 0:
			continue

		var supply_coverage: float = _get_medical_supply_coverage()
		if supply_coverage <= 0.0:
			continue
		var directive: String = character.medical_use_directive
		var trigger: int = _resource_use_trigger_threshold(directive, supply_coverage, true, character, "medical")
		if severity < trigger and severity < 100 and character.health > 25:
			continue

		var item_id: String = _choose_medical_consumable(character)
		if item_id.is_empty():
			continue
		if _remove_item_from_inventory(shared_inventory, item_id, 1) <= 0:
			continue

		var definition: Dictionary = InventoryDefinitions.get_item(item_id)
		var effects: Dictionary = definition.get("consume_effects", {}) as Dictionary
		var changed_any: bool = false
		for raw_condition_id in effects.keys():
			var condition_id: String = String(raw_condition_id)
			if not character.conditions.has(condition_id):
				continue
			var before: int = clampi(int(character.conditions.get(condition_id, 0)), 0, 100)
			var recovery: int = maxi(0, int(effects.get(raw_condition_id, 0)))
			if before <= 0 or recovery <= 0:
				continue
			character.conditions[condition_id] = maxi(0, before - recovery)
			changed_any = true

		if not changed_any:
			_add_item_to_inventory(shared_inventory, item_id, 1)
			continue

		var side_effects: Dictionary = definition.get("side_effects", {}) as Dictionary
		for raw_side_effect_id: Variant in side_effects.keys():
			var side_effect_id: String = String(raw_side_effect_id)
			if not character.conditions.has(side_effect_id):
				continue
			var side_effect_amount: int = maxi(0, int(side_effects.get(raw_side_effect_id, 0)))
			character.conditions[side_effect_id] = clampi(int(character.conditions.get(side_effect_id, 0)) + side_effect_amount, 0, 100)

		var display_name: String = String(definition.get("name", item_id))
		(result["messages"] as Array).append(
			"%s used %s according to their medical-care directive." % [character.display_name, display_name]
		)
		(result["resource_use"] as Array).append({
			"character_id": character.character_id,
			"name": character.display_name,
			"item_id": item_id,
			"quantity": 1,
			"reason": "medical",
			"before": severity,
			"directive": directive
		})


func _write_resource_use_journals(turn_number_value: int, result: Dictionary) -> void:
	var raw_uses: Array = result.get("resource_use", []) as Array
	if raw_uses.is_empty():
		return

	# Every autonomous decision belongs to the character first. The personal
	# journal explains why they acted rather than presenting the player's order as
	# if it were direct control.
	for raw_use in raw_uses:
		if not (raw_use is Dictionary):
			continue
		var use: Dictionary = raw_use as Dictionary
		var character_id: String = String(use.get("character_id", ""))
		var character: CharacterData = _find_party_character_by_id(character_id)
		if character == null:
			continue
		var item_id: String = String(use.get("item_id", ""))
		var item_definition: Dictionary = InventoryDefinitions.get_item(item_id) if InventoryDefinitions.item_exists(item_id) else {}
		var item_name: String = String(use.get("display_name", item_definition.get("name", item_id)))
		var reason: String = String(use.get("reason", ""))
		var before: int = clampi(int(use.get("before", 0)), 0, 100)
		var journal_title: String = "Ressources"
		var journal_category: String = "Ressources"
		var journal_text: String = ""

		match reason:
			"hunger":
				journal_title = "Manger"
				journal_text = _personal_food_use_text(before, item_name)
			"thirst":
				journal_title = "Boire"
				journal_text = _personal_drink_use_text(before, item_name)
			"medical":
				journal_title = "Me soigner"
				journal_category = "Santé"
				journal_text = _personal_medical_use_text(before, item_name)
			_:
				journal_text = "J'ai décidé d'utiliser %s." % item_name

		character.add_personal_journal_entry(
			turn_number_value,
			journal_title,
			journal_text,
			journal_category,
			"normal"
		)
		var indigestion_added: int = maxi(0, int(use.get("indigestion_added", 0)))
		if indigestion_added > 0:
			var quality_percent: int = roundi(clampf(float(use.get("food_quality", 1.0)), 0.0, 1.20) * 100.0)
			character.add_personal_journal_entry(
				turn_number_value,
				"Indigestion",
				"Ce que j'ai mangé est mal passé. La nourriture n'était pas très sûre (qualité ~%d%%) et j'ai maintenant mal au ventre." % quality_percent,
				"Santé",
				"normal"
			)

	# The expedition journal deliberately stays concise. It aggregates all uses
	# made during this phase and names the people involved instead of repeating
	# one entry per NPC.
	var item_groups: Dictionary = {}
	var medical_names: Array[String] = []
	var medical_item_counts: Dictionary = {}
	var indigestion_names: Array[String] = []
	var related_ids: Array[String] = []
	for raw_use in raw_uses:
		if not (raw_use is Dictionary):
			continue
		var use: Dictionary = raw_use as Dictionary
		var character_id: String = String(use.get("character_id", ""))
		var character_name: String = String(use.get("name", "Inconnu"))
		var item_id: String = String(use.get("item_id", ""))
		var quantity: int = maxi(1, int(use.get("quantity", 1)))
		var reason: String = String(use.get("reason", ""))
		if not character_id.is_empty() and not related_ids.has(character_id):
			related_ids.append(character_id)
		if int(use.get("indigestion_added", 0)) > 0 and not indigestion_names.has(character_name):
			indigestion_names.append(character_name)

		if reason == "medical":
			if not medical_names.has(character_name):
				medical_names.append(character_name)
			medical_item_counts[item_id] = int(medical_item_counts.get(item_id, 0)) + quantity
			continue

		var display_name: String = String(use.get("display_name", ""))
		var group_key: String = "%s|%s" % [item_id, display_name]
		if not item_groups.has(group_key):
			item_groups[group_key] = {"quantity": 0, "names": [], "item_id": item_id, "display_name": display_name}
		var group: Dictionary = item_groups[group_key] as Dictionary
		group["quantity"] = int(group.get("quantity", 0)) + quantity
		var names: Array = group.get("names", []) as Array
		if not names.has(character_name):
			names.append(character_name)
		group["names"] = names
		item_groups[group_key] = group

	var summary_lines: Array[String] = []
	for raw_group_key in item_groups.keys():
		var group: Dictionary = item_groups[raw_group_key] as Dictionary
		var item_id: String = String(group.get("item_id", ""))
		var quantity: int = int(group.get("quantity", 0))
		if quantity <= 0:
			continue
		var definition: Dictionary = InventoryDefinitions.get_item(item_id) if InventoryDefinitions.item_exists(item_id) else {}
		var item_name: String = String(group.get("display_name", ""))
		if item_name.is_empty():
			item_name = String(definition.get("name", item_id))
		var names: Array = group.get("names", []) as Array
		summary_lines.append(
			"%d × %s (%s)" % [
				quantity,
				item_name,
				", ".join(PackedStringArray(_string_array_from_variant(names)))
			]
		)

	if not medical_names.is_empty():
		var medical_details: Array[String] = []
		for raw_item_id in medical_item_counts.keys():
			var item_id: String = String(raw_item_id)
			var quantity: int = int(medical_item_counts[raw_item_id])
			var definition: Dictionary = InventoryDefinitions.get_item(item_id) if InventoryDefinitions.item_exists(item_id) else {}
			var item_name: String = String(definition.get("name", item_id))
			medical_details.append("%s x%d" % [item_name, quantity])
		var care_count: int = 0
		for raw_quantity in medical_item_counts.values():
			care_count += int(raw_quantity)
		var detail_suffix: String = ""
		if not medical_details.is_empty():
			detail_suffix = " : %s" % ", ".join(PackedStringArray(medical_details))
		summary_lines.append(
			"%d soin%s utilisé%s (%s)%s" % [
				care_count,
				"s" if care_count > 1 else "",
				"s" if care_count > 1 else "",
				", ".join(PackedStringArray(medical_names)),
				detail_suffix
			]
		)

	if not indigestion_names.is_empty():
		summary_lines.append("Indigestion après un repas : %s" % ", ".join(PackedStringArray(indigestion_names)))

	if summary_lines.is_empty():
		return
	add_expedition_journal_entry(
		turn_number_value,
		"Ressources utilisées",
		"\n".join(PackedStringArray(summary_lines)),
		"Ressources",
		"normal",
		related_ids
	)


func _find_party_character_by_id(character_id: String) -> CharacterData:
	if character_id.is_empty():
		return null
	for character in party:
		if character != null and character.character_id == character_id:
			return character
	return null


func _personal_food_use_text(need: int, item_name: String) -> String:
	if need >= 90:
		return "J'avais une faim terrible. Je ne pouvais plus attendre, alors j'ai mangé %s." % item_name
	if need >= 75:
		return "J'avais très faim. J'ai décidé de manger %s avant de trop m'affaiblir." % item_name
	if need >= 50:
		return "La faim commençait à vraiment se faire sentir. J'ai mangé %s." % item_name
	return "J'avais un petit creux. Les réserves le permettaient, alors j'ai mangé %s." % item_name


func _personal_drink_use_text(need: int, item_name: String) -> String:
	if need >= 90:
		return "J'avais la bouche complètement sèche. J'ai bu %s sans attendre davantage." % item_name
	if need >= 75:
		return "J'avais terriblement soif. J'ai décidé de boire %s." % item_name
	if need >= 50:
		return "La soif devenait difficile à ignorer. J'ai bu %s." % item_name
	return "J'avais soif. Les réserves étaient suffisantes, alors j'ai bu %s." % item_name


func _personal_medical_use_text(severity: int, item_name: String) -> String:
	if severity >= 90:
		return "Mon état devenait critique. J'ai utilisé %s avant que cela ne tourne mal." % item_name
	if severity >= 75:
		return "Je n'allais vraiment pas bien. J'ai décidé d'utiliser %s." % item_name
	if severity >= 50:
		return "Mon état commençait à m'inquiéter. J'ai utilisé %s pour éviter que cela empire." % item_name
	return "Ce n'était pas encore grave, mais j'ai préféré utiliser %s pendant que nous en avions." % item_name


func _string_array_from_variant(values: Array) -> Array[String]:
	var result: Array[String] = []
	for raw_value in values:
		result.append(String(raw_value))
	return result


func _sort_need_candidate_desc(a: Dictionary, b: Dictionary) -> bool:
	var need_a: int = int(a.get("need", 0))
	var need_b: int = int(b.get("need", 0))
	if need_a != need_b:
		return need_a > need_b
	return int(a.get("health", 100)) < int(b.get("health", 100))


func _resource_use_trigger_threshold(
	directive: String,
	supply_coverage: float,
	medical: bool,
	character: CharacterData = null,
	condition_id: String = ""
) -> int:
	var base_trigger: int = 50
	if medical:
		match directive:
			"preventive": base_trigger = 25
			"emergency": base_trigger = 75
			_: base_trigger = 50
	else:
		match directive:
			"free": base_trigger = 25
			"conserve": base_trigger = 75
			_: base_trigger = 50

	# NPCs reason about the expedition reserve, not just their doctrine. Scarcity
	# pushes the threshold later; abundance lets even a conservative NPC relax a
	# little. With very large stocks, Conserve therefore acts around 60 instead of
	# rigidly waiting for 75.
	var stock_shift: int = 0
	if supply_coverage < 0.5:
		stock_shift = 35
	elif supply_coverage < 1.0:
		stock_shift = 25
	elif supply_coverage < 2.0:
		stock_shift = 10
	elif supply_coverage >= 5.0:
		stock_shift = -15
	elif supply_coverage >= 3.0:
		stock_shift = -10
	elif supply_coverage >= 2.0:
		stock_shift = -5

	# Traits bend a directive instead of replacing it. A character with a big
	# appetite may eat a little earlier, but severe scarcity can still make them
	# wait. The same hook can later be reused for medicine and ammunition traits.
	var trait_shift: int = 0
	if character != null and not condition_id.is_empty():
		for trait_id in character.traits:
			var trait_data: Dictionary = CharacterDefinitions.TRAITS.get(trait_id, {})
			var modifiers: Dictionary = trait_data.get("resource_use_threshold_modifiers", {})
			trait_shift += int(modifiers.get(condition_id, 0))

	return clampi(base_trigger + stock_shift + trait_shift, 10, 95)


func _get_condition_supply_coverage(condition_id: String) -> float:
	var standard_recovery: float = 50.0 if condition_id == "thirst" else 40.0
	var equivalent_uses: float = 0.0
	for entry in shared_inventory:
		var recovery: int = _condition_recovery_for_entry(entry, condition_id)
		if recovery <= 0:
			continue
		var quantity: int = maxi(0, int(entry.get("quantity", 0)))
		equivalent_uses += float(quantity) * float(recovery) / standard_recovery
	if equivalent_uses <= 0.0:
		return 0.0
	return equivalent_uses / float(maxi(1, party.size()))


func _get_medical_supply_coverage() -> float:
	var medical_uses: float = 0.0
	for entry in shared_inventory:
		var item_id: String = String(entry.get("item_id", ""))
		if not InventoryDefinitions.item_exists(item_id):
			continue
		var definition: Dictionary = InventoryDefinitions.get_item(item_id)
		if String(definition.get("category", "")) != "medical":
			continue
		var effects: Dictionary = definition.get("consume_effects", {}) as Dictionary
		if effects.is_empty():
			continue
		var quantity: int = maxi(0, int(entry.get("quantity", 0)))
		var item_weight: float = 1.0
		if item_id == "medical_kit":
			item_weight = 2.0
		medical_uses += float(quantity) * item_weight
	if medical_uses <= 0.0:
		return 0.0
	return medical_uses / float(maxi(1, party.size()))


func _condition_recovery_for_entry(entry: Dictionary, condition_id: String) -> int:
	var item_id: String = String(entry.get("item_id", ""))
	if not InventoryDefinitions.item_exists(item_id):
		return 0
	if condition_id == "hunger" and InventoryDefinitions.has_food_profile(item_id):
		return _food_entry_hunger_recovery(entry)
	var definition: Dictionary = InventoryDefinitions.get_item(item_id)
	var effects: Dictionary = definition.get("consume_effects", {}) as Dictionary
	return maxi(0, int(effects.get(condition_id, 0)))


func _choose_condition_consumable(condition_id: String, current_need: int) -> Dictionary:
	var best_choice: Dictionary = {}
	var best_score: float = 1000000.0
	var evaluated_ids: Array[String] = []
	for raw_entry in shared_inventory:
		var item_id: String = String(raw_entry.get("item_id", ""))
		if item_id.is_empty() or evaluated_ids.has(item_id):
			continue
		evaluated_ids.append(item_id)
		var entry: Dictionary = _get_oldest_item_batch(shared_inventory, item_id)
		if entry.is_empty() or maxi(0, int(entry.get("quantity", 0))) <= 0:
			continue
		if not InventoryDefinitions.item_exists(item_id):
			continue
		var recovery: int = _condition_recovery_for_entry(entry, condition_id)
		if recovery <= 0:
			continue

		# NPCs prefer a portion that fits their need, but for food they also care
		# about safety and freshness. Older food is slightly preferred when it is
		# still safe enough, so perishables tend to be used before long-life rations.
		var score: float = 0.0
		if recovery >= current_need:
			score = float(recovery - current_need)
		else:
			score = 35.0 + float(current_need - recovery)
		if condition_id == "hunger" and InventoryDefinitions.has_food_profile(item_id):
			var quality: float = _food_entry_quality(entry)
			var risk: float = _food_entry_indigestion_risk(entry)
			var spoil_phases: int = InventoryDefinitions.get_food_spoil_phases(item_id)
			var age_phases: int = maxi(0, int(entry.get("age_phases", 0)))
			score += risk * 32.0
			score += maxf(0.0, 0.70 - quality) * 10.0
			if spoil_phases > 0:
				score -= minf(5.0, float(age_phases) / float(spoil_phases) * 5.0)
		if score < best_score:
			best_score = score
			best_choice = {"item_id": item_id, "recovery": recovery}
	return best_choice


func _get_oldest_item_batch(entries: Array[Dictionary], item_id: String) -> Dictionary:
	var best: Dictionary = {}
	var best_age: int = -1
	for entry in entries:
		if String(entry.get("item_id", "")) != item_id:
			continue
		if maxi(0, int(entry.get("quantity", 0))) <= 0:
			continue
		var age_phases: int = maxi(0, int(entry.get("age_phases", 0)))
		if best.is_empty() or age_phases > best_age:
			best = entry.duplicate(true)
			best_age = age_phases
	return best


func _restore_inventory_batch(entries: Array[Dictionary], entry: Dictionary) -> void:
	var item_id: String = String(entry.get("item_id", ""))
	var quantity: int = maxi(0, int(entry.get("quantity", 0)))
	if item_id.is_empty() or quantity <= 0:
		return
	var metadata: Dictionary = {}
	if entry.has("age_phases"):
		metadata["age_phases"] = int(entry.get("age_phases", 0))
	if entry.has("batch_quality"):
		metadata["batch_quality"] = float(entry.get("batch_quality", 1.0))
	if entry.has("spoil_phases_override"):
		metadata["spoil_phases_override"] = int(entry.get("spoil_phases_override", 0))
	if entry.has("meal_origin"):
		metadata["meal_origin"] = String(entry.get("meal_origin", ""))
	_add_item_to_inventory(entries, item_id, quantity, metadata)


func _food_entry_is_spoiled(entry: Dictionary) -> bool:
	var spoil_phases: int = _food_entry_spoil_phases(entry)
	if spoil_phases <= 0:
		return false
	return maxi(0, int(entry.get("age_phases", 0))) >= spoil_phases


func _food_display_name_for_entry(entry: Dictionary) -> String:
	var item_id: String = String(entry.get("item_id", ""))
	if not InventoryDefinitions.item_exists(item_id):
		return item_id
	var definition: Dictionary = InventoryDefinitions.get_item(item_id)
	if InventoryDefinitions.is_prepared_portion(item_id):
		var quality_label: String = InventoryDefinitions.get_portion_quality_label(
			_food_entry_quality(entry), _food_entry_is_spoiled(entry)
		)
		return "Portion (%s)" % quality_label
	return String(definition.get("name", item_id))


func _apply_food_indigestion_risk(
	character: CharacterData,
	food_entry: Dictionary,
	turn_number_value: int,
	member_index: int
) -> int:
	if character == null:
		return 0
	var item_id: String = String(food_entry.get("item_id", ""))
	if not InventoryDefinitions.has_food_profile(item_id):
		return 0
	var risk: float = _food_entry_indigestion_risk(food_entry)
	if risk <= 0.0:
		return 0
	var rng: RandomNumberGenerator = RandomNumberGenerator.new()
	var identity_hash: int = int(character.character_id.hash()) if not character.character_id.is_empty() else member_index * 1297
	rng.seed = abs(turn_number_value * 2147483 + identity_hash + int(item_id.hash()))
	if rng.randf() > risk:
		return 0
	var quality: float = _food_entry_quality(food_entry)
	var severity: int = clampi(18 + roundi((1.0 - quality) * 38.0) + (8 if InventoryDefinitions.is_raw_meat(item_id) else 0), 15, 65)
	character.conditions["indigestion"] = clampi(
		int(character.conditions.get("indigestion", 0)) + severity, 0, 100
	)
	if int(character.conditions.get("indigestion", 0)) >= 65 and int(character.conditions.get("disease", 0)) < 40:
		character.illness_id = "food_poisoning"
		character.conditions["disease"] = maxi(int(character.conditions.get("disease", 0)), 24)
	character.conditions["pain"] = clampi(
		int(character.conditions.get("pain", 0)) + maxi(2, int(floor(float(severity) / 6.0))), 0, 100
	)
	return severity


func _get_character_medical_severity(character: CharacterData) -> int:
	if character == null:
		return 0
	var severity: int = 0
	for condition_id in ["pain", "bleeding", "infection", "disease", "indigestion"]:
		severity = maxi(severity, clampi(int(character.conditions.get(condition_id, 0)), 0, 100))
	# Very low life is itself an emergency even if temporary condition values are
	# deceptively modest.
	if character.health <= 25:
		severity = maxi(severity, 90)
	elif character.health <= 50:
		severity = maxi(severity, 65)
	return severity


func _choose_medical_consumable(character: CharacterData) -> String:
	if character == null:
		return ""
	var best_item_id: String = ""
	var best_score: float = 0.0
	for entry in shared_inventory:
		if maxi(0, int(entry.get("quantity", 0))) <= 0:
			continue
		var item_id: String = String(entry.get("item_id", ""))
		if not InventoryDefinitions.item_exists(item_id):
			continue
		var definition: Dictionary = InventoryDefinitions.get_item(item_id)
		if String(definition.get("category", "")) != "medical":
			continue
		var effects: Dictionary = definition.get("consume_effects", {}) as Dictionary
		if effects.is_empty():
			continue

		var score: float = 0.0
		for raw_condition_id in effects.keys():
			var condition_id: String = String(raw_condition_id)
			var before: int = maxi(0, int(character.conditions.get(condition_id, 0)))
			var recovery: int = maxi(0, int(effects.get(raw_condition_id, 0)))
			var useful: int = mini(before, recovery)
			var weight: float = 1.0
			if condition_id == "bleeding":
				weight = 2.0
			elif condition_id == "infection":
				weight = 1.5
			elif condition_id == "disease":
				weight = 1.3
			score += float(useful) * weight

		# Full kits are deliberately not spent on tiny problems when a cheaper
		# treatment can do enough. Severe bleeding/infection naturally outweighs
		# this reservation because its useful recovery score becomes much larger.
		if item_id == "medical_kit":
			score -= 8.0
		if score > best_score:
			best_score = score
			best_item_id = item_id
	return best_item_id


func _get_assignment_fatigue_gain(assignment: String, was_hidden: bool, current_resource_id: String, character: CharacterData = null) -> int:
	var base_gain: int = NPC_FATIGUE_RESOURCE_DEFAULT_PER_PHASE
	if was_hidden:
		base_gain = NPC_FATIGUE_HIDE_PER_PHASE
	elif assignment.is_empty():
		base_gain = NPC_FATIGUE_IDLE_PER_PHASE
	elif assignment == "care_rest":
		# Care & Rest already applied its recovery during task resolution.
		return 0
	elif assignment == "cook":
		base_gain = NPC_FATIGUE_COOK_PER_PHASE
	elif assignment == "craft":
		base_gain = NPC_FATIGUE_CRAFT_PER_PHASE
	elif assignment == "guard":
		base_gain = NPC_FATIGUE_AMBUSH_PER_PHASE if get_task_mode("guard") == "ambush" else NPC_FATIGUE_GUARD_PER_PHASE
	elif assignment == "scout":
		base_gain = NPC_FATIGUE_SCAVENGE_PER_PHASE if get_task_mode("scout") == "scavenge" else NPC_FATIGUE_SCOUT_PER_PHASE
	elif assignment == "fish":
		base_gain = 8
	elif assignment == "build":
		base_gain = NPC_FATIGUE_BUILD_PER_PHASE
	elif assignment == "resource_gather":
		base_gain = _get_resource_work_fatigue(current_resource_id)

	# Endurance-oriented traits do not magically improve every task score: they
	# instead make sustained physical work less exhausting. This becomes more
	# valuable over several phases than a one-off flat skill bonus.
	if character != null and character.has_tag("physical_endurance"):
		var strenuous: bool = assignment in ["craft", "scout", "fish", "build", "resource_gather"]
		if assignment == "guard" and get_task_mode("guard") == "ambush":
			strenuous = true
		if strenuous:
			base_gain = maxi(1, roundi(float(base_gain) * 0.80))
	return base_gain


func _get_resource_work_fatigue(resource_id: String) -> int:
	# Dedicated extraction is deliberately more tiring than casual scavenging.
	# The effort mirrors the action shown on the contextual task card.
	match resource_id:
		"wood":
			return 11 # Chop Wood
		"stone", "iron":
			return 12 # Mine
		"rodents":
			return 10 # Hunt
		"scrap":
			return 9 # Salvage
		"clay":
			return 10 # Dig Clay
		"charcoal":
			return 8 # Gather Charcoal
		"spring":
			return 6 # Collect Water
		"black_pocket", "voilard", "broutemousse", "mushrooms", "medicinal_plants", "lianas", "edible_roots", "rondes", "insects":
			return 7 # Harvest / Gather
		_:
			return NPC_FATIGUE_RESOURCE_DEFAULT_PER_PHASE


# -----------------------------------------------------------------------------
# Persistent tile dangers that damage expedition inventory
# -----------------------------------------------------------------------------

func resolve_environmental_inventory_hazards(turn_number_value: int, terrain_id: String, location_key: String) -> Dictionary:
	var result: Dictionary = {
		"messages": [],
		"losses": []
	}
	var safe_location: String = location_key if not location_key.is_empty() else current_ground_location_key
	if safe_location != persistent_danger_location_key:
		persistent_danger_location_key = safe_location
		persistent_danger_exposure.clear()

	var effects: Array[Dictionary] = TerrainDefinitions.get_persistent_danger_effects(terrain_id)
	var active_keys: Array[String] = []
	for effect in effects:
		var danger_key: String = String(effect.get("danger_key", ""))
		if not danger_key.is_empty():
			active_keys.append(danger_key)

	# A threat no longer present on this terrain stops accumulating exposure.
	for raw_key in persistent_danger_exposure.keys().duplicate():
		var stored_key: String = String(raw_key)
		if not active_keys.has(stored_key):
			persistent_danger_exposure.erase(stored_key)

	for effect in effects:
		var danger_key: String = String(effect.get("danger_key", ""))
		if danger_key.is_empty():
			continue

		var exposure: int = int(persistent_danger_exposure.get(danger_key, 0)) + 1
		persistent_danger_exposure[danger_key] = exposure
		var minimum_exposure: int = maxi(1, int(effect.get("min_exposure", 1)))
		if exposure < minimum_exposure:
			continue

		var chance: float = float(effect.get("base_chance", 0.0))
		chance += float(maxi(0, exposure - minimum_exposure)) * float(effect.get("chance_step", 0.0))
		chance = minf(chance, float(effect.get("max_chance", chance)))

		var rng := RandomNumberGenerator.new()
		var seed_value: int = int(turn_number_value * 104729 + safe_location.hash() * 37 + danger_key.hash() * 101)
		rng.seed = abs(seed_value)
		if rng.randf() > chance:
			continue

		var hazard_tag: String = String(effect.get("hazard_tag", ""))
		var include_personal: bool = bool(effect.get("include_personal", false))
		var min_loss: int = maxi(1, int(effect.get("min_loss", 1)))
		var max_loss: int = maxi(min_loss, int(effect.get("max_loss", min_loss)))
		# Prolonged exposure gradually unlocks the upper end of the loss range.
		var exposure_bonus: int = int(float(maxi(0, exposure - minimum_exposure)) / 2.0)
		var allowed_max: int = mini(max_loss, min_loss + exposure_bonus)
		var requested_loss: int = rng.randi_range(min_loss, allowed_max)
		var event_losses: Array[Dictionary] = []
		for _loss_index in range(requested_loss):
			var removed: Dictionary = _remove_random_hazard_tagged_unit(hazard_tag, include_personal, rng)
			if removed.is_empty():
				break
			event_losses.append(removed)

		if event_losses.is_empty():
			continue

		var danger_name: String = String(effect.get("name", danger_key))
		var loss_text: String = _format_hazard_loss_list(event_losses)
		var journal_text: String = ""
		if danger_key == "danger.saw_winged_locusts":
			journal_text = "%s ont atteint les réserves. Pertes : %s." % [danger_name, loss_text]
		elif danger_key == "danger.iron_eater":
			journal_text = "Le %s a rongé le matériel. Objets détruits : %s." % [danger_name, loss_text]
		else:
			journal_text = "%s a endommagé le chargement. Pertes : %s." % [danger_name, loss_text]

		add_expedition_journal_entry(
			turn_number_value,
			danger_name,
			journal_text,
			"Danger",
			"normal"
		)
		(result["messages"] as Array).append(journal_text)
		(result["losses"] as Array).append({
			"danger_key": danger_key,
			"danger_name": danger_name,
			"exposure": exposure,
			"items": event_losses
		})

	return result


func _remove_random_hazard_tagged_unit(hazard_tag: String, include_personal: bool, rng: RandomNumberGenerator) -> Dictionary:
	if hazard_tag.is_empty():
		return {}

	var candidates: Array[Dictionary] = []
	var total_units: int = 0
	for entry in shared_inventory:
		var item_id: String = String(entry.get("item_id", ""))
		var quantity: int = maxi(0, int(entry.get("quantity", 0)))
		if quantity <= 0 or not InventoryDefinitions.item_has_hazard_tag(item_id, hazard_tag):
			continue
		candidates.append({"source": "shared", "item_id": item_id, "quantity": quantity, "member_index": -1})
		total_units += quantity

	if include_personal:
		for member_index in range(party.size()):
			var character: CharacterData = party[member_index]
			if character == null:
				continue
			for entry in character.inventory:
				var item_id: String = String(entry.get("item_id", ""))
				var quantity: int = maxi(0, int(entry.get("quantity", 0)))
				if quantity <= 0 or not InventoryDefinitions.item_has_hazard_tag(item_id, hazard_tag):
					continue
				candidates.append({"source": "personal", "item_id": item_id, "quantity": quantity, "member_index": member_index})
				total_units += quantity

	if candidates.is_empty() or total_units <= 0:
		return {}

	var roll: int = rng.randi_range(1, total_units)
	var chosen: Dictionary = candidates[0]
	var running: int = 0
	for candidate in candidates:
		running += int(candidate.get("quantity", 0))
		if roll <= running:
			chosen = candidate
			break

	var chosen_item_id: String = String(chosen.get("item_id", ""))
	var member_index: int = int(chosen.get("member_index", -1))
	var removed_quantity: int = 0
	var owner_name: String = ""
	if String(chosen.get("source", "shared")) == "personal" and member_index >= 0 and member_index < party.size():
		removed_quantity = _remove_item_from_inventory(party[member_index].inventory, chosen_item_id, 1)
		owner_name = party[member_index].display_name
	else:
		removed_quantity = _remove_item_from_inventory(shared_inventory, chosen_item_id, 1)

	if removed_quantity <= 0:
		return {}
	return {
		"item_id": chosen_item_id,
		"quantity": removed_quantity,
		"owner_name": owner_name
	}


func _format_hazard_loss_list(losses: Array[Dictionary]) -> String:
	var grouped: Dictionary = {}
	for loss in losses:
		var item_id: String = String(loss.get("item_id", ""))
		if item_id.is_empty() or not InventoryDefinitions.item_exists(item_id):
			continue
		var owner_name: String = String(loss.get("owner_name", ""))
		var group_key: String = item_id + "|" + owner_name
		if not grouped.has(group_key):
			grouped[group_key] = {"item_id": item_id, "owner_name": owner_name, "quantity": 0}
		var grouped_entry: Dictionary = grouped[group_key]
		grouped_entry["quantity"] = int(grouped_entry.get("quantity", 0)) + int(loss.get("quantity", 0))
		grouped[group_key] = grouped_entry

	var parts: Array[String] = []
	for raw_key in grouped.keys():
		var grouped_entry: Dictionary = grouped[raw_key] as Dictionary
		var item_id: String = String(grouped_entry.get("item_id", ""))
		var definition: Dictionary = InventoryDefinitions.get_item(item_id)
		var display_name: String = String(definition.get("name", item_id))
		var quantity: int = int(grouped_entry.get("quantity", 0))
		var owner_name: String = String(grouped_entry.get("owner_name", ""))
		if owner_name.is_empty():
			parts.append("%s x%d" % [display_name, quantity])
		else:
			parts.append("%s x%d (%s)" % [display_name, quantity, owner_name])
	return ", ".join(PackedStringArray(parts))


func _drop_dead_npc_load(member_index: int, target_weight: float, turn_number_value: int) -> Dictionary:
	var result: Dictionary = {
		"target_weight": maxf(0.0, target_weight),
		"dropped_weight": 0.0,
		"dropped": {}
	}
	if member_index < 0 or member_index >= party.size():
		return result

	var character: CharacterData = party[member_index]
	var dropped_weight: float = 0.0
	var dropped_quantities: Dictionary = {}

	# Personal inventory is real equipment, so it always drops first and in full.
	for entry in character.inventory:
		var item_id: String = String(entry.get("item_id", ""))
		var quantity: int = maxi(0, int(entry.get("quantity", 0)))
		if item_id.is_empty() or quantity <= 0 or not InventoryDefinitions.item_exists(item_id):
			continue
		_add_item_to_inventory(ground_inventory, item_id, quantity)
		dropped_quantities[item_id] = int(dropped_quantities.get(item_id, 0)) + quantity
		var definition: Dictionary = InventoryDefinitions.get_item(item_id)
		dropped_weight += float(definition.get("unit_weight", 0.0)) * float(quantity)
	character.inventory.clear()

	# The rest of the dead character's conceptual pack is reconstructed from the
	# shared pool only. Items physically attached to surviving characters are never
	# stolen from them to complete the target weight.
	var remaining_weight: float = maxf(0.0, target_weight - dropped_weight)
	var rng := RandomNumberGenerator.new()
	var identity_hash: int = int(character.character_id.hash()) if not character.character_id.is_empty() else member_index * 7919
	rng.seed = abs(turn_number_value * 130363 + identity_hash + member_index * 1009)

	var safety: int = 0
	while remaining_weight > 0.01 and safety < 10000:
		safety += 1
		var candidates: Array[Dictionary] = []
		var candidate_units: int = 0
		for entry in shared_inventory:
			var item_id: String = String(entry.get("item_id", ""))
			var quantity: int = maxi(0, int(entry.get("quantity", 0)))
			if item_id.is_empty() or quantity <= 0 or not InventoryDefinitions.item_exists(item_id):
				continue
			var definition: Dictionary = InventoryDefinitions.get_item(item_id)
			var unit_weight: float = float(definition.get("unit_weight", 0.0))
			if unit_weight <= 0.0 or unit_weight > remaining_weight + 0.0001:
				continue
			candidates.append({"item_id": item_id, "quantity": quantity, "unit_weight": unit_weight})
			candidate_units += quantity

		if candidates.is_empty() or candidate_units <= 0:
			break

		# Pick a random physical unit, not a random item type, so stacks with more
		# objects naturally have a higher chance of being represented in the pack.
		var roll: int = rng.randi_range(1, candidate_units)
		var chosen: Dictionary = candidates[0]
		var running: int = 0
		for candidate in candidates:
			running += int(candidate.get("quantity", 0))
			if roll <= running:
				chosen = candidate
				break

		var chosen_item_id: String = String(chosen.get("item_id", ""))
		var chosen_weight: float = float(chosen.get("unit_weight", 0.0))
		if _transfer_item_batches(shared_inventory, ground_inventory, chosen_item_id, 1) <= 0:
			continue
		dropped_quantities[chosen_item_id] = int(dropped_quantities.get(chosen_item_id, 0)) + 1
		dropped_weight += chosen_weight
		remaining_weight = maxf(0.0, target_weight - dropped_weight)

	result["dropped_weight"] = dropped_weight
	result["dropped"] = dropped_quantities
	return result


# -----------------------------------------------------------------------------
# Expedition organisation / task assignments
# -----------------------------------------------------------------------------

func clear_task_assignments(preserve_modes: bool = false) -> void:
	task_assignments.clear()
	if not preserve_modes:
		task_modes = {"guard": "guard", "scout": "scavenge"}
	else:
		# Scout/Scavenge is a player-level direction. NPC autonomy decides WHO works
		# there, but it no longer silently changes WHAT the group is doing.
		if not ExpeditionTaskDefinitions.get_modes("guard").has(String(task_modes.get("guard", ""))):
			task_modes["guard"] = "guard"
		if not ExpeditionTaskDefinitions.get_modes("scout").has(String(task_modes.get("scout", ""))):
			task_modes["scout"] = "scavenge"
	expedition_hiding = false
	_ensure_task_assignment_keys()


func assign_party_member(index: int, task_id: String) -> bool:
	if index < 0 or index >= party.size():
		return false
	if expedition_hiding:
		return false
	if not ExpeditionTaskDefinitions.task_exists(task_id):
		return false

	_ensure_task_assignment_keys()
	var capacity := ExpeditionTaskDefinitions.get_capacity(task_id)
	var members: Array[int] = _typed_task_members(task_id)

	if members.has(index):
		return true
	if members.size() >= capacity:
		return false

	# A person can only perform one expedition task at a time.
	unassign_party_member(index)
	members = _typed_task_members(task_id)
	members.append(index)
	task_assignments[task_id] = members
	return true


func unassign_party_member(index: int) -> bool:
	if expedition_hiding:
		return false

	var changed := false
	_ensure_task_assignment_keys()

	for task_id in task_assignments.keys():
		var members: Array[int] = _typed_task_members(String(task_id))
		var position := members.find(index)
		if position != -1:
			members.remove_at(position)
			task_assignments[task_id] = members
			changed = true

	return changed


func get_member_assignment(index: int) -> String:
	_ensure_task_assignment_keys()
	for task_id in task_assignments.keys():
		var members: Array[int] = _typed_task_members(String(task_id))
		if members.has(index):
			return String(task_id)
	return ""


func get_task_members(task_id: String) -> Array[int]:
	_ensure_task_assignment_keys()
	return _typed_task_members(task_id)


func get_task_mode(task_id: String) -> String:
	var modes: Array[String] = ExpeditionTaskDefinitions.get_modes(task_id)
	if modes.is_empty():
		return ""
	var fallback_mode: String = "scavenge" if task_id == "scout" and modes.has("scavenge") else modes[0]
	var current := String(task_modes.get(task_id, fallback_mode))
	if not modes.has(current):
		# Old saves may still contain the former "fish" Scout mode. They migrate
		# safely to SCAVENGE instead of unexpectedly revealing resources.
		current = fallback_mode
		task_modes[task_id] = current
	return current


func set_task_mode(task_id: String, mode_id: String) -> bool:
	if expedition_hiding:
		return false
	var modes: Array[String] = ExpeditionTaskDefinitions.get_modes(task_id)
	if not modes.has(mode_id):
		return false
	task_modes[task_id] = mode_id
	return true


func get_crafting_recipes() -> Array[Dictionary]:
	return CRAFTING_DEFINITIONS.get_recipes()


func get_craft_recipe_id() -> String:
	if not CRAFTING_DEFINITIONS.recipe_exists(craft_recipe_id):
		craft_recipe_id = CRAFTING_DEFINITIONS.DEFAULT_RECIPE_ID
	return craft_recipe_id


func set_craft_recipe_id(recipe_id: String) -> bool:
	if expedition_hiding or not CRAFTING_DEFINITIONS.recipe_exists(recipe_id):
		return false
	craft_recipe_id = recipe_id
	return true


func get_craft_recipe_definition(recipe_id: String = "") -> Dictionary:
	var resolved_id: String = recipe_id if not recipe_id.is_empty() else get_craft_recipe_id()
	return CRAFTING_DEFINITIONS.get_recipe(resolved_id)


func get_craft_recipe_max_batches(recipe_id: String = "") -> int:
	var recipe: Dictionary = get_craft_recipe_definition(recipe_id)
	if recipe.is_empty():
		return 0
	var inputs: Dictionary = recipe.get("inputs", {}) as Dictionary
	if inputs.is_empty():
		return 0
	var max_batches: int = 999999
	for raw_item_id: Variant in inputs.keys():
		var item_id: String = String(raw_item_id)
		var required: int = maxi(1, int(inputs.get(raw_item_id, 1)))
		max_batches = mini(max_batches, int(floor(float(get_expedition_item_quantity(item_id)) / float(required))))
	return maxi(0, max_batches)


func get_craft_recipe_materials_text(recipe_id: String = "") -> String:
	var recipe: Dictionary = get_craft_recipe_definition(recipe_id)
	if recipe.is_empty():
		return "—"
	var parts: Array[String] = []
	var inputs: Dictionary = recipe.get("inputs", {}) as Dictionary
	for raw_item_id: Variant in inputs.keys():
		var item_id: String = String(raw_item_id)
		var required: int = maxi(1, int(inputs.get(raw_item_id, 1)))
		var available: int = get_expedition_item_quantity(item_id)
		var item_name: String = item_id
		if InventoryDefinitions.item_exists(item_id):
			item_name = String(InventoryDefinitions.get_item(item_id).get("name", item_id))
		parts.append("%s %d/%d" % [item_name, available, required])
	return " · ".join(PackedStringArray(parts))


func get_cooking_fuel_capacity() -> int:
	var total_heat: int = 0
	for raw_item_id: Variant in CRAFTING_DEFINITIONS.COOKING_FUELS.keys():
		var item_id: String = String(raw_item_id)
		var heat: int = maxi(0, int(CRAFTING_DEFINITIONS.COOKING_FUELS.get(raw_item_id, 0)))
		total_heat += get_expedition_item_quantity(item_id) * heat
	return total_heat


func set_expedition_hiding(active: bool) -> void:
	expedition_hiding = active


func set_day_phase_id(phase_id: String) -> void:
	if phase_id in ["morning", "afternoon", "evening", "night"]:
		current_day_phase_id = phase_id
	else:
		current_day_phase_id = "morning"


func clear_contextual_assignments() -> void:
	_ensure_task_assignment_keys()
	for task_id in ExpeditionTaskDefinitions.CONTEXTUAL_TASK_IDS:
		task_assignments[task_id] = []


func get_task_score(task_id: String) -> int:
	if not ExpeditionTaskDefinitions.task_exists(task_id):
		return 0
	var task := ExpeditionTaskDefinitions.get_task(task_id)
	if task_id in ["guard", "scout"]:
		task = ExpeditionTaskDefinitions.get_task_for_mode(task_id, get_task_mode(task_id))
	return get_task_score_for_definition(task)


func get_task_score_for_definition(task: Dictionary) -> int:
	var task_id: String = String(task.get("id", ""))
	var skills: Array = task.get("skills", [])
	var members: Array[int] = get_task_members(task_id)
	var terrain_id: String = ""
	var special_tile_id: String = ""
	if campaign_ref != null and campaign_ref.world != null:
		terrain_id = String(campaign_ref.world.get_current_terrain_id())
		special_tile_id = String(campaign_ref.world.get_current_special_tile_id())

	var total: float = 0.0
	for member_index in members:
		if member_index < 0 or member_index >= party.size():
			continue
		var character: CharacterData = party[member_index]
		var raw_skill: int = get_member_best_skill(member_index, skills)
		var efficiency: float = get_member_task_efficiency(member_index)
		var trait_multiplier: float = _get_task_trait_multiplier(member_index, task)
		var context_multiplier: float = CharacterContext.task_multiplier(character, task, terrain_id, special_tile_id)
		total += float(raw_skill) * efficiency * trait_multiplier * context_multiplier

	# Crafted expedition equipment has direct mechanical value rather than being
	# flavour-only inventory. Tools help Craft/Build; prepared spikes improve an
	# Ambush while they remain available to deploy.
	var kind: String = String(task.get("kind", ""))
	if kind in ["crafting", "building"] and get_expedition_item_quantity("tool_kit") > 0:
		total += float(mini(members.size(), get_expedition_item_quantity("tool_kit")) * 2)
	if kind == "ambush" and get_expedition_item_quantity("ambush_spikes") > 0:
		total += 3.0
	return roundi(total)


func _get_task_trait_multiplier(index: int, task: Dictionary) -> float:
	if index < 0 or index >= party.size():
		return 1.0
	var character: CharacterData = party[index]
	if character == null:
		return 1.0

	var task_id: String = String(task.get("id", ""))
	var kind: String = String(task.get("kind", ""))
	var resource_id: String = String(task.get("resource_id", ""))
	var modifier: float = 1.0

	# Most trait effects are data-driven. Adding a new personality/background
	# trait therefore does not require another branch in the task resolver.
	for trait_id in character.traits:
		var trait_data: Dictionary = CharacterDefinitions.TRAITS.get(trait_id, {})
		var task_id_modifiers: Dictionary = trait_data.get("task_id_modifiers", {})
		var kind_modifiers: Dictionary = trait_data.get("task_kind_modifiers", {})
		var resource_modifiers: Dictionary = trait_data.get("resource_task_modifiers", {})
		modifier += float(task_id_modifiers.get(task_id, 0.0))
		modifier += float(kind_modifiers.get(kind, 0.0))
		if not resource_id.is_empty():
			modifier += float(resource_modifiers.get(resource_id, 0.0))

		var phase_map: Dictionary = trait_data.get("phase_task_kind_modifiers", {})
		var phase_modifiers: Dictionary = phase_map.get(current_day_phase_id, {})
		modifier += float(phase_modifiers.get(kind, 0.0))

	# Existing sensory/sleep tags remain meaningful. They stack with the generic
	# data above and affect both Guard and Ambush.
	var watch_task: bool = task_id == "guard" or kind in ["security", "guard", "ambush"]
	if watch_task:
		if character.has_tag("night_vigilance_bonus"):
			modifier += 0.15 if current_day_phase_id in ["evening", "night"] else 0.05
		if character.has_tag("guard_awareness_bonus"):
			modifier += 0.10
		if character.has_tag("night_bonus") and current_day_phase_id == "night":
			modifier += 0.10
		if character.has_tag("guard_penalty"):
			modifier -= 0.30

	# Nocturnal characters are generally more alert at night and a little less
	# effective during the brightest phases, not only while standing guard.
	if character.has_tag("night_bonus"):
		if current_day_phase_id == "night" and not watch_task:
			modifier += 0.08
		elif current_day_phase_id in ["morning", "afternoon"]:
			modifier -= 0.08

	return clampf(modifier, 0.45, 1.60)


func get_member_best_skill(index: int, skill_ids: Array) -> int:
	if index < 0 or index >= party.size():
		return 0
	var character: CharacterData = party[index]
	var best_skill: int = 0
	for raw_skill_id in skill_ids:
		best_skill = maxi(best_skill, character.get_skill_level(String(raw_skill_id)))
	return best_skill


func get_member_effective_skill(index: int, skill_ids: Array) -> float:
	var raw_skill: int = get_member_best_skill(index, skill_ids)
	if raw_skill <= 0:
		return 0.0
	return float(raw_skill) * get_member_task_efficiency(index)


func get_member_task_efficiency(index: int) -> float:
	if index < 0 or index >= party.size():
		return TASK_EFFICIENCY_MINIMUM
	var character: CharacterData = party[index]
	if character == null:
		return TASK_EFFICIENCY_MINIMUM

	var total_penalty: float = 0.0
	for condition_id in TASK_PENALTIES.keys():
		var condition_value: int = clampi(int(character.conditions.get(String(condition_id), 0)), 0, 100)
		var tier: int = _condition_penalty_tier(condition_value)
		if tier < 0:
			continue
		var penalties: Array = TASK_PENALTIES.get(condition_id, [])
		if tier < penalties.size():
			total_penalty += float(penalties[tier])

	var efficiency: float = 1.0 - total_penalty
	if character.has_tag("day_penalty") and current_day_phase_id in ["morning", "afternoon"]:
		efficiency -= 0.10
	if character.has_tag("night_bonus") and current_day_phase_id == "night":
		efficiency += 0.10
	if character.is_slave and character.slave_treatment == "harsh":
		efficiency += 0.08
	return clampf(efficiency, TASK_EFFICIENCY_MINIMUM, 1.20)


func _condition_penalty_tier(value: int) -> int:
	if value >= 100:
		return 3
	if value >= 75:
		return 2
	if value >= 50:
		return 1
	if value >= 25:
		return 0
	return -1


func add_shared_item(item_id: String, quantity: int) -> bool:
	if quantity <= 0 or not InventoryDefinitions.item_exists(item_id):
		return false
	_add_item_to_inventory(shared_inventory, item_id, quantity)
	return true


func resolve_expedition_tasks(
	resource_id: String = "",
	turn_number_value: int = 0,
	terrain_id: String = "",
	neighbour_terrain_ids: Array[String] = [],
	tile_context: Dictionary = {}
) -> Dictionary:
	# Expedition task resolution. Cooking, crafting, scouting, gathering and
	# recovery are functional here; combat and full camp construction can plug
	# into the same assignment data as those systems come online.
	var result: Dictionary = {
		"hidden": expedition_hiding,
		"messages": [],
		"scout_bonus": 0,
		"gathered": {},
		"cooked": {},
		"crafted": {},
		"xp_gains": []
	}

	if expedition_hiding:
		(result["messages"] as Array).append("The expedition stayed hidden and performed no assignments this phase.")
		expedition_hiding = false
		return result

	_resolve_cooking(result, turn_number_value)
	_resolve_crafting(result, turn_number_value)
	_resolve_care_and_rest(result)
	_resolve_ambush_preparations(result, turn_number_value)
	_resolve_scouting(result, turn_number_value, terrain_id, neighbour_terrain_ids, tile_context)
	_resolve_fishing(result, turn_number_value, tile_context, get_task_members("fish"))
	_resolve_contextual_resource(result, resource_id)
	_award_expedition_action_xp(result, turn_number_value, resource_id, tile_context)
	return result


func _award_expedition_action_xp(
	result: Dictionary,
	turn_number_value: int,
	resource_id: String,
	tile_context: Dictionary
) -> void:
	# Field work gives only a little practice (2-5 XP per phase). Training in a
	# Bastion remains dramatically faster, especially once skill levels become
	# expensive. XP is only awarded for an action that was actually performed.
	# Pure resting and the still-placeholder Build assignment do not farm XP.

	# Cooking counts only when at least one portion was really prepared.
	var cooked: Dictionary = result.get("cooked", {})
	if not cooked.is_empty():
		_award_task_practice_xp(
			get_task_members("cook"),
			ExpeditionTaskDefinitions.get_task("cook"),
			turn_number_value,
			"cook",
			result
		)

	# Crafting gives field practice only when at least one real object was made.
	var crafted: Dictionary = result.get("crafted", {})
	if not crafted.is_empty():
		_award_task_practice_xp(
			get_task_members("craft"),
			ExpeditionTaskDefinitions.get_task("craft"),
			turn_number_value,
			"craft:%s" % get_craft_recipe_id(),
			result
		)

	# Guard/Ambush is real work even when nothing attacks during the phase.
	var guard_members: Array[int] = get_task_members("guard")
	if not guard_members.is_empty():
		var guard_mode: String = get_task_mode("guard")
		_award_task_practice_xp(
			guard_members,
			ExpeditionTaskDefinitions.get_task_for_mode("guard", guard_mode),
			turn_number_value,
			"guard:%s" % guard_mode,
			result
		)

	# Scout and Scavenge always provide field practice. Fishing is now a separate
	# contextual job and only exists mechanically on lake tiles.
	var scout_members: Array[int] = get_task_members("scout")
	if not scout_members.is_empty():
		var scout_mode: String = get_task_mode("scout")
		_award_task_practice_xp(
			scout_members,
			ExpeditionTaskDefinitions.get_task_for_mode("scout", scout_mode),
			turn_number_value,
			"scout:%s" % scout_mode,
			result
		)

	var fish_members: Array[int] = get_task_members("fish")
	if not fish_members.is_empty() and String(tile_context.get("special_tile_id", "")) == "lake":
		_award_task_practice_xp(
			fish_members,
			ExpeditionTaskDefinitions.get_fish_task(),
			turn_number_value,
			"fish",
			result
		)

	# Dedicated gathering trains the same skills that determine its yield, but
	# only if there is a valid resource action on the current tile.
	if not resource_id.is_empty():
		var resource_task: Dictionary = ExpeditionTaskDefinitions.get_resource_task(resource_id)
		var resource_members: Array[int] = get_task_members("resource_gather")
		if not resource_task.is_empty() and not resource_members.is_empty():
			_award_task_practice_xp(
				resource_members,
				resource_task,
				turn_number_value,
				"resource:%s" % resource_id,
				result
			)


func _award_task_practice_xp(
	members: Array[int],
	task: Dictionary,
	turn_number_value: int,
	action_salt: String,
	result: Dictionary
) -> void:
	var skill_ids: Array = task.get("skills", [])
	if skill_ids.is_empty():
		return

	for member_index: int in members:
		if member_index < 0 or member_index >= party.size():
			continue
		var character: CharacterData = party[member_index]
		if character == null:
			continue
		var skill_id: String = _get_practice_skill_id(character, skill_ids)
		if skill_id.is_empty():
			continue

		# Deterministic per turn/person/action so reloading the same phase cannot be
		# used to reroll a better practice gain.
		var rng := RandomNumberGenerator.new()
		rng.seed = absi(
			turn_number_value * 15485863
			+ (member_index + 1) * 32452843
			+ int(action_salt.hash())
			+ int(character.character_id.hash())
		)
		var xp_gain: int = rng.randi_range(2, 5)
		var level_before: int = character.get_skill_base_level(skill_id)
		var level_ups: Array[Dictionary] = character.add_skill_xp(skill_id, xp_gain)
		var level_after: int = character.get_skill_base_level(skill_id)

		var xp_entries: Array = result.get("xp_gains", [])
		xp_entries.append({
			"member_index": member_index,
			"character_id": character.character_id,
			"skill_id": skill_id,
			"xp": xp_gain,
			"level_before": level_before,
			"level_after": level_after
		})
		result["xp_gains"] = xp_entries

		# Routine XP stays quiet in the expedition journal. A real level-up is
		# important enough to surface there and in the phase report.
		if not level_ups.is_empty():
			var skill_name: String = CharacterDefinitions.skill_name(skill_id)
			var level_message: String = "%s progresse en %s : niveau %d (+%d XP de terrain)." % [
				character.display_name,
				skill_name,
				level_after,
				xp_gain
			]
			(result["messages"] as Array).append(level_message)
			add_expedition_journal_entry(
				turn_number_value,
				"Progression de %s" % character.display_name,
				level_message,
				"Compétences",
				"normal",
				[character.character_id]
			)


func _get_practice_skill_id(character: CharacterData, skill_ids: Array) -> String:
	var best_skill_id: String = ""
	var best_level: int = -1
	for raw_skill_id: Variant in skill_ids:
		var skill_id: String = String(raw_skill_id)
		if not CharacterDefinitions.skill_exists(skill_id):
			continue
		# Once a relevant skill is mastered, practice can naturally shift toward
		# another skill actually used by the same action instead of wasting XP.
		if character.get_skill_base_level(skill_id) >= CharacterDefinitions.MAX_SKILL_LEVEL:
			continue
		var level: int = character.get_skill_level(skill_id)
		if level > best_level:
			best_level = level
			best_skill_id = skill_id
	return best_skill_id


func _resolve_cooking(result: Dictionary, turn_number_value: int) -> void:
	var members: Array[int] = get_task_members("cook")
	if members.is_empty():
		return
	var fuel_capacity: int = get_cooking_fuel_capacity()
	if fuel_capacity <= 0:
		(result["messages"] as Array).append("Cuisine impossible : il faut du bois, du charbon ou un combustible de Ronde.")
		return
	var score: int = get_task_score("cook")
	var average_score: float = float(score) / float(maxi(1, members.size()))
	var cooking_quality: float = clampf(0.70 + average_score * 0.055, 0.60, 1.15)
	var capacity: int = maxi(1, members.size() + int(floor(float(score) / 5.0)))
	var has_cooking_pot: bool = get_expedition_item_quantity("clay_pot") > 0
	if has_cooking_pot:
		cooking_quality = minf(1.15, cooking_quality + 0.05)
		capacity += 1
	capacity = mini(capacity, fuel_capacity)
	var cooked_counts: Dictionary = {}
	var quality_total: float = 0.0
	var cooked_total: int = 0
	var rescued_total: int = 0
	var quality_counts: Dictionary = {}

	for _portion in range(capacity):
		var primary_choice: Dictionary = _find_cookable_food_batch()
		var primary_id: String = String(primary_choice.get("item_id", ""))
		if primary_id.is_empty():
			break

		var primary_batches: Array[Dictionary] = _extract_item_batches(shared_inventory, primary_id, 1)
		if primary_batches.is_empty():
			continue
		var primary_entry: Dictionary = primary_batches[0]
		var primary_quality: float = _food_entry_quality(primary_entry)

		# Whenever possible, a cook builds a real meal by pairing a protein with a
		# plant ingredient. This lets skill, seasoning and preparation matter more
		# than simply heating one item in isolation.
		var secondary_choice: Dictionary = _find_complementary_cookable_food_batch(primary_id)
		if not secondary_choice.is_empty():
			var secondary_id: String = String(secondary_choice.get("item_id", ""))
			var secondary_batches: Array[Dictionary] = _extract_item_batches(shared_inventory, secondary_id, 1)
			if not secondary_batches.is_empty():
				var secondary_entry: Dictionary = secondary_batches[0]
				var secondary_quality: float = _food_entry_quality(secondary_entry)
				var ingredient_quality: float = (primary_quality + secondary_quality) * 0.5
				var prepared_quality: float = _prepared_meal_quality(ingredient_quality, cooking_quality, true)
				var shelf_life: int = _prepared_meal_shelf_life(cooking_quality, true)
				_add_item_to_inventory(shared_inventory, "cooked_meal", 1, {
					"age_phases": 0,
					"batch_quality": prepared_quality,
					"spoil_phases_override": shelf_life,
					"meal_origin": _cooking_origin_label(primary_id, secondary_id)
				})
				cooked_counts["cooked_meal"] = int(cooked_counts.get("cooked_meal", 0)) + 1
				quality_total += prepared_quality
				cooked_total += 1
				var composed_quality_label: String = InventoryDefinitions.get_portion_quality_label(prepared_quality, false)
				quality_counts[composed_quality_label] = int(quality_counts.get(composed_quality_label, 0)) + 1
				if prepared_quality >= ingredient_quality + 0.18:
					rescued_total += 1
				continue

		# If no complementary ingredient exists, the cook still prepares the raw
		# food as its normal cooked variant. Skill can genuinely rescue mediocre
		# ingredients, but the improvement is smaller than for a composed meal.
		var cooked_item_id: String = InventoryDefinitions.get_cooked_result(primary_id)
		if cooked_item_id.is_empty() or not InventoryDefinitions.item_exists(cooked_item_id):
			_restore_inventory_batch(shared_inventory, primary_entry)
			continue
		var prepared_quality: float = _prepared_meal_quality(primary_quality, cooking_quality, false)
		var shelf_life: int = _prepared_meal_shelf_life(cooking_quality, false, InventoryDefinitions.get_food_spoil_phases(cooked_item_id))
		_add_item_to_inventory(shared_inventory, cooked_item_id, 1, {
			"age_phases": 0,
			"batch_quality": prepared_quality,
			"spoil_phases_override": shelf_life
		})
		cooked_counts[cooked_item_id] = int(cooked_counts.get(cooked_item_id, 0)) + 1
		quality_total += prepared_quality
		cooked_total += 1
		var single_quality_label: String = InventoryDefinitions.get_portion_quality_label(prepared_quality, false)
		quality_counts[single_quality_label] = int(quality_counts.get(single_quality_label, 0)) + 1
		if prepared_quality >= primary_quality + 0.18:
			rescued_total += 1

	if cooked_total <= 0:
		(result["messages"] as Array).append("Cuisine impossible : aucun ingrédient cru adapté n'est disponible.")
		return

	var fuel_used: Dictionary = _consume_cooking_fuel_for_portions(cooked_total)
	result["cooking_fuel_used"] = fuel_used.duplicate(true)
	result["cooked"] = cooked_counts.duplicate(true)
	var quality_parts: Array[String] = []
	for quality_label in ["excellente", "bonne", "correcte", "médiocre", "mauvaise", "gâtée"]:
		var count: int = int(quality_counts.get(quality_label, 0))
		if count <= 0:
			continue
		var label_for_count: String = quality_label + ("s" if count > 1 else "")
		quality_parts.append("%d portion%s %s" % [count, "s" if count > 1 else "", label_for_count])
	var average_quality: int = roundi((quality_total / float(cooked_total)) * 100.0)
	var journal_text: String = ", ".join(PackedStringArray(quality_parts)) + "."
	var fuel_parts: Array[String] = []
	for raw_fuel_id: Variant in fuel_used.keys():
		var fuel_id: String = String(raw_fuel_id)
		var fuel_quantity: int = int(fuel_used.get(raw_fuel_id, 0))
		if fuel_quantity <= 0:
			continue
		var fuel_name: String = String(InventoryDefinitions.get_item(fuel_id).get("name", fuel_id)).to_lower()
		fuel_parts.append("%d %s" % [fuel_quantity, fuel_name])
	if not fuel_parts.is_empty():
		journal_text += " Combustible utilisé : %s." % ", ".join(PackedStringArray(fuel_parts))
	if has_cooking_pot:
		journal_text += " Le pot de cuisson a amélioré la préparation."
	if rescued_total > 0:
		journal_text += " %d portion(s) ont été nettement améliorées malgré des ingrédients médiocres." % rescued_total
	add_expedition_journal_entry(turn_number_value, "Cuisine de l'expédition", journal_text, "Ressources", "normal")
	(result["messages"] as Array).append("Cooking prepared %d portion(s) at roughly %d%% quality." % [cooked_total, average_quality])


func _consume_cooking_fuel_for_portions(portion_count: int) -> Dictionary:
	var result: Dictionary = {}
	if portion_count <= 0:
		return result

	# Brute-force the tiny set of fuel types to avoid wasting a whole high-value
	# briquette when one piece of wood would have been enough.
	var fuel_ids: Array[String] = ["wood", "charcoal", "rondes", "ronde_fuel"]
	var limits: Array[int] = []
	for fuel_id: String in fuel_ids:
		limits.append(mini(get_expedition_item_quantity(fuel_id), portion_count + 1))
	var best_counts: Array[int] = []
	var best_waste: int = 999999
	var best_units: int = 999999
	for wood_count: int in range(limits[0] + 1):
		for charcoal_count: int in range(limits[1] + 1):
			for rondes_count: int in range(limits[2] + 1):
				for briquette_count: int in range(limits[3] + 1):
					var counts: Array[int] = [wood_count, charcoal_count, rondes_count, briquette_count]
					var heat: int = 0
					var units: int = 0
					for i: int in range(fuel_ids.size()):
						heat += counts[i] * int(CRAFTING_DEFINITIONS.COOKING_FUELS.get(fuel_ids[i], 0))
						units += counts[i]
					if heat < portion_count:
						continue
					var waste: int = heat - portion_count
					if waste < best_waste or (waste == best_waste and units < best_units):
						best_waste = waste
						best_units = units
						best_counts.clear()
						for count_value: int in counts:
							best_counts.append(count_value)

	if best_counts.is_empty():
		return result
	for i: int in range(fuel_ids.size()):
		var amount: int = best_counts[i]
		if amount <= 0:
			continue
		var removed: int = remove_expedition_item(fuel_ids[i], amount)
		if removed > 0:
			result[fuel_ids[i]] = removed
	return result


func _resolve_crafting(result: Dictionary, turn_number_value: int) -> void:
	if campaign_ref != null:
		campaign_ref.autonomy.resolve_crafting(result, turn_number_value)
		return
	var members: Array[int] = get_task_members("craft")
	if members.is_empty():
		return
	var recipe: Dictionary = get_craft_recipe_definition()
	if recipe.is_empty():
		return
	var recipe_name: String = String(recipe.get("name", get_craft_recipe_id()))
	var material_batches: int = get_craft_recipe_max_batches()
	if material_batches <= 0:
		(result["messages"] as Array).append("Fabrication impossible (%s) : matières premières insuffisantes." % recipe_name)
		return

	var score: int = get_task_score("craft")
	var work_required: int = maxi(1, int(recipe.get("work_required", 5)))
	var work_points: int = members.size() * 3 + maxi(0, score)
	var work_batches: int = maxi(1, int(floor(float(work_points) / float(work_required))))
	# More workers primarily create more throughput; exceptional skill can add one
	# extra batch, but crafting never explodes into mass production in one phase.
	work_batches = mini(work_batches, members.size() + 1)
	var batches: int = mini(material_batches, work_batches)
	if batches <= 0:
		return

	var inputs: Dictionary = recipe.get("inputs", {}) as Dictionary
	for raw_item_id: Variant in inputs.keys():
		var item_id: String = String(raw_item_id)
		var quantity: int = maxi(1, int(inputs.get(raw_item_id, 1))) * batches
		remove_expedition_item(item_id, quantity)

	var crafted: Dictionary = result.get("crafted", {}) as Dictionary
	var outputs: Dictionary = recipe.get("outputs", {}) as Dictionary
	var output_parts: Array[String] = []
	for raw_output_id: Variant in outputs.keys():
		var output_id: String = String(raw_output_id)
		var output_quantity: int = maxi(1, int(outputs.get(raw_output_id, 1))) * batches
		add_shared_item(output_id, output_quantity)
		crafted[output_id] = int(crafted.get(output_id, 0)) + output_quantity
		var output_name: String = String(InventoryDefinitions.get_item(output_id).get("name", output_id))
		output_parts.append("%d %s" % [output_quantity, output_name])
	result["crafted"] = crafted

	var text: String = "%d lot(s) de %s fabriqué(s) : %s." % [batches, recipe_name, ", ".join(PackedStringArray(output_parts))]
	(result["messages"] as Array).append(text)
	add_expedition_journal_entry(turn_number_value, "Fabrication", text, "Artisanat", "normal")


func _resolve_ambush_preparations(result: Dictionary, turn_number_value: int) -> void:
	if campaign_ref != null:
		return # Spikes are spent at actual contact, not on every quiet phase.
	var members: Array[int] = get_task_members("guard")
	if members.is_empty() or get_task_mode("guard") != "ambush":
		return
	if get_expedition_item_quantity("ambush_spikes") <= 0:
		return
	if remove_expedition_item("ambush_spikes", 1) <= 0:
		return
	(result["messages"] as Array).append("Les guetteurs ont déployé un jeu de pieux d'embuscade (+3 préparation).")
	add_expedition_journal_entry(turn_number_value, "Préparation d'embuscade", "Un jeu de pieux préparés a été installé autour du passage choisi.", "Sécurité", "normal")


func _cooking_origin_label(primary_item_id: String, secondary_item_id: String = "") -> String:
	var parts: Array[String] = []
	for item_id in [primary_item_id, secondary_item_id]:
		if item_id.is_empty() or not InventoryDefinitions.item_exists(item_id):
			continue
		var definition: Dictionary = InventoryDefinitions.get_item(item_id)
		var label: String = String(definition.get("name", item_id)).to_lower()
		label = label.replace(" crus", "").replace(" crues", "")
		if not parts.has(label):
			parts.append(label)
	return " + ".join(PackedStringArray(parts))


func _prepared_meal_quality(ingredient_quality: float, cooking_quality: float, composed_meal: bool) -> float:
	var ingredient_weight: float = 0.30 if composed_meal else 0.40
	var cook_weight: float = 0.70 if composed_meal else 0.60
	var variety_bonus: float = 0.05 if composed_meal else 0.0
	var result: float = ingredient_quality * ingredient_weight + cooking_quality * cook_weight + variety_bonus
	# Even a master cook cannot turn something completely rotten into perfection,
	# but mediocre or just-spoiled ingredients can absolutely become a good meal.
	if ingredient_quality <= 0.18:
		result = minf(result, 0.72)
	elif ingredient_quality <= 0.30:
		result = minf(result, 0.95)
	return clampf(result, 0.20, 1.15)


func _prepared_meal_shelf_life(cooking_quality: float, composed_meal: bool, base_spoil: int = 8) -> int:
	if composed_meal:
		# Four phases = one day. A competent cook produces roughly two days of
		# keeping time; a very good cook can reach three days.
		var mastery: float = inverse_lerp(0.60, 1.15, clampf(cooking_quality, 0.60, 1.15))
		return clampi(roundi(8.0 + mastery * 4.0), 8, 12)
	var preservation_bonus: int = roundi(inverse_lerp(0.60, 1.15, clampf(cooking_quality, 0.60, 1.15)) * 3.0)
	return maxi(4, base_spoil + preservation_bonus)


func _find_cookable_food_batch() -> Dictionary:
	var best: Dictionary = {}
	var best_priority: float = -1000000.0
	for entry in shared_inventory:
		var quantity: int = maxi(0, int(entry.get("quantity", 0)))
		if quantity <= 0:
			continue
		var item_id: String = String(entry.get("item_id", ""))
		var cooked_result: String = InventoryDefinitions.get_cooked_result(item_id)
		if cooked_result.is_empty():
			continue
		var quality: float = _food_entry_quality(entry)
		var spoil_phases: int = maxi(1, _food_entry_spoil_phases(entry))
		var age_phases: int = maxi(0, int(entry.get("age_phases", 0)))
		var age_ratio: float = float(age_phases) / float(spoil_phases)
		# Cook the food closest to spoiling first. Degraded ingredients are not
		# discarded automatically because a strong cook may still rescue them.
		var priority: float = age_ratio * 10.0 + (1.0 - quality) * 4.0
		if priority > best_priority:
			best_priority = priority
			best = {"item_id": item_id}
	return best


func _find_complementary_cookable_food_batch(primary_item_id: String) -> Dictionary:
	var primary_group: String = InventoryDefinitions.get_food_ingredient_group(primary_item_id)
	if primary_group.is_empty():
		return {}
	var wanted_group: String = "plant" if primary_group == "protein" else "protein"
	var best: Dictionary = {}
	var best_priority: float = -1000000.0
	for entry in shared_inventory:
		var quantity: int = maxi(0, int(entry.get("quantity", 0)))
		if quantity <= 0:
			continue
		var item_id: String = String(entry.get("item_id", ""))
		if item_id == primary_item_id or InventoryDefinitions.get_food_ingredient_group(item_id) != wanted_group:
			continue
		if InventoryDefinitions.get_cooked_result(item_id).is_empty():
			continue
		var quality: float = _food_entry_quality(entry)
		var spoil_phases: int = maxi(1, _food_entry_spoil_phases(entry))
		var age_phases: int = maxi(0, int(entry.get("age_phases", 0)))
		var age_ratio: float = float(age_phases) / float(spoil_phases)
		var priority: float = age_ratio * 10.0 + (1.0 - quality) * 4.0
		if priority > best_priority:
			best_priority = priority
			best = {"item_id": item_id}
	return best


func _resolve_care_and_rest(result: Dictionary) -> void:
	var members := get_task_members("care_rest")
	if members.is_empty():
		return

	var medical_score := get_task_score("care_rest")
	var pain_recovery := 1 + int(floor(float(medical_score) / 3.0))
	var serious_recovery := int(floor(float(medical_score) / 5.0))
	var blankets_available: int = get_expedition_item_quantity("hide_blanket")
	var blanket_index: int = 0
	for member_index in members:
		if member_index < 0 or member_index >= party.size():
			continue
		var character: CharacterData = party[member_index]
		var recovery_multiplier: float = 1.0
		for trait_id in character.traits:
			var trait_data: Dictionary = CharacterDefinitions.TRAITS.get(trait_id, {})
			recovery_multiplier *= float(trait_data.get("rest_recovery_multiplier", 1.0))
		var fatigue_recovery: int = maxi(1, roundi(12.0 * clampf(recovery_multiplier, 0.50, 1.50)))
		var blanket_bonus: int = 4 if blanket_index < blankets_available else 0
		if blanket_bonus > 0:
			blanket_index += 1
		character.conditions["fatigue"] = maxi(0, int(character.conditions.get("fatigue", 0)) - fatigue_recovery - blanket_bonus)
		character.conditions["stress"] = maxi(0, int(character.conditions.get("stress", 0)) - 6 - (2 if blanket_bonus > 0 else 0))
		character.conditions["pain"] = maxi(0, int(character.conditions.get("pain", 0)) - pain_recovery)
		character.conditions["indigestion"] = maxi(0, int(character.conditions.get("indigestion", 0)) - maxi(3, pain_recovery * 2))
		if serious_recovery > 0:
			character.conditions["bleeding"] = maxi(0, int(character.conditions.get("bleeding", 0)) - serious_recovery)
			character.conditions["infection"] = maxi(0, int(character.conditions.get("infection", 0)) - serious_recovery)
			character.conditions["disease"] = maxi(0, int(character.conditions.get("disease", 0)) - serious_recovery)

	var blanket_note: String = ""
	if blanket_index > 0:
		blanket_note = " %d couverture(s) de peaux ont amélioré la récupération." % blanket_index
	(result["messages"] as Array).append("%d member(s) rested; medical skill %d improved treatment.%s" % [members.size(), medical_score, blanket_note])


func _resolve_scouting(
	result: Dictionary,
	turn_number_value: int,
	terrain_id: String,
	neighbour_terrain_ids: Array[String],
	tile_context: Dictionary = {}
) -> void:
	var members: Array[int] = get_task_members("scout")
	if members.is_empty():
		return

	var mode: String = get_task_mode("scout")
	if mode == "scout":
		var score: int = get_task_score("scout")
		result["scout_bonus"] = maxi(1, int(floor(float(score) / 5.0)))
		(result["messages"] as Array).append("Les éclaireurs ont reconnu les environs et repéré les ressources de la case actuelle et des six cases voisines (score %d)." % score)
		return
	# Scavenge uses the same terrain-resource table as special-resource placement,
	# but it does NOT care whether a visible special resource exists on this tile.
	# A dedicated contextual assignment remains the efficient way to exploit that
	# visible resource. Scavengers instead search for small amounts of resources
	# naturally associated with the current terrain, with a smaller chance of
	# bringing back something associated with the six neighbouring terrains.
	var local_pool: Array[String] = ResourceDefinitions.get_resources_for_terrain(terrain_id)
	var nearby_pool: Array[String] = []
	for neighbour_terrain_id in neighbour_terrain_ids:
		var neighbour_resources: Array[String] = ResourceDefinitions.get_resources_for_terrain(neighbour_terrain_id)
		for resource_id in neighbour_resources:
			nearby_pool.append(resource_id)

	var rng := RandomNumberGenerator.new()
	var seed_value: int = turn_number_value * 104729 + party.size() * 193 + int(terrain_id.hash())
	for member_index in members:
		seed_value += (member_index + 1) * 997
	for neighbour_terrain_id in neighbour_terrain_ids:
		seed_value ^= int(neighbour_terrain_id.hash())
	seed_value ^= int(String(tile_context.get("special_tile_id", "")).hash())
	rng.seed = abs(seed_value)

	var local_total: int = 0
	var nearby_total: int = 0
	var scavenge_task: Dictionary = ExpeditionTaskDefinitions.get_task_for_mode("scout", "scavenge")
	var scavenge_skills: Array = scavenge_task.get("skills", [])
	var total_scavenge_skill: int = 0

	for member_index in members:
		var raw_skill: int = get_member_best_skill(member_index, scavenge_skills)
		total_scavenge_skill += raw_skill
		var efficiency: float = get_member_task_efficiency(member_index)
		var trait_multiplier: float = _get_task_trait_multiplier(member_index, scavenge_task)
		var context_multiplier: float = CharacterContext.task_multiplier(party[member_index], scavenge_task, terrain_id, String(tile_context.get("special_tile_id", "")))
		var work_factor: float = clampf(efficiency * trait_multiplier * context_multiplier, 0.25, 1.85)

		# Main search: resources typical of the tile's terrain. Skill sets the
		# character's potential, while their current physical/mental state scales
		# both the chance to find something and the amount they can bring back.
		if not local_pool.is_empty():
			var local_find_chance: float = minf(0.95, (0.50 + float(raw_skill) * 0.05) * work_factor)
			if rng.randf() <= local_find_chance:
				var local_resource_id: String = local_pool[rng.randi_range(0, local_pool.size() - 1)]
				var local_potential: int = 1 + int(floor(float(raw_skill) / 4.0))
				var local_quantity: int = maxi(1, int(floor(float(local_potential) * work_factor)))
				if _add_scavenged_resource(result, local_resource_id, local_quantity):
					local_total += local_quantity

		# Secondary search: much smaller chance to notice/carry back something from
		# an adjacent biome while ranging around the current tile.
		if not nearby_pool.is_empty():
			var nearby_find_chance: float = minf(0.35, (0.08 + float(raw_skill) * 0.02) * work_factor)
			if rng.randf() <= nearby_find_chance:
				var nearby_resource_id: String = nearby_pool[rng.randi_range(0, nearby_pool.size() - 1)]
				var nearby_potential: int = 1 + int(floor(float(raw_skill) / 6.0))
				var nearby_quantity: int = maxi(1, int(floor(float(nearby_potential) * work_factor)))
				if _add_scavenged_resource(result, nearby_resource_id, nearby_quantity):
					nearby_total += nearby_quantity

	var special_summary: String = _resolve_special_tile_scavenge(result, rng, members, tile_context, scavenge_task, total_scavenge_skill)
	var base_message: String = (
		"Scavenge searched the %s resource pool: %d local unit(s), %d nearby-terrain unit(s)."
		% [terrain_id if not terrain_id.is_empty() else "unknown", local_total, nearby_total]
	)
	if not special_summary.is_empty():
		base_message += " " + special_summary
	(result["messages"] as Array).append(base_message)


func _resolve_fishing(
	result: Dictionary,
	turn_number_value: int,
	tile_context: Dictionary,
	members: Array[int]
) -> void:
	if members.is_empty():
		return
	var special_tile_id: String = String(tile_context.get("special_tile_id", ""))
	if special_tile_id != "lake":
		(result["messages"] as Array).append("Fishing was assigned, but there is no proper lake on this tile.")
		return

	var fishing_task: Dictionary = ExpeditionTaskDefinitions.get_fish_task()
	var fishing_skills: Array = fishing_task.get("skills", [])
	var rng := RandomNumberGenerator.new()
	var seed_value: int = turn_number_value * 130363 + party.size() * 241 + int(special_tile_id.hash())
	for member_index in members:
		seed_value += (member_index + 1) * 827
	rng.seed = abs(seed_value)

	var fish_total: int = 0
	for member_index in members:
		var raw_skill: int = get_member_best_skill(member_index, fishing_skills)
		var efficiency: float = get_member_task_efficiency(member_index)
		var trait_multiplier: float = _get_task_trait_multiplier(member_index, fishing_task)
		var context_multiplier: float = CharacterContext.task_multiplier(party[member_index], fishing_task, "marsh", special_tile_id)
		var work_factor: float = clampf(efficiency * trait_multiplier * context_multiplier, 0.25, 1.85)
		var catch_chance: float = minf(0.95, (0.35 + float(raw_skill) * 0.06) * work_factor)
		if rng.randf() > catch_chance:
			continue
		var base_catch: int = 1 + int(floor(float(raw_skill) / 4.0))
		var member_catch: int = maxi(1, int(round(float(base_catch) * work_factor)))
		fish_total += member_catch

	if fish_total > 0 and _add_scavenged_item(result, "fish", fish_total):
		(result["messages"] as Array).append("Fishing brought back %d fish portion(s) from the lake." % fish_total)
		add_expedition_journal_entry(turn_number_value, "Pêche", "Le groupe a pêché %d portion(s) de poisson sur un lac isolé." % fish_total, "Ressources", "normal")
	else:
		(result["messages"] as Array).append("Fishing produced no catch this phase.")


func _resolve_special_tile_scavenge(
	result: Dictionary,
	rng: RandomNumberGenerator,
	members: Array[int],
	tile_context: Dictionary,
	scavenge_task: Dictionary,
	total_scavenge_skill: int
) -> String:
	var special_tile_id: String = String(tile_context.get("special_tile_id", ""))
	if special_tile_id.is_empty():
		return ""

	var skill_average: float = float(total_scavenge_skill) / float(maxi(1, members.size()))
	match special_tile_id:
		"ruined_building":
			var building_find_chance: float = minf(0.45, 0.10 + float(members.size()) * 0.05 + skill_average * 0.018)
			if rng.randf() <= building_find_chance:
				var item_id: String = _roll_old_world_item(rng)
				if _add_scavenged_item(result, item_id, 1):
					return "The ruined building yielded a single old-world object."
			return ""
		"old_world_ruins":
			var finds: int = 0
			var cap: int = 2
			for member_index in members:
				if finds >= cap:
					break
				var raw_skill: int = get_member_best_skill(member_index, scavenge_task.get("skills", []))
				var context_multiplier: float = CharacterContext.task_multiplier(party[member_index], scavenge_task, "", special_tile_id)
				var work_factor: float = clampf(get_member_task_efficiency(member_index) * _get_task_trait_multiplier(member_index, scavenge_task) * context_multiplier, 0.25, 1.85)
				var chance: float = minf(0.32, (0.05 + float(raw_skill) * 0.018) * work_factor)
				if rng.randf() > chance:
					continue
				var item_id: String = _roll_old_world_item(rng)
				if _add_scavenged_item(result, item_id, 1):
					finds += 1
			if finds > 0:
				return "Among the old ruins, the scavengers recovered %d old-world relic(s)." % finds
			return ""
		"abandoned_industrial_site":
			var scrap_total: int = 0
			var scrap_cap: int = 8
			for member_index in members:
				if scrap_total >= scrap_cap:
					break
				var raw_skill: int = get_member_best_skill(member_index, scavenge_task.get("skills", []))
				var context_multiplier: float = CharacterContext.task_multiplier(party[member_index], scavenge_task, "", special_tile_id)
				var work_factor: float = clampf(get_member_task_efficiency(member_index) * _get_task_trait_multiplier(member_index, scavenge_task) * context_multiplier, 0.25, 1.85)
				var chance: float = minf(0.90, (0.42 + float(raw_skill) * 0.045) * work_factor)
				if rng.randf() > chance:
					continue
				var quantity: int = maxi(1, int(round((1.0 + float(raw_skill) / 5.0) * work_factor)))
				quantity = mini(quantity, scrap_cap - scrap_total)
				if quantity > 0 and _add_scavenged_item(result, "scrap_materials", quantity):
					scrap_total += quantity
			if scrap_total > 0:
				return "The abandoned industrial site yielded %d extra scrap material(s)." % scrap_total
			return ""
		"abandoned_mine":
			var iron_total: int = 0
			var charcoal_total: int = 0
			for member_index in members:
				var raw_skill: int = get_member_best_skill(member_index, scavenge_task.get("skills", []))
				var context_multiplier: float = CharacterContext.task_multiplier(party[member_index], scavenge_task, "", special_tile_id)
				var work_factor: float = clampf(get_member_task_efficiency(member_index) * _get_task_trait_multiplier(member_index, scavenge_task) * context_multiplier, 0.25, 1.85)
				var iron_chance: float = minf(0.85, (0.30 + float(raw_skill) * 0.05) * work_factor)
				if rng.randf() <= iron_chance:
					var iron_quantity: int = maxi(1, int(round((1.0 + float(raw_skill) / 6.0) * work_factor)))
					if _add_scavenged_item(result, "iron", iron_quantity):
						iron_total += iron_quantity
				var charcoal_chance: float = minf(0.65, (0.20 + float(raw_skill) * 0.04) * work_factor)
				if rng.randf() <= charcoal_chance:
					var charcoal_quantity: int = maxi(1, int(round((1.0 + float(raw_skill) / 7.0) * work_factor)))
					if _add_scavenged_item(result, "charcoal", charcoal_quantity):
						charcoal_total += charcoal_quantity
			if iron_total > 0 or charcoal_total > 0:
				return "The abandoned mine yielded %d iron and %d charcoal." % [iron_total, charcoal_total]
			return ""
		"volcanic_fissures":
			return "The volcanic fissures are especially favourable to ignifères."
		"lake":
			return "A lake is present here; switch SCOUT to FISH to try to catch food."
		_:
			return ""


func _roll_old_world_item(rng: RandomNumberGenerator) -> String:
	var table: Array[String] = ["ancient_trinket", "old_world_device", "memory_reel"]
	return table[rng.randi_range(0, table.size() - 1)]


func _add_scavenged_item(result: Dictionary, item_id: String, quantity: int) -> bool:
	if item_id.is_empty() or quantity <= 0:
		return false
	if not InventoryDefinitions.item_exists(item_id):
		return false
	if not add_shared_item(item_id, quantity):
		return false
	_add_gathered_result(result, item_id, quantity)
	return true


func _add_scavenged_resource(result: Dictionary, resource_id: String, quantity: int) -> bool:
	if resource_id.is_empty() or quantity <= 0:
		return false
	var resource_task: Dictionary = ExpeditionTaskDefinitions.get_resource_task(resource_id)
	if resource_task.is_empty():
		return false
	var item_id: String = String(resource_task.get("item_id", ""))
	if item_id.is_empty() or not InventoryDefinitions.item_exists(item_id):
		return false
	if not add_shared_item(item_id, quantity):
		return false
	_add_gathered_result(result, item_id, quantity)
	return true

func _resolve_contextual_resource(result: Dictionary, resource_id: String) -> void:
	var members := get_task_members("resource_gather")
	if members.is_empty() or resource_id.is_empty():
		return

	var task := ExpeditionTaskDefinitions.get_resource_task(resource_id)
	if task.is_empty():
		return
	var item_id := String(task.get("item_id", ""))
	if item_id.is_empty() or not InventoryDefinitions.item_exists(item_id):
		return

	var skills: Array = task.get("skills", [])
	var base_yield: int = maxi(1, int(task.get("base_yield", 1)))
	var total_yield: int = 0
	for member_index in members:
		var raw_skill: int = get_member_best_skill(member_index, skills)
		var efficiency: float = get_member_task_efficiency(member_index)
		var trait_multiplier: float = _get_task_trait_multiplier(member_index, task)
		var terrain_id: String = String(campaign_ref.world.get_current_terrain_id()) if campaign_ref != null and campaign_ref.world != null else ""
		var special_tile_id: String = String(campaign_ref.world.get_current_special_tile_id()) if campaign_ref != null and campaign_ref.world != null else ""
		var context_multiplier: float = CharacterContext.task_multiplier(party[member_index], task, terrain_id, special_tile_id)
		var work_factor: float = clampf(efficiency * trait_multiplier * context_multiplier, 0.25, 1.85)
		var potential_yield: int = base_yield + int(floor(float(raw_skill) / 2.0))
		# Dedicated work is scaled by both current condition and relevant traits:
		# a Strong miner or Forager harvesting plants now changes the actual loot,
		# not merely the score shown in the Organisation panel.
		var worker_yield: int = maxi(1, int(floor(float(potential_yield) * work_factor)))
		total_yield += worker_yield

	if resource_id == "rodents":
		if get_expedition_item_quantity("snare_trap") > 0 and remove_expedition_item("snare_trap", 1) > 0:
			total_yield += 2
			(result["messages"] as Array).append("Un piège à collet a été déployé : +2 prises potentielles.")
		if get_expedition_item_quantity("black_bait") > 0 and remove_expedition_item("black_bait", 1) > 0:
			total_yield += 1
			(result["messages"] as Array).append("Un appât Poche-Noire a été utilisé : +1 prise potentielle.")

	if total_yield <= 0:
		return
	add_shared_item(item_id, total_yield)
	_add_gathered_result(result, item_id, total_yield)
	(result["messages"] as Array).append("Dedicated resource work gathered %d unit(s); worker skills increased the yield." % total_yield)


func _add_gathered_result(result: Dictionary, item_id: String, quantity: int) -> void:
	var gathered: Dictionary = result.get("gathered", {})
	gathered[item_id] = int(gathered.get(item_id, 0)) + quantity
	result["gathered"] = gathered


func _ensure_task_assignment_keys() -> void:
	for task in ExpeditionTaskDefinitions.TASKS:
		var task_id := String(task.get("id", ""))
		if task_id.is_empty():
			continue
		if not task_assignments.has(task_id):
			task_assignments[task_id] = []
	for task_id in ExpeditionTaskDefinitions.CONTEXTUAL_TASK_IDS:
		if not task_assignments.has(task_id):
			task_assignments[task_id] = []


func _typed_task_members(task_id: String) -> Array[int]:
	var result: Array[int] = []
	var raw_members: Array = task_assignments.get(task_id, [])
	for raw_index in raw_members:
		var index := int(raw_index)
		if index >= 0 and index < party.size() and not result.has(index):
			result.append(index)
	return result


# -----------------------------------------------------------------------------
# Bastion directives, market and local services
# -----------------------------------------------------------------------------

func enter_bastion(bastion_key: String) -> void:
	if bastion_key.is_empty():
		return
	if current_bastion_key != bastion_key:
		_refund_all_bastion_reserved_pieces()
		current_bastion_key = bastion_key
		bastion_assignments.clear()
		bastion_work_preferences.clear()
		bastion_rest_preferences.clear()
		bastion_training_preferences.clear()
		bastion_trade_plans.clear()
		bastion_group_trade_plan = {"buy": {}, "sell": {}, "coin_budget": 0}
		bastion_group_trade_plan_initialized = false
		bastion_manual_plan_locked = false
		bastion_last_report = ""
	clear_task_assignments()
	_ensure_bastion_market(bastion_key)
	_ensure_bastion_member_state()


func leave_bastion() -> void:
	_refund_all_bastion_reserved_pieces()
	current_bastion_key = ""
	bastion_assignments.clear()
	bastion_work_preferences.clear()
	bastion_rest_preferences.clear()
	bastion_training_preferences.clear()
	bastion_trade_plans.clear()
	bastion_group_trade_plan = {"buy": {}, "sell": {}, "coin_budget": 0}
	bastion_group_trade_plan_initialized = false
	bastion_manual_plan_locked = false
	bastion_last_report = ""


func set_bastion_assignment(member_index: int, task_id: String) -> bool:
	if member_index < 0 or member_index >= party.size():
		return false
	if not task_id.is_empty() and not BASTION_DEFINITIONS.task_exists(task_id):
		return false
	var character: CharacterData = party[member_index]
	if character == null or character.character_id.is_empty():
		return false
	bastion_manual_plan_locked = true
	var old_task: String = get_bastion_assignment(member_index)
	if old_task == task_id:
		return true

	# Training is a fixed-price commitment. Reserve the fee before accepting the
	# assignment so several trainings cannot be planned with the same coins.
	if task_id == "train":
		var training_cost: int = get_bastion_training_cost(member_index, current_bastion_key)
		if not _set_bastion_training_reservation(member_index, training_cost):
			return false

	bastion_assignments[character.character_id] = task_id
	_ensure_bastion_trade_plan(character.character_id)

	if old_task == "train" and task_id != "train":
		_release_bastion_training_reservation(member_index)
	if old_task == "trade" and task_id != "trade" and get_bastion_assigned_members("trade").is_empty():
		set_bastion_group_trade_coin_budget(0)
	return true


func get_bastion_assignment(member_index: int) -> String:
	if member_index < 0 or member_index >= party.size():
		return ""
	var character: CharacterData = party[member_index]
	if character == null:
		return ""
	return String(bastion_assignments.get(character.character_id, ""))


func set_bastion_work_type(member_index: int, work_id: String) -> bool:
	if member_index < 0 or member_index >= party.size():
		return false
	if not BASTION_DEFINITIONS.work_type_exists(work_id):
		return false
	if not current_bastion_key.is_empty() and not is_bastion_work_available(work_id, current_bastion_key):
		return false
	var character: CharacterData = party[member_index]
	if character == null or character.character_id.is_empty():
		return false
	bastion_manual_plan_locked = true
	bastion_work_preferences[character.character_id] = work_id
	return true


func get_bastion_work_type(member_index: int) -> String:
	if member_index < 0 or member_index >= party.size():
		return BASTION_DEFINITIONS.default_work_type_id()
	var character: CharacterData = party[member_index]
	if character == null:
		return BASTION_DEFINITIONS.default_work_type_id()
	var work_id: String = String(bastion_work_preferences.get(character.character_id, BASTION_DEFINITIONS.default_work_type_id()))
	if not BASTION_DEFINITIONS.work_type_exists(work_id):
		work_id = BASTION_DEFINITIONS.default_work_type_id()
	return work_id


func set_bastion_rest_level(member_index: int, level_id: String) -> bool:
	if member_index < 0 or member_index >= party.size():
		return false
	if not BASTION_DEFINITIONS.rest_level_exists(level_id):
		return false
	var character: CharacterData = party[member_index]
	if character == null or character.character_id.is_empty():
		return false
	bastion_manual_plan_locked = true
	bastion_rest_preferences[character.character_id] = level_id
	return true


func get_bastion_rest_level(member_index: int) -> String:
	if member_index < 0 or member_index >= party.size():
		return BASTION_DEFINITIONS.default_rest_level_id()
	var character: CharacterData = party[member_index]
	if character == null:
		return BASTION_DEFINITIONS.default_rest_level_id()
	var level_id: String = String(bastion_rest_preferences.get(character.character_id, BASTION_DEFINITIONS.default_rest_level_id()))
	if not BASTION_DEFINITIONS.rest_level_exists(level_id):
		level_id = BASTION_DEFINITIONS.default_rest_level_id()
	return level_id


func get_bastion_rest_options(bastion_key: String = "") -> Array[Dictionary]:
	var profile: Dictionary = get_bastion_profile(bastion_key)
	var local_multiplier: float = float(profile.get("rest_cost_multiplier", 1.0))
	var result: Array[Dictionary] = []
	for level: Dictionary in BASTION_DEFINITIONS.REST_LEVELS:
		var option: Dictionary = level.duplicate(true)
		option["cost"] = maxi(1, roundi(float(int(level.get("base_cost", 1))) * local_multiplier))
		result.append(option)
	return result


func get_bastion_rest_cost(member_index: int, bastion_key: String = "") -> int:
	var level_id: String = get_bastion_rest_level(member_index)
	for option: Dictionary in get_bastion_rest_options(bastion_key):
		if String(option.get("id", "")) == level_id:
			return int(option.get("cost", 1))
	return 1


func get_bastion_training_options(bastion_key: String = "") -> Array[Dictionary]:
	var profile: Dictionary = get_bastion_profile(bastion_key)
	var specialization: String = String(profile.get("specialization", ""))
	var cost_multiplier: float = float(profile.get("training_cost_multiplier", 1.0))
	var result: Array[Dictionary] = []
	for raw_option: Dictionary in BASTION_DEFINITIONS.get_training_options(specialization):
		var option: Dictionary = raw_option.duplicate(true)
		var skill_id: String = String(option.get("skill_id", ""))
		option["name"] = CharacterDefinitions.skill_name(skill_id)
		option["cost"] = maxi(1, roundi(float(int(option.get("base_cost", 1))) * cost_multiplier))
		result.append(option)
	return result


func set_bastion_training_skill(member_index: int, skill_id: String) -> bool:
	if member_index < 0 or member_index >= party.size():
		return false
	var available: bool = false
	for option: Dictionary in get_bastion_training_options(current_bastion_key):
		if String(option.get("skill_id", "")) == skill_id:
			available = true
			break
	if not available:
		return false
	var character: CharacterData = party[member_index]
	if character == null or character.character_id.is_empty():
		return false

	if get_bastion_assignment(member_index) == "train":
		var new_cost: int = get_bastion_training_cost_for_skill(skill_id, current_bastion_key)
		if not _set_bastion_training_reservation(member_index, new_cost):
			return false
	bastion_manual_plan_locked = true
	bastion_training_preferences[character.character_id] = skill_id
	return true


func get_bastion_training_skill(member_index: int, bastion_key: String = "") -> String:
	var options: Array[Dictionary] = get_bastion_training_options(bastion_key)
	if options.is_empty():
		return ""
	var fallback: String = String(options[0].get("skill_id", ""))
	if member_index < 0 or member_index >= party.size():
		return fallback
	var character: CharacterData = party[member_index]
	if character == null:
		return fallback
	var skill_id: String = String(bastion_training_preferences.get(character.character_id, fallback))
	for option: Dictionary in options:
		if String(option.get("skill_id", "")) == skill_id:
			return skill_id
	return fallback


func get_bastion_training_cost(member_index: int, bastion_key: String = "") -> int:
	var skill_id: String = get_bastion_training_skill(member_index, bastion_key)
	for option: Dictionary in get_bastion_training_options(bastion_key):
		if String(option.get("skill_id", "")) == skill_id:
			return int(option.get("cost", 0))
	return 0


func get_bastion_training_cost_for_skill(skill_id: String, bastion_key: String = "") -> int:
	for option: Dictionary in get_bastion_training_options(bastion_key):
		if String(option.get("skill_id", "")) == skill_id:
			return int(option.get("cost", 0))
	return 0


func get_bastion_training_reserved_pieces(member_index: int = -1) -> int:
	if member_index < 0:
		var total: int = 0
		for value: Variant in bastion_training_reserved_pieces.values():
			total += maxi(0, int(value))
		return total
	if member_index >= party.size():
		return 0
	var character: CharacterData = party[member_index]
	if character == null or character.character_id.is_empty():
		return 0
	return maxi(0, int(bastion_training_reserved_pieces.get(character.character_id, 0)))


func get_bastion_market_reserved_pieces() -> int:
	return maxi(0, bastion_market_reserved_pieces)


func get_bastion_market_budget_capacity() -> int:
	# The current escrow can be reallocated without needing to refund it first.
	return maxi(0, get_expedition_item_quantity("pieces") + bastion_market_reserved_pieces)


func _reserve_bastion_pieces(quantity: int) -> bool:
	if quantity <= 0:
		return true
	if get_expedition_item_quantity("pieces") < quantity:
		return false
	var removed: int = remove_expedition_item("pieces", quantity)
	if removed != quantity:
		if removed > 0:
			add_shared_item("pieces", removed)
		return false
	return true


func _release_bastion_training_reservation(member_index: int) -> void:
	if member_index < 0 or member_index >= party.size():
		return
	var character: CharacterData = party[member_index]
	if character != null:
		_release_bastion_training_reservation_by_id(character.character_id)


func _release_bastion_training_reservation_by_id(character_id: String) -> void:
	if character_id.is_empty():
		return
	var reserved: int = maxi(0, int(bastion_training_reserved_pieces.get(character_id, 0)))
	if reserved > 0:
		add_shared_item("pieces", reserved)
	bastion_training_reserved_pieces.erase(character_id)


func _set_bastion_training_reservation(member_index: int, desired_cost: int) -> bool:
	if member_index < 0 or member_index >= party.size():
		return false
	var character: CharacterData = party[member_index]
	if character == null or character.character_id.is_empty():
		return false
	var character_id: String = character.character_id
	var current: int = maxi(0, int(bastion_training_reserved_pieces.get(character_id, 0)))
	var desired: int = maxi(0, desired_cost)
	var delta: int = desired - current
	if delta > 0:
		if not _reserve_bastion_pieces(delta):
			return false
	elif delta < 0:
		add_shared_item("pieces", -delta)
	if desired > 0:
		bastion_training_reserved_pieces[character_id] = desired
	else:
		bastion_training_reserved_pieces.erase(character_id)
	return true


func _consume_bastion_training_reservation(member_index: int, cost: int) -> bool:
	if member_index < 0 or member_index >= party.size():
		return false
	var character: CharacterData = party[member_index]
	if character == null or character.character_id.is_empty():
		return false
	var character_id: String = character.character_id
	var reserved: int = maxi(0, int(bastion_training_reserved_pieces.get(character_id, 0)))
	var wanted: int = maxi(0, cost)
	if reserved < wanted:
		var missing: int = wanted - reserved
		if not _reserve_bastion_pieces(missing):
			return false
		reserved += missing
	# Any excess (possible after a cost change in a loaded game) is returned.
	var excess: int = maxi(0, reserved - wanted)
	if excess > 0:
		add_shared_item("pieces", excess)
	bastion_training_reserved_pieces.erase(character_id)
	return true


func _refund_all_bastion_reserved_pieces() -> void:
	var refund: int = maxi(0, bastion_market_reserved_pieces)
	for value: Variant in bastion_training_reserved_pieces.values():
		refund += maxi(0, int(value))
	if refund > 0:
		add_shared_item("pieces", refund)
	bastion_market_reserved_pieces = 0
	bastion_training_reserved_pieces.clear()
	if not bastion_group_trade_plan.is_empty():
		bastion_group_trade_plan["coin_budget"] = 0


func _rebuild_bastion_training_reservations_for_next_phase() -> void:
	# Assignments persist between phases. Re-reserve the next lesson immediately so
	# the purse still reflects what is already committed. If it cannot be funded,
	# the training assignment is cleared instead of promising impossible spending.
	for member_index: int in range(party.size()):
		if get_bastion_assignment(member_index) != "train":
			continue
		var cost: int = get_bastion_training_cost(member_index, current_bastion_key)
		if not _set_bastion_training_reservation(member_index, cost):
			var character: CharacterData = party[member_index]
			if character != null:
				_release_bastion_training_reservation(member_index)
				bastion_assignments[character.character_id] = ""


func get_bastion_planned_service_cost() -> int:
	var total: int = 0
	for member_index: int in range(party.size()):
		var task_id: String = get_bastion_assignment(member_index)
		if task_id == "rest":
			total += get_bastion_rest_cost(member_index, current_bastion_key)
		elif task_id == "train":
			total += get_bastion_training_cost(member_index, current_bastion_key)
		else:
			total += get_bastion_service_cost(task_id, current_bastion_key)
	return total


func get_bastion_trade_plan(member_index: int) -> Dictionary:
	if member_index < 0 or member_index >= party.size():
		return {"buy": {}, "sell": {}, "coin_budget": 0}
	var character: CharacterData = party[member_index]
	_ensure_bastion_trade_plan(character.character_id)
	return (bastion_trade_plans.get(character.character_id, {}) as Dictionary).duplicate(true)


func set_bastion_trade_coin_budget(member_index: int, quantity: int) -> void:
	if member_index < 0 or member_index >= party.size():
		return
	var character: CharacterData = party[member_index]
	_ensure_bastion_trade_plan(character.character_id)
	var plan: Dictionary = bastion_trade_plans.get(character.character_id, {})
	plan["coin_budget"] = clampi(quantity, 0, get_expedition_item_quantity("pieces"))
	bastion_trade_plans[character.character_id] = plan


func set_bastion_trade_buy_quantity(member_index: int, item_id: String, quantity: int) -> void:
	_set_bastion_trade_quantity(member_index, item_id, quantity, true)


func set_bastion_trade_sell_quantity(member_index: int, item_id: String, quantity: int) -> void:
	_set_bastion_trade_quantity(member_index, item_id, quantity, false)


func _set_bastion_trade_quantity(member_index: int, item_id: String, quantity: int, is_buy: bool) -> void:
	if member_index < 0 or member_index >= party.size() or item_id.is_empty():
		return
	var character: CharacterData = party[member_index]
	_ensure_bastion_trade_plan(character.character_id)
	var plan: Dictionary = bastion_trade_plans.get(character.character_id, {})
	var field_name: String = "buy" if is_buy else "sell"
	var quantities: Dictionary = plan.get(field_name, {})
	if quantity <= 0:
		quantities.erase(item_id)
	else:
		quantities[item_id] = quantity
	plan[field_name] = quantities
	bastion_trade_plans[character.character_id] = plan


func get_bastion_group_trade_plan() -> Dictionary:
	return bastion_group_trade_plan.duplicate(true)


func initialize_bastion_group_trade_plan(default_plan: Dictionary) -> void:
	if bastion_group_trade_plan_initialized:
		return
	var existing_buy: Dictionary = bastion_group_trade_plan.get("buy", {})
	var existing_sell: Dictionary = bastion_group_trade_plan.get("sell", {})
	var existing_budget: int = maxi(0, int(bastion_group_trade_plan.get("coin_budget", 0)))
	if existing_buy.is_empty() and existing_sell.is_empty() and existing_budget <= 0:
		var suggested_buy: Dictionary = default_plan.get("buy", {})
		var suggested_sell: Dictionary = default_plan.get("sell", {})
		bastion_group_trade_plan = {
			"buy": suggested_buy.duplicate(true),
			"sell": suggested_sell.duplicate(true),
			# Quantities can be suggested by the companions, but the player explicitly
			# decides how many coins are entrusted to the market.
			"coin_budget": 0
		}
	bastion_group_trade_plan_initialized = true


func sync_bastion_market_reservation() -> void:
	var desired: int = maxi(0, int(bastion_group_trade_plan.get("coin_budget", 0)))
	var was_manually_locked: bool = bastion_manual_plan_locked
	set_bastion_group_trade_coin_budget(desired)
	bastion_manual_plan_locked = was_manually_locked


func set_bastion_group_trade_coin_budget(quantity: int) -> int:
	var desired: int = clampi(quantity, 0, get_bastion_market_budget_capacity())
	var current: int = maxi(0, bastion_market_reserved_pieces)
	var delta: int = desired - current
	if delta > 0:
		if not _reserve_bastion_pieces(delta):
			desired = current
	elif delta < 0:
		add_shared_item("pieces", -delta)
	bastion_market_reserved_pieces = desired
	bastion_group_trade_plan["coin_budget"] = desired
	bastion_group_trade_plan_initialized = true
	bastion_manual_plan_locked = true
	return desired


func set_bastion_group_trade_buy_quantity(item_id: String, quantity: int) -> void:
	bastion_group_trade_plan_initialized = true
	bastion_manual_plan_locked = true
	_set_bastion_group_trade_quantity(item_id, quantity, true)


func set_bastion_group_trade_sell_quantity(item_id: String, quantity: int) -> void:
	bastion_group_trade_plan_initialized = true
	bastion_manual_plan_locked = true
	_set_bastion_group_trade_quantity(item_id, quantity, false)


func _set_bastion_group_trade_quantity(item_id: String, quantity: int, is_buy: bool) -> void:
	if item_id.is_empty():
		return
	var field_name: String = "buy" if is_buy else "sell"
	var quantities: Dictionary = bastion_group_trade_plan.get(field_name, {})
	if quantity <= 0:
		quantities.erase(item_id)
	else:
		quantities[item_id] = quantity
	bastion_group_trade_plan[field_name] = quantities


func _finish_bastion_market_reservation(spent_from_reserve: int = 0) -> void:
	var spent: int = clampi(spent_from_reserve, 0, maxi(0, bastion_market_reserved_pieces))
	var refund: int = maxi(0, bastion_market_reserved_pieces - spent)
	if refund > 0:
		add_shared_item("pieces", refund)
	bastion_market_reserved_pieces = 0
	bastion_group_trade_plan["coin_budget"] = 0


func get_bastion_assigned_members(task_id: String) -> Array[int]:
	var result: Array[int] = []
	for member_index: int in range(party.size()):
		if get_bastion_assignment(member_index) == task_id:
			result.append(member_index)
	return result


func _ensure_bastion_member_state() -> void:
	for character: CharacterData in party:
		if character == null or character.character_id.is_empty():
			continue
		if not bastion_assignments.has(character.character_id):
			bastion_assignments[character.character_id] = ""
		if not bastion_work_preferences.has(character.character_id):
			bastion_work_preferences[character.character_id] = BASTION_DEFINITIONS.default_work_type_id()
		if not bastion_rest_preferences.has(character.character_id):
			bastion_rest_preferences[character.character_id] = BASTION_DEFINITIONS.default_rest_level_id()
		if not bastion_training_preferences.has(character.character_id):
			var training_options: Array[Dictionary] = get_bastion_training_options(current_bastion_key)
			if not training_options.is_empty():
				bastion_training_preferences[character.character_id] = String(training_options[0].get("skill_id", ""))
		_ensure_bastion_trade_plan(character.character_id)


func _ensure_bastion_trade_plan(character_id: String) -> void:
	if character_id.is_empty() or bastion_trade_plans.has(character_id):
		return
	bastion_trade_plans[character_id] = {"buy": {}, "sell": {}, "coin_budget": 0}


func _create_bastion_profile(bastion_key: String) -> Dictionary:
	var rng := RandomNumberGenerator.new()
	rng.seed = absi(int(bastion_key.hash())) + 197531
	var wealth_options: Array[String] = ["pauvre", "modeste", "modeste", "riche"]
	var specialization_options: Array[String] = ["industriel", "militaire", "agricole", "mycélien", "marchand", "brûleurs"]
	var social_options: Array[String] = ["accueillant", "neutre", "neutre", "hostile"]
	var water_options: Array[String] = ["pénurie d'eau", "eau normale", "eau normale", "eau abondante"]
	var forge_options: Array[String] = ["forge faible", "forge ordinaire", "forge ordinaire", "forge réputée"]
	var medicine_options: Array[String] = ["soins pauvres", "soins ordinaires", "soins ordinaires", "soins réputés"]

	var wealth: String = wealth_options[rng.randi_range(0, wealth_options.size() - 1)]
	var specialization: String = specialization_options[rng.randi_range(0, specialization_options.size() - 1)]
	var social: String = social_options[rng.randi_range(0, social_options.size() - 1)]
	var water_state: String = water_options[rng.randi_range(0, water_options.size() - 1)]
	var forge_state: String = forge_options[rng.randi_range(0, forge_options.size() - 1)]
	var medicine_state: String = medicine_options[rng.randi_range(0, medicine_options.size() - 1)]

	var stock_multipliers: Dictionary = {}
	for raw_item_id: Variant in BASTION_DEFINITIONS.MARKET_CATALOG.keys():
		stock_multipliers[String(raw_item_id)] = 1.0

	var wealth_stock: float = 1.0
	var wage_multiplier: float = 1.0
	var service_multiplier: float = 1.0
	var price_bias_multiplier: float = 1.0
	match wealth:
		"pauvre":
			wealth_stock = 0.62
			wage_multiplier = 0.82
			service_multiplier = 0.82
			price_bias_multiplier = 1.10
		"riche":
			wealth_stock = 1.38
			wage_multiplier = 1.18
			service_multiplier = 1.55
			price_bias_multiplier = 0.94
		_:
			pass
	for raw_item_id: Variant in stock_multipliers.keys():
		stock_multipliers[raw_item_id] = float(stock_multipliers[raw_item_id]) * wealth_stock

	var work_modifiers: Dictionary = {
		"insect_works": {"wage": wage_multiplier, "bonus": 1.0, "risk": 1.0},
		"mycelium_press": {"wage": wage_multiplier, "bonus": 1.0, "risk": 1.0},
		"forge": {"wage": wage_multiplier, "bonus": 1.0, "risk": 1.0}
	}

	match specialization:
		"industriel":
			_multiply_bastion_stock(stock_multipliers, ["scrap_materials", "iron", "charcoal", "tool_kit", "rope"], 1.65)
			_multiply_bastion_stock(stock_multipliers, ["ration", "dry_food"], 0.78)
			_scale_bastion_work_modifier(work_modifiers, "forge", "wage", 1.15)
			_set_bastion_work_modifier(work_modifiers, "forge", "bonus", 1.25)
		"militaire":
			_multiply_bastion_stock(stock_multipliers, ["rifle_ammo", "bandage", "medical_kit", "iron", "tool_kit"], 1.45)
			_scale_bastion_work_modifier(work_modifiers, "forge", "wage", 1.08)
			_set_bastion_work_modifier(work_modifiers, "forge", "bonus", 1.12)
		"agricole":
			_multiply_bastion_stock(stock_multipliers, ["ration", "dry_food", "medicinal_plants", "water_canteen"], 1.65)
			_multiply_bastion_stock(stock_multipliers, ["iron", "scrap_materials", "rifle_ammo"], 0.72)
			_scale_bastion_work_modifier(work_modifiers, "insect_works", "wage", 1.12)
			_set_bastion_work_modifier(work_modifiers, "insect_works", "bonus", 1.32)
		"mycélien":
			_multiply_bastion_stock(stock_multipliers, ["mycelium_water", "medicinal_plants", "rondes", "bandage"], 1.80)
			_scale_bastion_work_modifier(work_modifiers, "mycelium_press", "wage", 1.15)
			_set_bastion_work_modifier(work_modifiers, "mycelium_press", "bonus", 1.40)
			_set_bastion_work_modifier(work_modifiers, "mycelium_press", "risk", 0.82)
		"marchand":
			# Merchant Bastions deliberately carry a broader/deeper inventory. They
			# may offer no casual industry job at all, but are the best places to trade.
			for raw_item_id: Variant in stock_multipliers.keys():
				stock_multipliers[raw_item_id] = float(stock_multipliers[raw_item_id]) * 1.45
			price_bias_multiplier *= 0.92
		"brûleurs":
			_multiply_bastion_stock(stock_multipliers, ["charcoal", "iron", "scrap_materials", "rifle_ammo", "hunting_bow", "tool_kit"], 1.55)
			_multiply_bastion_stock(stock_multipliers, ["ration", "dry_food", "medicinal_plants"], 0.82)
			_scale_bastion_work_modifier(work_modifiers, "forge", "wage", 1.10)
			_set_bastion_work_modifier(work_modifiers, "forge", "bonus", 1.16)

	match water_state:
		"pénurie d'eau":
			_multiply_bastion_stock(stock_multipliers, ["water_canteen"], 0.35)
		"eau abondante":
			_multiply_bastion_stock(stock_multipliers, ["water_canteen"], 1.75)
		_:
			pass

	if forge_state == "forge réputée":
		_multiply_bastion_stock(stock_multipliers, ["iron", "scrap_materials", "tool_kit"], 1.22)
		_scale_bastion_work_modifier(work_modifiers, "forge", "wage", 1.15)
		_scale_bastion_work_modifier(work_modifiers, "forge", "bonus", 1.28)
		_set_bastion_work_modifier(work_modifiers, "forge", "risk", 0.78)
	elif forge_state == "forge faible":
		_scale_bastion_work_modifier(work_modifiers, "forge", "wage", 0.90)
		_scale_bastion_work_modifier(work_modifiers, "forge", "bonus", 0.82)
		_set_bastion_work_modifier(work_modifiers, "forge", "risk", 1.18)

	var healing_quality: float = 1.0
	var healing_cost_multiplier: float = service_multiplier
	match medicine_state:
		"soins réputés":
			healing_quality = 1.35
			healing_cost_multiplier *= 1.45
			_multiply_bastion_stock(stock_multipliers, ["bandage", "medical_kit", "medicinal_plants", "mycelium_water"], 1.30)
		"soins pauvres":
			healing_quality = 0.72
			healing_cost_multiplier *= 0.72
			_multiply_bastion_stock(stock_multipliers, ["bandage", "medical_kit"], 0.68)
		_:
			pass

	var reputation_start: int = 0
	var merchant_patience_multiplier: float = 1.0
	var recruit_modifier: float = 0.0
	match social:
		"accueillant":
			reputation_start = 2
			merchant_patience_multiplier = 1.08
			recruit_modifier = 0.08
		"hostile":
			reputation_start = -2
			merchant_patience_multiplier = 0.90
			recruit_modifier = -0.08
		_:
			pass

	var rest_quality: float = 1.00
	if wealth == "riche":
		rest_quality += 0.12
	elif wealth == "pauvre":
		rest_quality -= 0.08
	if social == "accueillant":
		rest_quality += 0.05
	elif social == "hostile":
		rest_quality -= 0.05
	rest_quality = clampf(rest_quality, 0.72, 1.22)

	var training_quality: float = 1.0
	if wealth == "riche":
		training_quality += 0.12
	elif wealth == "pauvre":
		training_quality -= 0.10
	if social == "accueillant":
		training_quality += 0.04
	elif social == "hostile":
		training_quality -= 0.04
	training_quality = clampf(training_quality, 0.78, 1.20)
	var training_cost_multiplier: float = service_multiplier

	var available_work_ids: Array[String] = []
	match specialization:
		"industriel", "militaire", "brûleurs":
			available_work_ids = ["forge"]
		"agricole":
			available_work_ids = ["insect_works"]
		"mycélien":
			available_work_ids = ["mycelium_press"]
		"marchand":
			available_work_ids = []

	var identity: String = "%s · %s · %s" % [specialization.capitalize(), wealth, social]
	var details: String = "%s · %s · %s" % [water_state, forge_state, medicine_state]
	return {
		"wealth": wealth,
		"specialization": specialization,
		"social": social,
		"water_state": water_state,
		"forge_state": forge_state,
		"medicine_state": medicine_state,
		"identity": identity,
		"details": details,
		"stock_multipliers": stock_multipliers,
		"work_modifiers": work_modifiers,
		"rest_cost_multiplier": service_multiplier,
		"rest_quality": rest_quality,
		"training_cost_multiplier": training_cost_multiplier,
		"training_quality": training_quality,
		"healing_cost_multiplier": healing_cost_multiplier,
		"healing_quality": healing_quality,
		"price_bias_multiplier": price_bias_multiplier,
		"merchant_patience_multiplier": merchant_patience_multiplier,
		"recruit_modifier": recruit_modifier,
		"reputation_start": reputation_start,
		"available_work_ids": available_work_ids,
		"slave_market": specialization == "brûleurs"
	}


func _set_bastion_work_modifier(work_modifiers: Dictionary, work_id: String, field: String, value: float) -> void:
	var modifier: Dictionary = work_modifiers.get(work_id, {})
	modifier[field] = value
	work_modifiers[work_id] = modifier


func _scale_bastion_work_modifier(work_modifiers: Dictionary, work_id: String, field: String, factor: float) -> void:
	var modifier: Dictionary = work_modifiers.get(work_id, {})
	modifier[field] = float(modifier.get(field, 1.0)) * factor
	work_modifiers[work_id] = modifier


func _multiply_bastion_stock(stock_multipliers: Dictionary, item_ids: Array, multiplier: float) -> void:
	for raw_item_id: Variant in item_ids:
		var item_id: String = String(raw_item_id)
		if stock_multipliers.has(item_id):
			stock_multipliers[item_id] = float(stock_multipliers[item_id]) * multiplier


func get_bastion_profile(bastion_key: String = "") -> Dictionary:
	var resolved_key: String = bastion_key if not bastion_key.is_empty() else current_bastion_key
	if resolved_key.is_empty():
		return {}
	_ensure_bastion_market(resolved_key)
	var market: Dictionary = bastion_markets.get(resolved_key, {})
	var profile: Dictionary = market.get("profile", {})
	if not profile.has("available_work_ids"):
		var specialization: String = String(profile.get("specialization", ""))
		match specialization:
			"industriel", "militaire", "brûleurs": profile["available_work_ids"] = ["forge"]
			"agricole": profile["available_work_ids"] = ["insect_works"]
			"mycélien": profile["available_work_ids"] = ["mycelium_press"]
			_: profile["available_work_ids"] = []
	profile["slave_market"] = String(profile.get("specialization", "")) == "brûleurs"
	market["profile"] = profile
	bastion_markets[resolved_key] = market
	return profile.duplicate(true)


func get_bastion_identity_summary(bastion_key: String = "") -> String:
	var profile: Dictionary = get_bastion_profile(bastion_key)
	if profile.is_empty():
		return "halte fortifiée"
	return "%s · %s" % [String(profile.get("identity", "halte fortifiée")), String(profile.get("details", ""))]


func get_bastion_service_cost(task_id: String, bastion_key: String = "") -> int:
	var base_cost: int = BASTION_DEFINITIONS.get_task_cost(task_id)
	if base_cost <= 0:
		return 0
	var profile: Dictionary = get_bastion_profile(bastion_key)
	var multiplier: float = 1.0
	if task_id == "rest":
		multiplier = float(profile.get("rest_cost_multiplier", 1.0))
	elif task_id == "heal":
		multiplier = float(profile.get("healing_cost_multiplier", 1.0))
	return maxi(1, roundi(float(base_cost) * multiplier))


func _get_bastion_work_modifier(bastion_key: String, work_id: String) -> Dictionary:
	var profile: Dictionary = get_bastion_profile(bastion_key)
	var modifiers: Dictionary = profile.get("work_modifiers", {})
	var work_modifier: Dictionary = modifiers.get(work_id, {})
	return work_modifier


func get_bastion_available_work_ids(bastion_key: String = "") -> Array[String]:
	var profile: Dictionary = get_bastion_profile(bastion_key)
	var result: Array[String] = []
	var raw_ids: Array = profile.get("available_work_ids", []) as Array
	for raw_id: Variant in raw_ids:
		var work_id: String = String(raw_id)
		if BASTION_DEFINITIONS.work_type_exists(work_id) and not result.has(work_id):
			result.append(work_id)
	return result


func is_bastion_work_available(work_id: String, bastion_key: String = "") -> bool:
	return get_bastion_available_work_ids(bastion_key).has(work_id)


func get_bastion_work_wage_range(work_id: String, bastion_key: String = "") -> Array:
	var resolved_key: String = bastion_key if not bastion_key.is_empty() else current_bastion_key
	var work: Dictionary = BASTION_DEFINITIONS.get_work_type(work_id)
	var wage_range: Array = work.get("wage", [0, 0])
	if wage_range.size() < 2:
		return wage_range
	var modifier: Dictionary = _get_bastion_work_modifier(resolved_key, work_id)
	var wage_multiplier: float = float(modifier.get("wage", 1.0))
	var local_min: int = maxi(1, roundi(float(int(wage_range[0])) * wage_multiplier))
	var local_max: int = maxi(local_min, roundi(float(int(wage_range[1])) * wage_multiplier))
	return [local_min, local_max]


func _get_bastion_stock_multiplier(profile: Dictionary, item_id: String) -> float:
	var multipliers: Dictionary = profile.get("stock_multipliers", {})
	return maxf(0.15, float(multipliers.get(item_id, 1.0)))


func _ensure_bastion_market(bastion_key: String) -> void:
	if bastion_key.is_empty() or bastion_markets.has(bastion_key):
		return
	var rng := RandomNumberGenerator.new()
	rng.seed = absi(int(bastion_key.hash())) + 88421
	var profile: Dictionary = _create_bastion_profile(bastion_key)
	var stock: Dictionary = {}
	for raw_item_id: Variant in BASTION_DEFINITIONS.MARKET_CATALOG.keys():
		var item_id: String = String(raw_item_id)
		var definition: Dictionary = BASTION_DEFINITIONS.MARKET_CATALOG.get(item_id, {})
		var stock_range: Array = definition.get("stock", [0, 0])
		var minimum_stock: int = int(stock_range[0]) if stock_range.size() > 0 else 0
		var maximum_stock: int = int(stock_range[1]) if stock_range.size() > 1 else minimum_stock
		var base_stock: int = rng.randi_range(minimum_stock, maximum_stock)
		var stock_multiplier: float = _get_bastion_stock_multiplier(profile, item_id)
		var adjusted_stock: int = maxi(0, roundi(float(base_stock) * stock_multiplier))
		if adjusted_stock <= 0 and maximum_stock > 0 and stock_multiplier > 1.20 and rng.randf() < 0.72:
			adjusted_stock = maxi(1, roundi(float(maximum_stock) * 0.30 * stock_multiplier))
		stock[item_id] = adjusted_stock
	var patience_multiplier: float = float(profile.get("merchant_patience_multiplier", 1.0))
	var price_bias_multiplier: float = float(profile.get("price_bias_multiplier", 1.0))
	var merchant_skill: int = rng.randi_range(3, 8)
	if String(profile.get("specialization", "")) == "marchand":
		merchant_skill += 2
	bastion_markets[bastion_key] = {
		"stock": stock,
		"profile": profile,
		"price_bias": rng.randf_range(0.88, 1.18) * price_bias_multiplier,
		"merchant_skill": merchant_skill,
		"merchant_patience": rng.randf_range(0.85, 1.15) * patience_multiplier,
		"last_restock_turn": 0
	}
	if bool(profile.get("slave_market", false)):
		_ensure_bastion_slave_candidates(bastion_key, rng)
	if not bastion_reputation.has(bastion_key):
		bastion_reputation[bastion_key] = int(profile.get("reputation_start", 0))


func get_bastion_market_entries(bastion_key: String = "") -> Array[Dictionary]:
	var resolved_key: String = bastion_key if not bastion_key.is_empty() else current_bastion_key
	var result: Array[Dictionary] = []
	if resolved_key.is_empty():
		return result
	_ensure_bastion_market(resolved_key)
	var market: Dictionary = bastion_markets.get(resolved_key, {})
	var stock: Dictionary = market.get("stock", {})
	for raw_item_id: Variant in BASTION_DEFINITIONS.MARKET_CATALOG.keys():
		var item_id: String = String(raw_item_id)
		var current_stock: int = maxi(0, int(stock.get(item_id, 0)))
		result.append({
			"item_id": item_id,
			"stock": current_stock,
			"availability": BASTION_DEFINITIONS.get_market_availability(item_id, current_stock),
			"manufactured": BASTION_DEFINITIONS.is_market_item_manufactured(item_id)
		})
	return result


func get_bastion_last_report() -> String:
	return bastion_last_report


func get_bastion_reputation(bastion_key: String = "") -> int:
	var resolved_key: String = bastion_key if not bastion_key.is_empty() else current_bastion_key
	if resolved_key.is_empty():
		return 0
	return int(bastion_reputation.get(resolved_key, 0))


func is_burner_bastion(bastion_key: String = "") -> bool:
	var profile: Dictionary = get_bastion_profile(bastion_key)
	return bool(profile.get("slave_market", false))


func _ensure_bastion_slave_candidates(bastion_key: String, rng: RandomNumberGenerator) -> void:
	if bastion_slave_candidates.has(bastion_key):
		return
	var pool: Array[Dictionary] = []
	var count: int = rng.randi_range(2, 4)
	for i: int in range(count):
		var candidate: Dictionary = _create_bastion_recruit_candidate(bastion_key, -100 - i, rng)
		var character: CharacterData = candidate.get("character") as CharacterData
		if character == null:
			continue
		character.is_slave = true
		character.slave_treatment = "normal"
		character.background_id = "Captif des Brûleurs"
		var base_price: int = maxi(4, int(candidate.get("entry_cost", 4)))
		var slave_price: int = maxi(4, roundi(float(base_price) * rng.randf_range(0.75, 1.15)))
		candidate["candidate_id"] = "slave_%s_%d" % [str(absi(int(bastion_key.hash()))), rng.randi()]
		candidate["slave_price"] = slave_price
		candidate["background"] = "Captif vendu par les Brûleurs. Ses compétences sont celles d'un compagnon ordinaire; seul son statut juridique change."
		pool.append(candidate)
	bastion_slave_candidates[bastion_key] = pool


func get_bastion_slave_candidates(bastion_key: String = "") -> Array[Dictionary]:
	var resolved_key: String = bastion_key if not bastion_key.is_empty() else current_bastion_key
	var result: Array[Dictionary] = []
	if resolved_key.is_empty() or not is_burner_bastion(resolved_key):
		return result
	_ensure_bastion_market(resolved_key)
	if not bastion_slave_candidates.has(resolved_key):
		var slave_rng := RandomNumberGenerator.new()
		slave_rng.seed = absi(int(resolved_key.hash())) + 553901
		_ensure_bastion_slave_candidates(resolved_key, slave_rng)
	var raw_candidates: Array = bastion_slave_candidates.get(resolved_key, [])
	for raw_entry: Variant in raw_candidates:
		if raw_entry is Dictionary:
			result.append(raw_entry as Dictionary)
	return result


func buy_bastion_slave(candidate_id: String, bastion_key: String = "") -> Dictionary:
	var resolved_key: String = bastion_key if not bastion_key.is_empty() else current_bastion_key
	if resolved_key.is_empty() or not is_burner_bastion(resolved_key):
		return {"success": false, "message": "Aucun marché d'esclaves ici."}
	if party.size() >= BASTION_PARTY_LIMIT:
		return {"success": false, "message": "Le groupe est déjà au maximum de %d membres." % BASTION_PARTY_LIMIT}
	var candidates: Array = bastion_slave_candidates.get(resolved_key, [])
	var candidate_index: int = -1
	var candidate_entry: Dictionary = {}
	for i: int in range(candidates.size()):
		var entry: Dictionary = candidates[i] as Dictionary
		if String(entry.get("candidate_id", "")) == candidate_id:
			candidate_index = i
			candidate_entry = entry
			break
	if candidate_index < 0:
		return {"success": false, "message": "Cette personne n'est plus proposée à la vente."}
	var price: int = maxi(0, int(candidate_entry.get("slave_price", 0)))
	if get_expedition_item_quantity("pieces") < price:
		return {"success": false, "message": "Il manque des pièces (%d nécessaires)." % price}
	var character: CharacterData = candidate_entry.get("character") as CharacterData
	if character == null:
		return {"success": false, "message": "Fiche invalide."}
	if price > 0:
		remove_expedition_item("pieces", price)
	character.is_slave = true
	character.slave_treatment = "normal"
	if not add_npc(character):
		if price > 0:
			add_shared_item("pieces", price)
		return {"success": false, "message": "L'achat a échoué."}
	candidates.remove_at(candidate_index)
	bastion_slave_candidates[resolved_key] = candidates
	_apply_slavery_morale_event("buy_slave", character)
	var message: String = "%s est acheté aux Brûleurs pour %d pièce(s)." % [character.display_name, price]
	bastion_last_report = message if bastion_last_report.is_empty() else "%s %s" % [bastion_last_report, message]
	return {"success": true, "message": message}


func get_burner_sale_value(member_index: int) -> int:
	if member_index < 0 or member_index >= party.size():
		return 0
	if member_index == leader_index:
		return 0
	var character: CharacterData = party[member_index]
	if character == null:
		return 0
	var skill_total: int = 0
	var skill_count: int = 0
	for raw_skill: Variant in character.skills.values():
		if raw_skill is Dictionary:
			skill_total += int((raw_skill as Dictionary).get("level", 0))
			skill_count += 1
	var average_skill: float = float(skill_total) / float(maxi(1, skill_count))
	var health_factor: float = 0.65 + float(character.health) / 250.0
	var status_factor: float = 1.0 if character.is_slave else 1.15
	return maxi(3, roundi((4.0 + average_skill * 1.35) * health_factor * status_factor))


func get_slave_sale_value(member_index: int) -> int:
	# Compatibility alias: Brûleur Bastions can buy free companions as well as
	# people who were already enslaved.
	return get_burner_sale_value(member_index)


func sell_slave_to_burners(member_index: int, bastion_key: String = "") -> Dictionary:
	var resolved_key: String = bastion_key if not bastion_key.is_empty() else current_bastion_key
	if not is_burner_bastion(resolved_key):
		return {"success": false, "message": "Ce Bastion n'achète pas de personnes."}
	if member_index < 0 or member_index >= party.size():
		return {"success": false, "message": "Membre introuvable."}
	if member_index == leader_index:
		return {"success": false, "message": "Le leader ne peut pas être vendu."}
	var character: CharacterData = party[member_index]
	if character == null:
		return {"success": false, "message": "Membre introuvable."}
	var was_slave: bool = character.is_slave
	var price: int = get_burner_sale_value(member_index)
	var sold_name: String = character.display_name

	# The sold person remains a persistent character in the local Brûleur market.
	# A free companion becomes enslaved at the moment of sale; if encountered or
	# bought again later, their history, skills, equipment and relationships remain.
	character.is_slave = true
	character.slave_treatment = "normal"
	var subject_stress: int = 22 if was_slave else 48
	character.conditions["stress"] = clampi(int(character.conditions.get("stress", 0)) + subject_stress, 0, 100)

	if not remove_party_member(member_index):
		return {"success": false, "message": "La vente a échoué."}
	add_shared_item("pieces", price)
	_add_sold_character_to_burner_market(character, resolved_key, price, was_slave)
	_apply_slavery_morale_event("sell_slave" if was_slave else "sell_free", character)
	var status_text: String = "esclave" if was_slave else "compagnon libre"
	var message: String = "%s (%s) est vendu aux Brûleurs pour %d pièce(s)." % [sold_name, status_text, price]
	bastion_last_report = message if bastion_last_report.is_empty() else "%s %s" % [bastion_last_report, message]
	return {"success": true, "message": message}


func _add_sold_character_to_burner_market(character: CharacterData, bastion_key: String, sale_price: int, was_slave: bool) -> void:
	if character == null or bastion_key.is_empty():
		return
	var pool: Array = bastion_slave_candidates.get(bastion_key, [])
	var resale_price: int = maxi(sale_price + 2, roundi(float(sale_price) * 1.45))
	var candidate: Dictionary = {
		"candidate_id": "sold_%s_%s" % [str(absi(int(bastion_key.hash()))), character.character_id],
		"character": character,
		"slave_price": resale_price,
		"entry_cost": resale_price,
		"background": "%s a été vendu aux Brûleurs par votre groupe%s." % [character.display_name, " alors qu'il était déjà esclave" if was_slave else " alors qu'il était libre"]
	}
	pool.append(candidate)
	bastion_slave_candidates[bastion_key] = pool


func release_slave(character_id: String) -> bool:
	if character_id.is_empty():
		return false
	for character: CharacterData in party:
		if character != null and character.character_id == character_id and character.is_slave:
			character.is_slave = false
			character.slave_treatment = "normal"
			_apply_slavery_morale_event("free_slave", character)
			var message: String = "%s reçoit sa liberté." % character.display_name
			bastion_last_report = message if bastion_last_report.is_empty() else "%s %s" % [bastion_last_report, message]
			return true
	return false


func _change_character_morale(character: CharacterData, morale_delta: int) -> void:
	if character == null or morale_delta == 0:
		return
	# Morale is represented by the inverse of stress throughout the current UI.
	# Positive morale therefore reduces stress; negative morale raises it.
	var current_stress: int = int(character.conditions.get("stress", 0))
	character.conditions["stress"] = clampi(current_stress - morale_delta, 0, 100)


func _apply_slavery_morale_event(event_id: String, subject: CharacterData = null) -> void:
	for member: CharacterData in party:
		if member == null:
			continue
		var morale_delta: int = 0
		var is_altruistic: bool = member.has_tag("altruistic")
		var is_slaver: bool = member.has_tag("pro_slavery")
		match event_id:
			"buy_slave":
				if is_slaver:
					morale_delta = 10
				elif is_altruistic:
					morale_delta = -7
			"free_slave":
				if member == subject:
					morale_delta = 16
				elif is_altruistic:
					# Altruists gain roughly twice the morale of an ordinary companion.
					morale_delta = 12
				elif is_slaver:
					morale_delta = -8
				else:
					morale_delta = 6
			"sell_slave":
				if is_slaver:
					morale_delta = 3
				elif is_altruistic:
					morale_delta = -12
				else:
					morale_delta = -6
			"sell_free":
				if is_slaver:
					morale_delta = 4
				elif is_altruistic:
					# Selling a free companion into slavery is devastating to altruists.
					morale_delta = -42
				else:
					morale_delta = -20
		_change_character_morale(member, morale_delta)


func get_bastion_recruit_candidates(bastion_key: String = "") -> Array[Dictionary]:
	var resolved_key: String = bastion_key if not bastion_key.is_empty() else current_bastion_key
	var result: Array[Dictionary] = []
	if resolved_key.is_empty():
		return result
	var raw_candidates: Array = bastion_recruit_candidates.get(resolved_key, [])
	for raw_entry: Variant in raw_candidates:
		if raw_entry is Dictionary:
			result.append(raw_entry as Dictionary)
	return result


func hire_bastion_candidate(candidate_id: String, bastion_key: String = "") -> Dictionary:
	var resolved_key: String = bastion_key if not bastion_key.is_empty() else current_bastion_key
	if resolved_key.is_empty() or candidate_id.is_empty():
		return {"success": false, "message": "Candidat introuvable."}
	if party.size() >= BASTION_PARTY_LIMIT:
		return {"success": false, "message": "Le groupe est déjà au maximum de %d membres." % BASTION_PARTY_LIMIT}

	var candidates: Array = bastion_recruit_candidates.get(resolved_key, [])
	var candidate_index: int = -1
	var candidate_entry: Dictionary = {}
	for i: int in range(candidates.size()):
		var entry: Dictionary = candidates[i] as Dictionary
		if String(entry.get("candidate_id", "")) == candidate_id:
			candidate_index = i
			candidate_entry = entry
			break
	if candidate_index < 0:
		return {"success": false, "message": "Cette personne n'est plus disponible."}

	var entry_cost: int = maxi(0, int(candidate_entry.get("entry_cost", 0)))
	if get_expedition_item_quantity("pieces") < entry_cost:
		return {"success": false, "message": "Il manque des pièces pour payer son prix d'entrée (%d)." % entry_cost}
	var recruit: CharacterData = candidate_entry.get("character") as CharacterData
	if recruit == null:
		return {"success": false, "message": "Le dossier de cette recrue est invalide."}

	if entry_cost > 0:
		remove_expedition_item("pieces", entry_cost)
	if not add_npc(recruit):
		if entry_cost > 0:
			add_shared_item("pieces", entry_cost)
		return {"success": false, "message": "Le recrutement a échoué."}

	candidates.remove_at(candidate_index)
	bastion_recruit_candidates[resolved_key] = candidates
	bastion_reputation[resolved_key] = clampi(int(bastion_reputation.get(resolved_key, 0)) + 1, -20, 20)
	var message: String = "%s rejoint l'expédition pour %d pièce(s)." % [recruit.display_name, entry_cost]
	bastion_last_report = message if bastion_last_report.is_empty() else "%s %s" % [bastion_last_report, message]
	return {"success": true, "message": message}


func remove_expedition_item(item_id: String, quantity: int) -> int:
	if quantity <= 0 or item_id.is_empty():
		return 0
	var remaining: int = quantity
	var removed_total: int = 0
	var removed: int = _remove_item_from_inventory(shared_inventory, item_id, remaining)
	removed_total += removed
	remaining -= removed
	if remaining <= 0:
		return removed_total
	for character: CharacterData in party:
		if remaining <= 0:
			break
		removed = _remove_item_from_inventory(character.inventory, item_id, remaining)
		removed_total += removed
		remaining -= removed
	return removed_total


func resolve_bastion_phase(bastion_key: String, turn_number_value: int) -> Dictionary:
	var result: Dictionary = {"messages": [], "intel_radius": 0, "recruited": false, "candidates_found": 0}
	if bastion_key.is_empty():
		return result
	current_bastion_key = bastion_key
	_ensure_bastion_market(bastion_key)
	_ensure_bastion_member_state()
	_maybe_restock_bastion_market(bastion_key, turn_number_value)

	# Paid services are resolved first. This makes their visible fixed cost reliable:
	# a trader cannot accidentally spend the last coins that were already committed
	# to a bed or the infirmary during the same phase.
	for member_index: int in range(party.size()):
		var service_task: String = get_bastion_assignment(member_index)
		if service_task == "rest":
			_resolve_bastion_rest(member_index, result)
		elif service_task == "heal":
			_resolve_bastion_healing(member_index, result)
		elif service_task == "train":
			_resolve_bastion_training(member_index, bastion_key, turn_number_value, result)

	var recruiters: Array[int] = []
	var traders: Array[int] = []
	var inquiry_successes: int = 0
	for member_index: int in range(party.size()):
		var task_id: String = get_bastion_assignment(member_index)
		match task_id:
			"work":
				_resolve_bastion_work(member_index, bastion_key, turn_number_value, result)
			"recruit":
				recruiters.append(member_index)
			"inquire":
				inquiry_successes += _resolve_bastion_inquiry(member_index, bastion_key, turn_number_value, result)
			"trade":
				traders.append(member_index)
			_:
				pass

	if not recruiters.is_empty():
		_resolve_bastion_recruitment(recruiters, bastion_key, turn_number_value, result)
	if inquiry_successes > 0:
		result["intel_radius"] = clampi(2 + inquiry_successes, 2, 6)

	# The market plan is shared. Assigning several companions to MARCHANDER does not
	# duplicate the shopping list: the best negotiator leads and the others assist.
	if not traders.is_empty():
		_resolve_bastion_trade_team(traders, bastion_key, turn_number_value, result)
	elif bastion_market_reserved_pieces > 0:
		_finish_bastion_market_reservation(0)

	_rebuild_bastion_training_reservations_for_next_phase()

	var message_strings: Array[String] = []
	for raw_message: Variant in result.get("messages", []):
		message_strings.append(String(raw_message))
	bastion_last_report = "\n".join(PackedStringArray(message_strings))
	if bastion_last_report.is_empty():
		bastion_last_report = "La phase s'est écoulée sans résultat notable."
	var related_character_ids: Array[String] = []
	for member_index: int in range(party.size()):
		if get_bastion_assignment(member_index).is_empty():
			continue
		var related_character: CharacterData = party[member_index]
		if related_character != null and not related_character.character_id.is_empty():
			related_character_ids.append(related_character.character_id)
	add_expedition_journal_entry(
		turn_number_value,
		"Halte au Bastion",
		bastion_last_report,
		"Bastion",
		"normal",
		related_character_ids
	)
	return result


func _resolve_bastion_rest(member_index: int, result: Dictionary) -> void:
	if member_index < 0 or member_index >= party.size():
		return
	var character: CharacterData = party[member_index]
	var level_id: String = get_bastion_rest_level(member_index)
	var level: Dictionary = BASTION_DEFINITIONS.get_rest_level(level_id)
	if level.is_empty():
		level = BASTION_DEFINITIONS.get_rest_level(BASTION_DEFINITIONS.default_rest_level_id())
	var rest_cost: int = get_bastion_rest_cost(member_index, current_bastion_key)
	if get_expedition_item_quantity("pieces") < rest_cost:
		(result["messages"] as Array).append("%s n'a pas pu payer son repos %s (%d pièce(s))." % [character.display_name, String(level.get("name", "STANDARD")), rest_cost])
		return
	if rest_cost > 0:
		remove_expedition_item("pieces", rest_cost)

	var fatigue_before: int = int(character.conditions.get("fatigue", 0))
	var stress_before: int = int(character.conditions.get("stress", 0))
	var cold_before: int = int(character.conditions.get("cold", 0))
	var profile: Dictionary = get_bastion_profile(current_bastion_key)
	var local_quality: float = float(profile.get("rest_quality", 1.0))
	var recovery_quality: float = local_quality * float(level.get("recovery_multiplier", 1.0))
	var stress_quality: float = local_quality * float(level.get("stress_multiplier", 1.0))
	var cold_quality: float = local_quality * float(level.get("cold_multiplier", 1.0))
	var recovery: int = roundi(28.0 * recovery_quality)
	var endurance: int = character.get_skill_level("endurance")
	var composure: int = character.get_skill_level("composure")
	recovery += endurance + int(floor(float(composure) * 0.5))
	if character.has_tag("rest_penalty"):
		recovery = roundi(float(recovery) * 0.75)
	if character.has_tag("rest_bonus"):
		recovery = roundi(float(recovery) * 1.20)
	character.conditions["fatigue"] = maxi(0, fatigue_before - recovery)
	character.conditions["stress"] = maxi(0, stress_before - roundi(float(12 + composure) * stress_quality))
	character.conditions["cold"] = maxi(0, cold_before - roundi(20.0 * cold_quality))
	var fatigue_recovered: int = fatigue_before - int(character.conditions.get("fatigue", 0))
	var stress_recovered: int = stress_before - int(character.conditions.get("stress", 0))
	(result["messages"] as Array).append("%s s'est reposé (%s, %d pièce(s)) : fatigue -%d, stress -%d." % [character.display_name, String(level.get("name", "STANDARD")), rest_cost, fatigue_recovered, stress_recovered])


func _resolve_bastion_training(member_index: int, bastion_key: String, turn_number_value: int, result: Dictionary) -> void:
	if member_index < 0 or member_index >= party.size():
		return
	var character: CharacterData = party[member_index]
	var skill_id: String = get_bastion_training_skill(member_index, bastion_key)
	if skill_id.is_empty():
		_release_bastion_training_reservation(member_index)
		bastion_assignments[character.character_id] = ""
		(result["messages"] as Array).append("%s n'a trouvé aucun enseignement disponible dans ce Bastion." % character.display_name)
		return
	if character.get_skill_base_level(skill_id) >= CharacterDefinitions.MAX_SKILL_LEVEL:
		_release_bastion_training_reservation(member_index)
		bastion_assignments[character.character_id] = ""
		(result["messages"] as Array).append("%s maîtrise déjà %s au maximum; aucune pièce n'a été dépensée." % [character.display_name, CharacterDefinitions.skill_name(skill_id)])
		return
	var training_cost: int = get_bastion_training_cost(member_index, bastion_key)
	if not _consume_bastion_training_reservation(member_index, training_cost):
		_release_bastion_training_reservation(member_index)
		bastion_assignments[character.character_id] = ""
		(result["messages"] as Array).append("%s n'a pas pu financer l'entraînement en %s (%d pièce(s))." % [character.display_name, CharacterDefinitions.skill_name(skill_id), training_cost])
		return

	var profile: Dictionary = get_bastion_profile(bastion_key)
	var specialization: String = String(profile.get("specialization", ""))
	var training_option: Dictionary = BASTION_DEFINITIONS.get_training_option(specialization, skill_id)
	var xp_range: Array = training_option.get("xp", [18, 26])
	var rng := RandomNumberGenerator.new()
	rng.seed = turn_number_value * 1061 + member_index * 233 + absi(int(bastion_key.hash())) + absi(int(skill_id.hash()))
	var raw_xp: int = rng.randi_range(int(xp_range[0]), int(xp_range[1])) if xp_range.size() >= 2 else 20
	var training_quality: float = float(profile.get("training_quality", 1.0))
	var xp_gain: int = maxi(1, roundi(float(raw_xp) * training_quality))
	var level_before: int = character.get_skill_base_level(skill_id)
	character.add_skill_xp(skill_id, xp_gain)
	var level_after: int = character.get_skill_base_level(skill_id)
	var fatigue_gain: int = rng.randi_range(3, 6)
	character.conditions["fatigue"] = clampi(int(character.conditions.get("fatigue", 0)) + fatigue_gain, 0, 100)
	var message: String = "%s s'est entraîné en %s pour %d pièce(s) : +%d XP, fatigue +%d." % [character.display_name, CharacterDefinitions.skill_name(skill_id), training_cost, xp_gain, fatigue_gain]
	if level_after > level_before:
		message += " Niveau %d atteint." % level_after
	(result["messages"] as Array).append(message)


func _resolve_bastion_healing(member_index: int, result: Dictionary) -> void:
	if member_index < 0 or member_index >= party.size():
		return
	var character: CharacterData = party[member_index]
	var treatment_cost: int = get_bastion_service_cost("heal", current_bastion_key)
	var tracked_conditions: Array[String] = ["pain", "bleeding", "infection", "disease", "indigestion"]
	var needs_treatment: bool = character.health < 100
	for condition_id: String in tracked_conditions:
		if int(character.conditions.get(condition_id, 0)) > 0:
			needs_treatment = true
			break
	if not needs_treatment:
		(result["messages"] as Array).append("%s s'est présenté aux soins mais aucun traitement n'était nécessaire; aucune pièce n'a été dépensée." % character.display_name)
		return
	if get_expedition_item_quantity("pieces") < treatment_cost:
		(result["messages"] as Array).append("%s n'a pas pu payer les soins du Bastion (%d pièce(s))." % [character.display_name, treatment_cost])
		return
	if treatment_cost > 0:
		remove_expedition_item("pieces", treatment_cost)

	var profile: Dictionary = get_bastion_profile(current_bastion_key)
	var healing_quality: float = float(profile.get("healing_quality", 1.0))
	var health_before: int = character.health
	var pain_before: int = int(character.conditions.get("pain", 0))
	var bleeding_before: int = int(character.conditions.get("bleeding", 0))
	var infection_before: int = int(character.conditions.get("infection", 0))
	var disease_before: int = int(character.conditions.get("disease", 0))
	character.conditions["pain"] = maxi(0, pain_before - roundi(24.0 * healing_quality))
	character.conditions["bleeding"] = maxi(0, bleeding_before - roundi(50.0 * healing_quality))
	character.conditions["infection"] = maxi(0, infection_before - roundi(18.0 * healing_quality))
	character.conditions["disease"] = maxi(0, disease_before - roundi(12.0 * healing_quality))
	character.conditions["indigestion"] = maxi(0, int(character.conditions.get("indigestion", 0)) - roundi(18.0 * healing_quality))
	character.health = mini(100, character.health + maxi(1, roundi(5.0 * healing_quality)))
	character.conditions["fatigue"] = maxi(0, int(character.conditions.get("fatigue", 0)) - roundi(8.0 * healing_quality))
	var details: Array[String] = []
	if character.health > health_before:
		details.append("santé +%d" % (character.health - health_before))
	if int(character.conditions.get("pain", 0)) < pain_before:
		details.append("douleur -%d" % (pain_before - int(character.conditions.get("pain", 0))))
	if int(character.conditions.get("bleeding", 0)) < bleeding_before:
		details.append("saignement réduit")
	if int(character.conditions.get("infection", 0)) < infection_before:
		details.append("infection réduite")
	if int(character.conditions.get("disease", 0)) < disease_before:
		details.append("maladie réduite")
	var detail_text: String = ", ".join(PackedStringArray(details)) if not details.is_empty() else "état stabilisé"
	(result["messages"] as Array).append("%s a reçu des soins pour %d pièce(s) : %s." % [character.display_name, treatment_cost, detail_text])


func _resolve_bastion_work(member_index: int, bastion_key: String, turn_number_value: int, result: Dictionary) -> void:
	if member_index < 0 or member_index >= party.size():
		return
	var character: CharacterData = party[member_index]
	var work_id: String = get_bastion_work_type(member_index)
	var work: Dictionary = BASTION_DEFINITIONS.get_work_type(work_id)
	if work.is_empty():
		return
	if not is_bastion_work_available(work_id, bastion_key):
		(result["messages"] as Array).append("%s n'a pas de poste disponible dans ce type de Bastion." % character.display_name)
		return

	# Assignment means actual work. Skills and condition change output and danger,
	# not the chance of being admitted to the workplace.
	var efficiency: float = get_member_task_efficiency(member_index)
	var mastery: float = _bastion_work_mastery(character, work)
	var effective_mastery: float = clampf(mastery * efficiency, 0.0, 1.0)
	var local_modifier: Dictionary = _get_bastion_work_modifier(bastion_key, work_id)
	var wage_multiplier: float = float(local_modifier.get("wage", 1.0))
	var bonus_multiplier_local: float = float(local_modifier.get("bonus", 1.0))
	var risk_multiplier_local: float = float(local_modifier.get("risk", 1.0))
	var rng := RandomNumberGenerator.new()
	rng.seed = turn_number_value * 821 + member_index * 197 + absi(int(bastion_key.hash())) + absi(int(work_id.hash()))

	var wage_range: Array = work.get("wage", [1, 2])
	var wage_min: int = int(wage_range[0]) if wage_range.size() > 0 else 1
	var wage_max: int = int(wage_range[1]) if wage_range.size() > 1 else wage_min
	var wage_progress: float = clampf(0.12 + effective_mastery * 0.76 + rng.randf_range(-0.12, 0.12), 0.0, 1.0)
	var wage: int = roundi(lerpf(float(wage_min), float(wage_max), wage_progress) * wage_multiplier)
	wage = maxi(1, wage)
	add_shared_item("pieces", wage)

	var fatigue_range: Array = work.get("fatigue", [6, 10])
	var fatigue_min: int = int(fatigue_range[0]) if fatigue_range.size() > 0 else 6
	var fatigue_max: int = int(fatigue_range[1]) if fatigue_range.size() > 1 else fatigue_min
	var fatigue_gain: int = rng.randi_range(fatigue_min, fatigue_max)
	var endurance_level: int = character.get_skill_level("endurance")
	fatigue_gain = maxi(2, fatigue_gain - int(floor(float(endurance_level) * 0.55)))
	character.conditions["fatigue"] = clampi(int(character.conditions.get("fatigue", 0)) + fatigue_gain, 0, 100)
	if character.is_slave and character.slave_treatment == "harsh":
		character.conditions["fatigue"] = clampi(int(character.conditions.get("fatigue", 0)) + 2, 0, 100)
		character.conditions["stress"] = clampi(int(character.conditions.get("stress", 0)) + 4, 0, 100)

	# Better workers are safer, while already exhausted or injured workers remain vulnerable.
	var base_risk: float = float(work.get("injury_chance", 0.05))
	var condition_risk: float = 1.22 - efficiency * 0.22
	var accident_chance: float = clampf(base_risk * (1.0 - effective_mastery * 0.58) * condition_risk * risk_multiplier_local, 0.006, 0.22)
	var accident_text: String = ""
	if rng.randf() < accident_chance:
		match work_id:
			"forge":
				var pain_gain: int = rng.randi_range(4, 10)
				character.conditions["pain"] = clampi(int(character.conditions.get("pain", 0)) + pain_gain, 0, 100)
				character.health = maxi(1, character.health - rng.randi_range(1, 4))
				accident_text = " Accident à la forge : brûlure ou choc."
			"mycelium_press":
				character.conditions["intoxication"] = clampi(int(character.conditions.get("intoxication", 0)) + rng.randi_range(5, 14), 0, 100)
				if rng.randf() < 0.55:
					character.conditions["disease"] = clampi(int(character.conditions.get("disease", 0)) + rng.randi_range(2, 7), 0, 100)
				accident_text = " Exposition aux fractions du mycélium."
			"insect_works":
				if rng.randf() < 0.35:
					character.conditions["disease"] = clampi(int(character.conditions.get("disease", 0)) + rng.randi_range(2, 5), 0, 100)
					accident_text = " Exposition à une couvée malade."
				else:
					character.conditions["indigestion"] = clampi(int(character.conditions.get("indigestion", 0)) + rng.randi_range(2, 7), 0, 100)
					accident_text = " Mauvaise exposition aux cuves d'insectes."

	var rewards: Dictionary = {}
	var skill_bonus_multiplier: float = 0.70 + effective_mastery * 0.90
	var total_bonus_multiplier: float = skill_bonus_multiplier * bonus_multiplier_local
	for raw_bonus: Variant in work.get("bonuses", []):
		if not (raw_bonus is Dictionary):
			continue
		var bonus: Dictionary = raw_bonus as Dictionary
		var adjusted_bonus_chance: float = clampf(float(bonus.get("chance", 0.0)) * total_bonus_multiplier, 0.0, 0.92)
		if rng.randf() > adjusted_bonus_chance:
			continue
		var item_id: String = String(bonus.get("item_id", ""))
		if item_id.is_empty() or not InventoryDefinitions.item_exists(item_id):
			continue
		var quantity_range: Array = bonus.get("quantity", [1, 1])
		var quantity_min: int = int(quantity_range[0]) if quantity_range.size() > 0 else 1
		var quantity_max: int = int(quantity_range[1]) if quantity_range.size() > 1 else quantity_min
		var quantity: int = rng.randi_range(quantity_min, quantity_max)
		if effective_mastery >= 0.72 and quantity_max > quantity_min and rng.randf() < 0.35:
			quantity = quantity_max
		add_shared_item(item_id, quantity)
		rewards[item_id] = int(rewards.get(item_id, 0)) + quantity

	var xp_skill: String = String(work.get("xp_skill", ""))
	var xp_range: Array = work.get("xp", [0, 0])
	if not xp_skill.is_empty() and xp_range.size() >= 2:
		character.add_skill_xp(xp_skill, rng.randi_range(int(xp_range[0]), int(xp_range[1])))

	var reward_text: String = _bastion_quantity_summary(rewards)
	var quality_word: String = "correct"
	if effective_mastery >= 0.75:
		quality_word = "excellent"
	elif effective_mastery >= 0.50:
		quality_word = "bon"
	elif effective_mastery < 0.25:
		quality_word = "médiocre"
	var message: String = "%s a travaillé à %s : rendement %s, %d pièce(s), fatigue +%d" % [character.display_name, String(work.get("name", work_id)), quality_word, wage, fatigue_gain]
	if not reward_text.is_empty():
		message += " + %s" % reward_text
	message += ".%s" % accident_text
	(result["messages"] as Array).append(message)
	bastion_reputation[bastion_key] = clampi(int(bastion_reputation.get(bastion_key, 0)) + 1, -20, 20)


func _bastion_work_mastery(character: CharacterData, work: Dictionary) -> float:
	var weights: Dictionary = work.get("skill_weights", {})
	var mastery: float = 0.0
	if weights.is_empty():
		var skills: Array = work.get("skills", [])
		if not skills.is_empty():
			var total: float = 0.0
			for raw_skill: Variant in skills:
				total += float(character.get_skill_level(String(raw_skill)))
			mastery = (total / float(skills.size())) / 10.0
	else:
		var weighted_total: float = 0.0
		var weight_total: float = 0.0
		for raw_skill_id: Variant in weights.keys():
			var skill_id: String = String(raw_skill_id)
			var weight: float = float(weights.get(raw_skill_id, 0.0))
			weighted_total += float(character.get_skill_level(skill_id)) * weight
			weight_total += weight
		if weight_total > 0.0:
			mastery = (weighted_total / weight_total) / 10.0
	mastery += CharacterContext.bastion_work_mastery_bonus(character, String(work.get("id", "")))
	return clampf(mastery, 0.0, 1.0)


func _resolve_bastion_inquiry(member_index: int, bastion_key: String, turn_number_value: int, result: Dictionary) -> int:
	if member_index < 0 or member_index >= party.size():
		return 0
	var character: CharacterData = party[member_index]
	var skill_ids: Array = BASTION_DEFINITIONS.get_task("inquire").get("skills", [])
	var skill: int = get_member_best_skill(member_index, skill_ids)
	var effective: float = float(skill) * get_member_task_efficiency(member_index)
	var profile: Dictionary = get_bastion_profile(bastion_key)
	var social: String = String(profile.get("social", "neutre"))
	var social_bonus: float = 0.0
	if social == "accueillant":
		social_bonus = 0.08
	elif social == "hostile":
		social_bonus = -0.08
	var rng := RandomNumberGenerator.new()
	rng.seed = turn_number_value * 1747 + member_index * 313 + absi(int(bastion_key.hash()))
	var success_chance: float = clampf(0.28 + effective * 0.065 + social_bonus + CharacterContext.bastion_inquiry_chance_bonus(character), 0.12, 0.96)
	character.conditions["fatigue"] = clampi(int(character.conditions.get("fatigue", 0)) + 2, 0, 100)
	if rng.randf() <= success_chance:
		(result["messages"] as Array).append("%s a obtenu des informations fiables sur les routes, les dangers et les passages autour du Bastion." % character.display_name)
		return 1
	(result["messages"] as Array).append("%s a surtout récolté des rumeurs contradictoires." % character.display_name)
	return 0


func _resolve_bastion_recruitment(recruiters: Array[int], bastion_key: String, turn_number_value: int, result: Dictionary) -> void:
	if party.size() >= BASTION_PARTY_LIMIT:
		(result["messages"] as Array).append("Le groupe est déjà trop nombreux pour recruter quelqu'un de plus.")
		return
	var pool: Array = bastion_recruit_candidates.get(bastion_key, [])
	if pool.size() >= 6:
		(result["messages"] as Array).append("Les recruteurs ont déjà six contacts sérieux à présenter. Il faut d'abord examiner leurs fiches.")
		return

	var best_rating: float = 0.0
	var lead_index: int = recruiters[0]
	for member_index: int in recruiters:
		if member_index < 0 or member_index >= party.size():
			continue
		var skills: Array = BASTION_DEFINITIONS.get_task("recruit").get("skills", [])
		var rating: float = float(get_member_best_skill(member_index, skills)) * get_member_task_efficiency(member_index)
		rating += CharacterContext.bastion_recruit_rating_bonus(party[member_index])
		if rating > best_rating:
			best_rating = rating
			lead_index = member_index
		party[member_index].conditions["fatigue"] = clampi(int(party[member_index].conditions.get("fatigue", 0)) + 3, 0, 100)

	var reputation: int = int(bastion_reputation.get(bastion_key, 0))
	var profile: Dictionary = get_bastion_profile(bastion_key)
	var social_modifier: float = float(profile.get("recruit_modifier", 0.0))
	var chance: float = clampf(0.30 + best_rating * 0.07 + float(maxi(0, recruiters.size() - 1)) * 0.06 + float(reputation) * 0.008 + social_modifier, 0.12, 0.95)
	var rng := RandomNumberGenerator.new()
	rng.seed = turn_number_value * 3253 + lead_index * 419 + absi(int(bastion_key.hash()))
	if rng.randf() > chance:
		(result["messages"] as Array).append("Les recruteurs n'ont trouvé aucun candidat assez sérieux pour présenter une fiche.")
		return

	var found_count: int = 1
	if recruiters.size() >= 2 and rng.randf() < 0.30 + best_rating * 0.03:
		found_count += 1
	found_count = mini(found_count, 6 - pool.size())
	for _candidate_number: int in range(found_count):
		pool.append(_create_bastion_recruit_candidate(bastion_key, turn_number_value, rng))
	bastion_recruit_candidates[bastion_key] = pool
	result["candidates_found"] = found_count
	(result["messages"] as Array).append("Les recruteurs ont trouvé %d candidat(s). Leurs fiches sont maintenant disponibles au Bastion." % found_count)


func _create_bastion_recruit_candidate(bastion_key: String, turn_number_value: int, rng: RandomNumberGenerator) -> Dictionary:
	var archetype: Dictionary = BASTION_DEFINITIONS.RECRUIT_ARCHETYPES[rng.randi_range(0, BASTION_DEFINITIONS.RECRUIT_ARCHETYPES.size() - 1)]
	var favored_skills: Array[String] = []
	for raw_skill: Variant in archetype.get("skills", []):
		favored_skills.append(String(raw_skill))
	# Choose sex first, then draw both the name and portrait from matching pools.
	# Sex remains an internal character property and is not printed on character cards.
	var recruit_sex: String = "Femme" if rng.randi_range(0, 1) == 0 else "Homme"
	var recruit_names: Array[String] = BASTION_DEFINITIONS.get_recruit_names_for_sex(recruit_sex)
	var recruit_name: String = recruit_names[rng.randi_range(0, recruit_names.size() - 1)]
	var recruit: CharacterData = CharacterGenerator.create_npc(
		rng.randi_range(19, 58),
		recruit_name,
		favored_skills,
		rng.randi(),
		recruit_sex
	)
	recruit.occupation_id = BASTION_DEFINITIONS.get_recruit_occupation_for_sex(archetype, recruit_sex)
	var background_data: Dictionary = _roll_bastion_recruit_background(recruit, rng)
	recruit.background_id = String(background_data.get("origin", "Rencontré dans un Bastion"))

	# A recruit carrying a bow usually brings at least a few arrows with it. The
	# equipment is part of the profile and stays with the character when hired.
	var has_bow: bool = false
	for entry: Dictionary in recruit.inventory:
		if String(entry.get("item_id", "")) == "hunting_bow":
			has_bow = true
			break
	if has_bow and rng.randf() < 0.80:
		recruit.inventory.append({"item_id": "rifle_ammo", "quantity": rng.randi_range(3, 9)})

	var skill_sum: int = 0
	for skill_id: String in favored_skills:
		skill_sum += recruit.get_skill_level(skill_id)
	var equipment_value: int = 3 if has_bow else 0
	var entry_cost: int = clampi(2 + int(floor(float(skill_sum) * 0.55)) + equipment_value + rng.randi_range(0, 2), 2, 14)
	var candidate_id: String = "%s_%d_%d" % [str(absi(int(bastion_key.hash()))), turn_number_value, rng.randi()]
	return {
		"candidate_id": candidate_id,
		"character": recruit,
		"entry_cost": entry_cost,
		"found_turn": turn_number_value,
		"background": String(background_data.get("story", ""))
	}


func _roll_bastion_recruit_background(recruit: CharacterData, rng: RandomNumberGenerator) -> Dictionary:
	var occupation_name: String = recruit.occupation_id if not recruit.occupation_id.is_empty() else "voyageur"
	var backgrounds: Array[Dictionary] = [
		{
			"origin": "Originaire du Bastion",
			"story": "A grandi derrière des murailles et a travaillé comme %s avant de chercher une place dans une expédition." % occupation_name
		},
		{
			"origin": "Survivant des routes",
			"story": "A vécu plusieurs années entre convois et campements. Son dernier groupe s'est dispersé et il cherche à repartir." 
		},
		{
			"origin": "Réfugié d'un autre Bastion",
			"story": "Vient d'un Bastion plus lointain et vit de petits contrats depuis son arrivée ici." 
		},
		{
			"origin": "Ancien caravaneur",
			"story": "A accompagné des convois de ravitaillement et connaît le prix d'une mauvaise route comme celui d'un bon compagnon." 
		},
		{
			"origin": "Ouvrier itinérant",
			"story": "Passe de Bastion en Bastion en vendant son savoir-faire de %s et cherche désormais un groupe stable." % occupation_name
		},
		{
			"origin": "Indépendant",
			"story": "Travaille seul depuis assez longtemps pour savoir que les routes finissent par coûter plus cher que les compromis." 
		}
	]
	return backgrounds[rng.randi_range(0, backgrounds.size() - 1)].duplicate(true)


func _resolve_bastion_trade_team(trader_indices: Array[int], bastion_key: String, turn_number_value: int, result: Dictionary) -> void:
	if trader_indices.is_empty():
		return
	var lead_index: int = trader_indices[0]
	var best_rating: float = -1.0
	for member_index: int in trader_indices:
		var rating: float = _bastion_trade_rating(member_index)
		if rating > best_rating:
			best_rating = rating
			lead_index = member_index
	var lead: CharacterData = party[lead_index]
	var plan: Dictionary = get_bastion_group_trade_plan()
	var buy_plan: Dictionary = plan.get("buy", {})
	var sell_plan: Dictionary = plan.get("sell", {})
	var coin_budget: int = clampi(int(plan.get("coin_budget", 0)), 0, maxi(0, bastion_market_reserved_pieces))
	if buy_plan.is_empty() and sell_plan.is_empty():
		_finish_bastion_market_reservation(0)
		(result["messages"] as Array).append("%s a parcouru le marché sans directive précise." % lead.display_name)
		return

	_ensure_bastion_market(bastion_key)
	var market: Dictionary = bastion_markets.get(bastion_key, {})
	var stock: Dictionary = market.get("stock", {})
	var merchant_skill: float = float(market.get("merchant_skill", 5))
	var patience: float = float(market.get("merchant_patience", 1.0))
	var reputation: int = int(bastion_reputation.get(bastion_key, 0))
	var assistant_bonus: float = minf(0.14, float(maxi(0, trader_indices.size() - 1)) * 0.045)
	var rng := RandomNumberGenerator.new()
	rng.seed = turn_number_value * 6151 + lead_index * 733 + trader_indices.size() * 97 + absi(int(bastion_key.hash()))
	var advantage: float = clampf((best_rating - merchant_skill) * 0.045 + float(reputation) * 0.006 + assistant_bonus, -0.30, 0.34)
	var sale_acceptance: float = clampf((0.58 + advantage) * patience, 0.18, 0.96)
	var purchase_success: float = clampf((0.72 + advantage * 0.65) * patience, 0.30, 0.99)

	var sold_summary: Dictionary = {}
	var bought_summary: Dictionary = {}
	var sale_proceeds: int = 0
	for raw_item_id: Variant in sell_plan.keys():
		var item_id: String = String(raw_item_id)
		if item_id == "pieces" or not BASTION_DEFINITIONS.can_market_buy_from_expedition(item_id):
			continue
		var requested: int = mini(int(sell_plan.get(raw_item_id, 0)), get_expedition_item_quantity(item_id))
		if requested <= 0:
			continue
		var item_knowledge: float = float(_bastion_trade_team_knowledge(trader_indices, item_id))
		var item_advantage: float = clampf(advantage + (item_knowledge - merchant_skill) * 0.018, -0.36, 0.38)
		var local_stock: int = maxi(0, int(stock.get(item_id, 0)))
		var accepted: int = 0
		var proceeds: int = 0
		var reference_value: int = BASTION_DEFINITIONS.get_market_sell_value(item_id)
		for _unit: int in range(requested):
			var live_stock: int = local_stock + accepted
			var supply_multiplier: float = BASTION_DEFINITIONS.get_market_value_multiplier(item_id, live_stock) if BASTION_DEFINITIONS.MARKET_CATALOG.has(item_id) else 1.0
			var scarcity_bonus: float = clampf((supply_multiplier - 1.0) * 0.22, -0.10, 0.13)
			var item_sale_acceptance: float = clampf(sale_acceptance + item_advantage * 0.22 + scarcity_bonus, 0.12, 0.98)
			if rng.randf() > item_sale_acceptance:
				continue
			var unit_sale_value: int = maxi(1, roundi(float(reference_value) * supply_multiplier * (1.0 + item_advantage * 0.55 + rng.randf_range(-0.12, 0.12))))
			accepted += 1
			proceeds += unit_sale_value
		if accepted <= 0:
			continue
		accepted = remove_expedition_item(item_id, accepted)
		if accepted <= 0:
			continue
		sale_proceeds += proceeds
		add_shared_item("pieces", proceeds)
		sold_summary[item_id] = accepted
		if BASTION_DEFINITIONS.MARKET_CATALOG.has(item_id):
			stock[item_id] = local_stock + accepted

	var spend_limit: int = coin_budget + sale_proceeds
	var spent: int = 0
	var market_bias: float = float(market.get("price_bias", 1.0))
	for raw_item_id: Variant in buy_plan.keys():
		var item_id: String = String(raw_item_id)
		if not BASTION_DEFINITIONS.can_market_sell(item_id):
			continue
		var requested: int = maxi(0, int(buy_plan.get(raw_item_id, 0)))
		var available: int = maxi(0, int(stock.get(item_id, 0)))
		var item_knowledge: float = float(_bastion_trade_team_knowledge(trader_indices, item_id))
		var item_advantage: float = clampf(advantage + (item_knowledge - merchant_skill) * 0.018, -0.36, 0.38)
		var item_purchase_success: float = clampf(purchase_success + item_advantage * 0.16, 0.25, 0.99)
		var bought: int = 0
		for _unit: int in range(mini(requested, available)):
			if rng.randf() > item_purchase_success:
				continue
			var live_stock: int = maxi(0, available - bought)
			var supply_multiplier: float = BASTION_DEFINITIONS.get_market_value_multiplier(item_id, live_stock)
			var base_price: float = float(BASTION_DEFINITIONS.get_market_buy_price(item_id)) * market_bias * supply_multiplier
			var negotiated_price: int = maxi(1, roundi(base_price * (1.0 - item_advantage * 0.45 + rng.randf_range(-0.10, 0.13))))
			if spent + negotiated_price > spend_limit:
				break
			spent += negotiated_price
			bought += 1
		if bought > 0:
			stock[item_id] = maxi(0, available - bought)
			add_shared_item(item_id, bought)
			bought_summary[item_id] = bought

	# Purchases use the entrusted market purse first, then any coins obtained from
	# sales during this same phase. Unused entrusted coins are returned immediately.
	var spent_from_reserve: int = mini(spent, coin_budget)
	var spent_from_sales: int = maxi(0, spent - spent_from_reserve)
	if spent_from_sales > 0:
		remove_expedition_item("pieces", spent_from_sales)
	_finish_bastion_market_reservation(spent_from_reserve)
	market["stock"] = stock
	bastion_markets[bastion_key] = market
	for member_index: int in trader_indices:
		var trader: CharacterData = party[member_index]
		trader.conditions["fatigue"] = clampi(int(trader.conditions.get("fatigue", 0)) + 3, 0, 100)

	var sold_text: String = _bastion_quantity_summary(sold_summary)
	var bought_text: String = _bastion_quantity_summary(bought_summary)
	var helper_count: int = maxi(0, trader_indices.size() - 1)
	var trade_text: String = "%s mène les négociations" % lead.display_name
	if helper_count > 0:
		trade_text += " avec %d aide(s)" % helper_count
	trade_text += " : vendu %s" % sold_text if not sold_text.is_empty() else " : aucune vente"
	trade_text += "; acheté %s" % bought_text if not bought_text.is_empty() else "; aucun achat"
	trade_text += "; %d pièce(s) obtenue(s), %d dépensée(s)." % [sale_proceeds, spent]
	(result["messages"] as Array).append(trade_text)

	if not sold_summary.is_empty() or not bought_summary.is_empty():
		bastion_reputation[bastion_key] = clampi(reputation + 1, -20, 20)


func _bastion_trade_rating(member_index: int) -> float:
	if member_index < 0 or member_index >= party.size():
		return 0.0
	var character: CharacterData = party[member_index]
	var persuasion: float = float(character.get_skill_level("persuasion"))
	var reasoning: float = float(character.get_skill_level("reasoning"))
	var empathy: float = float(character.get_skill_level("empathy"))
	return ((persuasion * 0.50 + reasoning * 0.30 + empathy * 0.20) * get_member_task_efficiency(member_index)) + CharacterContext.bastion_trade_rating_bonus(character) + (campaign_ref.trade_modifier(current_bastion_key) if campaign_ref != null else 0.0)

func _bastion_trade_team_knowledge(trader_indices: Array[int], item_id: String) -> int:
	var best: int = 0
	for member_index: int in trader_indices:
		best = maxi(best, _bastion_trade_knowledge(member_index, item_id))
	return best


func _bastion_trade_knowledge(member_index: int, item_id: String) -> int:
	if member_index < 0 or member_index >= party.size():
		return 0
	var definition: Dictionary = InventoryDefinitions.get_item(item_id) if InventoryDefinitions.item_exists(item_id) else {}
	var category: String = String(definition.get("category", "misc"))
	var skills: Array[String] = []
	match category:
		"food", "water":
			skills = ["cooking_preservation", "survival"]
		"medical":
			skills = ["medicine", "pharmacology"]
		"materials":
			skills = ["crafting", "mechanics", "scavenging"]
		"weapons", "ammo", "tools":
			skills = ["mechanics", "crafting", "combat"]
		_:
			skills = ["reasoning", "scavenging"]
	if item_id in ["ancient_trinket", "old_world_device", "memory_reel"]:
		skills = ["reasoning", "mechanics", "scavenging"]
	var raw_skills: Array = []
	for skill_id: String in skills:
		raw_skills.append(skill_id)
	return get_member_best_skill(member_index, raw_skills)


func _bastion_quantity_summary(quantities: Dictionary) -> String:
	var parts: Array[String] = []
	for raw_item_id: Variant in quantities.keys():
		var item_id: String = String(raw_item_id)
		var quantity: int = int(quantities.get(raw_item_id, 0))
		if quantity <= 0:
			continue
		var definition: Dictionary = InventoryDefinitions.get_item(item_id) if InventoryDefinitions.item_exists(item_id) else {}
		parts.append("%s x%d" % [String(definition.get("name", item_id)), quantity])
	return ", ".join(PackedStringArray(parts))


func _maybe_restock_bastion_market(bastion_key: String, turn_number_value: int) -> void:
	_ensure_bastion_market(bastion_key)
	var market: Dictionary = bastion_markets.get(bastion_key, {})
	var last_restock: int = int(market.get("last_restock_turn", 0))
	# Local production and consumption are evaluated roughly once per day (4 phases).
	if last_restock > 0 and turn_number_value - last_restock < 4:
		return
	if turn_number_value <= 1 and last_restock == 0:
		market["last_restock_turn"] = turn_number_value
		bastion_markets[bastion_key] = market
		return

	var cycles: int = 1
	if last_restock > 0:
		cycles = clampi(int(floor(float(turn_number_value - last_restock) / 4.0)), 1, 8)
	var rng := RandomNumberGenerator.new()
	rng.seed = turn_number_value * 9283 + absi(int(bastion_key.hash()))
	var stock: Dictionary = market.get("stock", {})
	var profile: Dictionary = market.get("profile", {})

	for _cycle: int in range(cycles):
		for raw_item_id: Variant in BASTION_DEFINITIONS.MARKET_CATALOG.keys():
			var item_id: String = String(raw_item_id)
			var catalog: Dictionary = BASTION_DEFINITIONS.MARKET_CATALOG.get(item_id, {})
			var stock_range: Array = catalog.get("stock", [0, 0])
			var baseline_max: int = int(stock_range[1]) if stock_range.size() > 1 else int(stock_range[0])
			if baseline_max <= 0:
				continue
			var stock_multiplier: float = _get_bastion_stock_multiplier(profile, item_id)
			var target_stock: int = maxi(0, roundi(float(baseline_max) * stock_multiplier))
			var current_stock: int = maxi(0, int(stock.get(item_id, 0)))

			# A depleted market tends to refill toward the Bastion's local target. An
			# over-supplied market is gradually consumed/exported, so large player sales
			# do not leave a Bastion in EXCÈS forever.
			if current_stock < target_stock:
				var gap: int = target_stock - current_stock
				var refill_cap: int = maxi(1, int(ceil(float(baseline_max) * 0.28)))
				var refill: int = rng.randi_range(1, mini(gap, refill_cap)) if gap > 0 else 0
				if rng.randf() < 0.72:
					current_stock += refill
			elif current_stock > target_stock:
				var excess: int = current_stock - target_stock
				var consume_cap: int = maxi(1, int(ceil(float(baseline_max) * 0.22)))
				var consumed: int = rng.randi_range(1, mini(excess, consume_cap)) if excess > 0 else 0
				if rng.randf() < 0.68:
					current_stock = maxi(0, current_stock - consumed)
			else:
				# Even a balanced market breathes a little from local trade.
				if rng.randf() < 0.22:
					current_stock = maxi(0, current_stock + rng.randi_range(-1, 1))

			# Food, water and medical supplies have constant local consumption. This
			# creates genuine shortages when production is weak or the expedition buys hard.
			if item_id in ["ration", "dry_food", "water_canteen", "bandage", "medical_kit", "mycelium_water"]:
				if current_stock > 0 and rng.randf() < 0.28:
					current_stock -= 1
			stock[item_id] = maxi(0, current_stock)

	market["stock"] = stock
	market["last_restock_turn"] = turn_number_value
	bastion_markets[bastion_key] = market

	# Brûleur Bastions can receive new captives over time. The pool stays small
	# so this remains an occasional market feature rather than an infinite list.
	if bool(profile.get("slave_market", false)):
		var slave_pool: Array = bastion_slave_candidates.get(bastion_key, [])
		if slave_pool.size() < 3 and rng.randf() < 0.35:
			var candidate: Dictionary = _create_bastion_recruit_candidate(bastion_key, turn_number_value, rng)
			var captive: CharacterData = candidate.get("character") as CharacterData
			if captive != null:
				captive.is_slave = true
				captive.slave_treatment = "normal"
				captive.background_id = "Captif des Brûleurs"
				var base_price: int = maxi(4, int(candidate.get("entry_cost", 4)))
				candidate["candidate_id"] = "slave_%s_%d" % [str(absi(int(bastion_key.hash()))), rng.randi()]
				candidate["slave_price"] = maxi(4, roundi(float(base_price) * rng.randf_range(0.75, 1.15)))
				candidate["background"] = "Captif vendu par les Brûleurs."
				slave_pool.append(candidate)
				bastion_slave_candidates[bastion_key] = slave_pool
