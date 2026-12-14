"use strict";

/* Hungarian texts for 67-material-social-decisions.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const i18n={
        hu:{
            helpReturned:{actor:"„Amikor kifogytam, {other} megosztotta velem a készletét. Korábban én segítettem neki. Az ilyesmit visszaadja az ember.”",
                target:"„Később {other} tartalékai fogytak el. Megosztottam vele, amim volt. Nem felejtettem el, ki segített nekem korábban.”"},
            helpContinues:{actor:"„Megint megosztottam a tartalékaimat {other} személlyel. A hiány nem ért véget az első napon.”",
                target:"„{other} megint adott nekem a készletéből. Még mindig szükségem volt rá, és ezt {other} is tudta.”"},
            practicalAmends:{actor:"„Bizonyíték nélkül vádoltam meg {other} személyt. Utána vittem neki a tartalékaimból. A szavaim attól még ott maradtak.”",
                target:"„A bizonyíték nélküli vád után {other} hozott nekem a tartalékaiból. Elfogadtam. Éhes voltam. A megbocsátás más kérdés.”"},
            helpRefused:{actor:"„Megkértem {other} személyt, hogy adjon a tartalékaiból. Volt neki, láttam. De a régi vitánk miatt... A válasz nem volt.”",
                target:"„{other} kért a tartalékaimból. Adhattam volna. Nemet mondtam. Azok után, amiket egymás fejéhez vágtunk, ez tűnt... nem is tudom. Igazságosnak. Akkor.”"},
            workplaceDistance:{actor:"„A tartalékok miatti vitánk óta a munkahelyen a másik végébe ülök, ha {other} is ott van.”",
                target:"„A munkahelyen {other} és köztem csak annyi van, hogy jó napot, viszlát. A tartalékok ügye óta nem tudom, mi mást mondhatnék.”"}}
    };
    for(const [lang,entries] of Object.entries(i18n))for(const [kind,lines] of Object.entries(entries))
        for(const [role,value] of Object.entries(lines))
            setup.translations[lang][`social021.material037.${kind}.${role}`]=value.trim();
}
