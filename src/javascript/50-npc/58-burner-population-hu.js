"use strict";

/* Hungarian texts for 58-burner-population.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const copy={
        hu:{conversationClosed:"Bezárás",read:"A névlista megtekintése",list:"A névlista",name:"{name}, {age} éves",appeal:"Felmentés kérése: {name}",closed:"Nincs kifüggesztett lista.",already:"Már kértél felmentést ennél a személynél.",accepted:"A felmentést megadták. Egy másik név került a helyére a listán.",refused:"Elutasították a kérelmet.",noReplacement:"A Tanács elutasítja: nem fogadtak el helyettest.",arrival:"Egy félmondatból kiderül, hogy nemrég érkezett a Bástyába.",notice:"Kifüggesztették a neveket."}
    };
    Object.entries(copy).forEach(([lang,strings])=>Object.entries(strings).forEach(([key,text])=>{setup.translations[lang][`burner200.${key}`]=text;}));
}

{
    const originStories={
        hu:{askOrigin:"Hol éltek, mielőtt a Bastionba jöttek?",rationDebt:"Adagadósságot hagytunk magunk mögött. Az adósság gyorsabban utazik, mint az ember.",lostHome:"Volt egy házunk. Az ajtaját még zárni is lehetett. Azt sem tudom, áll-e még.",quarrel:"Egy veszekedés miatt jöttünk el. Ahányan vagyunk, annyiféleképpen meséljük el.",formerTrade:"Ott volt mesterségünk, és megfizettek érte. Itt megint ládákat cipelünk, mint az inasok.",brokenPromise:"Biztonságos átkelést ígértek nekünk. Amikor indulni kellett, már senki sem emlékezett, hogy bármit is ígért volna.",separatedFamily:"A család egy része másik úton indult el. Itt kellett volna találkoznunk. Még mindig várok.",sickRelative:"Gyógyítót kerestünk egy hozzátartozónknak. Az út sokkal többe került a tervezettnél, és nem csak zsetonban.",mutualAid:"Olyan emberek segítségével jutottunk el idáig, akiknek maguknak is alig volt valamijük. Mégis megosztották. A nevüket sem tudom."}
    };
    Object.entries(originStories).forEach(([lang,strings])=>Object.entries(strings).forEach(([key,text])=>{
        setup.translations[lang][`burner200.${key==='askOrigin'?'askOrigin':`origin.${key}`}`]=text;
    }));
}

Object.entries({
    hu:{convoyTooLate:"Az Égetők már elvitték a foglyokat, így ezek a név szerint ismert emberek nincsenek többé ebben a konvojban. A kiszabadítási kísérlet túl későn érkezett, már senkit sem érhet el.",convoyNoCaptives:"Ebben a konvojban nincs több név szerint ismert, kiszabadítható fogoly."}
}).forEach(([lang,copies])=>Object.entries(copies).forEach(([key,text])=>{
    setup.translations[lang][`burner200.${key}`]=text;
}));

{
    const familyVoices={
        hu:{askFamily:"Hogy van a családja?",notFamily:"Erről inkább nem beszélnék.",privateFamily:"Ne itt. Nem beszélhetek róla mindenki előtt.",
            "voice.child.parent":"Elvitték {name} nevű gyermekemet. A helye még mindig ott van az asztalnál. Ránézni sem bírok.",
            "voice.child.other":"Elvitték a családunk egyik gyerekét: {name}. Azóta senki sem mer zajt csapni otthon.",
            "voice.adolescent.parent":"{name} rajta volt a listán, és elvitték. Még bejárok dolgozni. Azt már nem tudnám megmondani, mit csinálok ott.",
            "voice.adolescent.other":"Elvitték tőlünk: {name}. Azóta otthon úgy eszünk, hogy egymásra se nézünk.",
            "voice.adult.parent":"Az Égetők elvitték tőlem: {name}. Azt mondják, szokjak hozzá. Nem fogok.",
            "voice.adult.other":"Az Égetők elvitték közülünk: {name}. Úgy teszünk, mintha mi sem történt volna. Nem nagyon megy."}
    };
    Object.entries(familyVoices).forEach(([lang,strings])=>Object.entries(strings).forEach(([key,text])=>{
        setup.translations[lang][`burner200.${key}`]=text;
    }));
}

{
    const extraVoices={"hu":{"voice.childRelative":"Elvitt\u00e9k {name} nev\u0171 sz\u00fcl\u0151met. Nem tudom, kit\u0151l k\u00e9rdezhetn\u00e9m meg, mi t\u00f6rt\u00e9nt.","voice.spouse":"{name} rajta volt a listán. Esténként még hangosan beszélek, aztán rájövök, hogy már nincs, aki válaszoljon.","voice.sibling":"Mi\u00f3ta elvitt\u00e9k {name} nev\u0171 testv\u00e9remet, minden\u00fctt a hangj\u00e1t keresem.","voice.repeat.parent.1":"Elvitték a gyerekemet: {name}. Azóta azt sem tudom, milyen nap van. Megmondják, aztán elfelejtem.","voice.repeat.parent.2":"M\u00e9g mindig itt vannak {name} dolgai. Nem tudom elpakolni \u0151ket.","voice.repeat.spouse.1":"Még mindig két tálat teszek az asztalra. {name} a társam. Senki sem tudja megmondani, hová vitték az Égetők.","voice.repeat.spouse.2":"Mindenki azt mondja, lépjek tovább. De hová? Mindent, amim volt, {name} társammal együtt építettem.","voice.repeat.sibling.1":"{name} a testvérem. El sem búcsúztam tőle. Utoljára egy takarón vesztünk össze.","voice.repeat.sibling.2":"Azt hittem, {name} mindig itt lesz. A r\u00e9gi j\u00e1t\u00e9kaink is hi\u00e1nyoznak.","voice.repeat.childRelative.1":"Esténként még mindig az ajtót lesem, hátha jön {name}. Senki nem magyaráz el nekem semmit.","voice.repeat.childRelative.2":"Ha belépek, a többiek elhallgatnak, pedig épp {name} sorsáról beszéltek. Csak azt szeretném, ha valaki elmondaná, amit tud.","voice.repeat.other.1":"Otthon naponta hússzor kimondtuk {name} nevét. Most kerülgetjük.","voice.repeat.other.2":"{name} jut eszembe, \u00e9s mindaz, amit m\u00e1r nem mondhatunk el egym\u00e1snak."}};
    Object.entries(extraVoices).forEach(([lang,texts])=>Object.entries(texts).forEach(([key,value])=>{
        setup.translations[lang][`burner200.${key}`]=value;
    }));
}

for (const [lang,line] of Object.entries({
    hu:"Az Égetők elvitték {name} nevű lakost. A hozzátartozói továbbra is keresik a válaszokat."
})) setup.translations[lang]["burner200.rumourLoss"]=line;

{
    const voices008={
      hu:{
        "voice.childRelative.male":"Elvitték az apámat: {name}. Kérdezem, hová, és mindenki a cipőjét nézi.",
        "voice.childRelative.female":"Elvitték az anyámat: {name}. Kérdezem, hová, és mindenki a cipőjét nézi.",
        "voice.sibling.male":"Az Égetők elvitték a fivéremet: {name}. Még mindig megfordulok, ha valaki úgy nevet, mint ő.",
        "voice.sibling.female":"Az Égetők elvitték a nővéremet: {name}. Még mindig megfordulok, ha valaki úgy nevet, mint ő.",
        "voice.guardian":"Az Égetők elvitték a gyereket, akit rám bíztak: {name}. Vigyáznom kellett volna rá, és semmit sem tehettem.",
        "voice.ward":"Elvitték a gondviselőmet: {name}. Most, ha kérdésem van, megtartom magamnak.",
        "voice.repeat.guardian.1":"Mindenkitől, aki a kapuk felől jön, {name} felől kérdezősködöm. Mindig ugyanazt felelik: semmit.",
        "voice.repeat.guardian.2":"{name} ágya még mindig be van vetve. Minden reggel újra megvetem. Tudom, hogy semmi értelme.",
        "voice.repeat.ward.1":"Elvitték a gondviselőmet: {name}. Azóta a ház olyan hangokat ad, amiket régen nem hallottam.",
        "voice.repeat.ward.2":"Szeretném megkérdezni {name} nevű gondviselőmet, mit tegyek, de nem tehetem.",
        "rumourLoss.0":"azt beszélik, hogy az Égetők elvittek valakit: {name}. A család még mindig az ajtót lesi.",
        "rumourLoss.1":"a szomszédok látták, ahogy elment az Égetőkkel: {name}. A hozzátartozói mindenkit kérdezgetnek, de senkitől sem kapnak választ.",
        "rumourLoss.2":"az Égetők elvittek valakit: {name}. Azóta a hozzátartozói minden ajtón bekopognak, hogy megtudják, hová."}
    };
    for (const [lang,table] of Object.entries(voices008))
        for (const [key,value] of Object.entries(table)) setup.translations[lang][`burner200.${key}`]=value;
}

{
    const orphanVoices={"hu":{"lostHome":"Nem volt már hol aludnunk. A nagyok hoztak ide minket.","brokenPromise":"Azt \u00edg\u00e9rt\u00e9k, egy\u00fctt maradhatunk. Rem\u00e9lem, igazat mondtak.","separatedFamily":"Útközben elvesztettük a felnőtteket. Minden érkező csapatot megnézek, hátha.","mutualAid":"Az úton emberek adtak nekünk enni. Egy néni nekem adta a saját részét. Ő is éhes volt, láttam rajta."}};
    Object.entries(orphanVoices).forEach(([lang,stories])=>Object.entries(stories).forEach(([key,text])=>{
        setup.translations[lang][`burner200.origin.orphan.${key}`]=text;
    }));
}
