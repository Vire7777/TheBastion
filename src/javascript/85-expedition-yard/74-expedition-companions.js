"use strict";
/* v0.3.63. Companion continuity, confined to a single laboratory run.
   Read raw population only; never initialize residents, publish knowledge,
   touch campaign RNG, or call a real relationship/history writer. */
(() => {
    const P=setup.ExpeditionLab,N=P.narrative362,Y=setup.ExpeditionYard;
    if(P.companions363)return;
    const C=P.companions363={};
    const text={};
    const t=(key,fr,en,es,hu)=>{text[key]={fr,en,es,hu};};
    t('title','Les compagnons','Your companions','Los compañeros','A társak');
    t('snapshot','Équipe simulée à partir des habitants du Bastion. Aucun effet sur leurs vies réelles.','Simulated crew based on Bastion residents. Their real lives are unaffected.','Equipo simulado a partir de habitantes del Bastión. Sus vidas reales no cambian.','A Bástya lakóiból szimulált csapat. Valódi életük nem változik.');
    t('mixed','Équipe simulée : certains compagnons sont fictifs.','Simulated crew: some companions are fictional.','Equipo simulado: algunos compañeros son ficticios.','Szimulált csapat: néhány társ fiktív.');
    t('fallback','Compagnons fictifs de test','Fictional test companions','Compañeros ficticios de prueba','Fiktív teszttársak');
    t('listen','Laisser {name} s’expliquer','Let {name} explain','Dejar que {name} se explique','Hadd magyarázza el {name}');
    t('mediate','Apaiser le désaccord','Ease the disagreement','Calmar el desacuerdo','Elsimítani a nézeteltérést');
    t('silence','Couper court à la discussion','Cut the discussion short','Cortar la discusión','Lezárni a beszélgetést');
    t('heard','Merci de m’avoir laissé finir.','Thanks for letting me finish.','Gracias por dejarme terminar.','Köszönöm, hogy hagytál végigmondani.');
    t('heardQuiet','… Merci.','… Thanks.','… Gracias.','… Köszönöm.');
    t('mediated','D’accord. On en reparlera derrière les murs.','All right. We can talk behind the walls.','De acuerdo. Hablaremos dentro de los muros.','Rendben. A falak mögött megbeszéljük.');
    t('silenced','Très bien. Je me tais.','Fine. I’ll keep quiet.','Muy bien. Me callo.','Jól van. Hallgatok.');
    t('silencedAngry','Je n’avais pas fini. Mais très bien.','I wasn’t finished. But fine.','No había terminado. Pero vale.','Nem fejeztem be. De jól van.');
    t('aidHelp','Regarde-les. Ils ne tiendront pas longtemps dans cette cendre.','Look at them. They won’t last long in this ash.','Míralos. No aguantarán mucho en esta ceniza.','Nézd őket. Nem bírják sokáig ebben a hamuban.');
    t('aidDuty','Et les gens qui attendent ce camion ? On n’a pas des réserves pour tout le monde.','What about the people waiting for this truck? We haven’t supplies for everyone.','¿Y quienes esperan este camión? No tenemos provisiones para todos.','És akik ezt a teherautót várják? Nincs mindenkire elég készlet.');
    t('tributeResist','Tu entends leurs chaînes ? Ce ne sont pas des sacs de grain.','Hear those chains? They aren’t sacks of grain.','¿Oyes las cadenas? No son sacos de grano.','Hallod a láncaikat? Nem gabonászsákok.');
    t('tributeObey','Si on revient sans eux, qui paiera au Bastion ? Ceux qui n’ont rien décidé.','If we return without them, who pays in the Bastion? Those who had no say.','Si volvemos sin ellos, ¿quién pagará en el Bastión? Los que no decidieron nada.','Ha nélkülük térünk vissza, ki fizet a Bástyában? Azok, akik nem dönthettek.');
    t('tributeHesitate','Je ne veux pas les livrer. Je ne veux pas non plus ramener une guerre derrière nous.','I don’t want to hand them over. I don’t want to bring a war home either.','No quiero entregarlos. Tampoco quiero llevar una guerra a casa.','Nem akarom átadni őket. Háborút sem akarok hazavinni.');
    t('tollResist','Chaque caisse qu’on leur laisse en appelle une autre. Il faudra bien dire non un jour.','Every crate we give them makes them ask for another. One day we’ll have to say no.','Cada caja que les damos hace que pidan otra. Algún día habrá que decir que no.','Minden átadott láda után újabbat kérnek. Egyszer nemet kell mondanunk.');
    t('tollObey','Qu’ils prennent leurs caisses. Je préfère rentrer avec des vivants qu’avec un beau discours.','Let them take their crates. I’d rather bring living people home than a fine speech.','Que se lleven sus cajas. Prefiero regresar con gente viva que con un gran discurso.','Vigyék a ládákat. Inkább élő embereket viszek haza, mint szép szavakat.');
    t('tollTrick','Si les registres et les caisses racontaient la même chose, ce serait trop simple.','If the ledger and the crates told the same story, life would be too simple.','Si el registro y las cajas contaran lo mismo, sería demasiado fácil.','Ha a jegyzék és a ládák ugyanazt mondanák, túl egyszerű lenne.');
    t('dangerCareful','Attends. Écoute. Ça ne nous coûtera pas un bras de prendre le temps.','Wait. Listen. Taking our time won’t cost us an arm.','Espera. Escucha. Tomarnos un tiempo no nos costará un brazo.','Várj. Figyelj. Egy kis idő nem kerül a karunkba.');
    t('dangerBold','À force de rester là, on va finir par leur servir de repas. On bouge ?','Stand here much longer and we’ll be their dinner. Shall we move?','Si seguimos aquí, acabaremos siendo su comida. ¿Nos movemos?','Ha sokáig itt állunk, mi leszünk a vacsora. Indulunk?');
    t('dangerCurious','Une seconde. Ce bruit-là n’était pas là tout à l’heure.','One second. That sound wasn’t there a moment ago.','Un segundo. Ese ruido antes no estaba.','Egy pillanat. Ez a hang az előbb még nem volt.');
    t('resourceDuty','On est venus pour quelque chose. Prenons ce qu’on peut porter, pas davantage.','We came for a reason. Take what we can carry, no more.','Vinimos a por algo. Cojamos lo que podamos cargar, no más.','Valamiért idejöttünk. Annyit vigyünk, amennyit elbírunk, ne többet.');
    t('resourceProfit','Tu sais ce que ça vaut, une fois les portes franchies ?','Do you know what that is worth once we’re through the gates?','¿Sabes lo que vale eso una vez cruzadas las puertas?','Tudod, mennyit ér ez a kapukon belül?');
    t('resourceCareful','Le butin ne marchera pas jusqu’au camion à notre place.','The haul won’t walk back to the truck for us.','El botín no caminará hasta el camión por nosotros.','A zsákmány nem gyalogol el helyettünk a teherautóig.');
    t('resourceCurious','Avant d’arracher quoi que ce soit, j’aimerais comprendre ce qu’on a devant nous.','Before we tear anything loose, I’d like to know what we’re looking at.','Antes de arrancar nada, me gustaría saber qué tenemos delante.','Mielőtt bármit kiszakítunk, szeretném érteni, mit látunk.');
    t('quietWarm','Ça fait du bien, une minute sans ordre à exécuter.','It’s good to have a minute without orders.','Sienta bien un minuto sin órdenes.','Jó egy perc parancsok nélkül.');
    t('quietReserved','Ne dis rien. C’est mieux comme ça.','Don’t say anything. It’s better like this.','No digas nada. Así está mejor.','Ne mondj semmit. Így jobb.');
    t('quietWry','On devrait faire payer ce silence à l’entrée du Bastion.','They ought to charge for silence like this at the Bastion gate.','Deberían cobrar por un silencio así en la entrada del Bastión.','A Bástya kapujában pénzt kellene kérni az ilyen csendért.');
    t('family','Il y a quelqu’un qui m’attend derrière les murs. J’aimerais rentrer.','Someone is waiting for me behind the walls. I’d like to get home.','Hay alguien que me espera tras los muros. Quiero volver.','Valaki vár rám a falak mögött. Szeretnék hazatérni.');
    t('child','Mes enfants n’ont pas besoin d’une médaille. Ils ont besoin que je rentre.','My children don’t need a medal. They need me to come home.','Mis hijos no necesitan una medalla. Necesitan que vuelva.','A gyerekeimnek nem érem kell. Az kell, hogy hazatérjek.');
    t('bereaved','Il y a des gens dont j’aimerais encore entendre les pas. Enfin… on y va ?','There are people whose footsteps I’d still like to hear. Well… shall we go?','Hay gente cuyos pasos me gustaría volver a oír. En fin… ¿nos vamos?','Vannak, akiknek még szeretném hallani a lépteit. Nos… indulunk?');
    t('injuredPast','J’ai déjà eu besoin de soins. On se sent bien inutile quand il faut attendre que les autres fassent le travail.','I’ve needed care before. You feel pretty useless waiting for other people to do the work.','Ya necesité cuidados. Uno se siente inútil esperando a que otros hagan el trabajo.','Már szorultam ápolásra. Elég haszontalannak érzi magát az ember, ha másokra kell várnia.');
    t('debtPast','J’ai déjà eu une dette. C’est drôle, la façon dont les gens vous parlent dès qu’on leur doit quelque chose.','I’ve been in debt. Funny how people talk to you once you owe them something.','Ya he tenido deudas. Es curioso cómo te habla la gente cuando le debes algo.','Voltam már adós. Furcsa, hogyan beszélnek veled az emberek, amint tartozol nekik.');
    t('helpPast','Quelqu’un m’a tendu la main autrefois. Sans ça, je ne serais peut-être pas ici.','Someone once gave me a hand. Without that, I might not be here.','Alguien me tendió la mano una vez. Quizá sin eso no estaría aquí.','Valaki egyszer segítő kezet nyújtott. Anélkül talán nem lennék itt.');
    t('pressurePast','J’ai déjà entendu quelqu’un appeler ça un ordre. Ça ne changeait rien à ce que c’était.','I’ve heard someone call that an order before. It didn’t change what it was.','Ya he oído llamar a eso una orden. No cambiaba lo que era.','Hallottam már, hogy ezt parancsnak nevezik. Attól még ugyanaz maradt.');
    t('friendAgree','Je suis avec toi, {other}.','I’m with you, {other}.','Estoy contigo, {other}.','Veled vagyok, {other}.');
    t('friendDisagree','{other}, je te connais. Je sais pourquoi tu dis ça. Mais pas cette fois.','{other}, I know you. I know why you say that. But not this time.','{other}, te conozco. Sé por qué lo dices. Pero esta vez no.','{other}, ismerlek. Tudom, miért mondod. De most nem.');
    t('rivalAgree','Ça m’arrive rarement de te donner raison, {other}.','It’s not often I agree with you, {other}.','No suelo darte la razón, {other}.','Ritkán adok neked igazat, {other}.');
    t('rivalDisagree','C’est facile à dire quand c’est toi qui parles, {other}.','Easy for you to say, {other}.','Es fácil decirlo cuando hablas tú, {other}.','Neked könnyű ezt mondani, {other}.');
    t('strangerDisagree','Je ne suis pas sûr qu’on voie les choses de la même façon.','I don’t think we see this the same way.','No creo que veamos esto de la misma manera.','Nem hiszem, hogy ugyanúgy látjuk ezt.');
    t('approveWarm','Je suis content qu’on ait fait ça.','I’m glad we did that.','Me alegro de que hayamos hecho eso.','Örülök, hogy ezt tettük.');
    t('approveQuiet','Bien.','Good.','Bien.','Jó.');
    t('disagreeSoft','Je n’aurais pas fait comme ça. Enfin… c’est fait.','I wouldn’t have done it that way. Well… it’s done.','Yo no lo habría hecho así. En fin… ya está hecho.','Én nem így tettem volna. Nos… megtörtént.');
    t('disagreeHard','La prochaine fois, ne me demande pas mon avis si tu as déjà choisi.','Next time don’t ask my opinion if you’ve already decided.','La próxima vez no me pidas opinión si ya has decidido.','Legközelebb ne kérdezd a véleményem, ha már döntöttél.');
    t('badAgreed','J’étais d’accord. Je ne vais pas te laisser porter ça seul.','I agreed. I won’t let you carry this alone.','Estaba de acuerdo. No voy a dejarte cargar con esto a solas.','Egyetértettem. Nem hagyom, hogy egyedül viseld ezt.');
    t('badDisagreed','C’est précisément ce que je craignais.','That’s exactly what I was afraid of.','Eso es justo lo que temía.','Pontosan ettől tartottam.');
    t('goodDisagreed','Bon. On s’en est sortis. Ça ne veut pas dire que j’avais tort de m’inquiéter.','Well. We made it. That doesn’t mean I was wrong to worry.','Bueno. Salimos de esta. No significa que me equivocara al preocuparme.','Nos. Megúsztuk. Attól még nem volt téves az aggodalmam.');
    t('hurtFriend','{other} ! Regarde-moi. Je suis là.','{other}! Look at me. I’m here.','¡{other}! Mírame. Estoy aquí.','{other}! Nézz rám. Itt vagyok.');
    t('hurtStranger','Doucement. Quelqu’un peut aider {other} ?','Easy. Can someone help {other}?','Despacio. ¿Alguien puede ayudar a {other}?','Óvatosan. Tud valaki segíteni {other}nak?');
    t('deadFriend','Non. Pas {other}. Attends…','No. Not {other}. Wait…','No. {other} no. Espera…','Nem. Ne {other}. Várj…');
    t('deadStranger','Il faudra bien prononcer le nom de {other} au retour.','We’ll have to speak {other}’s name when we get back.','Habrá que pronunciar el nombre de {other} al volver.','Hazaérve ki kell mondanunk {other} nevét.');
    t('leaveFriend','On ne peut pas laisser {other} ici. Dis-moi qu’on reviendra.','We can’t leave {other} here. Tell me we’ll come back.','No podemos dejar a {other} aquí. Dime que volveremos.','Nem hagyhatjuk itt {other}t. Mondd, hogy visszajövünk.');
    t('leavePractical','Marque bien l’endroit. On ne retrouvera pas {other} au hasard.','Mark the place properly. We won’t find {other} by chance.','Marca bien el lugar. No encontraremos a {other} por casualidad.','Jelöld meg jól a helyet. Nem találjuk meg {other}t véletlenül.');
    t('rescue','{other}, on est revenus. Tiens bon.','{other}, we came back. Hold on.','{other}, hemos vuelto. Aguanta.','{other}, visszajöttünk. Tarts ki.');
    t('echoApprove','J’y repense depuis tout à l’heure. Je ne regrette pas notre décision.','I’ve been thinking about it. I don’t regret our decision.','Llevo un rato pensando en ello. No me arrepiento de nuestra decisión.','Azóta gondolkodom rajta. Nem bánom a döntésünket.');
    t('echoOppose','Tu sais, ce qui s’est passé tout à l’heure… je n’arrive pas à l’oublier.','You know, what happened earlier… I can’t shake it.','Sabes, lo que pasó antes… no consigo olvidarlo.','Tudod, ami korábban történt… nem tudom elfelejteni.');
    t('echoReconcile','On n’était pas d’accord. Mais tu m’as laissé parler. Ça compte.','We didn’t agree. But you let me speak. That counts.','No estuvimos de acuerdo. Pero me dejaste hablar. Eso cuenta.','Nem értettünk egyet. De hagytál beszélni. Ez számít.');
    t('echoUnheard','Derrière les murs, je raconterai ce que j’ai vu. Pas seulement ce qu’on mettra dans le rapport.','Behind the walls I’ll tell people what I saw. Not just what goes into the report.','Tras los muros contaré lo que vi. No solo lo que pongamos en el informe.','A falak mögött elmondom, amit láttam. Nem csak azt, ami a jelentésbe kerül.');
    t('bonds','Liens pendant l’expédition (simulation)','Bonds during the expedition (simulation)','Vínculos durante la expedición (simulación)','Kapcsolatok az expedíció alatt (szimuláció)');
    t('closer','S’est rapproché de vous','Grew closer to you','Se acercó a ti','Közelebb került hozzád');
    t('distant','S’est éloigné de vous','Grew distant from you','Se alejó de ti','Eltávolodott tőled');
    t('unchanged','Lien peu changé','Little change in bond','Vínculo apenas cambiado','A kapcsolat alig változott');
    t('trust','Confiance','Trust','Confianza','Bizalom');
    t('peerCloser','{name} et {other} se sont rapprochés.','{name} and {other} grew closer.','{name} y {other} se acercaron.','{name} és {other} közelebb kerültek egymáshoz.');
    t('peerTension','Une tension persiste entre {name} et {other}.','Tension remains between {name} and {other}.','Persiste una tensión entre {name} y {other}.','Feszültség maradt {name} és {other} között.');
    t('record','Paroles et désaccords','Words and disagreements','Palabras y desacuerdos','Szavak és nézeteltérések');
    t('returnTalk','Sur le chemin du retour','On the way back','De camino a casa','Hazafelé');
    // Context-specific lines prevent the same generic risk argument at every landmark.
    t('rondeCareful','Doucement sur les Rondes. Si on en réveille une, les autres risquent de suivre.','Easy with the Rondes. Wake one and the others may follow.','Cuidado con las Rondes. Si despertamos una, las demás podrían seguirla.','Óvatosan a Rondékkal. Ha egyet felébresztünk, a többi is követheti.');
    t('rondeProfit','On nous paiera pour ce qu’on ramène, pas pour ce qu’on a regardé.','We’re paid for what we bring back, not for what we look at.','Nos pagan por lo que traemos, no por lo que miramos.','Azért fizetnek, amit hazaviszünk, nem azért, amit nézegetünk.');
    t('huntCareful','Il y a des traces dans les deux sens. J’aimerais savoir ce qui nous suit avant de suivre autre chose.','Tracks in both directions. I’d like to know what’s following us before we follow anything else.','Hay huellas en ambas direcciones. Quiero saber qué nos sigue antes de seguir a otro animal.','Mindkét irányban nyomok vannak. Tudni akarom, mi követ minket, mielőtt mi követünk valamit.');
    t('huntBold','Si on laisse filer la bête, il faudra encore nourrir tout le monde avec du vent.','If we let the animal go, we’ll have to feed everyone on thin air again.','Si dejamos escapar al animal, tendremos que alimentar a todos con aire otra vez.','Ha elengedjük az állatot, megint levegővel kell etetnünk mindenkit.');
    t('ruinCareful','Regarde le plafond avant de regarder les étagères.','Look at the ceiling before you look at the shelves.','Mira el techo antes que las estanterías.','Nézd meg a mennyezetet, mielőtt a polcokat nézed.');
    t('ruinCurious','Qui a bien pu vivre ici ? Il reste des choses que je ne saurais même pas nommer.','Who could have lived here? There are still things I couldn’t even name.','¿Quién habrá vivido aquí? Quedan cosas que ni sabría nombrar.','Vajon ki élhetett itt? Vannak még dolgok, amiket megnevezni sem tudnék.');
    t('roadCareful','Si l’essieu casse ici, personne ne viendra le réparer à notre place.','If the axle breaks here, no one is coming to fix it for us.','Si el eje se rompe aquí, nadie vendrá a repararlo por nosotros.','Ha itt eltörik a tengely, senki nem jön megjavítani helyettünk.');
    t('roadBold','On peut encore discuter une heure. La route, elle, ne va pas raccourcir.','We can argue for another hour. The road won’t get any shorter.','Podemos discutir otra hora. El camino no se va a acortar.','Vitatkozhatunk még egy órát. Az út ettől nem lesz rövidebb.');
    t('mangeCareful','La Mange-Douce porte vraiment mal son nom. Je ne tiens pas à la toucher.','The Mange-Douce is very badly named. I have no wish to touch it.','La Mange-Douce tiene un nombre engañoso. No pienso tocarla.','A Mange-Douce neve igazán félrevezető. Nem akarok hozzáérni.');
    t('igniferCareful','Ce métal est chaud. Attends que ça refroidisse avant de risquer une main.','That metal is hot. Let it cool before risking a hand.','Ese metal está caliente. Deja que se enfríe antes de arriesgar una mano.','Forró az a fém. Hagyd kihűlni, mielőtt kockára teszed a kezed.');
    t('crocheuseCareful','Je n’aime pas le silence qui suit ce mouvement. On se serre, d’accord ?','I don’t like the silence after that movement. Stay close, all right?','No me gusta el silencio después de ese movimiento. Juntemos el grupo, ¿vale?','Nem tetszik az a mozdulat utáni csend. Maradjunk közel, jó?');
    t('whiteCareful','On ne voit même plus le sol. Je préfère perdre du temps que quelqu’un.','We can’t even see the ground. I’d rather lose time than someone.','Ni siquiera vemos el suelo. Prefiero perder tiempo que a alguien.','Még a talajt sem látjuk. Inkább időt veszítsek, mint valakit.');
    t('verrierCurious','C’est beau, quand on oublie un instant qu’on est dehors. Regarde cette lumière.','It’s beautiful, if you forget for a moment that we’re outside. Look at that light.','Es hermoso si olvidas por un instante que estamos fuera. Mira esa luz.','Szép, ha egy pillanatra elfelejted, hogy odakint vagyunk. Nézd azt a fényt.');
    t('bourdonCurious','T’as entendu ? Le Bourdon… non, écoute encore.','Did you hear? The Hum… no, listen again.','¿Has oído? El Zumbido… no, escucha otra vez.','Hallottad? A Zúgás… nem, figyelj még egyszer.');
    t('warCareful','Pour une fois, ce ne sont pas nous qu’ils se disputent. Profitons-en.','For once, we aren’t what they’re fighting over. Let’s make use of that.','Por una vez, no somos nosotros lo que se disputan. Aprovechémoslo.','Egyszer az életben nem rajtunk veszekszenek. Használjuk ki.');
    t('stormCareful','Je ne vois plus la couleur de mes manches. Il nous faut un abri.','I can’t see the colour of my sleeves anymore. We need shelter.','Ya no veo el color de mis mangas. Necesitamos refugio.','Már az ingujjam színét sem látom. Menedék kell.');
    t('traceCareful','Ces traces ne sont pas les nôtres. Je voudrais qu’elles ne nous mènent nulle part.','Those tracks aren’t ours. I’d rather they led us nowhere.','Esas huellas no son nuestras. Preferiría que no nos llevaran a ningún sitio.','Azok nem a mi nyomaink. Inkább ne vezessenek sehova.');
    t('traceCurious','Il serait utile de savoir où vont les Brûleurs. Pas pour les suivre. Pour prévenir les autres.','It would help to know where the Burners are going. Not to follow them. To warn the others.','Conviene saber adónde van los Quemadores. No para seguirlos, sino para avisar a los demás.','Jó lenne tudni, merre mennek az Égetők. Nem követni őket, hanem figyelmeztetni a többieket.');
    t('tributeResistLow','Je… je ne peux pas regarder leurs mains. On ne peut pas faire comme si de rien n’était.','I… I can’t look at their hands. We can’t pretend nothing is happening.','Yo… no puedo mirarles las manos. No podemos fingir que no pasa nada.','Én… nem tudom nézni a kezüket. Nem tehetünk úgy, mintha semmi sem történne.');
    t('tributeObeyLow','Je ne dis pas que c’est juste. Je dis que j’ai peur de ce qui nous attend si on refuse.','I’m not saying it’s right. I’m saying I’m afraid of what happens if we refuse.','No digo que sea justo. Digo que me asusta lo que pasará si nos negamos.','Nem azt mondom, hogy helyes. Attól félek, mi lesz, ha nemet mondunk.');
    t('aidHelpLow','Même si on ne les emmène pas… on a bien un peu d’eau ?','Even if we can’t take them… surely we have a little water?','Aunque no podamos llevarlos… ¿no nos queda algo de agua?','Ha nem vihetjük őket… csak van egy kis vizünk?');
    t('aidDutyLow','Je voudrais qu’on les aide. Mais j’ai peur de ce qui se passera si on arrive les mains vides.','I wish we could help. But I’m afraid of what happens if we arrive empty-handed.','Quisiera ayudarlos. Pero me da miedo llegar con las manos vacías.','Szeretnék segíteni. De félek, mi lesz, ha üres kézzel érkezünk.');
    t('songScene','{name} fredonne si bas que le vent couvre presque la mélodie. En voyant que tu écoutes, la voix s’arrête.','{name} hums so softly the wind almost covers the tune. Noticing you listening, the voice stops.','{name} tararea tan bajo que el viento casi cubre la melodía. Al notar que escuchas, se calla.','{name} olyan halkan dúdol, hogy a szél szinte elnyomja a dallamot. Amikor észreveszi, hogy figyelsz, elhallgat.');
    t('bootScene','{name} baisse les yeux vers une lanière de botte défaite. « Bon. Personne n’a vu ça, hein ? »','{name} looks down at a loose boot strap. “Well. Nobody saw that, right?”','{name} mira una correa de la bota suelta. «Bueno. Nadie ha visto eso, ¿eh?».','{name} lenéz a meglazult csizmaszíjra. »Nos. Ezt senki sem látta, ugye?«');
    t('rondeHarvestCare','Si tu sens que la tige résiste, lâche-la. On n’est pas là pour tout arracher.','If you feel the stalk resist, let go. We’re not here to tear everything out.','Si notas que el tallo se resiste, suéltalo. No estamos aquí para arrancarlo todo.','Ha ellenáll a szár, engedd el. Nem azért jöttünk, hogy mindent kitépjünk.');
    t('rondeExitCare','On a assez perdu de temps ici. Je reprends le chemin qu’on connaît.','We’ve spent enough time here. I’d take the route we know.','Ya hemos pasado bastante tiempo aquí. Tomaría el camino que conocemos.','Elég időt töltöttünk itt. Az ismert úton mennék vissza.');
    t('huntContactCare','Pas tous du même côté. Si ça tourne mal, il nous faut de la place pour reculer.','Not all on the same side. If this goes wrong, we need room to back away.','No todos del mismo lado. Si sale mal, necesitaremos espacio para retroceder.','Ne mind ugyanazon az oldalon. Ha rosszul sül el, kell hely a hátráláshoz.');
    t('huntReturnCare','On rentre. Rien ne nous oblige à poursuivre une autre piste.','We’re heading home. Nothing obliges us to follow another trail.','Volvemos. Nada nos obliga a seguir otra pista.','Hazamegyünk. Semmi sem kötelez arra, hogy egy másik nyomot kövessünk.');
    t('ruinSearchCare','Ce qui paraît intact n’est pas forcément solide. Fais attention où tu mets les pieds.','Something that looks intact isn’t necessarily sound. Watch where you step.','Lo que parece intacto no es necesariamente sólido. Mira dónde pisas.','Ami épnek látszik, nem biztos, hogy szilárd. Nézd, hová lépsz.');
    t('ruinExitCare','Laisse ce qui est trop lourd. On a encore toute la cendre à traverser.','Leave what’s too heavy. We still have all that ash to cross.','Deja lo que pese demasiado. Aún nos queda atravesar toda esa ceniza.','Hagyd, ami túl nehéz. Még át kell kelnünk az egész hamumezőn.');
    t('roadObstacleCare','Avant de choisir, j’aimerais savoir si le camion pourra passer.','Before we decide, I’d like to know whether the truck can get through.','Antes de decidir, quisiera saber si el camión podrá pasar.','Mielőtt döntünk, tudni szeretném, átjut-e a teherautó.');
    t('roadHomeCare','On est sur le retour. Ce serait idiot de se presser maintenant.','We’re heading back. It would be foolish to rush now.','Ya volvemos. Sería absurdo apresurarnos ahora.','Már visszafelé tartunk. Butaság lenne most sietni.');
    t('echoTribute','Je n’arrête pas de revoir leurs mains. J’espère qu’on ne les reverra pas dans un autre convoi.','I keep seeing their hands. I hope we never see them in another convoy.','No dejo de ver sus manos. Espero no volver a verlos en otro convoy.','Folyton a kezüket látom magam előtt. Remélem, nem látjuk őket viszont egy másik konvojban.');
    t('echoAid','Je me demande ce qu’ils deviennent, ceux qu’on a trouvés au bord de la route.','I wonder what became of the people we found by the roadside.','Me pregunto qué habrá sido de quienes encontramos junto al camino.','Vajon mi lett azokkal, akiket az út szélén találtunk?');
    t('echoCrates','Au retour, il faudra bien expliquer ce qui s’est passé avec les caisses.','Back home, someone will have to explain what happened with the crates.','Al volver, habrá que explicar qué pasó con las cajas.','Otthon el kell majd magyarázni, mi történt a ládákkal.');
    C.copy=text;
    C.say=(key,vars={})=>String(text[key]?.[P.locale()]||text[key]?.en||'').replace(/\{(\w+)\}/g,(_,k)=>String(vars[k]??''));
    const num=(v,d=50)=>Number.isFinite(Number(v))&&v!==null&&v!==undefined?Number(v):d;
    const clamp=n=>Math.max(-100,Math.min(100,n));
    const hash=s=>Math.abs(setup.Utils.stringHash(String(s)));
    const present=c=>c.id!==0&&['fit','injured'].includes(c.status);
    const closeRoles=['spouse','partner','parent','child','sibling','bestFriend','friend'];
    const close=l=>!!l&&(l.roles.some(x=>closeRoles.includes(x))||l.affinity>=50||l.trust>=65);
    const rival=l=>!!l&&(l.roles.some(x=>['rival','enemy'].includes(x))||l.resentment>=45||l.affinity<=-35);
    const traits=['empathy','honesty','ambition','aggression','courage','suspicion','discipline','sociability','jealousy'];
    const axes=['justice','resources','commerce','borders','burners','labor','expeditions','contraband'];
    const defaults=[
        ['Mara',[85,78,25,24,55,28,65,58,18],['receivedCare'],['parent'],'medic'],
        ['Ivo',[38,65,58,32,28,78,87,27,34],['injuredAtWork'],['child'],'guard'],
        ['Nera',[70,62,47,63,86,20,37,77,25],['pressured'],[],'expeditionary'],
        ['Soren',[25,32,88,45,62,61,55,68,65],['inDebtTo'],[],'merchant'],
        ['Tess',[58,76,45,18,55,24,65,20,14],['bereaved'],['sibling'],'scavenger']
    ];
    function fictional(i){const [name,values,facts,family,occupation]=defaults[i];return {id:`lab-${i}`,firstName:name,age:30,occupation,personality:Object.fromEntries(traits.map((k,j)=>[k,values[j]])),lifeHistory:{facts:facts.map(tag=>({tag}))},socialLinks:family.map(role=>({targetId:`home-${i}`,roles:[role]})),playerRelation:{trust:0,affinity:0,respect:0},fictional:true};}
    function snapshot(person,byId,crewIds){
        const personality=Object.fromEntries(traits.map(k=>[k,num(person.personality?.[k])]));
        const source={id:String(person.id),occupation:person.occupation,workLocation:person.workLocation,personality,traits:Array.isArray(person.traits)?person.traits.slice():[],socialLinks:[]};
        const links=(Array.isArray(person.socialLinks)?person.socialLinks:[]).filter(l=>l&&!l.secret).map(l=>({targetId:String(l.targetId),roles:Array.isArray(l.roles)?l.roles.slice():[],affinity:num(l.affinity,0),trust:num(l.trust,0),respect:num(l.respect,0),resentment:num(l.resentment,0)}));
        source.socialLinks=links;
        const family=links.filter(l=>l.roles.some(role=>['parent','child','sibling','spouse','partner'].includes(role))&&(person.fictional||byId.get(l.targetId)?.alive===true&&!crewIds.has(l.targetId)));
        const behaviour=setup.NPCBehaviour.compute(source); // pure unitFrom, not ensure()
        const dimensions=Object.fromEntries(Object.keys(behaviour.dimensions).map(k=>[k,num(person.behaviourProfile?.dimensions?.[k],behaviour.dimensions[k])]));
        const motivations=(Array.isArray(person.behaviourProfile?.motivations)&&person.behaviourProfile.motivations.length?person.behaviourProfile.motivations:behaviour.motivations).slice();
        const politics=Object.fromEntries(axes.map(axis=>[axis,setup.CouncilHouse.politicalPreference(source,axis)]));
        const rel=person.playerRelation||{};
        const relation={affinity:num(rel.affinity,0),trust:num(rel.trust,0),respect:num(rel.respect,0)};
        const facts=(Array.isArray(person.lifeHistory?.facts)?person.lifeHistory.facts:[]).map(f=>String(f?.tag||'')).filter(Boolean);
        if(person.deceasedPartnerName||person.relationshipStatus==='widowed')facts.push('bereaved');
        return {sourceId:source.id,fictional:!!person.fictional,personality,dimensions,motivations,politics,family:family.flatMap(l=>l.roles),facts,links,relation,initial:{...relation},name:[person.firstName,person.lastName].filter(Boolean).join(' ')||String(person.id),firstName:String(person.firstName||person.id),occupation:String(person.occupation||'')};
    }
    C.start=(r,actualCrew)=>{
        const raw=setup.NPCState.get('npcPopulation',null);
        const population=Array.isArray(raw)?raw:[];
        const day=num(setup.WorldState.get('day',1),1);
        const byId=new Map(population.filter(Boolean).map(p=>[String(p.id),p]));
        const occupations=Y.MANIFESTS[r.missionId]?.professions||[];
        // A hypothetical crew, not a reservation in the actual calendar.
        const pool=population.filter(p=>p&&p.id&&p.alive===true&&!p.isMinor&&num(p.age,0)>=18&&!p.state?.departedFromBastion&&!(num(p.state?.storyUnavailableUntilDay,0)>day));
        const rank=p=>(occupations.includes(p.occupation)?80:0)+(hash(`${r.seed}:crew:${p.id}`)%101);
        const candidates=pool.slice();
        const chosen=Array.isArray(actualCrew)?actualCrew.slice():[];const used=new Set(chosen.map(p=>String(p.id)));
        while(!Array.isArray(actualCrew)&&chosen.length<5&&candidates.length){
            const social=p=>{const links=Array.isArray(p.socialLinks)?p.socialLinks:[];return links.some(l=>l&&!l.secret&&used.has(String(l.targetId))&&(l.roles||[]).some(x=>[...closeRoles,'rival','enemy'].includes(x)))?36:0;};
            candidates.sort((a,b)=>rank(b)+social(b)-rank(a)-social(a)||String(a.id).localeCompare(String(b.id)));
            const p=candidates.shift();if(used.has(String(p.id)))continue;chosen.push(p);used.add(String(p.id));
        }
        const state=r.companions363={records:[],current:new WeakMap(),spoken:new Set(),usedLines:new Set(),turn:0,echoes:[],last:[],real:chosen.length,busy:false,pairs:new Map()};
        if(Array.isArray(actualCrew))r.crew=[r.crew[0],...chosen.map((p,i)=>({id:i+1,name:"",status:"fit",at:null}))];
        r.crew.slice(1).forEach((c,i)=>{const p=chosen[i]||fictional(i);c.profile363=snapshot(p,byId,used);c.name=c.profile363.name;});
        if(!chosen.length&&!Array.isArray(actualCrew)){const [a,b,c,d,e]=r.crew.slice(1);const bind=(x,y,roles,affinity,trust,resentment)=>x.profile363.links.push({targetId:y.profile363.sourceId,roles,affinity,trust,respect:0,resentment});bind(a,b,['friend'],65,68,0);bind(b,a,['friend'],65,68,0);bind(c,d,['rival'],-40,0,65);bind(d,c,['rival'],-40,0,65);bind(e,a,['coworker'],30,30,0);}
        return state;
    };
    const oldStart=P.start;P.start=(...args)=>{const r=oldStart(...args);if(r)C.start(r,args[2]);return r;};
    const link=(a,b)=>a.profile363.links.find(l=>l.targetId===b.profile363.sourceId);
    const adjust=(c,delta)=>{for(const [k,v] of Object.entries(delta))c.profile363.relation[k]=clamp(c.profile363.relation[k]+v);};
    const peerAdjust=(r,a,b,delta)=>{const s=r.companions363,key=[a.id,b.id].sort((x,y)=>x-y).join(':');s.pairs.set(key,(s.pairs.get(key)||0)+delta/2);let l=link(a,b);if(!l){l={targetId:b.profile363.sourceId,roles:[],affinity:0,trust:0,respect:0,resentment:0};a.profile363.links.push(l);}l.affinity=clamp(l.affinity+delta);l.trust=clamp(l.trust+delta);};
    const politicalEvents=['burnerCheckpoint','burnerRequisition','humanTribute','burnerTrace'];
    const cautious=new Set('readField silentFlank preciseCut keepWatch safeRoute vanish track setTraps shadow springTrap scoutAhead mapEntry quietEntry structureFirst knownRoute hideAndWait chooseRoute guardColumn keepCarts talkThrough detour repair stretchSupplies nightWatch pullBack wideDetour coolMetal backIntoCold freezeAndRead readPulse abandonPatch probeEdge detourRidge skirtGel stopAndListen followQuiet waitOut skirtBattle anchorDown findShelter hideTracks watchPatrol quiet retreat mapProtect351 mapRetreat351 mapWalk351 fieldDress preserve care repair observe scout'.split(' '));
    const greedy=new Set('fastCut haulMore valuableFirst deepSearch collect salvage carry mapGatherAction351'.split(' '));
    const curious=new Set('studyEdge inspectInsects useGlow readPulse probeEdge mapStudy351 observe scout mapEntry freezeAndRead stopAndListen'.split(' '));
    const force=new Set('armedScreen holdLine rush flank forceEntry breakThrough cutFree crossStones crossAfterWave pushOn keepMoving mapFace351 fight'.split(' '));
    C.choiceKind=(e,c)=>{
        if(!c)return 'neutral';const id=c.id;
        if(e.id==='humanTribute')return id==='deliver'?'obey':id==='loosenBonds'?'trick':'resist';
        if(['burnerCheckpoint','burnerRequisition'].includes(e.id))return ['submit','surrenderCrates'].includes(id)?'obey':['hideCargo','falsifyManifest'].includes(id)?'trick':'resist';
        if(e.id==='escapedWounded')return id==='keepSchedule'?'duty':'aid';
        if(id==='engageStory')return 'engage';if(id==='leaveStory')return 'leave';
        if(force.has(id)||c.effect==='fight'||c.effect==='danger')return 'bold';
        if(curious.has(id)||c.effect==='study')return 'curious';
        if(id==='deferSite'||cautious.has(id)||c.effect==='safe'||c.effect==='retreat'||c.effect==='repair')return 'careful';
        if(greedy.has(id)||c.effect==='loot'||c.effect==='gather')return 'profit';
        if(c.effect==='help'||id==='help')return 'aid';return 'neutral';
    };
    function stance(c,e){const p=c.profile363,d=p.dimensions,m=p.motivations,a=p.politics;
        const has=(...tags)=>tags.some(tag=>p.facts.includes(tag));
        // Past experience shifts a preference without making it a fixed destiny.
        const homeConcern=p.family.length&&(m.includes('family')||m.includes('security'))?.12:0;
        const caution=homeConcern+(has('injuredAtWork','bereaved','struggledInRecovery')&&d.fearfulness>45?.12:0);
        const experiencedAid=has('receivedCare','receivedFood','receivedFamilyHelp','receivedWithdrawalCare')?.18:0;
        const experiencedCoercion=has('pressured','exploited','workedUnderDebt','resistedBondage','imposedDebtService')?.13:0;
        if(e.id==='humanTribute'){
            const score=a.burners*.60+a.justice*.35+(d.compassion-50)/100*.8+experiencedCoercion+experiencedAid-caution;
            return score>.20?['resist','tributeResist']:score<-.20?['obey','tributeObey']:['trick','tributeHesitate'];
        }
        if(['burnerCheckpoint','burnerRequisition'].includes(e.id)){
            const score=a.burners*.75+(d.riskTolerance-d.fearfulness)/150+(e.id==='burnerRequisition'?a.resources*.18:a.commerce*.18)+experiencedCoercion-caution;
            if(score>.28)return ['resist','tollResist'];if(score<-.28)return ['obey','tollObey'];
            return a.contraband<-.35?['obey','tollObey']:['trick','tollTrick'];
        }
        if(e.id==='escapedWounded'||['cTravelers','xTravelers'].includes(e.key)){
            return (d.compassion-50)/50+a.borders*.45+a.resources*.30+experiencedAid-caution>0?['aid','aidHelp']:['duty','aidDuty'];
        }
        if(e.type==='story')return [p.personality.sociability<34&&p.relation.trust<25?'leave':'engage',p.personality.sociability<34?'quietReserved':d.opportunism>63?'quietWry':'quietWarm'];
        const resource=e.type==='base'&&e.category!=='convoy'||P.world351.CATEGORIES[e.kind]?.group==='resource'||e.choices?.some(c=>C.choiceKind(e,c)==='profit');
        if(resource){if((m.includes('money')&&d.opportunism>53||a.commerce>.6&&a.labor<-.3))return ['profit','resourceProfit'];if(d.fearfulness+caution*100>60||a.expeditions<-.45)return ['careful','resourceCareful'];if(m.includes('curiosity'))return ['curious','resourceCurious'];return ['careful','resourceDuty'];}
        if(e.id==='burnerTrace'&&a.burners>.40)return ['curious','dangerCurious'];
        return d.fearfulness+caution*100>55||a.expeditions<-.35?['careful','dangerCareful']:d.riskTolerance-caution*100>63||a.expeditions>.5?['bold','dangerBold']:m.includes('curiosity')?['curious','dangerCurious']:['careful','dangerCareful'];
    }
    function contextual(c,e,preference,key){
        const p=c.profile363,quiet=p.personality.sociability<38||p.dimensions.dominance<30;
        if(quiet&&['tributeResist','tributeObey','aidHelp','aidDuty'].includes(key))return key+'Low';
        const danger={mangeDouce:'mangeCareful',igniferNest:'igniferCareful',crocheuseTrap:'crocheuseCareful',rondeAlarm:'rondeCareful',mortBlancheVeil:'whiteCareful',livingWar:'warCareful',ashStorm:'stormCareful',burnerTrace:'traceCareful'};
        if(preference==='careful'&&danger[e.id])return danger[e.id];
        if(preference==='curious'&&['verrierGallery','bourdonShift','burnerTrace'].includes(e.id))return {verrierGallery:'verrierCurious',bourdonShift:'bourdonCurious',burnerTrace:'traceCurious'}[e.id];
        if(e.type==='base'){
            if(preference==='careful'&&e.stage>0){const byStage={ronde:['rondeCareful','rondeHarvestCare','rondeExitCare'],hunt:['huntCareful','huntContactCare','huntReturnCare'],salvage:['ruinCareful','ruinSearchCare','ruinExitCare'],convoy:['roadCareful','roadObstacleCare','roadHomeCare']};return byStage[e.category]?.[e.stage]||key;}
            const map={ronde:{careful:'rondeCareful',profit:'rondeProfit'},hunt:{careful:'huntCareful',bold:'huntBold',profit:'huntBold'},salvage:{careful:'ruinCareful',curious:'ruinCurious'},convoy:{careful:'roadCareful',bold:'roadBold'}};
            return map[e.category]?.[preference]||key;
        }return key;
    }
    C.stance=(c,e)=>{const [preference,key]=stance(c,e);return [preference,contextual(c,e,preference,key)];};
    // These two original vignettes previously implied an unrecorded biography or
    // dialogue. Use the existing actor identity without inventing their past.
    const oldDescription=N.description;N.description=(r,e)=>{
        if(e.type==='story'&&['song','boot'].includes(e.id)&&r.companions363){const actor=r.crew.find(c=>c.id===e.actorId);if(actor)return C.say(e.id+'Scene',{name:actor.name});}
        return oldDescription(r,e);
    };
    function memory(c,e){const p=c.profile363;if(p.relation.trust<15&&!p.fictional)return null;
        const has=(...tags)=>tags.some(x=>p.facts.includes(x));
        if((e.id==='escapedWounded'||e.id==='humanTribute')&&has('receivedCare','receivedFood','receivedFamilyHelp','helpedWithdrawal','receivedWithdrawalCare'))return 'helpPast';
        if(politicalEvents.includes(e.id)&&has('pressured','exploited','workedUnderDebt','resistedBondage','imposedDebtService','sanctioned','refusedDominance'))return 'pressurePast';
        if(politicalEvents.includes(e.id)&&has('inDebtTo','wagesWithheld','wagePressure','repaidDebt'))return 'debtPast';
        if(e.type==='incident'||e.id==='escapedWounded'){if(has('injuredAtWork','receivedCare','struggledInRecovery','facedRecoverySetback'))return 'injuredPast';}
        if(has('bereaved')&&(e.type==='story'||e.type==='dilemma'||e.type==='incident'))return 'bereaved';
        // addMutualRole(parent, minor, 'parent', 'child'): the source is the parent.
        if(p.family.includes('parent')&&e.type!=='echo')return 'child';
        if(p.family.length&&e.type!=='echo')return 'family';return null;
    }
    const line=(speaker,key,other)=>({speakerId:speaker.id,key,otherId:other?.id});
    C.lineText=(r,l)=>{const c=r.crew.find(c=>c.id===l.speakerId),other=r.crew.find(c=>c.id===l.otherId);return `${c?.name||''} : « ${C.say(l.key,{other:other?.profile363?.firstName||other?.name||''})} »`;};
    function add(r,kind,lines,visible=lines){if(!lines.length)return;const s=r.companions363;s.records.push({kind,lines,phase:r.phase,step:s.turn});if(visible.length)s.last=visible;}
    const prefScore=(preferred,chosen)=>preferred===chosen?1:preferred==='careful'&&chosen==='curious'||preferred==='curious'&&chosen==='careful'?0:preferred==='trick'&&chosen==='resist'||preferred==='trick'&&chosen==='obey'?0:preferred==='resist'&&chosen==='trick'||preferred==='obey'&&chosen==='trick'?0:chosen==='neutral'?0:-1;
    C.preview=(r,e)=>{
        const s=r.companions363;if(!s||!e||r.ended||s.busy||['echo','aftermath'].includes(e.type))return null;if(s.current.has(e))return s.current.get(e);
        const people=r.crew.filter(present);if(!people.length)return null;
        // Deterministic selection; preview and language changes never draw gameplay RNG.
        const values=people.map(c=>{const [preference,key]=C.stance(c,e);const candidate=memory(c,e);const mem=candidate&&!s.usedLines.has(`${c.id}:${candidate}`)?candidate:null;return {c,preference,key,mem,score:c.profile363.personality.sociability/4+c.profile363.dimensions.dominance/5+(mem?12:0)+c.profile363.relation.trust/8-(s.usedLines.has(`${c.id}:${key}`)?18:0)+(hash(`${r.seed}:${e.key}:${c.id}:${s.turn}`)%23)-(s.spoken.has(c.id)?22:0)};}).sort((a,b)=>b.score-a.score||a.c.id-b.c.id);
        const primary=(e.actorId!==undefined?values.find(x=>x.c.id===e.actorId):null)||values[0];
        const partners=values.filter(x=>x!==primary).sort((a,b)=>{const weight=x=>(x.preference!==primary.preference?25:0)+(close(link(x.c,primary.c))||rival(link(x.c,primary.c))?35:0)+x.score;return weight(b)-weight(a);});
        const second=partners[0];const lines=[line(primary.c,primary.key)];
        if(primary.mem)lines.push(line(primary.c,primary.mem));
        let conflict=false;
        if(second){conflict=second.preference!==primary.preference;const l=link(second.c,primary.c);
            if(close(l))lines.push(line(second.c,conflict?'friendDisagree':'friendAgree',primary.c));else if(rival(l))lines.push(line(second.c,conflict?'rivalDisagree':'rivalAgree',primary.c));
            if(conflict)lines.push(line(second.c,second.key));
        }
        // Normal travel is allowed to be silent. Important moral scenes always have a voice.
        const major=e.type==='dilemma'||e.type==='story';
        const fresh=major?lines:lines.filter(l=>!s.usedLines.has(`${l.speakerId}:${l.key}`));
        const data={primary,second,conflict,lines:fresh,talk:null,talkLines:[]};s.current.set(e,data);return data;
    };
    C.storyActor=(r,id)=>{
        const s=r.companions363;if(!s)return null;
        const options=r.crew.filter(c=>c.id!==0&&c.status==='fit');
        const score=c=>{const p=c.profile363;return (id==='boot'?p.dimensions.dominance:id==='song'?p.personality.sociability:id==='cup'?p.dimensions.compassion:id==='glimmer'?p.motivations.includes('curiosity')?90:35:100-p.personality.sociability)+(hash(`${r.seed}:story:${id}:${c.id}`)%15);};
        return options.sort((a,b)=>score(b)-score(a)||a.id-b.id)[0]||null;
    };
    C.talk=(r,e,choice)=>{
        if(P.active!==r||r.ended||r.pending!==e)return false;const d=C.preview(r,e);if(!d||!d.lines.some(l=>l.speakerId===d.primary.c.id)||d.talk||!present(d.primary.c))return false;
        if(!['listen','mediate','silence'].includes(choice)||choice==='mediate'&&!d.conflict)return false;
        d.talk=choice;const a=d.primary.c,b=d.second?.c;
        if(choice==='listen'){adjust(a,{trust:3,affinity:2});d.talkLines=[line(a,a.profile363.personality.sociability<35?'heardQuiet':'heard')];}
        if(choice==='silence'){adjust(a,{trust:-3,affinity:-2});d.talkLines=[line(a,a.profile363.dimensions.dominance>60?'silencedAngry':'silenced')];}
        if(choice==='mediate'){adjust(a,{respect:2,trust:1});if(b&&present(b)){adjust(b,{respect:2,trust:1});peerAdjust(r,a,b,2);peerAdjust(r,b,a,2);}d.talkLines=[line(a,'mediated')];}
        if(P.overlay)P.render();return true;
    };
    function react(r,e,c,d,log){const s=r.companions363;if(!d||!c)return;
        const kind=C.choiceKind(e,c);const important=e.type==='dilemma';const bad=['failure','disaster'].includes(log?.outcome);
        const results=[];
        for(const item of [d.primary,d.second].filter(Boolean)){
            const actor=item.c;if(!present(actor))continue;
            const opinion=prefScore(item.preference,kind);if(opinion===0)continue;
            const magnitude=important?4:1;adjust(actor,{affinity:opinion*magnitude,trust:opinion*(important?3:1)});
            const key=opinion>0?(bad?'badAgreed':actor.profile363.personality.sociability<34?'approveQuiet':'approveWarm'):bad?'badDisagreed':log?.outcome==='exceptional'?'goodDisagreed':actor.profile363.dimensions.dominance>63&&actor.profile363.relation.trust<65?'disagreeHard':'disagreeSoft';
            if((important||e.type==='story'||bad||log?.outcome==='exceptional')&&!s.usedLines.has(`${actor.id}:${key}`))results.push(line(actor,key));
            if(important)s.echoes.push({actorId:actor.id,opinion,talk:item===d.primary||d.talk==='mediate'?d.talk:null,eventId:e.id,used:false});
        }
        if(d.conflict&&d.second&&present(d.primary.c)&&present(d.second.c)&&d.talk!=='mediate'&&important){peerAdjust(r,d.primary.c,d.second.c,-2);peerAdjust(r,d.second.c,d.primary.c,-2);}
        s.turn++;for(const l of [...d.lines,...d.talkLines,...results])s.usedLines.add(`${l.speakerId}:${l.key}`);s.spoken.add(d.primary.c.id);if(d.second)s.spoken.add(d.second.c.id);if(s.spoken.size>=r.crew.filter(present).length)s.spoken.clear();
        add(r,'discussion',[...d.lines,...d.talkLines,...results],results.length?results:d.talkLines);
    }
    function reactStatus(r,before){const s=r.companions363;if(!s)return;for(const c of r.crew.slice(1)){const from=before.get(c.id);if(from===c.status)continue;const others=r.crew.filter(x=>x!==c&&present(x));if(!others.length)continue;
        const witness=others.slice().sort((a,b)=>{const val=x=>(close(link(x,c))?100:0)+x.profile363.dimensions.compassion;return val(b)-val(a)||a.id-b.id;})[0];
        const bonded=close(link(witness,c));let key=null;
        if(c.status==='dead')key=bonded?'deadFriend':'deadStranger';else if(c.status==='waiting'){key=bonded?'leaveFriend':'leavePractical';if(bonded)adjust(witness,{trust:-4,affinity:-2});}
        else if(from==='waiting'&&c.status==='injured'){key='rescue';adjust(witness,{trust:3,affinity:1});adjust(c,{trust:5,affinity:3});}
        else if(c.status==='injured'&&from==='fit')key=bonded?'hurtFriend':'hurtStranger';
        if(key)add(r,'crew',[line(witness,key,c)]);
    }}
    const states=r=>new Map(r.crew.map(c=>[c.id,c.status]));
    C.returnEcho=r=>{const s=r.companions363;if(!s||!['return','completed'].includes(r.phase))return;const lines=[];
        for(const e of s.echoes){if(e.used)continue;e.used=true;const c=r.crew.find(x=>x.id===e.actorId);if(!c||!present(c))continue;
            const key=e.talk==='silence'&&e.opinion<0?'echoUnheard':['listen','mediate'].includes(e.talk)&&e.opinion<0?'echoReconcile':e.opinion<0?'echoOppose':e.eventId==='humanTribute'?'echoTribute':e.eventId==='escapedWounded'?'echoAid':'echoCrates';
            lines.push(line(c,key));
        }add(r,'return',lines);
    };
    const oldResolve=P.resolve;P.resolve=id=>{const r=P.active,e=r?.pending;if(!r?.companions363||!e)return oldResolve(id);const c=e.choices.find(x=>x.id===id);if(!c||r.ended||!P.available(c))return false;
        const d=C.preview(r,e),before=states(r),n=r.narrative362.logs.length;
        const s=r.companions363;s.last=[];s.busy=true;let ok;try{ok=oldResolve(id);}finally{s.busy=false;}if(!ok)return ok;
        const log=r.narrative362.logs.length>n?r.narrative362.logs.at(-1):null;
        react(r,e,c,d,log);reactStatus(r,before);
        if(e.type==='aftermath'||e.type==='base'&&e.stage===2&&r.phase==='return'||r.ended&&r.phase==='completed')C.returnEcho(r);
        if(P.overlay)P.render();return ok;};
    for(const action of ['leave','pickup','unload','endHex','nextRoad','abort']){const original=P[action];P[action]=(...args)=>{const r=P.active;if(!r?.companions363)return original(...args);const before=states(r),phase=r.phase;const ok=original(...args);if(ok){reactStatus(r,before);if(r.ended&&r.phase==='completed'||phase==='outbound'&&r.phase==='return'&&action==='abort')C.returnEcho(r);if(P.overlay)P.render();}return ok;};}
    const oldNarrative=P.renderNarrative;P.renderNarrative=(right,r)=>{oldNarrative(right,r);const s=r.companions363;if(!s||r.ended||s.busy)return;
        const box=P.el('div','expedition-companions-363');const e=r.pending,d=C.preview(r,e);const recent=s.last.filter(l=>r.crew.some(c=>c.id===l.speakerId&&present(c)));
        if(d&&d.lines.length){box.append(P.el('h4','',C.say('title')));for(const l of [...d.lines,...d.talkLines])box.append(P.el('p','',C.lineText(r,l)));
            if(!d.talk&&d.lines.some(l=>l.speakerId===d.primary.c.id)){const actions=P.el('div','expedition-companion-actions-363');for(const id of ['listen',...(d.conflict?['mediate']:[]),'silence'])actions.append(P.button(C.say(id,{name:d.primary.c.name}),()=>C.talk(r,e,id),'central-action expedition-companion-choice-363'));box.append(actions);}
        }else if(recent.length){box.append(P.el('h4','',C.say(s.records.at(-1)?.kind==='return'?'returnTalk':'title')));for(const l of recent)box.append(P.el('p','',C.lineText(r,l)));}
        if(d?.lines.length||recent.length){const narrative=right.querySelector?.('.expedition-test-narrative');const choices=narrative?.querySelector?.('.expedition-test-choices');if(choices)narrative.insertBefore(box,choices);else right.append(box);}
    };
    const oldRender=P.render;P.render=()=>{oldRender();const r=P.active;if(!r?.companions363||!P.overlay)return;const roster=P.overlay.querySelector('.expedition-test-roster');if(roster&&!r.official364)roster.append(P.el('p','expedition-test-muted',C.say(r.companions363.real===5?'snapshot':r.companions363.real?'mixed':'fallback')));};
    const oldReport=P.appendReport360;P.appendReport360=(section,r)=>{oldReport(section,r);const s=r.companions363;if(!s)return;
        section.append(P.el('h4','',C.say('bonds')));for(const c of r.crew.slice(1)){const p=c.profile363;const diff=p.relation.trust-p.initial.trust+p.relation.affinity-p.initial.affinity;section.append(P.el('p','',`${c.name} — ${C.say(diff>3?'closer':diff<-3?'distant':'unchanged')} · ${P.t(c.status)}`));}
        for(const [key,delta] of s.pairs){if(!delta)continue;const [a,b]=key.split(':').map(id=>r.crew.find(c=>c.id===Number(id)));if(a&&b)section.append(P.el('p','',C.say(delta>0?'peerCloser':'peerTension',{name:a.name,other:b.name})));}
        if(s.records.length)section.append(P.el('h4','',C.say('record')));for(const record of s.records){const d=P.el('div','expedition-test-log-362');for(const l of record.lines)d.append(P.el('p','',C.lineText(r,l)));section.append(d);}
    };
})();
