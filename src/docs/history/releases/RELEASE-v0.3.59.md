# SOUPIR: The Bastion — v0.3.59 CANDIDAT

Base exclusive : v0.3.58 CANDIDAT, archive SHA-256 `e5739af31c0472a9a6d4aa49f2d5105ca7907e7db0adf7f41b99db4ec16efdd2`.

Version de stabilisation après les trois audits de v0.3.58. Aucun paysage, asset, roman ou règlement économique général changé.

- E01–E06 : garantir un objectif de collecte/fouille/chasse sur chaque carte, dédier la compétence Piégeage et collecte à l'action Voilard, séparer les tirages mécaniques du rendu, prendre en compte le bonus de l'outil actif sans passer par les effets des substances, traduire les noms des terrains et ôter le drapeau ressource du camion.
- O01/O04/O05/O06 : intervalles en minutes absolues et horaires réels, vérification des équipages au départ et indisponibilités, retour horodaté à partir du départ réel. Les anciennes expéditions restent documentées ; on ne réécrit pas leurs rapports.
- O02/X01 : interruption du temps et des parcours audités lors d'une expulsion ou d'un décès ; suppression des rafraîchissements normaux sur un état terminal. Fabrication, soins et récompenses d'expédition non attribués après interruption terminale.
- O03/F01/F03/F04 : conservation des données par fiole/bouteille dans les parcours audités. Les lots génériques ont une entrée de métadonnées par copie physique, les acquisitions commerciales renseignent explicitement la dernière copie, les retraits sont atomiques. La fabrication retire les données de réserve avec les composants. Le receleur conserve les métadonnées ; les identifiants obsolètes sont remappés ou exclus, sans rachat d'un objet automatiquement converti.
- F02 : fermeture de l'ancien bail à l'achat, conservation des arriérés, normalisation conservatrice d'un propriétaire encore attribué avec facturation ancienne.
- D03 : délai d'une heure de jeu après refus d'enrôlement sur la même mission ; pas de nouveau tirage pendant ce délai, pas de nouveau coût ni changement des chances.
- Q01/Q02 : correction des assertions historiques de ressources et de version applicables à cette version. Un ancien test v354 du camion remplacé en v355 reste historique.

Ne sont pas traités comme bugs certains : D01 (coût de la prudence), D02 (bilan humain vs objectif), D04 (équilibrage des soins et métiers), D05 (pénuries et répétitions), Q04–Q06 (couverture des bancs, ancien contrat de rôles protégés, sauvegarde native et Android). Une ancienne sauvegarde déjà corrompue n'a pas nécessairement assez d'informations pour restaurer les anciennes métadonnées, les anciens paiements ou l'attribution d'un logement perdu. Pas de remboursement ni reconstruction automatique. Pas de changement de format de sauvegarde.

Voir `RELEASE_QA_v0.3.59.md` et le paquet QA séparé.
