/* V3 QA: two independent axes. No passive, isolated or discreet personalities.
 * Employment is a target to attempt, not a rank granted by the benchmark. */
export const PERSONALITIES = Object.freeze({
  habitue: Object.freeze({label:'Habitue', conversationPolicy:'followup-curious',maxConversations:3,route:[4,4,5,4,9,4,7]}),
  'a-lecoute': Object.freeze({label:'A l\u2019ecoute',conversationPolicy:'listening-curious',maxConversations:3,route:[4,5,4,7,4,9]}),
  'explorateur-fidele': Object.freeze({label:'Explorateur fidele',conversationPolicy:'followup-curious',maxConversations:3,route:null})
});
const job=(id,label,kind,adapter,location,occupation=null,skills=[])=>Object.freeze({id,label,kind,adapter,location,occupation,skills});
export const CAREERS = Object.freeze([
  job('marchand','Marchand salarie','employment','central:market',4,'fence',['commerce','appraisal','persuasion']),
  job('coursier','Coursier','employment','central:courier',4,'scavenger',['navigation','agility','endurance']),
  job('forgeron','Forgeron','employment','workshops:forge',8,'blacksmith',['metalworking','strength','crafting']),
  job('reparateur','Reparateur','employment','workshops:repair',8,'mechanic',['mechanics','learning','crafting']),
  job('eleveur-insectes','Eleveur d\u2019insectes','employment','insectWorks:insect',5,'insectKeeper',['husbandry','endurance','observation']),
  job('presse-myc','Presse de mycelium','employment','myceliumWorks:press',6,'myceliumHarvester',['crafting','endurance','chemistry']),
  job('coupe-ronde','Coupe de Rondes','employment','myceliumWorks:cutter',6,'rondeCollector',['strength','endurance','observation']),
  job('cuisinier','Cuisine du restaurant','employment','communalRestaurant:kitchen',9,'cookPreserver',['cooking','endurance','learning']),
  job('reserve-restaurant','Reserves du restaurant','employment','communalRestaurant:stores',9,'cookPreserver',['observation','learning','commerce']),
  job('manutentionnaire','Manutention aux entrepots','employment','warehouses:handling',7,'scavenger',['strength','endurance','observation']),
  job('magasinier','Registres des entrepots','employment','warehouses:records',7,'fence',['learning','observation','appraisal']),
  job('soignant','Soins a l\u2019infirmerie','employment','infirmary:care',3,'medic',['medicine','empathy','learning']),
  job('pharmacien','Pharmacie','employment','infirmary:pharmacy',3,'medic',['pharmacology','learning','observation']),
  job('garde','Garde de la porte','employment','entranceBarracks:guard',1,'guard',['combat','endurance','composure']),
  job('inspecteur','Inspecteur du Conseil','employment','councilHouse:inspector',11,'politicalAdviser',['observation','learning','persuasion']),
  job('artiste','Artiste recuperateur','independent','artist',10,'scavenger',['scavenging','crafting','appraisal']),
  job('marchand-independant','Marchand a son etal','independent','market:stall',4,'fence',['commerce','appraisal','persuasion']),
  job('expeditionnaire','Participant aux expeditions','independent','expedition:salvage',2,'scavenger',['scavenging','survival','navigation']),
  job('mafieux-livraison','Pegre : livraison','faction','mafia:courier',10,'smuggler',['streetwise','persuasion','observation']),
  job('mafieux-recouvrement','Pegre : recouvrement','faction','mafia:levy',10,'smuggler',['streetwise','persuasion','intimidation']),
  job('mafieux-protection','Pegre : protection','faction','mafia:protection',10,'smuggler',['streetwise','persuasion','intimidation']),
  job('mafieux-escort','Pegre : collecte specialisee','faction','mafia:escortLevy',10,'smuggler',['streetwise','persuasion','intimidation']),
  job('mafieux-eau','Pegre : eau de mycelium','faction','mafia:water',10,'dealer',['streetwise','persuasion','observation']),
  job('conseiller','Voie civique et Conseil','faction','politics',11,'politicalAdviser',['empathy','persuasion','oratory']),
  job('jeux-pegre','Gestion des jeux de la pegre','faction','mafia:casino',13,'fence',['commerce','appraisal','streetwise']),
  job('fosse-insectes','Gestion de la fosse','faction','mafia:insectPit',5,'insectKeeper',['husbandry','commerce','streetwise'])
]);
export const CAREER_BY_ID=Object.freeze(Object.fromEntries(CAREERS.map(c=>[c.id,c])));
export const WORLD_SEEDS=Object.freeze(['A','B','C','D','E']);
export function combinationIds(){return CAREERS.flatMap(c=>Object.keys(PERSONALITIES).map(personality=>({career:c.id,personality})));}
export function personalityDestination(personality,day,explorer){
 if(personality==='explorateur-fidele')return explorer.choose(day);
 const route=PERSONALITIES[personality].route;
 return {destination:route[(day-1)%route.length],targetId:null};
}
