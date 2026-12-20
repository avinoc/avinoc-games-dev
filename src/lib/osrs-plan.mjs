export const skills = [
  "Agility","Attack","Construction","Cooking","Crafting","Defence","Farming",
  "Firemaking","Fishing","Fletching","Herblore","Hitpoints","Hunter","Magic",
  "Mining","Prayer","Ranged","Runecraft","Sailing","Slayer","Smithing","Strength",
  "Thieving","Woodcutting"
];
export const table = [0, 0];
let points = 0;
for (let i = 1; i < 99; i++) {
  points += Math.floor(i + 300 * 2 ** (i / 7));
  table.push(Math.floor(points / 4));
}
export const xpAt = (level) => table[level] ?? 0;
export const levelAt = (xp) => table.findLastIndex((threshold) => threshold <= xp);
export const defaultLampSkill = (account) => account === "iron" ? "Herblore" : "Construction";
export const resolveLampSkill = (account, preference) => skills.includes(preference) ? preference : defaultLampSkill(account);
export function restoreLampPreference(savedPreference, savedVersion) {
  // The old UI always stored Construction, even if the player never made a choice.
  if (savedPreference === "Construction" && savedVersion !== 2) return "auto";
  return skills.includes(savedPreference) ? savedPreference : "auto";
}
export function plan(quests, selected, completed, xp, preference, strategy="first") {
  const byId = new Map(quests.map(q => [q.id, q]));
  const ordered = [];
  const seen = new Set();
  const completedSet = new Set(completed);
  function add(id) {
    if (seen.has(id) || completedSet.has(id) || !byId.has(id)) return;
    seen.add(id);
    const q = byId.get(id);
    q.prereqs.forEach(add);
    ordered.push(q);
  }
  selected.forEach(add);
  const targets = {}, fixed = {}, choice = {}, unassigned = [];
  for (const q of ordered) {
    for (const [s, l] of Object.entries(q.requirements)) targets[s] = Math.max(targets[s] ?? 1, l);
  }
  const startingXP = (s) => xp[s] ?? (s === "Hitpoints" ? xpAt(10) : 0);
  const baseline = (s) => strategy==="as-needed" ? startingXP(s) : Math.max(startingXP(s), xpAt(targets[s] ?? 1));
  const trained={}, before={};
  let herbloreUnlocked = completedSet.has("druid") || startingXP("Herblore") >= xpAt(3);
  for (const q of ordered) {
    if (q.id === "druid") herbloreUnlocked = true;
    if (strategy==="as-needed") {
      before[q.id]=[];
      for (const [s,l] of Object.entries(q.requirements)) {
        const available=startingXP(s)+(trained[s]??0)+(fixed[s]??0)+(choice[s]??0);
        const train=Math.max(0,xpAt(l)-available);
        if(train>0) { trained[s]=(trained[s]??0)+train; before[q.id].push({skill:s,level:l,xp:train}); }
      }
    }
    for (const [s, n] of Object.entries(q.rewards)) fixed[s] = (fixed[s] ?? 0) + n;
    for (const lamp of q.lamps) {
      for (let i = 0; i < (lamp.count ?? 1); i++) {
        const available = baseline(preference) + (trained[preference] ?? 0) + (fixed[preference] ?? 0) + (choice[preference] ?? 0);
        const locked = preference === "Herblore" && !herbloreUnlocked;
        if (!locked && available >= xpAt(lamp.min) && (!lamp.skills || lamp.skills.includes(preference))) {
          choice[preference] = (choice[preference] ?? 0) + lamp.xp;
        } else {
          unassigned.push({ name:q.name, xp:lamp.xp, min:lamp.min, ...(locked ? {reason:"unlock Herblore via Druidic Ritual first"} : {}) });
        }
      }
    }
  }
  const used = new Set([...Object.keys(targets), ...Object.keys(fixed), ...Object.keys(choice)]);
  const rows = skills.filter(s => used.has(s)).map(skill => {
    const start = startingXP(skill);
    const target = targets[skill] ?? null;
    const train = strategy==="as-needed" ? (trained[skill]??0) : Math.max(0, baseline(skill) - start);
    const reward = fixed[skill] ?? 0, lamp = choice[skill] ?? 0;
    return { skill, start, target, train, reward, lamp, end: start + train + reward + lamp, provided: Object.hasOwn(xp, skill) };
  });
  return { ordered, rows, unassigned, before };
}
