import test from "node:test";
import assert from "node:assert/strict";
import { deflateSync } from "node:zlib";
import { comparePobItems, nextItemGoal, parsePob2Code } from "../src/lib/poe2-next-item.mjs";

const item = body => ({ body });
const baseline = () => ({
  className: "Druid", ascendancy: "Oracle", level: 92, energyShield: 5500, life: 2000,
  plants: { Entangle: 21, "Thrashing Vines": 21 },
  resist: Object.fromEntries(["Fire", "Cold", "Lightning", "Chaos"].map(r => [r, { value: 75, cap: 75 }])),
  gear: {
    "Weapon 1": item("Rarity: RARE\nFixture Staff\n+4 to Level of all Physical Spell Skills"),
    Amulet: item("Rarity: RARE\nFixture Amulet\n+4 to Level of all Spell Skills"),
    "Jewel (socket 10)": item("Rarity: UNIQUE\nPrism of Belief\n+1 to Level of all Entangle Skills"),
    "Ring 1": item("Rarity: RARE\nFixture Ring A"), "Ring 2": item("Rarity: RARE\nFixture Ring B"),
  },
  skillLayout: [], context: "same build", mainGroup: "1", dps: ["FullDPS", 100],
});

test("elemental gaps beat damage, chaos and ES; names the net gain", () => {
  const build = baseline();
  build.resist.Fire.value = 63;
  build.resist.Cold = { value: 76, cap: 79 };
  build.resist.Chaos.value = 25;
  build.plants.Entangle = 20;
  const goal = nextItemGoal(build, "2", "late");
  assert.equal(goal.kind, "Elemental resists first");
  assert.match(goal.reason, /\+12% fire.*\+3% cold/);
});
test("damage precedes chaos, then ES; safeguards aren't a universal ES goal", () => {
  const build = baseline();
  build.resist.Chaos.value = 45;
  build.plants["Thrashing Vines"] = 20;
  const goal = nextItemGoal(build, 4, "late");
  assert.equal(goal.title, "Price a level 21 Thrashing Vines");
  assert.match(goal.budget, /Save 6 div/);
  build.plants["Thrashing Vines"] = 21;
  assert.equal(nextItemGoal(build, 10, "late").kind, "Chaos resistance");
  build.resist.Chaos.value = 75;
  assert.match(nextItemGoal(build, 10, "late").reason, /Aim for 6,000/);
  assert.equal(nextItemGoal(build, 1, "early").kind, "Compare before buying");
  build.ascendancy = "Other";
  assert.equal(nextItemGoal(build, 10, "late").kind, "Build not covered");
});
test("a baseline-capped build rejects a damage item or pair that uncaps it", () => {
  const before = baseline(), after = structuredClone(before);
  before.resist.Cold = { value: 80, cap: 80 };
  after.resist.Cold = { value: 75, cap: 75 };
  after.gear.Amulet = item("Rarity: RARE\nStronger Amulet");
  after.dps[1] = 115;
  let verdict = comparePobItems(before, after, "7", "2", "");
  assert.match(verdict.title, /Don’t buy/);
  assert.match(verdict.reason, /Cold 75% \/ 80%/);
  after.gear["Ring 1"] = item("Rarity: RARE\nCold Buffer");
  verdict = comparePobItems(before, after, "7", "2", "3");
  assert.match(verdict.title, /doesn’t cover/);
});
test("a compensating pair is one goal and uses both prices", () => {
  const before = baseline(), after = structuredClone(before);
  after.gear.Amulet = item("Rarity: RARE\nStronger Amulet");
  after.gear["Ring 1"] = item("Rarity: RARE\nCold Buffer");
  after.dps[1] = 115;
  assert.match(comparePobItems(before, after, 7, "4", "").title, /each changed item/);
  let verdict = comparePobItems(before, after, 7, "4", "4");
  assert.equal(verdict.kind, "Savings goal");
  assert.equal(verdict.total, 8);
  assert.match(verdict.rule, /Save 1 div more/);
  verdict = comparePobItems(before, after, 7, "4", "0");
  assert.equal(verdict.kind, "Fits budget");
  assert.match(verdict.reason, /\+15% PoB damage/);
  assert.deepEqual(verdict.swaps.map(x => x.slot), ["Amulet", "Ring 1"]);
});
test("pure resistance fix passes with no DPS gain, unlike an unchanged build or changed configuration", () => {
  const before = baseline(), after = structuredClone(before);
  before.resist.Fire.value = 63;
  assert.equal(comparePobItems(before, before, 7, 3, null).approved, false);
  after.gear["Ring 1"] = item("Rarity: RARE\nFire Buffer");
  assert.equal(comparePobItems(before, after, 7, 3, null).approved, true);
  after.context = "different config";
  assert.equal(comparePobItems(before, after, 7, 3, null).approved, false);
});
test("export import rejects links, incomplete codes, declarations and oversized expansion", async () => {
  const zip = value => deflateSync(value).toString("base64url");
  await assert.rejects(parsePob2Code("https://poe.ninja/profile/example"), /not a link/);
  await assert.rejects(parsePob2Code("abcdef"), /fresh PoB2 export/);
  await assert.rejects(parsePob2Code(zip("<!DOCTYPE test><test/>")), /unsupported XML/);
  await assert.rejects(parsePob2Code(zip("x".repeat(4 * 1024 * 1024 + 10))), /import limit/);
});
