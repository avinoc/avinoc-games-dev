import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { combatTypes, league, lenses, stageChoices, snapshots } from "../src/data/poe2-league-board.mjs";

test("league snapshots are dated, reverse ordered and link to their patch", () => {
  assert.equal(new Set(snapshots.map(s => s.id)).size, snapshots.length);
  assert.deepEqual(snapshots.map(s => s.id), snapshots.map(s => s.id).sort().reverse());
  for (const s of snapshots) {
    assert.ok(Number.isFinite(Date.parse(s.id)));
    assert.ok(Date.parse(s.id) >= Date.parse(league.launch) - 86400000);
    assert.match(s.patch, /^\d+\.\d+\.\d+/);
    assert.equal(new URL(s.patchSource).hostname, "pathofexile2.com");
    assert.equal(new Set(s.builds.map(b => b.id)).size, s.builds.length);
    for (const b of s.builds) {
      assert.ok(b.evidence && b.role && b.sources.length > 0);
      assert.ok(Date.parse(b.reviewed) <= Date.parse(s.id));
      assert.ok(b.sources.every(source => new URL(source.url).protocol === "https:"));
      if (b.market) {
        assert.ok(b.market.amount > 0 && b.market.basis);
        assert.ok(b.market.stages.every(stage=>stageChoices(s,stage).some(p=>p.build.id===b.id)));
        assert.equal(b.market.checked, s.id);
        assert.equal(new URL(b.market.url).hostname,"poe.ninja");
      }
    }
  }
});

test("each stage has exactly one sourced melee, ranged, magic and summoning pick", () => {
  for (const snapshot of snapshots) {
    for (const {id} of lenses.filter(({id})=>id!=="all")) {
      const picks=stageChoices(snapshot,id);
      assert.deepEqual(Object.keys(snapshot.stagePicks[id]).sort(),combatTypes.map(x=>x.id).sort());
      assert.deepEqual(picks.map(x=>x.type.id),["melee","ranged","magic","summoning"]);
      assert.equal(new Set(picks.map(x=>x.build.id)).size,4);
      assert.ok(picks.every(p=>p.step && p.caution && p.build.sources.length));
    }
  }
  assert.deepEqual(stageChoices(snapshots[0],"invalid"),[]);
});

test("PoE hub links to the board and the retired guide stays off the site", () => {
  const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../src/pages/poe2/index.astro"), /poe2\/league-board\//);
  assert.doesNotMatch(read("../src/pages/poe2/index.astro"), /#next-item/);
  assert.equal(existsSync(new URL("../src/pages/poe2/builds/plant-oracle/index.astro", import.meta.url)), false);
  for (const path of ["../src/pages/index.astro", "../src/pages/poe2/index.astro", "../src/data/tool-directory.ts", "../src/data/poe2-league-board.mjs"]) {
    assert.doesNotMatch(read(path), /plant-oracle\/#?|Upgrade Tracker/i);
  }
});

test("league board keeps internal checkpoint copy out of player-facing content", () => {
  const board = readFileSync(new URL("../src/pages/poe2/league-board/index.astro", import.meta.url), "utf8");
  assert.doesNotMatch(board, /board-notes|This checkpoint|snapshot\.change|Picks are editorial|head-to-head tests/);
  assert.match(board, /marketDate\.format/);
});

test("endgame qualifies only when both current-setup checks are documented", () => {
  const snapshot = snapshots[0], picks = stageChoices(snapshot, "endgame");
  assert.deepEqual(picks.filter(p=>p.both).map(p=>p.type.id), ["melee","ranged","magic","summoning"]);
  for (const pick of picks) {
    assert.ok(pick.proof?.juice || pick.proof?.pinnacle);
    for (const proof of Object.values(pick.proof)) {
      assert.ok(proof.text && new URL(proof.url).protocol === "https:");
    }
  }
  const ranged = picks.find(p=>p.type.id==="ranged");
  const summons = picks.find(p=>p.type.id==="summoning");
  assert.match(ranged.proof.juice.text, /200% Delirious T16/);
  assert.match(summons.proof.juice.text, /Wave 7 Simulacrum/);
  assert.match(summons.proof.pinnacle.text, /Raven Trickster/);
  assert.equal(stageChoices(snapshot,"reroll").find(x=>x.type.id==="magic").build.id,"plant-oracle");
});
