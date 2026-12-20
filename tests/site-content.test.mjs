import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { epicBuilds, chaosBuilds } from "../src/data/character-builds.ts";
import { curated, minutesLeft } from "../src/data/curated-watch.mjs";
import { deadlines } from "../src/data/chaoszero/event-deadlines.ts";
import { nilCreatorBuilds } from "../src/data/nil-creator-builds.ts";

const words=(value)=>value.trim().split(/\s+/u).filter(token=>/[\p{L}\p{N}]/u.test(token)).length;
const all=[...epicBuilds,...chaosBuilds];
test("CZN and PoE 2 keep creator picks and official timings separate",()=>{
  for(const game of Object.values(curated)){
    assert.equal(game.creators.length,2);
    assert.ok(game.official.length>0);
    for(const pick of [...game.creators,...game.official]){
      assert.ok(words(pick.detail)<=20);
      assert.ok(pick.links.every(link=>new URL(link.url).protocol==="https:"));
    }
  }
  assert.equal(curated.poe2.official[0].end,"2026-12-26T10:59:00Z");
  assert.equal(curated.chaoszero.official[0].end,undefined);
  const coupon=deadlines.find(d=>d.id==="roadmap-code-dec26");
  assert.equal(coupon.end,"2026-12-31T14:59:00Z");
  assert.match(coupon.detail,/ROAD2027MAP/);
  assert.equal(minutesLeft(curated.poe2.official[0].end,Date.parse("2026-12-26T10:58:00Z")),1);
  assert.equal(minutesLeft(curated.poe2.official[0].end,Date.parse("2026-12-26T10:59:00Z")),0);
  assert.equal(minutesLeft("unknown"),null);
});

