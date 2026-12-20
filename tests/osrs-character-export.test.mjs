import assert from "node:assert/strict";
import test from "node:test";
import {pairQuestExport,readCombatExport,readBankExport,valueBank} from "../src/lib/osrs-character-export.mjs";
import {suggestedRoutes} from "../src/data/osrs-ca-routes.mjs";
import {readQuestExport} from "../src/lib/osrs-quest-import.mjs";
const meta={exported_at:"2026-12-20T13:42:25Z",plugin_version:"0.6.0",session_id:"test-session"};
const tiers={easy:{tasks:[{id:1,name:"Calm Before the Storm",complete:true},{id:2,name:"Master of Buckets",complete:false},{id:3,name:"Wintertodt Novice",complete:false}]},medium:{tasks:[{id:4,name:"Tempoross Champion",complete:false}]},hard:{tasks:[]},elite:{tasks:[]},master:{tasks:[]},grandmaster:{tasks:[]}};
test("Character Export quest files are paired with their character and existing import validation",()=>{
 const q={...meta,quests:[{id:4,name:"Druidic Ritual",state:"FINISHED"}]};
 const player={...meta,account_name:"Example Main",stats:{}};
 const pair=pairQuestExport(q,player);
 assert.deepEqual(readQuestExport(JSON.stringify(pair),"Example Main").finished,["druidic ritual"]);
 assert.throws(()=>readQuestExport(JSON.stringify(pair),"Other Main"),/not Other Main/);
 assert.throws(()=>pairQuestExport(q,{...player,session_id:"other"}),/different RuneLite sessions/);
 assert.throws(()=>pairQuestExport(q,null),/character.json/);
});
test("combat points match tier weights and routes skip completed or unselected tasks",()=>{
 const {tasks,points}=readCombatExport({...meta,tiers});
 assert.equal(points,1);
 const [route]=suggestedRoutes(tasks,["Tempoross"]);
 assert.deepEqual(route.next.map(t=>t.id),[2,4]);
 assert.equal(route.available,3);
 assert.throws(()=>readCombatExport({...meta,tiers,summary:{named_data_available:false}}),/named tasks/);
});
test("bank values safely sum gold and trade-price quotes; unknown flags are not inferred",()=>{
 const bank=readBankExport({...meta,kind:"bank",items:[
  {slot:0,id:995,name:"Coins",quantity:100},
  {slot:1,id:1635,name:"Gold ring",quantity:4},
  {slot:2,id:1635,name:"Gold ring",quantity:1},
  {slot:3,id:12,name:"Unpriced item",quantity:5},
 ]});
 const {value,rows,unpriced}=valueBank(bank,{1635:[140,1797774177]});
 assert.equal(value,800n);
 assert.equal(unpriced,1);
 assert.equal(rows[0].quantity,5);
 assert.match(rows[0].clue,/Aris/);
 assert.equal(rows.at(-1).clue,null);
 assert.equal(rows.at(-1).worth,null);
 assert.throws(()=>readBankExport({...meta,kind:"inventory",items:[]}),/bank.json/);
});
