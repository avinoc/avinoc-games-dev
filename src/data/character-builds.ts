import { recentEpicBuilds } from "./epic-seven-builds.ts";

export type GuildWarAttackEvidence = {
  id: string;
  attack: [string, string, string];
  knownDefense: [string, string] | [string, string, string];
  evidence: { kind: "recorded_win" } | {
    kind: "tracked_matchup"; reportDate: string; wins: number; losses: number;
  };
};

export type CharacterBuild = {
  slug:string; name:string; tone:"epic"|"chaos"; gameName:string; archetype:string; context:string; patch:string;
  reviewed:string; confidence:string; note:string; cardLabel?:string;
  playTips?:string[];
  notice?:{label:string;detail:string;url:string;end:string};
  samples?:{name:string;mode:string;detail:string;label:string;url:string}[];
  portrait:{src:string;alt:string;width:number;height:number;credit:string;source:string;officialReference:string};
  rows:{label:string;value:string;detail?:string}[];
  uses?:{mode:string;names:string[];reason:string;source:{label:string;url:string}[]; guildWar?:GuildWarAttackEvidence}[];
  sources:{label:string;url:string}[];
};

export const epicBuilds:CharacterBuild[] = [{
  slug:"nil",name:"Nil",tone:"epic",gameName:"Epic Seven",
  archetype:"Earth Soul Weaver",context:"PvP attrition",patch:"8.8",
  reviewed:"2026-12-20",confidence:"Turn-two PvP",cardLabel:"Build to try",
  note:"Bulk first. High Effectiveness is matchup-specific.",
  playTips:[
    "Bring sustain or HP/DEF-scaling damage; Mist lowers allies’ Attack too.",
    "If you can absorb the opener, save S3 to strip two buffs before Fear.",
  ],
  portrait:{
    src:"assets/builds/nil.webp",alt:"Nil from Epic Seven",width:870,height:940,
    credit:"Smilegate / Super Creative, via Epic7Tools",
    source:"https://epic7tools.dev/heroes/nil/",
    officialReference:"https://www.youtube.com/watch?v=AQveoHJNWR0",
  },
  rows:[
    {label:"Final Molagora",value:"S1 +5 / S2 +5 / S3 +5 · 33 Mola",detail:"11 per skill before Friendship. S3: 4 turns."},
    {label:"Gear sets",value:"4 Counter + 2 Immunity",detail:"HP% neck and ring. Speed boots as needed. Health for more bulk."},
    {label:"Target stats",value:"25–28k HP · 1.7–1.9k DEF · 150–180 Speed",detail:"Skip Crit. Don’t chase Effectiveness."},
    {label:"Artifact option",value:"Dreamless Sleep",detail:"Cleanse/turn boost each: 60% at +15 (1 copy), 80% at +30 (6 total copies or use Bottles)."},
  ],
  uses:[
    {mode:"Guild War offense · with Lisette",names:["Nil + Lisette + Estelle"],
      reason:"Round 1 win vs Aube / Frieren / Psyche. Lisette heals; Estelle shares damage.",
      guildWar:{id:"nil-lisette-estelle-vs-aube-frieren-psyche",attack:["Nil","Lisette","Estelle"],knownDefense:["Aube","Frieren","Psyche"],evidence:{kind:"recorded_win"}},
      source:[{label:"1:30 replay",url:"https://www.youtube.com/watch?v=O5ImPGTBvBQ&t=90s"}]},
    {mode:"Guild War offense · no Lisette",names:["Nil + Mort + Perfumer Byblis"],
      reason:"Round 1 win into Psyche and Frieren. Matchup example, not win-rate data.",
      guildWar:{id:"nil-mort-perfumer-byblis-vs-psyche-frieren",attack:["Nil","Mort","Perfumer Byblis"],knownDefense:["Psyche","Frieren"],evidence:{kind:"recorded_win"}},
      source:[{label:"11:20 replay",url:"https://www.youtube.com/watch?v=O5ImPGTBvBQ&t=680s"},{label:"Nil’s GW data",url:"https://e7gw.xyz/hero/nil#guild-war"}]},
    {mode:"RTA · situational late pick",names:["Nil + Shepherd of the Dark Diene + Bunny Girl Mafia Yufine"],
      reason:"Core from a recorded win. Flex to the matchup; don’t blind pick Nil.",
      source:[{label:"Recorded draft",url:"https://www.youtube.com/watch?v=ni8VHovUyOY&t=1490s"},{label:"Early RTA results",url:"https://www.epic7rtastats.com/heroes/c1189"}]},
    {mode:"Hunt · skip for farming",names:[],
      reason:"Mist and S1 Venom target Heroes. No verified Hunt farm; keep your usual team.",
      source:[{label:"Skill text",url:"https://epic7tools.dev/heroes/nil/"}]},
  ],
  sources:[
    {label:"Official kit",url:"https://www.youtube.com/watch?v=AQveoHJNWR0"},
    {label:"Skill costs",url:"https://epic7tools.dev/heroes/nil/"},
    {label:"Dreamless Sleep proc rates",url:"https://epic7tools.dev/artifacts/dreamless-sleep/"},
    {label:"RTA gear reference",url:"https://e7rtabot.com/stats/nil"},
    {label:"PvP example",url:"https://www.youtube.com/watch?v=ni8VHovUyOY"},
  ],
}, ...recentEpicBuilds];

