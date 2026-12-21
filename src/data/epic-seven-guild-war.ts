import { epicBuilds } from "./character-builds.ts";

export const guildWarFeedPath = "/api/v1/epicseven/guild-war.json";

export function epicSevenGuildWarFeed() {
  return {
    schemaVersion: 1,
    dataset: "epic-seven-guild-war-offense",
    publisher: "Project Avinoc",
    description: "Sourced Epic Seven Guild War attacks. These are observed matchups, not a tier list or a recommendation against other defenses.",
    guideIndexPath: "/epicseven/builds/",
    rosterRules: {
      heroesPerTeam: 3,
      teamsPerOpponent: 2,
      attacksPerWar: 3,
      noSharedHeroAcrossTeamsForOneOpponent: true,
      fallenHeroesUnavailableForLaterAttacks: true,
    },
    matchups: epicBuilds.flatMap(build => (build.uses ?? []).flatMap(entry => {
      if (!entry.guildWar) return [];
      const { id, attack, knownDefense, evidence } = entry.guildWar;
      return [{
        id,
        attack,
        defense: { heroes: knownDefense, complete: knownDefense.length === 3 },
        evidence: evidence.kind === "recorded_win"
          ? { kind: evidence.kind, wins: 1, losses: 0, reportDate: null }
          : evidence,
        sources: entry.source.map(({ label, url }) => ({ label, url })),
        guidePath: `/epicseven/builds/${build.slug}/`,
        guideReviewedOn: build.reviewed,
      }];
    })),
  };
}
