extends RefCounted
class_name InventoryDefinitions

# Central item/catalogue definitions for the travelling expedition.
# The inventory screen aggregates personal inventories and unassigned supplies.

const ICON_DIR := "res://assets/ui/icons/inventory"

const CATEGORIES: Array[Dictionary] = [
	{"id": "all", "name": "Tous", "icon": ICON_DIR + "/all.svg"},
	{"id": "food", "name": "Nourriture", "icon": ICON_DIR + "/food.svg"},
	{"id": "water", "name": "Eau", "icon": ICON_DIR + "/water.svg"},
	{"id": "medical", "name": "Médical", "icon": ICON_DIR + "/medical.svg"},
	{"id": "weapons", "name": "Armes", "icon": ICON_DIR + "/weapons.svg"},
	{"id": "ammo", "name": "Munitions", "icon": ICON_DIR + "/ammo.svg"},
	{"id": "tools", "name": "Outils", "icon": ICON_DIR + "/tools.svg"},
	{"id": "materials", "name": "Matériaux", "icon": ICON_DIR + "/materials.svg"},
	{"id": "misc", "name": "Divers", "icon": ICON_DIR + "/misc.svg"}
]

const ITEM_ORDER: Array[String] = [
	"pieces",
	"water_canteen",
	"ration",
	"dry_food",
	"bandage",
	"medical_kit",
	"mycelium_water",
	"hunting_bow",
	"stone_spear",
	"rifle_ammo",
	"rope",
	"tool_kit",
	"snare_trap",
	"ambush_spikes",
	"clay_pot",
	"hide_blanket",
	"black_bait",
	"ronde_fuel",
	"tarp",
	"map",
	"journal",
	"scrap_materials",
	"ancient_trinket",
	"old_world_device",
	"memory_reel",
	"wood",
	"stone",
	"charcoal",
	"iron",
	"black_pocket",
	"voilard",
	"broutemousse",
	"insects",
	"cooked_insects",
	"rodents",
	"cooked_rodents",
	"fish",
	"cooked_fish",
	"mushrooms",
	"cooked_mushrooms",
	"medicinal_plants",
	"lianas",
	"clay",
	"edible_roots",
	"cooked_roots",
	"cooked_meal",
	"rondes"
]

