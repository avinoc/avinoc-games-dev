// Original Avinoc endgame preset. Started from Avinoc's blank-built card choices,
// picked Bouquet EP 1 (unconditional Anticipation/crit) and four Vytor cost rolls,
// then reset and round-tripped the generated code in TL&D.
export const dahliaPreset = {
  name:"Promise LUV",
  code:"v6l8cOviNqfdzwd5bz8N5GD2ReyrtB0z4iRbEmZCVx1JgIGrv_Gzaw6kB-8CqFl8FD1n00kZudTGx9zJxQRXMxuIlxzMvlvFEHr0XPewwtqC_2Nqe9dmq975Yy3mZImS8TBqMA",
  points:180,
  verification:"In-game import confirmed; performance not independently tested.",
  builder:"https://tlnd.cc/czn/characters/30138/?lang=en",
  guide:"https://tlnd.cc/czn/guide/?lang=en",
  picks:[
    {name:"Blooming Charge",variant:"Epiphany 3",tone:"charge",qty:1,ap:0,divine:false,cue:"Pursuit on attacks; two on Pulverize."},
    {name:"Blast Bouquet",variant:"Epiphany 1",tone:"bouquet",qty:2,ap:0,divine:true,cue:"3 Anticipation without needing Purity."},
    {name:"Bloom Booster",variant:"Epiphany 1",tone:"booster",qty:1,ap:0,divine:true,cue:"AoE; Purity adds a third Rendez-vous."},
    {name:"Wildflower",variant:"Epiphany 5",tone:"wildflower",qty:1,ap:0,divine:true,cue:"First Promise each turn grants Anticipation per Bind."},
    {name:"Promise VOW",variant:"Base card",tone:"vow",qty:3,ap:1,divine:false,cue:"Play before LUV for the damage buff."},
  ],
  removed:["Blooming Shot","Blooming Shot","Petal Guard"],
  duplicateSurcharge:40,
} as const;
