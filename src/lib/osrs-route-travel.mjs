import { makeRouteProgress } from "./osrs-route-progress.mjs";
import { levelAt } from "./osrs-plan.mjs";

export const travelUnlocks={
  fairy:"Fairy rings usable (permission and staff, or diary exemption)",
  monastery:"Ardougne cloak claimed (Easy diary or higher)",
  chronicle:"Charged Chronicle",
  passage:"Charged necklace of passage",
  pendant:"Charged digsite pendant",
  dueling:"Charged ring of dueling",
  glory:"Charged amulet of glory",
  houseTaverley:"My house is in Taverley",
};
const wiki="https://oldschool.runescape.wiki/w/";
const option=(name,walk,link,{level,requires=[],bring="",free=false}={})=>({name,walk,source:wiki+link,level,requires,bring,free});
const item=(key)=>({check:key,label:travelUnlocks[key]});
const quest=(name)=>({importedQuest:name,label:`Complete ${name}`});
const fairies={any:[{check:"fairy"},{importedQuest:"Fairytale II - Cure a Queen"},{importedQuest:"Fairy Tale II - Cure a Queen"}],label:"Unlock fairy rings during Fairytale II and have a dramen or lunar staff (or diary exemption)"};
const tree=quest("Tree Gnome Village");
const ring=(code,location,walk)=>option(`Fairy ring ${code} · ${location}`,walk,"Fairy_rings",{requires:[fairies],bring:"Dramen or lunar staff unless you have the Elite Lumbridge & Draynor Diary exemption."});
const home=(walk)=>option("Lumbridge Home Teleport",walk,"Lumbridge_Home_Teleport",{free:true,bring:"No runes on the standard spellbook; 30-minute cooldown."});
const varrock=(walk)=>option("Varrock Teleport",walk,"Varrock_Teleport",{level:25,bring:"Standard spellbook: 1 law, 1 fire, 3 air runes."});
const falador=(walk)=>option("Falador Teleport",walk,"Falador_Teleport",{level:37,bring:"Standard spellbook: 1 law, 1 water, 3 air runes."});
const chronicle=(walk)=>option("Chronicle · Champions’ Guild",walk,"Chronicle",{requires:[item("chronicle")],bring:"Diango in Draynor: 300 coins for the book, 150 per teleport card."});
const pendant=(walk)=>option("Digsite pendant",walk,"Digsite_pendant",{requires:[item("pendant")],bring:"To make your own: learn the enchantment from a clean necklace in the museum, then use 49 Magic, 1 cosmic and 5 fire runes on a ruby necklace."});
const glory=(destination,walk)=>option(`Amulet of glory · ${destination}`,walk,"Amulet_of_glory",{requires:[item("glory")],bring:"Uses a charge."});
const dueling=(walk)=>option("Ring of dueling · Emir’s Arena",walk,"Ring_of_dueling",{requires:[item("dueling")],bring:"Uses a charge. To make one, cast Lvl-2 Enchant (27 Magic, 1 cosmic and 3 air) on an emerald ring."});
const passage=(destination,walk)=>option(`Necklace of passage · ${destination}`,walk,"Necklace_of_passage",{requires:[item("passage")],bring:"Uses a charge. A jade necklace takes 27 Magic, 1 cosmic and 3 air runes to enchant."});
const cape=(walk)=>option("Ardougne cloak · Monastery",walk,"Ardougne_cloak_1",{requires:[item("monastery")],bring:"Unlimited teleports. Claim the cloak from Two-pints after the Easy Ardougne Diary."});
const cityRing=walk=>ring("DKR","Edgeville",walk);
const cityFallback=walk=>home(walk);
const burthorpe=option("Minigame Teleport · Burthorpe Games Room","Walk south to Taverley and find Jatix’s shop.","Minigame_Teleport",{free:true,bring:"No runes. Use the Minigame Teleport spell or Grouping; shared 20-minute cooldown."});
const varrockMuseum=[
  varrock("Walk east to Varrock Museum, just north of the east bank."),
  chronicle("Walk north through Varrock’s south gate, then east to the museum."),
  cityRing("Enter Varrock from the Grand Exchange side and cross town east to the museum."),
  cityFallback("Walk north from Lumbridge to Varrock, then east to the museum."),
];

