import { fossilProgress } from "../../lib/osrs-fossil-prep.mjs";

import RouteTravel from "./RouteTravel.jsx";

const wiki="https://oldschool.runescape.wiki/w/";
const checkpoints=[
  {id:"herb",title:"Taverley · pack the Dig Site tools",links:[["Jatix’s shop","Jatix%27s_Herblore_Shop."]],
    parts:[["meats","For Druidic Ritual, bring one raw bear meat, raw rat meat, raw beef, and raw chicken."],["tools","At Jatix’s, pick up a pestle and mortar and an empty vial for The Dig Site."]]},
  {id:"varrock",title:"Draynor → Varrock · pack the Dig Site kit",links:[["Ned’s rope shop","Ned%27s_Handmade_Rope_%28100%25_Wool%29"],["Varrock tea stall","Ye_olde_Tea_Shoppe."],["Dig Site item list","The_Dig_Site/Quick_guide"]],
    parts:[["ropes","Buy two ropes from Ned in Draynor if you’re passing through; otherwise pickpocket a Digsite workman during the quest."],["tea","Get one cup of tea from the stall southeast of Varrock east bank. Pick up a tinderbox at the general store if you don’t already have one."],["opal","Bring a cut or uncut opal if you have one. Otherwise pan for an uncut opal at the Digsite; you can also search the tray near the liquid barrel for charcoal."]]},
  {id:"museum",title:"Varrock Museum · reach 100 kudos",links:[["Quiz","Natural_history_quiz"],["Cleaning finds and quest reports","Kudos"]],
    parts:[["quiz","Earn up to 28 kudos from the Natural History Quiz in the basement."],["clean","After The Dig Site, clean finds for up to 50 kudos. The museum’s tool rack has the equipment you need."],["minas","Report completed quests to Historian Minas upstairs. Rune Mysteries, Demon Slayer, Priest in Peril, Merlin’s Crystal, and Hazeel Cult are examples. Claim quests you’ve already done before adding more."]]},
  {id:"gnome",title:"Grand Tree → Varrock · pack the Bone Voyage kit",links:[["Heckel Funch’s shop","Funch%27s_Fine_Groceries"],["Marrentill recipe","Marrentill_potion_%28unf%29"],["Bone Voyage","Bone_Voyage"]],
    parts:[["vodka","Buy two vodkas from Heckel Funch on the floor above the Grand Tree entrance, on the east side near Blurberry’s Bar. Stock up when you’re in the Stronghold for another quest."],["potion","Make one unfinished marrentill potion from clean marrentill and a vial of water (5 Herblore). Chaos druids are one source of grimy marrentill. Keep it unfinished for the Varrock Apothecary."]]},
];
export default function FossilIslandPrep({completed,quests,snapshot,xp,packed,onPack,onLoad,kudos,onKudos,checks,onCheck,travel}){
  const {unlocked,digDone,herbUnlocked,kudosLeft,digSkills,order,museumDone,museumFromQuest,quizDone,cleanDone,taskDone}=
    fossilProgress(completed,xp,kudos,{quests,snapshot,checks});
  if(unlocked)return <p className="qp-fossil-complete">Fossil Island is already unlocked on this quest plan.</p>;
  const stops=checkpoints.map(stop=>({...stop,parts:stop.parts.filter(([id])=>!taskDone[id]),
    links:stop.links.filter(([label])=>label!=="Quiz"||!quizDone)})).filter(stop=>stop.parts.length);
  const destinations={
    herb:["taverley"],
    varrock:[...(!packed["fossil:ropes"]?["draynor"]:[]),...(!packed["fossil:tea"]?["eastVarrock"]:[]),"digsite"],
    museum:["museum"],
    gnome:[...(!packed["fossil:vodka"]?["grandTree"]:[]),"boneVoyage"],
  };
  return <details className="qp-fossil" id="qp-fossil">
    <summary>Fossil Island: what to gather before you start</summary>
    <p className="qp-muted">Use this to pack and order the trip, then use Quest Helper in-game for the walkthrough. <a href="#qp-travel-settings" onClick={()=>{const settings=document.getElementById("qp-travel-settings");if(settings instanceof HTMLDetailsElement)settings.open=true;}}>Set your travel unlocks</a> for better teleport suggestions.</p>
    {herbUnlocked&&<p className="qp-fossil-complete">Herblore already unlocked. Druidic Ritual is skipped.{digDone&&" The Dig Site is also complete."}</p>}
    <div className="qp-fossil-band"><p><strong>Still to do:</strong> {order.join(" → ")}.</p>
      <button type="button" onClick={onLoad}>Add unfinished quests to plan</button></div>
    {!digDone&&<p className="qp-muted">{!herbUnlocked&&<><a href={wiki+"Druidic_Ritual"} target="_blank" rel="noreferrer">Unlock Herblore with Druidic Ritual</a>. </>}
      {digSkills.length?<>The Dig Site skill checks: {digSkills.map(({skill,target,level})=>level===null?`${target} ${skill} (level not loaded)`:`${skill} ${level} → ${target}`).join(", ")}.</>:"Your loaded levels meet The Dig Site’s skill requirements."}</p>}
    <details className="qp-museum-progress" open={!museumDone}>
      <summary>Museum progress{museumDone?" · 100 kudos requirement met":quizDone?" · Quiz completed":""}</summary>
      <p className="qp-muted">The RuneLite quest export doesn’t include the museum quiz, cleaning finds, or your exact kudos total. Confirm what you’ve finished here. These checks stay in this browser for this character.</p>
      <div className="qp-museum-checks">
        <label><input type="checkbox" checked={quizDone} disabled={quizDone&&!checks.quiz} onChange={()=>onCheck("quiz")}/> Natural History Quiz completed</label>
        <label><input type="checkbox" checked={cleanDone} onChange={()=>onCheck("clean")}/> All cleaning finds kudos claimed</label>
      </div>
      <label className="qp-field qp-fossil-kudos">Current museum kudos (optional)<input type="number" min="0" max="999" inputMode="numeric" placeholder="Check the museum information booth" value={kudos} onChange={e=>onKudos(e.currentTarget.value)} /></label>
    </details>
    <p className="qp-muted" aria-live="polite">{museumFromQuest?"Bone Voyage is already in progress, so the 100-kudos requirement is met.":kudosLeft===null?"Kudos total unknown. Completed quests don’t tell us which reports you’ve claimed.":kudosLeft===0?"You meet the kudos requirement.":`Need ${kudosLeft} more kudos to start Bone Voyage.`}</p>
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
