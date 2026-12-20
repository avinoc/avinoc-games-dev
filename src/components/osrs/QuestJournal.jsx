import {useState} from "react";
import {questKey,questProgress} from "../../lib/osrs-quest-import.mjs";
const labels={FINISHED:"Completed",IN_PROGRESS:"In progress",NOT_STARTED:"Not started"};
const filters=[["open","Remaining"],["FINISHED","Completed"],["all","All quests"]];
export default function QuestJournal({snapshot,quests,staged,onPlan}){
  const progress=questProgress(snapshot);
  const [filter,setFilter]=useState(()=>progress.full?"open":"FINISHED");
  const [search,setSearch]=useState("");
  const [limit,setLimit]=useState(24);
  const planning=new Map(quests.map(q=>[questKey(q.name),q]));
  const available=filters.filter(([id])=>progress.full||id==="FINISHED");
  const selected=available.some(([id])=>id===filter)?filter:"FINISHED";
  const matches=progress.rows.filter(q=>(selected==="all"||(selected==="open"?q.state!=="FINISHED":q.state===selected)) && questKey(q.name).includes(questKey(search)));
  return <details className="qp-panel qp-journal" id="qp-journal">
    <summary>Imported quest progress <span>{progress.completed} completed{progress.full?" · "+(progress.rows.length-progress.completed)+" remaining":""}</span></summary>
    <p className="qp-muted">For {snapshot.name}. This is your RuneLite quest log, separate from the quests this site can plan.</p>
    {!progress.full&&<p className="qp-muted">Your earlier import saved completed quests only. Re-import the same files to see in-progress and unstarted quests too.</p>}
    <div className="qp-journal-tools" aria-label="Filter imported quests">
      {available.map(([id,label])=><button type="button" key={id} aria-pressed={selected===id} onClick={()=>{setFilter(id);setLimit(24);}}>{label}</button>)}
      <label className="qp-field">Find an imported quest<input type="search" value={search} placeholder="Search the quest log" onChange={e=>{setSearch(e.target.value);setLimit(24);}}/></label>
    </div>
    <ul className="qp-list" aria-label="Imported quests">
      {matches.slice(0,limit).map(q=>{
       const planQuest=planning.get(questKey(q.name));
       return <li key={q.id} data-status={q.state==="FINISHED"?"done":"skip"}>
         <span><strong>{planQuest?.name??q.name}</strong><small>{labels[q.state]}{planQuest?" · In planner catalog":""}</small></span>
         {planQuest&&q.state!=="FINISHED"&&<button type="button" disabled={staged.has(planQuest.id)} onClick={()=>onPlan(planQuest.id)}>{staged.has(planQuest.id)?"In plan":"Add to plan"}</button>}
       </li>;
      })}
    </ul>
    <p className="qp-muted" aria-live="polite">{matches.length?"Showing "+Math.min(matches.length,limit)+" of "+matches.length+" quests.":"No quests match this filter."}</p>
    {limit<matches.length&&<button type="button" onClick={()=>setLimit(n=>n+24)}>Show 24 more</button>}
  </details>;
}
