import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { epicBuilds, chaosBuilds } from "../src/data/character-builds.ts";

const words=(value)=>value.trim().split(/\s+/u).filter(token=>/[\p{L}\p{N}]/u.test(token)).length;
const all=[...epicBuilds,...chaosBuilds];
for (const card of all) {
  test(`${card.name}: one short, attributed card with its own portrait`,()=>{
    assert.ok(card.rows.length>=3 && card.rows.length<=4,"Keep three or four essential rows");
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
