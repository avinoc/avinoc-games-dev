import { useEffect, useState } from "react";
import catalog from "../../data/osrs-quests.json";
import { MAX_QUEST_FILE, characterKey, importedQuestIds, readQuestExport } from "../../lib/osrs-quest-import.mjs";
import { pairQuestExport, readLocalFile } from "../../lib/osrs-character-export.mjs";
import ExportPaths from "./ExportPaths.jsx";
import QuestJournal from "./QuestJournal.jsx";
import FossilIslandPrep from "./FossilIslandPrep.jsx";
import RouteTravel, { TravelSettings } from "./RouteTravel.jsx";
import { retainTravelProfiles } from "../../lib/osrs-planner-storage.mjs";
import { gauntletTravel, travelProfile } from "../../lib/osrs-route-travel.mjs";
import { remainingQuestStops } from "../../lib/osrs-route-progress.mjs";
import QuestSupplies from "./QuestSupplies.jsx";
import { cleanName, validName, officialUrl, lookupPlayer, parseOfficial } from "../../lib/osrs-hiscores.mjs";
import { defaultLampSkill, levelAt, plan, resolveLampSkill, restoreLampPreference, skills, xpAt } from "../../lib/osrs-plan.mjs";

const key = "avinoc-osrs-plan-v1";
const initial = { selected: [], completed: [], entries: {}, preferred: "auto", lampPreferenceVersion: 2, rate: "", mode: "xp", custom: [], account: "main", accountOverride: false, strategy: "first", packed: {}, imported: null, questImport: null, lastCharacter: "", museumKudos: "", routeProfiles: {}, completedByCharacter: {} };
const fmt = new Intl.NumberFormat("en-US");
const comma = n => fmt.format(n);
const fromProfile = (table, key) => table && Object.hasOwn(table,key) ? table[key] : undefined;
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
  const [questNotice, setQuestNotice] = useState("");
  const [questPending, setQuestPending] = useState(false);
  const [hideDone, setHideDone] = useState(false);
  const [lookup, setLookup] = useState({pending:false,message:""});
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if (saved && typeof saved === "object" && Array.isArray(saved.selected) && Array.isArray(saved.completed)) {
        const lastCharacter=[saved.lastCharacter,saved.imported?.identity,saved.imported?.name==="Character"?null:saved.imported?.name,saved.questImport?.name]
          .filter(name=>typeof name==="string").map(cleanName).find(validName) ?? "";
        set({...initial, ...saved, lastCharacter, preferred:restoreLampPreference(saved.preferred,saved.lampPreferenceVersion), lampPreferenceVersion:2});
        setCharacter(lastCharacter);
      }
    } catch { setStorageOk(false); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(key, JSON.stringify(model)); } catch { setStorageOk(false); }
  }, [ready, model]);
  useEffect(()=>{
    function revealSection(){
      const id=window.location.hash.slice(1);
      if(!/^qp-[a-z-]+$/.test(id))return;
      const target=document.getElementById(id);
      if(!target)return;
      let opened=false;
      for(let node=target;node;node=node.parentElement){
        if(node instanceof HTMLDetailsElement&&!node.open){node.open=true;opened=true;}
      }
      if(opened)target.scrollIntoView({block:"start"});
    }
    revealSection();
    window.addEventListener("hashchange",revealSection);
    return ()=>window.removeEventListener("hashchange",revealSection);
  },[ready,model.account]);
  function applyImport(data, nameHint) {
    const knownName=data.imported.name==="Character" ? nameHint : data.imported.name;
    if (knownName) setCharacter(knownName);
    setQuestNotice("");

    set(m=>({...m, lastCharacter:knownName||m.lastCharacter, mode:"xp", entries:data.entries, imported:{...data.imported, name:knownName||"Character", identity:knownName||null},
      account:m.accountOverride ? m.account : (data.suggested ?? m.account),
      strategy: !m.accountOverride && data.suggested && m.account!==data.suggested ? (data.suggested==="iron"?"as-needed":"first") : m.strategy }));
  }
  async function importPlayer(e) {
    e.preventDefault();
    if (lookup.pending) return;
    setLookup({pending:true,message:"Looking up public Hiscores XP…"});
    try {
      const result = await lookupPlayer(character);
      applyImport(result,cleanName(character));
      setLookup({pending:false,message:"Skill XP imported. Hiscores do not include quest progress."});
    } catch (err) {
      setLookup({pending:false,message:err.name==="TypeError"||err.name==="TimeoutError" ?
        "Could not reach the lookup service. Use Jagex import below or enter XP manually." : err.message, error:true});
    }
  }
  function pasteOfficial() {
    try {
      if (officialText.length>500000) throw new Error("That response is too large. Paste only the Hiscores JSON.");
      const data=parseOfficial(JSON.parse(officialText));
      applyImport(data, validName(cleanName(character))?cleanName(character):null); setOfficialText(""); setLookup({pending:false,message:"Official Hiscores XP imported. Set the account mode if needed."});
    } catch (err) {
      setLookup({pending:false,message:err instanceof SyntaxError?"That isn’t valid JSON. Open the official URL and copy the entire response.":err.message,error:true});
    }
  }
  function switchAccount() {
    set(m=>({...m, accountOverride:true, account:m.account==="main"?"iron":"main",strategy:m.account==="main"?"as-needed":"first" }));
  }
  function loadRoute(ids) {
    set(m=>({...m,account:"iron",accountOverride:true,strategy:"as-needed",selected:[...ids.filter(id=>!completed.includes(id)),...m.selected.filter(id=>!ids.includes(id))]}));
    setFilter("");
  }
  const dateText=model.imported?.recorded && Number.isFinite(Date.parse(model.imported.recorded))
    ? new Intl.DateTimeFormat("en-US",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"}).format(new Date(model.imported.recorded))+" UTC"
    : null;
  const cleaned=cleanName(character);
  const change = (field,value) => set(m => ({...m, [field]:value}));
  const quests = [...catalog.quests, ...model.custom];
  const skillIdentity=model.imported?.identity ?? (model.imported?.name!=="Character" ? model.imported?.name : null);
  const activeQuestImport=model.questImport && (!skillIdentity || characterKey(model.questImport.name)===characterKey(skillIdentity)) ? model.questImport : null;
  const synced=new Set(importedQuestIds(activeQuestImport,quests));
  const routeCharacter=characterKey(activeQuestImport?.name||skillIdentity)||"";
  const manualCompleted=routeCharacter?(fromProfile(model.completedByCharacter,routeCharacter)??[]):model.completed;
  const completed=[...new Set([...manualCompleted,...synced])];
  const routeProfile=fromProfile(model.routeProfiles,routeCharacter)??(routeCharacter
    ? {checks:{}, packed:{}, kudos:""}
    : {checks:{},packed:model.packed,kudos:model.museumKudos});
  function updateRoute(updater) {
    set(m=>({...m,routeProfiles:{...m.routeProfiles,[routeCharacter]:updater(fromProfile(m.routeProfiles,routeCharacter)??routeProfile)}}));
  }
  function pack(id) {updateRoute(p=>({...p,packed:{...p.packed,[id]:!p.packed[id]}}));}
  const gauntlets=remainingQuestStops(["knight","giants","crest"],quests,completed);

  const visibleQuests=quests.filter(q=>q.name.toLowerCase().includes(filter.trim().toLowerCase()) && (!hideDone||!completed.includes(q.id)));
  async function importQuests(e) {
    const files=[...e.currentTarget.files];
    const file=files[0];
    e.currentTarget.value="";
    if (!file) return;
    setQuestPending(true);
    try {
      if (file.size>MAX_QUEST_FILE) throw new Error("That file is too large. Choose the Quest State Exporter JSON.");
      let raw;
      if(files.length===1) {
        if(file.name==="quests.json") {
          const data=await readLocalFile(file);
          if(Array.isArray(data.quests)) throw Error("Select both quests.json and character.json from the same Character Export folder (Ctrl-click on Windows).");
        }
        raw=await file.text();
      } else if(files.length===2) {
        const questsFile=files.find(f=>f.name==="quests.json"), identityFile=files.find(f=>f.name==="character.json");
        if(!questsFile||!identityFile) throw Error("Choose quests.json and character.json from the same Character Export folder.");
        const [q,identity]=await Promise.all([readLocalFile(questsFile),readLocalFile(identityFile)]);
        raw=JSON.stringify(pairQuestExport(q,identity));
      } else throw Error("Select only the quest export, or the two Character Export files.");
      const snapshot=readQuestExport(raw,skillIdentity);
      set(m=>{
        const currentName=m.imported?.identity ?? (m.imported?.name!=="Character" ? m.imported?.name : null);
        return currentName && characterKey(currentName)!==characterKey(snapshot.name) ? m : {...m,questImport:snapshot,lastCharacter:currentName||snapshot.name};
      });
      if (!skillIdentity) setCharacter(snapshot.name);
      setQuestNotice("");
    } catch (err) { setQuestNotice(err.message || "Could not read the file."); }
    finally { setQuestPending(false); }
  }
  const xp = gameXP(model.entries,model.mode);
  const matchedXP={...activeQuestImport?.skillXP,...(activeQuestImport && !skillIdentity ? {} : xp)};
  const travel=travelProfile({...routeProfile.travel,xp:matchedXP,snapshot:activeQuestImport});
  const lampSkill=resolveLampSkill(model.account,model.preferred);
  const result = plan(quests, model.selected, completed, xp, lampSkill, model.strategy);
  const needed = new Set([lampSkill,...result.rows.map(r=>r.skill)]);
  const relevant = skills.filter(s=>needed.has(s));
  const construction = result.rows.find(r=>r.skill==="Construction");
  const queued = new Set(result.ordered.map(q=>q.id));
  function choose(id, status) {
    set(m=>{
      const prior=routeCharacter?(fromProfile(m.completedByCharacter,routeCharacter)??[]):m.completed;
      const chosen=[...prior.filter(x=>x!==id),...(status==="done"?[id]:[])];
      return {...m, questImport:activeQuestImport && synced.has(id) && status!=="done" ?
        {...m.questImport,ignored:[...(m.questImport.ignored??[]),id]} : m.questImport,
        selected:[...m.selected.filter(x=>x!==id),...(status==="plan"?[id]:[])],
        ...(routeCharacter?{completedByCharacter:{...m.completedByCharacter,[routeCharacter]:chosen}}:{completed:chosen})};
    });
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
      <div className="qp-section-head qp-import-info"><h2 id="qp-load">Character</h2>
        <span className="qp-muted">{storageOk?"Saved in this browser":"Browser storage unavailable"}</span>
      </div>
      <form onSubmit={importPlayer} className="qp-lookup">
        <label className="qp-field">RuneScape character name<input name="character" value={character} onChange={e=>setCharacter(e.target.value)} minLength={1} maxLength={12} autoComplete="off" placeholder="Enter character name" required /></label>
        <button className="qp-lookup-submit" type="submit" disabled={lookup.pending||questPending}>{lookup.pending?"Loading…":"Load skills →"}</button>
      </form>
      <div className="qp-import-meta">
        <fieldset><legend className="sr-only">Account playstyle</legend>
          <label><input type="radio" name="account-mode" value="main" checked={model.account==="main"} onChange={switchAccount} /> Main</label>
          <label><input type="radio" name="account-mode" value="iron" checked={model.account==="iron"} onChange={switchAccount} /> Ironman</label>
        </fieldset>

      </div>
      <div className="qp-lookup-state" aria-live="polite">
        {model.imported && <p><strong>{model.imported.name}</strong> · {Object.keys(model.entries).length} skill entries · {model.imported.source}{dateText?" · "+dateText:""}{model.imported.edited?" · Manually edited":""}</p>}
        {lookup.message && <p className={lookup.error?"qp-warning":""}>{lookup.message}</p>}
      </div>
      {activeQuestImport && <p className="qp-import-line" aria-live="polite"><strong>Imported for {activeQuestImport.name}:</strong> {activeQuestImport.reportedCount} quests complete</p>}
      {model.questImport&&!activeQuestImport && <p className="qp-muted" role="status">{model.questImport.name}’s quest import isn’t shown for this character.</p>}
      <div className="qp-character-tools">
      <details className="qp-secondary" id="qp-import-progress">
        <summary>Import RuneLite progress</summary>
        <div className="qp-quest-import">
          <div><p>Select both <code>quests.json</code> and <code>character.json</code> from the same export folder. Files stay in this browser.</p></div>
          <div><label className="qp-field">RuneLite quest export<input type="file" accept=".json,application/json" multiple onChange={importQuests} disabled={lookup.pending||questPending}/></label><ExportPaths legacy /></div>
          <div aria-live="polite">
            {activeQuestImport && <button type="button" className="qp-unlink" onClick={()=>{change("questImport",null);setQuestNotice("");}}>Remove import</button>}
            {questPending&&<p>Reading quest export…</p>}
            {questNotice&&<p className="qp-warning">{questNotice}</p>}
          </div>
        </div>
      </details>
      <details className="qp-official qp-secondary"><summary>Import Jagex XP</summary>
        <p>Load skills uses a saved <a href="https://docs.wiseoldman.net/api/players/player-endpoints">Wise Old Man snapshot</a>. For the latest XP, copy and paste the Jagex JSON below.</p>
        {validName(cleaned)&&<p><a href={officialUrl(cleaned)} target="_blank" rel="noopener noreferrer">Open Jagex Hiscores JSON for {cleaned} ↗</a></p>}
        {!validName(cleaned)&&<p>Enter a valid character name above to show the official link.</p>}
        <label className="qp-field">Official Hiscores JSON<textarea value={officialText} onChange={e=>setOfficialText(e.target.value)} maxLength={500000} rows={3} /></label>
        <button type="button" onClick={pasteOfficial} disabled={lookup.pending||questPending||!officialText.trim()}>Import official XP</button>
      </details>
      <details className="qp-secondary"><summary>Plan tools</summary>
        <div className="qp-tool-actions">
          <button type="button" onClick={()=>{set(m=>({...example,lastCharacter:m.lastCharacter,account:m.account,accountOverride:m.accountOverride,strategy:m.strategy,preferred:m.preferred,routeProfiles:m.routeProfiles}));setFilter("");setQuestNotice("");setHideDone(false);setLookup({pending:false,message:""});}} disabled={lookup.pending||questPending}>Load example</button>
          <button type="button" onClick={()=>{if(window.confirm("Clear the quest plan and import? Travel unlocks will stay saved.")) {set(m=>({...initial,routeProfiles:retainTravelProfiles(m.routeProfiles)}));setFilter("");setCharacter("");setOfficialText("");setQuestNotice("");setHideDone(false);setLookup({pending:false,message:""});}}} disabled={lookup.pending||questPending}>Clear plan</button>
        </div>
      </details>
      </div>
    </section>
    {model.account==="iron"&&<section className="qp-routes" aria-label="Ironman route packs">
      <div className="qp-section-head"><h2>Ironman routes</h2><a href="https://oldschool.runescape.wiki/w/Guide:Mootrius_Ironman_Guide">Mootrius guide ↗</a></div>
      <TravelSettings profile={travel} settings={routeProfile.travel??{}} onUpdate={update=>updateRoute(p=>({...p,travel:update(p.travel??{})}))} />
      {completed.includes("crest")?<p className="qp-route-done">✓ Family Crest complete</p>:<details className="qp-fossil" id="qp-gauntlet-travel">
        <summary>Chaos gauntlets <small>{gauntlets.length} quests left</small></summary>
        <div className="qp-fossil-band"><button type="button" onClick={()=>loadRoute(gauntlets.map(q=>q.id))}>Add unfinished quests to plan</button></div>
        <div className="qp-fossil-stops">{gauntlets.map(q=><article key={q.id}><h3>{q.name}</h3><RouteTravel stops={gauntletTravel[q.id]} profile={travel}/></article>)}</div>
      </details>}
      <FossilIslandPrep completed={completed} quests={quests} snapshot={activeQuestImport}
        xp={matchedXP} packed={routeProfile.packed} travel={travel}
        onPack={pack}
        onLoad={()=>loadRoute(["bone"])} kudos={routeProfile.kudos}
        onKudos={v=>{if(v===""||(/^\d{1,3}$/.test(v)))updateRoute(p=>({...p,kudos:v}));}}
        checks={routeProfile.checks} onCheck={id=>updateRoute(p=>({...p,checks:{...p.checks,[id]:!p.checks[id]}}))} />
    </section>}
    <div className="qp-main">
      <section className="qp-panel qp-quests-panel" aria-labelledby="qp-quests">
        <div className="qp-section-head"><h2 id="qp-quests">Quests</h2><span className="qp-muted">{result.ordered.length} in plan</span></div>
        {activeQuestImport&&<QuestJournal key={activeQuestImport.name+"-"+activeQuestImport.recorded+"-"+Boolean(activeQuestImport.rows)} snapshot={activeQuestImport} quests={quests} staged={queued} onPlan={id=>choose(id,"plan")} />}
        {model.account==="main"&&<p className="qp-muted">Use RuneLite Quest Helper for the walkthrough.</p>}
        <details className="qp-secondary" id="qp-catalog" open={!activeQuestImport}><summary>Planning catalog</summary>
        <label className="qp-field">Find a catalog quest<input type="search" value={filter} onChange={e=>setFilter(e.target.value)} placeholder="e.g. Tower of Life" /></label>
        <div className="qp-queue-tools"><label><input type="checkbox" checked={hideDone} onChange={e=>setHideDone(e.target.checked)}/> Hide completed</label></div>
        <ul className="qp-list">
          {visibleQuests.map(q=><li key={q.id} data-status={completed.includes(q.id)?"done":queued.has(q.id)?"plan":"skip"}>
            <span>{q.source ? <a href={q.source}>{q.name}</a> : q.name}
            {synced.has(q.id)&&<small>Completed in RuneLite</small>}
            {queued.has(q.id)&&!model.selected.includes(q.id)&&<small>Required by a planned quest</small>}
            {q.id.startsWith("custom-")&&<button type="button" aria-label={"Remove custom quest "+q.name} onClick={()=>removeCustom(q.id)}>Remove</button>}</span>
            <select aria-label={q.name+" status"} value={completed.includes(q.id)?"done":model.selected.includes(q.id)?"plan":"skip"} onChange={e=>choose(q.id,e.target.value)}>
              <option value="skip">Not selected</option><option value="plan">Plan</option><option value="done">Completed</option>
            </select>
          </li>)}
          {visibleQuests.length===0&&<li>{hideDone&&!filter.trim()?"No unfinished quests in the planning catalog. Imported quests are listed above when available.":"No planning catalog quests match this search."}</li>}
        </ul>
        <details className="qp-custom"><summary>Add a custom quest</summary>
          <form onSubmit={addCustom}>
            <label className="qp-field">Quest name<input name="name" maxLength={80} required /></label>
            <label className="qp-field">Required levels<input name="req" maxLength={400} placeholder="Agility 50, Crafting 40" /></label>
            <label className="qp-field">Fixed XP rewards<input name="reward" maxLength={400} placeholder="Agility 5000" /></label>
            <button type="submit">Add and plan</button>
            {customError&&<p role="alert">{customError}</p>}
          </form>
        </details>
        </details>
      </section>
      <section className="qp-panel qp-result" aria-labelledby="qp-plan">
        <div className="qp-section-head"><h2 id="qp-plan">Training plan</h2></div>
        <details className="qp-secondary" id="qp-skills"><summary>Skills &amp; training settings</summary>
        <div className="qp-settings">
          <label className="qp-field">Enter as<select value={model.mode} onChange={e=>switchMode(e.target.value)}><option value="xp">Exact XP</option><option value="level">Base level</option></select></label>
          <label className="qp-field">Preferred lamp skill<select value={model.preferred} onChange={e=>change("preferred",e.target.value)}><option value="auto">Automatic · {defaultLampSkill(model.account)}</option>{skills.map(s=><option key={s}>{s}</option>)}</select></label>
        </div>
        <label className="qp-field">Training strategy<select value={model.strategy} onChange={e=>change("strategy",e.target.value)}><option value="first">Train before all quests</option><option value="as-needed">Train as each quest needs it</option></select></label>
        <p className="qp-muted">{model.mode==="level"?"Uses XP at the start of each level. ":""}Blank skills use level 1 (Hitpoints 10).</p>
        <div className="qp-inputs">{relevant.map(s=><label className="qp-field" key={s}>{s}<input aria-label={s+(model.mode==="xp"?" XP":" level")} type="number" inputMode="numeric" min={model.mode==="xp"?0:1} max={model.mode==="xp"?200000000:99} step="1" value={model.entries[s]??""} onChange={e=>editSkill(s,e.target.value)} placeholder={model.mode==="xp"?(s==="Hitpoints"?"1154":"0"):(s==="Hitpoints"?"10":"1")} /></label>)}</div>
        <label className="qp-field qp-cost">Optional: Construction cost in GP per XP<input type="number" inputMode="decimal" min="0" max="100000" step="any" placeholder="e.g. 5.5" value={model.rate} onChange={e=>change("rate",e.target.value)} /></label>
        </details>
      {result.ordered.length===0 ? <p className="qp-muted" role="status">Add a quest to see what to train.</p> : <>
        <div className="qp-summary" aria-live="polite"><strong>{result.rows.filter(r=>r.train>0).length} skills to train</strong><span>{comma(result.rows.reduce((a,r)=>a+r.lamp,0))} lamp XP</span></div>
        {model.strategy==="first" && queued.has("druid") && result.rows.some(r=>r.skill==="Herblore" && r.train>0) && <p className="qp-warning">Complete Druidic Ritual before training Herblore in game. Mark it completed and refresh your Herblore XP here before using the remaining training target.</p>}
        {result.rows.length>0 && <div className="qp-table-wrap"><table><caption className="sr-only">Training gaps and projected quest rewards</caption>
          <thead><tr>{["Skill","Train to","Grind XP","Fixed XP","Lamp XP","Final level"].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{result.rows.map(r=><tr key={r.skill}><th scope="row">{r.skill}{!r.provided&&<small>Default start</small>}</th><td>{r.target??"—"}</td><td>{comma(r.train)}</td><td>{comma(r.reward)}</td><td>{comma(r.lamp)}</td><td>{levelAt(r.end)}</td></tr>)}</tbody>
        </table></div>}
        {construction&&model.rate!==""&&Number(model.rate)>=0&&Number(model.rate)<=100000&&<p><strong>Construction training estimate:</strong> {comma(Math.round(construction.train*Number(model.rate)))} GP at your rate.</p>}
        {result.unassigned.length>0&&<p className="qp-warning">{comma(result.unassigned.reduce((sum,l)=>sum+l.xp,0))} lamp XP not assigned. {Array.from(new Set(result.unassigned.map(l=>l.name+" ("+(l.reason ?? "requires level "+l.min)+")"))).join(", ")}. Ineligible lamps aren’t counted in the projection.</p>}
        <details className="qp-secondary"><summary>Quest order &amp; checks</summary>
          <p className="qp-muted">Base levels, no boosts. {model.strategy==="first"?"Train before quest rewards.":"Earlier rewards count toward later requirements."} Check items and other requirements in Quest Helper.</p>
          <ol className="qp-order">{result.ordered.map(q=><li key={q.id}>{q.source?<a href={q.source}>{q.name}</a>:q.name}{result.before[q.id]?.map(t=><small key={t.skill}>Before this quest: train {t.skill} to {t.level} (+{comma(t.xp)} XP).</small>)}{q.notes.map(n=><small key={n}>{n}</small>)}</li>)}</ol>
        </details>
      </>}
      <QuestSupplies ordered={result.ordered} mode={model.account} packed={routeProfile.packed} onPack={pack} />
    </section>
    </div>
  </div>;
}

