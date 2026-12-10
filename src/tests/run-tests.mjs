#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { loadAndValidateManifest, createBundle } from "../build/javascript-tools.mjs";
import { findDuplicateTranslationKeys, validateDynamicTranslationFamilies } from "../build/i18n-tools.mjs";
import { loadAssetManifest, validateAssetManifestAgainstSources } from "../build/asset-tools.mjs";
import { createRuntime, baseVariables } from "./runtime-fixture.mjs";
import { summarizeSimulationResults, validateSimulationMortality, validateSimulationResult } from "./simulation-utils.mjs";
import { registerCoreArchitectureTests } from "./suites/core-architecture.test.mjs";
import { registerLearningCareersTests } from "./suites/learning-careers.test.mjs";
import { registerContentSaveDebugTests } from "./suites/content-save-debug.test.mjs";
import { registerEconomyEventsNpcTests } from "./suites/economy-events-npc.test.mjs";
import { registerCareersRecruitmentTests } from "./suites/careers-recruitment.test.mjs";
import { registerExpeditionsTests } from "./suites/expeditions.test.mjs";
import { registerWorldSurvivalHousingTests } from "./suites/world-survival-housing.test.mjs";
import { registerSocialCouncilTests } from "./suites/social-council.test.mjs";
import { registerDrugsSimulationTests } from "./suites/drugs-simulation.test.mjs";
import { registerLongStoryArcTests } from "./suites/long-story-arcs.test.mjs";
import { registerRumourTests } from "./suites/rumours.test.mjs";
import { registerSexWorkTests } from "./suites/sex-work.test.mjs";
import { registerBastionHopeTests } from "./suites/bastion-hope.test.mjs";

