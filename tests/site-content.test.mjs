import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { epicBuilds, chaosBuilds } from "../src/data/character-builds.ts";

const words = (value) => value.trim().split(/\s+/u).filter(token=>/[\p{L}\p{N}]/u.test(token)).length;
const all = [...epicBuilds, ...chaosBuilds];
for (const card of all) {
  test(`${card.name} keeps its first reading short and sources its details`,()=>{
    assert.ok(words(card.summary)<=14, "Opening summary must be one short sentence");
    assert.ok(words(`${card.summary} ${card.pick} ${card.warning}`)<=34, "Moving details above the fold makes the card too text-heavy");
    assert.equal(card.highlights.length,3,"Exactly three recommendations in the initial scan");
    for (const spec of card.highlights) assert.ok(words(spec.label+" "+spec.value)<=9,`Too long for at-a-glance: ${spec.label}`);
    const ids=new Set(card.sources.map(s=>s.id));
    assert.equal(ids.size,card.sources.length);
    assert.ok(card.sources.some(s=>s.kind==="Publisher"));
    assert.ok(new Set(card.sources.filter(s=>s.kind!=="Design reference").map(s=>new URL(s.url).hostname)).size>=3);
    for(const block of [...card.blocks,...card.alternatives]) {
      assert.ok(["play","gear","team"].includes(block.section));
      assert.ok(block.sources.length>0&&block.sources.every(id=>ids.has(id)),`Missing source: ${block.title}`);
    }
  });
}
test("build shelves and cards reuse the existing game hero, surface, and closed details",()=>{
  const read=(name)=>readFileSync(new URL(`../src/components/shared/${name}.astro`,import.meta.url),"utf8");
  for(const name of ["CharacterBuildCard","CharacterBuildShelf"]) {
    const code=read(name);
    assert.match(code,/<AtlasHero\b[^>]*\bcompact\b/);
    assert.match(code,/class="content-card\b/);
    assert.match(code,/assets\/home\/epicseven-key-art\.webp/);
    assert.match(code,/assets\/chaoszero\/hero-story\.webp/);
    assert.doesNotMatch(code,/<details\s+[^>]*\bopen\b/);
  }
});
