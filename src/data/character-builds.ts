export type CharacterBuild = {
  slug:string; name:string; tone:"epic"|"chaos"; gameName:string; archetype:string; context:string; patch:string;
  reviewed:string; confidence:string; note:string;
  portrait:{src:string;alt:string;width:number;height:number;credit:string;source:string;officialReference:string};
  rows:{label:string;value:string;detail?:string}[];
  sources:{label:string;url:string}[];
};

export const epicBuilds:CharacterBuild[] = [{
  slug:"nil",name:"Nil",tone:"epic",gameName:"Epic Seven",
  archetype:"Earth Soul Weaver",context:"PvP attrition",patch:"8.8",
  reviewed:"2026-12-20",confidence:"Early build",
  note:"Mist hits allies too. Bring sustain.",
  portrait:{
    src:"assets/builds/nil.webp",alt:"Nil from Epic Seven",width:870,height:940,
    credit:"Smilegate / Super Creative, via Epic7Tools",
    source:"https://epic7tools.dev/heroes/nil/",
    officialReference:"https://www.youtube.com/watch?v=AQveoHJNWR0",
  },
  rows:[
    {label:"Molagora",value:"S3 +3 first · 3 Mola",detail:"5 → 4 turn cooldown. Damage upgrade: +0/+5/+3 (14 total)."},
    {label:"Gear",value:"Speed + Health",detail:"Speed boots · HP%/DEF% neck · HP% or Effectiveness ring."},
    {label:"Stats",value:"Speed and bulk, no crit",detail:"20,200+ HP showed up in early RTA builds; not a minimum."},
    {label:"Artifact",value:"Dreamless Sleep",detail:"Can cleanse an ally and push Nil’s turn."},
  ],
  sources:[
    {label:"Official kit",url:"https://www.youtube.com/watch?v=AQveoHJNWR0"},
    {label:"Skill costs",url:"https://epic7tools.dev/heroes/nil/"},
    {label:"RTA gear",url:"https://e7rtabot.com/stats/nil"},
    {label:"PvP example",url:"https://www.youtube.com/watch?v=ni8VHovUyOY"},
  ],
}];

export const chaosBuilds:CharacterBuild[] = [{
  slug:"dahlia",name:"Dahlia",tone:"chaos",gameName:"Chaos Zero Nightmare",
  archetype:"Justice Hunter",context:"Promise LUV · Main DPS",patch:"Season 5",
  reviewed:"2026-12-20",confidence:"E0 starter",
  note:"600 ATK unlocks a Potential bonus. You don’t need it to start.",
  portrait:{
    src:"assets/builds/dahlia.webp",alt:"Dahlia from Chaos Zero Nightmare",width:804,height:924,
    credit:"Smilegate / Super Creative, via CZN Meta Decks",
    source:"https://cznmetadecks.com/characters/dahlia",
    officialReference:"https://www.youtube.com/watch?v=hvM62iSbvQI",
  },
  rows:[
    {label:"Deck",value:"Charge → Bouquet → VOW → LUV",detail:"Pursuit on Charge; Anticipation on Bouquet and Wildflower."},
    {label:"Fragments",value:"4 Veiled Radiance + 2 Executioner’s Tool",detail:"4: Crit · 5: Justice DMG or ATK% · 6: ATK%."},
    {label:"Partner",value:"Edelyn / Carroty",detail:"Try Blazebell + Orlea alongside Dahlia."},
    {label:"Farm first",value:"Celestial Bulwark",detail:"Condensed Radiance, Crown of Corruption, Overloaded Power Engine."},
  ],
  sources:[
    {label:"Official kit",url:"https://page.onstove.com/chaoszeronightmare/en/view/14659038"},
    {label:"Save Data example",url:"https://tlnd.cc/blog/en/chaos-zero-nightmare/dahlia"},
    {label:"Gameplay",url:"https://www.youtube.com/watch?v=HKqV64rQtdw"},
    {label:"Potential data",url:"https://cznmetadecks.com/characters/dahlia"},
  ],
}];
