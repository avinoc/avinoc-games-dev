import test from "node:test";
import assert from "node:assert/strict";
import { accountMode, cleanName, lookupPlayer, officialUrl, parseOfficial, parseSnapshot } from "../src/lib/osrs-hiscores.mjs";
test("Tracked Ironman lookup maps exact XP and ignores unknown stats", async ()=>{
 const player={displayName:"Test Iron",type:"hardcore",latestSnapshot:{createdAt:"2026-12-20T00:00:00Z",data:{skills:{construction:{experience:2212},runecrafting:{experience:500},sailing:{experience:0},magic:{experience:-1}}}}};
 const result=await lookupPlayer(" Test_Iron ",async (url,options)=>{
   assert.equal(url,"https://api.wiseoldman.net/v2/players/test%20iron"); assert.equal(options.credentials,"omit"); assert.equal(options.method,undefined); return {ok:true,json:async()=>player};
 });
 assert.deepEqual(result.entries,{Construction:"2212",Runecraft:"500",Sailing:"0"});
 assert.equal(result.suggested,"iron");
 assert.equal(result.imported.recorded,"2026-12-20T00:00:00Z");
});
test("Official paste maps by name without assuming account mode", ()=>{
 const result=parseOfficial({name:"Sample",skills:[{name:"Overall",xp:500000000},{name:"Construction",xp:42},{name:"Sailing",xp:800},{name:"Runecraft",xp:123}]});
 assert.deepEqual(result.entries,{Construction:"42",Runecraft:"123",Sailing:"800"});
 assert.equal(result.suggested,null);
 assert.match(officialUrl(cleanName(" A_B ")),/\?player=A\+B$/);
});
test("Blank or unknown snapshots cannot overwrite player XP", async ()=>{
 assert.throws(()=>parseSnapshot({latestSnapshot:null}),/no public/);
 assert.throws(()=>parseOfficial({}),/official Hiscores/);
 await assert.rejects(lookupPlayer("Test_Name",async()=>({ok:false,status:404})),/No tracked character/);
 await assert.rejects(lookupPlayer("a/b",async()=>{throw Error("shouldn't call");}),/Enter a RuneScape/);
 assert.equal(accountMode("regular"),"main"); assert.equal(accountMode("unknown"),null);
});
