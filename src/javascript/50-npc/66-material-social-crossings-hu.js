"use strict";

/* Hungarian texts for 66-material-social-crossings.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const languages={
        hu:{scarcityTalk:"R\u00e1k\u00e9rdezni, hogyan hatott a hi\u00e1ny a kapcsolat\u00e1ra",scarcityCounsel:"Megk\u00e9rni, hogy gondolja \u00e1t az \u00edt\u00e9let\u00e9t (Meggy\u0151z\u00e9s, Emp\u00e1tia)",
            rationShare:{actor:"„Megosztottam a maradék készletemet {other} személlyel. Éheztünk. {other} ugyanúgy, mint én.”",target:"„Amikor már csak morzsáim maradtak, {other} megosztotta velem a tartalékait. Kérés nélkül.”"},
            stoodBy:{actor:"„A hiány idején esténként benéztem {other} személyhez. Nem volt mit megosztanunk, csak az időnket.”",target:"„A hiány idején {other} esténként átjött hozzám üldögélni. A tányért nem töltötte meg, de segített.”"},
            unprovedBlame:{actor:"„Mindenkinek azt mondtam, hogy {other} miatt lett rosszabb a hiány. Bizonyíték? Semmi. Éhes voltam, és kellett valaki, akit hibáztathatok.”",target:"„{other} szerint én tehettem a hiányról. Bizonyítéknak nyoma sem volt. Az emberek mégis hallgattak rá.”"},
            priceGouge:{actor:"„A hiány idején két zsetonért adtam el egy adagot {other} számára. Mindenki ezt csinálta. Na jó, nem mindenki.”",target:"„Két zseton. Egy adagért. Semmink sem maradt, {other} mégis két zsetont kért tőlem.”"},
            settledDown:{actor:"„Kicsit elhamarkodottan vádoltam meg {other} személyt. Már nem marakodunk. Nem szívélyes a viszony, de csendes.”",target:"„{other} már nem vádol. Rendben. Én viszont nem felejtettem el.”"},
            lastingResentment:{actor:"„{other} még mindig neheztel rám a hiány miatt. Ha köszönök, csak biccent. Semmi több.”",target:"„A hiány óta {other} és köztem fagyos a viszony. Nem felejtettem el, ennyi.”"},
            renewedThanks:{actor:"„A hiány idején segítettem {other} személynek. Még most is megköszöni, ha összefutunk. Kicsit zavarba hoz.”",target:"„Nem felejtem el, mit tett {other} a hiány idején. Néha el is mondom neki. Azt hiszem, zavarba hozom vele.”"},
            counsel:"Megk\u00e9rni, hogy gondolja \u00e1t",counselWorks:"„... Lehet, hogy túl gyorsan ítéltem. Hadd gondoljam át.”",counselFails:"„Maga nem volt itt a hiány idején. Úgyhogy tartsa meg a tanácsait.”"}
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
