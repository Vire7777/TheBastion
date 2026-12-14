"use strict";

/* French texts for 66-material-social-crossings.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const languages={
        fr:{scarcityTalk:"Lui demander comment la p\u00e9nurie a affect\u00e9 ses relations",scarcityCounsel:"Lui demander de reconsid\u00e9rer son jugement (Persuasion, Empathie)",
            rationShare:{actor:"« J'ai partagé le peu qui me restait avec {other}. On avait faim, {other} autant que moi. »",target:"« Quand il ne me restait plus que des miettes, {other} a partagé ses réserves. Sans que je demande. »"},
            stoodBy:{actor:"« Pendant la pénurie, je passais voir {other} le soir. On n'avait rien à partager, à part le temps. »",target:"« Pendant la pénurie, {other} venait s'asseoir avec moi le soir. Ça ne remplissait pas l'assiette, mais ça aidait. »"},
            unprovedBlame:{actor:"« J'ai dit partout que {other} avait aggravé la pénurie. Des preuves ? Aucune. J'avais faim, il me fallait un coupable. »",target:"« Pour {other}, la pénurie, c'était ma faute. Sans l'ombre d'une preuve. Les gens ont écouté quand même. »"},
            priceGouge:{actor:"« Pendant la pénurie, j'ai vendu une ration deux jetons à {other}. Tout le monde le faisait. Enfin, pas tout le monde. »",target:"« Deux jetons. Pour une ration. On n'avait plus rien, et {other} m'a demandé deux jetons. »"},
            settledDown:{actor:"« J'avais accusé {other} un peu vite. On a arrêté de se chamailler. C'est pas chaleureux, mais c'est calme. »",target:"« {other} ne m'accuse plus. Très bien. Moi, je n'ai pas oublié. »"},
            lastingResentment:{actor:"« {other} m'en veut toujours, depuis la pénurie. Quand je dis bonjour, j'ai droit à un hochement de tête. Pas plus. »",target:"« Depuis la pénurie, {other} et moi, on est en froid. Je n'ai pas oublié, voilà tout. »"},
            renewedThanks:{actor:"« Pendant la pénurie, j'ai aidé {other}. Ça me vaut encore des remerciements quand on se croise. Ça me gêne un peu. »",target:"« Ce que {other} a fait pendant la pénurie, je ne l'oublierai pas. Je le redis de temps en temps. Je crois que ça met mal à l'aise. »"},
            counsel:"Lui demander de r\u00e9fl\u00e9chir",counselWorks:"« ... J'ai peut-être jugé trop vite. Laissez-moi y repenser. »",counselFails:"« Vous n'étiez pas là, pendant la pénurie. Alors vos conseils, gardez-les. »"}
    };
    for(const [lang,dict] of Object.entries(languages)){
        for(const [key,value] of Object.entries(dict)){
            if(typeof value==="string")setup.translations[lang][`social021.${key}`]=value;
            else for(const [role,text] of Object.entries(value))
                setup.translations[lang][`social021.material037.${key}.${role}`]=text;
        }
        // Avoid registering duplicate names and avoid a second translator.
        for(const key of ["scarcityTalk","scarcityCounsel"]){
            setup.translations[lang][`social021.${key}`]=dict[key];
        }
        for(const key of ["counselWorks","counselFails"])
            setup.translations[lang][`social021.material037.${key}`]=dict[key];
    }

}