const ITEMS: Dictionary = {
	"pieces": {
		"name": "Pièces",
		"category": "misc",
		"unit_weight": 0.0,
		"description": "Petites pièces et jetons acceptés dans la plupart des bastions.",
		"short_description": "Monnaie de troc des bastions.",
		"icon": ICON_DIR + "/misc.svg"
	},
	"water_canteen": {
		"name": "Eau (gourde)",
		"category": "water",
		"unit_weight": 1.0,
		"description": "Une gourde robuste remplie d'eau potable.",
		"short_description": "Eau potable.",
		"consume_effects": {"thirst": 55},
		"icon": ICON_DIR + "/water.svg"
	},
	"ration": {
		"name": "Rations alimentaires",
		"category": "food",
		"unit_weight": 0.45,
		"description": "Rations sèches prévues pour tenir plusieurs jours sur la route.",
		"short_description": "Nourriture sèche.",
		"consume_effects": {"hunger": 45},
		"food_profile": {"spoil_phases": 80, "base_quality": 0.90, "indigestion_risk": 0.01, "raw": false},
		"hazard_tags": ["locust_food"],
		"icon": ICON_DIR + "/food.svg"
	},
	"dry_food": {
		"name": "Vivres secs",
		"category": "food",
		"unit_weight": 0.40,
		"description": "Légumes séchés et aliments simples à conserver.",
		"short_description": "Vivres longue conservation.",
		"consume_effects": {"hunger": 35},
		"food_profile": {"spoil_phases": 60, "base_quality": 0.84, "indigestion_risk": 0.015, "raw": false},
		"hazard_tags": ["locust_food"],
		"icon": ICON_DIR + "/food.svg"
	},
	"bandage": {
		"name": "Bandages",
		"category": "medical",
		"unit_weight": 0.08,
		"description": "Bandages propres pour les blessures légères et les saignements.",
		"short_description": "Soigne les blessures légères.",
		"consume_effects": {"bleeding": 40, "pain": 8},
		"icon": ICON_DIR + "/medical.svg"
	},
	"medical_kit": {
		"name": "Trousse médicale",
		"category": "medical",
		"unit_weight": 1.20,
		"description": "Matériel médical compact : désinfectant, compresses, aiguilles et outils de soin.",
		"short_description": "Matériel médical complet.",
		"consume_effects": {"bleeding": 65, "pain": 25, "infection": 20, "disease": 10, "indigestion": 8},
		"icon": ICON_DIR + "/medical.svg"
	},
	"mycelium_water": {
		"name": "Eau de mycélium",
		"category": "medical",
		"unit_weight": 0.18,
		"description": "Fraction liquide tirée du mycélium. Utilisée comme sédatif et remède de fortune dans les bastions, mais elle intoxique celui qui la consomme et peut devenir dangereuse à forte dose.",
		"short_description": "Drogue sédative et soin de fortune.",
		"consume_effects": {"pain": 24, "stress": 14, "disease": 6},
		"side_effects": {"intoxication": 18},
		"icon": ICON_DIR + "/medical.svg"
	},
	"hunting_bow": {
		"name": "Arc de chasse",
		"category": "weapons",
		"unit_weight": 1.0,
		"description": "Arc simple, fiable et assez léger pour les longues marches.",
		"short_description": "Arme à distance légère.",
		"icon": ICON_DIR + "/weapons.svg"
	},
	"stone_spear": {
		"name": "Lance improvisée",
		"category": "weapons",
		"unit_weight": 1.35,
		"description": "Hampe de bois ligaturée autour d'une pointe de pierre. Rudimentaire, mais meilleure que des mains vides.",
		"short_description": "Arme de mêlée improvisée.",
		"icon": ICON_DIR + "/weapons.svg"
	},
	"rifle_ammo": {
		"name": "Flèches",
		"category": "ammo",
		"unit_weight": 0.03,
		"description": "Flèches récupérées et remises en état pour la chasse ou le combat.",
		"short_description": "Munitions pour arc.",
		"hazard_tags": ["metal"],
		"icon": ICON_DIR + "/ammo.svg"
	},
	"rope": {
		"name": "Corde",
		"category": "tools",
		"unit_weight": 1.0,
		"description": "Corde solide, utile pour l'escalade, le transport et les réparations.",
		"short_description": "Corde solide.",
		"icon": ICON_DIR + "/tools.svg"
	},
	"tool_kit": {
		"name": "Outils",
		"category": "tools",
		"unit_weight": 1.8,
		"description": "Petit jeu d'outils pour réparer, démonter ou bricoler en chemin.",
		"short_description": "Outils de base.",
		"hazard_tags": ["metal"],
		"icon": ICON_DIR + "/tools.svg"
	},
	"snare_trap": {
		"name": "Piège à collet", "category": "tools", "unit_weight": 0.45,
		"description": "Collet préparé à l'avance. Il est consommé lorsqu'il est déployé pendant une chasse aux rongeurs.",
		"short_description": "Piège consommable pour petit gibier.",
		"icon": ICON_DIR + "/tools.svg"
	},
	"ambush_spikes": {
		"name": "Pieux d'embuscade", "category": "tools", "unit_weight": 1.10,
		"description": "Pieux et attaches préparés pour piéger un passage. Une préparation est consommée pendant une phase d'embuscade.",
		"short_description": "Préparation consommable d'embuscade.",
		"hazard_tags": ["metal"],
		"icon": ICON_DIR + "/tools.svg"
	},
	"clay_pot": {
		"name": "Pot de cuisson", "category": "tools", "unit_weight": 1.30,
		"description": "Récipient d'argile cuite réutilisable. Augmente la capacité et la qualité de la cuisine de l'expédition.",
		"short_description": "Ustensile de cuisine durable.",
		"icon": ICON_DIR + "/tools.svg"
	},
	"hide_blanket": {
		"name": "Couverture de peaux", "category": "tools", "unit_weight": 1.05,
		"description": "Peaux de petit gibier cousues avec des fibres. Améliore le repos d'un membre sur la route.",
		"short_description": "Améliore le repos en extérieur.",
		"icon": ICON_DIR + "/tools.svg"
	},
	"black_bait": {
		"name": "Appât Poche-Noire", "category": "tools", "unit_weight": 0.08,
		"description": "Petit appât préparé à partir de Poche-Noire et d'insectes. Consommé pendant une chasse aux rongeurs.",
		"short_description": "Appât consommable pour petit gibier.",
		"icon": ICON_DIR + "/tools.svg"
	},
	"ronde_fuel": {
		"name": "Briquette de Ronde", "category": "materials", "unit_weight": 0.30,
		"description": "Combustible compact préparé à partir de matière de Ronde. Brûle longtemps et proprement pour la cuisine.",
		"short_description": "Combustible de cuisine concentré.",
		"icon": ICON_DIR + "/materials.svg"
	},
	"tarp": {
		"name": "Bâche",
		"category": "materials",
		"unit_weight": 1.5,
		"description": "Bâche imperméable utile pour installer un camp ou protéger du matériel.",
		"short_description": "Bâche imperméable.",
		"icon": ICON_DIR + "/materials.svg"
	},
	"map": {
		"name": "Cartes",
		"category": "misc",
		"unit_weight": 0.2,
		"description": "Cartes usées de la région, annotées par plusieurs voyageurs.",
		"short_description": "Cartes de la région.",
		"icon": ICON_DIR + "/misc.svg"
	},
	"journal": {
		"name": "Journal",
		"category": "misc",
		"unit_weight": 0.3,
		"description": "Carnet de voyage contenant notes, observations et souvenirs.",
		"short_description": "Cahier et stylo.",
		"icon": ICON_DIR + "/misc.svg"
	},
	"scrap_materials": {
		"name": "Matériaux divers",
		"category": "materials",
		"unit_weight": 0.35,
		"description": "Clous, fil, tissu, pièces de métal et autres matériaux récupérés.",
		"short_description": "Clous, fil, tissu, etc.",
		"hazard_tags": ["metal"],
		"icon": ICON_DIR + "/materials.svg"
	},
	"ancient_trinket": {
		"name": "Bibelot ancien",
		"category": "misc",
		"unit_weight": 0.15,
		"description": "Petit objet de l'Ancien Monde, sans usage évident mais très prisé dans les bastions.",
		"short_description": "Petit objet ancien.",
		"icon": ICON_DIR + "/misc.svg"
	},
	"old_world_device": {
		"name": "Appareil d'avant",
		"category": "misc",
		"unit_weight": 0.60,
		"description": "Mécanisme incomplet ou appareil scellé venu de l'Ancien Monde. Les collectionneurs des bastions paient cher ce genre de trouvaille.",
		"short_description": "Appareil de l'Ancien Monde.",
		"hazard_tags": ["metal"],
		"icon": ICON_DIR + "/misc.svg"
	},
	"memory_reel": {
		"name": "Bobine-mémoire",
		"category": "misc",
		"unit_weight": 0.25,
		"description": "Support ancien couvert d'inscriptions illisibles. Rare, fragile et recherché par les gens instruits des bastions.",
		"short_description": "Relique fragile.",
		"icon": ICON_DIR + "/misc.svg"
	},
	"wood": {
		"name": "Bois", "category": "materials", "unit_weight": 0.60,
		"description": "Bois brut récolté sur la route.", "short_description": "Bois brut.",
		"icon": ICON_DIR + "/materials.svg"
	},
	"stone": {
		"name": "Pierre", "category": "materials", "unit_weight": 1.00,
		"description": "Pierre utilisable pour la construction et l'artisanat.", "short_description": "Pierre brute.",
		"icon": ICON_DIR + "/materials.svg"
	},
	"charcoal": {
		"name": "Charbon", "category": "materials", "unit_weight": 0.25,
		"description": "Charbon récupéré dans les zones brûlées.", "short_description": "Charbon exploitable.",
		"icon": ICON_DIR + "/materials.svg"
	},
	"iron": {
		"name": "Fer", "category": "materials", "unit_weight": 1.20,
		"description": "Minerai ou fragments de fer récupérés sur le terrain.", "short_description": "Fer brut.",
		"hazard_tags": ["metal"],
		"icon": ICON_DIR + "/materials.svg"
	},
	"black_pocket": {
		"name": "Poche-Noire", "category": "materials", "unit_weight": 0.20,
		"description": "Ressource locale récoltée dans les marais.", "short_description": "Ressource de marais.",
		"icon": ICON_DIR + "/materials.svg"
	},
	"voilard": {
		"name": "Voilard", "category": "materials", "unit_weight": 0.30,
		"description": "Ressource rare prélevée dans les collines.", "short_description": "Ressource de colline.",
		"icon": ICON_DIR + "/materials.svg"
	},
	"broutemousse": {
		"name": "Broutemousse", "category": "materials", "unit_weight": 0.25,
		"description": "Ressource locale récoltée dans les zones rocheuses.", "short_description": "Ressource locale.",
		"icon": ICON_DIR + "/materials.svg"
	},
	"insects": {
		"name": "Insectes crus", "category": "food", "unit_weight": 0.08,
		"description": "Insectes récoltés comme ressource de survie. Ils peuvent être mangés crus, mais sont plus sûrs une fois cuits.", "short_description": "Insectes crus.",
		"consume_effects": {"hunger": 12},
		"food_profile": {"spoil_phases": 12, "base_quality": 0.70, "indigestion_risk": 0.10, "raw": true, "cook_result": "cooked_insects", "ingredient_group": "protein"},
		"hazard_tags": ["locust_food"],
		"icon": ICON_DIR + "/food.svg"
	},
	"cooked_insects": {
		"name": "Portion", "category": "food", "unit_weight": 0.07,
		"prepared_portion": true, "portion_origin": "insectes",
		"description": "Une portion préparée par les cuisiniers de l'expédition.", "short_description": "Portion cuisinée.",
		"consume_effects": {"hunger": 16},
		"food_profile": {"spoil_phases": 14, "base_quality": 1.00, "indigestion_risk": 0.025, "raw": false},
		"hazard_tags": ["locust_food"],
		"icon": ICON_DIR + "/food.svg"
	},
	"rodents": {
		"name": "Rongeurs crus", "category": "food", "unit_weight": 0.35,
		"description": "Petit gibier capturé ou chassé. La viande crue présente un risque réel d'indigestion.", "short_description": "Petit gibier cru.",
		"consume_effects": {"hunger": 30},
		"food_profile": {"spoil_phases": 6, "base_quality": 0.62, "indigestion_risk": 0.28, "raw": true, "raw_meat": true, "cook_result": "cooked_rodents", "ingredient_group": "protein"},
		"hazard_tags": ["locust_food"],
		"icon": ICON_DIR + "/food.svg"
	},
	"cooked_rodents": {
		"name": "Portion", "category": "food", "unit_weight": 0.31,
		"prepared_portion": true, "portion_origin": "rongeur",
		"description": "Une portion préparée à partir de petit gibier. Sa qualité dépend du cuisinier et de l'état de la viande avant cuisson.", "short_description": "Portion cuisinée.",
		"consume_effects": {"hunger": 38},
		"food_profile": {"spoil_phases": 8, "base_quality": 1.00, "indigestion_risk": 0.035, "raw": false},
		"hazard_tags": ["locust_food"],
		"icon": ICON_DIR + "/food.svg"
	},
	"fish": {
		"name": "Poisson cru", "category": "food", "unit_weight": 0.40,
		"description": "Poisson pêché dans un lac ou une eau calme. Mieux vaut le cuire rapidement.", "short_description": "Poisson cru.",
		"consume_effects": {"hunger": 34},
		"food_profile": {"spoil_phases": 6, "base_quality": 0.68, "indigestion_risk": 0.22, "raw": true, "raw_meat": true, "cook_result": "cooked_fish", "ingredient_group": "protein"},
		"hazard_tags": ["locust_food"],
		"icon": ICON_DIR + "/food.svg"
	},
	"cooked_fish": {
		"name": "Portion", "category": "food", "unit_weight": 0.35,
		"prepared_portion": true, "portion_origin": "poisson",
		"description": "Une portion préparée à partir de poisson frais.", "short_description": "Portion cuisinée.",
		"consume_effects": {"hunger": 42},
		"food_profile": {"spoil_phases": 8, "base_quality": 1.00, "indigestion_risk": 0.03, "raw": false},
		"hazard_tags": ["locust_food"],
		"icon": ICON_DIR + "/food.svg"
	},
	"mushrooms": {
		"name": "Champignons crus", "category": "food", "unit_weight": 0.12,
		"description": "Champignons identifiés et récoltés sur le terrain. Crus, ils restent plus difficiles à digérer.", "short_description": "Champignons crus.",
		"consume_effects": {"hunger": 20},
		"food_profile": {"spoil_phases": 8, "base_quality": 0.76, "indigestion_risk": 0.12, "raw": true, "cook_result": "cooked_mushrooms", "ingredient_group": "plant"},
		"hazard_tags": ["locust_food"],
		"icon": ICON_DIR + "/food.svg"
	},
	"cooked_mushrooms": {
		"name": "Portion", "category": "food", "unit_weight": 0.10,
		"prepared_portion": true, "portion_origin": "champignons",
		"description": "Une portion préparée à partir de champignons.", "short_description": "Portion cuisinée.",
		"consume_effects": {"hunger": 25},
		"food_profile": {"spoil_phases": 10, "base_quality": 1.00, "indigestion_risk": 0.025, "raw": false},
		"hazard_tags": ["locust_food"],
		"icon": ICON_DIR + "/food.svg"
	},
	"medicinal_plants": {
		"name": "Plantes médicinales", "category": "medical", "unit_weight": 0.08,
		"description": "Plantes pouvant servir aux soins ou à la préparation de remèdes.", "short_description": "Plantes de soin.",
		"consume_effects": {"pain": 12, "infection": 8, "disease": 8, "indigestion": 15},
		"icon": ICON_DIR + "/medical.svg"
	},
	"lianas": {
		"name": "Lianes", "category": "materials", "unit_weight": 0.20,
		"description": "Fibres végétales solides utiles pour l'artisanat.", "short_description": "Fibres végétales.",
		"icon": ICON_DIR + "/materials.svg"
	},
	"clay": {
		"name": "Argile", "category": "materials", "unit_weight": 0.80,
		"description": "Argile brute extraite du sol.", "short_description": "Argile brute.",
		"icon": ICON_DIR + "/materials.svg"
	},
	"edible_roots": {
		"name": "Racines crues", "category": "food", "unit_weight": 0.18,
		"description": "Racines comestibles trouvées et récoltées. Elles peuvent se manger crues, mais sont meilleures cuites.", "short_description": "Racines comestibles crues.",
		"consume_effects": {"hunger": 18},
		"food_profile": {"spoil_phases": 16, "base_quality": 0.80, "indigestion_risk": 0.05, "raw": true, "cook_result": "cooked_roots", "ingredient_group": "plant"},
		"hazard_tags": ["locust_food"],
		"icon": ICON_DIR + "/food.svg"
	},
	"cooked_roots": {
		"name": "Portion", "category": "food", "unit_weight": 0.16,
		"prepared_portion": true, "portion_origin": "racines",
		"description": "Une portion préparée à partir de racines.", "short_description": "Portion cuisinée.",
		"consume_effects": {"hunger": 23},
		"food_profile": {"spoil_phases": 18, "base_quality": 1.00, "indigestion_risk": 0.015, "raw": false},
		"hazard_tags": ["locust_food"],
		"icon": ICON_DIR + "/food.svg"
	},
	"cooked_meal": {
		"name": "Portion", "category": "food", "unit_weight": 0.42,
		"prepared_portion": true, "portion_origin": "repas composé",
		"description": "Une portion assemblée à partir de plusieurs ingrédients. Un bon cuisinier peut sauver des produits médiocres et en tirer une préparation nourrissante et plus stable.", "short_description": "Portion composée.",
		"consume_effects": {"hunger": 55},
		"food_profile": {"spoil_phases": 8, "base_quality": 1.00, "indigestion_risk": 0.018, "raw": false},
		"hazard_tags": ["locust_food"],
		"icon": ICON_DIR + "/food.svg"
	},
	"rondes": {
		"name": "Rondes", "category": "materials", "unit_weight": 0.18,
		"description": "Ressource locale récoltée dans les marais.", "short_description": "Ressource de marais.",
		"icon": ICON_DIR + "/materials.svg"
	},
}


