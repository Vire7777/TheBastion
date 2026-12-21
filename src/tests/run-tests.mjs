#!/usr/bin/env node
import fs from "node:fs";
import { performance } from "node:perf_hooks";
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
import { registerPlayerReportedFixesTests } from "./suites/player-reported-fixes.test.mjs";
import { registerDrugPredationTests } from "./suites/drug-predation.test.mjs";
import { registerCityCrisesTests } from "./suites/city-crises.test.mjs";
import { registerEncyclopediaAchievementsTests } from "./suites/encyclopedia-achievements.test.mjs";
import { registerBastionHopeTests } from "./suites/bastion-hope.test.mjs";

import { registerLivingStoryTests } from "./suites/living-stories.test.mjs";
import { registerChronicleTaskTests } from "./suites/chronicle-tasks.test.mjs";
import { registerScheduledMeetingsTests } from "./suites/scheduled-meetings.test.mjs";
import { registerEventLedgerTests } from "./suites/event-ledger.test.mjs";
import { registerEventUnificationTests } from "./suites/event-unification.test.mjs";
import { registerSocialAftermathTests } from "./suites/social-aftermath.test.mjs";
import { registerSocialRipplesTests } from "./suites/social-ripples.test.mjs";
import { registerAuditStability191Tests } from "./suites/audit-stability.test.mjs";
import { registerAuditSurvival192Tests } from "./suites/audit-survival-security-overload.test.mjs";
import { registerAuditSurvivalCareers193Tests } from "./suites/audit-survival-careers.test.mjs";
import { registerAuditNarrative194Tests } from "./suites/audit-narrative.test.mjs";
import { registerAuditInvestigations195Tests } from "./suites/audit-investigations.test.mjs";
import { registerAuditSocialInvestigations196Tests } from "./suites/audit-social-investigations.test.mjs";
import { registerAuditDailyLife197Tests } from "./suites/audit-daily-life.test.mjs";
import { registerAuditLanguage198Tests } from "./suites/audit-language.test.mjs";
import { registerAuditEditorial199Tests } from "./suites/audit-editorial.test.mjs";
import { registerAuditEntry200Tests } from "./suites/audit-entry.test.mjs";
import { registerAuditSaveRights201Tests } from "./suites/audit-save-rights.test.mjs";
import { registerAuditAudioProvenance202Tests } from "./suites/audit-audio-provenance.test.mjs";
import { registerAuditAudioConfirmations203Tests } from "./suites/audit-audio-confirmations.test.mjs";
import { registerAuditCasino204Tests } from "./suites/audit-casino.test.mjs";
import { registerAuditNPCPerformance205Tests } from "./suites/audit-npc-performance.test.mjs";
import { registerAuditNPCSerialization206Tests } from "./suites/audit-npc-serialization.test.mjs";
import { registerAuditSavePersistence207Tests } from "./suites/audit-save-persistence-snapshots.test.mjs";
import { registerAuditSavePersistence208Tests } from "./suites/audit-save-persistence-namespaces.test.mjs";
import { registerAuditSavePersistence209Tests } from "./suites/audit-save-persistence-cleanup.test.mjs";
import { registerAuditCounteraudit210Tests } from "./suites/audit-counteraudit-storage-quarantine.test.mjs";
import { registerAuditCounteraudit211Tests } from "./suites/audit-counteraudit-age-gate.test.mjs";
import { registerAuditCounteraudit212Tests } from "./suites/audit-counteraudit-modal-killer.test.mjs";
import { registerAuditContextRNG213Tests } from "./suites/audit-context-rng.test.mjs";
import { registerAuditEventMemory214Tests } from "./suites/audit-event-memory.test.mjs";
import { registerAuditSurvival215Tests } from "./suites/audit-survival-skills-naps.test.mjs";
import { registerAuditFinish216Tests } from "./suites/audit-finish.test.mjs";
import { registerAuditLocalization217Tests } from "./suites/audit-localization.test.mjs";
import { registerAuditPlatform218Tests } from "./suites/audit-platform.test.mjs";
import { registerBooksLibrary219Tests } from "./suites/books-library.test.mjs";
import { registerAuditSaveRecovery220Tests } from "./suites/audit-save-recovery.test.mjs";
import { registerNpcLifeHistory221Tests } from "./suites/npc-life-history.test.mjs";
import { registerNpcPortraitTests } from "./suites/npc-portraits.test.mjs";
import { registerNpcConsequenceChain222Tests } from "./suites/npc-consequence-chain.test.mjs";
import { registerScapegoat223Tests } from "./suites/scapegoat.test.mjs";
import { registerScapegoatAftereffects224Tests } from "./suites/scapegoat-aftereffects.test.mjs";
import { registerNpcSocialAutonomy225Tests } from "./suites/npc-social-autonomy.test.mjs";
import { registerNarrativeCasting226Tests } from "./suites/narrative-casting.test.mjs";
import { registerNpcPower227Tests } from "./suites/npc-power.test.mjs";
import { registerResidentEcho228Tests } from "./suites/resident-echoes.test.mjs";
import { registerNarrativeOpportunities229Tests } from "./suites/narrative-opportunities.test.mjs";
import { registerNarrativeBalance230Tests } from "./suites/narrative-balance.test.mjs";
import { registerStability231Tests } from "./suites/stability.test.mjs";
import { registerCausalInterventions232Tests } from "./suites/causal-interventions.test.mjs";
import { registerDailyVariety233Tests } from "./suites/daily-variety.test.mjs";
import { registerHotfix234Tests } from "./suites/hotfix-locked-scenes.test.mjs";
import { registerCausalContinuity235Tests } from "./suites/causal-continuity.test.mjs";
import { registerPolish236Tests } from "./suites/polish.test.mjs";
import { registerDestinies237Tests } from "./suites/destinies.test.mjs";
import { registerRelease238Tests } from "./suites/release.test.mjs";
import { registerStoryVoices239Tests } from "./suites/story-voices.test.mjs";
import { registerLivedReactions240Tests } from "./suites/lived-reactions.test.mjs";
import { registerVoicesPolish241Tests } from "./suites/voices-polish.test.mjs";
import { registerDiscovery242Tests } from "./suites/discovery.test.mjs";
import { registerStoryObjects243Tests } from "./suites/story-objects.test.mjs";
import { registerPublicSocialNotebook244Tests } from "./suites/public-social-notebook.test.mjs";
import { registerPrivateConfidences245Tests } from "./suites/private-confidences.test.mjs";
import { registerLivingConnections246Tests } from "./suites/living-connections.test.mjs";
import { registerDiscoveryConsolidation247Tests } from "./suites/discovery-consolidation.test.mjs";
import { registerBiographyCrossings248Tests } from "./suites/biography-crossings.test.mjs";
import { registerBiographyEpisodes249Tests } from "./suites/biography-episodes.test.mjs";
import { registerBurnerPopulation200Tests } from "./suites/burner-population.test.mjs";
import { registerDemographicStability002Tests } from "./suites/demographic-stability.test.mjs";
import { registerClaudeCorrections003Tests } from "./suites/claude-corrections.test.mjs";
import { registerThreePointVerification004Tests } from "./suites/verification-three.test.mjs";
import { registerAudit007Tests } from "./suites/audit-families-grief.test.mjs";
import { registerAudit008Tests } from "./suites/audit-convoy-manifest.test.mjs";
import { registerYouthLives209Tests } from "./suites/youth-lives.test.mjs";
import { registerBurnerQuotas210Tests } from "./suites/burner-quotas.test.mjs";
import { registerMentorTurnover211Tests } from "./suites/mentor-turnover.test.mjs";
import { registerAudioUpdate012Tests } from "./suites/audio-update.test.mjs";
import { registerAudioExpansion013Tests } from "./suites/audio-expansion-recordings.test.mjs";
import { registerAudioExpansion014Tests } from "./suites/audio-expansion-freesound.test.mjs";
import { registerAudioLicense015Tests } from "./suites/audio-license.test.mjs";
import { registerAudioDynamic016Tests } from "./suites/audio-dynamic.test.mjs";
import { registerNarrativeAftermath017Tests } from "./suites/narrative-aftermath.test.mjs";
import { registerTwoPerspectives018Tests } from "./suites/two-perspectives.test.mjs";
import { registerNarrativeDiscovery019Tests } from "./suites/narrative-discovery.test.mjs";
import { registerWitnessTrails020Tests } from "./suites/witness-trails.test.mjs";
import { registerSocialFabric021Tests } from "./suites/social-fabric.test.mjs";
import { registerSocialUnification022Tests } from "./suites/social-unification.test.mjs";
import { registerSocialObservation023Tests } from "./suites/social-observation.test.mjs";
import { registerSocialConsequences024Tests } from "./suites/social-consequences.test.mjs";
import { registerSocialSingleEngine025Tests } from "./suites/social-single-engine.test.mjs";
import { registerSocialPolicyConvergence026Tests } from "./suites/social-policy-convergence.test.mjs";
import { registerSocialMediationConvergence027Tests } from "./suites/social-mediation-convergence.test.mjs";
import { registerSocialAuditConvergence028Tests } from "./suites/social-audit-convergence.test.mjs";
import { registerSocialReceiptConvergence029Tests } from "./suites/social-receipt-convergence.test.mjs";
import { registerCausalDisplayGate030Tests } from "./suites/causal-display-gate.test.mjs";
import { registerProportionalSocialMemory031Tests } from "./suites/proportional-social-memory.test.mjs";
import { registerAuditClaudeFixes032Tests } from "./suites/audit-claude-fixes-i18n.test.mjs";
import { registerSharedSkillStories033Tests } from "./suites/shared-skill-stories.test.mjs";
import { registerNeighborhoodWater034Tests } from "./suites/neighborhood-water.test.mjs";
import { registerCausalWater035Tests } from "./suites/causal-water.test.mjs";
import { registerMaterialConsequences036Tests } from "./suites/material-consequences.test.mjs";
import { registerMaterialSocialCrossings037Tests } from "./suites/material-social-crossings.test.mjs";
import { registerSubstances341Tests } from "./suites/audit-substances.test.mjs";
import { registerClandestineConfiscation347Tests } from "./suites/clandestine-confiscation.test.mjs";
import { registerMaterialSocialDecisions038Tests } from "./suites/material-social-decisions.test.mjs";
import { registerBiographicalCrossroads039Tests } from "./suites/biographical-crossroads.test.mjs";
import { registerPublicCommunity040Tests } from "./suites/public-community-life.test.mjs";
import { registerHumanLifeAndBestiary041Tests } from "./suites/human-life-and-bestiary.test.mjs";
import { registerWorldDiscoveries042Tests } from "./suites/world-discoveries.test.mjs";
import { registerHumanVoices044Tests } from "./suites/human-voices.test.mjs";
import { registerClaudeAuditConsolidation046Tests } from "./suites/claude-audit-consolidation.test.mjs";
import { registerYouthMemoryAndVoices047Tests } from "./suites/youth-memory-and-voices.test.mjs";
import { registerRelationalImprint048Tests } from "./suites/relational-imprint.test.mjs";
import { registerAdultRelationshipEcho049Tests } from "./suites/adult-relationship-echo.test.mjs";
import { registerNPCOpinions050Tests } from "./suites/npc-opinions.test.mjs";
import { registerTransitionPerformance051Tests } from "./suites/transition-performance.test.mjs";
import { registerQualityAssurance052Tests } from "./suites/quality-assurance.test.mjs";
import { registerNPCSocialLinkCompaction053Tests } from "./suites/npc-social-link-compaction.test.mjs";
import { registerNarrativeExperience054Tests } from "./suites/narrative-experience.test.mjs";
import { registerEventRetention055Tests } from "./suites/event-retention.test.mjs";
import { registerOngoingStories056Tests } from "./suites/ongoing-stories.test.mjs";
import { registerNPCSocialContinuity057Tests } from "./suites/npc-social-continuity.test.mjs";
import { registerAuditRepairs059Tests } from "./suites/audit-repairs.test.mjs";
import { registerResidentStoriesUnified060Tests } from "./suites/resident-stories-unified.test.mjs";
import { registerResidentGenerations061Tests } from "./suites/resident-generations-registry.test.mjs";
import { registerResidentGenerations062Tests } from "./suites/resident-generations-observers.test.mjs";
import { registerResidentStoryWitness063Tests } from "./suites/resident-story-witness.test.mjs";
import { registerOpenObjectivesHousingRacket064Tests } from "./suites/open-objectives-housing-racket.test.mjs";
import { registerGlobalAchievements065Tests } from "./suites/global-achievements-catalogue.test.mjs";
import { registerSidebarMenu066Tests } from "./suites/sidebar-menu.test.mjs";
import { registerGlobalAchievements067Tests } from "./suites/global-achievements-upgrade.test.mjs";
import { registerWaterSalesAchievements068Tests } from "./suites/water-sales-achievements.test.mjs";
import { registerUnderworldCareer069Tests } from "./suites/underworld-career.test.mjs";
import { registerUnderworldConsequences070Tests } from "./suites/underworld-consequences.test.mjs";
import { registerUnderworldEthos071Tests } from "./suites/underworld-ethos.test.mjs";
import { registerUnderworldRecruitment072Tests } from "./suites/underworld-recruitment.test.mjs";
import { registerUnderworldSociety073Tests } from "./suites/underworld-society.test.mjs";
import { registerUnderworldVenues074Tests } from "./suites/underworld-venues.test.mjs";
import { registerUnderworldGaming075Tests } from "./suites/underworld-gaming-management.test.mjs";
import { registerUnderworldGaming076Tests } from "./suites/underworld-gaming-supplies.test.mjs";
import { registerUnderworldGaming077Tests } from "./suites/underworld-gaming-society.test.mjs";
import { registerUnderworldInsectPit078Tests } from "./suites/underworld-insect-pit.test.mjs";
import { registerUnderworldInsectPitManagement079Tests } from "./suites/underworld-insect-pit-management.test.mjs";
import { registerUnderworldBranchesStreetFence080Tests } from "./suites/underworld-branches-street-fence.test.mjs";
import { registerUnderworldSuccession081Tests } from "./suites/underworld-succession.test.mjs";
import { registerUnderworldBusinessStreet082Tests } from "./suites/underworld-business-street.test.mjs";
import { registerSurvivalPolish083Tests } from "./suites/survival-polish.test.mjs";
import { registerInjuryCareVisibility315Tests } from "./suites/injury-care-visibility.test.mjs";
import { registerFeedbackAndLegacy316Tests } from "./suites/feedback-and-legacy.test.mjs";
import { registerActionResults320Tests } from "./suites/action-results.test.mjs";
import { registerActionResultFinal346Tests } from "./suites/action-result-final.test.mjs";
import { registerMedicalTariffs084Tests } from "./suites/medical-tariffs.test.mjs";
import { registerBalancePolish085Tests } from "./suites/balance-polish.test.mjs";
import { registerGamblingLuck086Tests } from "./suites/gambling-luck.test.mjs";
import { registerConsolidation087Tests } from "./suites/consolidation.test.mjs";
import { registerCivicCouncil088Tests } from "./suites/civic-council.test.mjs";
import { registerClaudeStabilization089Tests } from "./suites/claude-stabilization.test.mjs";
import { registerFinishingPass090Tests } from "./suites/finishing-pass.test.mjs";
import { registerReleaseFixes091Tests } from "./suites/release-fixes.test.mjs";
import { registerCouncilCrises093Tests } from "./suites/civic-crises.test.mjs";
import { registerCouncilSuccession094Tests } from "./suites/council-succession.test.mjs";
import { registerCouncilMandate095Tests } from "./suites/council-mandate.test.mjs";
import { registerCouncilLeadership096Tests } from "./suites/council-leadership.test.mjs";
import { registerCouncilDeepening097Tests } from "./suites/council-deepening.test.mjs";
import { registerCouncilAutonomy098Tests } from "./suites/council-autonomy.test.mjs";
import { registerCouncilPolitics099Tests } from "./suites/council-public-politics.test.mjs";
import { registerCouncilConcordance100Tests } from "./suites/council-concordance.test.mjs";
import { registerCouncilLegacies101Tests } from "./suites/council-legacies.test.mjs";
import { registerCouncilNarrative158Tests } from "./suites/council-narrative-texts.test.mjs";
import { registerCouncilNarrative159Tests } from "./suites/council-narrative-echoes.test.mjs";
import { registerCouncilMemory160Tests } from "./suites/council-memory-narrative.test.mjs";
import { registerHotfix102Tests } from "./suites/hotfix-gang-boss.test.mjs";
import { registerMyceliumCirculation105Tests } from "./suites/mycelium-circulation.test.mjs";
import { registerMyceliumVoices106Tests } from "./suites/mycelium-voices.test.mjs";
import { registerArtistCareer107Tests } from "./suites/artist-career.test.mjs";
import { registerExpeditionArt108Tests } from "./suites/expedition-art.test.mjs";
import { registerMarketDiscovery109Tests } from "./suites/market-discovery.test.mjs";
import { registerMarketAssortment110Tests } from "./suites/market-assortment.test.mjs";
import { registerBenchmarkProfilesV2Tests } from "./suites/benchmark-profiles-v2.test.mjs";
import { registerBenchmarkMatrixV3Tests } from "./suites/benchmark-matrix-v3.test.mjs";
import { registerQualifiedBenchmarkHousingGuard113Tests } from "./suites/qualified-bench-housing-guard.test.mjs";
import { registerArtistTraining115Tests } from "./suites/artist-training.test.mjs";
import { registerArtistStudio116Tests } from "./suites/artist-studio-discovery.test.mjs";
import { registerArtistStudio117Tests } from "./suites/artist-studio-recipes.test.mjs";
import { registerArtistStudio122Tests } from "./suites/artist-studio-residents.test.mjs";
import { registerRecoveryFixes134Tests } from "./suites/recovery-fixes.test.mjs";
import { registerArtistSupply123Tests } from "./suites/artist-supply.test.mjs";
import { registerUnlimitedSalvage130Tests } from "./suites/salvage-unlimited.test.mjs";
import { registerScavengeAccess138Tests } from "./suites/scavenge-access.test.mjs";
import { registerArtCollective139Tests } from "./suites/art-collective.test.mjs";
import { registerArtCollectiveFairness140Tests } from "./suites/art-collective-fairness.test.mjs";
import { registerArtStudioIncidents141Tests } from "./suites/art-studio-incidents.test.mjs";
import { registerExpeditionYardSalvage131Tests } from "./suites/expedition-yard-salvage.test.mjs";
import { registerChroniclesJunk132Tests } from "./suites/chronicles-junk.test.mjs";
import { registerMapFourSites133Tests } from "./suites/map-and-four-sites.test.mjs";
import { registerInspections124Tests } from "./suites/inspections.test.mjs";
import { registerInfirmaryInspections125Tests } from "./suites/infirmary-inspections.test.mjs";
import { registerArtistDemand118Tests } from "./suites/artist-demand.test.mjs";
import { registerWorkShiftContract114Tests } from "./suites/work-shift-contract.test.mjs";
import { registerBetaTelemetry121Tests } from "./suites/beta-telemetry.test.mjs";
import { registerClaudeFixes126Tests } from "./suites/audit-claude-fixes-journal-economy.test.mjs";

