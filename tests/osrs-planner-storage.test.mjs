import test from "node:test";
import assert from "node:assert/strict";
import { retainTravelProfiles } from "../src/lib/osrs-planner-storage.mjs";

test("clearing the planner retains every character's saved travel independently",()=>{
  const first={unlocks:{fairy:true,monastery:true},magicOverride:"37"};
  const second={unlocks:{passage:true}};
  const other={unlocks:{chronicle:true}};
  const output=retainTravelProfiles({
    "avi iron":{travel:first,kudos:"103",checks:{quiz:true},packed:{rope:true}},
    "avi noc":{travel:second}, "":{travel:other}, "unused":{kudos:"75"}
  });
  assert.deepEqual(output,{
    "avi iron":{travel:first,kudos:"",checks:{},packed:{}},
    "avi noc":{travel:second,kudos:"",checks:{},packed:{}},
    "":{travel:other,kudos:"",checks:{},packed:{}}
  });
  assert.deepEqual(retainTravelProfiles(),{});
});
