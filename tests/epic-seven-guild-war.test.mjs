import test from "node:test";
import assert from "node:assert/strict";
import { GET } from "../src/pages/api/v1/epicseven/guild-war.json.ts";
import { epicBuilds } from "../src/data/character-builds.ts";

test("Guild War v1 serves only sourced attacks from guide evidence", async () => {
  const response = GET();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /^application\/json/);
  const feed = await response.json();
  assert.equal(feed.schemaVersion, 1);
  assert.ok(feed.matchups.length >= 6);
  assert.equal(new Set(feed.matchups.map(m => m.id)).size, feed.matchups.length);
  const guideEvidence = epicBuilds.flatMap(b => b.uses.filter(u => u.guildWar));
  assert.deepEqual(feed.matchups.map(m => m.id), guideEvidence.map(u => u.guildWar.id));
  for (const [i, m] of feed.matchups.entries()) {
    assert.equal(new Set(m.attack).size, 3);
    assert.equal(new Set(m.defense.heroes).size, m.defense.complete ? 3 : 2);
    assert.ok(m.guidePath.startsWith("/epicseven/builds/"));
    assert.match(m.guideReviewedOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(m.sources.length > 0);
    assert.deepEqual(m.sources, guideEvidence[i].source);
    for (const s of m.sources) assert.equal(new URL(s.url).protocol, "https:");
    if (m.evidence.kind === "recorded_win") {
      assert.deepEqual([m.evidence.wins, m.evidence.losses, m.evidence.reportDate], [1, 0, null]);
      assert.ok(m.sources.some(s => /^\d+s$/.test(new URL(s.url).searchParams.get("t") ?? "")));
    } else {
      assert.equal(m.evidence.kind, "tracked_matchup");
      assert.match(m.evidence.reportDate, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(m.evidence.wins > 0 && Number.isInteger(m.evidence.losses) && m.evidence.losses >= 0);
      assert.ok(m.defense.complete);
    }
  }
});

test("Consumers can reject overlapping or unavailable heroes without guessing", async () => {
  const { matchups, rosterRules } = await GET().json();
  const nil = matchups.find(m => m.id === "nil-lisette-estelle-vs-aube-frieren-psyche");
  const cecilia = matchups.find(m => m.id === "cecilia-hecate-basar-vs-cecilia-lisette-rhianna");
  const yufine = matchups.find(m => m.id === "yufine-dark-corvus-lisette-vs-ras-rhianna-yulha");
  assert.ok(nil && cecilia && yufine);
  const validRoster = (a, b, unavailable = []) =>
    new Set([...a.attack, ...b.attack]).size === rosterRules.heroesPerTeam * rosterRules.teamsPerOpponent &&
    [...a.attack, ...b.attack].every(hero => !unavailable.includes(hero));
  assert.equal(validRoster(nil, yufine), false);
  assert.equal(validRoster(nil, cecilia), true);
  assert.equal(validRoster(nil, cecilia, ["Hecate"]), false);
  assert.equal(rosterRules.attacksPerWar, 3);
  assert.equal(matchups.find(m => m.id === "nil-mort-perfumer-byblis-vs-psyche-frieren").defense.complete, false);
});