import { registerLivingStoryTests } from "./suites/living-stories.test.mjs";
import { registerChronicleTaskTests } from "./suites/chronicle-tasks.test.mjs";
import { registerScheduledMeetingsTests } from "./suites/scheduled-meetings.test.mjs";
import { registerEventLedgerTests } from "./suites/event-ledger.test.mjs";
import { registerEventUnificationTests } from "./suites/event-unification.test.mjs";
import { registerSocialAftermathTests } from "./suites/social-aftermath.test.mjs";
import { registerSocialRipplesTests } from "./suites/social-ripples.test.mjs";
import { registerAuditStability191Tests } from "./suites/audit-stability-191.test.mjs";
import { registerAuditSurvival192Tests } from "./suites/audit-survival-192.test.mjs";
import { registerAuditSurvivalCareers193Tests } from "./suites/audit-survival-careers-193.test.mjs";
import { registerAuditNarrative194Tests } from "./suites/audit-narrative-194.test.mjs";
import { registerAuditInvestigations195Tests } from "./suites/audit-investigations-195.test.mjs";
import { registerAuditSocialInvestigations196Tests } from "./suites/audit-social-investigations-196.test.mjs";
import { registerAuditDailyLife197Tests } from "./suites/audit-daily-life-197.test.mjs";
import { registerAuditLanguage198Tests } from "./suites/audit-language-198.test.mjs";
import { registerAuditEditorial199Tests } from "./suites/audit-editorial-199.test.mjs";
import { registerAuditEntry200Tests } from "./suites/audit-entry-200.test.mjs";
import { registerAuditSaveRights201Tests } from "./suites/audit-save-rights-201.test.mjs";
import { registerAuditAudioProvenance202Tests } from "./suites/audit-audio-provenance-202.test.mjs";
import { registerAuditAudioConfirmations203Tests } from "./suites/audit-audio-confirmations-203.test.mjs";
import { registerAuditCasino204Tests } from "./suites/audit-casino-204.test.mjs";
import { registerAuditNPCPerformance205Tests } from "./suites/audit-npc-performance-205.test.mjs";
import { registerAuditNPCSerialization206Tests } from "./suites/audit-npc-serialization-206.test.mjs";
import { registerAuditSavePersistence207Tests } from "./suites/audit-save-persistence-207.test.mjs";
import { registerAuditSavePersistence208Tests } from "./suites/audit-save-persistence-208.test.mjs";
import { registerAuditSavePersistence209Tests } from "./suites/audit-save-persistence-209.test.mjs";
import { registerAuditCounteraudit210Tests } from "./suites/audit-counteraudit-210.test.mjs";
import { registerAuditCounteraudit211Tests } from "./suites/audit-counteraudit-211.test.mjs";
import { registerAuditCounteraudit212Tests } from "./suites/audit-counteraudit-212.test.mjs";
import { registerAuditContextRNG213Tests } from "./suites/audit-context-rng-213.test.mjs";
import { registerAuditEventMemory214Tests } from "./suites/audit-event-memory-214.test.mjs";
import { registerAuditSurvival215Tests } from "./suites/audit-survival-215.test.mjs";
import { registerAuditFinish216Tests } from "./suites/audit-finish-216.test.mjs";
import { registerAuditLocalization217Tests } from "./suites/audit-localization-217.test.mjs";
import { registerAuditPlatform218Tests } from "./suites/audit-platform-218.test.mjs";
import { registerBooksLibrary219Tests } from "./suites/books-library-219.test.mjs";
import { registerAuditSaveRecovery220Tests } from "./suites/audit-save-recovery-220.test.mjs";
import { registerNpcLifeHistory221Tests } from "./suites/npc-life-history-221.test.mjs";
import { registerNpcConsequenceChain222Tests } from "./suites/npc-consequence-chain-222.test.mjs";
import { registerScapegoat223Tests } from "./suites/scapegoat-223.test.mjs";
import { registerScapegoatAftereffects224Tests } from "./suites/scapegoat-aftereffects-224.test.mjs";
import { registerNpcSocialAutonomy225Tests } from "./suites/npc-social-autonomy-225.test.mjs";
import { registerNarrativeCasting226Tests } from "./suites/narrative-casting-226.test.mjs";
import { registerNpcPower227Tests } from "./suites/npc-power-227.test.mjs";
import { registerResidentEcho228Tests } from "./suites/resident-echoes-228.test.mjs";
import { registerNarrativeOpportunities229Tests } from "./suites/narrative-opportunities-229.test.mjs";
import { registerNarrativeBalance230Tests } from "./suites/narrative-balance-230.test.mjs";
import { registerStability231Tests } from "./suites/stability-231.test.mjs";
import { registerCausalInterventions232Tests } from "./suites/causal-interventions-232.test.mjs";
import { registerDailyVariety233Tests } from "./suites/daily-variety-233.test.mjs";
import { registerHotfix234Tests } from "./suites/hotfix-234.test.mjs";
import { registerCausalContinuity235Tests } from "./suites/causal-continuity-235.test.mjs";
import { registerPolish236Tests } from "./suites/polish-236.test.mjs";
import { registerDestinies237Tests } from "./suites/destinies-237.test.mjs";
import { registerRelease238Tests } from "./suites/release-238.test.mjs";
import { registerStoryVoices239Tests } from "./suites/story-voices-239.test.mjs";
import { registerLivedReactions240Tests } from "./suites/lived-reactions-240.test.mjs";
import { registerVoicesPolish241Tests } from "./suites/voices-polish-241.test.mjs";
import { registerDiscovery242Tests } from "./suites/discovery-242.test.mjs";
import { registerStoryObjects243Tests } from "./suites/story-objects-243.test.mjs";
import { registerPublicSocialNotebook244Tests } from "./suites/public-social-notebook-244.test.mjs";
import { registerPrivateConfidences245Tests } from "./suites/private-confidences-245.test.mjs";
import { registerLivingConnections246Tests } from "./suites/living-connections-246.test.mjs";
import { registerDiscoveryConsolidation247Tests } from "./suites/discovery-consolidation-247.test.mjs";
import { registerBiographyCrossings248Tests } from "./suites/biography-crossings-248.test.mjs";
import { registerBiographyEpisodes249Tests } from "./suites/biography-episodes-249.test.mjs";
import { registerBurnerPopulation200Tests } from "./suites/burner-population-200.test.mjs";
import { registerDemographicStability002Tests } from "./suites/demographic-stability-002.test.mjs";
import { registerClaudeCorrections003Tests } from "./suites/claude-corrections-003.test.mjs";
import { registerThreePointVerification004Tests } from "./suites/verification-three-004.test.mjs";
import { registerAudit007Tests } from "./suites/audit-007.test.mjs";
import { registerAudit008Tests } from "./suites/audit-008.test.mjs";
import { registerYouthLives209Tests } from "./suites/youth-lives-209.test.mjs";
import { registerBurnerQuotas210Tests } from "./suites/burner-quotas-210.test.mjs";
import { registerMentorTurnover211Tests } from "./suites/mentor-turnover-211.test.mjs";
import { registerAudioUpdate012Tests } from "./suites/audio-update-012.test.mjs";
import { registerAudioExpansion013Tests } from "./suites/audio-expansion-013.test.mjs";
import { registerAudioExpansion014Tests } from "./suites/audio-expansion-014.test.mjs";
import { registerAudioLicense015Tests } from "./suites/audio-license-015.test.mjs";
import { registerAudioDynamic016Tests } from "./suites/audio-dynamic-016.test.mjs";
import { registerNarrativeAftermath017Tests } from "./suites/narrative-aftermath-017.test.mjs";
import { registerTwoPerspectives018Tests } from "./suites/two-perspectives-018.test.mjs";
import { registerNarrativeDiscovery019Tests } from "./suites/narrative-discovery-019.test.mjs";
import { registerWitnessTrails020Tests } from "./suites/witness-trails-020.test.mjs";
import { registerSocialFabric021Tests } from "./suites/social-fabric-021.test.mjs";
import { registerSocialUnification022Tests } from "./suites/social-unification-022.test.mjs";
import { registerSocialObservation023Tests } from "./suites/social-observation-023.test.mjs";
import { registerSocialConsequences024Tests } from "./suites/social-consequences-024.test.mjs";
import { registerSocialSingleEngine025Tests } from "./suites/social-single-engine-025.test.mjs";
import { registerSocialPolicyConvergence026Tests } from "./suites/social-policy-convergence-026.test.mjs";
import { registerSocialMediationConvergence027Tests } from "./suites/social-mediation-convergence-027.test.mjs";
import { registerSocialAuditConvergence028Tests } from "./suites/social-audit-convergence-028.test.mjs";
import { registerSocialReceiptConvergence029Tests } from "./suites/social-receipt-convergence-029.test.mjs";
import { registerCausalDisplayGate030Tests } from "./suites/causal-display-gate-030.test.mjs";
import { registerProportionalSocialMemory031Tests } from "./suites/proportional-social-memory-031.test.mjs";
import { registerAuditClaudeFixes032Tests } from "./suites/audit-claude-fixes-032.test.mjs";
import { registerSharedSkillStories033Tests } from "./suites/shared-skill-stories-033.test.mjs";
import { registerNeighborhoodWater034Tests } from "./suites/neighborhood-water-034.test.mjs";
import { registerCausalWater035Tests } from "./suites/causal-water-035.test.mjs";
import { registerMaterialConsequences036Tests } from "./suites/material-consequences-036.test.mjs";
import { registerMaterialSocialCrossings037Tests } from "./suites/material-social-crossings-037.test.mjs";
import { registerSubstances341Tests } from "./suites/audit-substances-341.test.mjs";
import { registerClandestineConfiscation347Tests } from "./suites/clandestine-confiscation-347.test.mjs";
import { registerMaterialSocialDecisions038Tests } from "./suites/material-social-decisions-038.test.mjs";
import { registerBiographicalCrossroads039Tests } from "./suites/biographical-crossroads-039.test.mjs";
import { registerPublicCommunity040Tests } from "./suites/public-community-life-040.test.mjs";
import { registerHumanLifeAndBestiary041Tests } from "./suites/human-life-and-bestiary-041.test.mjs";
import { registerWorldDiscoveries042Tests } from "./suites/world-discoveries-042.test.mjs";
import { registerHumanVoices044Tests } from "./suites/human-voices-044.test.mjs";
import { registerClaudeAuditConsolidation046Tests } from "./suites/claude-audit-consolidation-046.test.mjs";
import { registerYouthMemoryAndVoices047Tests } from "./suites/youth-memory-and-voices-047.test.mjs";
import { registerRelationalImprint048Tests } from "./suites/relational-imprint-048.test.mjs";
import { registerAdultRelationshipEcho049Tests } from "./suites/adult-relationship-echo-049.test.mjs";
import { registerNPCOpinions050Tests } from "./suites/npc-opinions-050.test.mjs";
import { registerTransitionPerformance051Tests } from "./suites/transition-performance-051.test.mjs";
import { registerQualityAssurance052Tests } from "./suites/quality-assurance-052.test.mjs";
import { registerNPCSocialLinkCompaction053Tests } from "./suites/npc-social-link-compaction-053.test.mjs";
import { registerNarrativeExperience054Tests } from "./suites/narrative-experience-054.test.mjs";
import { registerEventRetention055Tests } from "./suites/event-retention-055.test.mjs";
import { registerOngoingStories056Tests } from "./suites/ongoing-stories-056.test.mjs";
import { registerNPCSocialContinuity057Tests } from "./suites/npc-social-continuity-057.test.mjs";
import { registerAuditRepairs059Tests } from "./suites/audit-repairs-059.test.mjs";
import { registerResidentStoriesUnified060Tests } from "./suites/resident-stories-unified-060.test.mjs";
import { registerResidentGenerations061Tests } from "./suites/resident-generations-061.test.mjs";
import { registerResidentGenerations062Tests } from "./suites/resident-generations-062.test.mjs";
import { registerResidentStoryWitness063Tests } from "./suites/resident-story-witness-063.test.mjs";
import { registerOpenObjectivesHousingRacket064Tests } from "./suites/open-objectives-housing-racket-064.test.mjs";
import { registerGlobalAchievements065Tests } from "./suites/global-achievements-065.test.mjs";
import { registerSidebarMenu066Tests } from "./suites/sidebar-menu-066.test.mjs";
import { registerGlobalAchievements067Tests } from "./suites/global-achievements-067.test.mjs";
import { registerWaterSalesAchievements068Tests } from "./suites/water-sales-achievements-068.test.mjs";
import { registerUnderworldCareer069Tests } from "./suites/underworld-career-069.test.mjs";
import { registerUnderworldConsequences070Tests } from "./suites/underworld-consequences-070.test.mjs";
import { registerUnderworldEthos071Tests } from "./suites/underworld-ethos-071.test.mjs";
import { registerUnderworldRecruitment072Tests } from "./suites/underworld-recruitment-072.test.mjs";
import { registerUnderworldSociety073Tests } from "./suites/underworld-society-073.test.mjs";
import { registerUnderworldVenues074Tests } from "./suites/underworld-venues-074.test.mjs";
import { registerUnderworldGaming075Tests } from "./suites/underworld-gaming-management-075.test.mjs";
import { registerUnderworldGaming076Tests } from "./suites/underworld-gaming-supplies-076.test.mjs";
import { registerUnderworldGaming077Tests } from "./suites/underworld-gaming-society-077.test.mjs";
import { registerUnderworldInsectPit078Tests } from "./suites/underworld-insect-pit-078.test.mjs";
import { registerUnderworldInsectPitManagement079Tests } from "./suites/underworld-insect-pit-management-079.test.mjs";
import { registerUnderworldBranchesStreetFence080Tests } from "./suites/underworld-branches-street-fence-080.test.mjs";
import { registerUnderworldSuccession081Tests } from "./suites/underworld-succession-081.test.mjs";
import { registerUnderworldBusinessStreet082Tests } from "./suites/underworld-business-street-082.test.mjs";
import { registerSurvivalPolish083Tests } from "./suites/survival-polish-083.test.mjs";
import { registerInjuryCareVisibility315Tests } from "./suites/injury-care-visibility-315.test.mjs";
import { registerFeedbackAndLegacy316Tests } from "./suites/feedback-and-legacy-316.test.mjs";
import { registerActionResults320Tests } from "./suites/action-results-320.test.mjs";
import { registerActionResultFinal346Tests } from "./suites/action-result-final-346.test.mjs";
import { registerMedicalTariffs084Tests } from "./suites/medical-tariffs-084.test.mjs";
import { registerBalancePolish085Tests } from "./suites/balance-polish-085.test.mjs";
import { registerGamblingLuck086Tests } from "./suites/gambling-luck-086.test.mjs";
import { registerConsolidation087Tests } from "./suites/consolidation-087.test.mjs";
import { registerCivicCouncil088Tests } from "./suites/civic-council-088.test.mjs";
import { registerClaudeStabilization089Tests } from "./suites/claude-stabilization-089.test.mjs";
import { registerFinishingPass090Tests } from "./suites/finishing-pass-090.test.mjs";
import { registerReleaseFixes091Tests } from "./suites/release-fixes-091.test.mjs";
import { registerCouncilCrises093Tests } from "./suites/civic-crises-093.test.mjs";
import { registerCouncilSuccession094Tests } from "./suites/council-succession-094.test.mjs";
import { registerCouncilMandate095Tests } from "./suites/council-mandate-095.test.mjs";
import { registerCouncilLeadership096Tests } from "./suites/council-leadership-096.test.mjs";
import { registerCouncilDeepening097Tests } from "./suites/council-deepening-097.test.mjs";
import { registerCouncilAutonomy098Tests } from "./suites/council-autonomy-098.test.mjs";
import { registerCouncilPolitics099Tests } from "./suites/council-public-politics-099.test.mjs";
import { registerCouncilConcordance100Tests } from "./suites/council-concordance-100.test.mjs";
import { registerCouncilLegacies101Tests } from "./suites/council-legacies-101.test.mjs";
import { registerCouncilNarrative158Tests } from "./suites/council-narrative-158.test.mjs";
import { registerCouncilNarrative159Tests } from "./suites/council-narrative-159.test.mjs";
import { registerCouncilMemory160Tests } from "./suites/council-memory-narrative-160.test.mjs";
import { registerHotfix102Tests } from "./suites/hotfix-102.test.mjs";
import { registerMyceliumCirculation105Tests } from "./suites/mycelium-circulation-105.test.mjs";
import { registerMyceliumVoices106Tests } from "./suites/mycelium-voices-106.test.mjs";
import { registerArtistCareer107Tests } from "./suites/artist-career-107.test.mjs";
import { registerExpeditionArt108Tests } from "./suites/expedition-art-108.test.mjs";
import { registerMarketDiscovery109Tests } from "./suites/market-discovery-109.test.mjs";
import { registerMarketAssortment110Tests } from "./suites/market-assortment-110.test.mjs";
import { registerBenchmarkProfilesV2Tests } from "./suites/benchmark-profiles-v2-111.test.mjs";
import { registerBenchmarkMatrixV3Tests } from "./suites/benchmark-matrix-v3-112.test.mjs";
import { registerQualifiedBenchmarkHousingGuard113Tests } from "./suites/qualified-bench-housing-guard-113.test.mjs";
import { registerArtistTraining115Tests } from "./suites/artist-training-115.test.mjs";
import { registerArtistStudio116Tests } from "./suites/artist-studio-116.test.mjs";
import { registerArtistStudio117Tests } from "./suites/artist-studio-117.test.mjs";
import { registerArtistStudio122Tests } from "./suites/artist-studio-122.test.mjs";
import { registerRecoveryFixes134Tests } from "./suites/recovery-fixes-134.test.mjs";
import { registerArtistSupply123Tests } from "./suites/artist-supply-123.test.mjs";
import { registerUnlimitedSalvage130Tests } from "./suites/salvage-unlimited-130.test.mjs";
import { registerScavengeAccess138Tests } from "./suites/scavenge-access-138.test.mjs";
import { registerArtCollective139Tests } from "./suites/art-collective-139.test.mjs";
import { registerArtCollectiveFairness140Tests } from "./suites/art-collective-fairness-140.test.mjs";
import { registerArtStudioIncidents141Tests } from "./suites/art-studio-incidents-141.test.mjs";
import { registerExpeditionYardSalvage131Tests } from "./suites/expedition-yard-salvage-131.test.mjs";
import { registerChroniclesJunk132Tests } from "./suites/chronicles-junk-132.test.mjs";
import { registerMapFourSites133Tests } from "./suites/map-and-four-sites-133.test.mjs";
import { registerInspections124Tests } from "./suites/inspections-124.test.mjs";
import { registerInfirmaryInspections125Tests } from "./suites/infirmary-inspections-125.test.mjs";
import { registerArtistDemand118Tests } from "./suites/artist-demand-118.test.mjs";
import { registerWorkShiftContract114Tests } from "./suites/work-shift-contract-114.test.mjs";
import { registerBetaTelemetry121Tests } from "./suites/beta-telemetry-121.test.mjs";
import { registerClaudeFixes126Tests } from "./suites/audit-claude-fixes-126.test.mjs";

