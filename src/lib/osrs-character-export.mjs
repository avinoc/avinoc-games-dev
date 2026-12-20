import {cleanName,validName} from "./osrs-hiscores.mjs";
import { skills } from "./osrs-plan.mjs";
export const EXPORT_LIMIT=512*1024;
const tiers=["easy","medium","hard","elite","master","grandmaster"];
const label=s=>typeof s==="string"&&s.trim().length>0&&s.length<=160;
const id=x=>Number.isSafeInteger(x)&&x>=0;
export function decodeExport(raw) {
  if(typeof raw!=="string"||raw.length>EXPORT_LIMIT) throw Error("Choose a smaller RuneLite JSON export.");
  try {return JSON.parse(raw.replace(/^\uFEFF/,""));}
  catch {throw Error("This is not valid JSON. Choose a RuneLite export file.");}
}
const localExport=d=>label(d?.plugin_version)&&label(d?.session_id)&&Number.isFinite(Date.parse(d?.exported_at));
export async function readLocalFile(file){
  if(!file||file.size>EXPORT_LIMIT) throw Error("Choose a RuneLite JSON export under 512 KB.");
  return decodeExport(await file.text());
}
export function pairQuestExport(quests, identity){
  if(!localExport(quests)||!Array.isArray(quests.quests)) throw Error("Select quests.json from Character Export.");
  if(!localExport(identity)||typeof identity.account_name!=="string"||!validName(cleanName(identity.account_name))||!identity.stats) throw Error("Select character.json from the same Character Export folder.");
  if(quests.session_id!==identity.session_id) throw Error("These exports are from different RuneLite sessions. Use Sync Available, then choose both files from the same character folder.");
  const skillXP=Object.fromEntries(skills.flatMap(skill=>{
    const xp=(identity.stats[skill]??(skill==="Runecraft"?identity.stats.Runecrafting:null))?.experience;
    return Number.isInteger(xp)&&xp>=0&&xp<=200000000?[[skill,xp]]:[];
  }));
  return {schemaVersion:"1.0.0",rsn:identity.account_name,timestampIso:quests.exported_at,skillXP,
    quests:{entries:quests.quests.map(row=>({...row,id:id(row?.id)?String(row.id):null}))}};
}
export function readCombatExport(data){
  if(!localExport(data)||!data?.tiers||data?.summary?.named_data_available===false) throw Error("Choose combat_achievements.json with named tasks. Log in and use Sync Available if the file was incomplete.");
  const seen=new Set();
  const tasks=tiers.flatMap((tier,i)=>{
    const rows=data.tiers[tier]?.tasks;
    if(!Array.isArray(rows)||rows.length>1500) throw Error("The combat export is missing a task tier.");
    return rows.map(row=>{
      if(!id(row?.id)||!label(row?.name)||typeof row?.complete!=="boolean"||seen.has(row.id)) throw Error("The combat export has an invalid or duplicate task.");
      seen.add(row.id);
      return {id:row.id,name:row.name,complete:row.complete,tier,points:i+1};
    });
  });
  if(tasks.length===0) throw Error("No named tasks were found. Log in and use Sync Available to refresh the file.");
  return {tasks,recorded:data.exported_at,points:tasks.reduce((n,t)=>n+(t.complete?t.points:0),0)};
}
const clueMap=new Map([
  [1635,"Aris’s tent in Varrock"],[1654,"Aris’s tent in Varrock"],
  [1949,"Iffie Nitter in Varrock"],[1007,"Iffie Nitter in Varrock"],
  [1351,"Bob’s axe shop in Lumbridge"],[1061,"Bob’s axe shop in Lumbridge"],
]);
export function readBankExport(data){
  if(!localExport(data)||data.kind!=="bank"||!Array.isArray(data.items)||data.items.length>5000) throw Error("Choose bank.json from Character Export. Open the bank in game first.");
  const byId=new Map(), seen=new Set();
  for(const row of data.items){
    if(!id(row?.id)||!row.id||!id(row.slot)||seen.has(row.slot)||!id(row.quantity)||!row.quantity||row.quantity>2147483647||!label(row.name)) throw Error("The export has an invalid bank item or duplicate slot.");
    seen.add(row.slot);
    const prior=byId.get(row.id);
    if(prior) prior.quantity+=row.quantity;
    else byId.set(row.id,{id:row.id,name:row.name,quantity:row.quantity,clue:clueMap.get(row.id)??null});
  }
  return {recorded:data.exported_at,items:[...byId.values()]};
}
export function valueBank(bank,market={}){
  let exact=0n, unpriced=0;
  const rows=bank.items.map(item=>{
    const sample=market[item.id], price=item.id===995?1:item.id===13204?1000:sample?.[0];
    const each=id(price)&&price>0?price:null;
    const worth=each===null?null:BigInt(each)*BigInt(item.quantity);
    if(worth===null) unpriced++;else exact+=worth;
    return {...item,each,worth,tradeTime:sample?.[1]??null};
  });
  rows.sort((a,b)=>a.worth===b.worth?a.name.localeCompare(b.name):a.worth===null?1:b.worth===null?-1:a.worth>b.worth?-1:1);
  return {rows,value:exact,unpriced};
}