export const travelStops={
  taverley:{title:"Taverley · Jatix’s shop",options:[
    option("Teleport to House · Taverley","Exit through your house portal, then walk to Jatix’s shop.","Teleport_to_House",{level:40,requires:[item("houseTaverley")],bring:"Standard spellbook: 1 law, 1 earth, 1 air rune. Set it to cast outside if preferred."}),
    burthorpe, falador("Leave through the north gate and follow the road toward Taverley."),
  ]},
  draynor:{title:"Draynor · Ned and Diango",options:[
    glory("Draynor Village","Arrive in the village near Ned and the market."),
    ring("DIS","Wizards’ Tower","Walk north past the tower, then cross the bridge into Draynor."),
    option("Lumbridge Teleport","Walk west from Lumbridge Castle to Draynor Village.","Lumbridge_Teleport",{level:31,bring:"Standard spellbook: 1 law, 1 earth, 3 air runes."}),
    home("Walk west from Lumbridge Castle to Draynor Village."),
  ]},
  eastVarrock:{title:"East Varrock · tea stall",options:[
    varrock("Head east to the tea stall southeast of the east bank."),
    chronicle("Walk north through Varrock’s south gate and east to the tea stall."),
    cityFallback("Walk north into Varrock, then east to the tea stall."),
  ]},
  digsite:{title:"Dig Site · Exam Centre",options:[
    varrock("Follow the road out the east gate, then southeast to the Exam Centre."),
    chronicle("Pass through Varrock and follow the road from the east gate to the Exam Centre."),
    cityFallback("Walk north toward Varrock, then take the road southeast from the east gate to the Exam Centre."),
  ]},
  museum:{title:"Varrock Museum",options:varrockMuseum},
  grandTree:{title:"Grand Tree · Heckel Funch",options:[
    option("Spirit tree · Gnome Stronghold","From another spirit tree, select Gnome Stronghold and walk north to the Grand Tree. The Grand Tree quest is needed to use that tree for the return trip.","Spirit_tree",{requires:[tree],bring:"The Grand Exchange and Battlefield of Khazard are two network entrances."}),
    passage("The Outpost","Run northeast to the Stronghold’s south entrance, then north to the Grand Tree."),
    cape("Walk north into East Ardougne, then northwest out of town and west toward the Outpost. Continue northeast to the Stronghold gate."),
    option("Walk from East Ardougne","Leave town northwest, follow the road west toward the Outpost, then enter the Stronghold from the south.","Outpost",{free:true}),
  ]},
  boneVoyage:{title:"Bone Voyage · Museum and canal barge",options:[
    pendant("Land just west of the canal barge. Use this leg after visiting the curator if you haven’t started the quest."),
    varrock("Use this for the museum curator or Varrock Apothecary. For the barge, leave by the east gate and head toward the north end of the Dig Site."),
    chronicle("Go north from the Champions’ Guild to Varrock Museum if needed, then leave by the east gate for the barge."),
    cityFallback("Walk north to Varrock Museum if needed, then east out of town toward the barge north of the Dig Site."),
  ]},
  faladorCastle:{title:"Falador Castle · Squire",options:[
    falador("Walk into the White Knights’ Castle courtyard."),
    option("Minigame Teleport · Burthorpe Games Room","Walk south through Taverley, then continue to Falador Castle.","Minigame_Teleport",{free:true,bring:"No runes. Shared 20-minute cooldown."}),
  ]},
  thurgo:{title:"Thurgo · Mudskipper Point",options:[
    ring("AIQ","Mudskipper Point","Walk north to Thurgo’s hut, south of Port Sarim."),
    falador("Leave by the south gate and walk through Port Sarim to Thurgo."),
    home("Walk west through Draynor and Port Sarim, then south to Thurgo."),
  ]},
  alKharid:{title:"Al Kharid · Desert Mine / Giants’ Plateau",options:[
    dueling("Walk from the arena toward the mine north of town; the Foundry is east of the mine."),
    glory("Al Kharid","Walk north from the palace to the mine, then east for the Foundry."),
    home("Walk east over the bridge and through the Al Kharid gate, then north to the mine. Bring 10 coins if you haven’t completed Prince Ali Rescue."),
  ]},
  avan:{title:"Al Kharid · Avan at the mine",options:[
    dueling("From the Emir’s Arena head west toward the mine north of Al Kharid."),
    glory("Al Kharid","Walk north from the palace to the mine and look for Avan."),
    home("Walk east over the bridge and through the Al Kharid gate, then north to the mine. Bring 10 coins if you haven’t completed Prince Ali Rescue."),
  ]},
  dimintheis:{title:"East Varrock · Dimintheis",options:[
    varrock("Walk east to the house southeast of Varrock east bank, along the city wall."),
    chronicle("Enter Varrock through the south gate and head northeast toward Dimintheis’s house."),
    cityFallback("Walk north into Varrock and head east toward Dimintheis’s house."),
  ]},
  catherby:{title:"Catherby · Caleb",options:[
    option("Camelot Teleport","Head southeast to Catherby and find Caleb near the bank.","Camelot_Teleport",{level:45,bring:"Standard spellbook: 1 law, 5 air runes."}),
    option("Walk from Seers’ Village","Follow the road east past Camelot to Catherby.","Catherby",{free:true}),
  ]},
  jollyBoar:{title:"Jolly Boar Inn · Jonathon",options:[
    pendant("From the Dig Site head northwest toward the inn, south of the Wilderness ditch."),
    varrock("Leave through Varrock’s east gate and head north toward the inn."),
    chronicle("Walk north through Varrock, then take the east gate north to the inn."),
    cityFallback("Walk north through Varrock, then take the road north from the east gate to the inn."),
  ]},
  edgeville:{title:"Edgeville Dungeon · Chronozon",options:[
    glory("Edgeville","Go south of the bank to the ruined building and use the trapdoor."),
    cityRing("Cross the river into Edgeville and use the trapdoor south of the bank."),
    varrock("Walk northwest through Varrock and cross into Edgeville; find the trapdoor south of the bank."),
    option("Walk from Barbarian Village","Head north to the ruined building just south of Edgeville bank.","Edgeville_Dungeon",{free:true}),
  ]},
};

