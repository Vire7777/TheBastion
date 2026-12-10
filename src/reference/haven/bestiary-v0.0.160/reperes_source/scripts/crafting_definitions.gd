extends RefCounted
class_name CraftingDefinitions

# Expedition crafting recipes. Craft is deliberately a collective directive:
# everybody assigned to CRAFT works on the selected plan for the phase.
# Recipes consume real expedition inventory and create real inventory items.
const DEFAULT_RECIPE_ID: String = "rope"

const RECIPES: Array[Dictionary] = [
	{
		"id": "rope", "name": "Corde",
		"inputs": {"lianas": 3}, "outputs": {"rope": 1},
		"work_required": 4, "description": "Fibres torsadées pour escalade, transport et bricolage."
	},
	{
		"id": "hunting_bow", "name": "Arc de chasse",
		"inputs": {"wood": 2, "lianas": 2}, "outputs": {"hunting_bow": 1},
		"work_required": 7, "description": "Arme légère fabriquée avec du bois et des fibres."
	},
	{
		"id": "stone_arrows", "name": "Flèches de pierre",
		"inputs": {"wood": 1, "stone": 1}, "outputs": {"rifle_ammo": 6},
		"work_required": 4, "description": "Un lot de flèches simples à pointe de pierre."
	},
	{
		"id": "iron_arrows", "name": "Flèches renforcées",
		"inputs": {"wood": 1, "iron": 1}, "outputs": {"rifle_ammo": 8},
		"work_required": 5, "description": "Un lot de flèches à pointe métallique."
	},
	{
		"id": "stone_spear", "name": "Lance improvisée",
		"inputs": {"wood": 2, "stone": 1, "lianas": 1}, "outputs": {"stone_spear": 1},
		"work_required": 6, "description": "Arme de mêlée rudimentaire mais utilisable."
	},
	{
		"id": "tool_kit", "name": "Outils de fortune",
		"inputs": {"wood": 1, "iron": 1, "scrap_materials": 2}, "outputs": {"tool_kit": 1},
		"work_required": 8, "description": "Des outils augmentent l'efficacité des fabrications et constructions."
	},
	{
		"id": "snare_trap", "name": "Piège à collet",
		"inputs": {"wood": 1, "lianas": 2}, "outputs": {"snare_trap": 1},
		"work_required": 4, "description": "Consommé lors d'une chasse aux rongeurs pour améliorer la prise."
	},
	{
		"id": "ambush_spikes", "name": "Pieux d'embuscade",
		"inputs": {"wood": 2, "iron": 1}, "outputs": {"ambush_spikes": 1},
		"work_required": 6, "description": "Préparation consommable qui améliore une phase d'embuscade."
	},
	{
		"id": "clay_pot", "name": "Pot de cuisson",
		"inputs": {"clay": 2, "charcoal": 1}, "outputs": {"clay_pot": 1},
		"work_required": 5, "description": "Ustensile durable : meilleure qualité et capacité de cuisine."
	},
	{
		"id": "hide_blanket", "name": "Couverture de peaux",
		"inputs": {"voilard": 1, "broutemousse": 1, "lianas": 1}, "outputs": {"hide_blanket": 1},
		"work_required": 6, "description": "Améliore la récupération d'un membre au repos sur la route."
	},
	{
		"id": "black_bait", "name": "Appât Poche-Noire",
		"inputs": {"black_pocket": 1, "insects": 1}, "outputs": {"black_bait": 2},
		"work_required": 3, "description": "Appât consommable utilisable avec la chasse aux rongeurs."
	},
	{
		"id": "field_bandages", "name": "Bandages de terrain",
		"inputs": {"medicinal_plants": 1, "scrap_materials": 1}, "outputs": {"bandage": 2},
		"work_required": 4, "description": "Deux bandages préparés avec plantes de soin et tissu récupéré."
	},
	{
		"id": "ronde_briquette", "name": "Briquette de Ronde",
		"inputs": {"rondes": 2, "clay": 1}, "outputs": {"ronde_fuel": 1},
		"work_required": 4, "description": "Combustible compact tiré des Rondes, très efficace pour cuisiner."
	}
]

# Heat is measured in portions that can be cooked. A whole fuel unit is consumed;
# unused heat from that unit is lost at the end of the phase.
const COOKING_FUELS: Dictionary = {
	"wood": 2,
	"charcoal": 3,
	"rondes": 3,
	"ronde_fuel": 6
}

static func recipe_exists(recipe_id: String) -> bool:
	for recipe: Dictionary in RECIPES:
		if String(recipe.get("id", "")) == recipe_id:
			return true
	return false

static func get_recipe(recipe_id: String) -> Dictionary:
	for recipe: Dictionary in RECIPES:
		if String(recipe.get("id", "")) == recipe_id:
			return recipe.duplicate(true)
	return {}

static func get_recipes() -> Array[Dictionary]:
	var result: Array[Dictionary] = []
	for recipe: Dictionary in RECIPES:
		result.append(recipe.duplicate(true))
	return result
