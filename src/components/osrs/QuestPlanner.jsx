import { useEffect, useState } from "react";
import catalog from "../../data/osrs-quests.json";
import QuestSupplies from "./QuestSupplies.jsx";
import { cleanName, validName, officialUrl, lookupPlayer, parseOfficial } from "../../lib/osrs-hiscores.mjs";
import { defaultLampSkill, levelAt, plan, resolveLampSkill, restoreLampPreference, skills, xpAt } from "../../lib/osrs-plan.mjs";

const key = "avinoc-osrs-plan-v1";
const initial = { selected: [], completed: [], entries: {}, preferred: "auto", lampPreferenceVersion: 2, rate: "", mode: "xp", custom: [], account: "main", accountOverride: false, strategy: "first", packed: {}, imported: null };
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
  const [character, setCharacter] = useState("");
  const [officialText, setOfficialText] = useState("");
  const [lookup, setLookup] = useState({pending:false,message:""});
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if (saved && typeof saved === "object" && Array.isArray(saved.selected) && Array.isArray(saved.completed)) set({...initial, ...saved, preferred:restoreLampPreference(saved.preferred,saved.lampPreferenceVersion), lampPreferenceVersion:2});
    } catch { setStorageOk(false); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(key, JSON.stringify(model)); } catch { setStorageOk(false); }
  }, [ready, model]);
  function applyImport(data) {
    set(m=>({...m, mode:"xp", entries:data.entries, imported:data.imported,
      account:m.accountOverride ? m.account : (data.suggested ?? m.account),
      strategy: !m.accountOverride && data.suggested && m.account!==data.suggested ? (data.suggested==="iron"?"as-needed":"first") : m.strategy }));
  }
  async function importPlayer(e) {
    e.preventDefault();
    if (lookup.pending) return;
    setLookup({pending:true,message:"Looking up public Hiscores XP…"});
    try {
      const result = await lookupPlayer(character);
      applyImport(result);
      setLookup({pending:false,message:"Skill XP imported. Your quest selections are unchanged."});
    } catch (err) {
      setLookup({pending:false,message:err.name==="TypeError"||err.name==="TimeoutError" ?
        "Could not reach the lookup service. Use Jagex import below or enter XP manually." : err.message, error:true});
    }
  }
  function pasteOfficial() {
    try {
      if (officialText.length>500000) throw new Error("That response is too large. Paste only the Hiscores JSON.");
      const data=parseOfficial(JSON.parse(officialText));
      applyImport(data); setOfficialText(""); setLookup({pending:false,message:"Official Hiscores XP imported. Set the account mode if needed."});
    } catch (err) {
      setLookup({pending:false,message:err instanceof SyntaxError?"That isn’t valid JSON. Open the official URL and copy the entire response.":err.message,error:true});
    }
  }
  function switchAccount() {
    set(m=>({...m, accountOverride:true, account:m.account==="main"?"iron":"main",strategy:m.account==="main"?"as-needed":"first" }));
  }
  function loadRoute(ids) {
    set(m=>({...m,account:"iron",accountOverride:true,strategy:"as-needed",selected:[...ids.filter(id=>!m.completed.includes(id)),...m.selected.filter(id=>!ids.includes(id))]}));
    setFilter("");
  }
  function pack(id) { set(m=>({...m,packed:{...m.packed,[id]:!m.packed[id]}})); }
  const dateText=model.imported?.recorded && Number.isFinite(Date.parse(model.imported.recorded))
    ? new Intl.DateTimeFormat("en-US",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"}).format(new Date(model.imported.recorded))+" UTC"
    : null;
  const cleaned=cleanName(character);
  const change = (field,value) => set(m => ({...m, [field]:value}));
  const quests = [...catalog.quests, ...model.custom];
  const xp = gameXP(model.entries,model.mode);
  const lampSkill=resolveLampSkill(model.account,model.preferred);
  const result = plan(quests, model.selected, model.completed, xp, lampSkill, model.strategy);
  const needed = new Set([lampSkill,...result.rows.map(r=>r.skill)]);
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
    set(m=>({...m,entries:{...m.entries,[s]:value},imported:m.imported ? {...m.imported,edited:true} : null}));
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
    <section className="qp-import" aria-labelledby="qp-load">
      <div className="qp-import-info">
        <p className="qp-kicker">CHARACTER SETUP</p><h2 id="qp-load">Start with your character</h2>
        <p>Load XP by RuneScape name, or enter stats yourself. No game login required.</p>
      </div>
      <form onSubmit={importPlayer} className="qp-lookup">
        <label className="qp-field">RuneScape character name<input name="character" value={character} onChange={e=>setCharacter(e.target.value)} minLength={1} maxLength={12} autoComplete="off" placeholder="Enter character name" required /></label>
        <button className="qp-lookup-submit" type="submit" disabled={lookup.pending}>{lookup.pending?"Loading…":"Load skills →"}</button>
      </form>
      <div className="qp-import-meta">
        <fieldset><legend>Account playstyle</legend>
          <label><input type="radio" name="account-mode" value="main" checked={model.account==="main"} onChange={switchAccount} /> Main</label>
          <label><input type="radio" name="account-mode" value="iron" checked={model.account==="iron"} onChange={switchAccount} /> Ironman</label>
        </fieldset>
        <p>{model.accountOverride?"Manual mode selected.":"Lookup can select the mode for you."} {model.account==="iron"?"Supply routes won’t use the Grand Exchange.":"Supply routes can use the Grand Exchange."}</p>
      </div>
      <div className="qp-lookup-state" aria-live="polite">
        {model.imported && <p><strong>{model.imported.name}</strong> · {Object.keys(model.entries).length} skill entries · {model.imported.source}{dateText?" · "+dateText:""}{model.imported.edited?" · Manually edited":""}</p>}
        {lookup.message && <p className={lookup.error?"qp-warning":""}>{lookup.message}</p>}
      </div>
      <details className="qp-official"><summary>Import directly from Jagex instead</summary>
        <p>One-click lookup reads an existing <a href="https://docs.wiseoldman.net/api/players/player-endpoints">Wise Old Man snapshot</a>; it does not register or refresh characters. To use the latest data from the <a href="https://developer.runescape.com/platform/modules/hiscores/index-lite.html">official Hiscores</a>, open the JSON, copy it, then paste it below.</p>
        {validName(cleaned)&&<p><a href={officialUrl(cleaned)} target="_blank" rel="noopener noreferrer">Open Jagex Hiscores JSON for {cleaned} ↗</a></p>}
        {!validName(cleaned)&&<p>Enter a valid character name above to show the official link.</p>}
        <label className="qp-field">Official Hiscores JSON<textarea value={officialText} onChange={e=>setOfficialText(e.target.value)} maxLength={500000} rows={3} /></label>
        <button type="button" onClick={pasteOfficial} disabled={lookup.pending||!officialText.trim()}>Import official XP</button>
      </details>
    </section>
    <div className="qp-bar">
      <p>{storageOk?"Your quest queue stays in this browser. Lookup sends only the name to the data source.":"Browser storage is unavailable. This plan will not be saved."}</p>
      <div><button type="button" onClick={()=>{set({...example, account:model.account, accountOverride:model.accountOverride,strategy:model.strategy,preferred:model.preferred});setFilter("");setLookup({pending:false,message:""});}} disabled={lookup.pending}>Load example</button>{" "}
      <button type="button" onClick={()=>{if(window.confirm("Clear this browser’s quest plan?")) {set(initial);setFilter("");setCharacter("");setOfficialText("");setLookup({pending:false,message:""});}}} disabled={lookup.pending}>Clear plan</button></div>
    </div>
    <section className="qp-routes">
      <div><p className="qp-kicker">IRONMAN ROUTE PACKS</p><h2>Prepare for the next stop</h2><p>These are quest-prep slices alongside the <a href="https://oldschool.runescape.wiki/w/Guide:Mootrius_Ironman_Guide">Mootrius Ironman Guide</a>, not a copy of the full route.</p></div>
      <div className="qp-route-actions">
        <button type="button" onClick={()=>loadRoute(["knight","giants","crest"])}>Chaos gauntlets <small>Knight’s Sword → Foundry → Family Crest</small></button>
        <button type="button" onClick={()=>loadRoute(["bone"])}>Fossil Island <small>Dig Site → Bone Voyage</small></button>
      </div>
    </section>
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
          <label className="qp-field">Preferred lamp skill<select value={model.preferred} onChange={e=>change("preferred",e.target.value)}><option value="auto">Automatic · {defaultLampSkill(model.account)}</option>{skills.map(s=><option key={s}>{s}</option>)}</select></label>
        </div>
        <label className="qp-field">Training strategy<select value={model.strategy} onChange={e=>change("strategy",e.target.value)}><option value="first">Train before all quests</option><option value="as-needed">Train as each quest needs it</option></select></label>
        <p className="qp-muted">{model.mode==="level"?"Level-only estimates use XP at the start of that level.":"Enter the XP shown in game for an exact training gap."} Blank skills use level 1 (Hitpoints 10).</p>
        <div className="qp-inputs">{relevant.map(s=><label className="qp-field" key={s}>{s}<input aria-label={s+(model.mode==="xp"?" XP":" level")} type="number" inputMode="numeric" min={model.mode==="xp"?0:1} max={model.mode==="xp"?200000000:99} step="1" value={model.entries[s]??""} onChange={e=>editSkill(s,e.target.value)} placeholder={model.mode==="xp"?(s==="Hitpoints"?"1154":"0"):(s==="Hitpoints"?"10":"1")} /></label>)}</div>
        <label className="qp-field qp-cost">Optional: Construction cost in GP per XP<input type="number" inputMode="decimal" min="0" max="100000" step="any" placeholder="e.g. 5.5" value={model.rate} onChange={e=>change("rate",e.target.value)} /></label>
        <small className="qp-muted">Uses your input, not a live market quote.</small>
      </section>
    </div>
    <QuestSupplies ordered={result.ordered} mode={model.account} packed={model.packed} onPack={pack} />
    <section className="qp-panel qp-result" aria-labelledby="qp-plan">
      <p className="qp-kicker">03 / YOUR PLAN</p><h2 id="qp-plan">{model.strategy==="first"?"Train first, quest second":"Quest-by-quest training route"}</h2>
      <p className="qp-muted">Targets are base levels without boosts. {model.strategy==="first"?"Rewards never reduce the XP you need before the quest run.":"Earlier quest rewards count toward later level requirements."} Prerequisites in the catalog are added unless marked completed.</p>
      {result.ordered.length===0 ? <p role="status">Select a quest to calculate your plan.</p> : <>
        <div className="qp-summary" aria-live="polite"><strong>{result.ordered.length} planned quests</strong><span>{result.rows.filter(r=>r.train>0).length} skill targets need training</span><span>{comma(result.rows.reduce((a,r)=>a+r.lamp,0))} assigned lamp XP</span></div>
        {model.strategy==="first" && queued.has("druid") && result.rows.some(r=>r.skill==="Herblore" && r.train>0) && <p className="qp-warning">Complete Druidic Ritual before training Herblore in game. Mark it completed and refresh your Herblore XP here before using the remaining training target.</p>}
        {result.rows.length>0 && <div className="qp-table-wrap"><table><caption className="sr-only">Training gaps and projected quest rewards</caption>
          <thead><tr>{["Skill","Train to","Grind XP","Fixed XP","Lamp XP","Final level"].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{result.rows.map(r=><tr key={r.skill}><th scope="row">{r.skill}{!r.provided&&<small>Default start</small>}</th><td>{r.target??"—"}</td><td>{comma(r.train)}</td><td>{comma(r.reward)}</td><td>{comma(r.lamp)}</td><td>{levelAt(r.end)}</td></tr>)}</tbody>
        </table></div>}
        {construction&&model.rate!==""&&Number(model.rate)>=0&&Number(model.rate)<=100000&&<p><strong>Construction training estimate:</strong> {comma(Math.round(construction.train*Number(model.rate)))} GP at your rate.</p>}
        {result.unassigned.length>0&&<p className="qp-warning">{comma(result.unassigned.reduce((sum,l)=>sum+l.xp,0))} lamp XP not assigned. {Array.from(new Set(result.unassigned.map(l=>l.name+" ("+(l.reason ?? "requires level "+l.min)+")"))).join(", ")}. Ineligible lamps aren’t counted in the projection.</p>}
        <details open><summary>Quest order &amp; checks</summary>
          <ol className="qp-order">{result.ordered.map(q=><li key={q.id}>{q.source?<a href={q.source}>{q.name}</a>:q.name}{result.before[q.id]?.map(t=><small key={t.skill}>Before this quest: train {t.skill} to {t.level} (+{comma(t.xp)} XP).</small>)}{q.notes.map(n=><small key={n}>{n}</small>)}</li>)}</ol>
        </details>
      </>}
      <p className="qp-muted">XP projections assume the quests can be completed. Verify items, combat, quest points, and any requirements mentioned in the source guides.</p>
    </section>
  </div>;
}