export const gauntletTravel={knight:["faladorCastle","thurgo"],giants:["alKharid"],crest:["dimintheis","catherby","avan","jollyBoar","edgeville"]};

export function travelProfile({snapshot,xp={},unlocks={},magicOverride=""}={}) {
  const level=magicOverride!=="" ? Number(magicOverride) : Object.hasOwn(xp,"Magic") ? levelAt(xp.Magic) : null;
  const progress=makeRouteProgress({snapshot,checks:unlocks});
  const hub=progress.met({check:"monastery"})&&progress.met(fairies);
  return {level,hub,options(stop) {
    return (travelStops[stop]?.options??[]).map((entry,idx)=>{
      const needs=entry.requires.filter(r=>!progress.met(r)).map(r=>r.label);
      const low=entry.level!=null&&level!==null&&level<entry.level;
      const unknown=entry.level!=null&&level===null;
      if(low) needs.unshift(`${entry.level} Magic required (you have ${level})`);
      if(unknown) needs.unshift(`${entry.level} Magic required (your level is unknown)`);
      const rank=low?3:needs.length?2:0;
      return {...entry,needs,rank,idx,status:low?"Level too low":needs.length?"Needs unlock or confirmation":entry.free?"No runes or tablet":entry.level?"Level met · bring runes":"Unlock confirmed"};
    }).sort((a,b)=>a.rank-b.rank||a.idx-b.idx);
  }};
}