import { registerSpecialisedVoices045Tests } from "./suites/specialised-voices.test.mjs";
import { registerHumanDialogues043Tests } from "./suites/human-dialogues.test.mjs";
import { registerLanguagePacksTests } from "./suites/language-packs.test.mjs";
import { registerWorkshopOrdersTests, registerListTextKeysTests } from "./suites/workshop-orders.test.mjs";
import { registerWorldMemoryTests } from "./suites/world-memory.test.mjs";
import { registerExpeditionCrewActsTests } from "./suites/expedition-crew-acts.test.mjs";
import { registerCareerViabilityTests } from "./suites/career-viability.test.mjs";
import { registerCouncilWitnessesTests } from "./suites/council-witnesses.test.mjs";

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
registerPlayerReportedFixesTests(harness);
registerDrugPredationTests(harness);
registerCityCrisesTests(harness);
registerEncyclopediaAchievementsTests(harness);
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
registerNpcPortraitTests(harness);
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
registerWorkshopOrdersTests(harness);
registerWorldMemoryTests(harness);
registerExpeditionCrewActsTests(harness);
registerListTextKeysTests(harness);
registerCareerViabilityTests(harness);
registerCouncilWitnessesTests(harness);
tests.sort((left, right) => left.order - right.order);

const filterText = String(process.env.TEST_FILTER || "").trim();
const filter = filterText ? new RegExp(filterText, "i") : null;
/* TEST_PROFILE=fast leaves out the long simulations listed in slow-tests.json
 * (regenerate it with run-tests-parallel.mjs --record-timings). */
