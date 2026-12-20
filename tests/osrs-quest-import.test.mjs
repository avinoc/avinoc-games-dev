import test from "node:test";
import assert from "node:assert/strict";
import { readQuestExport, importedQuestIds, MAX_QUEST_FILE } from "../src/lib/osrs-quest-import.mjs";
import { plan } from "../src/lib/osrs-plan.mjs";
import { readFileSync } from "node:fs";
const quests=JSON.parse(readFileSync(new URL("../src/data/osrs-quests.json",import.meta.url),"utf8")).quests;
const data={schemaVersion:"1.0.0",exportVersion:"1.0.0",timestampIso:"2026-12-20T13:00:00Z",rsn:"Sample Main",quests:{entries:[
  {id:"THE_KNIGHTS_SWORD",name:"The Knight's Sword",state:"FINISHED"},
  {id:"DRUIDIC_RITUAL",name:"Druidic Ritual",state:"FINISHED"},
  {id:"THE_DIG_SITE",name:"The Dig Site",state:"IN_PROGRESS"},
  {id:"BONE_VOYAGE",name:"Bone Voyage",state:"NOT_STARTED"},
  {id:"COOKS_ASSISTANT",name:"Cook's Assistant",state:"FINISHED"},
]}};
test("matches completed only, normalizing game punctuation, ignores unlisted quests",()=>{
 const parsed=readQuestExport(JSON.stringify(data),"sample_main");
 assert.equal(parsed.reportedCount,3);
 assert.deepEqual(importedQuestIds(parsed,quests),["knight","druid"]);
});
test("imported prerequisites bypass planning and don't award XP again",()=>{
 const parsed=readQuestExport(JSON.stringify(data));
 const result=plan(quests,["knight","bone"],importedQuestIds(parsed,quests),{},"Herblore");
 assert.deepEqual(result.ordered.map(q=>q.id),["dig","bone"]);
});
test("mismatched player, malformed data, duplicate entries and oversized files are rejected",()=>{
 assert.throws(()=>readQuestExport(JSON.stringify(data),"Other Player"),/not Other Player/);
 assert.throws(()=>readQuestExport("{bad"),/not valid JSON/);
 assert.throws(()=>readQuestExport("{}"),/Quest State Exporter/);
 assert.throws(()=>readQuestExport(" ".repeat(MAX_QUEST_FILE+1)),/too large/);
 const duplicate=structuredClone(data);duplicate.quests.entries.push(duplicate.quests.entries[0]);
 assert.throws(()=>readQuestExport(JSON.stringify(duplicate)),/duplicate/);
});
test("manual status override does not remove other synced quests",()=>{
 const parsed=readQuestExport(JSON.stringify(data));
 parsed.ignored=["knight"];
 assert.deepEqual(importedQuestIds(parsed,quests),["druid"]);
});

test("full imports preserve in-progress and not-started states beyond the planner",async()=>{
 const {questProgress}=await import("../src/lib/osrs-quest-import.mjs");
 const parsed=readQuestExport(JSON.stringify(data));
 const result=questProgress(parsed);
 assert.equal(result.full,true);
 assert.equal(result.completed,3);
 assert.equal(result.rows.length,5);
 assert.equal(result.rows.find(q=>q.name==="The Dig Site").state,"IN_PROGRESS");
 assert.equal(result.rows.find(q=>q.name==="Bone Voyage").state,"NOT_STARTED");
 assert.equal(result.rows.find(q=>q.name==="Cook's Assistant").state,"FINISHED");
});
test("existing saved imports display their completed names without inventing remaining quests",async()=>{
 const {questProgress}=await import("../src/lib/osrs-quest-import.mjs");
 const saved={finished:["cooks assistant","druidic ritual"],reportedCount:2};
 const result=questProgress(saved);
 assert.equal(result.full,false);
 assert.equal(result.completed,2);
 assert.deepEqual(result.rows.map(q=>q.name),["Cooks Assistant","Druidic Ritual"]);
 assert(result.rows.every(q=>q.state==="FINISHED"));
});
