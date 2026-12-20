import { travelStops, travelUnlocks } from "../../lib/osrs-route-travel.mjs";

export function TravelSettings({profile,settings,onUpdate}){
  return <details className="qp-travel-settings" id="qp-travel-settings">
    <summary>Travel unlocks <small>{profile.level===null?"Magic unknown":`Magic ${profile.level}`}{Object.values(settings.unlocks??{}).some(Boolean)?" · "+Object.values(settings.unlocks).filter(Boolean).length+" saved":""}</small></summary>
    <p className="qp-muted">Saved per character in this browser. Check the items and unlocks you have.</p>
    <label className="qp-field qp-travel-level">Magic level override (optional)
      <input type="number" min="1" max="99" inputMode="numeric" placeholder="Use loaded Magic level" value={settings.magicOverride??""}
        onChange={e=>{const v=e.currentTarget.value;if(v===""||/^(?:[1-9]|[1-9]\d)$/.test(v))onUpdate(s=>({...s,magicOverride:v}));}}/>
    </label>
    <div className="qp-museum-checks">{Object.entries(travelUnlocks).map(([key,label])=>
      <label key={key}><input type="checkbox" checked={settings.unlocks?.[key]===true}
        onChange={()=>onUpdate(s=>({...s,unlocks:{...s.unlocks,[key]:!s.unlocks?.[key]}}))}/> {label}</label>)}</div>
    {profile.hub&&<p className="qp-fossil-complete">Fairy ring shortcut: Ardougne cloak → Monastery → east past the Tower of Life to DJP.</p>}
  </details>;
}

function TravelChoice({entry}){
  return <li>
    <a href={entry.source} target="_blank" rel="noreferrer"><strong>{entry.name}</strong></a>
    <span className={entry.needs.length?"qp-travel-badge qp-travel-pending":"qp-travel-badge"}>{entry.status}</span>
    <p>{entry.walk}</p>
    {entry.needs.length>0&&<p className="qp-muted">{entry.needs.join(" · ")}</p>}
    {entry.bring&&<p className="qp-muted">{entry.bring}</p>}
  </li>;
}
export default function RouteTravel({stops,profile}){
  if(!stops.length)return null;
  return <details className="qp-travel-options">
    <summary>Getting there <small>{stops.length>1?`${stops.length} stops`:null}</small></summary>
    {stops.map(id=>{
      const options=profile.options(id);
      const first=options.find(o=>!o.needs.length);
      const extra=options.filter(o=>o!==first);
      if(!options.length)return null;
      return <div key={id} className="qp-stop-travel">
        <h4>{travelStops[id].title}</h4>
        {first&&<ul><TravelChoice entry={first}/></ul>}
        {extra.length>0&&<details>
          <summary>{first?"Alternatives":"Options and requirements"}</summary>
          <ul>{extra.map(entry=><TravelChoice key={entry.name} entry={entry}/>)}</ul>
        </details>}
      </div>;
    })}
  </details>;
}
