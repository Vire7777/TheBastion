/* V4 upgrades character creation only. V3 actions (including public mafioso
 * target searches) are deliberately reused without altering their mechanics. */
import {createCareerBotV3} from '../benchmark-standard-v3/career-bot-v3.mjs';
import {prepareLegalCareerBuildV4} from './career-builds-v4.mjs';
export function createCareerBotV4(setup,State,{career}){
  const underlying=createCareerBotV3(setup,State,{career});
  const professionalBuild=prepareLegalCareerBuildV4(setup,career);
  return {
    step(day){return underlying.step(day);},
    summary(){return {...underlying.summary(),professionalBuild};}
  };
}
