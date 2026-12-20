import assert from "node:assert/strict";
import test from "node:test";
import {plantGuide} from "../src/data/poe2-plant-oracle.mjs";
import {readAmount, normalizeTracker, nextUpgrade, paidTotal} from "../src/lib/poe2-upgrade-tracker.mjs";
const {stages}=plantGuide;
test("uses the first incomplete upgrade and leaves unknown costs blank",()=>{
 const s=normalizeTracker(null,stages);
 assert.equal(nextUpgrade(stages,s).stage.id,"staff-amulet");
 assert.equal(nextUpgrade(stages,s).goal,22);
 assert.equal(nextUpgrade(stages,s).remaining,null);
 s.bank=7;
 assert.equal(nextUpgrade(stages,s).remaining,15);
 s.entries["staff-amulet"].complete=true;
 assert.equal(nextUpgrade(stages,s).stage.id,"defences");
 assert.equal(nextUpgrade(stages,s).goal,null);
 assert.equal(nextUpgrade(stages,s).remaining,null);
 s.entries.defences.target=5;
 assert.equal(nextUpgrade(stages,s).remaining,0);
});
test("preserves real spend separately from budgets and rejects unsafe input",()=>{
 const s=normalizeTracker({bank:-1,craftAttempts:1.5,entries:{
  defences:{paid:0},prism:{target:5,paid:4}, "staff-amulet":{paid:22,complete:true},
 }},stages);
 assert.equal(s.bank,null);
 assert.equal(s.craftAttempts,null);
 assert.equal(paidTotal(s),26);
 assert.equal(s.entries.prism.target,5);
 assert.equal(readAmount(""),null);
 assert.equal(readAmount("0"),0);
 assert.equal(readAmount("Infinity"),null);
 assert.equal(readAmount("-3"),null);
 assert.ok(Object.values(s.entries).length===stages.length);
 for(const e of Object.values(s.entries))e.complete=true;
 assert.equal(nextUpgrade(stages,s),null);
});

test("clearing an example target stays cleared after reload",()=>{
 const tracker=normalizeTracker({entries:{"staff-amulet":{target:null}}},stages);
 assert.equal(tracker.entries["staff-amulet"].target,null);
 assert.equal(nextUpgrade(stages,tracker).goal,null);
});
