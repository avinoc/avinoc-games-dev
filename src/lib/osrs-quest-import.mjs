import { cleanName, validName } from "./osrs-hiscores.mjs";

import { skills } from "./osrs-plan.mjs";

export const MAX_QUEST_FILE = 512 * 1024;
export const characterKey = name => cleanName(name ?? "").toLowerCase();
export function questKey(name) {
  return name.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g," ").trim().replace(/^the /,"");
}

export function readQuestExport(raw, activeName) {
  if (raw.length > MAX_QUEST_FILE) throw new Error("That file is too large. Choose the Quest State Exporter JSON.");
  let data;
  try { data=JSON.parse(raw.replace(/^\uFEFF/,"")); }
  catch { throw new Error("That file is not valid JSON."); }
  if (data?.schemaVersion !== "1.0.0" || typeof data.rsn!=="string" || !validName(cleanName(data.rsn))
    || !Array.isArray(data.quests?.entries) || !data.quests.entries.length || data.quests.entries.length>1000) {
    throw new Error("Choose the character JSON from RuneLite’s Quest State Exporter.");
  }
  const name=cleanName(data.rsn);
  if (activeName && characterKey(name)!==characterKey(activeName)) {
    throw new Error(`This file is for ${name}, not ${activeName}. Load the matching character’s skills first.`);
  }
  const seen=new Set(), finished=new Set(), rows=[];
  for (const entry of data.quests.entries) {
    if (typeof entry?.id!=="string" || !entry.id || seen.has(entry.id)
      || typeof entry.name!=="string" || entry.name.length>120 || !questKey(entry.name)
      || !["FINISHED","IN_PROGRESS","NOT_STARTED"].includes(entry.state)) {
      throw new Error("The quest export has invalid or duplicate entries.");
    }
    seen.add(entry.id);
    rows.push({id:entry.id,name:entry.name,state:entry.state});
    if (entry.state==="FINISHED") finished.add(questKey(entry.name));
  }
  const skillXP=Object.fromEntries(skills.flatMap(skill=>{
    const xp=data.skillXP?.[skill];
    return Number.isInteger(xp)&&xp>=0&&xp<=200000000?[[skill,xp]]:[];
  }));
  return {name, rows, skillXP, finished:[...finished], reportedCount:data.quests.entries.filter(x=>x.state==="FINISHED").length,
    recorded:typeof data.timestampIso==="string" && Number.isFinite(Date.parse(data.timestampIso)) ? new Date(data.timestampIso).toISOString() : null, ignored:[]};
}

export function importedQuestIds(snapshot, quests) {
  if (!snapshot || !Array.isArray(snapshot.finished)) return [];
  const keys=new Set(snapshot.finished);
  return quests.filter(q=>keys.has(questKey(q.name)) && !snapshot.ignored?.includes(q.id)).map(q=>q.id);
}

export function questProgress(snapshot) {
  const full=Array.isArray(snapshot.rows);
  const rows=full?snapshot.rows:(snapshot.finished??[]).map((name,index)=>({
    id:String(index), name:name.replace(/(^| )([a-z])/g,(_,space,letter)=>space+letter.toUpperCase()), state:"FINISHED"
  }));
  const completed=full?rows.filter(q=>q.state==="FINISHED").length:snapshot.reportedCount??rows.length;
  return {full,completed,rows:[...rows].sort((a,b)=>a.name.localeCompare(b.name))};
}
