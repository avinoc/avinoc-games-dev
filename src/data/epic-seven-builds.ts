import type { CharacterBuild } from "./character-builds.ts";

const you=(id:string,t?:number)=>`https://www.youtube.com/watch?v=${id}${t===undefined?"":`&t=${t}s`}`;
const tools=(hero:string)=>`https://epic7tools.dev/heroes/${hero}/`;
const rta=(hero:string)=>`https://e7rtabot.com/stats/${hero}`;
const build=(meta:{slug:string;name:string;official:string;className:string;patch:string;size:[number,number]}, data:Pick<CharacterBuild,"context"|"confidence"|"note"|"rows"|"playTips"|"uses"|"samples"|"sources"|"notice">):CharacterBuild=>({
  slug:meta.slug,name:meta.name,tone:"epic",gameName:"Epic Seven",archetype:meta.className,patch:meta.patch,
  reviewed:"2026-12-20",cardLabel:"Build to try",...data,
  portrait:{src:`assets/builds/${meta.slug}.webp`,alt:`${meta.name} from Epic Seven`,width:meta.size[0],height:meta.size[1],
    credit:"Smilegate / Super Creative, via Epic7Tools",source:tools(meta.slug),officialReference:meta.official},
  sources:[{label:"Official kit",url:meta.official},...data.sources,{label:"Smilegate RTA Hero Analysis",url:"https://epic7.onstove.com/en/gg/herorecord"}],
});
const psyche="psyche", cecilia="bunny-girl-maid-cecilia", yufine="bunny-girl-mafia-yufine", moro="bunny-girl-great-detective-moro";