import { registerSpecialisedVoices045Tests } from "./suites/specialised-voices-045.test.mjs";
import { registerHumanDialogues043Tests } from "./suites/human-dialogues-043.test.mjs";
import { registerLanguagePacksTests } from "./suites/language-packs.test.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, "..");
const JAVASCRIPT = path.join(SRC, "javascript");
const PASSAGES = path.join(SRC, "passages");
const STYLES = path.join(SRC, "styles");
const tests = [];
const testAt = (order, name, fn) => tests.push({ order, name, fn });

function walk(directory, extension = null) {
    const result = [];
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const absolute = path.join(directory, entry.name);
        if (entry.isDirectory()) result.push(...walk(absolute, extension));
        else if (!extension || absolute.endsWith(extension)) result.push(absolute);
    }
    return result.sort();
}

function sourceText(directory, extension) {
    return walk(directory, extension).map(file => fs.readFileSync(file, "utf8")).join("\n");
}

const validation = loadAndValidateManifest();
const GAME_VERSION = validation.gameVersion;
const bundle = createBundle(validation, { developerTools: true });
const runtime = createRuntime(bundle);
const { setup, State, context } = runtime;

function reset(overrides = {}) {
    State.variables = baseVariables(setup, overrides);
    State.passage = "AutomatedTest";
    return State.variables;
}

