export const league = {
  name: "Conquerors of Wraeclast",
  mode: "Softcore Trade",
  launch: "2026-12-11T19:00:00Z",
  launchSource: "https://pathofexile2.com/en/news/93",
  priceSource: "https://poe.ninja/docs/api",
};

export const lenses = [
  { id: "all", label: "All builds" },
  { id: "starter", label: "Fresh start" },
  { id: "reroll", label: "Budget reroll" },
  { id: "endgame", label: "Endgame" },
];

export const combatTypes = [
  { id: "melee", label: "Melee", icon: "blade" },
  { id: "ranged", label: "Ranged", icon: "ice" },
  { id: "magic", label: "Magic", icon: "plants" },
  { id: "summoning", label: "Summoning", icon: "summon" },
];

// Keep this record intact when adding the next checkpoint. A source's date is not a playtest date.
export const snapshots = [{
  id: "2026-12-20",
  label: "Week 2 · Dec 20",
  patch: "1.0.0c",
  patchSource: "https://pathofexile2.com/br/community/post/12865",
  change: "Explosive Concoction and Vaal Guard / Wasp Infernalist replace the two provisional endgame picks. Both have timestamped boss and hard-content showcases.",
  stagePicks: {
    starter: {
      melee: { build: "charged-slash", step: "Start with Bloodied Blade into Charged Slash.", caution: "Upgrade your weapon as you go; don’t wait for Cyclone." },
      ranged: { build: "ice-shot", step: "Level into Ice Shot and Snipe for freeze-and-burst.", caution: "On bosses, freeze first and time Snipe." },
      magic: { build: "ed-lich", step: "Level with Essence Drain and Contagion to spread damage through packs.", caution: "Use the campaign setup; leave low-life gear for later." },
      summoning: { build: "arsonists", step: "Start with Skeleton Snipers, then transition into Arsonists in Act 1.", caution: "Expect a slower opening until you have minion levels and Spirit." },
    },
    reroll: {
      melee: { build: "whirling-monk", step: "Use Killing Palm on Hollow Focus bells for charges.", caution: "Ailith’s Chimes is optional; bossing still takes setup." },
      ranged: { build: "gas-arrow", step: "Buy the build-enabling bow before respeccing.", caution: "The Flame of Hope is required at level 50. Its quote isn’t the whole build cost." },
      magic: { build: "plant-oracle", step: "Start with a rare spell weapon. Entangle clears, and Vines handles tougher targets.", caution: "A path into maps, not proof of pinnacle or 200% Delirium performance." },
      summoning: { build: "powered-zealot", step: "Switch to Powered Zealot spectres once the Spirit budget supports it.", caution: "Check reservation before you respec. Don’t price it like the high-Spirit Wasp setup." },
    },
    endgame: {
      melee: { build: "agnar-eviscerate", step: "Start with Lazy Exile’s exact filmed variant, not the pricier guide variant.",
        caution: "The creator’s ~5 div is a dated build cost, not a current quote.",
        proof: {
          pinnacle: { text: "Bodach and Raven Trickster clears (creator’s showcase)", url: "https://www.youtube.com/watch?v=qjxL_h0ah8o" },
          juice: { text: "200% Delirium Abyss · 10:59", url: "https://www.youtube.com/watch?v=qjxL_h0ah8o&t=659s" },
        } },
      ranged: { build: "explosive-concoction", step: "A ranged flask-throwing attack. Use the showcased banner and mana-flask sustain setup.",
        caution: "The footage is for the configured Pathfinder, not an entry-budget variant.",
        proof: {
          pinnacle: { text: "Pinnacle boss montage · opening", url: "https://www.youtube.com/watch?v=hIBrgN2Fon4&t=0s" },
          juice: { text: "200% Delirious T16 · 5:45", url: "https://www.youtube.com/watch?v=hIBrgN2Fon4&t=345s" },
        } },
      magic: { build: "spark-comet", step: "Use Bigdaddy’s endgame Spark/Comet setup as the reference, not its budget variant.",
        caution: "The clips establish the content it can tackle, not how cheaply or consistently it farms it.",
        proof: {
          pinnacle: { text: "Uber boss clips · video opening", url: "https://www.youtube.com/watch?v=56zsTAX5Ahc" },
          juice: { text: "Live 200% Delirium map · 3:12", url: "https://www.youtube.com/watch?v=56zsTAX5Ahc&t=192s" },
        } },
      summoning: { build: "lugohq-spectres", step: "Use LugoHQ’s Vaal Guard and Gargantuan Wasp setup from the showcase.",
        caution: "The hard-content evidence is final-wave Simulacrum, not a measured 200% Delirium mapping run.",
        proof: {
          pinnacle: { text: "Raven Trickster · 6:34", url: "https://www.youtube.com/watch?v=ZfNQ4_jUk38&t=394s" },
          juice: { text: "Wave 7 Simulacrum · 5:05", url: "https://www.youtube.com/watch?v=ZfNQ4_jUk38&t=305s" },
        } },
    },
  },
  builds: [
    {
      id: "plant-oracle", name: "Plant Oracle", className: "Druid · Oracle",
      role: "Ranged clear + bosses",
      evidence: "Campaign guide + creator-reported T15 boss clear",
      reviewed: "2026-12-19",
      market: { item: "Screamcatcher", amount: 2, currency: "ex", basis: "Optional campaign weapon", stages: ["reroll"],
        checked: "2026-12-20", url: "https://poe.ninja/poe2/economy/conquerorsofwraeclast/unique-weapons/screamcatcher-roaring-staff" },
      sources: [
        { label: "Raxx’s leveling guide", url: "https://mobalytics.gg/poe-2/builds/plant-oracle-druid-leveling-build-guide" },
        { label: "Raxx’s endgame update", url: "https://mobalytics.gg/poe-2/builds/plant-druid-oracle-endgame-guide" },
      ],
      local: { label: "Upgrade tracker", url: "poe2/builds/plant-oracle/#upgrade-tracker" },
    },
    {
      id: "ed-lich", name: "ED / Contagion Lich", className: "Witch · Lich",
      role: "Damage-over-time clear",
      evidence: "Leveling and T1–T15 setups from the guide author",
      reviewed: "2026-12-19",
      sources: [{ label: "DEADRABB1T’s guide", url: "https://mobalytics.gg/poe-2/builds/chaos-dot-lich-starter-deadrabbit" }],
    },
    {
      id: "whirling-monk", name: "Whirling Assault Monk", className: "Monk · Martial Artist",
      role: "Melee mapping",
      evidence: "Separate early-map and endgame setups in the guide",
      reviewed: "2026-12-18",
      market: { item: "Ailith’s Chimes", amount: 6, currency: "ex", basis: "Optional charge gem", stages: ["reroll"],
        checked: "2026-12-20", url: "https://poe.ninja/poe2/economy/conquerorsofwraeclast/lineage-support-gems/ailiths-chimes" },
      sources: [{ label: "PaintMaster’s guide", url: "https://mobalytics.gg/poe-2/builds/martial-artist-monk-build-league-starter-to-endgame" }],
    },
    {
      id: "ice-shot", name: "Ice Shot Deadeye", className: "Ranger · Deadeye",
      role: "Ranged clear",
      evidence: "Post-launch leveling and endgame guides",
      reviewed: "2026-12-20",
      sources: [
        { label: "Fubgun’s Ice Shot guide", url: "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye" },
        { label: "Leveling and Snipe timing", url: "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye-leveling-guide" },
      ],
    },
    {
      id: "charged-slash", name: "Charged Slash Duelist", className: "Duelist · Master at Arms",
      role: "Melee campaign",
      evidence: "Two creator guides; less evidence for endgame",
      reviewed: "2026-12-19",
      sources: [
        { label: "PaintMaster’s progression", url: "https://mobalytics.gg/poe-2/builds/cyclone-duelist-build-leveling-starter" },
        { label: "Rob’s Cyclone follow-up", url: "https://mobalytics.gg/poe-2/builds/robs-bleed-spin-2-win-cyclone-duelist" },
      ],
    },
    {
      id: "gas-arrow", name: "Gas Arrow Infiltrator", className: "Shadow · Infiltrator",
      role: "Bow clear", evidence: "Creator’s level-50 transition and progression variants",
      reviewed: "2026-12-20",
      market: { item: "The Flame of Hope", amount: 54, currency: "ex", basis: "Required bow · uncorrupted estimate", stages: ["reroll"], checked: "2026-12-20",
        url: "https://poe.ninja/poe2/economy/conquerorsofwraeclast/unique-weapons/the-flame-of-hope-tribal-bow" },
      sources: [{ label: "Fubgun’s Gas Arrow guide", url: "https://mobalytics.gg/poe-2/builds/gas-arrow-shadow" }],
    },
    {
      id: "arsonists", name: "Arsonist Infernalist", className: "Witch · Infernalist",
      role: "Campaign minion army", evidence: "Act 1–6 creator leveling guide",
      reviewed: "2026-12-16",
      sources: [{ label: "AaronActionRPG’s guide", url: "https://mobalytics.gg/poe-2/builds/aaron-action-rpg-minion-infernalist-levelling" }],
    },
    {
      id: "powered-zealot", name: "Powered Zealot Infernalist", className: "Witch · Infernalist",
      role: "Spectre minion army", evidence: "Creator’s early-to-mid endgame progression and build demonstration",
      reviewed: "2026-12-13",
      sources: [
        { label: "Mattjestic’s progression", url: "https://mobalytics.gg/poe-2/builds/god-slayer-minions-mattjestic" },
        { label: "Spectre build demonstration", url: "https://www.youtube.com/watch?v=uwVend6Z3h0" },
      ],
    },
    {
      id: "agnar-eviscerate", name: "Agnar Eviscerate Assassin", className: "Shadow · Assassin",
      role: "Melee burst", evidence: "Dec 19 gameplay and shopping breakdown",
      reviewed: "2026-12-19",
      sources: [{ label: "Lazy Exile’s filmed setup", url: "https://www.youtube.com/watch?v=qjxL_h0ah8o&t=357s" }],
    },
    {
      id: "explosive-concoction", name: "Explosive Concoction Pathfinder", className: "Ranger · Pathfinder",
      role: "Ranged projectile attacks", evidence: "Dec 20 boss footage, T16 Delirium and the matching gear setup",
      reviewed: "2026-12-20",
      sources: [{ label: "TheMehmetBozlak’s gear and gems", url: "https://www.youtube.com/watch?v=hIBrgN2Fon4&t=84s" }],
    },
    {
      id: "spark-comet", name: "Spark / Comet Varashta", className: "Sorceress · Disciple of Varashta",
      role: "Triggered spells", evidence: "Dec 19 footage and a separate endgame gear profile",
      reviewed: "2026-12-19",
      sources: [{ label: "Bigdaddy’s endgame guide", url: "https://mobalytics.gg/poe-2/builds/crit-spark-starter-bigdaddy" }],
    },
    {
      id: "lugohq-spectres", name: "Vaal Guard / Wasp Infernalist", className: "Witch · Infernalist",
      role: "Spectre army", evidence: "Dec 19 showcase and linked build planner",
      reviewed: "2026-12-19",
      sources: [{ label: "LugoHQ’s build and full showcase", url: "https://www.youtube.com/watch?v=ZfNQ4_jUk38" }],
    },
  ],
}];

export function stageChoices(snapshot, stage) {
  const picks = snapshot.stagePicks[stage];
  if (!picks) return [];
  return combatTypes.flatMap(type => {
    const choice = picks[type.id];
    const build = choice && snapshot.builds.find(entry => entry.id === choice.build);
    const proof = choice?.proof;
    return build ? [{ type, build, step: choice.step, caution: choice.caution, proof, both: Boolean(proof?.pinnacle && !proof.pinnacle.older && proof?.juice && !proof.juice.older) }] : [];
  });
}
