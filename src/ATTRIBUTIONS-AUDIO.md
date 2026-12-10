# SOUPIR: The Bastion - droits et credits audio

**Mise a jour : 31 octobre 2026.** Les 66 pistes OGG sont documentees dans `build/audio-rights.json` : 66 licences sources sont documentees (CC0 ou CC BY 3.0/4.0). Les trois dernieres ont ete confirmees le 31 octobre par le createur a partir de leurs fiches Freesound : mortier CC BY 4.0, tiroir CC0, plainte feminine CC BY 4.0. Le controle commercial n'a plus de blocage de licence. Aucune piste identifiee CC BY-NC n'est distribuee. Les deux pistes qui faisaient l'objet d'un blocage de diffusion ont ete traitees suivant les indications de l'auteur du jeu.

## Nouvelles confirmations

- `field-market.ogg` : remplace l'ancien enregistrement Nakhas sous CC BY-NC par **Very Busy Bar** de **richwise**, [Freesound 497421](https://freesound.org/people/richwise/sounds/497421/), **CC0**. L'auteur de l'enregistrement dit explicitement qu'aucune musique n'y jouait. Le WAV remis par le createur a ete converti en OGG stereo (boucle avec fondu de 1,5 s et attenuation de 4 dB). La sonorite de foule du bar sert provisoirement d'ambiance de marche dans le jeu.
- `field-lower-bar.ogg` : **CHallSmith**, [Bar, Redneck 2, Indistinct Music](https://freesound.org/people/CHallSmith/sounds/870550/), **CC0**. Le fichier OGG du jeu **n'a pas ete modifie**. Le createur du jeu confirme le 30 octobre 2026 avoir retire le jukebox de son montage et ne plus entendre de musique. **Le blocage interne a ete leve sur sa declaration** ; nous n'avons pas compare a l'oreille les sources ni juridiquement valide l'absence de contenu protege. L'avertissement du son original reste consigne dans la provenance.

## Attributions obligatoires des sons CC BY

- `jail-cell.ogg` : **Krinkron**, *Porte cachot+prison.wav*, https://freesound.org/people/Krinkron/sounds/167071/ ; CC BY 3.0 https://creativecommons.org/licenses/by/3.0/ ; conversion OGG.
- `ash-storm-wind.ogg` : **klankbeeld**, *autumn wind city 151129_0831.wav*, https://freesound.org/people/klankbeeld/sounds/330520/ ; CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ ; adaptation OGG.
- `rain-on-roof.ogg` : **Suso_Ramallo**, *Rain-OC818.wav*, https://freesound.org/people/Suso_Ramallo/sounds/613852/ ; CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ ; conversion OGG.

Les autres pistes CC0 n'exigent pas de credit, mais les auteurs et URL sont conserves dans `PROVENANCE-AUDIO.md`. La source precise de deux pistes anciennes (place et caserne) reste a departager entre deux candidates toutes deux CC0.


## Nouveaux enregistrements approuves (31 octobre 2026)

22 enregistrements fournis par le createur, adaptes en OGG (44,1 kHz), sans les fichiers WAV/MP3/FLAC/M4A d'origine dans le ZIP. Le registre exhaustif reste `build/audio-rights.json`, avec tableau lisible dans `PROVENANCE-AUDIO.md`.

- **CC BY 3.0, attribution obligatoire** : `music-healer-ritual.ogg` : **NomadApe**, *Didgeridoo and Shaker and Shamanic Drum (Low A Key)*, [Freesound 444928](https://freesound.org/s/444928/), [licence CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Conversion M4A vers OGG ; musique jouee chez le guerisseur clandestin uniquement si la musique est activee.
- **CC0** : 20 nouveaux enregistrements Freesound ainsi que *Truck, maneuvering and unloading*, **Joseph SARDIN**, [BigSoundBank n°1449](https://bigsoundbank.com/truck-maneuvering-and-unloading-s1449.html), sous CC0. Les credits individuels, fichiers et URL figurent dans `PROVENANCE-AUDIO.md` et le menu du jeu.
- L'ambiance du bar CHallSmith reste inchangée et la declaration du createur au sujet du jukebox reste conservee ; elle ne doit pas etre transformee en expertise independante.

## Controle

```sh
node build/check-audio-rights.mjs
node build/check-audio-rights.mjs --commercial
```

Le controle commercial s'appuie sur les sources licenciees et les attestations du createur : il ne remplace pas une expertise juridique ou acoustique independante. En cas de presence persistante d'une musique tierce dans le son du bar, il faudra remettre un blocage et modifier le fichier.


## ATTRIBUTIONS AUDIO — v0.2.014, 17 ajouts Freesound

- `spot-home-wind.ogg` — **HarmonicMess**, [842337__harmonicmess__wind-multiple-recs.wav](https://freesound.org/people/HarmonicMess/sounds/842337/), licence **CC0**. Wind through crack; intermittent inside player housing. Conversion OGG.
- `spot-healer-mortar.ogg` — **alexarje**, [863182__alexarje__mincing-with-mortar-soundaction-204.wav](https://freesound.org/people/alexarje/sounds/863182/), licence **CC BY 4.0**. Mortier du guerisseur clandestin ; source WAV convertie en OGG sans coupe. Conversion OGG. [Licence CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ; attribution obligatoire. Licence rapportee par le createur le 31 octobre 2026.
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
- `spot-shop-drawer-slam.ogg` — **maurelio817**, [680521__maurelio817__drawer-slam.m4a](https://freesound.org/people/maurelio817/sounds/680521/), licence **CC0**. Tiroir du commerce ; source M4A convertie en OGG sans coupe. Conversion OGG. Licence rapportee par le createur le 31 octobre 2026.
- `spot-infirmary-pain-woman.ogg` — **Valerie-Vivegnis**, [767948__valerie-vivegnis__cry-pain-woman-2.wav](https://freesound.org/people/Valerie-Vivegnis/sounds/767948/), licence **CC BY 4.0**. Cri de douleur de patiente ; source WAV convertie en OGG sans coupe. Conversion OGG. [Licence CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ; attribution obligatoire. Licence rapportee par le createur le 31 octobre 2026.
- `spot-infirmary-pain-man.ogg` — **Valerie-Vivegnis**, [768194__valerie-vivegnis__pain-man-crying-and-groaning.wav](https://freesound.org/people/Valerie-Vivegnis/sounds/768194/), licence **CC-BY-4.0**. Male patient groans in pain; credit required. Conversion OGG.
- `spot-root-whisper-evil.ogg` — **SoundBiterSFX**, [730965__soundbitersfx__whisper-evil-little-nothings-to-me.wav](https://freesound.org/people/SoundBiterSFX/sounds/730965/), licence **CC0**. Sinister English whispers, occasional in Root cell; some words intelligible. Conversion OGG.
- `spot-root-whisper-echo.ogg` — **IanStarGem**, [341841__ianstargem__whisper.wav](https://freesound.org/people/IanStarGem/sounds/341841/), licence **CC0**. Short processed ghostly whisper, Root cell. Conversion OGG.

**Confirmations du 31 octobre 2026 :** le createur a lu les licences sur les fiches Freesound 863182 (CC BY 4.0), 680521 (CC0) et 767948 (CC BY 4.0). Ces indications n'ont pas ete revues directement sur Freesound par l'audit ; les liens, auteurs et montages sont documentes ci-dessus. Les deux pistes CC BY imposent des credits publics.


## Freesound CC0 ajoutes en v0.2.016

- `spot-district-concrete-steps.ogg` — **cris**, *FootSteps in a Concrete Corridor 2*, [Freesound 167686](https://freesound.org/people/cris/sounds/167686/), **CC0**, passage 8.0-18.5 s du WAV, ajustement de niveau et fondus.
- `spot-council-library-pages.ogg` — **j1987**, *page_flipping.wav*, [Freesound 573068](https://freesound.org/people/j1987/sounds/573068/), **CC0**, conversion WAV vers OGG, fondus et ajustement de niveau.

Le CC0 n'oblige pas a afficher une attribution mais les sources sont conservees pour la tracabilite. Les attributions CC BY anterieures demeurent obligatoires.

Mise au point v0.2.016 : l'ancien OGG field-lower-restaurant-lunch.ogg (51s, 9706 octets, -91 dB) etait pratiquement inaudible. L'audio utilisateur a ete repris sans modification de contenu, coupe 75-126s, converti en OGG audible (-25.5 dB moyen, -3.2 dB peak) ; 63 des 64 anciens OGG restent inchanges.


## Résidence du parrain — musiques Pixabay (v0.3.7, vérifiées le 18 novembre 2026)

Les deux pistes de gramophone sont utilisées comme **musique d'ambiance dans le jeu** et adaptées à un rendu de disque ancien. Elles restent soumises à la **Pixabay Content License** (ce **n'est pas** une licence CC0). Cette licence permet l'intégration et la transformation dans une œuvre créative, y compris commerciale ; l'attribution n'est **pas obligatoire** mais est recommandée. La redistribution autonome des morceaux musicaux (même après un simple effet audio) est interdite.

- `gramophone-new-orleans-nights.ogg` — **« New Orleans Nights »**, par **djovan**, [Pixabay 497011](https://pixabay.com/music/traditional-jazz-new-orleans-nights-497011/). Adaptation v0.3.7 : ralentissement du tempo ×0,8 sans changement de hauteur, son mono de gramophone, filtrage, légères distorsions, souffle et craquements mesurés. Crédit recommandé : « New Orleans Nights — djovan, via Pixabay (adapted for SOUPIR: The Bastion) ».
- `gramophone-night-jazz.ogg` — **« Night Jazz »**, par **AurecTheme**, [Pixabay 604811](https://pixabay.com/music/traditional-jazz-night-jazz-604811/). Adaptation v0.3.8 : gramophone adouci, souffle et craquements moins prononcés, vitesse et hauteur originales conservées. **Ce morceau est signalé comme enregistré dans Content ID**, ce qui peut entraîner une réclamation automatique sur les vidéos publiées avec cette musique, malgré son utilisation sous licence Pixabay. Crédit recommandé : « Night Jazz — AurecTheme, via Pixabay (adapted for SOUPIR: The Bastion) ».

- Résumé officiel : https://pixabay.com/service/license-summary/
- Conditions complètes : https://pixabay.com/service/terms/#license

Conserver les noms, identifiants, URL, sources originales fournies et la version de la licence dans les dossiers du projet. Les versions MP3 autonomes ne doivent pas être proposées comme une bande-son redistribuable du jeu.
