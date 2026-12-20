import supplies from "../../data/osrs-supplies.json";

export default function QuestSupplies({ordered,mode,packed,onPack}) {
  const covered=ordered.filter(q=>supplies[q.id]);
  if (!ordered.length) return null;
  const iron=mode==="iron";
  const noList=ordered.filter(q=>!supplies[q.id]);
  return <section className="qp-panel qp-supplies" aria-labelledby="qp-supplies">
    <p className="qp-kicker">QUEST PREP / {iron?"IRONMAN":"MAIN"}</p>
    <h2 id="qp-supplies">{iron?"Gather your quest supplies":"Pack or buy your quest supplies"}</h2>
    <p className="qp-muted">{iron?"No Grand Exchange assumed. Shop, gather, or make the items below. Some routes have extra skill requirements.":"Use your bank first, then the Grand Exchange for tradeable items. Items obtained during a quest are listed separately."} These are starter checklists, not a full walkthrough.</p>
    <div className="supply-groups">{covered.map(q=><details key={q.id} open>
      <summary>{q.name}</summary>
      <ul>{supplies[q.id].map(([item,qty,kind,route])=>{
        const id=q.id+":"+item;
        const hint=kind==="quest"?route:iron?route:kind==="pack"?route:"Bring from your bank or buy on the Grand Exchange.";
        return <li key={id}><label><input type="checkbox" checked={!!packed[id]} onChange={()=>onPack(id)} /><span><strong>{qty} × {item}</strong><small>{hint}</small></span></label></li>;
      })}</ul>
      {q.source&&<a className="supply-source" href={q.source}>Check the quest guide ↗</a>}
    </details>)}</div>
    {noList.length>0&&<p className="qp-muted">Item lists not yet included for {noList.map(q=>q.name).join(", ")}. Use their quest guides.</p>}
  </section>;
}
