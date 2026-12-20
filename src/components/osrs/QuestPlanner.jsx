import { useEffect, useState } from "react";
import catalog from "../../data/osrs-quests.json";
import { MAX_QUEST_FILE, characterKey, importedQuestIds, readQuestExport } from "../../lib/osrs-quest-import.mjs";
import { pairQuestExport, readLocalFile } from "../../lib/osrs-character-export.mjs";
import ExportPaths from "./ExportPaths.jsx";
import QuestJournal from "./QuestJournal.jsx";
import FossilIslandPrep from "./FossilIslandPrep.jsx";
import RouteTravel, { TravelSettings } from "./RouteTravel.jsx";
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
      <div className="qp-import-info">
        <p className="qp-kicker">01 / CHARACTER SETUP</p><h2 id="qp-load">Start with your character</h2>
        <p>Load XP by RuneScape name, or enter stats yourself. No game login required.</p>
      </div>
      <form onSubmit={importPlayer} className="qp-lookup">
        <label className="qp-field">RuneScape character name<input name="character" value={character} onChange={e=>setCharacter(e.target.value)} minLength={1} maxLength={12} autoComplete="off" placeholder="Enter character name" required /></label>
        <button className="qp-lookup-submit" type="submit" disabled={lookup.pending||questPending}>{lookup.pending?"Loading…":"Load skills →"}</button>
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
        <button type="button" onClick={pasteOfficial} disabled={lookup.pending||questPending||!officialText.trim()}>Import official XP</button>
      </details>
      <div className="qp-quest-import" id="qp-import-progress">
        <div><h3>Import completed quests</h3>
          <p>Hiscores only provide skills. From RuneLite’s <a href="https://github.com/runelite/plugin-hub/blob/master/plugins/character-export">Character Export</a> plugin, choose both <code>quests.json</code> and <code>character.json</code> from the same character folder. The original <a href="https://github.com/runelite/plugin-hub/blob/master/plugins/quest-state-exporter">Quest State Exporter</a> still works with its single JSON. Files stay in your browser.</p>
        </div>
        <div><label className="qp-field">RuneLite quest export<input type="file" accept=".json,application/json" multiple onChange={importQuests} disabled={lookup.pending||questPending}/></label><ExportPaths legacy /></div>
        <div aria-live="polite">
          {activeQuestImport && <div className="qp-import-success"><p><strong>Imported for {activeQuestImport.name}: {activeQuestImport.reportedCount} completed</strong>{activeQuestImport.recorded ? " · "+activeQuestImport.recorded.slice(0,10) : ""}</p><p>{synced.size} marked complete in the planning catalog ({quests.length} supported). The quest queue shows all imported statuses, with planning available for the catalog quests.</p><button type="button" className="qp-unlink" onClick={()=>{change("questImport",null);setQuestNotice("");}}>Remove import</button></div>}
          {model.questImport&&!activeQuestImport && <p>Showing a different character. {model.questImport.name}’s imported completions are not applied.</p>}
          {questPending&&<p>Reading quest export…</p>}
          {questNotice&&<p className="qp-warning">{questNotice}</p>}
        </div>
      </div>
    </section>
    <nav className="qp-jump" aria-label="Planner sections"><a href="#qp-load"><b>01</b> Character</a><a href="#qp-quests"><b>02</b> Quest queue</a><a href="#qp-plan"><b>03</b> Training plan</a></nav>
    <div className="qp-bar">
      <p>{storageOk?"Your quest queue and last character stay in this browser. A skills lookup sends only your character name.":"Browser storage is unavailable. This plan will not be saved."}</p>
      <div><button type="button" onClick={()=>{set({...example, lastCharacter:model.lastCharacter, account:model.account, accountOverride:model.accountOverride,strategy:model.strategy,preferred:model.preferred});setFilter("");setQuestNotice("");setHideDone(false);setLookup({pending:false,message:""});}} disabled={lookup.pending||questPending}>Load example</button>{" "}
      <button type="button" onClick={()=>{if(window.confirm("Clear this browser’s quest plan, quest import, and remembered character?")) {set(initial);setFilter("");setCharacter("");setOfficialText("");setQuestNotice("");setHideDone(false);setLookup({pending:false,message:""});}}} disabled={lookup.pending||questPending}>Clear plan</button></div>
    </div>
    {model.account==="iron"&&<section className="qp-routes" aria-label="Ironman route packs">
      <div><p className="qp-kicker">IRONMAN ROUTE PACKS</p><h2>Prepare for the next stop</h2><p>These are quest-prep slices alongside the <a href="https://oldschool.runescape.wiki/w/Guide:Mootrius_Ironman_Guide">Mootrius Ironman Guide</a>, not a copy of the full route.</p></div>
      <div className="qp-route-actions">
        {completed.includes("crest")?<p className="qp-muted">Family Crest is complete. Chaos gauntlets prep is skipped.</p>:
          <a className="qp-route-link" href="#qp-gauntlet-travel" onClick={()=>{const route=document.getElementById("qp-gauntlet-travel");if(route instanceof HTMLDetailsElement) route.open=true;}}>Chaos gauntlets <small>{gauntlets.map(q=>q.name).join(" → ")}</small></a>}
        {!completed.includes("bone")&&<a className="qp-route-link" href="#qp-fossil" onClick={()=>{const route=document.getElementById("qp-fossil");if(route instanceof HTMLDetailsElement) route.open=true;}}>Fossil Island <small>Pickup route, prerequisites &amp; kudos</small></a>}
      </div>
      <TravelSettings profile={travel} settings={routeProfile.travel??{}} onUpdate={update=>updateRoute(p=>({...p,travel:update(p.travel??{})}))} />
      {!completed.includes("crest")&&<details className="qp-fossil" id="qp-gauntlet-travel">
        <summary>Chaos gauntlets: travel for remaining quests</summary>
        <p className="qp-muted">These are landing spots and walking directions. Use Quest Helper for quest steps and combat.</p>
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
    <div className="qp-columns">
      <section className="qp-panel" aria-labelledby="qp-quests">
        <p className="qp-kicker">02 / QUEST QUEUE</p><h2 id="qp-quests">Pick your quests</h2>
        {activeQuestImport&&<QuestJournal key={activeQuestImport.name+"-"+activeQuestImport.recorded+"-"+Boolean(activeQuestImport.rows)} snapshot={activeQuestImport} quests={quests} staged={queued} onPlan={id=>choose(id,"plan")} />}
        {activeQuestImport&&<h3 className="qp-catalog-heading">Planning catalog</h3>}
        {model.account==="main"&&<p className="qp-muted">Use RuneLite Quest Helper for the walkthrough. Imported quests have a Wiki link for requirements and items.</p>}
        <label className="qp-field">Find a catalog quest<input type="search" value={filter} onChange={e=>setFilter(e.target.value)} placeholder="e.g. Tower of Life" /></label>
        <div className="qp-queue-tools"><span>{completed.length} complete in catalog · {result.ordered.length} in plan</span><label><input type="checkbox" checked={hideDone} onChange={e=>setHideDone(e.target.checked)}/> Hide completed</label></div>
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
        <p className="qp-kicker">SKILL XP</p><h2 id="qp-skills">Enter your skills</h2>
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
    <QuestSupplies ordered={result.ordered} mode={model.account} packed={routeProfile.packed} onPack={pack} />
    <section className="qp-panel qp-result" aria-labelledby="qp-plan">
      <p className="qp-kicker">03 / TRAINING PLAN</p><h2 id="qp-plan">{model.strategy==="first"?"Train first, quest second":"Quest-by-quest training route"}</h2>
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

