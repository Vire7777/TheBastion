# SOUPIR: The Bastion — sources et droits audio

> **Mise à jour courante 30 octobre 2026 :** `field-market.ogg` est désormais une boucle CC0 du WAV fourni par le créateur (richwise, Freesound 497421) ; `field-lower-bar.ogg` est inchangé et le créateur atteste que son montage ne contient plus de jukebox audible. Ces confirmations ne constituent pas une expertise acoustique ou juridique indépendante.

> **Historique v0.1.203 (22 octobre 2026)** : ce document décrit l’historique des conversions et les noms locaux utilisés lors de l’intégration. Le créateur précise maintenant que **tous les sons proviennent de Freesound ou des musiques OpenGameArt**, même si plusieurs ont été renommés avant leur intégration. Le registre actuel complet est **[PROVENANCE-AUDIO.md](PROVENANCE-AUDIO.md)** et `build/audio-rights.json` : **66 pistes sous licences CC0/CC BY documentees selon les fiches et les confirmations du createur ; 1 montage ancien de bar est maintenu sur attestation de suppression de musique**. Les attributions exigées sont dans [ATTRIBUTIONS-AUDIO.md](ATTRIBUTIONS-AUDIO.md). Les commentaires historiques « auteurs/enregistrements du créateur » ci-dessous doivent être compris comme « fichiers remis au développeur par le créateur du jeu », **pas** comme une déclaration que l’auteur du jeu a enregistré les sons.

## Corrections de cette livraison

Six fichiers **authentiques remis par le créateur du jeu** sont désormais convertis en OGG Vorbis et présents dans `src/assets/audio`, sans installation ni réseau :

