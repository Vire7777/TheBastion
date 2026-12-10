extends RefCounted
class_name TerrainDefinitions

# Central gameplay identity for every terrain type.
# Terrain identities used by procedural map generation and the tile information panel.

const DEFINITIONS: Dictionary = {
	"plains": {
		"name": "Plaine",
		"name_key": "terrain.plains",
		"movement_cost": 1,
		"walkable": true,
		"concealment": 0,
		"mycelium": 3,
		"dangers": [
			"Vipère de suie",
			"Criquets aux ailes dentelées",
			"Fleurs de verre",
			"Mange-Douce"
		],
		"danger_keys": [
			"danger.soot_viper",
			"danger.saw_winged_locusts",
			"danger.glass_flowers",
			"danger.mange_douce"
		],
	},
	"hill": {
		"name": "Colline",
		"name_key": "terrain.hill",
		"movement_cost": 2,
		"walkable": true,
		"concealment": 2,
		"mycelium": 2,
		"dangers": [
			"Cendriers",
			"Fleurs de verre",
			"Frelons-fumée",
			"Vipères de suie (rares)"
		],
		"danger_keys": [
			"danger.cendriers",
			"danger.glass_flowers",
			"danger.smoke_hornets",
			"danger.rare_soot_vipers"
		],
	},
	"forest": {
		"name": "Forêt",
		"name_key": "terrain.forest",
		"movement_cost": 2,
		"walkable": true,
		"concealment": 4,
		"mycelium": 4,
		"dangers": [
			"Tisseurs gris",
			"Mange-Douce",
			"Maladies",
			"Crocheuses / Rondes",
			"Vipères de suie"
		],
		"danger_keys": [
			"danger.grey_weavers",
			"danger.mange_douce",
			"danger.diseases",
			"danger.crocheuses_rondes",
			"danger.soot_vipers"
		],
	},
	"dense_forest": {
		"name": "Forêt dense",
		"name_key": "terrain.dense_forest",
		"movement_cost": 3,
		"walkable": true,
		"concealment": 5,
		"mycelium": 5,
		"dangers": [
			"Tisseurs gris (colonies massives)",
			"Maladies / contaminations",
			"Mange-Douce",
			"Crocheuses / Rondes"
		],
		"danger_keys": [
			"danger.massive_grey_weavers",
			"danger.disease_contamination",
			"danger.mange_douce",
			"danger.crocheuses_rondes"
		],
	},
	"marsh": {
		"name": "Marais",
		"name_key": "terrain.marsh",
		"movement_cost": 3,
		"walkable": true,
		"concealment": 3,
		"mycelium": 4,
		"dangers": [
			"Vipères de suie",
			"Maladies / infections",
			"Eau contaminée",
			"Mange-Douce"
		],
		"danger_keys": [
			"danger.soot_vipers",
			"danger.disease_infections",
			"danger.contaminated_water",
			"danger.mange_douce"
		],
	},
	"mountain": {
		"name": "Montagne",
		"name_key": "terrain.mountain",
		"movement_cost": 4,
		"walkable": true,
		"concealment": 5,
		"mycelium": 1,
		"dangers": [
			"Froid / exposition",
			"Frelons-fumée",
			"Cendriers",
			"Mange-Fer"
		],
		"danger_keys": [
			"danger.cold_exposure",
			"danger.smoke_hornets",
			"danger.cendriers",
			"danger.iron_eater"
		],
	},
	"burned_plains": {
		"name": "Plaine brûlée",
		"name_key": "terrain.burned_plains",
		"movement_cost": 1,
		"walkable": true,
		"concealment": 0,
		"mycelium": 0,
		"dangers": [
			"Ignifères",
			"Cendriers",
			"Fleurs de verre (occasionnelles)"
		],
		"danger_keys": [
			"danger.igniferes",
			"danger.cendriers",
			"danger.occasional_glass_flowers"
		],
	},
	"burned_forest": {
		"name": "Forêt brûlée",
		"name_key": "terrain.burned_forest",
		"movement_cost": 2,
		"walkable": true,
		"concealment": 1,
		"mycelium": 1,
		"dangers": [
			"Ignifères",
			"Cendriers",
			"Mange-Fer",
			"Chutes / branches / troncs calcinés"
		],
		"danger_keys": [
			"danger.igniferes",
			"danger.cendriers",
			"danger.iron_eater",
			"danger.charred_falls"
		],
	},
	"bastion": {
		"name": "Bastion",
		"name_key": "terrain.bastion",
		"movement_cost": 1,
		"walkable": true,
		"concealment": 5,
		"mycelium": 0,
		"dangers": [
			"Aucun danger naturel"
		],
		"danger_keys": [
			"danger.none_natural"
		],
	},
	"water": {
		"name": "Eau",
		"name_key": "terrain.water",
		"movement_cost": 999,
		"walkable": false,
		"concealment": 0,
		"mycelium": 1,
		"dangers": [
			"Risques aquatiques"
		],
		"danger_keys": [
			"danger.aquatic"
		],
	}
}


