import test from "node:test";
import assert from "node:assert/strict";
import { makeRouteProgress, remainingQuestStops } from "../src/lib/osrs-route-progress.mjs";
import { pairQuestExport } from "../src/lib/osrs-character-export.mjs";
import { readQuestExport } from "../src/lib/osrs-quest-import.mjs";
import { xpAt } from "../src/lib/osrs-plan.mjs";

test("other route packs skip only completed steps, preserving the order of remaining quests",()=>{
  const quests=[{id:"knight",name:"The Knight’s Sword"},{id:"giants",name:"Sleeping Giants"},{id:"crest",name:"Family Crest"}];
  assert.deepEqual(remainingQuestStops(["knight","giants","crest"],quests,["knight"]).map(q=>q.name),["Sleeping Giants","Family Crest"]);
});
test("requirements with missing data are not inferred, and earlier states do not satisfy completion",()=>{
  const p=makeRouteProgress({quests:[{id:"a",name:"A quest"}],snapshot:{rows:[{name:"A quest",state:"IN_PROGRESS"}]},values:{kudos:""}});
  assert.equal(p.met({quest:"a"}),false);
  assert.equal(p.met({quest:"a",started:true}),true);
  assert.equal(p.met({metric:"kudos",atLeast:0}),false);
  assert.equal(p.met({skill:"Mining",level:1}),false);
});
test("reads valid unboosted XP from the paired Character Export",()=>{
  const meta={exported_at:"2026-12-20T13:42:25Z",plugin_version:"0.6.0",session_id:"test-session"};
  const pair=pairQuestExport({...meta,quests:[{id:4,name:"Druidic Ritual",state:"FINISHED"}]},{
    ...meta,account_name:"Sample Iron",stats:{Herblore:{boosted_level:11,experience:xpAt(8)},Runecrafting:{experience:0},Agility:{experience:-1}}
  });
  assert.deepEqual(readQuestExport(JSON.stringify(pair),"Sample Iron").skillXP,{Herblore:xpAt(8),Runecraft:0});
});
