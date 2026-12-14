"use strict";

/* Hungarian texts for 76-npc-opinions-copy.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

(() => {
const copy = {
hu: {
 "ask":"Mit gondol róla…?", "askYoung":"Mit gondolsz róla…?", "intro":"Kiről szeretne kérdezni?", "introYoung":"Kiről szeretnél kérdezni?", "prompt":"A lakó neve", "placeholder":"Írj be legalább 3 karaktert…", "minimum":"Legalább három karakter után jelennek meg az ismert nevek.", "noMatches":"Nincs a keresésnek megfelelő ismert lakó.", "cancel":"Vissza a beszélgetéshez", "unavailable":"„Nem tudom, kiről beszélsz.”",
 "view.unknown":"„{other}? Egy név, egy arc, akivel néha összefutok. A többit nem fogom kitalálni neked.”",
 "view.familiar":"„{other}? Néha találkozunk, beszélünk is, de nem mondanám, hogy igazán ismerem. Nem tudhatom biztosan, mit gondol.”",
 "view.friendly":"„{other}? Igen, jól kijövünk. Ha összefutunk, kicsit kevésbé szürke a napom.”",
 "view.trust":"„{other}? Rábíznám az adagomat, és nyugodtan aludnék. Ilyen ember itt kevés van.”",
 "view.complicated":"„{other} és én gyakran összekapunk. De ha azt kérdezed, közömbös-e nekem… nem. Nem igazán.”",
 "view.hostile":"„{other}? Nem állhatjuk egymást. Megvan rá az okom.”",
 "view.cold":"„{other} és én inkább távolságot tartunk. Így egyszerűbb.”",
 "view.wary":"„{other}? Ha tehetem, kerülőt teszek. Ne kérdezd, miért.”",
 "story.loan.actor":"„Kölcsönadtam néhány zsetont {other} számára. Hogy viszontlátom-e valaha, az más kérdés.”",
 "story.loan.target":"„{other} adott kölcsön pár zsetont, amikor egy zsetonom sem volt. Ez nem kevés.”",
 "story.repayment.actor":"„Visszaadtam a tartozásomat {other} számára. Nem akartam tovább húzni.”",
 "story.repayment.target":"„{other} visszaadta egy részét annak, amit kölcsönadtam. Ez is valami.”",
 "story.loanRepaid":"„Zsetonokat adtam kölcsön {other} számára. Mindet visszakaptam, és még kérnem sem kellett.”",
 "story.borrowedRepaid":"„{other} kisegített néhány zsetonnal. Az utolsóig visszaadtam. Nagy kő esett le a szívemről.”",
 "story.loanPartial":"„Zsetonokat adtam kölcsön {other} számára. Egy része visszajött. A többire még várok.”",
 "story.borrowedPartial":"„{other} adott kölcsön zsetonokat. Már elkezdtem visszafizetni. Apránként.”",
 "story.quarrel.actor":"„{other} és én a minap összevesztünk. Nem vagyok rá büszke.”",
 "story.quarrel.target":"„{other} a minap belém kötött, szándékosan kereste a bajt. Szívesen kihagytam volna az egészet.”",
 "story.reconcile.actor":"„Megpróbáltam kibékülni {other} nevű lakóval. Majd meglátjuk.”",
 "story.reconcile.target":"„{other} tette meg az első lépést. Lassan újra szóba állunk egymással.”",
 "story.aid.actor":"„{other} a minap kapott tőlem egy kis segítséget. Semmi hősies.”",
 "story.aid.target":"„{other} a minap kisegített. Nem felejtettem el.”",
 "story.refusal.actor":"„{other} segítséget kért tőlem. Nemet mondtam.”",
 "story.refusal.target":"„Szívességet kértem. {other} nemet mondott, gondolkodás nélkül. Ezt megjegyzem.”",
 "story.theft.actor":"„Elvettem valamit {other} nevű lakótól. Nem szépítem.”",
 "story.theft.target":"„{other} ellopta az adagomat. Úgyhogy igen, mostanában kétszer is megszámolom a holmimat.”",
 "story.betrayal.actor":"„{other} és köztem rosszul végződött a dolog, és részben az én hibám. Inkább nem mesélem el.”",
 "story.betrayal.target":"„{other} ártott nekem. Ezt nem lehet egy mosollyal meg egy vállveregetéssel elintézni.”"
}
};
for(const [lang,terms] of Object.entries(copy)){
    Object.assign(setup.translations[lang],Object.fromEntries(Object.entries(terms).map(([key,val])=>[`opinion050.${key}`,val.trim()])));
}
})();
