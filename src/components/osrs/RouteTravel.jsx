import { travelStops, travelUnlocks } from "../../lib/osrs-route-travel.mjs";

export function TravelSettings({profile,settings,onUpdate}){
  return <details className="qp-travel-settings" id="qp-travel-settings">
    <summary>Travel unlocks <small>{profile.level===null?"Magic level not loaded":`Magic ${profile.level}`}</small></summary>
    <p className="qp-muted">Magic and supported quest unlocks come from your character data. Confirm diaries, charged items, and partial unlocks here. Your spellbook and carried runes aren’t checked. These settings stay in this browser for this character.</p>
    <label className="qp-field qp-travel-level">Magic level override (optional)
      <input type="number" min="1" max="99" inputMode="numeric" placeholder="Use loaded Magic level" value={settings.magicOverride??""}
        onChange={e=>{const v=e.currentTarget.value;if(v===""||/^(?:[1-9]|[1-9]\d)$/.test(v))onUpdate(s=>({...s,magicOverride:v}));}}/>
    </label>
    <div className="qp-museum-checks">{Object.entries(travelUnlocks).map(([key,label])=>
      <label key={key}><input type="checkbox" checked={settings.unlocks?.[key]===true}
        onChange={()=>onUpdate(s=>({...s,unlocks:{...s.unlocks,[key]:!s.unlocks?.[key]}}))}/> {label}</label>)}</div>
    {profile.hub&&<p className="qp-fossil-complete">Rune-free fairy ring access: Ardougne cloak → Monastery → walk east past the Tower of Life to DJP. From DJP, dial the destination listed on the route.</p>}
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
  return stops.map(id=>{
    const options=profile.options(id), ready=options.filter(o=>!o.needs.length);
    const visible=ready.slice(0,2);
    const extra=options.filter(o=>!visible.includes(o));
    if(!options.length)return null;
    return <div key={id} className="qp-stop-travel">
      <h4>Getting there · {travelStops[id].title}</h4>
      {visible.length>0&&<ul>{visible.map(entry=><TravelChoice key={entry.name} entry={entry}/>)}</ul>}
      {extra.length>0&&<details>
        <summary>{visible.length?"More routes and unlocks":"See travel options and requirements"}</summary>
        <ul>{extra.map(entry=><TravelChoice key={entry.name} entry={entry}/>)}</ul>
      </details>}
    </div>;
  });
}
