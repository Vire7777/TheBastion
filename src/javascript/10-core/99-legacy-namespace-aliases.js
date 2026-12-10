"use strict";

/*
 * SOUPIR: The Bastion
 * Former namespace names.
 *
 * Until v0.3.92 many systems were named after the version that added them
 * (setup.SocialFabric021, setup.Art107, ...). They now carry the name of what
 * they do. These aliases keep the old names working for code outside this
 * repository, console habits and any lookup by name in saved data. New code
 * uses the new names; the validator refuses new versioned namespaces.
 */
setup.LegacyNamespaceAliases = Object.freeze([
    ["Achievements065", "Achievements"],
    ["AdultRelationshipEcho049", "AdultRelationshipEcho"],
    ["Art107", "ArtCareer"],
    ["Art108", "ExpeditionArt"],
    ["Art123", "ArtSites"],
    ["ArtIncidents141", "ArtIncidents"],
    ["ArtStudio117", "ArtStudio"],
    ["BurnerPopulation200", "BurnerPopulation"],
    ["CommunityLife040", "CommunityLife"],
    ["CouncilAccountability097", "CouncilAccountability"],
    ["CouncilAutonomy098", "CouncilAutonomy"],
    ["CouncilCampaign097", "CouncilCampaign"],
    ["CouncilCivic088", "CouncilCivic"],
    ["CouncilConcordance100", "CouncilConcordance"],
    ["CouncilCrisis093", "CouncilCrisis"],
    ["CouncilDaily126", "CouncilDaily"],
    ["CouncilDiplomacy097", "CouncilDiplomacy"],
    ["CouncilHardship097", "CouncilHardship"],
    ["CouncilLeadership096", "CouncilLeadership"],
    ["CouncilLegacies101", "CouncilLegacies"],
    ["CouncilMandate095", "CouncilMandate"],
    ["CouncilPolitics099", "CouncilPolitics"],
    ["CouncilPresence126", "CouncilPresence"],
    ["CouncilSuccession094", "CouncilSuccession"],
    ["DebtNotebook244", "DebtNotebook"],
    ["DrugCirculation105", "DrugCirculation"],
    ["DrugSocialVoices106", "DrugSocialVoices"],
    ["ExpeditionTest349", "ExpeditionLab"],
    ["GamingLuck086", "GamingLuck"],
    ["GiftRumours039", "GiftRumours"],
    ["HavenEcology041", "HavenEcology"],
    ["HousingRacket064", "HousingRacket"],
    ["LivingConnections246", "LivingConnections"],
    ["NPCBiography248", "NPCBiographyCrossings"],
    ["NPCBiography249", "NPCBiographyEpisodes"],
    ["NPCOpinions050", "NPCOpinions"],
    ["NPCPrivate245", "NPCPrivate"],
    ["NPCStoryBridge247", "NPCStoryBridge"],
    ["NarrativeAftermath017", "NarrativeAftermath"],
    ["NarrativeDiscovery019", "NarrativeDiscovery"],
    ["PrivateLives041", "PrivateLives"],
    ["PublicAfterlife041", "PublicAfterlife"],
    ["PublicSocial244", "PublicSocial"],
    ["RelationshipImprint048", "RelationshipImprint"],
    ["ResidentGenerations061", "ResidentGenerations"],
    ["ResidentStories060", "ResidentStories"],
    ["SocialFabric021", "SocialFabric"],
    ["Substances039", "Substances"],
    ["TwoPerspectives018", "TwoPerspectives"],
    ["Underworld082", "UnderworldBusinessStreet"],
    ["UnderworldBranches080", "UnderworldBranches"],
    ["UnderworldCareer069", "UnderworldCareer"],
    ["UnderworldConsequences070", "UnderworldConsequences"],
    ["UnderworldEthos071", "UnderworldEthos"],
    ["UnderworldFence080", "UnderworldFence"],
    ["UnderworldGaming075", "GamingManagement"],
    ["UnderworldGaming076", "GamingSupplies"],
    ["UnderworldGaming077", "GamingSociety"],
    ["UnderworldInsectPit078", "UnderworldInsectPit"],
    ["UnderworldPitManagement079", "UnderworldPitManagement"],
    ["UnderworldRecruitment072", "UnderworldRecruitment"],
    ["UnderworldSociety073", "UnderworldSociety"],
    ["UnderworldStreet080", "UnderworldStreet"],
    ["UnderworldSuccession081", "UnderworldSuccession"],
    ["UnderworldVenues074", "UnderworldVenues"],
    ["WelcomeFeedback079", "WelcomeFeedback"],
    ["WitnessTrails020", "WitnessTrails"],
    ["WorldDiscoveries042", "WorldDiscoveries"],
    ["WorldDiscoveryVoices042", "WorldDiscoveryVoices"],
    ["YouthLives209", "YouthLives"]
]);
for (const [legacyName, currentName] of setup.LegacyNamespaceAliases) {
    if (setup[currentName] !== undefined && setup[legacyName] === undefined) setup[legacyName] = setup[currentName];
}
