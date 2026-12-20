// Avinoc's priority for an endgame Promise LUV carry, not a general gear tier list.
export const dahliaEquipment = [
  {slot:"Weapon",picks:[
    {name:"Fragment of Condensed Radiance",effect:"+50% crit damage on Bind attacks",where:"Celestial Bulwark"},
    {name:"Criticism of Discord",effect:"+18% ATK; Ravage reduces ally Stress",where:"Cthulhu encounter"},
    {name:"Second Method",effect:"+35% Extra Attack damage",where:"Shop"},
  ]},
  {slot:"Armor",picks:[
    {name:"Crown of Corruption",effect:"+10% Justice attack crit rate; −10% max HP",where:"Celestial Bulwark"},
    {name:"Fairy King’s Crown",effect:"+6% crit rate, no HP penalty",where:"Swamp of Judgment"},
    {name:"Shield of Repentance",effect:"2 Vulnerable to shielded enemies, once per battle",where:"Celestial Bulwark"},
  ]},
  {slot:"Accessory",picks:[
    {name:"Overloaded Power Engine",effect:"+3% attack crit damage per own Bind stack that turn (max 30%)",where:"Celestial Bulwark"},
    {name:"Split Design Core",effect:"+8% team damage at turn start, 3 triggers; skip if already equipped on an ally",where:"Celestial Bulwark"},
    {name:"Amorphous Cube",effect:"+25% damage at battle start",where:"Shop"},
  ]},
] as const;
