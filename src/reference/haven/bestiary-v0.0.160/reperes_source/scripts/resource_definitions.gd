extends RefCounted
class_name ResourceDefinitions

# Resource identities used for map overlays, gathering and crafting systems.
# Resources remain hidden on the map until SCOUT reveals the current tile and its neighbours.

const DEFINITIONS: Dictionary = {
	"wood": {
		"name": "Bois",
		"icon_path": "res://assets/tiles/resources/wood.png"
	},
	"stone": {
		"name": "Pierre",
		"icon_path": "res://assets/tiles/resources/stone.png"
	},
	"charcoal": {
		"name": "Charbon",
		"icon_path": "res://assets/tiles/resources/charcoal.png"
	},
	"iron": {
		"name": "Fer",
		"icon_path": "res://assets/tiles/resources/iron.png"
	},
	"spring": {
		"name": "Source d'eau",
		"icon_path": "res://assets/tiles/resources/spring.png"
	},
	"black_pocket": {
		"name": "Poche-Noire",
		"icon_path": "res://assets/tiles/resources/black_pocket.png"
	},
	"voilard": {
		"name": "Voilard",
		"icon_path": "res://assets/tiles/resources/voilard.png"
	},
	"broutemousse": {
		"name": "Broutemousse",
		"icon_path": "res://assets/tiles/resources/broutemousse.png"
	},
	"insects": {
		"name": "Insectes",
		"icon_path": "res://assets/tiles/resources/insects.png"
	},
	"rodents": {
		"name": "Rongeurs",
		"icon_path": "res://assets/tiles/resources/rodents.png"
	},
	"mushrooms": {
		"name": "Champignons",
		"icon_path": "res://assets/tiles/resources/mushrooms.png"
	},
	"medicinal_plants": {
		"name": "Plantes médicinales",
		"icon_path": "res://assets/tiles/resources/medicinal_plants.png"
	},
	"lianas": {
		"name": "Lianes",
		"icon_path": "res://assets/tiles/resources/lianas.png"
	},
	"clay": {
		"name": "Argile",
		"icon_path": "res://assets/tiles/resources/clay.png"
	},
	"edible_roots": {
		"name": "Racines comestibles",
		"icon_path": "res://assets/tiles/resources/edible_roots.png"
	},
	"rondes": {
		"name": "Rondes",
		"icon_path": "res://assets/tiles/resources/rondes.png"
	},
	"scrap": {
		"name": "Ferraille",
		"icon_path": "res://assets/tiles/resources/scrap.png"
	}
}

# Main-biome resource table discussed for the first implementation pass.
# Each tile can host at most one visible resource overlay.
const TERRAIN_RESOURCES: Dictionary = {
	"plains": ["rodents", "mushrooms", "insects", "edible_roots"],
	"hill": ["stone", "iron", "voilard", "broutemousse"],
	"forest": ["wood", "medicinal_plants", "spring", "insects"],
	"dense_forest": ["wood", "lianas", "mushrooms", "insects"],
	"marsh": ["black_pocket", "clay", "spring", "rondes"],
	"mountain": ["stone", "iron", "charcoal", "spring"],
	"burned_plains": ["charcoal", "rodents", "iron", "scrap"],
	"burned_forest": ["charcoal", "wood", "scrap"],
	"bastion": [],
	"water": []
}

const TERRAIN_SPAWN_CHANCE: Dictionary = {
	"plains": 0.14,
	"hill": 0.15,
	"forest": 0.16,
	"dense_forest": 0.17,
	"marsh": 0.15,
	"mountain": 0.13,
	"burned_plains": 0.10,
	"burned_forest": 0.10,
	"bastion": 0.0,
	"water": 0.0
}


static func get_definition(resource_id: String) -> Dictionary:
	if DEFINITIONS.has(resource_id):
		return (DEFINITIONS[resource_id] as Dictionary).duplicate(true)
	return {}


static func get_icon_path(resource_id: String) -> String:
	var definition: Dictionary = get_definition(resource_id)
	return String(definition.get("icon_path", ""))


static func get_display_name(resource_id: String) -> String:
	var definition: Dictionary = get_definition(resource_id)
	return String(definition.get("name", ""))


static func get_resources_for_terrain(terrain_id: String) -> Array[String]:
	if not TERRAIN_RESOURCES.has(terrain_id):
		return []

	var values: Array = TERRAIN_RESOURCES[terrain_id] as Array
	var result: Array[String] = []
	for value: Variant in values:
		result.append(String(value))
	return result


static func get_spawn_chance_for_terrain(terrain_id: String) -> float:
	return float(TERRAIN_SPAWN_CHANCE.get(terrain_id, 0.0))
