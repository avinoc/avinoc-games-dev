export type BuildSource = { id:string; kind:"Publisher"|"Skill data"|"Build data"|"Gameplay"|"Design reference"; label:string; url:string };
type Item = { name:string; label?:string; text:string };
type BuildBlock = { title:string; kicker?:string; rows:Item[]; sources:string[] };
export type CharacterBuild = {
  slug:string; name:string; tone:"epic"|"chaos"; gameName:string; archetype:string; context:string; patch:string;
  released:string; reviewed:string; confidence:string; summary:string; pick:string; warning:string;
  highlights:{label:string; value:string}[];
  steps:Item[];
  blocks:BuildBlock[];
  alternatives:BuildBlock[];
  sources:BuildSource[];
};

export const epicBuilds:CharacterBuild[] = [{
  slug:"nil", name:"Nil", tone:"epic", gameName:"Epic Seven",
  archetype:"5★ Earth Soul Weaver", context:"PvP attrition", patch:"8.8",
  released:"2026-12-17", reviewed:"2026-12-20", confidence:"Early build · provisional",
  summary:"A slow-fight damage pick. Build her to survive the poison cycle rather than trying to crit or outspeed every opener.",
  pick:"Start with Speed + Health and spend 3 Molagora on S3. Play a few matches before committing more.",
  warning:"Her mist hits allies too. Draft sustain and HP- or Defense-scaling teammates; don’t bring Nil as your healer.",
  highlights:[{label:"Start here",value:"+0 / +0 / +3"},{label:"Gear baseline",value:"Speed + Health"},{label:"Signature artifact",value:"Dreamless Sleep"}],
  steps:[
    {name:"Upgrade S3 first",text:"Wave of Venom +3 cuts its cooldown from 5 turns to 4. Awaken the skill for her turn push."},
    {name:"Tune speed and bulk",text:"Aim to move after your setup and survive to the next S3. Treat early ladder stats as context, not entry requirements."},
    {name:"Invest after testing",text:"S2 +5 raises the Attack gained per mist trigger from 250 to 350. Add it if Nil is doing real work on your teams."},
  ],
  blocks:[
    {title:"Molagora",kicker:"Spend order",sources:["nil-preview","nil-skill"],rows:[
      {name:"Starter · +0 / +0 / +3",label:"3 total",text:"Take the S3 cooldown first. No early points in S1 or S2 required for this setup."},
      {name:"Damage investment · +0 / +5 / +3",label:"14 total",text:"Max S2 for the stronger Attack ramp. Finish S3 for more direct damage before touching S1."},
    ]},
    {title:"Gear",kicker:"Main stats",sources:["nil-skill","nil-rta"],rows:[
      {name:"Speed + Health",label:"Baseline",text:"Speed boots; HP% or DEF% necklace; HP% ring, or Effectiveness if Fear is the reason you draft her."},
      {name:"Speed + Immunity / Hit",label:"Swap",text:"Use Immunity for opening protection or Hit for more debuff consistency. Skip crit rolls: neither damaging skill can crit."},
    ]},
    {title:"Stat priorities",kicker:"Starter vs observed",sources:["nil-preview","nil-rta"],rows:[
      {name:"Starter",text:"Speed to match your turn order, then HP and Defense. Add Effectiveness for Fear or Attack for damage; S3 already grants Effectiveness before the hit."},
      {name:"Early RTA gear reference",label:"Not minimums",text:"Observed bands include 158–222 Speed and 1,440–1,920 Defense, with 20,200+ HP appearing in the sample. These are separate distributions, not a single build or a reason to force a gear threshold."},
    ]},
    {title:"Artifact",kicker:"Best-supported fit",sources:["nil-preview","nil-artifact"],rows:[
      {name:"Dreamless Sleep",label:"Signature",text:"When Nil deals damage over time, it can cleanse an allied debuff and push Nil’s Combat Readiness. These are chance-based effects."},
      {name:"No proven budget default yet",text:"Don’t spend to chase the artifact on this card’s say-so. Reassess after testing your current sustain and the matchups you draft her into."},
    ]},
  ],
  alternatives:[{title:"Where I’d try her first",sources:["nil-gameplay","nil-rta"],rows:[
    {name:"Arena and Guild War",text:"Start where you can choose the matchup. Favor opponents that allow a longer fight, and allies that can tolerate the mist."},
    {name:"RTA",text:"Try a later pick into a slower draft. Early gear observations mix different plans; they don’t establish a universal best set."},
  ]}],
  sources:[
    {id:"nil-release",kind:"Publisher",label:"December 17 update",url:"https://page.onstove.com/epicseven/global/view/14670002"},
    {id:"nil-preview",kind:"Publisher",label:"Nil official hero preview",url:"https://www.youtube.com/watch?v=AQveoHJNWR0"},
    {id:"nil-skill",kind:"Skill data",label:"Epic7Tools skill levels and costs",url:"https://epic7tools.dev/heroes/nil/"},
    {id:"nil-artifact",kind:"Skill data",label:"Dreamless Sleep effect",url:"https://epic7tools.dev/artifacts/dreamless-sleep/"},
    {id:"nil-rta",kind:"Build data",label:"E7 RTA Bot gear observations",url:"https://e7rtabot.com/stats/nil"},
    {id:"nil-gameplay",kind:"Gameplay",label:"Release-week PvP matches",url:"https://www.youtube.com/watch?v=ni8VHovUyOY"},
  ],
}];