# Slow health pressure from each biome. Disease can occur anywhere, but forests
# and especially marshes are substantially less healthy. Mountain exposure is
# primarily represented by cold, which can in turn make illness more likely.
const HEALTH_RISKS: Dictionary = {
	"plains": {"disease_chance": 0.005, "cold_gain": 0},
	"hill": {"disease_chance": 0.008, "cold_gain": 0},
	"forest": {"disease_chance": 0.018, "cold_gain": 0},
	"dense_forest": {"disease_chance": 0.030, "cold_gain": 0},
	"marsh": {"disease_chance": 0.060, "cold_gain": 0},
	"mountain": {"disease_chance": 0.010, "cold_gain": 18},
	"burned_plains": {"disease_chance": 0.010, "cold_gain": 0},
	"burned_forest": {"disease_chance": 0.014, "cold_gain": 0},
	"bastion": {"disease_chance": 0.002, "cold_gain": 0},
	"water": {"disease_chance": 0.050, "cold_gain": 8}
}


static func get_health_risk(terrain_id: String) -> Dictionary:
	return (HEALTH_RISKS.get(terrain_id, HEALTH_RISKS["plains"]) as Dictionary).duplicate(true)


# Slow environmental threats that matter only when the expedition remains on
# the same tile for several phases. Most dangers still belong to encounters;
# these entries specifically damage carried inventory over time.
const PERSISTENT_DANGER_EFFECTS: Dictionary = {
	"danger.saw_winged_locusts": {
		"name": "Criquets aux ailes dentelées",
		"hazard_tag": "locust_food",
		"include_personal": false,
		"min_exposure": 2,
		"base_chance": 0.30,
		"chance_step": 0.12,
		"max_chance": 0.78,
		"min_loss": 1,
		"max_loss": 3
	},
	"danger.iron_eater": {
		"name": "Mange-Fer",
		"hazard_tag": "metal",
		"include_personal": true,
		"min_exposure": 3,
		"base_chance": 0.25,
		"chance_step": 0.10,
		"max_chance": 0.65,
		"min_loss": 1,
		"max_loss": 2
	}
}


static func get_persistent_danger_effects(terrain_id: String) -> Array[Dictionary]:
	var result: Array[Dictionary] = []
	var definition: Dictionary = get_definition(terrain_id)
	var danger_keys: Array = definition.get("danger_keys", []) as Array
	for raw_key in danger_keys:
		var danger_key: String = String(raw_key)
		if not PERSISTENT_DANGER_EFFECTS.has(danger_key):
			continue
		var effect: Dictionary = (PERSISTENT_DANGER_EFFECTS[danger_key] as Dictionary).duplicate(true)
		effect["danger_key"] = danger_key
		result.append(effect)
	return result


static func get_definition(terrain_id: String) -> Dictionary:
	if DEFINITIONS.has(terrain_id):
		return (DEFINITIONS[terrain_id] as Dictionary).duplicate(true)
	return (DEFINITIONS["plains"] as Dictionary).duplicate(true)