export const recentEpicBuilds = [
  build({slug:psyche,name:"Psyche",className:"Aether Knight",patch:"8.8",size:[800,957],official:"https://newsroom.smilegate.com/eng/1796975802"},{
    context:"Turn-two front line · DEF scaling",confidence:"Guild War & RTA",note:"Bulk before ER.",
    rows:[
      {label:"Final Molagora",value:"S1 +8 / S2 — / S3 +7 · 33 Mola",detail:"S3 +7: 100% debuff chance."},
      {label:"Gear sets",value:"2 Defense + 2 Health + 2 Immunity",detail:"Alternate: 2 Defense + 2 Immunity + 2 Resist. HP% neck/ring · DEF% or Speed boots."},
      {label:"Turn-two targets",value:"2,100+ DEF · ~20k HP · 100–150% ER",detail:"~105–120 Speed (slow build). Skip Crit, ATK, Effectiveness."},
      {label:"Artifact",value:"Elbris Ritual Sword",detail:"+15: 15% counter when an ally is attacked. +30: 20%."},
    ],
    playTips:["Don’t rely on allied turn-meter pushes before she transforms; her passive suppresses them.",
      "Try the Resist pair or an ER ring if HP and DEF hold. S3 ignores ER; Transcendent maxes Crit."],
    notice:{label:"Psyche’s Revelation",detail:"Six-star awakening: 35 MolaGora. Reach 2,100 DEF: 10 Tribute of Genesis. Ends Jan 7, 02:59 UTC.",url:"https://page.onstove.com/epicseven/global/view/14670033",end:"2027-01-07T02:59:00Z"},
    uses:[
      {mode:"Guild War defense · recorded",names:["Aube + Frieren + Psyche"],reason:"Vikchun’s opposing defense. Nil / Lisette / Estelle beat it in this round.",
       source:[{label:"Vikchun · matchup at 1:30",url:you("O5ImPGTBvBQ",90)}]},
      {mode:"Guild War offense · community data",names:["Notos + Psyche + Wretched Rose"],reason:"307–5 vs Aubade Ludwig / Lisette / Midnight Gala Lilias in E7GW’s Dec. 18 report. Gear and guild rank aren’t documented.",
       guildWar:{id:"notos-psyche-wretched-rose-vs-ludwig-lisette-lilias",attack:["Notos","Psyche","Wretched Rose"],knownDefense:["Aubade Ludwig","Lisette","Midnight Gala Lilias"],evidence:{kind:"tracked_matchup",reportDate:"2026-12-18",wins:307,losses:5}},
       source:[{label:"E7GW · exact matchup",url:"https://e7gw.xyz/counters?d1=Aubade+Ludwig&d2=Lisette&d3=Midnight+Gala+Lilias"}]},
    ],
    samples:[
      {name:"azallea",mode:"RTA",detail:"2 Defense / 2 Health / 2 Immunity. 31,100 HP · 2,428 DEF · 107 Speed · 172% ER (SSS imprint). Noble Oath +30.",label:"Build at 1:26",url:you("AJlG-hnkRXU",86)},
      {name:"Grass Angel",mode:"Faster variant",detail:"Speed with A Precious Connection instead of Elbris.",label:"Gear at 12:10",url:you("7CBXKlzaZFQ",730)},
      {name:"Gear usage",mode:"RTA sample",detail:"Dec. 20: 30% of sampled builds land at 90–158% ER. Resist sets appear, but azallea gets high ER without one.",label:"RTA stat and gear data",url:rta(psyche)},
    ],
    sources:[{label:"Skill costs",url:tools(psyche)},{label:"Elbris upgrade rates",url:"https://epic7db.com/artifacts/elbris-ritual-sword"},{label:"RTA gear",url:rta(psyche)}],
  }),
  build({slug:cecilia,name:"Bunny Girl Maid Cecilia",className:"Earth Soul Weaver",patch:"8.7",size:[728,1040],official:you("W-CFllmdJrc")},{
    context:"Reactive sustain · turn two",confidence:"RTA & Arena",note:"Prioritize bulk. Pursuit boosts her additional damage.",
    rows:[
      {label:"Final Molagora",value:"S1 +5 / S2 +5 / S3 +5 · 33 Mola",detail:"11 each. S2 self-push reaches 50%; S3 cooldown drops to 4 turns."},
      {label:"Gear sets",value:"2 Pursuit + 2 Health + 2 Immunity",detail:"HP% neck/ring · HP% or Speed boots."},
      {label:"Target stats",value:"24–28k HP · 1.6–1.9k DEF",detail:"150–175 Speed; bulk first."},
      {label:"Artifact",value:"Covert Service",detail:"10% HP. Soulburn pushes 12% at +15; 16% after 5 limit breaks."},
    ],
    playTips:["At 50 Fighting Spirit, Soulburn S1 for a free team heal and cleanse; it also triggers Covert Service.",
      "If you don’t need the cleanse, bank Fighting Spirit for S3’s extra damage and two-buff strip."],
    uses:[
      {mode:"Guild War offense · replayed",names:["Maid Cecilia + Lisette + Mafia Yufine"],reason:"Paladia won this round against Lone Wolf Peira / Kawerik / Rhianna and Luciella.",
       guildWar:{id:"cecilia-lisette-yufine-vs-peira-kawerik-rhianna",attack:["Bunny Girl Maid Cecilia","Lisette","Bunny Girl Mafia Yufine"],knownDefense:["Lone Wolf Peira","Kawerik","Rhianna and Luciella"],evidence:{kind:"recorded_win"}},
       source:[{label:"White Heart, Blanc · lineup at 7:10",url:you("9zpWXDHMbis",430)}]},
      {mode:"Guild War offense · without Lisette",names:["Maid Cecilia + Hecate + Desert Jewel Basar"],reason:"Won against Maid Cecilia / Lisette / Rhianna and Luciella. Cecilia used Final Feast early; Hecate helped finish Lisette.",
       guildWar:{id:"cecilia-hecate-basar-vs-cecilia-lisette-rhianna",attack:["Bunny Girl Maid Cecilia","Hecate","Desert Jewel Basar"],knownDefense:["Bunny Girl Maid Cecilia","Lisette","Rhianna and Luciella"],evidence:{kind:"recorded_win"}},
       source:[{label:"Mythical Edits · round at 8:50",url:you("mgo2I-8hzS0",530)}]},
      {mode:"Guild War defense · tracked",names:["Maid Cecilia + Lisette + Midnight Gala Lilias"],reason:"A recorded high-Resistance trap matchup. This is a defense example, not the build above.",
       source:[{label:"E7GW · defense report and loadout",url:"https://e7gw.xyz/counters?d1=Bunny+Girl+Maid+Cecilia&d2=Lisette&d3=Midnight+Gala+Lilias"}]},
      {mode:"RTA · recorded pairing",names:["Maid Cecilia + School Nurse Yulha"],reason:"Grass Angel pairs them in RTA. This isn’t a Guild War trio.",
       source:[{label:"Grass Angel · RTA replay",url:you("2dGw8F-2rZQ")}]},
      {mode:"Arena offense · recorded",names:[],reason:"See how a slower Cecilia plays through the opener in azallea’s Arena run.",
       source:[{label:"azallea · match at 10:46",url:you("JUdFNLCEJG8",646)}]},
    ],
    samples:[
      {name:"White Heart, Blanc",mode:"Paladia Guild War",detail:"2 Pursuit / 2 Health / 2 Immunity. 30,069 HP · 1,719 DEF · 190 Speed · 31% ER.",label:"Post-match build at 12:20",url:you("9zpWXDHMbis",740)},
      {name:"Grass Angel",mode:"Speed variant",detail:"4 Speed / 2 Pursuit. 27,676 HP · 1,550 DEF · 232 Speed · 37% ER. Covert Service +15.",label:"Gear at 9:22",url:you("rhhIvo_Zw2E",562)},
      {name:"azallea",mode:"Arena offense",detail:"A bulk-first alternative to the Speed setup.",label:"Gear at 5:41",url:you("JUdFNLCEJG8",341)},
      {name:"Gear usage",mode:"RTA sample",detail:"Pursuit pairs with both Speed and two defensive sets.",label:"RTA gear data",url:rta(cecilia)},
    ],
    sources:[{label:"Skill costs",url:tools(cecilia)},{label:"Covert Service upgrade rates",url:"https://epic7tools.dev/artifacts/covert-service/"},{label:"RTA gear",url:rta(cecilia)}],
  }),
  build({slug:yufine,name:"Bunny Girl Mafia Yufine",className:"Ice Knight",patch:"8.7",size:[597,943],official:you("nnn3L8gc3w0")},{
    context:"Protect and push your carry",confidence:"Turn-two PvP",note:"Counter trades Speed for return hits.",
    rows:[
      {label:"Final Molagora",value:"S1 +5 / S2 +5 / S3 +5 · 33 Mola",detail:"Starts at 60 Spirit. S3 pushes 50%."},
      {label:"Gear sets",value:"4 Speed + 2 Immunity",detail:"HP% neck/ring · Speed boots. ER ring if needed."},
      {label:"Target stats",value:"24–28k HP · 1.4–1.7k DEF",detail:"165–185 Speed; tune ahead of carry. Skip crit."},
      {label:"Artifact",value:"A Boss’s Dignity",detail:"+15: 37.5% ER, 75% push proc. +30: 50% ER, 100% when debuff-free."},
    ],
    playTips:["Hold S3 if your carry is about to need the cleanse; use it to remove two debuffs from both and push the carry.",
      "Counterattacks don’t trigger Settlement. Use S1 on her own turn while she has Determination."],
    uses:[
      {mode:"Guild War offense · tracked",names:["Mafia Yufine + Dark Corvus + Lisette"],reason:"72–0 against Genesis Ras / Rhianna and Luciella / School Nurse Yulha in E7GW’s Dec. 16 report.",
       guildWar:{id:"yufine-dark-corvus-lisette-vs-ras-rhianna-yulha",attack:["Bunny Girl Mafia Yufine","Dark Corvus","Lisette"],knownDefense:["Genesis Ras","Rhianna and Luciella","School Nurse Yulha"],evidence:{kind:"tracked_matchup",reportDate:"2026-12-16",wins:72,losses:0}},
       source:[{label:"E7GW · exact matchup",url:"https://e7gw.xyz/counters?d1=Genesis+Ras&d2=School+Nurse+Yulha&d3=Rhianna+and+Luciella"}]},
      {mode:"Guild War offense · without Lisette",names:["Mafia Yufine + Ruele of Light + Chaos Sect Axe"],reason:"Reported against Mafia Yufine / Notos / Rinak. Check the matchup before swapping in this trio.",
       source:[{label:"E7GW · tracked teams",url:"https://e7gw.xyz/hero/bunny-girl-mafia-yufine"}]},
      {mode:"RTA · recorded showcase",names:[],reason:"See azallea’s turn-two matches, then compare the equipped build.",
       source:[{label:"azallea · games and gear",url:you("9q5_Fd0IHus")}]},
      {mode:"Arena offense · Counter test",names:[],reason:"Grass Angel tests Counter in Arena, not Guild War.",
       source:[{label:"Grass Angel · Arena replay",url:you("-4HUcVm5mVU")}]},
    ],
    samples:[
      {name:"White Heart, Blanc",mode:"Paladia Guild War",detail:"4 Speed / 2 Immunity. 29,092 HP · 1,725 DEF · 202 Speed · 126% ER.",label:"Post-match build at 12:20",url:you("9zpWXDHMbis",740)},
      {name:"azallea",mode:"RTA build",detail:"4 Speed / 2 Immunity. 28,908 HP · 1,347 DEF · 184 Speed · 191% ER (SSS imprint). Artifact +18.",label:"Gear at 26:43",url:you("9q5_Fd0IHus",1603)},
      {name:"azallea",mode:"Build examples",detail:"Speed/Immunity to cycle faster, Counter/Immunity for return hits.",label:"Counter example at 17:16",url:you("O4CAij1kfAE",1036)},
      {name:"Gear usage",mode:"RTA sample",detail:"Both Speed and Counter appear with Immunity and A Boss’s Dignity.",label:"RTA gear data",url:rta(yufine)},
    ],
    sources:[{label:"Skill costs",url:tools(yufine)},{label:"Artifact upgrade rates",url:"https://epic7tools.dev/artifacts/a-bosss-dignity/"},{label:"RTA gear",url:rta(yufine)}],
  }),
  build({slug:moro,name:"Bunny Girl Great Detective Moro",className:"Light Thief",patch:"8.7",size:[800,974],official:you("hQhtAoHaQy0")},{
    context:"Fast opener · class-based buffs",confidence:"Scout the speed matchup",note:"Speed first; break Hit if faster.",
    rows:[
      {label:"Final utility Mola",value:"S1 +4 / S2 +5 / S3 +3 · 20 Mola",detail:"Full +15: 33 Mola; extra damage only."},
      {label:"Gear sets",value:"4 Speed + 2 Hit",detail:"HP% neck · EFF% ring · Speed boots."},
      {label:"Target stats",value:"270–285 Speed · 100–130% EFF",detail:"~12k HP / 1k DEF. Scout slower defenses."},
      {label:"Artifact",value:"Shadow Winds 7",detail:"75% at +15; 100% at +30 (5 limit breaks)."},
    ],
    playTips:["Pick the S2 target for the buff: Warrior/Thief → Evasion, Ranger/Mage → Swift Attack, Knight/Weaver → Penetration.",
      "Use S3 when you need to strip and disable one target. Goblet of Oath is the cooldown alternative."],
    uses:[
      {mode:"Guild War offense · recorded",names:["Moro + Frida + Aubade Ludwig"],reason:"Vikchun targets Genesis Ras with Moro’s Soulburn S2, then uses Frida to set up Ludwig.",
       source:[{label:"Vikchun · battle at 4:50",url:you("6HQRHixBC4Q",290)}]},
      {mode:"RTA · draft reference",names:[],reason:"Pick around your turn order and the enemy class; don’t assume you outspeed their opener.",
       source:[{label:"RTA gear and pick data",url:rta(moro)}]},
    ],
    samples:[
      {name:"vikchun",mode:"High-rank Guild War",detail:"4 Speed, two unmatched pieces. 327 Speed · 48% EFF · 12,569 HP · 862 DEF · 100% Crit. Shadow Winds 7.",label:"Gear at 1:29",url:you("6HQRHixBC4Q",89)},
      {name:"Community builds",mode:"Optimizer data",detail:"Speed is common with both Hit and unmatched off-set pieces.",label:"Fribbels Hero Library",url:"https://fribbels.github.io/e7/hero-library.html?hero=Bunny+Girl+Great+Detective+Moro"},
    ],
    sources:[{label:"Skill costs",url:tools(moro)},{label:"Shadow Winds 7 rates",url:"https://epic7tools.dev/artifacts/shadow-winds-7/"},{label:"Goblet of Oath",url:"https://epic7tools.dev/artifacts/goblet-of-oath/"},{label:"RTA gear",url:rta(moro)}],
  }),
];