let expeditionPopulationSnapshot = null;
function resetExpeditionWorld(overrides = {}) {
    if (!expeditionPopulationSnapshot) {
        reset({ npcPopulation: [] });
        expeditionPopulationSnapshot = JSON.parse(JSON.stringify(setup.NPC.ensurePopulation()));
    }
    return reset({
        npcPopulation: JSON.parse(JSON.stringify(expeditionPopulationSnapshot)),
        npcPopulationVersion: setup.NPC.VERSION,
        npcPopulationGenerated: true,
        ...overrides
    });
}

function setAbsoluteMinute(absolute, locationId = null) {
    const safe = Math.max(0, Math.floor(Number(absolute) || 0));
    const day = Math.floor(safe / 1440) + 1;
    const minuteOfDay = safe % 1440;
    setup.WorldState.setClock(day, Math.floor(minuteOfDay / 60), minuteOfDay % 60);
    if (locationId !== null && locationId !== undefined) setup.WorldState.setLocationId(locationId);
    return { day, minuteOfDay };
}

function flattenDom(node) {
    return [node, ...((node && node.children) || []).flatMap(flattenDom)];
}

function passageIndex() {
    const passages = new Map();
    const links = [];
    for (const file of walk(PASSAGES, ".twee")) {
        const text = fs.readFileSync(file, "utf8");
        const headerPattern = /^::\s*([^\[\n]+?)(?:\s*\[[^\]]*\])?\s*$/gm;
        let match;
        while ((match = headerPattern.exec(text))) {
            const name = match[1].trim();
            assert(!passages.has(name), `Duplicate passage: ${name}`);
            passages.set(name, file);
        }
        for (const pattern of [/\[\[[^\]|]+\|([^\]]+)\]\]/g, /\[\[([^\]]+?)->([^\]]+)\]\]/g]) {
            while ((match = pattern.exec(text))) links.push((match[2] || match[1]).trim());
        }
        const enginePattern = /Engine\.play\(\s*["']([^"']+)["']\s*\)/g;
        while ((match = enginePattern.exec(text))) links.push(match[1]);
    }
    return { passages, links };
}


