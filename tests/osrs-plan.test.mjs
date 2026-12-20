import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { levelAt, xpAt, plan, skills, resolveLampSkill, restoreLampPreference } from "../src/lib/osrs-plan.mjs";
const { quests } = JSON.parse(readFileSync(new URL("../src/data/osrs-quests.json", import.meta.url), "utf8"));
const run = (selected, completed = [], xp = {}, preference = "Construction") => plan(quests, selected, completed, xp, preference);
test("OSRS level thresholds and exact boundary", () => {
  assert.equal(xpAt(10), 1154); assert.equal(xpAt(30), 13363);
  assert.equal(xpAt(99), 13034431); assert.equal(levelAt(1153), 9); assert.equal(levelAt(1154), 10);
});
test("Training first defers all quest rewards, even with eligible Construction lamps", () => {
  const result = run(["client", "tower"], [], {Construction: 100});
  assert.deepEqual(result.ordered.map(q=>q.id), ["x-marks","client","tower"]);
  assert.deepEqual(result.rows.find(r=>r.skill==="Construction"),
    {skill:"Construction",start:100,target:10,train:1054,reward:1000,lamp:1300,end:3454,provided:true});
});
test("Completed prerequisite adds neither a task nor XP", () => {
  const result = run(["client","x-marks"], ["x-marks"]);
  assert.deepEqual(result.ordered.map(q=>q.id), ["client"]);
  assert.equal(result.rows.find(r=>r.skill==="Construction").lamp, 1000);
});
test("Restricted lamp is not counted below its minimum", () => {
  assert.equal(run(["favour"],[],{Construction:13362}).unassigned.length,2);
  const result = run(["favour"],[],{Construction:13363});
  assert.equal(result.unassigned.length,0);
  assert.equal(result.rows.find(r=>r.skill==="Construction").lamp,20000);
});
test("Catalog skills and prerequisite references are valid and acyclic", () => {
  assert.equal(new Set(quests.map(q=>q.id)).size,quests.length);
  const visit = (q, path=[]) => {
    assert(!path.includes(q.id));
    for (const s of [...Object.keys(q.requirements),...Object.keys(q.rewards)]) assert(skills.includes(s));
    for (const id of q.prereqs) {
      const found=quests.find(p=>p.id===id); assert(found); visit(found,[...path,q.id]);
    }
  };
  quests.forEach(q=>visit(q));
});
test("Homepage example shows the actual planner arithmetic", () => {
  const row = run(["client","tower"],[],{Construction:100}).rows.find(r=>r.skill==="Construction");
  assert.equal(row.train,1054); assert.equal(row.reward+row.lamp,2300); assert.equal(levelAt(row.end),17);
});
test("Iron route counts early quest XP before later training", () => {
  const result=plan(quests,["knight","giants","crest"],[],{}, "Construction","as-needed");
  const row=result.rows.find(r=>r.skill==="Smithing");
  assert.equal(row.train,Math.max(0,xpAt(40)-12725-6000));
  assert.deepEqual(result.before.giants,[]);
  assert.equal(result.before.crest.find(r=>r.skill==="Smithing").level,40);
  assert.equal(run(["knight","giants","crest"]).rows.find(r=>r.skill==="Smithing").train,xpAt(40));
});
test("Automatic lamp destinations follow account mode; any manual choice wins", () => {
 assert.equal(resolveLampSkill("main","auto"),"Construction");
 assert.equal(resolveLampSkill("iron","auto"),"Herblore");
 assert.equal(resolveLampSkill("iron","Construction"),"Construction");
 assert.equal(resolveLampSkill("main","Herblore"),"Herblore");
 assert.equal(restoreLampPreference("Construction",undefined),"auto");
 assert.equal(restoreLampPreference("Construction",2),"Construction");
 assert.equal(restoreLampPreference("Prayer",undefined),"Prayer");
});
test("Herblore lamps are not claimed before Druidic Ritual is available", () => {
 const locked=run(["client"],[],{},"Herblore");
 assert.equal(locked.unassigned.length,3);
 assert.match(locked.unassigned[0].reason,/Druidic Ritual/);
 const unlocked=run(["druid","client"],[],{},"Herblore");
 assert.equal(unlocked.unassigned.length,0);
 const herblore=unlocked.rows.find(r=>r.skill==="Herblore");
 assert.equal(herblore.lamp,1300);
 assert.equal(herblore.end,1550);
 const alreadyUnlocked=run(["client"],[],{Herblore:250},"Herblore");
 assert.equal(alreadyUnlocked.rows.find(r=>r.skill==="Herblore").lamp,1300);
});
