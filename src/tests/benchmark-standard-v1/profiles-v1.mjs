/* Immutable player personalities, deterministic positions and visit times.
 * Choices refer to known places and meetings, never hidden NPC state. */
export const VISIT_HOURS=Object.freeze([8,12,16,19]);
export const PERSONAS=Object.freeze({
  isole:{conversationPolicy:'passive',maxConversations:0},
  'travailleur-discret':{conversationPolicy:'curious',maxConversations:1,everyNDays:3},
  habitue:{conversationPolicy:'followup-curious',maxConversations:3},
  'a-lecoute':{conversationPolicy:'listening-curious',maxConversations:3},
  explorateur:{conversationPolicy:'followup-curious',maxConversations:3},
  mixte:{conversationPolicy:'followup-curious',maxConversations:3},
  'explorateur-fidele':{conversationPolicy:'followup-curious',maxConversations:3}
});
const ROUTES=Object.freeze({
  isole:[4], 'travailleur-discret':[4,5,4,5,9],
  habitue:[4,4,5,4,9,4,7], 'a-lecoute':[4,5,4,7,4,9],
  explorateur:[2,9,3,11,5,7,1,8,12,6,10,4],
  mixte:[4,5,4,9,7,4,2,4,8,4,10,4]
});
export const DESTINATIONS=(profile,day)=>{
  const route=ROUTES[profile]||[4];return route[(day-1)%route.length];
};