const harness = {
    testAt, assert, fs, path, SRC, JAVASCRIPT, PASSAGES, STYLES,
    validation, bundle, runtime, setup, State, context, baseVariables, reset, resetExpeditionWorld,
    setAbsoluteMinute, flattenDom, passageIndex, walk, sourceText,
    summarizeSimulationResults, validateSimulationMortality, validateSimulationResult,
    GAME_VERSION, findDuplicateTranslationKeys, validateDynamicTranslationFamilies,
    loadAssetManifest, validateAssetManifestAgainstSources
};
registerCoreArchitectureTests(harness);
registerLearningCareersTests(harness);
registerContentSaveDebugTests(harness);
registerEconomyEventsNpcTests(harness);
registerCareersRecruitmentTests(harness);
registerExpeditionsTests(harness);
registerWorldSurvivalHousingTests(harness);
registerSocialCouncilTests(harness);
registerDrugsSimulationTests(harness);
registerLongStoryArcTests(harness);
registerRumourTests(harness);
registerSexWorkTests(harness);
registerBastionHopeTests(harness);
registerLivingStoryTests(harness);
registerChronicleTaskTests(harness);
registerScheduledMeetingsTests(harness);
registerEventLedgerTests(harness);
registerEventUnificationTests(harness);
registerSocialAftermathTests(harness);
registerSocialRipplesTests(harness);
registerAuditStability191Tests(harness);
registerAuditSurvival192Tests(harness);
registerAuditSurvivalCareers193Tests(harness);
registerAuditNarrative194Tests(harness);
registerAuditInvestigations195Tests(harness);
registerAuditSocialInvestigations196Tests(harness);
registerAuditDailyLife197Tests(harness);
registerAuditLanguage198Tests(harness);
registerAuditEditorial199Tests(harness);
registerAuditEntry200Tests(harness);
registerAuditSaveRights201Tests(harness);
registerAuditAudioProvenance202Tests(harness);
registerAuditAudioConfirmations203Tests(harness);
registerAuditCasino204Tests(harness);
registerAuditNPCPerformance205Tests(harness);
registerAuditNPCSerialization206Tests(harness);
registerAuditSavePersistence207Tests(harness);
registerAuditSavePersistence208Tests(harness);
registerAuditSavePersistence209Tests(harness);
registerAuditCounteraudit210Tests(harness);
registerAuditCounteraudit211Tests(harness);
registerAuditCounteraudit212Tests(harness);
registerAuditContextRNG213Tests(harness);
registerAuditEventMemory214Tests(harness);
registerAuditSurvival215Tests(harness);
registerAuditFinish216Tests(harness);
registerAuditLocalization217Tests(harness);
registerAuditPlatform218Tests(harness);
registerBooksLibrary219Tests(harness);
registerAuditSaveRecovery220Tests(harness);
registerNpcLifeHistory221Tests(harness);
registerNpcConsequenceChain222Tests(harness);
registerScapegoat223Tests(harness);
registerScapegoatAftereffects224Tests(harness);
registerNpcSocialAutonomy225Tests(harness);
registerNarrativeCasting226Tests(harness);
registerNpcPower227Tests(harness);
registerResidentEcho228Tests(harness);
registerNarrativeOpportunities229Tests(harness);
registerNarrativeBalance230Tests(harness);
registerStability231Tests(harness);
registerCausalInterventions232Tests(harness);
registerDailyVariety233Tests(harness);
registerHotfix234Tests(harness);
registerCausalContinuity235Tests(harness);
registerPolish236Tests(harness);
registerDestinies237Tests(harness);
registerRelease238Tests(harness);
registerStoryVoices239Tests(harness);
registerLivedReactions240Tests(harness);
registerVoicesPolish241Tests(harness);
registerDiscovery242Tests(harness);
registerStoryObjects243Tests(harness);
registerPublicSocialNotebook244Tests(harness);
registerPrivateConfidences245Tests(harness);
registerLivingConnections246Tests(harness);
registerDiscoveryConsolidation247Tests(harness);
registerBiographyCrossings248Tests(harness);
registerBiographyEpisodes249Tests(harness);
registerBurnerPopulation200Tests(harness);
registerDemographicStability002Tests(harness);
registerClaudeCorrections003Tests(harness);
registerThreePointVerification004Tests(harness);
registerAudit007Tests(harness);
registerAudit008Tests(harness);
registerYouthLives209Tests(harness);
registerBurnerQuotas210Tests(harness);
registerMentorTurnover211Tests(harness);
registerAudioUpdate012Tests(harness);
registerAudioExpansion013Tests(harness);
registerAudioExpansion014Tests(harness);
registerAudioLicense015Tests(harness);
registerAudioDynamic016Tests(harness);
registerNarrativeAftermath017Tests(harness);
registerTwoPerspectives018Tests(harness);
registerNarrativeDiscovery019Tests(harness);
registerWitnessTrails020Tests(harness);
registerSocialFabric021Tests(harness);
registerSocialUnification022Tests(harness);
registerSocialObservation023Tests(harness);
registerSocialConsequences024Tests(harness);
registerSocialSingleEngine025Tests(harness);
registerSocialPolicyConvergence026Tests(harness);
registerSocialMediationConvergence027Tests(harness);
registerSocialAuditConvergence028Tests(harness);
registerSocialReceiptConvergence029Tests(harness);
registerCausalDisplayGate030Tests(harness);
registerProportionalSocialMemory031Tests(harness);
registerAuditClaudeFixes032Tests(harness);
registerSharedSkillStories033Tests(harness);
registerNeighborhoodWater034Tests(harness);
registerCausalWater035Tests(harness);
registerMaterialConsequences036Tests(harness);
registerMaterialSocialCrossings037Tests(harness);
registerMaterialSocialDecisions038Tests(harness);
registerSubstances341Tests(harness);
registerClandestineConfiscation347Tests(harness);
registerBiographicalCrossroads039Tests(harness);
registerPublicCommunity040Tests(harness);
registerHumanLifeAndBestiary041Tests(harness);
registerWorldDiscoveries042Tests(harness);
registerHumanDialogues043Tests(harness);
registerHumanVoices044Tests(harness);
registerSpecialisedVoices045Tests(harness);
registerClaudeAuditConsolidation046Tests(harness);
registerYouthMemoryAndVoices047Tests(harness);
registerRelationalImprint048Tests(harness);
registerAdultRelationshipEcho049Tests(harness);
registerNPCOpinions050Tests(harness);
registerTransitionPerformance051Tests(harness);
registerQualityAssurance052Tests(harness);
registerNPCSocialLinkCompaction053Tests(harness);
registerNarrativeExperience054Tests(harness);
registerEventRetention055Tests(harness);
registerOngoingStories056Tests(harness);
registerNPCSocialContinuity057Tests(harness);
registerAuditRepairs059Tests(harness);
registerResidentStoriesUnified060Tests(harness);
registerResidentGenerations061Tests(harness);
registerResidentGenerations062Tests(harness);
registerResidentStoryWitness063Tests(harness);
registerOpenObjectivesHousingRacket064Tests(harness);
registerGlobalAchievements065Tests(harness);
registerSidebarMenu066Tests(harness);
registerGlobalAchievements067Tests(harness);
registerWaterSalesAchievements068Tests(harness);
registerUnderworldCareer069Tests(harness);
registerUnderworldConsequences070Tests(harness);
registerUnderworldEthos071Tests(harness);
registerUnderworldRecruitment072Tests(harness);
registerUnderworldSociety073Tests(harness);
registerUnderworldVenues074Tests(harness);
registerUnderworldGaming075Tests(harness);
registerUnderworldGaming076Tests(harness);
registerUnderworldGaming077Tests(harness);
registerUnderworldInsectPit078Tests(harness);
registerUnderworldInsectPitManagement079Tests(harness);
registerUnderworldBranchesStreetFence080Tests(harness);
registerUnderworldSuccession081Tests(harness);
registerUnderworldBusinessStreet082Tests(harness);
registerSurvivalPolish083Tests(harness);
registerInjuryCareVisibility315Tests(harness);
registerFeedbackAndLegacy316Tests(harness);
registerActionResults320Tests(harness);
registerActionResultFinal346Tests(harness);
registerMedicalTariffs084Tests(harness);
registerBalancePolish085Tests(harness);
registerGamblingLuck086Tests(harness);
registerConsolidation087Tests(harness);
registerCivicCouncil088Tests(harness);
registerClaudeStabilization089Tests(harness);
registerFinishingPass090Tests(harness);
registerReleaseFixes091Tests(harness);
registerCouncilCrises093Tests(harness);
registerCouncilSuccession094Tests(harness);
registerCouncilMandate095Tests(harness);
registerCouncilLeadership096Tests(harness);
registerCouncilDeepening097Tests(harness);
registerCouncilAutonomy098Tests(harness);
registerCouncilPolitics099Tests(harness);
registerCouncilConcordance100Tests(harness);
registerCouncilLegacies101Tests(harness);
registerCouncilNarrative158Tests(harness);
registerCouncilNarrative159Tests(harness);
registerCouncilMemory160Tests(harness);
registerHotfix102Tests(harness);
registerMyceliumCirculation105Tests(harness);
registerMyceliumVoices106Tests(harness);
registerArtistCareer107Tests(harness);
registerExpeditionArt108Tests(harness);
registerMarketDiscovery109Tests(harness);
registerMarketAssortment110Tests(harness);
registerBenchmarkProfilesV2Tests(harness);
registerBenchmarkMatrixV3Tests(harness);
registerQualifiedBenchmarkHousingGuard113Tests(harness);
registerArtistTraining115Tests(harness);
registerArtistStudio116Tests(harness);
registerArtistStudio117Tests(harness);
registerArtistStudio122Tests(harness);
registerArtistSupply123Tests(harness);
registerUnlimitedSalvage130Tests(harness);
registerScavengeAccess138Tests(harness);
registerArtCollective139Tests(harness);
registerArtCollectiveFairness140Tests(harness);
registerArtStudioIncidents141Tests(harness);
registerExpeditionYardSalvage131Tests(harness);
registerChroniclesJunk132Tests(harness);
registerMapFourSites133Tests(harness);
registerRecoveryFixes134Tests(harness);
registerInspections124Tests(harness);
registerInfirmaryInspections125Tests(harness);
registerArtistDemand118Tests(harness);
registerWorkShiftContract114Tests(harness);
registerBetaTelemetry121Tests(harness);
registerClaudeFixes126Tests(harness);
registerLanguagePacksTests(harness);
tests.sort((left, right) => left.order - right.order);

