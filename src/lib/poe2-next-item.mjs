const RESISTS = ["Fire", "Cold", "Lightning", "Chaos"];
const ELEMENTS = RESISTS.slice(0, 3);
const MAX_CODE = 512 * 1024;
const MAX_XML = 4 * 1024 * 1024;
const children = (root, name) => [...(root?.children ?? [])].filter(node => node.tagName === name);
const child = (root, name) => children(root, name)[0];
const attr = (node, key) => node?.getAttribute(key);
const active = (root, tag, key, id = attr(root, key)) => {
  const sets = children(root, tag);
  return id == null ? (sets.length === 1 ? sets[0] : undefined) : sets.find(node => attr(node, "id") === id);
};
const number = value => value != null && String(value).trim() !== "" && Number.isFinite(Number(value)) ? Number(value) : null;
const fmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });
const div = value => `${fmt.format(value)} div`;
const sign = value => `${value > 0 ? "+" : ""}${fmt.format(value)}`;

async function inflate(code) {
  if (typeof code !== "string" || code.length > MAX_CODE) throw new Error("This build code is too large.");
  const raw = code.replace(/\s/g, "");
  if (!raw || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(raw))
    throw new Error("Paste the raw PoB2 code, not a link. In PoB2 use Import/Export Build → Generate → Copy.");
  if (typeof DecompressionStream === "undefined")
    throw new Error("This browser can’t open PoB codes. Try a current version of Chrome, Firefox, Edge, or Safari.");
  try {
    const bytes = Uint8Array.from(atob(raw.replace(/-/g, "+").replace(/_/g, "/")), ch => ch.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"));
    const reader = stream.getReader();
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let size = 0, xml = "";
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > MAX_XML) throw new Error("size");
        xml += decoder.decode(value, { stream: true });
      }
      return xml + decoder.decode();
    } finally {
      await reader.cancel().catch(() => {});
      reader.releaseLock();
    }
  } catch (error) {
    if (error.message === "size") throw new Error("This build expands beyond the import limit.");
    throw new Error("Couldn’t open that build code. Copy a fresh PoB2 export and try again.");
  }
}

function signature(node, omit = []) {
  if (!node) return null;
  return [node.tagName, [...node.attributes].filter(a => !omit.includes(a.name))
    .map(a => [a.name, a.value]).sort(), [...node.children].map(child => signature(child)),
    node.children.length ? "" : node.textContent.trim()];
}

function configSignature(node) {
  if (!node) return null;
  const signed = signature(node);
  signed[2] = signed[2].map(entry => JSON.stringify(entry)).sort();
  return signed;
}

const itemBody = item => item?.textContent.trim().replace(/\r/g, "") || "";
function itemName(body) {
  const lines = body.split("\n");
  return (lines[1] ?? lines[0]).trim().slice(0, 95);
}

