import { useEffect, useState } from "react";
import catalog from "../../data/osrs-quests.json";
import { levelAt, plan, skills, xpAt } from "../../lib/osrs-plan.mjs";

const key = "avinoc-osrs-plan-v1";
const initial = { selected: [], completed: [], entries: {}, preferred: "Construction", rate: "", mode: "xp", custom: [] };
const fmt = new Intl.NumberFormat("en-US");
const comma = n => fmt.format(n);
const example = { ...initial, selected:["client","tower","bone"], completed:["druid"], entries:{ Construction:"100", Agility:"1154", Herblore:"1154", Thieving:"4000", Mining:"2500", Crafting:"0" } };

function gameXP(entries, mode) {
  return Object.fromEntries(skills.filter(s => entries[s] !== "" && entries[s] != null).map(s => [s, mode === "level" ? xpAt(Number(entries[s])) : Number(entries[s])]));
}
export default function QuestPlanner() {
  const [model, set] = useState(initial);
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState("");
  const [customError, setCustomError] = useState("");
  const [storageOk, setStorageOk] = useState(true);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if (saved && typeof saved === "object" && Array.isArray(saved.selected) && Array.isArray(saved.completed)) set({...initial, ...saved});
    } catch { setStorageOk(false); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(key, JSON.stringify(model)); } catch { setStorageOk(false); }
  }, [ready, model]);
  const change = (field,value) => set(m => ({...m, [field]:value}));
  const quests = [...catalog.quests, ...model.custom];
  const xp = gameXP(model.entries,model.mode);
  const result = plan(quests, model.selected, model.completed, xp, model.preferred);
  const needed = new Set([model.preferred,...result.rows.map(r=>r.skill)]);
  const relevant = skills.filter(s=>needed.has(s));
  const construction = result.rows.find(r=>r.skill==="Construction");
  const queued = new Set(result.ordered.map(q=>q.id));
  function choose(id, status) {
    set(m=>({...m, selected:[...m.selected.filter(x=>x!==id),...(status==="plan"?[id]:[])], completed:[...m.completed.filter(x=>x!==id),...(status==="done"?[id]:[])]}));
  }
  function editSkill(s, value) {
    const max = model.mode==="level" ? 99 : 200000000;
    const min = model.mode==="level" ? 1 : 0;
    if (value !== "" && (!Number.isInteger(Number(value)) || Number(value)<min || Number(value)>max)) return;
    set(m=>({...m,entries:{...m.entries,[s]:value}}));
  }
  function switchMode(mode) {
    if (mode === model.mode) return;
    if (mode === "level" && Object.keys(xp).length && !window.confirm("Switch to levels? Your exact XP will be rounded down to the start of each level.")) return;
    changeMode();
    function changeMode() {
      set(m=>({...m,mode,entries:Object.fromEntries(Object.entries(xp).map(([s, n])=>[s,String(mode==="level"?levelAt(n):n)]))}));
    }
  }
  function addCustom(e) {
    e.preventDefault();
    try {
      const data = new FormData(e.currentTarget);
      const name = String(data.get("name")).trim();
      if (!name) throw new Error("Enter a quest name.");
      function parse(field,min,max) {
        const out={};
        for (const line of String(data.get(field)||"").split(",").map(s=>s.trim()).filter(Boolean)) {
          const m=line.match(/^([a-z]+)\s+(\d+)$/i);
          const s=m && skills.find(s=>s.toLowerCase()===m[1].toLowerCase());
          const n=m ? Number(m[2]) : 0;
          if (!s || n<min || n>max || Object.hasOwn(out,s)) throw new Error("Use one entry per skill: Agility 50, Crafting 40.");
          out[s]=n;
        }
        return out;
      }
      const id="custom-"+globalThis.crypto.randomUUID();
      const q={id,name,requirements:parse("req",1,99),rewards:parse("reward",1,200000000),prereqs:[],lamps:[],notes:["Custom entry. Check any items, lamps, and prerequisites separately."]};
      set(m=>({...m,custom:[...m.custom,q],selected:[...m.selected,id]}));
      setCustomError("");
      e.currentTarget.reset();
    } catch (err) { setCustomError(err.message); }
  }
  function removeCustom(id) {
    set(m=>({...m,custom:m.custom.filter(q=>q.id!==id),selected:m.selected.filter(i=>i!==id),completed:m.completed.filter(i=>i!==id)}));
  }
  return <div className="qp">
    <div className="qp-bar">
      <p>{storageOk?"Your plan stays in this browser. No account or upload.":"Browser storage is unavailable. This plan will not be saved."}</p>
      <div><button type="button" onClick={()=>{set({...example});setFilter("");}}>Load example</button>{" "}
      <button type="button" onClick={()=>{if(window.confirm("Clear this browser’s quest plan?")) {set(initial);setFilter("");}}}>Clear plan</button></div>
    </div>
    <div className="qp-columns">
      <section className="qp-panel" aria-labelledby="qp-quests">
        <p className="qp-kicker">01 / QUEST QUEUE</p><h2 id="qp-quests">Pick your quests</h2>
        <label className="qp-field">Find a quest<input type="search" value={filter} onChange={e=>setFilter(e.target.value)} placeholder="e.g. Tower of Life" /></label>
        <ul className="qp-list">
          {quests.filter(q=>q.name.toLowerCase().includes(filter.trim().toLowerCase())).map(q=><li key={q.id}>
            <span>{q.source ? <a href={q.source}>{q.name}</a> : q.name}
            {queued.has(q.id)&&!model.selected.includes(q.id)&&<small>Required by a planned quest</small>}
            {q.id.startsWith("custom-")&&<button type="button" aria-label={"Remove custom quest "+q.name} onClick={()=>removeCustom(q.id)}>Remove</button>}</span>
            <select aria-label={q.name+" status"} value={model.completed.includes(q.id)?"done":model.selected.includes(q.id)?"plan":"skip"} onChange={e=>choose(q.id,e.target.value)}>
              <option value="skip">Not selected</option><option value="plan">Plan</option><option value="done">Completed</option>
            </select>
          </li>)}
          {quests.every(q=>!q.name.toLowerCase().includes(filter.trim().toLowerCase()))&&<li>No matching quests.</li>}
        </ul>
        <details className="qp-custom"><summary>Add a quest outside the starter catalog</summary>
          <form onSubmit={addCustom}>
            <label className="qp-field">Quest name<input name="name" maxLength={80} required /></label>
            <label className="qp-field">Required levels<input name="req" maxLength={400} placeholder="Agility 50, Crafting 40" /></label>
            <label className="qp-field">Fixed XP rewards<input name="reward" maxLength={400} placeholder="Agility 5000" /></label>
            <button type="submit">Add and plan</button>
            {customError&&<p role="alert">{customError}</p>}
          </form>
        </details>
      </section>
      <section className="qp-panel" aria-labelledby="qp-skills">
        <p className="qp-kicker">02 / CURRENT STATS</p><h2 id="qp-skills">Enter your skills</h2>
        <div className="qp-settings">
          <label className="qp-field">Enter as<select value={model.mode} onChange={e=>switchMode(e.target.value)}><option value="xp">Exact XP</option><option value="level">Base level</option></select></label>
          <label className="qp-field">Preferred lamp skill<select value={model.preferred} onChange={e=>change("preferred",e.target.value)}>{skills.map(s=><option key={s}>{s}</option>)}</select></label>
        </div>
        <p className="qp-muted">{model.mode==="level"?"Level-only estimates use XP at the start of that level.":"Enter the XP shown in game for an exact training gap."} Blank skills use level 1 (Hitpoints 10).</p>
        <div className="qp-inputs">{relevant.map(s=><label className="qp-field" key={s}>{s}<input aria-label={s+(model.mode==="xp"?" XP":" level")} type="number" inputMode="numeric" min={model.mode==="xp"?0:1} max={model.mode==="xp"?200000000:99} step="1" value={model.entries[s]??""} onChange={e=>editSkill(s,e.target.value)} placeholder={model.mode==="xp"?(s==="Hitpoints"?"1154":"0"):(s==="Hitpoints"?"10":"1")} /></label>)}</div>
        <label className="qp-field qp-cost">Optional: Construction cost in GP per XP<input type="number" inputMode="decimal" min="0" max="100000" step="any" placeholder="e.g. 5.5" value={model.rate} onChange={e=>change("rate",e.target.value)} /></label>
        <small className="qp-muted">Uses your input, not a live market quote.</small>
      </section>
    </div>
    <section className="qp-panel qp-result" aria-labelledby="qp-plan">
      <p className="qp-kicker">03 / YOUR PLAN</p><h2 id="qp-plan">Train first, quest second</h2>
      <p className="qp-muted">Targets are base levels without boosts. Rewards never reduce the XP you need <em>before</em> the quest run. Prerequisites in the catalog are added unless marked completed.</p>
      {result.ordered.length===0 ? <p role="status">Select a quest to calculate your plan.</p> : <>
        <div className="qp-summary" aria-live="polite"><strong>{result.ordered.length} planned quests</strong><span>{result.rows.filter(r=>r.train>0).length} skill targets need training</span><span>{comma(result.rows.reduce((a,r)=>a+r.lamp,0))} assigned lamp XP</span></div>
        {queued.has("druid") && result.rows.some(r=>r.skill==="Herblore" && r.train>0) && <p className="qp-warning">Complete Druidic Ritual before training Herblore in game. Mark it completed and refresh your Herblore XP here before using the remaining training target.</p>}
        {result.rows.length>0 && <div className="qp-table-wrap"><table><caption className="sr-only">Training gaps and projected quest rewards</caption>
          <thead><tr>{["Skill","Train to","Grind XP","Fixed XP","Lamp XP","Final level"].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{result.rows.map(r=><tr key={r.skill}><th scope="row">{r.skill}{!r.provided&&<small>Default start</small>}</th><td>{r.target??"—"}</td><td>{comma(r.train)}</td><td>{comma(r.reward)}</td><td>{comma(r.lamp)}</td><td>{levelAt(r.end)}</td></tr>)}</tbody>
        </table></div>}
        {construction&&model.rate!==""&&Number(model.rate)>=0&&Number(model.rate)<=100000&&<p><strong>Construction training estimate:</strong> {comma(Math.round(construction.train*Number(model.rate)))} GP at your rate.</p>}
        {result.unassigned.length>0&&<p className="qp-warning">{comma(result.unassigned.reduce((sum,l)=>sum+l.xp,0))} lamp XP not assigned. {Array.from(new Set(result.unassigned.map(l=>l.name+" (requires level "+l.min+")"))).join(", ")}. Ineligible lamps aren’t counted in the projection.</p>}
        <details open><summary>Quest order &amp; checks</summary>
          <ol className="qp-order">{result.ordered.map(q=><li key={q.id}>{q.source?<a href={q.source}>{q.name}</a>:q.name}{q.notes.map(n=><small key={n}>{n}</small>)}</li>)}</ol>
        </details>
      </>}
      <p className="qp-muted">XP projections assume the quests can be completed. Verify items, combat, quest points, and any requirements mentioned in the source guides.</p>
    </section>
  </div>;
}
