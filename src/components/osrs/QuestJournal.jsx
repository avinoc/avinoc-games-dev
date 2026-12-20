import {useState} from "react";
import {questKey,questProgress} from "../../lib/osrs-quest-import.mjs";
const labels={FINISHED:"Completed",IN_PROGRESS:"In progress",NOT_STARTED:"Not started"};
const filters=[["open","Remaining"],["FINISHED","Completed"],["all","All quests"]];
export default function QuestJournal({snapshot,quests,staged,onPlan}){
  const progress=questProgress(snapshot);
  const [filter,setFilter]=useState(()=>progress.full?"open":"FINISHED");
  const [search,setSearch]=useState("");
  const [limit,setLimit]=useState(12);
  const planning=new Map(quests.map(q=>[questKey(q.name),q]));
  const available=filters.filter(([id])=>progress.full||id==="FINISHED");
  const selected=available.some(([id])=>id===filter)?filter:"FINISHED";
  const matches=progress.rows.filter(q=>(selected==="all"||(selected==="open"?q.state!=="FINISHED":q.state===selected)) && questKey(q.name).includes(questKey(search)));
  return <section className="qp-journal" id="qp-journal" aria-labelledby="qp-journal-title">
    <h3 id="qp-journal-title">Your imported quests <span>{progress.completed} completed{progress.full?" · "+(progress.rows.length-progress.completed)+" remaining":""}</span></h3>
    <p className="qp-muted">For {snapshot.name}. This is your RuneLite quest log, Only entries marked In planner catalog have built-in XP and supply planning.</p>
    {!progress.full&&<p className="qp-warning">This older import kept only completed quests. <a href="#qp-import-progress">Re-import the same files</a> to see what’s left.</p>}
    <div className="qp-journal-tools" aria-label="Filter imported quests">
      {available.map(([id,label])=><button type="button" key={id} aria-pressed={selected===id} onClick={()=>{setFilter(id);setLimit(12);}}>{label}</button>)}
      <label className="qp-field">Find an imported quest<input type="search" value={search} placeholder="Search the quest log" onChange={e=>{setSearch(e.target.value);setLimit(12);}}/></label>
    </div>
    <ul className="qp-list" aria-label="Imported quests">
      {matches.slice(0,limit).map(q=>{
       const planQuest=planning.get(questKey(q.name));
       return <li key={q.id} data-status={q.state==="FINISHED"?"done":"skip"}>
         <span><a href={planQuest?.source??("https://oldschool.runescape.wiki/w/Special:Search?"+new URLSearchParams({search:q.name,go:"Go"}))} aria-label={`Requirements and items for ${planQuest?.name??q.name}`} target="_blank" rel="noreferrer"><strong>{planQuest?.name??q.name}</strong> ↗</a><small>{labels[q.state]}{planQuest?" · In planner catalog":""}</small></span>
         {planQuest&&q.state!=="FINISHED"&&<button type="button" disabled={staged.has(planQuest.id)} onClick={()=>onPlan(planQuest.id)}>{staged.has(planQuest.id)?"In plan":"Add to plan"}</button>}
       </li>;
      })}
    </ul>
    {progress.full&&progress.rows.length===progress.completed&&<p className="qp-warning">No unfinished quests are in this export. In RuneLite, use Sync Available while logged in, then <a href="#qp-import-progress">import the fresh files</a>.</p>}
    <p className="qp-muted" aria-live="polite">{matches.length?"Showing "+Math.min(matches.length,limit)+" of "+matches.length+" quests.":"No quests match this filter."}</p>
    {limit<matches.length&&<button type="button" onClick={()=>setLimit(n=>n+12)}>Show 12 more</button>}
  </section>;
}