export async function parsePob2Code(code) {
  const xml = await inflate(code);
  if (/<!\s*(DOCTYPE|ENTITY)\b/i.test(xml)) throw new Error("This export contains unsupported XML declarations.");
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.documentElement?.tagName !== "PathOfBuilding2" || doc.getElementsByTagName("parsererror").length)
    throw new Error("That’s not a valid Path of Building 2 export.");
  const root = doc.documentElement;
  const build = child(root, "Build"), items = child(root, "Items"), skills = child(root, "Skills"), tree = child(root, "Tree");
  const itemSet = active(items, "ItemSet", "activeItemSet");
  const skillSet = active(skills, "SkillSet", "activeSkillSet");
  const specs = children(tree, "Spec");
  const treeIndex = number(attr(tree, "activeSpec")) ?? 1;
  const spec = specs[treeIndex - 1];
  if (!build || !itemSet || !skillSet || !spec) throw new Error("The export is missing an active gear, skill, or passive set.");
  if ((attr(itemSet, "weaponSet") ?? attr(items, "weaponSet") ?? "1") !== "1")
    throw new Error("Switch to primary weapon set I in PoB2 and export again.");
  const table = new Map(children(items, "Item").map(it => [attr(it, "id"), itemBody(it)]));
  const gear = Object.create(null);
  for (const slot of children(itemSet, "Slot")) {
    const name = attr(slot, "name"), id = attr(slot, "itemId");
    if (name && id && id !== "0" && !/ Swap$| Set 3$/.test(name)) {
      if (!table.get(id)) throw new Error("An equipped item is missing from the export.");
      gear[name] = { body: table.get(id), active: attr(slot, "active") };
    }
  }
  for (const socket of children(child(spec, "Sockets"), "Socket")) {
    const body = table.get(attr(socket, "itemId"));
    const id = attr(socket, "nodeId");
    if (body && id) gear[`Jewel (socket ${id})`] = { body };
  }

  const stats = Object.fromEntries(children(build, "PlayerStat").map(s => [attr(s, "stat"), number(attr(s, "value"))]));
  const resist = Object.fromEntries(RESISTS.map(key => [key, { value: stats[key + "Resist"] ?? null,
    cap: (stats[key + "ResistMax"] ?? stats[key + "ResistMaximum"]) || (stats[key + "Resist"] > 75 ? stats[key + "Resist"] : 75),
    spare: Math.max(0, stats[key + "ResistOverCap"] ?? 0) }]));
  if (ELEMENTS.some(key => resist[key].value === null)) throw new Error("No elemental resistance totals found. Recalculate the build in PoB2 and export again.");

  const plants = {};
  const skillLayout = children(skillSet, "Skill").map(group => {
    const enabled = attr(group, "enabled") !== "false";
    const gems = children(group, "Gem").map(gem => {
      const nameSpec = attr(gem, "nameSpec") ?? "";
      const plant = /^(Entangle|Thrashing Vines)$/i.test(nameSpec) ? nameSpec.toLowerCase()
        : /SkillGem(Entangle|ThrashingVines)$/.test(attr(gem, "gemId") ?? "")
          ? (attr(gem, "gemId").endsWith("Entangle") ? "entangle" : "thrashing vines") : null;
      const isPlant = enabled && attr(gem, "enabled") !== "false" && plant;
      const level = number(attr(gem, "level"));
      const key = plant === "entangle" ? "Entangle" : "Thrashing Vines";
      if (isPlant && level !== null) plants[key] = Math.max(level + (number(attr(gem, "corruptLevel")) ?? 0), plants[key] ?? 0);
      return { plant: isPlant ? key : null, full: signature(gem),
        base: isPlant ? signature(gem, ["level", "quality", "corruptLevel", "corrupted"]) : signature(gem) };
    });
    return { group: signature(group, ["label"])[1], gems };
  });

  const className = attr(build, "className") ?? "", ascendancy = attr(build, "ascendClassName") ?? "";
  return {
    className, ascendancy, level: number(attr(build, "level")), plants, resist, gear, skillLayout,
    energyShield: stats.EnergyShield ?? null, life: stats.Life ?? null,
    dps: stats.FullDPS > 0 ? ["FullDPS", stats.FullDPS] : stats.TotalDPS > 0 ? ["TotalDPS", stats.TotalDPS] : null,
    mainGroup: attr(build, "mainSocketGroup"),
    context: JSON.stringify([className, ascendancy, attr(build, "level"), attr(build, "targetVersion"),
      [...spec.attributes].map(a => [a.name, a.value]).sort(), children(spec, "Overrides").map(n => signature(n)),
      configSignature(child(root, "Config")), configSignature(child(build, "Buffs"))]),
  };
}

function amount(value) {
  const n = number(value);
  return n !== null && n >= 0 && n <= 1e6 && Math.abs(Math.round(n * 10000) - n * 10000) < 0.0001 ? n : null;
}
function budgetLabel(target, budget) {
  if (target === null) return `Set a price limit of ${div(budget)}. Check actual listings.`;
  return target > budget
    ? `Save ${div(target - budget)} more toward the ${div(target)} planning target, or buy cheaper if trade allows.`
    : `${div(target)} planning target against your ${div(budget)} budget. Check actual listings.`;
}