static func has_food_profile(item_id: String) -> bool:
	if not ITEMS.has(item_id):
		return false
	var definition: Dictionary = ITEMS[item_id] as Dictionary
	return definition.has("food_profile")


static func get_food_profile(item_id: String) -> Dictionary:
	if not ITEMS.has(item_id):
		return {}
	var definition: Dictionary = ITEMS[item_id] as Dictionary
	return (definition.get("food_profile", {}) as Dictionary).duplicate(true)


static func get_food_spoil_phases(item_id: String) -> int:
	var profile: Dictionary = get_food_profile(item_id)
	return maxi(0, int(profile.get("spoil_phases", 0)))


static func get_food_base_quality(item_id: String) -> float:
	var profile: Dictionary = get_food_profile(item_id)
	return clampf(float(profile.get("base_quality", 1.0)), 0.10, 1.20)


static func get_food_indigestion_risk(item_id: String) -> float:
	var profile: Dictionary = get_food_profile(item_id)
	return clampf(float(profile.get("indigestion_risk", 0.0)), 0.0, 1.0)


static func is_raw_food(item_id: String) -> bool:
	var profile: Dictionary = get_food_profile(item_id)
	return bool(profile.get("raw", false))


static func is_raw_meat(item_id: String) -> bool:
	var profile: Dictionary = get_food_profile(item_id)
	return bool(profile.get("raw_meat", false))


