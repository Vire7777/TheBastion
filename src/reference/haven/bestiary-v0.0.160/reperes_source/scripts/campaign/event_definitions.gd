extends RefCounted

# Original encounters written for the campaign; game additions, not quotations.
const EVENTS: Array[Dictionary] = [
	{
		"id": "ashes_cart",
		"contexts": [
			"road"
		],
		"title": "La charrette renvers\u00e9e",
		"text": "Les brancards sont encore ti\u00e8des. Sous la toile br\u00fbl\u00e9e, quelque chose a \u00e9chapp\u00e9 aux flammes. Des traces de bottes remontent vers l'ouest.",
		"options": [
			{
				"label": "Fouiller avec les \u00e9claireurs",
				"effects": {
					"resources": {
						"ration": 3,
						"scrap_materials": 3
					},
					"heat": 2
				},
				"skill": "scavenging",
				"difficulty": 2,
				"failure": {
					"hurt_one": 8,
					"heat": 3
				}
			},
			{
				"label": "Effacer nos traces et repartir",
				"effects": {
					"heat": -4,
					"movement": -1
				}
			},
			{
				"label": "R\u00e9cup\u00e9rer seulement le bois",
				"effects": {
					"resources": {
						"wood": 3
					},
					"movement": -1
				}
			}
		],
		"once": false
	},
	{
		"id": "sweet_eater",
		"contexts": [
			"road"
		],
		"title": "La Mange-Douce",
		"text": "Une masse translucide s'est \u00e9tal\u00e9e contre les racines. Le blob absorbe lentement la mati\u00e8re humide. Un compagnon veut la chasser ; un autre observe ce qu'elle \u00e9vite.",
		"options": [
			{
				"label": "Observer son passage",
				"effects": {
					"resources": {
						"edible_roots": 4
					},
					"reveal": 2,
					"hope": 2
				},
				"skill": "zoology",
				"difficulty": 2,
				"failure": {
					"movement": -2
				}
			},
			{
				"label": "La laisser en paix",
				"effects": {
					"stress": -2
				}
			},
			{
				"label": "D\u00e9tourner la masse avec une ration",
				"effects": {
					"reveal": 2,
					"heat": -2
				},
				"cost": {
					"ration": 1
				}
			}
		],
		"once": false
	},
	{
		"id": "verriers",
		"contexts": [
			"road"
		],
		"title": "Les verriers",
		"text": "Entre plante, animal et champignon, les verriers ont envahi l'ancien passage. Ce qui semblait inerte se contracte quand les sacs les effleurent. Rien ici n'est tout \u00e0 fait ce qu'il para\u00eet.",
		"options": [
			{
				"label": "Laisser le mycologue ouvrir le chemin",
				"effects": {
					"resources": {
						"medicinal_plants": 3
					},
					"reveal": 1
				},
				"skill": "mycology",
				"difficulty": 3,
				"failure": {
					"hurt_one": 10,
					"stress": 5
				}
			},
			{
				"label": "Contourner le peuplement",
				"effects": {
					"movement": -2
				}
			},
			{
				"label": "Passer en couvrant les mains",
				"effects": {
					"resources": {
						"lianas": 3
					}
				},
				"cost": {
					"bandage": 1
				}
			}
		],
		"once": false
	},
	{
		"id": "igniferes",
		"contexts": [
			"road",
			"camp"
		],
		"title": "Une chaleur minuscule",
		"text": "De petits l\u00e9zards ignif\u00e8res se sont gliss\u00e9s pr\u00e8s des pierres ti\u00e8des. Le cuisinier les regarde avec plus de curiosit\u00e9 que d'app\u00e9tit. Le groupe retrouve un instant le silence.",
		"options": [
			{
				"label": "S'arr\u00eater et observer",
				"effects": {
					"stress": -6,
					"hope": 2,
					"movement": -1
				}
			},
			{
				"label": "Chercher un abri semblable",
				"effects": {
					"reveal": 2
				},
				"skill": "survival",
				"difficulty": 1,
				"failure": {
					"movement": -1
				}
			},
			{
				"label": "Continuer la route",
				"effects": {}
			}
		],
		"once": false
	},
	{
		"id": "rondes",
		"contexts": [
			"road"
		],
		"title": "Le champ de Rondes",
		"text": "Le sol est couvert de Rondes. Certaines sont s\u00e8ches, d'autres semblent gonfl\u00e9es \u00e0 craquer. Les Br\u00fbleurs laissent leurs sillons noirs jusque dans ce champ.",
		"options": [
			{
				"label": "R\u00e9colter prudemment",
				"effects": {
					"resources": {
						"rondes": 5
					}
				},
				"skill": "mycology",
				"difficulty": 3,
				"failure": {
					"hurt_one": 12,
					"heat": 3
				}
			},
			{
				"label": "Ne prendre que les bords du champ",
				"effects": {
					"resources": {
						"rondes": 2
					},
					"movement": -1
				}
			},
			{
				"label": "Suivre le sillon sans r\u00e9colter",
				"effects": {
					"reveal": 2,
					"heat": 1
				}
			}
		],
		"once": false
	},
	{
		"id": "broken_bridge",
		"contexts": [
			"road"
		],
		"title": "Le pont ne tient plus",
		"text": "Une passerelle pend au-dessus du ravin. On pourrait traverser un \u00e0 un, mais les sacs tirent sur les \u00e9paules. Les \u00e9claireurs attendent une direction, pas une liste de gestes.",
		"options": [
			{
				"label": "Confier une corde aux plus adroits",
				"effects": {
					"reveal": 2,
					"heat": -3
				},
				"cost": {
					"rope": 1
				}
			},
			{
				"label": "Tenter le passage",
				"effects": {
					"reveal": 2
				},
				"skill": "navigation",
				"difficulty": 3,
				"failure": {
					"hurt_one": 15,
					"resources": {
						"ration": -2
					}
				}
			},
			{
				"label": "Chercher un d\u00e9tour",
				"effects": {
					"movement": -3,
					"stress": 3
				}
			}
		],
		"once": false
	},
	{
		"id": "spring_taste",
		"contexts": [
			"road"
		],
		"title": "Un go\u00fbt de m\u00e9tal",
		"text": "L'eau sort claire d'une fissure, mais laisse un go\u00fbt de m\u00e9tal. Le groupe a soif. La personne qui tient la premi\u00e8re gourde ne la porte pas encore \u00e0 ses l\u00e8vres.",
		"options": [
			{
				"label": "Laisser le soigneur examiner la source",
				"effects": {
					"resources": {
						"water_canteen": 6
					}
				},
				"skill": "medicine",
				"difficulty": 2,
				"failure": {
					"hurt_one": 6,
					"stress": 3
				}
			},
			{
				"label": "Faire bouillir et filtrer",
				"effects": {
					"resources": {
						"water_canteen": 4
					}
				},
				"cost": {
					"wood": 2
				}
			},
			{
				"label": "Marquer la source comme douteuse",
				"effects": {
					"reveal": 1
				}
			}
		],
		"once": false
	},
	{
		"id": "adult_runaway",
		"contexts": [
			"road"
		],
		"title": "La fugitive",
		"text": "Une femme adulte se cache dans une conduite. Elle est seule, bless\u00e9e, et se redresse trop vite quand elle entend des pas. Elle demande de l'eau avant de demander o\u00f9 vous allez.",
		"options": [
			{
				"label": "Lui faire une place",
				"effects": {
					"recruit": {
						"name": "Eline",
						"sex": "Femme",
						"age": 29,
						"skills": [
							"medicine",
							"empathy",
							"survival"
						]
					},
					"hope": 5,
					"heat": 2,
					"factions": {
						"assembly": 3
					}
				},
				"cost": {
					"water_canteen": 2,
					"ration": 2
				}
			},
			{
				"label": "Lui laisser de quoi repartir",
				"effects": {
					"hope": 2,
					"factions": {
						"assembly": 2
					}
				},
				"cost": {
					"water_canteen": 1
				}
			},
			{
				"label": "Ne pas s'arr\u00eater",
				"effects": {
					"stress": 5,
					"hope": -2
				}
			}
		],
		"once": true
	},
	{
		"id": "old_map",
		"contexts": [
			"road",
			"bastion"
		],
		"title": "Trois traits sur une carte",
		"text": "Un voyageur adulte reconna\u00eet le nom que vous cherchez. Il dessine trois cr\u00eates, puis efface la derni\u00e8re. \u00ab Celle-l\u00e0, il ne faut pas la suivre. \u00bb Il veut quelque chose en \u00e9change.",
		"options": [
			{
				"label": "Payer son information",
				"effects": {
					"clue": "map_traveler",
					"reveal": 3
				},
				"cost": {
					"pieces": 7
				}
			},
			{
				"label": "Partager le repas",
				"effects": {
					"clue": "map_traveler",
					"hope": 2
				},
				"cost": {
					"ration": 3
				}
			},
			{
				"label": "Essayer de gagner sa confiance",
				"effects": {
					"clue": "map_traveler"
				},
				"skill": "persuasion",
				"difficulty": 4,
				"failure": {
					"stress": 3
				}
			}
		],
		"once": true
	},
	{
		"id": "abandoned_cache",
		"contexts": [
			"road"
		],
		"title": "Un signe sous la pierre",
		"text": "Une entaille minuscule marque un muret. Les passeurs cachent parfois des r\u00e9serves de cette mani\u00e8re. Ce qui appartient \u00e0 tous peut aussi appartenir \u00e0 quelqu'un qui reviendra.",
		"options": [
			{
				"label": "Prendre le strict n\u00e9cessaire",
				"effects": {
					"resources": {
						"ration": 2,
						"water_canteen": 2
					},
					"factions": {
						"passers": -1
					}
				}
			},
			{
				"label": "Remplacer les vivres par du mat\u00e9riel",
				"effects": {
					"resources": {
						"ration": 4,
						"water_canteen": 3
					},
					"factions": {
						"passers": 3
					}
				},
				"cost": {
					"scrap_materials": 3
				}
			},
			{
				"label": "Laisser un message, sans rien prendre",
				"effects": {
					"factions": {
						"passers": 2
					},
					"hope": 1
				}
			}
		],
		"once": false
	},
	{
		"id": "patrol_echo",
		"contexts": [
			"road",
			"phase"
		],
		"title": "Des voix dans la brume",
		"text": "Les mots se perdent, pas le claquement du m\u00e9tal. Une patrouille approche. L'\u00e9claireur montre une d\u00e9pression o\u00f9 il serait possible de dispara\u00eetre.",
		"options": [
			{
				"label": "Se dissimuler et ne plus bouger",
				"effects": {
					"stance": "hide",
					"movement": -6,
					"heat": -5
				}
			},
			{
				"label": "Pr\u00e9parer une embuscade",
				"effects": {
					"stance": "ambush",
					"patrol": true,
					"heat": 2
				}
			},
			{
				"label": "S'\u00e9loigner en abandonnant des provisions",
				"effects": {
					"heat": -8,
					"movement": -2
				},
				"cost": {
					"ration": 2
				}
			}
		],
		"once": false
	},
	{
		"id": "humming",
		"contexts": [
			"road",
			"phase"
		],
		"title": "Le Souffle sous les pas",
		"text": "Personne n'en parle d'abord. Puis l'un des compagnons demande si les autres l'entendent aussi. Le rythme semble venir du sol, des troncs, peut-\u00eatre de leurs propres poitrines.",
		"options": [
			{
				"label": "\u00c9couter sans forcer le passage",
				"effects": {
					"hope": 3,
					"stress": -3,
					"reveal": 1
				},
				"skill": "composure",
				"difficulty": 2,
				"failure": {
					"stress": 8
				}
			},
			{
				"label": "Garder les mains occup\u00e9es",
				"effects": {
					"resources": {
						"lianas": 2
					},
					"stress": -2
				}
			},
			{
				"label": "Partir avant que la peur s'installe",
				"effects": {
					"movement": -1,
					"heat": 2
				}
			}
		],
		"once": false
	},
	{
		"id": "rain",
		"contexts": [
			"phase"
		],
		"title": "La pluie charg\u00e9e",
		"text": "Elle colle aux v\u00eatements et noircit les coutures. Une b\u00e2che suffirait \u00e0 prot\u00e9ger les sacs les plus pr\u00e9cieux. Les autres attendront une accalmie.",
		"options": [
			{
				"label": "Prot\u00e9ger le groupe sous une b\u00e2che",
				"effects": {
					"stress": -3,
					"heat": -3
				},
				"cost": {
					"tarp": 1
				}
			},
			{
				"label": "Improviser une couverture de branches",
				"effects": {
					"heat": -2
				},
				"skill": "survival",
				"difficulty": 2,
				"failure": {
					"resources": {
						"ration": -2
					},
					"stress": 5
				}
			},
			{
				"label": "Avancer sous la pluie",
				"effects": {
					"stress": 6,
					"hurt_one": 4,
					"heat": -4
				}
			}
		],
		"once": false
	},
	{
		"id": "private_ration",
		"contexts": [
			"phase",
			"camp"
		],
		"title": "Une ration \u00e0 part",
		"text": "Un compagnon a mis une ration de c\u00f4t\u00e9. Il ne la nie pas. \u00ab Je voulais savoir que demain il en resterait une. \u00bb Les regards se tournent vers le sac ouvert.",
		"options": [
			{
				"label": "Entendre sa peur, puis partager",
				"effects": {
					"stress": -5,
					"hope": 3
				},
				"cost": {
					"ration": 1
				}
			},
			{
				"label": "Rappeler calmement la r\u00e8gle commune",
				"effects": {
					"hope": 2,
					"stress": -2
				},
				"skill": "leadership",
				"difficulty": 2,
				"failure": {
					"stress": 6,
					"hope": -2
				}
			},
			{
				"label": "Le laisser garder sa r\u00e9serve",
				"effects": {
					"stress": 3,
					"hope": -1
				}
			}
		],
		"once": false
	},
	{
		"id": "sore_feet",
		"contexts": [
			"phase"
		],
		"title": "Les pieds en sang",
		"text": "Un adulte marche depuis une heure avec une chaussure qui ne ferme plus. Il n'a rien demand\u00e9. Ce sont les gouttes sur les pierres qui l'ont trahi.",
		"options": [
			{
				"label": "Laisser le soigneur s'en occuper",
				"effects": {
					"health": 4,
					"stress": -3
				},
				"cost": {
					"bandage": 1
				}
			},
			{
				"label": "Faire une vraie halte",
				"effects": {
					"health": 2,
					"stress": -5,
					"movement": -6
				}
			},
			{
				"label": "Improviser une semelle",
				"effects": {
					"stress": -1
				},
				"skill": "crafting",
				"difficulty": 2,
				"failure": {
					"hurt_one": 7
				}
			}
		],
		"once": false
	},
	{
		"id": "argument",
		"contexts": [
			"phase",
			"camp"
		],
		"title": "Deux fa\u00e7ons de survivre",
		"text": "L'un veut verrouiller le camp. L'autre rappelle qu'ils ont eux-m\u00eames frapp\u00e9 \u00e0 des portes closes. Ils ne discutent plus de la prochaine nuit, mais du genre de gens qu'ils deviennent.",
		"options": [
			{
				"label": "Promettre de ne pas abandonner les fuyards",
				"effects": {
					"hope": 5,
					"factions": {
						"assembly": 3
					},
					"heat": 1
				}
			},
			{
				"label": "Donner la priorit\u00e9 aux n\u00f4tres",
				"effects": {
					"stress": -3,
					"factions": {
						"council": 2
					}
				}
			},
			{
				"label": "Laisser chacun parler jusqu'au bout",
				"effects": {
					"stress": -6,
					"hope": 2
				},
				"skill": "empathy",
				"difficulty": 2,
				"failure": {
					"stress": 4
				}
			}
		],
		"once": false
	},
	{
		"id": "memory_song",
		"contexts": [
			"phase",
			"camp"
		],
		"title": "Une chanson incompl\u00e8te",
		"text": "Le refrain s'arr\u00eate toujours au m\u00eame endroit. Quelqu'un conna\u00eet une autre fin, ou croit la conna\u00eetre. Pour une fois, le d\u00e9saccord fait sourire.",
		"options": [
			{
				"label": "Laisser la soir\u00e9e se prolonger",
				"effects": {
					"hope": 5,
					"stress": -8,
					"heat": 2,
					"movement": -2
				}
			},
			{
				"label": "Chanter tout bas",
				"effects": {
					"hope": 2,
					"stress": -4
				}
			},
			{
				"label": "Garder le silence pour les guetteurs",
				"effects": {
					"heat": -2
				}
			}
		],
		"once": false
	},
	{
		"id": "broken_tool",
		"contexts": [
			"phase",
			"camp"
		],
		"title": "Le manche rompu",
		"text": "Le meilleur outil c\u00e8de au mauvais endroit. L'artisan ramasse les morceaux sans un mot. Il sait d\u00e9j\u00e0 lesquels pourront servir de nouveau.",
		"options": [
			{
				"label": "Lui confier de quoi r\u00e9parer",
				"effects": {
					"resources": {
						"tool_kit": 1
					}
				},
				"cost": {
					"wood": 2,
					"scrap_materials": 2
				}
			},
			{
				"label": "R\u00e9cup\u00e9rer les pi\u00e8ces utiles",
				"effects": {
					"resources": {
						"scrap_materials": 2
					},
					"stress": 2
				}
			},
			{
				"label": "Improviser avec les restes",
				"effects": {
					"resources": {
						"rope": 1
					}
				},
				"skill": "mechanics",
				"difficulty": 3,
				"failure": {
					"hurt_one": 5
				}
			}
		],
		"once": false
	},
	{
		"id": "gate_tax",
		"contexts": [
			"bastion"
		],
		"title": "Le prix de la porte",
		"text": "Le garde invente une contribution pour les gens de passage. Derri\u00e8re lui, on voit pourtant d'autres voyageurs entrer sans ouvrir leur bourse.",
		"options": [
			{
				"label": "Payer pour \u00e9viter l'incident",
				"effects": {
					"heat": -2,
					"factions": {
						"council": 2
					}
				},
				"cost": {
					"pieces": 4
				}
			},
			{
				"label": "Laisser le n\u00e9gociateur discuter",
				"effects": {
					"factions": {
						"council": 1
					}
				},
				"skill": "persuasion",
				"difficulty": 3,
				"failure": {
					"resources": {
						"pieces": -3
					},
					"stress": 5
				}
			},
			{
				"label": "Refuser et se tenir \u00e0 l'\u00e9cart",
				"effects": {
					"factions": {
						"council": -3
					},
					"stress": 3
				}
			}
		],
		"once": false
	},
	{
		"id": "press_accident",
		"contexts": [
			"bastion"
		],
		"title": "La presse s'est arr\u00eat\u00e9e",
		"text": "Un ouvrier adulte est bless\u00e9 pr\u00e8s des presses du myc\u00e9lium. Le contrema\u00eetre compte les heures perdues. Les autres comptent les mains capables de le porter.",
		"options": [
			{
				"label": "Pr\u00eater nos soins",
				"effects": {
					"factions": {
						"assembly": 5
					},
					"hope": 4,
					"resources": {
						"pieces": 3
					}
				},
				"cost": {
					"bandage": 2
				}
			},
			{
				"label": "Aider \u00e0 d\u00e9gager la machine",
				"effects": {
					"resources": {
						"pieces": 6,
						"scrap_materials": 2
					}
				},
				"skill": "mechanics",
				"difficulty": 3,
				"failure": {
					"hurt_one": 10
				}
			},
			{
				"label": "Ne pas se m\u00ealer au travail du bastion",
				"effects": {
					"hope": -2
				}
			}
		],
		"once": false
	},
	{
		"id": "insect_surplus",
		"contexts": [
			"bastion"
		],
		"title": "Les couv\u00e9es d\u00e9bordent",
		"text": "La manufacture d'insectes manque de contenants. Un employ\u00e9 propose de vous payer en nourriture pour vider quelques bacs avant le prochain tri.",
		"options": [
			{
				"label": "Accepter le travail",
				"effects": {
					"resources": {
						"insects": 8
					},
					"movement": -3,
					"factions": {
						"council": 1
					}
				}
			},
			{
				"label": "N\u00e9gocier des vivres d\u00e9j\u00e0 secs",
				"effects": {
					"resources": {
						"dry_food": 5
					},
					"movement": -2
				},
				"skill": "persuasion",
				"difficulty": 2,
				"failure": {
					"resources": {
						"insects": 3
					},
					"movement": -2
				}
			},
			{
				"label": "D\u00e9cliner",
				"effects": {}
			}
		],
		"once": false
	},
	{
		"id": "wanted_notice",
		"contexts": [
			"bastion"
		],
		"title": "Un avis sur le mur",
		"text": "Les noms sont vagues. La description des sacs l'est moins. Quelqu'un a parl\u00e9 de votre groupe aux Br\u00fbleurs.",
		"options": [
			{
				"label": "Payer un messager pour donner une fausse piste",
				"effects": {
					"heat": -10,
					"factions": {
						"passers": 2
					}
				},
				"cost": {
					"pieces": 6
				}
			},
			{
				"label": "Changer les signes distinctifs",
				"effects": {
					"heat": -6
				},
				"cost": {
					"scrap_materials": 2
				}
			},
			{
				"label": "Partir sans rien arracher au mur",
				"effects": {
					"heat": 3,
					"movement": -2
				}
			}
		],
		"once": false
	},
	{
		"id": "assembly_table",
		"contexts": [
			"bastion"
		],
		"title": "La table de l'Assembl\u00e9e",
		"text": "On vous offre une place, pas une promesse. Autour de la table, les bols ne sont pas plus pleins que les v\u00f4tres. Quelqu'un demande ce que vous \u00eates dispos\u00e9s \u00e0 partager.",
		"options": [
			{
				"label": "Contribuer aux r\u00e9serves communes",
				"effects": {
					"factions": {
						"assembly": 7
					},
					"hope": 4,
					"clue": "assembly_testimony"
				},
				"cost": {
					"ration": 4
				}
			},
			{
				"label": "Offrir le savoir d'un compagnon",
				"effects": {
					"factions": {
						"assembly": 4
					},
					"resources": {
						"medicinal_plants": 2
					}
				},
				"skill": "medicine",
				"difficulty": 2,
				"failure": {
					"factions": {
						"assembly": 1
					}
				}
			},
			{
				"label": "\u00c9couter sans s'engager",
				"effects": {
					"reveal": 1
				}
			}
		],
		"once": true
	},
	{
		"id": "burner_envoy",
		"contexts": [
			"bastion"
		],
		"title": "Le messager des Br\u00fbleurs",
		"text": "Il parle comme un marchand, mais garde ses gants. Il ne promet pas que tous les chefs vous laisseront passer. Seulement que lui se souviendra de ce que vous avez donn\u00e9.",
		"options": [
			{
				"label": "Acheter un sauf-conduit incertain",
				"effects": {
					"factions": {
						"burners": 7,
						"assembly": -4
					},
					"heat": -8
				},
				"cost": {
					"pieces": 10
				}
			},
			{
				"label": "Lui soutirer une information",
				"effects": {
					"reveal": 3,
					"clue": "burner_routes"
				},
				"skill": "reasoning",
				"difficulty": 4,
				"failure": {
					"heat": 8
				}
			},
			{
				"label": "Couper court \u00e0 la conversation",
				"effects": {
					"factions": {
						"burners": -2
					},
					"hope": 1
				}
			}
		],
		"once": true
	},
	{
		"id": "old_archive",
		"contexts": [
			"bastion"
		],
		"title": "Le registre oubli\u00e9",
		"text": "Dans un registre rong\u00e9, plusieurs convois ont la m\u00eame destination. Apr\u00e8s une certaine date, les pages restent vides. Le nom du lieu, lui, est encore lisible.",
		"options": [
			{
				"label": "Acheter une copie des derni\u00e8res pages",
				"effects": {
					"clue": "old_register",
					"reveal": 2
				},
				"cost": {
					"pieces": 8
				}
			},
			{
				"label": "Croiser les dates et les itin\u00e9raires",
				"effects": {
					"clue": "old_register"
				},
				"skill": "reasoning",
				"difficulty": 3,
				"failure": {
					"movement": -2
				}
			},
			{
				"label": "Noter seulement le nom du lieu",
				"effects": {
					"hope": 1
				}
			}
		],
		"once": true
	},
	{
		"id": "market_promise",
		"contexts": [
			"bastion"
		],
		"title": "Une livraison promise",
		"text": "Une marchande peut vous faire apporter des vivres apr\u00e8s sa prochaine tourn\u00e9e. Elle a besoin de m\u00e9tal aujourd'hui. Le n\u00e9gociateur du groupe juge sa promesse cr\u00e9dible, sans la garantir.",
		"options": [
			{
				"label": "Conclure l'\u00e9change",
				"effects": {
					"delay": {
						"turns": 3,
						"title": "La promesse tenue",
						"text": "Le livreur a retrouv\u00e9 votre piste. Les sacs promis sont arriv\u00e9s.",
						"effects": {
							"resources": {
								"ration": 6,
								"water_canteen": 4
							},
							"factions": {
								"passers": 3
							}
						}
					}
				},
				"cost": {
					"iron": 3
				}
			},
			{
				"label": "Ne faire que du commerce imm\u00e9diat",
				"effects": {
					"resources": {
						"pieces": 2
					}
				},
				"cost": {
					"scrap_materials": 2
				}
			},
			{
				"label": "Refuser",
				"effects": {}
			}
		],
		"once": false
	},
	{
		"id": "camp_seepage",
		"contexts": [
			"camp"
		],
		"title": "L'eau sous les abris",
		"text": "Le sol boit mal. Une rigole s'est form\u00e9e sous les couchages et les r\u00e9serves touchent presque l'eau. L'un des habitants a d\u00e9j\u00e0 commenc\u00e9 \u00e0 soulever les caisses.",
		"options": [
			{
				"label": "Consolider les appuis",
				"effects": {
					"stress": -3
				},
				"cost": {
					"wood": 3,
					"stone": 2
				}
			},
			{
				"label": "Faire confiance au bricoleur",
				"effects": {
					"resources": {
						"clay": 2
					}
				},
				"skill": "crafting",
				"difficulty": 2,
				"failure": {
					"resources": {
						"ration": -2
					},
					"stress": 6
				}
			},
			{
				"label": "D\u00e9placer les couchages",
				"effects": {
					"stress": 4,
					"movement": -3
				}
			}
		],
		"once": false
	},
	{
		"id": "camp_smoke",
		"contexts": [
			"camp"
		],
		"title": "La fum\u00e9e monte droit",
		"text": "Il n'y a plus de vent. La fum\u00e9e du foyer trace une ligne nette au-dessus des arbres. Les guetteurs la voient ; d'autres la verront aussi.",
		"options": [
			{
				"label": "\u00c9teindre et se dissimuler",
				"effects": {
					"stance": "hide",
					"heat": -6,
					"stress": 2
				}
			},
			{
				"label": "Disperser le feu dans les braises",
				"effects": {
					"heat": -4
				},
				"skill": "survival",
				"difficulty": 2,
				"failure": {
					"heat": 5
				}
			},
			{
				"label": "Garder le repas chaud",
				"effects": {
					"hope": 3,
					"stress": -3,
					"heat": 7
				}
			}
		],
		"once": false
	},
	{
		"id": "camp_visitors",
		"contexts": [
			"camp"
		],
		"title": "Trois silhouettes aux abris",
		"text": "Des adultes attendent hors de la palissade. Ils n'ont pas tir\u00e9 leurs couteaux. Ils demandent un repas et proposent, en \u00e9change, du travail et des nouvelles de la route.",
		"options": [
			{
				"label": "Partager le repas contre leurs nouvelles",
				"effects": {
					"clue": "camp_visitors",
					"factions": {
						"passers": 4
					},
					"hope": 3
				},
				"cost": {
					"ration": 3
				}
			},
			{
				"label": "\u00c9changer des vivres contre du bois",
				"effects": {
					"resources": {
						"wood": 7,
						"lianas": 3
					}
				},
				"cost": {
					"ration": 2
				}
			},
			{
				"label": "Les garder \u00e0 distance",
				"effects": {
					"heat": -2,
					"hope": -2
				}
			}
		],
		"once": true
	},
	{
		"id": "camp_garden",
		"contexts": [
			"camp"
		],
		"title": "Quelque chose a pouss\u00e9",
		"text": "Une pousse a travers\u00e9 la terre retourn\u00e9e. Ce n'est pas grand-chose. Pourtant, plusieurs personnes viennent la voir avant de reprendre leur travail.",
		"options": [
			{
				"label": "Prot\u00e9ger la pousse",
				"effects": {
					"hope": 5,
					"stress": -4,
					"resources": {
						"edible_roots": 2
					}
				},
				"cost": {
					"water_canteen": 1
				}
			},
			{
				"label": "Laisser le botaniste examiner les racines",
				"effects": {
					"resources": {
						"edible_roots": 4
					},
					"hope": 2
				},
				"skill": "botany",
				"difficulty": 2,
				"failure": {
					"stress": 2
				}
			},
			{
				"label": "La laisser pousser sans y toucher",
				"effects": {
					"hope": 2
				}
			}
		],
		"once": false
	},
	{
		"id": "camp_guard",
		"contexts": [
			"camp"
		],
		"title": "Le guetteur endormi",
		"text": "Personne n'est entr\u00e9. Cela n'emp\u00eache pas la col\u00e8re. Le guetteur explique qu'il a travaill\u00e9 toute la journ\u00e9e avant de monter sur la tour. Il ne cherche m\u00eame pas \u00e0 se d\u00e9fendre.",
		"options": [
			{
				"label": "R\u00e9organiser le repos, sans punition",
				"effects": {
					"stress": -6,
					"hope": 3,
					"movement": -3
				}
			},
			{
				"label": "Rappeler le danger \u00e0 tout le monde",
				"effects": {
					"heat": -2
				},
				"skill": "leadership",
				"difficulty": 2,
				"failure": {
					"stress": 7
				}
			},
			{
				"label": "Maintenir la m\u00eame garde",
				"effects": {
					"hope": -3,
					"heat": 2
				}
			}
		],
		"once": false
	},
	{
		"id": "camp_metal",
		"contexts": [
			"camp"
		],
		"title": "Un bruit de m\u00e9tal au loin",
		"text": "Ce n'est pas un animal. Le rythme s'arr\u00eate quand les guetteurs cessent de parler, puis reprend derri\u00e8re la lisi\u00e8re. Une patrouille cherche un passage.",
		"options": [
			{
				"label": "Pr\u00e9parer le terrain pour une embuscade",
				"effects": {
					"stance": "ambush",
					"patrol": true
				},
				"cost": {
					"wood": 2
				}
			},
			{
				"label": "Cacher les traces de vie",
				"effects": {
					"stance": "hide",
					"heat": -6
				}
			},
			{
				"label": "Envoyer de fausses traces",
				"effects": {
					"heat": -8
				},
				"skill": "reconnaissance",
				"difficulty": 3,
				"failure": {
					"patrol": true,
					"heat": 4
				}
			}
		],
		"once": false
	}
]
