import supplies from "../../data/osrs-supplies.json";

export default function QuestSupplies({ordered,mode,packed,onPack}) {
  const covered=ordered.filter(q=>supplies[q.id]);
  if (!ordered.length) return null;
  const iron=mode==="iron";
  const noList=ordered.filter(q=>!supplies[q.id]);
  return <details className="qp-secondary qp-supplies" id="qp-supplies">
    <summary>Supply checklists <small>{covered.length} of {ordered.length} quests covered</small></summary>
    <div className="supply-groups">{covered.map(q=><details key={q.id}>
      <summary>{q.name}</summary>
      <ul>{supplies[q.id].map(([item,qty,kind,route])=>{
        const id=q.id+":"+item;
        const hint=kind==="quest"?route:iron?route:kind==="pack"?route:"Bring from your bank or buy on the Grand Exchange.";
        return <li key={id}><label><input type="checkbox" checked={!!packed[id]} onChange={()=>onPack(id)} /><span><strong>{qty} × {item}</strong><small>{hint}</small></span></label></li>;
      })}</ul>
      {q.source&&<a className="supply-source" href={q.source}>Check the quest guide ↗</a>}
    </details>)}</div>
    {noList.length>0&&<p className="qp-muted">Use Quest Helper for quests without a checklist.</p>}
  </details>;
}
