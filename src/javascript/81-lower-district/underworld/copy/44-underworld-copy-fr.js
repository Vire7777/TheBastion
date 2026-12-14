"use strict";

/* French texts for 44-underworld-copy.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};
Object.assign(setup.translations.fr,{
  "underworld.mission.levy": "Percevoir une somme sous menace auprès d’un habitant",
  "underworld.mission.protection": "Réclamer un paiement de « protection » à un commerçant",
  "underworld.mission.escortLevy": "Collecter la part du réseau auprès d’un travailleur du sexe adulte",
  "underworld.mission.hit": "Accepter un contrat contre un adulte désigné",
  "underworld070.meeting.more": "Autres affaires proposées par le réseau. Le montant exigé et la personne visée sont fixés dès l’acceptation ; vous pouvez aussi refuser.",
  "underworld070.mission.details": "Le chef veut {amount} jetons de {name}. « On m'a dit que ce foyer avait de quoi payer », dit-il. « Qui vous l'a dit ? » demande quelqu'un près de la porte. Le chef ferme son carnet. Ce qu'il reste réellement à cette personne, vous l'ignorez. Vous pouvez encore refuser.",
  "underworld070.mission.hitDetails": "Le chef inscrit le nom de {name} sur une feuille. « C'est cette personne-là. » Une voix près de la porte demande pourquoi. « Tu sais ce que ça coûte, de poser des questions ici ? » réplique le chef. Il laisse pourtant la feuille devant vous. Vous pouvez encore refuser ou épargner la cible.",
  "underworld070.choice.cover": "Payer de votre poche pour protéger cette personne",
  "underworld070.choice.press": "Faire pression et prendre ce qu’elle peut donner",
  "underworld070.choice.postpone": "Lui laisser du temps sans avertir le chef",
  "underworld070.choice.report": "Signaler au chef qu’elle ne peut pas payer",
  "underworld070.choice.kill": "Exécuter le contrat contre cette personne",
  "underworld070.choice.spare": "Épargner la cible et l’avertir",
  "underworld070.unavailable": "Cette affaire ne vous concerne plus ou cette personne n’en est pas la cible.",
  "underworld070.cannotCover": "Vous n’avez pas les {amount} jetons pour payer à sa place.",
  "underworld070.postponed": "{name} vous regarde comme si la proposition était un piège. « Combien de temps ? » Vous n'avez pas de date à donner. Vous accordez un répit sans prévenir le chef ; la dette reste ouverte.",
  "underworld070.coveredPromise": "Vous dites à {name} que vous couvrirez vous-même les {amount} jetons. — Je t'ai rien demandé, répond la personne. Si tu fais ça, qu'est-ce qu'ils vont croire ? Vous expliquez qu'il s'agit seulement de payer à sa place. — C'est ce que tu dis aujourd'hui. La personne ne vous remercie pas. Vous n'avez encore rien versé : la somme sera prélevée sur votre propre argent lors du rapport au chef.",
  "underworld070.reported": "Vous expliquez à {name} que vous signalerez son impossibilité de payer. — Et tu lui raconteras aussi que je t'ai ouvert la porte ? Vous ne promettez rien au-delà de votre rapport. — Il en enverra un autre, c'est ça ? demande la personne. Vous n'en savez rien. Vous repartez sans argent ; le chef sera informé que la somme n'a pas été versée.",
  "underworld070.resisted": "{name} ne recule pas. « Tu peux revenir avec tes amis si tu veux. Tu n'auras pas plus de jetons. » Sur le pas d'une porte, un voisin lance : « On vous entend jusqu'au bout de la rue ! » D'autres volets s'ouvrent. Le réseau ne récupérera rien aujourd'hui.",
  "underworld070.pressed": "{name} fouille une boîte et en tire {amount} jetons sur les {demand} exigés. Une voix, dans la pièce voisine : « Pas ceux-là. » La boîte se referme. Vous repartez avec l'argent ; le chef en attend sa part.",
  "underworld070.empty": "{name} renverse une boîte sur la table. Deux boutons, un bout de ficelle, pas un jeton. « Vous voulez regarder sous le lit aussi ? » Vous repartez sans argent. Derrière vous, personne ne referme la porte tout de suite.",
  "underworld070.spared": "Vous prévenez {name} du contrat et renoncez à l'exécuter. « Qu'est-ce que je t'ai fait, moi ? » demande la personne. Vous ne pouvez pas lui donner une réponse qui rende l'ordre acceptable. Elle reste vivante, et le chef attendra des explications.",
  "underworld070.hitFailed": "{name} vous échappe au dernier moment. « Je t'ai vu ! » crie une voix en s'éloignant. Vous n'avez pas rempli le contrat ; votre visage risque désormais de circuler avec la description de l'agression.",
  "underworld070.hitDone": "{name} est à terre. Vous attendez encore un souffle, un mouvement, n'importe quoi. Rien ne vient. Une porte claque non loin ; quelqu'un continue sa journée sans savoir ce qui s'est passé ici. Le contrat est exécuté.",
  "underworld070.reportNoPay": "Vous annoncez au chef que le paiement n'a pas eu lieu. — Elle t'a dit quoi, cette personne ? Vous répétez ses mots. — Je te demande pas si elle a été polie. Je te demande ce que tu rapportes. — Rien. Il inscrit un zéro, puis pose la plume. — Je vais devoir expliquer ce zéro à mon tour. Pour lui, votre travail n'est pas accompli ; sa confiance diminue.",
  "underworld070.hitPaid": "Le chef aligne {reward} jetons devant vous. Vous commencez à les compter ; il ne vous arrête pas. — C'est la somme convenue. Il rabat le registre sur la page du contrat. Vous attendez une autre question, peut-être une explication. — Tu peux partir, dit-il. Vous empochez l'argent. Le contrat est payé ; la conversation n'ira pas plus loin."
});

Object.assign(setup.translations.fr,{"underworld070.meeting.report": "Faire son rapport au chef", "underworld070.meeting.reportReady": "Affaire terminée : {mission}. Reste à la raconter au chef. Sa réponse dépendra de ce que vous avez fait, pas de ce que vous direz."});

Object.assign(setup.translations.fr,{"underworld070.choice.family": "Parler des difficultés du foyer", "underworld070.family.household.0": "« On a commencé à compter les repas. Ça ne regarde personne, mais je ne sais pas comment on va finir la semaine. »", "underworld070.family.household.1": "« Ce qui s’est passé, je n’ai pas demandé. Je vois juste l’étagère se vider. »", "underworld070.family.victim.0": "« Il manque de l’argent. Je ne veux pas en parler devant tout le monde. »", "underworld070.family.victim.1": "« Des jetons ont disparu. J’ai regardé la porte trois fois cette nuit. »", "underworld070.family.missing.0": "« Quelqu’un ne rentre plus. Personne ne me dit pourquoi. Je garde une place près du feu. »", "underworld070.family.missing.1": "« Depuis qu’il manque quelqu’un, tout part de travers. Ce qui s’est passé, je préfère ne pas l’imaginer. »"});