export function nextItemGoal(build, rawBudget, phase) {
  const budget = amount(rawBudget);
  if (budget === null) throw new Error("Enter a budget from 0 to 1,000,000 div, with up to four decimal places.");
  const deficits = ELEMENTS.filter(key => build.resist[key].value < build.resist[key].cap);
  if (deficits.length) {
    const needs = deficits.map(key => `+${build.resist[key].cap - build.resist[key].value}% ${key.toLowerCase()}`).join(" · ");
    return { kind: "Elemental resists first", title: "Cap resists with a ring swap", reason: `Net gain needed: ${needs}.`,
      rule: "Keep the resists on the old ring in your filter. If one ring can’t cover the gaps, price a second piece before buying.", target: null, budget: budgetLabel(null, budget) };
  }
  if (build.ascendancy !== "Oracle" || !build.plants.Entangle) {
    return { kind: "Build not covered", title: "Plant Oracle damage rules don’t apply", reason: "Your elemental resists are capped in this snapshot.",
      rule: "Import an Oracle with Entangle enabled for build-specific item goals." };
  }
  const staff = build.gear["Weapon 1"]?.body ?? "";
  const amulet = build.gear.Amulet?.body ?? "";
  const meets = (body, pattern, min) => [...body.matchAll(pattern)].some(m => Number(m[1]) >= min);
  const strongStaff = meets(staff, /\+(\d+) to Level of all (?:Physical )?Spell Skills/gi, 4);
  const strongAmulet = meets(amulet, /\+(\d+) to Level of all Spell Skills/gi, 4);
  const entanglePrism = Object.entries(build.gear).some(([slot, { body }]) =>
    slot.startsWith("Jewel (") && /Prism of Belief/i.test(body) && /\+[1-9]\d* to Level of all Entangle Skills/i.test(body));
  const damage = [];
  const weaponBonus = Math.max(0, ...[...staff.matchAll(/\+(\d+) to Level of all (?:Physical )?Spell Skills/gi)].map(m => Number(m[1])));
  if (!strongStaff && (phase === "late" || weaponBonus < 2)) damage.push({
    title: phase === "late" ? "Shop for a +4 Physical Spell staff" : "Shop for a +2 or better Physical Spell staff",
    reason: "Raise both plant skills. Compare useful spell damage, cast speed, and crit in PoB before buying.", target: null });
  if (phase === "late" && !strongAmulet) damage.push({ title: "Shop for a +4 Spell Skills amulet", reason: "Raise both plants. Keep needed Spirit, attributes, Energy Shield, and resists.", target: null });
  if (phase === "late") {
    if (!entanglePrism) damage.push({ title: "Price a +1 Entangle Prism of Belief", reason: "Use the Entangle roll, not another skill’s. Compare against the jewel you’d remove.", target: 4 });
    if (build.plants.Entangle < 21) damage.push({ title: "Price a level 21 Entangle", reason: "Keep enough sockets for your supports. Compare a finished gem against your current gem.", target: null });
    if (build.plants["Thrashing Vines"] && build.plants["Thrashing Vines"] < 21)
      damage.push({ title: "Price a level 21 Thrashing Vines", reason: "A bossing upgrade after Entangle. Keep enough sockets for your supports.", target: 10 });
  } else {
    if (build.plants.Entangle < 20) damage.push({ title: "Raise Entangle as requirements allow", reason: "Check the next usable gem level before spending on corruption or a chase jewel.", target: null });
  }
  // Don't skip unknown-cost core upgrades. For known benchmarks, prefer one covered by the current budget.
  const choice = damage.find(goal => goal.target === null || goal.target <= budget) ?? damage[0];
  const chaos = build.resist.Chaos;
  const common = "Only buy if all three elemental resists stay capped. If a second item is needed, price and check both together.";
  if (choice) return { kind: "Damage first", ...choice, rule: common, budget: budgetLabel(choice.target, budget) };
  if (chaos.value !== null && chaos.value < chaos.cap) return {
    kind: "Chaos resistance", title: "Add chaos resist on a ring or belt",
    reason: `Up to +${chaos.cap - chaos.value}% net chaos resist to reach your cap. Keep the elemental caps intact.`, rule: common, budget: budgetLabel(null, budget) };
  if (phase === "late" && build.energyShield !== null && build.energyShield < 8000) return {
    kind: "Survivability", title: "Shop for a higher Energy Shield armour piece",
    reason: build.energyShield < 6000 ? `${fmt.format(build.energyShield)} ES now. Aim for 6,000 before pushing toward 8,000.`
      : `${fmt.format(build.energyShield)} ES is in the 6–8k range. Target higher ES only if the upgrade is worthwhile.`,
    rule: common, budget: budgetLabel(null, budget) };
  return { kind: "Compare before buying", title: "Test a specific upgrade in PoB",
    reason: "The tracked milestones for this stage are covered. Compare a higher-damage item or a defensive upgrade before spending.",
    rule: common, budget: budgetLabel(null, budget) };
}

