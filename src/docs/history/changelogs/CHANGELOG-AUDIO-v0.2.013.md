# SOUPIR: The Bastion — Audio expansion

## 31 octobre 2026

Les **22 nouveaux enregistrements remis par l'auteur** sont intégrés dans l'archive source et dans le jeu en **OGG Vorbis**, sans les WAV/MP3/FLAC/M4A originaux. Les 25 OGG historiques sont inchangés octet par octet.

Le **registre officiel préexistant** `build/audio-rights.json` est passé de 25 à 47 lignes. Ses tableaux historiques `PROVENANCE-AUDIO.md`, `SOURCES-AUDIO.md`, `ATTRIBUTIONS-AUDIO.md`, ainsi que `ECOUTER-LES-SONS.html`, sont enrichis sans créer d'inventaire concurrent.

### Déclenchements

- Cour des expéditions : camion qui manœuvre et décharge, moteur au ralenti en alternance, sans répétition immédiate.
- Rues des Bas-Quartiers : chariot, pas, course rare ; aucun faux bruit de foule généré.
- Infirmerie : brancard, chariot de perfusion et fioles en complément des toux préexistantes.
- Maison du Conseil : pas dans le couloir et manipulation de dossiers ; les bureaux conservent le crayon déjà présent.
- Restaurant des Bas-Quartiers : bris de verre isolé, au plus une fois par visite.
- Fosse de combats d'insectes : foule et cloche de boxe à l'entrée de la séance, pas de boucle musicale.
- Cellule de la Racine patiente : chuchotements inquiétants courts et très discrets, une fois par visite ; musique de la caverne conservée.
- Prêteur, marchand de matériaux : clochette, porte et loquet à l'entrée.
- Guérisseur clandestin : toux et bruits de soins ; musique de NomadApe avec le réglage **Musique** (non bouclée).
- Vide-grenier permanent : fouille d'outils, porte lourde occasionnelle.
- Casino des Quartiers hauts : fond sonore de casino en boucle, roulette et jetons espacés.
- Bibliothèque du Conseil : « chut » occasionnel et Bourdon.
- Salle d'audience : coups de marteau ponctuels à l'ouverture de la salle.

Les sons de courte durée et les enregistrements d'ambiance sont gérés par un ordonnanceur **local au navigateur**, sans toucher à l'aléatoire, aux états du monde ni aux sauvegardes. Les sons ponctuels s'arrêtent immédiatement lorsque le joueur quitte le lieu, coupe l'ambiance ou masque l'onglet. La musique est réglée séparément.

Les rues des Quartiers hauts et les logements n'ont pas reçu de nouveaux sons car aucun enregistrement adapté ne faisait partie de cette sélection.

### Conversion

- Sources utilisateur : **130 214 309 octets**.
- Nouveaux fichiers OGG : **9 805 847 octets** (**92,47 %** de réduction).
- Nombre d'OGG dans le projet : **47**, tous Vorbis ; somme **34 195 061 octets**.
- Tous les nouveaux OGG sont échantillonnés à 44,1 kHz ; mono préservé pour les fichiers mono, stéréo préservée pour les fichiers stéréo.
- Le fichier de manipulation de dossiers, 118 s à l'origine, est limité aux premières 40 s. Les chuchotements de 90 s sont limités aux premières 60 s. Les modifications sont inscrites au registre de droits.

### Licences

- **21 CC0** parmi les nouveaux enregistrements, y compris *Truck, maneuvering and unloading* de Joseph SARDIN (BigSoundBank 1449) et `latch.wav` de Mihacappy (Freesound 868283).
- **1 CC BY 3.0**, le didgeridoo/percussions de **NomadApe**, qui doit figurer dans les crédits (source, auteur, licence, adaptation OGG).
- Les 25 originaux demeurent sous leurs crédits/droits antérieurs. Le statut du montage du jukebox demeure une attestation du créateur, pas une nouvelle vérification juridique indépendante.

### Vérification

- **1 276/1 276 régressions** par 16 séries.
- Précontrôle de distribution commerciale réussi par `node build/check-audio-rights.mjs --commercial`.
- Compilation Tweego 2.1.1 + SugarCube 2.30.0 et smoke test Chromium isolé réussis.
- Les 25 enregistrements précédents sont identiques octet par octet.
- Vérification complète des codecs, fichiers, liens de sources, empreintes SHA-256, manifeste et déclaration de licence.

La vérification de droits est documentaire et automatisée ; elle ne remplace pas une écoute humaine complète ni l'examen de droits sous-jacents éventuellement audibles dans des archives.