export const chaosBuilds:CharacterBuild[] = [{
  slug:"dahlia",name:"Dahlia",tone:"chaos",gameName:"Chaos Zero Nightmare",
  archetype:"Justice Hunter",context:"Promise LUV · Main DPS",patch:"Season 5",
  reviewed:"2026-12-20",confidence:"Endgame target",
  note:"600 ATK unlocks a Potential bonus. You don’t need it to start.",
  portrait:{
    src:"assets/builds/dahlia.webp",alt:"Dahlia from Chaos Zero Nightmare",width:804,height:924,
    credit:"Smilegate / Super Creative, via CZN Meta Decks",
    source:"https://cznmetadecks.com/characters/dahlia",
    officialReference:"https://www.youtube.com/watch?v=hvM62iSbvQI",
  },
  rows:[
    {label:"Fragments",value:"4 Veiled Radiance + 2 Executioner’s Tool",detail:"4: Crit · 5: Justice DMG or ATK% · 6: ATK%."},
    {label:"Partner",value:"Edelyn / Carroty"},
  ],
  uses:[
    {mode:"Dahlia carry",names:["Dahlia + Blazebell + Orlea"],
      reason:"Best fit for this preset: Blazebell supplies Bind, AP and draw; Orlea boosts the burst.",
      source:[{label:"Recorded E0 run",url:"https://www.youtube.com/watch?v=sMK3eU7O80I"}]},
    {mode:"Season 5 Justice trio",names:["Rossweisse + Blazebell + Dahlia"],
      reason:"When Rossweisse carries, switch Dahlia to Full Bloom support instead of this LUV preset.",
      source:[{label:"Recorded Justice trio",url:"https://www.youtube.com/watch?v=mhDVTtETxsU"},{label:"Support build notes",url:"https://www.prydwen.gg/chaos-zero-nightmare/characters/dahlia#decks"}]},
    {mode:"Older-unit alternative",names:["Dahlia + Mika + Cassius"],
      reason:"No Blazebell needed. Mika covers AP and healing; Cassius cycles cards.",
      source:[{label:"Recorded budget run",url:"https://www.youtube.com/watch?v=1QCR_riaBig"}]},
    {mode:"Upcoming · not tested",names:["Ethea · Dec 23"],
      reason:"Void Status support. Not a confirmed upgrade for a Justice Bind team.",
      source:[{label:"Official preview",url:"https://x.com/CZN_Official_EN/status/2133094783149355270"}]},
  ],
  sources:[
    {label:"Official kit",url:"https://page.onstove.com/chaoszeronightmare/en/view/14659038"},
    {label:"Save Data example",url:"https://tlnd.cc/blog/en/chaos-zero-nightmare/dahlia"},
    {label:"Gameplay",url:"https://www.youtube.com/watch?v=HKqV64rQtdw"},
    {label:"Potential data",url:"https://cznmetadecks.com/characters/dahlia"},
  ],
}];