export const chaosBuilds:CharacterBuild[] = [{
  slug:"dahlia", name:"Dahlia", tone:"chaos", gameName:"Chaos Zero Nightmare",
  archetype:"5★ Justice Hunter", context:"Main DPS · Promise LUV", patch:"Galactic Disaster S5",
  released:"2026-12-02", reviewed:"2026-12-20", confidence:"Starter · community-tested route",
  summary:"Build around a reliable Promise LUV turn first. Chase an optimized save only after the deck can consistently set up that hit.",
  pick:"Run the Promise LUV version at E0. Prioritize the cards that build Anticipation before chasing copies or perfect gear.",
  warning:"Full Bloom is a separate, more AP-hungry build. Don’t mix the two plans just because both use Dahlia.",
  highlights:[{label:"Starter archetype",value:"Promise LUV"},{label:"Memory Fragments",value:"4 Veiled + 2 Executioner"},{label:"Partner",value:"Edelyn / Carroty"}],
  steps:[
    {name:"Set up Pursuit",text:"Take the Blooming Charge Epiphany that creates Pursuit."},
    {name:"Build Anticipation",text:"Favor the Blast Bouquet variant with Anticipation and extra hits; use Wildflower to support the buildup."},
    {name:"VOW before LUV",text:"Choose the Promise VOW upgrade that improves the next LUV, then play VOW before the payoff."},
  ],
  blocks:[
    {title:"Cards & Epiphanies",kicker:"Keep the loop",sources:["dahlia-release","dahlia-build","dahlia-video"],rows:[
      {name:"Blooming Charge → Blast Bouquet",label:"Core",text:"Pursuit creation on Charge; Anticipation / extra-hit line on Bouquet."},
      {name:"Wildflower → Promise VOW → LUV",label:"Payoff",text:"Choose Wildflower’s Anticipation-per-Bind line and VOW’s next-LUV buff. Cut generic starter attacks or guard once the team covers those roles."},
    ]},
    {title:"Memory Fragments",kicker:"Main stats",sources:["dahlia-build","dahlia-video","dahlia-data"],rows:[
      {name:"Veiled Radiance 4 + Executioner’s Tool 2",label:"Baseline",text:"Slot 4: Crit Rate or Crit Damage. Slot 5: Justice Damage or ATK%. Slot 6: ATK%."},
      {name:"600 ATK",label:"Potential breakpoint",text:"Aim for this when working toward the relevant Justice damage Potential. It isn’t a minimum requirement to start using Dahlia."},
    ]},
    {title:"Partner & team",kicker:"Slot in",sources:["dahlia-release","dahlia-build","dahlia-video"],rows:[
      {name:"Edelyn",label:"Signature",text:"Use Edelyn if you have her. Carroty is the 4★ fallback."},
      {name:"Dahlia / Blazebell / Orlea",label:"Main DPS",text:"Try this as a starting lineup. Rossweisse is a different setup if Dahlia is there as a secondary damage dealer."},
    ]},
    {title:"Chaos equipment",kicker:"Farming priorities",sources:["dahlia-build","dahlia-video"],rows:[
      {name:"Celestial Bulwark",label:"Farm first",text:"One farm can cover three slots: Fragment of Condensed Radiance (weapon), Crown of Corruption (armor), and Overloaded Power Engine (accessory)."},
      {name:"Senectus Intrusion",label:"Weapon alternative",text:"Farm Intellect of Discord for a general Attack boost. Keep the Bulwark weapon if you’re building around Bind crit damage."},
    ]},
  ],
  alternatives:[{title:"From starter to optimized save",sources:["dahlia-build","dahlia-video","dahlia-data"],rows:[
    {name:"Starter · E0",text:"Take the core Epiphanies in order. Prioritize Potential for signature cards and crit over cards you plan to cut."},
    {name:"Optimized",text:"Favor extra Bouquet and VOW copies once the core works. E2 can smooth Anticipation; don’t treat dupes or rare cost-reduction rolls as requirements."},
    {name:"Full Bloom alternative",text:"Switch builds only if the lineup can fund the extra AP. The linked gameplay guide shows the alternative; this card prioritizes the lower-friction LUV route."},
  ]}],
  sources:[
    {id:"dahlia-release",kind:"Publisher",label:"Smilegate December release",url:"https://www.prnewswire.com/news-releases/chaos-zero-nightmare-rolls-out-third-content-update-for-galactic-disaster-season-5-introducing-its-first-ever-multiplayer-mode-in-beta-302954132.html"},
    {id:"dahlia-patch",kind:"Publisher",label:"December 2 update notes",url:"https://page.onstove.com/chaoszeronightmare/en/view/14659038"},
    {id:"dahlia-build",kind:"Gameplay",label:"TLND’s Promise LUV Save Data guide",url:"https://tlnd.cc/blog/en/chaos-zero-nightmare/dahlia"},
    {id:"dahlia-video",kind:"Gameplay",label:"Dahlia release-day walkthrough",url:"https://www.youtube.com/watch?v=HKqV64rQtdw"},
    {id:"dahlia-data",kind:"Skill data",label:"Dahlia card and Potential data",url:"https://cznmetadecks.com/characters/dahlia"},
    {id:"dahlia-layout",kind:"Design reference",label:"Kozmic Plays Gacha build sheet (layout reference)",url:"https://docs.google.com/spreadsheets/d/1TCnQx7I5vzDOJebeqhzQNdfukkfGsGcDLkks7_BI8Xc/edit?gid=250145433#gid=250145433"},
  ],
}];
