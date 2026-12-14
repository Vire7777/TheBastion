"use strict";
/* Each voice key must exist in the four languages. No automated English fallback. */
(() => {
  const copy={
    en:{
      "hum.ask":"Did you notice? The Hum's stopped.",
      "hum.now":"Can you feel the emptiness? The Hum has gone silent.",
      "hum.fear":"\"At first I thought it was my ears. Put my hand against the wall. Nothing. I was so relieved when the Hum came back... But what if it stops again? Do you think something could happen to us?\"",
      "hum.hope":"\"I'll tell you something a bit shameful: the quiet did me good. After a while, though, I was listening out for the noise. Then the dread set in. Go figure.\"",
      "hum.rational":"\"Nobody knows why it stopped. I'm not calling it prophecy... but people say they've lived through it before. I don't know what to make of those stories.\"",
      "hum.ash":"\"The Ash Witnesses call it a warning. I nodded as if I understood. Truth is, I was just frightened it wouldn't start again.\"",
      "hum.listener":"\"The Hum Listeners teach you to listen. Well, there was nothing to hear. Some people prayed. I just waited. Sounds stupid, doesn't it?\"",
      "hum.circle":"\"The Circle says there's a meaning in the silence. Maybe. I'm afraid we'll get so busy looking for answers we stop listening to each other.\"",
      "hum.flame":"\"Someone from the Last Flame said we were being abandoned. Nearly told them that was nonsense. Couldn't quite get the words out. I was scared too.\"",
      "hum.child":"\"I pressed my ear against the wall. All I could hear was my own heart. I asked if everyone else heard that too... Do you think it'll go quiet again?\"",
      "hum.follower":"\"I'm going to hear what the people discussing the silence have to say. We don't all agree, you know. Mostly, I just wanted somewhere I could ask questions.\"",
      "report.specimen":"The expedition brought back an unusual insect for study. Its identity is unconfirmed.",
      "report.map":"The expedition recovered an old outside-world plan and stored it at the yard.",
      "specimen.ask":"What became of the insect brought back by the expedition?",
      "specimen.found":"\"We brought back a strange insect. I kept it for the breeders, but I wouldn't dare tell you what it is. You should've seen us all leaning over it.\"",
      "specimen.examined":"\"A keeper compared it with accounts of {term}. Maybe it's similar... but things never look as neat in the field as they do in a book.\"",
      "specimen.catalogued":"\"We wrote down what we saw and compared it with {term}. I'd love to give the thing a proper name. We'd be lying if we said we knew enough.\"",
      "specimen.lost":"\"It's gone. I know, we should've been more careful. We kept notes. That doesn't feel like much, does it? Doesn't to me either.\"",
      "map.ask":"What about that old plan recovered outside?",
      "map.request":"Suggest having a real expedition verify the plan",
      "map.request.ok":"An already scheduled salvage expedition will take the plan. We'll have to wait for its return; no route is confirmed yet.",
      "map.request.wait":"No salvage run is heading out for now. The plan stays at the yard until one does.",
      "map.found":"\"There was an old plan among what we brought back. Looks like it points to {site}. I wanted to believe it, till I saw the state of the paper.\"",
      "map.examined":"\"We checked the markings. They could lead to {site}, but there's a landmark missing. I'm not sending people outside on a guess.\"",
      "map.awaiting":"\"They went out with the plan. Ten minutes later I remembered something I should've told them. Too late, of course.\"",
      "map.confirmed":"\"They found traces of {site}. Not somewhere you could move into tomorrow, but at least the drawing wasn't pure imagination.\"",
      "map.ruined":"\"They found what's left of {site}. Useless. I'd already been thinking what we might do with it. Should've waited for the report.\"",
      "map.unverified":"\"They came back without confirming a thing. Maybe the plan's wrong. Or they missed the spot. See why I don't like certainties?\"",
      "site.relay":"an old relay station", "site.depot":"a sealed depot", "site.pump":"a pumping annex",
      "belief.ask":"What happened to that new reading of the silence?",
      "belief.whisper":"\"{founder} says the silence is {reading}. I don't know... I listened to the end, it sounded sincere. Doesn't mean I'm convinced.\"",
      "belief.growing":"\"There are {count} people around {founder} now. To them, the silence is {reading}. Imagine that. It all started with a question. People need to talk, I think.\"",
      "belief.circle":"\"There are {count} around {founder}. Some still go to their old services. It annoys people. I rather like not having to choose straight away.\"",
      "belief.faded":"\"{founder}'s idea has died down. Well, hardly anyone talks about it. I wonder if they stopped believing or just stopped speaking.\"",
      "belief.critic":"\"{founder} explains the silence as {reading}. I don't believe it. Then again... some evenings I'd rather have a bad explanation than none.\"",
      "belief.reading.warning":"a warning", "belief.reading.promise":"a sign of hope", "belief.reading.test":"a trial",
      "unavailable":"A shrug. \"Honestly, I don't know what's true in all that any more.\""
    }
  };
  for(const [lang,values] of Object.entries(copy)){
    const table=setup.translations[lang];
    for(const [key,value] of Object.entries(values))table[`world042.${key}`]=value;
  }
})();
