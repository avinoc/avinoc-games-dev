import test from "node:test";
import assert from "node:assert/strict";
import { travelProfile, travelStops, gauntletTravel } from "../src/lib/osrs-route-travel.mjs";
import { xpAt } from "../src/lib/osrs-plan.mjs";

const option=(profile,stop,name)=>profile.options(stop).find(o=>o.name.startsWith(name));
test("early Ironmen have a rune-free Taverley option and never see magic or jewelry as automatically ready",()=>{
  const p=travelProfile({xp:{Magic:xpAt(16)}});
  assert.equal(p.options("taverley")[0].name,"Minigame Teleport · Burthorpe Games Room");
  assert.equal(option(p,"taverley","Falador").status,"Level too low");
  assert.equal(option(p,"boneVoyage","Digsite").needs.length,1);
  assert.equal(p.options("draynor")[0].name,"Lumbridge Home Teleport");
});
test("exact Magic threshold and a manual override react with the right rune costs",()=>{
  assert.equal(option(travelProfile({xp:{Magic:xpAt(25)-1}}),"museum","Varrock").status,"Level too low");
  const cast=option(travelProfile({xp:{Magic:xpAt(25)}}),"museum","Varrock");
  assert.equal(cast.status,"Level met · bring runes");
  assert.match(cast.bring,/1 law, 1 fire, 3 air/);
  assert.match(option(travelProfile({magicOverride:"37"}),"taverley","Falador").status,/Level met/);
  assert.match(option(travelProfile(),"museum","Varrock").needs[0],/unknown/);
});
test("diary and fairy permissions are independent; quest in progress does not prove partial unlock",()=>{
  const incomplete={finished:[],rows:[{name:"Fairytale II - Cure a Queen",state:"IN_PROGRESS"}]};
  const p=travelProfile({snapshot:incomplete,unlocks:{monastery:true}});
  assert.equal(p.hub,false);
  assert.equal(option(p,"draynor","Fairy ring DIS").needs.length,1);
  assert.equal(option(p,"grandTree","Ardougne cloak").needs.length,0);
  const confirmed=travelProfile({snapshot:incomplete,unlocks:{fairy:true,monastery:true}});
  assert.equal(confirmed.hub,true);
  assert.equal(option(confirmed,"draynor","Fairy ring DIS").needs.length,0);
});
test("the active import can confirm the Stronghold entry or fairy network; another profile can't inherit them",()=>{
  const active=travelProfile({snapshot:{finished:["tree gnome village","fairytale ii cure a queen"]}});
  assert.equal(option(active,"grandTree","Spirit tree").needs.length,0);
  assert.equal(option(active,"edgeville","Fairy ring DKR").needs.length,0);
  assert.equal(option(travelProfile(),"grandTree","Spirit tree").needs.length,1);
});
test("both route packs only refer to sourced travel stops with at least one route",()=>{
  for(const stop of [...Object.values(gauntletTravel).flat(),"taverley","draynor","eastVarrock","digsite","museum","grandTree","boneVoyage"]){
    assert.ok(travelStops[stop]?.options.length,stop);
    assert.ok(travelStops[stop].options.every(o=>o.source.startsWith("https://oldschool.runescape.wiki/w/")),stop);
  }
});
