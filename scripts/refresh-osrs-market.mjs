import {writeFile} from "node:fs/promises";
const source="https://prices.runescape.wiki/api/v2/osrs/latest";
const fetched=new Date();
const r=await fetch(source,{headers:{"User-Agent":"Project Avinoc bank planner (https://projectavinoc.com/about/)"},signal:AbortSignal.timeout(25_000)});
if(!r.ok) throw Error("Could not fetch public market prices: "+r.status);
const {data}=await r.json();
const output={};
for(const [id,row] of Object.entries(data??{})){
 if(!/^\d+$/.test(id)||!Number.isSafeInteger(row.low)||row.low<=0||!Number.isSafeInteger(row.lowTime)) continue;
 // Do not include quotes older than seven days or anomalous future timestamps.
 if(fetched.getTime()/1000-row.lowTime>7*86400||row.lowTime>fetched.getTime()/1000+60) continue;
 output[id]=[row.low,row.lowTime];
}
if(Object.keys(output).length<1000) throw Error("Received too few valid price rows; keeping the existing snapshot.");
await writeFile(new URL("../public/data/osrs/market.json",import.meta.url),JSON.stringify({source,fetchedAt:fetched.toISOString(),items:output})+"\n");
console.log("Saved "+Object.keys(output).length+" public price rows.");
