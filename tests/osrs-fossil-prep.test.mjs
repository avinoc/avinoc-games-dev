import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { importedQuestIds, readQuestExport } from "../src/lib/osrs-quest-import.mjs";
import { pairQuestExport } from "../src/lib/osrs-character-export.mjs";
import { fossilProgress } from "../src/lib/osrs-fossil-prep.mjs";
import { plan, xpAt } from "../src/lib/osrs-plan.mjs";

const quests=JSON.parse(readFileSync(new URL("../src/data/osrs-quests.json",import.meta.url),"utf8")).quests;
test("paired RuneLite import skips Druidic Ritual, without assuming level 10 Herblore",()=>{
  const meta={exported_at:"2026-12-20T13:42:25Z",plugin_version:"0.6.0",session_id:"test-session"};
  const pair=pairQuestExport({...meta,quests:[
    {id:4,name:"Druidic Ritual",state:"FINISHED"},
    {id:5,name:"The Dig Site",state:"IN_PROGRESS"},
    {id:6,name:"Bone Voyage",state:"NOT_STARTED"},
  ]},{...meta,account_name:"Sample Iron",stats:{}});
  const completed=importedQuestIds(readQuestExport(JSON.stringify(pair),"Sample Iron"),quests);
  const progress=fossilProgress(completed,{Herblore:xpAt(3),Agility:xpAt(10)},"");
  assert.equal(progress.herbUnlocked,true);
  assert.equal(progress.digDone,false);
  assert.deepEqual(progress.order,["The Dig Site","100 museum kudos","Bone Voyage"]);
  assert.deepEqual(progress.digSkills,[{skill:"Herblore",target:10,level:3},{skill:"Thieving",target:25,level:null}]);
  assert.deepEqual(plan(quests,["bone"],completed,{},"Herblore","as-needed").ordered.map(q=>q.id),["dig","bone"]);
});
test("an unstarted route keeps its prerequisites; a ready route shows only Bone Voyage",()=>{
  const start=fossilProgress([],{},"78");
  assert.equal(start.herbUnlocked,false);
  assert.equal(start.kudosLeft,22);
  assert.equal(start.order[0],"Druidic Ritual");
  const ready=fossilProgress(["druid","dig"],{},"103");
  assert.deepEqual(ready.order,["Bone Voyage"]);
  assert.deepEqual(ready.digSkills,[]);
  assert.equal(fossilProgress(["bone"],{},"").unlocked,true);
});
test("loaded levels meeting every target require no training",()=>{
  assert.deepEqual(fossilProgress(["druid"],{Herblore:xpAt(10),Agility:xpAt(10),Thieving:xpAt(25)},"").digSkills,[]);
});