const profile = String(process.env.TEST_PROFILE || "full").trim();
const slowNames = profile === "fast"
    ? new Set(JSON.parse(fs.readFileSync(path.join(HERE, "slow-tests.json"), "utf8")).tests.map(entry => entry.name))
    : new Set();
const filteredTests = tests.filter(entry => (!filter || filter.test(entry.name)) && !slowNames.has(entry.name));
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
const timingsOut = String(process.env.TEST_TIMINGS_OUT || "").trim();
const timings = [];
let testStarted = 0;
for (const entry of selectedTests) {
    try {
        // Errors in independent time hooks are intentionally non-fatal to
        // gameplay, but they cannot silently pass automated verification.
        setup.WorldTimeHooks?.consumeErrors?.();
        testStarted = performance.now();
        await entry.fn();
        const hookErrors = setup.WorldTimeHooks?.consumeErrors?.() || [];
        if (hookErrors.length) {
            throw new Error(`Unhandled time hooks: ${hookErrors.map(x => x.id + ": " + x.message).join(" | ")}`);
        }
        console.log(`PASS  ${entry.name}`);
        if (timingsOut) timings.push({ name: entry.name, ms: Math.round(performance.now() - testStarted) });
    } catch (error) {
        failures += 1;
        console.error(`FAIL  ${entry.name}`);
        console.error(`      ${error.stack || error.message}`);
    } finally {
        setup.WorldTimeHooks?.consumeErrors?.();
    }
}
console.log(`\nTests: ${selectedTests.length - failures} passed, ${failures} failed, ${selectedTests.length} selected from ${tests.length} total${shardCount > 0 ? ` (shard ${shardIndex + 1}/${shardCount})` : ""}.`);
if (timingsOut) fs.writeFileSync(timingsOut, JSON.stringify(timings) + "\n");
if (failures) process.exit(1);
/* Standalone deterministic runner: UI code exercised by tests may leave benign
   timers pending in the Node fixture. Assertions are complete once the summary
   above is emitted. */
process.exit(0);
