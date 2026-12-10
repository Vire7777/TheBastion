extends RefCounted
class_name SpecialTileDefinitions

# Special locations are generated after the natural biome map. They replace a
# matching biome tile without changing the biome's movement, concealment or
# general danger values.
const GENERATION_SEED: int = 230917
const GENERATION_ORDER: Array[String] = [
	"old_world_ruins",
	"abandoned_mine",
	"abandoned_industrial_site",
	"ruined_building",
	"volcanic_fissures",
	"lake"
]

const DEFINITIONS: Dictionary = {
	"ruined_building": {
		"name": "Bâtiment en ruine",
		"texture_path": "res://assets/tiles/terrain/special/ruined_building.png",
		"base_terrain": "marsh",
		"rarity": 0.050,
		"target_count": 5,
		"min_spacing": 4,
		"extra_dangers": []
	},
	"abandoned_industrial_site": {
		"name": "Site industriel abandonné",
		"texture_path": "res://assets/tiles/terrain/special/abandoned_industrial_site.png",
		"base_terrain": "hill",
		"rarity": 0.042,
		"target_count": 3,
		"min_spacing": 5,
		"extra_dangers": []
	},
	"old_world_ruins": {
		"name": "Ville en ruines de l'Ancien Monde",
		"texture_path": "res://assets/tiles/terrain/special/old_world_ruins.png",
		"base_terrain": "forest",
		"rarity": 0.034,
		"target_count": 2,
		"min_spacing": 7,
		"extra_dangers": []
	},
	"abandoned_mine": {
		"name": "Mine abandonnée",
		"texture_path": "res://assets/tiles/terrain/special/abandoned_mine.png",
		"base_terrain": "mountain",
		"rarity": 0.052,
		"target_count": 4,
		"min_spacing": 5,
		"extra_dangers": ["Cendriers fréquents"]
	},
	"volcanic_fissures": {
		"name": "Fissures volcaniques",
		"texture_path": "res://assets/tiles/terrain/special/volcanic_fissures.png",
		# Unique exception: volcanic fissures belong only to burned terrain, but
		# the strict burned ring immediately around a Bastion is never replaced.
		"base_terrains": ["burned_plains", "burned_forest"],
		"rarity": 0.060,
		"target_count": 3,
		"min_spacing": 5,
		"extra_dangers": ["Ignifères très fréquents"]
	},
	"lake": {
		"name": "Lac",
		"texture_path": "res://assets/tiles/terrain/special/lake.png",
		"base_terrain": "marsh",
		"rarity": 0.048,
		"target_count": 5,
		"min_spacing": 4,
		"extra_dangers": []
	}
}


static func tile_exists(tile_id: String) -> bool:
	return DEFINITIONS.has(tile_id)


static func get_definition(tile_id: String) -> Dictionary:
	if not DEFINITIONS.has(tile_id):
		return {}
	return (DEFINITIONS[tile_id] as Dictionary).duplicate(true)


static func get_display_name(tile_id: String) -> String:
	var definition: Dictionary = get_definition(tile_id)
	return String(definition.get("name", ""))


static func get_texture_path(tile_id: String) -> String:
	var definition: Dictionary = get_definition(tile_id)
	return String(definition.get("texture_path", ""))


static func get_rarity(tile_id: String) -> float:
	var definition: Dictionary = get_definition(tile_id)
	return clampf(float(definition.get("rarity", 0.0)), 0.0, 1.0)


static func get_target_count(tile_id: String) -> int:
	var definition: Dictionary = get_definition(tile_id)
	return maxi(0, int(definition.get("target_count", 0)))


static func get_min_spacing(tile_id: String) -> int:
	var definition: Dictionary = get_definition(tile_id)
	return maxi(0, int(definition.get("min_spacing", 0)))


static func get_base_terrain(tile_id: String) -> String:
	var definition: Dictionary = get_definition(tile_id)
	return String(definition.get("base_terrain", ""))


static func get_base_terrains(tile_id: String) -> Array[String]:
	var definition: Dictionary = get_definition(tile_id)
	var result: Array[String] = []
	if definition.has("base_terrains"):
		for raw_terrain in (definition.get("base_terrains", []) as Array):
			result.append(String(raw_terrain))
	else:
		var single_terrain: String = String(definition.get("base_terrain", ""))
		if not single_terrain.is_empty():
			result.append(single_terrain)
	return result


static func get_extra_dangers(tile_id: String) -> Array[String]:
	var definition: Dictionary = get_definition(tile_id)
	var raw_values: Array = definition.get("extra_dangers", []) as Array
	var result: Array[String] = []
	for value in raw_values:
		result.append(String(value))
	return result


static func get_candidates_for_terrain(terrain_id: String) -> Array[String]:
	var result: Array[String] = []
	for raw_tile_id in DEFINITIONS.keys():
		var tile_id := String(raw_tile_id)
		if get_base_terrains(tile_id).has(terrain_id):
			result.append(tile_id)
	return result
