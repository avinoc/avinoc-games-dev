import { skills } from "./osrs-plan.mjs";

export function cleanName(raw) {
  return String(raw).trim().replace(/[_-]/g," ").replace(/ +/g," ");
}
export function validName(name) {
  return /^[A-Za-z0-9 ]{1,12}$/.test(name);
}
export function accountMode(type) {
  if (type === "regular") return "main";
  if (["ironman","hardcore","ultimate","group_ironman","hardcore_ironman","ultimate_ironman","hcim","uim","gim","group"].includes(type)) return "iron";
  return null;
}
const lookupKey = label => label === "Runecraft" ? "runecrafting" : label.toLowerCase();
const validXP = x => Number.isInteger(x) && x >= 0 && x <= 200000000;
function entriesFrom(read) {
  return Object.fromEntries(skills.flatMap(s => {
    const value = read(s);
    return validXP(value) ? [[s,String(value)]] : [];
  }));
}
export function parseSnapshot(record) {
  const snapshot = record?.latestSnapshot;
  const data = snapshot?.data?.skills;
  const entries = entriesFrom(skill=>data?.[lookupKey(skill)]?.experience ?? data?.[skill.toLowerCase()]?.experience);
  if (!Object.keys(entries).length) throw new Error("This character has no public skill snapshot. Try Jagex import or enter XP manually.");
  return { entries, imported: {source:"Wise Old Man", name:record.displayName ?? record.username ?? "Character", recorded: snapshot?.createdAt ?? null}, suggested:accountMode(record.type) };
}
export function parseOfficial(record) {
  if (!Array.isArray(record?.skills)) throw new Error("Paste the JSON response from the official Hiscores link.");
  const byName = new Map(record.skills.filter(s=>typeof s?.name==="string").map(s=>[s.name.toLowerCase().replace(/\s+/g,""),s.xp]));
  const entries = entriesFrom(s=>byName.get(s.toLowerCase()) ?? byName.get(lookupKey(s)));
  if (!Object.keys(entries).length) throw new Error("No usable skill XP was found in that response.");
  return { entries, imported:{source:"Jagex Hiscores JSON",name:record.name ?? "Character",recorded:null}, suggested:null };
}
export function officialUrl(name) {
  return "https://secure.runescape.com/m=hiscore_oldschool/index_lite.json?"+new URLSearchParams({player:name});
}
export async function lookupPlayer(input, fetcher = fetch) {
  const name = cleanName(input);
  if (!validName(name)) throw new Error("Enter a RuneScape character name, up to 12 letters, numbers, or spaces.");
  const response = await fetcher("https://api.wiseoldman.net/v2/players/"+encodeURIComponent(name.toLowerCase()), {
    credentials:"omit", referrerPolicy:"no-referrer", signal:AbortSignal.timeout(9000),
  });
  if (response.status === 404) throw new Error("No tracked character found on Wise Old Man. Try Jagex import below or enter XP manually.");
  if (!response.ok) throw new Error("The character lookup is unavailable. Try again later, use Jagex import, or enter XP manually.");
  return parseSnapshot(await response.json());
}
