import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { league, lenses, rankBuilds, snapshots, tiers } from "../src/data/poe2-league-board.mjs";

test("league snapshots are dated, reverse ordered and link to their patch", () => {
  assert.equal(new Set(snapshots.map(s => s.id)).size, snapshots.length);
  assert.deepEqual(snapshots.map(s => s.id), snapshots.map(s => s.id).sort().reverse());
  for (const s of snapshots) {
    assert.ok(Number.isFinite(Date.parse(s.id)));
    assert.ok(Date.parse(s.id) >= Date.parse(league.launch) - 86400000);
    assert.match(s.patch, /^\d+\.\d+\.\d+/);
    assert.equal(new URL(s.patchSource).hostname, "pathofexile2.com");
    assert.equal(new Set(s.builds.map(b => b.id)).size, s.builds.length);
    assert.ok(s.builds.length >= 3);
    for (const b of s.builds) {
      assert.ok(b.evidence && b.cost && b.caveat && b.fit && b.sources.length > 0);
      assert.ok(Date.parse(b.reviewed) <= Date.parse(s.id));
      assert.ok(b.sources.every(source => new URL(source.url).protocol === "https:"));
      assert.ok(Object.values(b.lenses).every(t => t in tiers));
      if (b.market) {
        assert.ok(b.market.amount > 0 && b.market.basis);
        assert.equal(b.market.checked, s.id);
        assert.equal(new URL(b.market.url).hostname,"poe.ninja");
      }
    }
  }
});

test("each view has a valid editorial pick and sorts recommended ahead of watchlist", () => {
  for (const s of snapshots) for (const {id} of lenses) {
    const cards = rankBuilds(s, id);
    assert.ok(cards.some(c => c.id === s.picks[id].build));
    if (id !== "all") assert.equal(cards.find(c => c.id === s.picks[id].build).lenses[id], "pick");
    if (id !== "all") assert.deepEqual(cards.map(c => tiers[c.lenses[id]].order), cards.map(c => tiers[c.lenses[id]].order).sort((a,b) => a-b));
  }
  assert.equal(rankBuilds(snapshots[0]).length, 6);
  assert.equal(rankBuilds(snapshots[0], "invalid").length, 6);
});

test("PoE hub links to the board, while the next-item beta stays on dev", () => {
  const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../src/pages/poe2/index.astro"), /poe2\/league-board\//);
  assert.doesNotMatch(read("../src/pages/poe2/index.astro"), /#next-item/);
  assert.match(read("../src/pages/poe2/builds/plant-oracle/index.astro"), /GITHUB_REF_NAME === "dev"/);
});
