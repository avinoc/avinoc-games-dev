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

export const tiers = {
  pick: { label: "Recommended", order: 0 },
  conditional: { label: "Conditional", order: 1 },
  watch: { label: "Watchlist", order: 2 },
};

// Keep this record intact when adding the next checkpoint. A source's date is not a playtest date.
export const snapshots = [{
  id: "2026-12-20",
  label: "Week 2 · Dec 20",
  patch: "1.0.0c",
  patchSource: "https://pathofexile2.com/br/community/post/12865",
  change: "First snapshot. Screamcatcher is a cheap alternative to a rare spell weapon. Save the Cluster Trap swap for after the third Ascendancy.",
  picks: {
    all: { build: "plant-oracle", text: "Starting from scratch? Plant Oracle is my first pick. Pick ED/Contagion instead if you like spreading damage through packs." },
    starter: { build: "plant-oracle", text: "Plant Oracle gets my pick for a late start: clear from range, use a rare spell weapon, and keep the same build into maps." },
    reroll: { build: "whirling-monk", text: "Try Whirling Assault for a melee reroll. Use Killing Palm for charges before paying for the deluxe setup." },
    endgame: { build: "plant-oracle", text: "Plant Oracle is the most documented endgame path here. Cluster Trap is the alternative if you already have the third Ascendancy." },
  },
  builds: [
    {
      id: "plant-oracle", name: "Plant Oracle", className: "Druid · Oracle", icon: "plants",
      lenses: { starter: "pick", reroll: "pick", endgame: "pick" },
      role: "Ranged clear + bosses", cost: "Rare spell weapon to start",
      fit: "Entangle clears packs; add Thrashing Vines for tougher targets.",
      caveat: "Endgame gem levels and staff upgrades are separate investments.",
      evidence: "Campaign guide + creator-reported T15 boss clear",
      reviewed: "2026-12-19",
      market: { item: "Screamcatcher", amount: 2, currency: "ex", basis: "Optional campaign weapon",
        checked: "2026-12-20", url: "https://poe.ninja/poe2/economy/conquerorsofwraeclast/unique-weapons/screamcatcher-roaring-staff" },
      sources: [
        { label: "Raxx’s leveling guide", url: "https://mobalytics.gg/poe-2/builds/plant-oracle-druid-leveling-build-guide" },
        { label: "Raxx’s endgame update", url: "https://mobalytics.gg/poe-2/builds/plant-druid-oracle-endgame-guide" },
      ],
      local: { label: "Upgrade tracker", url: "poe2/builds/plant-oracle/#upgrade-tracker" },
    },
    {
      id: "ed-lich", name: "ED / Contagion Lich", className: "Witch · Lich", icon: "rot",
      lenses: { starter: "pick", reroll: "pick", endgame: "conditional" },
      role: "Damage-over-time clear", cost: "Start with the leveling setup",
      fit: "Spread damage through packs instead of targeting every enemy.",
      caveat: "Use the early mapping setup first. Low-life gear is a separate endgame path.",
      evidence: "Leveling and T1–T15 setups from the guide author",
      reviewed: "2026-12-19",
      sources: [{ label: "DEADRABB1T’s guide", url: "https://mobalytics.gg/poe-2/builds/chaos-dot-lich-starter-deadrabbit" }],
    },
    {
      id: "whirling-monk", name: "Whirling Assault Monk", className: "Monk · Martial Artist", icon: "wind",
      lenses: { starter: "conditional", reroll: "pick", endgame: "conditional" },
      role: "Melee mapping", cost: "Deluxe charge setup optional",
      fit: "Spin through maps. Killing Palm on Hollow Focus bells is the cheaper charge route.",
      caveat: "Bossing adds setup. Don’t buy Ailith’s Chimes just to start.",
      evidence: "Separate early-map and endgame setups in the guide",
      reviewed: "2026-12-18",
      market: { item: "Ailith’s Chimes", amount: 6, currency: "ex", basis: "Optional charge gem",
        checked: "2026-12-20", url: "https://poe.ninja/poe2/economy/conquerorsofwraeclast/lineage-support-gems/ailiths-chimes" },
      sources: [{ label: "PaintMaster’s guide", url: "https://mobalytics.gg/poe-2/builds/martial-artist-monk-build-league-starter-to-endgame" }],
    },
    {
      id: "ice-shot", name: "Ice Shot Deadeye", className: "Ranger · Deadeye", icon: "ice",
      lenses: { starter: "conditional", reroll: "conditional", endgame: "pick" },
      role: "Ranged clear", cost: "Price the bow before rerolling",
      fit: "Freeze packs from range. Ice Shot has a separate leveling route.",
      caveat: "Boss damage depends on freezing the target and timing Snipe.",
      evidence: "Post-launch leveling and endgame guides",
      reviewed: "2026-12-20",
      sources: [
        { label: "Fubgun’s Ice Shot guide", url: "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye" },
        { label: "Leveling and Snipe timing", url: "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye-leveling-guide" },
      ],
    },
    {
      id: "cluster-trap", name: "Cluster Trap Infiltrator", className: "Shadow · Infiltrator", icon: "trap",
      lenses: { starter: "watch", reroll: "conditional", endgame: "pick" },
      role: "Trap progression", cost: "Six Ascendancy points for the swap",
      fit: "A clear upgrade path if you already leveled a trap Shadow.",
      caveat: "Stay on Freezing and Concussive Trap until Maligaro’s Workshop.",
      evidence: "Creator’s level 65, 75 and 90 variants",
      reviewed: "2026-12-18",
      sources: [{ label: "Fubgun’s trap progression", url: "https://mobalytics.gg/poe-2/builds/fubgun-shadow-endgame-build-guide" }],
    },
    {
      id: "charged-slash", name: "Charged Slash Duelist", className: "Duelist · Master at Arms", icon: "blade",
      lenses: { starter: "conditional", reroll: "watch", endgame: "watch" },
      role: "Melee campaign", cost: "Weapon damage matters",
      fit: "Use Bloodied Blade into Charged Slash for stance-based melee.",
      caveat: "Treat Cyclone as a later option, not a reason to pay for a reroll.",
      evidence: "Two creator guides; less evidence for endgame",
      reviewed: "2026-12-19",
      sources: [
        { label: "PaintMaster’s progression", url: "https://mobalytics.gg/poe-2/builds/cyclone-duelist-build-leveling-starter" },
        { label: "Rob’s Cyclone follow-up", url: "https://mobalytics.gg/poe-2/builds/robs-bleed-spin-2-win-cyclone-duelist" },
      ],
    },
  ],
}];

export function rankBuilds(snapshot, lens = "all") {
  if (lens === "all" || !lenses.some(option => option.id === lens)) return snapshot.builds.slice();
  return snapshot.builds.filter(build => build.lenses[lens]).sort((a,b) => tiers[a.lenses[lens]].order - tiers[b.lenses[lens]].order);
}
