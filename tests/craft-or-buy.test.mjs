import test from "node:test";
import assert from "node:assert/strict";
import {craftOrBuy} from "../src/lib/craft-or-buy.mjs";
const base={cost:1,probability:1/8,buy:10,attempts:8,finish:1};
test("calculates unlimited mean, attempt spend and finite-budget chance distinctly",()=>{
 const r=craftOrBuy(base);
 assert.equal(r.average,9);assert.equal(r.budget,8);
 assert.ok(Math.abs(r.success-(1-(7/8)**8))<1e-12);
 assert.equal(r.required,1/9);assert.equal(r.verdict,"craft");
});
test("supports certainty, ties and an unreachable break-even rate",()=>{
 assert.equal(craftOrBuy({...base,cost:2,buy:3,probability:1,finish:1}).verdict,"tie");
 assert.equal(craftOrBuy({...base,probability:1}).success,1);
 assert.equal(craftOrBuy({...base,buy:1}).required,null);
 assert.equal(craftOrBuy({...base,buy:2}).verdict,"buy");
});
test("does not accept invalid assumptions or infinite costs",()=>{
 for(const patch of [{attempts:0},{attempts:1.5},{probability:0},{probability:1.01},{finish:-1},{cost:Infinity}]){
  assert.equal(craftOrBuy({...base,...patch}),null);
 }
});