| Fichier du jeu | Enregistrement d'origine | Lieu / déclenchement | Licence et vigilance |
|---|---|---|---|
| `field-market.ogg` | `497421__richwise__very-busy-bar.wav` | Marché (foule de conversations, sans discours distinct et sans musique annoncée par richwise), boucle de 59,36 s | **CC0**, [richwise / Very Busy Bar](https://freesound.org/people/richwise/sounds/497421/). Source fournie le 30 octobre 2026, conversion OGG et fondu de jonction 1,5 s. Ancienne prise Nakhas CC BY-NC retirée du jeu. |
| `field-square.ogg` | `Market.wav` | Place centrale, hors horaires du marché | **CC0** : Apollo89 / SpyrosPolitis ou MARKET / SamuelGremaud ; source exacte à départager (v0.1.203). |
| `field-press.ogg` | `press.wav` | Presses des Manufactures de mycélium | **CC0** : [mark646 / Schnellläuferpresse 03](https://freesound.org/people/mark646/sounds/209217/), confirmé v0.1.203. |
| `field-barracks.ogg` | `guard_walking.mp3` | Quartier d'entree et salle d'entrainement de la caserne | **CC0** : Group Walking (beautifuldaymonster1968) ou footsteps.wav (freefire66) ; choix precis de source restant a documenter. |
| `field-cough.ogg` | `146873__elle-trudgett__male-sick-cough.wav` | Infirmerie, une toux sur deux | **CC0**, elle-trudgett, [source](https://freesound.org/people/elle-trudgett/sounds/146873/). |
| `field-cough-2.ogg` | `240373__mariiao2__cough-2.mp3` | Infirmerie, en alternance avec l'autre toux | **CC0 vérifiée en v0.1.202**, mariiao2, [source](https://freesound.org/people/mariiao2/sounds/240373/). |

Les longues prises de son sont compressées sans changer de nature, et leurs jonctions de boucle sont fondues. Les toux restent des échantillons très courts, joués à intervalles espacés et **jamais en boucle**. Elles fonctionnent pendant l'attente et les soins à l'infirmerie, et cessent à la sortie. Les sons des lieux et le Bourdon suivent les réglages d'ambiance ; les musiques existantes suivent un réglage séparé. Le jeu fonctionne hors ligne, y compris dans l'APK Android après reconstruction.

**IMPORTANT :** le fait qu'un son ait été fourni par l'auteur du jeu ne prouve pas que sa licence permette la vente. Les fichiers non commerciaux ou de provenance non vérifiée doivent être remplacés, régularisés ou retirés avant toute diffusion commerciale.

## Enregistrements fournis pour les lieux publics et les gestes discrets

Cinq **fichiers audio réels fournis par le créateur** ont été ajoutés sans bruit artificiel. Leurs sources proviennent de Freesound d’après l’auteur du projet ; les correspondances exactes restent à vérifier pour certains. Les trois premières prises de son sont mises en boucle avec un raccord de 1,6 seconde ; les deux autres sont des sons ponctuels, **jamais** en boucle.

| Fichier du jeu | Original | Déclenchement | Droits |
|---|---|---|---|
| `field-lower-bar.ogg` | `bar clandestine.wav` | Bar des Bas Quartiers ; ambiance intérieure conservée à l’identique | **CC0**, [CHallSmith / Bar, Redneck 2](https://freesound.org/people/CHallSmith/sounds/870550/). Le créateur confirme le 30 octobre 2026 avoir coupé le jukebox du montage livré. Confirmation déclarative, sans examen indépendant de la piste. |
| `field-refectory.ogg` | `refectoire.m4a` | Réfectoire communautaire et petit restaurant des Bas Quartiers | **CC0**, [aisselles / French Bar Ambience](https://freesound.org/people/aisselles/sounds/722659/), identification grâce à la durée avant raccord de 1,6 s (v0.1.202) |
| `field-warehouses.ogg` | `storage.m4a` | Entrepôts ; machines, passages et manutention | **CC0** : [Malcolm_Wilson_Multimedia / Ambience From Forklift Operator in Warehouse](https://freesound.org/people/Malcolm_Wilson_Multimedia/sounds/841261/). |
| `spot-writing.ogg` | `370789__thomas-radio__pencil-writing-on-paper.wav` (extrait de 9 secondes) | Dans les bureaux du Conseil, écriture occasionnelle espacée | **CC0**, [Thomas Radio sur Freesound](https://freesound.org/people/Thomas%20Radio/sounds/370789/) |
| `spot-bar-brawl.ogg` | `bar_brawl.wav` | Bruits occasionnels d'une altercation lointaine au bar ; au maximum une fois par visite, après une attente | **CC0**, [JoeDinesSound / Bar Brawl - next room](https://freesound.org/people/JoeDinesSound/sounds/691587/), même durée 30,466 s (v0.1.202) |

**Choix de design :** pas de fausse ambiance générée pour les Bas Quartiers, les Hauts Quartiers ou le logement. On conserve le Bourdon et la météo réellement audible dans les espaces extérieurs. Les enregistrements du bar, du réfectoire et des entrepôts sont reconnaissables et associés seulement aux lieux où ils sont pertinents. Les gestes ponctuels s'arrêtent dès que le joueur quitte leur scène ou coupe les ambiances. Le son de bagarre est une agitation lointaine dans le bar, pas une déclaration de combat du joueur. Une future version peut le lier directement aux scènes d'altercation.

**Important :** les quatre enregistrements précédemment sans provenance ont été rapprochés des pages source en v0.1.203. Le créateur indique le 30 octobre que le jukebox n’est plus audible dans la version OGG fournie. Le blocage commercial a été retiré sur cette base déclarative, sans affirmation de vérification acoustique indépendante. Les choix précis caserne/place doivent encore être consignés.

## Autres pistes précédemment validées

| Fichier | Source et auteur | Licence |
|---|---|---|
| `bourdon-vibration.ogg` | [RavenWolfProds, Loop SimulatedHeartbeat Normal](https://freesound.org/people/RavenWolfProds/sounds/547434/) | CC0 |
| `jail-cell.ogg` | [Krinkron, Porte cachot + prison](https://freesound.org/people/Krinkron/sounds/167071/) | CC BY 3.0 |
| `assembly-cathedral.ogg` | [unfa, Thriller Ambient](https://freesound.org/people/unfa/sounds/157133/) | CC0 |
| `rain-on-roof.ogg` | [Suso_Ramallo, Rain-OC818](https://freesound.org/people/Suso_Ramallo/sounds/613852/) | CC BY 4.0 |
| `ash-storm-wind.ogg` | [klankbeeld, autumn wind city 151129_0831](https://freesound.org/people/klankbeeld/sounds/330520/) | CC BY 4.0 |
| `industrial-workshop.ogg` | [Lewente, Industrial ambience](https://freesound.org/people/Lewente/sounds/393398/) | CC0 |
| `insect-hatchery.ogg` | [TravieDoodle, Pile of Bugs](https://freesound.org/people/TravieDoodle/sounds/634746/) | CC0 vérifiée en v0.1.202 |
| `music-shadows.ogg` | [Tsorthan Grove, When the Shadows Gather](https://opengameart.org/content/when-the-shadows-gather), scène Burner Fall | CC0 |
| `music-cavern.ogg` | [Paul Wortmann, Dark Cavern Ambient](https://opengameart.org/content/dark-cavern-ambient), cellule des Racines | CC0 |
| `music-title.ogg` | [Brandon Morris (brandon75689), Tragic Ambient Main Menu](https://opengameart.org/content/tragic-ambient-main-menu), fourni comme `intro.ogg`, écran d'accueil | CC0 (également offert sous OGA-BY 3.0) |
| `music-ghost-piano.ogg` | [KiluaBoy, Dark environment / Horror games](https://opengameart.org/content/dark-environment-horror-games), depuis `GoshtPiano2.ogg` | CC0 |
| `music-empty-city.ogg` | [yd, EmptyCity](https://opengameart.org/content/emptycity-background-music), depuis `EmptyCity.ogg` | CC0 |
| `music-insistent.ogg` | [yd, Insistent](https://opengameart.org/content/insistent-background-loop), depuis `Insistent.ogg` | CC0 |
| `music-bleeding-out.ogg` | [Brandon Morris, Bleeding out](https://opengameart.org/content/bleeding-out), depuis `bleeding_out2.ogg` | CC0 |

Les musiques fournies sont des **compositions réelles**, non générées. Le thème d’accueil est réservé à l’introduction (boucle uniquement sur cet écran). Les quatre nouvelles compositions OpenGameArt CC0 remplacent totalement les trois anciennes pistes de Scott Buckley, trop lourdes. Elles servent d’intermèdes **ponctuels, sans boucle** ; `Bleeding out` est notamment prévue pour les scènes de perte, de deuil ou de rétablissement difficile. Le système privilégie une famille de morceaux en fonction du contexte, avec un long silence musical entre les morceaux, sans tirer dans le hasard du gameplay. Les deux musiques CC0 pour événements spécifiques restent inchangées. Les fichiers sources sont déjà au format OGG, sans conversion inutile.

**Mise à jour de la branche musicale :** `music-intervention.ogg`, `music-decoherence.ogg` et `music-balefire.ogg` sont retirés du dossier `src/assets/audio`, du manifeste, du moteur et des crédits. Le préparateur de build les supprime également s’ils existent encore dans un ancien dossier externe `assets`.

Enregistrements CC BY : conserver dans les crédits le nom de l'auteur, le titre, le lien source, la licence et la mention de la conversion / adaptation. CC BY : https://creativecommons.org/licenses/by/4.0/ ; CC BY 3.0 : https://creativecommons.org/licenses/by/3.0/ ; CC BY-NC 4.0 : https://creativecommons.org/licenses/by-nc/4.0/.

## Fonctionnement et contrôle

- Pas d'enregistrement Wikimedia ni de téléchargement externe pour les nouveaux sons.
- L'ancien installateur `installer-sons-reels.*` a été retiré pour qu'il ne remplace pas les pistes retenues.
- Le dossier `src/assets/audio` embarque les **66 pistes** utilisées dans le jeu (47 historiques inchangées, 17 nouvelles en OGG ; toutes les licences sont desormais renseignees, dont 3 confirmees par le createur le 31 octobre 2026).
- Les ambiances du marché et de la place centrale sont distinctes. La place peut être silencieuse hors marché si le joueur coupe les ambiances.
- Dans les Bas Quartiers ou d'autres lieux dépourvus de sons adaptés, seul le Bourdon et, dehors, la météo peuvent être entendus. Aucune ambiance générique artificielle.
- Les enregistrements du `src` ont priorité sur les copies anciennes présentes dans un dossier `assets` de build précédent. Les arrière-plans personnalisés de ce dossier restent prioritaires.
- Ouvrir `ECOUTER-LES-SONS.html` pour les écouter et vérifier les différences avant de publier une nouvelle version.

## Extension acoustique du 31 octobre 2026

Le registre preexistant `build/audio-rights.json` et `PROVENANCE-AUDIO.md` ont ete enrichis des 22 fichiers selectionnes par l'auteur. Conversion **de tous les nouveaux fichiers**, WAV, MP3, FLAC et M4A, en OGG Vorbis 44,1 kHz. Aucun de leurs originaux non compresses n'est dans `src/assets/audio` ; les 25 fichiers historiques etaient deja en OGG et restent intactes.

**Cadence d'ecoute** : des effets courts lors de l'entree dans un lieu (porte, cloche du Conseil), et ailleurs un enregistrement occasional par lieu, jamais une repetition en boucle. Le casino peut conserver une ambiance CC0 en boucle, et la musique de NomadApe n'est jouee que chez le guerisseur et sous le reglage de musique. Les rues Hauts Quartiers et les logements ne sont pas couverts par des sons reconstitues : le Bourdon reste commun et la meteo dans les rues.


## SOURCES AUDIO — v0.2.014, 17 ajouts Freesound

- `spot-home-wind.ogg` — **HarmonicMess**, [842337__harmonicmess__wind-multiple-recs.wav](https://freesound.org/people/HarmonicMess/sounds/842337/), licence **CC0**. Wind through crack; intermittent inside player housing. Conversion OGG.
- `spot-healer-mortar.ogg` — **alexarje**, [863182__alexarje__mincing-with-mortar-soundaction-204.wav](https://freesound.org/people/alexarje/sounds/863182/), licence **CC BY 4.0**. Pestle and mortar in clandestine healer; licence confirmee par le createur. Conversion OGG.
- `field-lower-restaurant-lunch.ogg` — **kevp888**, [869547__kevp888__260809_135748_fr_tourists_at_lunch_time.wav](https://freesound.org/people/kevp888/sounds/869547/), licence **CC-BY-4.0**. Lunch crowd with dishes, edited excerpt; background in lower restaurant. Some original voices are French; edit reduced volume, not speech-verified.. Conversion OGG.
- `spot-expedition-chain.ogg` — **funkysandwich**, [871036__funkysandwich__metal_chain_pickup2.wav](https://freesound.org/people/funkysandwich/sounds/871036/), licence **CC0**. Small chain sound for loading supplies in expedition courtyard. Conversion OGG.
- `spot-council-chair.ogg` — **Nita6**, [620180__nita6__move-a-chair.mp3](https://freesound.org/people/Nita6/sounds/620180/), licence **CC0**. Chair movement in hearings and offices; third-party CC0 attribution noted. Conversion OGG.
- `music-upper-organ.ogg` — **Ohrwurm**, [76904__ohrwurm__titanic-philharmonie-organ-loin-du-bal.wav](https://freesound.org/people/Ohrwurm/sounds/76904/), licence **CC0**. Mechanical 1910s Welte organ plays public-domain Loin du bal by Ernest Gillet; occasional upper district music, non-looping. Conversion OGG.
- `spot-infirmary-groan.ogg` — **iggy1345**, [103072__iggy1345__groans.wav](https://freesound.org/people/iggy1345/sounds/103072/), licence **CC0**. Quiet groans for infirmary and healer. Conversion OGG.
- `spot-junk-toolbox.ogg` — **NWSP**, [240743__nwsp__tool-box.wav](https://freesound.org/people/NWSP/sounds/240743/), licence **CC-BY-4.0**. Tools handled for junkyard, dealer, forge. Conversion OGG.
- `spot-home-drips.ogg` — **arseniiv**, [257349__arseniiv__small-water-drops.flac](https://freesound.org/people/arseniiv/sounds/257349/), licence **CC0**. Slow drops for deteriorated housing. Conversion OGG.
- `spot-shop-drawer-open.ogg` — **SRuelas**, [334495__sruelas__drawer-open.wav](https://freesound.org/people/SRuelas/sounds/334495/), licence **CC-BY-3.0**. Opening drawer in small shops and administrative desks. Conversion OGG.
- `spot-infirmary-flapping.ogg` — **felix.blume**, [434079__felixblume__flag-flapping-in-the-wind-cable-knocking-on-the-mast-close-recording.wav](https://freesound.org/people/felix.blume/sounds/434079/), licence **CC0**. FIRST FIVE SECONDS ONLY, user-directed repurposing: flapping/tapping heard as stretcher material. Conversion OGG.
- `spot-home-squeak.ogg` — **NachtmahrTV**, [556713__nachtmahrtv__squeaking-door.wav](https://freesound.org/people/NachtmahrTV/sounds/556713/), licence **CC0**. Trimmed long creaky door for housing and clandestine healer. Conversion OGG.
- `spot-shop-drawer-slam.ogg` — **maurelio817**, [680521__maurelio817__drawer-slam.m4a](https://freesound.org/people/maurelio817/sounds/680521/), licence **CC0**. Drawer slamming in shop; licence confirmee par le createur. Conversion OGG.
- `spot-infirmary-pain-woman.ogg` — **Valerie-Vivegnis**, [767948__valerie-vivegnis__cry-pain-woman-2.wav](https://freesound.org/people/Valerie-Vivegnis/sounds/767948/), licence **CC BY 4.0**. Woman cries in pain; licence confirmee par le createur. Conversion OGG.
- `spot-infirmary-pain-man.ogg` — **Valerie-Vivegnis**, [768194__valerie-vivegnis__pain-man-crying-and-groaning.wav](https://freesound.org/people/Valerie-Vivegnis/sounds/768194/), licence **CC-BY-4.0**. Male patient groans in pain; credit required. Conversion OGG.
- `spot-root-whisper-evil.ogg` — **SoundBiterSFX**, [730965__soundbitersfx__whisper-evil-little-nothings-to-me.wav](https://freesound.org/people/SoundBiterSFX/sounds/730965/), licence **CC0**. Sinister English whispers, occasional in Root cell; some words intelligible. Conversion OGG.
- `spot-root-whisper-echo.ogg` — **IanStarGem**, [341841__ianstargem__whisper.wav](https://freesound.org/people/IanStarGem/sounds/341841/), licence **CC0**. Short processed ghostly whisper, Root cell. Conversion OGG.

**Confirmations recues le 31 octobre 2026 :** 863182 sous CC BY 4.0, 680521 sous CC0 et 767948 sous CC BY 4.0, d'apres les mentions relevees par le createur sur Freesound. L'audit n'a pas pu reouvrir directement ces trois pages ; conserver les credits pour les deux sons sous CC BY.

## Mise a jour v0.2.016 : pas et pages (31 octobre 2026)

- `spot-district-concrete-steps.ogg` : cris, *FootSteps in a Concrete Corridor 2*, [Freesound 167686](https://freesound.org/people/cris/sounds/167686/), **CC0**. Source WAV de 52.874 s ; extrait 8.0-18.5 s, 10.5 s en OGG. Quartiers bas et hauts.
- `spot-council-library-pages.ogg` : j1987, *page_flipping.wav*, [Freesound 573068](https://freesound.org/people/j1987/sounds/573068/), **CC0**. 15.2 s en OGG, livre ouvert / pages tournees. Bibliotheque du Conseil.
- L'enregistrement `field-lower-restaurant-lunch.ogg` du restaurant des Bas-Quartiers contient deja vaisselle, couverts et conversations ; **aucun second fond n'est ajoute**. Le fichier OGG de v0.2.015 etait defectueux (-91 dB). Il a ete reconverti depuis le WAV d'origine (extrait 75-126 s, +4 dB, -25.5 dB moyen, fondu court), CC BY 4.0 : kevp888.
- Fonds sonores continus separes des effets courts (10 a 30 s apres le son precedent), sans tirer dans le hasard du gameplay. Les effets dramatiques et musicaux gardent un traitement a part.

Mise au point v0.2.016 : l'ancien OGG field-lower-restaurant-lunch.ogg (51s, 9706 octets, -91 dB) etait pratiquement inaudible. L'audio utilisateur a ete repris sans modification de contenu, coupe 75-126s, converti en OGG audible (-25.5 dB moyen, -3.2 dB peak) ; 63 des 64 anciens OGG restent inchanges.

## Pixabay — Résidence du parrain — v0.3.7

- `gramophone-new-orleans-nights.ogg` : « New Orleans Nights » — djovan, Pixabay ID 497011 : https://pixabay.com/music/traditional-jazz-new-orleans-nights-497011/ . Licence : Pixabay Content License (https://pixabay.com/service/terms/#license), et non CC0. Original fourni par le créateur : `djovan-new-orleans-nights-497011.mp3`. Edition : gramophone mono, tempo ×0,8 sans baisse de hauteur, souffle/craquements modérés.
- `gramophone-night-jazz.ogg` : « Night Jazz » — AurecTheme, Pixabay ID 604811 : https://pixabay.com/music/traditional-jazz-night-jazz-604811/ . Licence : Pixabay Content License, et non CC0. Original fourni : `aurec-night-jazz-604811.mp3`. Edition : remaster gramophone adouci en v0.3.8, mono et filtrage doux, vitesse et hauteur de la musique originale conservées. Piste indiquée comme enregistrée dans Content ID sur Pixabay.

Selon les conditions officielles vérifiées le 18 novembre 2026 : crédit non obligatoire mais recommandé, usage possible dans un jeu original, redistribution autonome des morceaux interdite. Les fiches indiquent une production générée par IA.
