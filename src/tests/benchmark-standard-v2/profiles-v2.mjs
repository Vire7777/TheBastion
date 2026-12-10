/* SOUPIR BENCHMARK STANDARD V2 — exactly six active profiles. Historical V1 stays immutable. */
export const VISIT_HOURS = Object.freeze([8,12,16,19]);
export const PERSONAS = Object.freeze({
  habitue: Object.freeze({label:'Habitué', role:'none',conversationPolicy:'followup-curious',maxConversations:3}),
  'explorateur-fidele': Object.freeze({label:'Explorateur fidèle',role:'none',conversationPolicy:'followup-curious',maxConversations:3}),
  'a-lecoute': Object.freeze({label:'À l’écoute',role:'none',conversationPolicy:'listening-curious',maxConversations:3}),
  artiste: Object.freeze({label:'Artiste',role:'artist',conversationPolicy:'followup-curious',maxConversations:3}),
  mafieux: Object.freeze({label:'Mafieux',role:'mafia',conversationPolicy:'followup-curious',maxConversations:3}),
  politique: Object.freeze({label:'Politique',role:'politics',conversationPolicy:'listening-curious',maxConversations:3})
});
const ROUTES = Object.freeze({
  habitue:[4,4,5,4,9,4,7],
  'a-lecoute':[4,5,4,7,4,9],
  artiste:[10,4,10,4,2,4,10],
  mafieux:[10,10,4,10,10,9,10],
  politique:[11,4,11,7,11,4,11]
});
export const DESTINATIONS=(profile,day)=>{
  if(!PERSONAS[profile])throw Error('Unknown V2 profile '+profile);
  const route=ROUTES[profile];
  return route?route[(Math.max(1,day)-1)%route.length]:null;
};
