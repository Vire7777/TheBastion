"use strict";

/* Authorial voices for an actual surviving resident. Each sentence is a
 * possible self-report, not a fixed psychological label and not a fact about
 * the disappeared person's fate. Never say they died or will return. */
(() => {
    const copy = {
        fr: {
            "taken.missing": "« Les Brûleurs ont emmené {other}. Je regarde encore du côté où on se croisait. Je le fais sans réfléchir, c'est ça le pire. »",
            "taken.relieved": "« Les Brûleurs ont pris {other}. J'ai pensé : enfin. Oui, j'ai pensé ça. Pas la peine de me regarder comme ça. »",
            "taken.conflicted": "« Quand les Brûleurs ont dit le nom de {other}, j'ai rien compris à ma propre tête. Je voulais être content. C'est plus compliqué. »",
            "taken.unfinished": "« Les Brûleurs ont emmené {other}. On avait encore des choses à régler. Maintenant je peux m'énerver tout seul, super. »",
            "taken.distant": "« Oui, les Brûleurs ont pris {other}. Je connaissais ce nom. Je vais pas inventer qu'on était inséparables. »",
            "early.missing": "« Je m'attends encore à voir {other}. Et puis je me rappelle. Ça arrive au milieu d'une corvée, pour rien. »",
            "early.relieved": "« Depuis qu'ils ont emmené {other}, je suis plus tranquille. Voilà. Je peux dire ça sans qu'on me demande de pleurer ? »",
            "early.conflicted": "« Ça devrait me faire plaisir, non ? {other} n'est plus là pour me chercher des histoires. Mais j'ai personne contre qui râler. Ça m'énerve encore plus. »",
            "early.unfinished": "« J'en voulais à {other}. Je ne sais même pas si j'aurais pardonné. Maintenant je peux plus décider. »",
            "early.distant": "« J'ai connu {other}, oui. Je pense parfois à cette histoire. Pas tout le temps. Je sais pas ce que tu veux que je te dise. »",
            "late.missing": "« Ce qui me manque, c'est même pas une grande conversation avec {other}. C'est les petits trucs. Sa façon de souffler sur sa soupe avant de la boire. »",
            "late.relieved": "« Je vais pas faire semblant : sans {other}, je me sens mieux. Je m'en vante pas. Mais c'est comme ça. »",
            "late.conflicted": "« Je détestais me disputer avec {other}. Enfin, je croyais. Maintenant je me surprends à attendre la prochaine engueulade. C'est idiot, hein ? »",
            "late.unfinished": "« J'avais une réponse pour {other}. Une bonne, en plus. Je la répète dans ma tête. Tu vois le genre de bêtise ? »",
            "late.distant": "« On me demande parfois si {other} me manque. Je sais pas. Je me souviens, oui. C'est déjà quelque chose. »"
        },
        en: {
            "taken.missing": "'The Burners took {other}. I still look over where we used to run into each other. I do it without thinking. That's the worst part.'",
            "taken.relieved": "'The Burners took {other}. My first thought was: finally. Yeah, I thought that. No need to look at me like that.'",
            "taken.conflicted": "'When the Burners called {other}, I couldn't even make sense of my own head. I wanted to be pleased. It's not that simple.'",
            "taken.unfinished": "'The Burners took {other}. We still had things to settle. Brilliant. Now I get to argue with myself.'",
            "taken.distant": "'Yes, the Burners took {other}. I knew the name. I'm not going to pretend we were inseparable.'",
            "early.missing": "'I still expect to see {other}. Then I remember. It just happens halfway through a chore, out of nowhere.'",
            "early.relieved": "'Since they took {other}, I can breathe easier. There. Can I say that without someone telling me to cry?'",
            "early.conflicted": "'I should be happy, shouldn't I? {other} can't come looking for a fight. But now I've got nobody to be angry at. Which makes me angrier.'",
            "early.unfinished": "'I was angry with {other}. I don't even know if I would have forgiven anything. Now I don't get to decide.'",
            "early.distant": "'I knew {other}, yes. Sometimes I think about it. Not all the time. What do you want me to say?'",
            "late.missing": "'What I miss about {other} isn't some big conversation. It's the little stuff. The way they blew on their soup before drinking it.'",
            "late.relieved": "'Not going to pretend: without {other}, I feel better. I'm not bragging about it. But that's how it is.'",
            "late.conflicted": "'I hated arguing with {other}. Well, I thought I did. Now I catch myself waiting for the next fight. Stupid, isn't it?'",
            "late.unfinished": "'I had a comeback ready for {other}. A really good one, too. I keep saying it in my head. How ridiculous is that?'",
            "late.distant": "'People ask if I miss {other}. I don't know. I remember, sure. That's something, I guess.'"
        },
        es: {
            "taken.missing": "«Los Quemadores se llevaron a {other}. Todavía miro hacia donde solíamos cruzarnos. Lo hago sin pensar. Eso es lo peor». ",
            "taken.relieved": "«Los Quemadores se llevaron a {other}. Lo primero que pensé fue: por fin. Sí, lo pensé. No hace falta que me mires así».",
            "taken.conflicted": "«Cuando los Quemadores dijeron el nombre de {other}, ni yo entendía lo que sentía. Quería alegrarme. No es tan sencillo». ",
            "taken.unfinished": "«Los Quemadores se llevaron a {other}. Teníamos asuntos pendientes. Genial. Ahora me toca discutir a solas». ",
            "taken.distant": "«Sí, los Quemadores se llevaron a {other}. Me sonaba su nombre. No voy a fingir que éramos inseparables». ",
            "early.missing": "«Todavía espero encontrarme con {other}. Luego me acuerdo. Así, en mitad de una tarea, sin venir a cuento». ",
            "early.relieved": "«Desde que se llevaron a {other}, tengo más calma. Ya está. ¿Puedo decirlo sin que me pidan que llore?». ",
            "early.conflicted": "«Debería alegrarme, ¿no? {other} ya no viene a buscar pelea. Pero ahora no tengo con quién enfadarme. Y eso me enfada más». ",
            "early.unfinished": "«Le tenía rabia a {other}. Ni siquiera sé si habría perdonado lo ocurrido. Ahora ya no puedo decidir». ",
            "early.distant": "«Conocía a {other}, sí. A veces pienso en aquello. No todo el tiempo. ¿Qué quieres que te diga?». ",
            "late.missing": "«Lo que echo de menos de {other} no son grandes charlas. Son las tonterías. Cómo soplaba la sopa antes de tomársela».",
            "late.relieved": "«No voy a fingir: sin {other}, estoy mejor. No es para presumir. Pero es lo que hay».",
            "late.conflicted": "«Odiaba discutir con {other}. Bueno, eso creía. Ahora me descubro esperando la próxima pelea. Es absurdo, ¿verdad?». ",
            "late.unfinished": "«Tenía una respuesta buenísima para {other}. Y sigo repitiéndola en mi cabeza. Qué estupidez, ¿no?». ",
            "late.distant": "«A veces me preguntan si echo de menos a {other}. No lo sé. Me acuerdo, eso sí. Algo es algo». "
        },
        hu: {
            "taken.missing": "„{other}. Az Égetők elvitték. Még mindig arra nézek, ahol össze szoktunk futni. Észre sem veszem, hogy ezt csinálom.”",
            "taken.relieved": "„Az Égetők elvitték a társamat: {other}. Az első gondolatom az volt: végre. Igen, ezt gondoltam. Nem kell így nézned rám.”",
            "taken.conflicted": "„Amikor az Égetők kimondták {other} nevét, magamat sem értettem. Örülni akartam. Nem ilyen egyszerű.”",
            "taken.unfinished": "„{other}. Az Égetők elvitték. Még lett volna mit tisztáznunk. Remek. Most vitatkozhatok magammal.”",
            "taken.distant": "„{other}. Az Égetők elvitték. Ismertem, igen. De nem fogok úgy tenni, mintha a legjobb barátom lett volna.”",
            "early.missing": "„{other}... Még mindig arra számítok, hogy találkozunk. Aztán eszembe jut. Munka közben, minden előzmény nélkül.”",
            "early.relieved": "„{other}. Amióta elvitték, nyugodtabb vagyok. Ennyi. Ezt nem mondhatom ki anélkül, hogy sírást várnának tőlem?”",
            "early.conflicted": "„Örülnöm kellene, nem? {other} már nem köthet belém. De most nincs kire haragudnom. Ettől csak még dühösebb vagyok.”",
            "early.unfinished": "„{other}... Haragudtam rá. Azt sem tudom, megbocsátottam volna-e. Most már nincs választásom.”",
            "early.distant": "„{other}... Igen, ismertem. Néha eszembe jut. Nem állandóan. Mit mondhatnék még?”",
            "late.missing": "„Nem a nagy beszélgetések hiányoznak {other} kapcsán. Hanem az apróságok. Ahogy ráfújt a levesére, mielőtt megitta.”",
            "late.relieved": "„Nem fogok színlelni: {other} nélkül jobban vagyok. Nem dicsekszem vele. De így van.”",
            "late.conflicted": "„{other}... Utáltam vele veszekedni. Legalábbis azt hittem. Most azon kapom magam, hogy várom a következő vitát. Butaság, mi?”",
            "late.unfinished": "„Volt egy igazán jó válaszom {other} számára. Még mindig magamban ismételgetem. Micsoda ostobaság, igaz?”",
            "late.distant": "„Néha megkérdezik, hiányzik-e {other}. Nem tudom. Emlékszem rá, persze. Talán ez is valami.”"
        }
    };
    const cooperative = {
        fr: {
            "taken.unfinished.bond": "« Les Brûleurs ont emmené {other}. J'avais même pas pensé à dire merci. Maintenant ça me paraît bête de ne pas l'avoir fait. »",
            "early.conflicted.bond": "« Ce jour-là, sans {other}, je m'en sortais pas. Ça me soulage encore, et je m'en veux de penser d'abord à moi. »",
            "early.unfinished.bond": "« Je me dis qu'il faudrait remercier {other}. Et puis je me rappelle. Je sais, ça va finir par rentrer. »",
            "late.conflicted.bond": "« J'ai aimé avoir {other} à mes côtés. C'est drôle, j'en veux presque à ce souvenir. Parce que maintenant il manque quelque chose. »",
            "late.unfinished.bond": "« J'avais un merci pour {other}. Je l'ai gardé pour plus tard, comme un imbécile. Voilà ce que ça donne, plus tard. »"
        },
        en: {
            "taken.unfinished.bond": "'The Burners took {other}. I hadn't even thought to say thanks. Now it seems stupid that I didn't.'",
            "early.conflicted.bond": "'That day, I'd never have managed without {other}. I'm still relieved, and I hate myself a bit for thinking of me first.'",
            "early.unfinished.bond": "'I keep thinking I should thank {other}. Then I remember. Yeah, I know. It'll sink in eventually.'",
            "late.conflicted.bond": "'I liked having {other} around. Funny, now I'm almost angry at that memory. Because something's missing.'",
            "late.unfinished.bond": "'I owed {other} a thank-you. I saved it for later, like an idiot. Well. Here's later.'"
        },
        es: {
            "taken.unfinished.bond": "«Los Quemadores se llevaron a {other}. Ni siquiera pensé en dar las gracias. Ahora me parece una estupidez no haberlo hecho». ",
            "early.conflicted.bond": "«Aquel día, sin {other}, no habría salido adelante. Todavía me alivia, y me fastidia pensar primero en mí».",
            "early.unfinished.bond": "«Sigo pensando que tengo que darle las gracias a {other}. Luego me acuerdo. Sí, ya sé. Algún día me entrará en la cabeza». ",
            "late.conflicted.bond": "«Me gustaba tener cerca a {other}. Qué raro: ahora hasta me enfada ese recuerdo. Porque falta algo». ",
            "late.unfinished.bond": "«Le debía un gracias a {other}. Lo dejé para más adelante, como si no pasara nada. Pues mira, ya llegó ese día». "
        },
        hu: {
            "taken.unfinished.bond": "„{other}. Az Égetők elvitték. Meg sem köszöntem a segítséget. Most már elég ostobának tűnik ez az egész.”",
            "early.conflicted.bond": "„Aznap {other} nélkül nem boldogultam volna. Még most is megkönnyebbülök, ha rágondolok, és közben szégyellem, hogy először magamra gondolok.”",
            "early.unfinished.bond": "„Folyton azon kapom magam, hogy meg kellene köszönnöm {other} segítségét. Aztán eszembe jut. Majd felfogom egyszer.”",
            "late.conflicted.bond": "„Jó volt, amikor {other} ott volt mellettem. Furcsa, most még erre az emlékre is haragszom. Mert hiányzik valami.”",
            "late.unfinished.bond": "„Még tartoztam egy köszönömmel {other} segítségéért. Majd később, gondoltam. Hát itt a később.”"
        }
    };
    for (const [language, lines] of Object.entries(cooperative))
        for (const [key, line] of Object.entries(lines))
            copy[language][key] = line;
    for (const [language, lines] of Object.entries(copy)) {
        for (const [key, line] of Object.entries(lines))
            setup.translations[language][`youth209.imprint048.${key}`] = line.trim();
    }
})();