const filterText = String(process.env.TEST_FILTER || "").trim();
const filter = filterText ? new RegExp(filterText, "i") : null;
const filteredTests = filter ? tests.filter(entry => filter.test(entry.name)) : tests;
const shardCount = Math.max(0, Math.floor(Number(process.env.TEST_SHARD_COUNT) || 0));
const shardIndex = Math.max(0, Math.floor(Number(process.env.TEST_SHARD_INDEX) || 0));
const start = Math.max(0, Math.floor(Number(process.env.TEST_START) || 0));
const requestedLimit = Math.floor(Number(process.env.TEST_LIMIT) || 0);
let selectedTests;
if (shardCount > 0) {
    if (shardIndex >= shardCount) {
        console.error(`TEST_SHARD_INDEX must be between 0 and ${shardCount - 1}.`);
        process.exit(2);
    }
    selectedTests = filteredTests.filter((entry, index) => index % shardCount === shardIndex);
} else {
    selectedTests = requestedLimit > 0 ? filteredTests.slice(start, start + requestedLimit) : filteredTests.slice(start);
}
const shardSliceStart = Math.max(0, Math.floor(Number(process.env.TEST_SHARD_SLICE_START) || 0));
const shardSliceLimit = Math.max(0, Math.floor(Number(process.env.TEST_SHARD_SLICE_LIMIT) || 0));
if (shardSliceStart || shardSliceLimit) selectedTests = selectedTests.slice(shardSliceStart, shardSliceLimit ? shardSliceStart + shardSliceLimit : undefined);
if (selectedTests.length === 0) {
    console.error(`No tests selected${filter ? ` for TEST_FILTER=${filterText}` : ""}${shardCount > 0 ? ` for shard ${shardIndex}/${shardCount}` : ` from index ${start}`}.`);
    process.exit(2);
}

