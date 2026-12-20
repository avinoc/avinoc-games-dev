import { fossilProgress } from "../../lib/osrs-fossil-prep.mjs";

import RouteTravel from "./RouteTravel.jsx";

const wiki="https://oldschool.runescape.wiki/w/";
const checkpoints=[
  {id:"herb",title:"Taverley · pack the Dig Site tools",links:[["Jatix’s shop","Jatix%27s_Herblore_Shop."]],
    parts:[["meats","For Druidic Ritual, bring one raw bear meat, raw rat meat, raw beef, and raw chicken."],["tools","At Jatix’s: pestle and mortar, empty vial."]]},
  {id:"varrock",title:"Draynor → Varrock · pack the Dig Site kit",links:[["Ned’s rope shop","Ned%27s_Handmade_Rope_%28100%25_Wool%29"],["Varrock tea stall","Ye_olde_Tea_Shoppe."],["Dig Site item list","The_Dig_Site/Quick_guide"]],
    parts:[["ropes","Two ropes from Ned, or pickpocket Digsite workmen during the quest."],["tea","Cup of tea from the stall southeast of Varrock east bank; tinderbox from the general store."],["opal","Bring any opal or pan for one at the Dig Site. Charcoal: search the tray by the liquid barrel."]]},
  {id:"museum",title:"Varrock Museum · reach 100 kudos",links:[["Quiz","Natural_history_quiz"],["Cleaning finds and quest reports","Kudos"]],
    parts:[["quiz","Earn up to 28 kudos from the Natural History Quiz in the basement."],["clean","After The Dig Site, clean finds for up to 50 kudos. The museum’s tool rack has the equipment you need."],["minas","Check upstairs with Historian Minas for unclaimed quest kudos."]]},
  {id:"gnome",title:"Grand Tree → Varrock · pack the Bone Voyage kit",links:[["Heckel Funch’s shop","Funch%27s_Fine_Groceries"],["Marrentill recipe","Marrentill_potion_%28unf%29"],["Bone Voyage","Bone_Voyage"]],
    parts:[["vodka","Two vodkas from Heckel Funch upstairs at the Grand Tree, near Blurberry’s Bar."],["potion","Unfinished marrentill potion (5 Herblore): clean marrentill + vial of water. Chaos druids drop grimy marrentill."]]},
];
export default function FossilIslandPrep({completed,quests,snapshot,xp,packed,onPack,onLoad,kudos,onKudos,checks,onCheck,travel}){
  const {unlocked,digDone,herbUnlocked,kudosLeft,digSkills,order,museumDone,quizDone,cleanDone,taskDone}=
    fossilProgress(completed,xp,kudos,{quests,snapshot,checks});
  if(unlocked)return <p className="qp-route-done">✓ Fossil Island unlocked</p>;
  const stops=checkpoints.map(stop=>({...stop,parts:stop.parts.filter(([id])=>!taskDone[id]),
    links:stop.links.filter(([label])=>label!=="Quiz"||!quizDone)})).filter(stop=>stop.parts.length);
  const destinations={
    herb:["taverley"],
    varrock:[...(!packed["fossil:ropes"]?["draynor"]:[]),...(!packed["fossil:tea"]?["eastVarrock"]:[]),"digsite"],
    museum:["museum"],
    gnome:[...(!packed["fossil:vodka"]?["grandTree"]:[]),"boneVoyage"],
  };
  return <details className="qp-fossil" id="qp-fossil">
    <summary>Fossil Island <small>{order[0]==="100 museum kudos"?"Next: museum kudos":"Next: "+order[0]}</small></summary>
    <div className="qp-fossil-band"><p>{order.join(" → ")}</p>
      <button type="button" onClick={onLoad}>Add unfinished quests to plan</button></div>
    {!digDone&&(!herbUnlocked||digSkills.length>0)&&<p className="qp-muted">{!herbUnlocked&&<><a href={wiki+"Druidic_Ritual"} target="_blank" rel="noreferrer">Unlock Herblore with Druidic Ritual</a>. </>}
      {digSkills.length?<>The Dig Site: {digSkills.map(({skill,target,level})=>level===null?`${target} ${skill} (level unknown)`:`${skill} ${level} → ${target}`).join(", ")}.</>:null}</p>}
    <details className="qp-museum-progress">
      <summary>Museum progress <small>{museumDone?"100 kudos met":kudosLeft===null?(quizDone?"Quiz complete · total unknown":"Kudos unknown"):`${kudosLeft} kudos to go`}</small></summary>
      <p className="qp-muted">These museum checks aren’t in the RuneLite export.</p>
      <div className="qp-museum-checks">
        <label><input type="checkbox" checked={quizDone} disabled={quizDone&&!checks.quiz} onChange={()=>onCheck("quiz")}/> Natural History Quiz completed</label>
        <label><input type="checkbox" checked={cleanDone} onChange={()=>onCheck("clean")}/> All cleaning finds kudos claimed</label>
      </div>
      <label className="qp-field qp-fossil-kudos">Current museum kudos (optional)<input type="number" min="0" max="999" inputMode="numeric" placeholder="Check the museum information booth" value={kudos} onChange={e=>onKudos(e.currentTarget.value)} /></label>
    </details>
    <div className="qp-fossil-stops">{stops.map(stop=><article key={stop.id}>
      <h3>{stop.title}</h3>
      <ul>{stop.parts.map(([id,copy])=><li key={id}>
        {stop.id==="museum"?<span>{copy}</span>:<label><input type="checkbox" checked={!!packed["fossil:"+id]} onChange={()=>onPack("fossil:"+id)}/><span>{copy}</span></label>}
      </li>)}</ul>
      <div className="qp-fossil-links">{stop.links.map(([label,slug])=><a key={slug} href={wiki+slug} target="_blank" rel="noreferrer">{label} ↗</a>)}</div>
      <RouteTravel stops={destinations[stop.id]} profile={travel} />
    </article>)}</div>
  </details>;
}
