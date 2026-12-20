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
  change: "Arsonists are the campaign summoner pick. Move to a Spirit-supported spectre setup for maps, then consider Wasps for a higher-investment version.",
  stagePicks: {
    starter: {
      melee: { build: "charged-slash", step: "Start with Bloodied Blade into Charged Slash.", caution: "Upgrade your weapon as you go; don’t wait for Cyclone." },
      ranged: { build: "ice-shot", step: "Level into Ice Shot and Snipe for freeze-and-burst.", caution: "On bosses, freeze first and time Snipe." },
      magic: { build: "plant-oracle", step: "Start with a rare spell weapon; add Vines for tougher targets.", caution: "The full plant rotation comes together in Act 3." },
      summoning: { build: "arsonists", step: "Start with Skeleton Snipers, then transition into Arsonists in Act 1.", caution: "Expect a slower opening until you have minion levels and Spirit." },
    },
    reroll: {
      melee: { build: "whirling-monk", step: "Use Killing Palm on Hollow Focus bells for charges.", caution: "Ailith’s Chimes is optional; bossing still takes setup." },
      ranged: { build: "gas-arrow", step: "Buy the build-enabling bow before respeccing.", caution: "The Flame of Hope is required at level 50. Its quote isn’t the whole build cost." },
      magic: { build: "ed-lich", step: "Pick the early mapping variant to spread damage through packs.", caution: "Skip the low-life setup until you’ve priced its gear." },
      summoning: { build: "powered-zealot", step: "Switch to Powered Zealot spectres once the Spirit budget supports it.", caution: "Check reservation before you respec. Don’t price it like the high-Spirit Wasp setup." },
    },
    endgame: {
      melee: { build: "whirling-monk", step: "Keep Whirling Assault for maps; pair Hollow Form with Tempest Bell on hard fights.", caution: "Balance your elemental damage before committing to Trinity." },
      ranged: { build: "ice-shot", step: "Follow the endgame bow and defenses setup for ranged mapping.", caution: "A better bow doesn’t remove the freeze-and-Snipe timing on bosses." },
      magic: { build: "plant-oracle", step: "Scale spell levels, then compare staff and gem upgrades in PoB.", caution: "Budget the damage upgrades separately from your Energy Shield and resists." },
      summoning: { build: "wasp-spectres", step: "Follow Ghazzy’s high-budget spectre setup for a dedicated army.", caution: "Check the Spirit reservation and exact spectre before buying gear." },
    },
  },
  builds: [
    {
      id: "plant-oracle", name: "Plant Oracle", className: "Druid · Oracle",
      role: "Ranged clear + bosses",
      evidence: "Campaign guide + creator-reported T15 boss clear",
      reviewed: "2026-12-19",
      market: { item: "Screamcatcher", amount: 2, currency: "ex", basis: "Optional campaign weapon", stages: ["starter"],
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
      market: { item: "Ailith’s Chimes", amount: 6, currency: "ex", basis: "Optional charge gem", stages: ["reroll", "endgame"],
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
      id: "wasp-spectres", name: "Wasp Spectre Infernalist", className: "Witch · Infernalist",
      role: "High-budget minion army", evidence: "Creator’s gameplay and Dec 19 high-budget follow-up",
      reviewed: "2026-12-19",
      sources: [
        { label: "Ghazzy’s Spectre guide", url: "https://www.youtube.com/watch?v=E_SfMRhlzvE" },
        { label: "Ghazzy’s high-budget update", url: "https://www.youtube.com/watch?v=CMQKc594a20" },
      ],
    },
  ],
}];

export function stageChoices(snapshot, stage) {
  const picks = snapshot.stagePicks[stage];
  if (!picks) return [];
  return combatTypes.flatMap(type => {
    const choice = picks[type.id];
    const build = choice && snapshot.builds.find(entry => entry.id === choice.build);
    return build ? [{ type, build, step: choice.step, caution: choice.caution }] : [];
  });
}