static func get_food_ingredient_group(item_id: String) -> String:
	var profile: Dictionary = get_food_profile(item_id)
	return String(profile.get("ingredient_group", ""))


static func get_cooked_result(item_id: String) -> String:
	var profile: Dictionary = get_food_profile(item_id)
	return String(profile.get("cook_result", ""))


static func get_base_hunger_recovery(item_id: String) -> int:
	if not ITEMS.has(item_id):
		return 0
	var definition: Dictionary = ITEMS[item_id] as Dictionary
	var effects: Dictionary = definition.get("consume_effects", {}) as Dictionary
	return maxi(0, int(effects.get("hunger", 0)))


static func is_prepared_portion(item_id: String) -> bool:
	if not ITEMS.has(item_id):
		return false
	var definition: Dictionary = ITEMS[item_id] as Dictionary
	return bool(definition.get("prepared_portion", false))


static func get_portion_origin(item_id: String) -> String:
	if not ITEMS.has(item_id):
		return ""
	var definition: Dictionary = ITEMS[item_id] as Dictionary
	return String(definition.get("portion_origin", ""))


static func get_portion_quality_label(quality: float, spoiled: bool = false) -> String:
	if spoiled:
		return "gâtée"
	var safe_quality: float = clampf(quality, 0.0, 1.20)
	if safe_quality >= 1.02:
		return "excellente"
	if safe_quality >= 0.82:
		return "bonne"
	if safe_quality >= 0.62:
		return "correcte"
	if safe_quality >= 0.42:
		return "médiocre"
	if safe_quality >= 0.24:
		return "mauvaise"
	return "gâtée"


static func item_has_hazard_tag(item_id: String, hazard_tag: String) -> bool:
	if hazard_tag.is_empty() or not ITEMS.has(item_id):
		return false
	var definition: Dictionary = ITEMS[item_id] as Dictionary
	var tags: Array = definition.get("hazard_tags", []) as Array
	return tags.has(hazard_tag)


static func item_exists(item_id: String) -> bool:
	return ITEMS.has(item_id)


static func get_item(item_id: String) -> Dictionary:
	return (ITEMS.get(item_id, {}) as Dictionary).duplicate(true)


static func get_category(category_id: String) -> Dictionary:
	for category in CATEGORIES:
		if String(category.get("id", "")) == category_id:
			return category.duplicate(true)
	return {}


static func get_category_icon(category_id: String) -> String:
	var category := get_category(category_id)
	return String(category.get("icon", ICON_DIR + "/misc.svg"))
