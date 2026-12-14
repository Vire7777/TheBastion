"use strict";

/* French texts for 32-debt-notebook.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const notebook244Texts = {
        fr: {item:"Carnet de recouvrement",read:"Lire le carnet",preface:"Sur la page tach\u00e9e, trois colonnes et des noms",line:"{name} : {amount} jetons",warning:"Ce sont des comptes revendiqu\u00e9s, pas des dettes prouv\u00e9es.",ground:"Un carnet tomb\u00e9",take:"Ramasser le carnet",found:"Un des agresseurs laisse tomber un carnet. Vous le ramassez.",left:"Un carnet tombe au sol. Votre sac est plein : il reste dans la rue.",ask:"L'interroger sur la dette inscrite dans le carnet",evasive:"\u00ab Ce carnet ne vous regarde pas. \u00bb",debt:"« Oui, j'ai emprunté. Je ne nie pas. Mais prenez pas tout ce qu'ils ont écrit pour de l'argent que j'ai eu entre les mains. »",paid:"« Cette somme est réglée. Qu'ils aient oublié de la barrer ne la remet pas dans leur poche. »",discard:"Jeter le carnet"}
    };
    for (const [lang, lines] of Object.entries(notebook244Texts)) {
        for (const [name, value] of Object.entries(lines)) setup.translations[lang][`story244.notebook.${name}`] = value;
    }
}

for (const [lang, text] of Object.entries({
    fr:"« C'est bien mon nom. La somme, elle, sort de leur imagination. Ils m'ont même pas demandé mon avis. Je ne leur dois rien. »"})) setup.translations[lang]["story247.notebook.alleged"] = text;
