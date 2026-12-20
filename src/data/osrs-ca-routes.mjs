const wiki="https://oldschool.runescape.wiki/w/";
export const routes=[
  {name:"Tempoross",prereq:"35 Fishing. A natural pick if you also want fishing supplies.",source:wiki+"Tempoross_Novice", tasks:[
    ["Calm Before the Storm","Repair a damaged mast or totem pole during a round.",1],
    ["Fire in the Hole!","Load a cannon on each ship in the same round.",1],
    ["Master of Buckets","Put out five fires in a single round.",2],
    ["Tempoross Novice","Finish a total of five successful rounds.",3],
    ["Tempoross Champion","Build up to ten successful rounds.",4]]},
  {name:"Wintertodt",prereq:"50 Firemaking. Combine these with Firemaking training.",source:wiki+"Wintertodt_combat_achievements",tasks:[
    ["Wintertodt Novice","Finish five successful rounds.",3],
    ["Wintertodt Champion","Work toward ten successful rounds.",4]]},
  {name:"Barrows",prereq:"Priest in Peril for normal access. Bring magic for the restriction task.",source:wiki+"Combat_Achievements/Tasks_by_boss#Barrows",tasks:[
    ["Defence? What Defence?","Use only magic on one brother.",1],
    ["Can't Touch Me","Keep the four melee brothers out of melee range and finish the run by opening the chest.",2],
    ["Barrows Novice","Loot the chest ten times.",4]]},
  {name:"Deranged Archaeologist",prereq:"Bone Voyage for Fossil Island. No Wilderness trip required.",source:wiki+"Deranged_archaeologist#Combat_Achievements",tasks:[
    ["Mage of the Swamp","Use magic for all your damage.",1],
    ["I'd Rather Be Illiterate","Dodge every ‘Learn to Read’ special during a kill.",1],
    ["Deranged Archaeologist Novice","Reach ten kills.",3],
    ["Deranged Archaeologist Champion","Reach 25 kills.",5]]},
  {name:"Obor",prereq:"Bring a giant key to enter. Use a free-to-play world for the paired task.",source:wiki+"Obor#Combat_Achievements",tasks:[
    ["Obor Novice","Open the chest after your first kill.",1],
    ["Fighting as Intended","Kill Obor on a free-to-play world.",1]]},
  {name:"Bryophyta",prereq:"Bring a mossy key to enter. Use a free-to-play world for the paired task.",source:wiki+"Bryophyta#Combat_Achievements",tasks:[
    ["Bryophyta Novice","Loot the chest after your first kill.",1],
    ["Fighting as Intended II","Kill Bryophyta on a free-to-play world.",1]]},
];
const key=s=>s.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g," ").trim();
export function suggestedRoutes(tasks, selected){
  const index=new Map(tasks.map(t=>[key(t.name),t]));
  return routes.filter(r=>selected.includes(r.name)).map(r=>{
    const next=r.tasks.flatMap(([name,step,effort])=>{
      const t=index.get(key(name));return t&&!t.complete?[{...t,step,effort}]:[];
    }).sort((a,b)=>a.effort-b.effort||b.points-a.points);
    return {...r,next,available:next.reduce((n,t)=>n+t.points,0),
      rank:next.slice(0,3).reduce((n,t)=>n+t.points/t.effort,0)};
  }).filter(r=>r.next.length).sort((a,b)=>b.rank-a.rank||b.available-a.available);
}