for (const card of all) {
  test(`${card.name}: one short, attributed card with its own portrait`,()=>{
    assert.ok(card.rows.length>=(card.slug==="dahlia"?2:3) && card.rows.length<=4,"Keep the overview to essential rows");
    const text=[card.name,card.archetype,card.patch,card.context,card.confidence,card.note,...card.rows.flatMap(row=>[row.label,row.value,row.detail??""])].join(" ");
    assert.ok(words(text)<=85,`The whole card has ${words(text)} words; cut rather than hiding excess detail`);
    for(const row of card.rows) assert.ok(words([row.label,row.value,row.detail??""].join(" "))<=25,`Too long: ${row.label}`);
    assert.equal(card.portrait.src,`assets/builds/${card.slug}.webp`);
    assert.equal(card.portrait.alt,`${card.name} from ${card.gameName}`);
    assert.ok(card.portrait.credit);
    assert.match(card.portrait.officialReference,/^https:\/\//);
    assert.match(card.portrait.source,/^https:\/\//);
    const image=readFileSync(new URL(`../public/${card.portrait.src}`,import.meta.url));
    assert.equal(image.toString("ascii",8,12),"WEBP");
    assert.ok(image.length<250_000,"Keep portrait assets light");
    assert.ok(card.sources.some(source=>source.label==="Official kit"));
    assert.ok(new Set(card.sources.map(s=>new URL(s.url).hostname)).size>=3);
  });
}
test("character cards use the site hero and panels with all build content visible",()=>{
  const read=(name)=>readFileSync(new URL(`../src/components/shared/${name}.astro`,import.meta.url),"utf8");
  const card=read("CharacterBuildCard");
  const shelf=read("CharacterBuildShelf");
  for(const code of [card,shelf]) {
    assert.match(code,/<AtlasHero\b[^>]*\bcompact\b/);
    assert.match(code,/class="content-card\b/);
    assert.doesNotMatch(code,/<(details|dialog)\b|\shidden(?:=|\s|>)/);
  }
  assert.match(card,/portrait=\{build\.portrait\}/);
  assert.doesNotMatch(card,/assets\/(home|chaoszero)\//,"A character card must not fall back to unrelated game art");
});

test("the Dahlia preset shows exact variants and copyable code without adding a text wall",async ()=>{
  const {dahliaPreset:deck}=await import("../src/data/dahlia-preset.ts");
  assert.match(deck.code,/^[\w-]{30,180}$/u);
  assert.equal(deck.picks.reduce((n,pick)=>n+pick.qty,0),8);
  assert.equal(deck.points,180);
  assert.equal(deck.picks.find(pick=>pick.name==="Promise VOW")?.qty,3);
  const divines=deck.picks.reduce((n,p)=>n+(p.divine?p.qty:0),0);
  assert.equal(divines,4);
  assert.equal(deck.picks.find(p=>p.name==="Blast Bouquet")?.qty,2);
  assert.equal(deck.points,20*deck.removed.length+20*divines+deck.duplicateSurcharge);
  assert.ok(deck.picks.filter(p=>p.divine).every(p=>p.ap===0));
  for(const [name,variant] of [["Blooming Charge","Epiphany 3"],["Blast Bouquet","Epiphany 1"],["Bloom Booster","Epiphany 1"],["Wildflower","Epiphany 5"]]){
    assert.equal(deck.picks.find(pick=>pick.name===name)?.variant,variant);
  }
  assert.ok(words(deck.picks.map(p=>p.cue).join(" "))<=38);
  const rendered=readFileSync(new URL("../src/components/chaoszero/DahliaDeck.astro",import.meta.url),"utf8");
  assert.doesNotMatch(rendered,/<details\b|\shidden(?:=|\s|>)/);
  assert.match(rendered,/Copy deck code/);
  assert.match(rendered,/Preset only, not Save Data or gear/);
});

test("Nil leads with practical Counter gear, final Mola, targets and play tips",()=>{
  const nil=epicBuilds.find(card=>card.slug==="nil");
  assert.equal(nil.cardLabel,"Build to try");
  const [mola,gear,stats,artifact]=nil.rows;
  assert.match(mola.value,/S1 \+5 \/ S2 \+5 \/ S3 \+5/);
  assert.match(mola.value, new RegExp(3*11+" Mola"));
  assert.match(mola.detail,/11 per skill/);
  assert.match(gear.value,/4 Counter \+ 2 Immunity/);
  assert.match(gear.detail,/HP% neck and ring.*Speed boots/);
  assert.match(stats.value,/25–28k HP.*1.7–1.9k DEF.*150–180 Speed/);
  assert.match(stats.detail,/Don’t chase Effectiveness/);
  assert.equal(artifact.value,"Dreamless Sleep");
  assert.match(artifact.detail,/60% at \+15 \(1 copy\), 80% at \+30 \(6 total copies or use Bottles\)/);
  assert.equal(nil.confidence,"Turn-two PvP");
  assert.equal(nil.playTips.length,2);
  assert.match(nil.playTips[0],/Mist lowers allies’ Attack/);
  assert.match(nil.playTips[1],/strip two buffs before Fear/);
  assert.ok(nil.uses.slice(0,2).every(use=>use.mode.startsWith("Guild War offense")));
  const hub=readFileSync(new URL("../src/pages/epicseven/index.astro",import.meta.url),"utf8");
  assert.doesNotMatch(hub,/Start with 3 Molagora/);
});

test("Nil compares exact creator screens without treating Arena offense as Guild War",()=>{
  const [defense,arena,rta,speed,slow]=nilCreatorBuilds;
  assert.deepEqual(nilCreatorBuilds.map(b=>b.mode),["Guild War defense","Arena offense","RTA","RTA recommendation","RTA review"]);
  assert.deepEqual(defense.stats,{atk:2177,def:1812,hp:12862,speed:126,eff:313,res:0,crit:15});
  assert.deepEqual(arena.stats,{atk:1241,def:1847,hp:28314,speed:152,eff:0,res:82,crit:15});
  assert.deepEqual(rta.stats,{atk:1231,def:1961,hp:28851,speed:180,eff:0,res:15,crit:23});
  assert.equal(arena.sets,"4 Counter pieces + 2 Immunity pieces");
  assert.equal(rta.sets,"4 Counter pieces + 2 Health pieces");
  assert.equal(rta.url,"https://www.youtube.com/watch?v=K8sXOZuAisA");
  assert.deepEqual(speed.stats,{atk:1209,def:2399,hp:24003,speed:204,eff:7,res:77,crit:20});
  assert.equal(speed.sets,"4 Speed pieces + 2 Immunity pieces");
  assert.equal(speed.url,"https://www.youtube.com/watch?v=FLIeDrZBAX4");
  assert.deepEqual(slow.stats,{atk:1264,def:1656,hp:32802,speed:111,eff:14,res:33,crit:37});
  assert.equal(slow.sets,"2 Health pieces + 4 flex pieces");
  assert.equal(slow.url,"https://www.youtube.com/watch?v=R6BTjG4Pa8M&t=2339s");
  assert.equal(arena.url,"https://www.youtube.com/watch?v=lAQas4fUiGg&t=695s");
  assert.equal(defense.url,"https://www.youtube.com/watch?v=QtdZqGf_Igs&t=162s");
});

test("Nil mode notes stay compact and distinguish examples from farm advice",()=>{
  const nil=epicBuilds.find(card=>card.slug==="nil");
  assert.equal(nil.uses.length,4);
  const [recorded,alternative,rta,hunt]=nil.uses;
  assert.equal(recorded.names.length,1);
  assert.match(recorded.reason,/Round 1 win/);
  assert.equal(alternative.names.length,1);
  assert.doesNotMatch(alternative.names[0],/Lisette/i);
  assert.match(alternative.reason,/Matchup example, not win-rate data/);
  assert.equal(alternative.source[0].url,"https://www.youtube.com/watch?v=O5ImPGTBvBQ&t=680s");
  assert.ok(rta.names.length>0);
  assert.equal(hunt.names.length,0);
  assert.match(hunt.reason,/No verified Hunt farm/);
  for(const use of nil.uses){
    assert.ok(words([use.mode,use.reason,...use.names].join(" "))<=32);
    assert.ok(use.source.length&&use.source.every(s=>s.url.startsWith("https://")));
  }
});

test("Dahlia separates this preset's carry team, Justice trio, older flex and upcoming units",()=>{
  const dahlia=chaosBuilds.find(card=>card.slug==="dahlia");
  assert.deepEqual(dahlia.uses.map(use=>use.mode),["Dahlia carry","Season 5 Justice trio","Older-unit alternative","Upcoming · not tested"]);
  assert.match(dahlia.uses[1].reason,/instead of this LUV preset/);
  assert.match(dahlia.uses[3].reason,/Not a confirmed upgrade/);
});

test("Dahlia equipment has three scannable picks per slot, best first",async ()=>{
  const {dahliaEquipment}=await import("../src/data/dahlia-equipment.ts");
  assert.deepEqual(dahliaEquipment.map(group=>group.slot),["Weapon","Armor","Accessory"]);
  assert.deepEqual(dahliaEquipment.map(group=>group.picks[0].name),["Fragment of Condensed Radiance","Crown of Corruption","Overloaded Power Engine"]);
  for(const group of dahliaEquipment){
    assert.equal(group.picks.length,3);
    assert.equal(group.picks[0].where,"Celestial Bulwark");
    assert.ok(group.picks.every(pick=>words(pick.effect)<=16));
  }
});

test("four recent E7 cards have practical gear, uses, and attributed build references",()=>{
 const added=epicBuilds.filter(card=>card.slug!=="nil");
 assert.deepEqual(added.map(card=>card.slug),["psyche","bunny-girl-maid-cecilia","bunny-girl-mafia-yufine","bunny-girl-great-detective-moro"]);
 for(const card of added){
   assert.equal(card.rows.length,4);
   assert.ok(card.rows[0].value.includes("Mola"));
   assert.ok(card.playTips.length>=2);
   assert.ok(card.uses.length>=2);
   assert.ok(card.samples.length>=2);
   assert.ok(card.samples.every(s=>new URL(s.url).protocol==="https:"));
 }
});