if (process.env.TEST_LIST_ONLY === "1") { selectedTests.forEach((entry, index) => console.log(`${index + 1}. ${entry.name}`)); process.exit(0); }

let failures = 0;
for (const entry of selectedTests) {
    try {
        // Errors in independent time hooks are intentionally non-fatal to
        // gameplay, but they cannot silently pass automated verification.
        setup.WorldTimeHooks?.consumeErrors?.();
        await entry.fn();
        const hookErrors = setup.WorldTimeHooks?.consumeErrors?.() || [];
        if (hookErrors.length) {
            throw new Error(`Unhandled time hooks: ${hookErrors.map(x => x.id + ": " + x.message).join(" | ")}`);
        }
        console.log(`PASS  ${entry.name}`);
    } catch (error) {
        failures += 1;
        console.error(`FAIL  ${entry.name}`);
        console.error(`      ${error.stack || error.message}`);
    } finally {
        setup.WorldTimeHooks?.consumeErrors?.();
    }
}
console.log(`\nTests: ${selectedTests.length - failures} passed, ${failures} failed, ${selectedTests.length} selected from ${tests.length} total${shardCount > 0 ? ` (shard ${shardIndex + 1}/${shardCount})` : ""}.`);
if (failures) process.exit(1);
/* Standalone deterministic runner: UI code exercised by tests may leave benign
   timers pending in the Node fixture. Assertions are complete once the summary
   above is emitted. */
process.exit(0);