export function comparePobItems(before, after, rawBudget, rawFirst, rawSecond) {
  const budget = amount(rawBudget), first = amount(rawFirst), second = amount(rawSecond);
  if (budget === null) throw new Error("Enter your current budget first.");
  const reject = (title, reason) => ({ kind: "Hold", title, reason, approved: false });
  if (before.context !== after.context || before.mainGroup !== after.mainGroup)
    return reject("Compare against the same build", "Duplicate your original PoB2 build. Keep the level, tree, main skill, buffs, and configuration unchanged.");
  const swaps = [...new Set([...Object.keys(before.gear), ...Object.keys(after.gear)])].flatMap(slot => {
    const old = before.gear[slot], next = after.gear[slot];
    if ((old?.active ?? "true") !== (next?.active ?? "true")) return [{ slot, changedBuff: true }];
    return old?.body !== next?.body ? [{ slot, item: next && itemName(next.body), old: old && itemName(old.body) }] : [];
  });
  if (swaps.some(s => s.changedBuff)) return reject("Keep item effects configured the same", "Use the same flask and charm settings in both exports.");
  if (before.skillLayout.length !== after.skillLayout.length) return reject("Keep the same skill groups", "Only the item or plant gem you’re buying should change.");
  for (let i = 0; i < before.skillLayout.length; i++) {
    const a = before.skillLayout[i], b = after.skillLayout[i];
    if (JSON.stringify(a.group) !== JSON.stringify(b.group) || a.gems.length !== b.gems.length)
      return reject("Keep the same skill groups", "Only the item or plant gem you’re buying should change.");
    for (let j = 0; j < a.gems.length; j++) {
      const x = a.gems[j], y = b.gems[j];
      if (JSON.stringify(x.full) === JSON.stringify(y.full)) continue;
      if (!x.plant || x.plant !== y.plant || JSON.stringify(x.base) !== JSON.stringify(y.base))
        return reject("Keep the same skills and supports", "Change only the level or quality of the plant gem you’re buying, or the gear you’re pricing.");
      swaps.push({ slot: x.plant, item: x.plant + " gem" });
    }
  }
  if (!swaps.length || swaps.length > 2 || swaps.some(s => !s.item))
    return reject("Compare one or two replacements", "Equip the proposed item or pair in a copy of your original build, leaving the rest alone.");
  const remaining = ELEMENTS.filter(key => after.resist[key].value < Math.max(before.resist[key].cap, after.resist[key].cap));
  if (remaining.length) return reject(swaps.length === 1 ? "Don’t buy this item on its own" : "This pair doesn’t cover your resists",
    `Still short: ${remaining.map(key => `${key} ${after.resist[key].value}% / ${Math.max(before.resist[key].cap, after.resist[key].cap)}%`).join(" · ")}. ${swaps.length === 1 ? "Add a second item that covers the gap." : "Find a better compensating item."}`);

  const fixesCap = ELEMENTS.some(key => before.resist[key].value < before.resist[key].cap);
  const dps = before.dps && after.dps && before.dps[0] === after.dps[0] ? (after.dps[1] / before.dps[1] - 1) * 100 : null;
  const chaos = before.resist.Chaos.value === null || after.resist.Chaos.value === null ? null : after.resist.Chaos.value - before.resist.Chaos.value;
  const life = before.life === null || after.life === null ? null : after.life - before.life;
  const es = before.energyShield === null || after.energyShield === null ? null : after.energyShield - before.energyShield;
  if (!fixesCap && !(dps > 0.1 || chaos > 0 || es > 0 || life > 0))
    return reject("No clear upgrade shown", "This swap didn’t improve reported damage, chaos resist, or Energy Shield.");
  if (first === null || (swaps.length === 2 && second === null))
    return reject("Enter the price for each changed item", `Detected: ${swaps.map(s => `${s.slot}: ${s.item}`).join(" · ")}. Use 0 for an item you already own.`);
  const total = Math.round((first + (swaps.length === 2 ? second : 0)) * 10000) / 10000;
  const summary = [fixesCap ? "Caps elemental resists" : "Keeps elemental resists capped",
    dps === null ? null : `${sign(dps)}% PoB damage`, chaos === null ? null : `${sign(chaos)}% chaos resist`,
    es === null ? null : `${sign(es)} ES`, life === null || life === 0 ? null : `${sign(life)} life`].filter(Boolean).join(" · ");
  return {
    kind: total > budget ? "Savings goal" : "Fits budget",
    title: swaps.length === 2 ? "Treat these as a two-item upgrade" : `Compare: ${swaps[0].item}`,
    reason: summary, swaps, total, approved: true, rule: (total > budget ? `Save ${div(total - budget)} more.` : `${div(budget - total)} left after this purchase.`)
      + (swaps.length === 2 ? " Equip the two items together." : ""),
    budget: `${div(total)} total against your ${div(budget)} budget.`,
  };
}
