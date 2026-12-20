import ExportPaths from "./ExportPaths.jsx";
import {useMemo,useState} from "react";
import {readLocalFile,readCombatExport,readBankExport,valueBank} from "../../lib/osrs-character-export.mjs";
import {routes,suggestedRoutes} from "../../data/osrs-ca-routes.mjs";
const fmt=new Intl.NumberFormat("en-US");
const date=iso=>new Intl.DateTimeFormat(undefined,{dateStyle:"medium",timeStyle:"short"}).format(new Date(iso));
const all=routes.map(x=>x.name);
export default function CharacterWorkbench({base}){
 const [combat,setCombat]=useState(null),[bank,setBank]=useState(null),[market,setMarket]=useState(null);
 const [caError,setCaError]=useState(""),[bankError,setBankError]=useState(""),[priceState,setPriceState]=useState("");
 const [readingCA,setReadingCA]=useState(false),[readingBank,setReadingBank]=useState(false);
 const [selected,setSelected]=useState(all),[filter,setFilter]=useState("all"),[query,setQuery]=useState(""),[show,setShow]=useState(40);
 const groups=useMemo(()=>combat?suggestedRoutes(combat.tasks,selected):[],[combat,selected]);
 const estimate=useMemo(()=>bank?valueBank(bank,market?.items):null,[bank,market]);
 const matched=estimate?.rows.filter(r=>(filter==="all" || (filter==="clues"&&r.clue) || (filter==="no-clue"&&!r.clue) || (filter==="unpriced"&&r.worth===null)) && r.name.toLowerCase().includes(query.trim().toLowerCase()))??[];
 async function loadCombat(e){
   const file=e.currentTarget.files?.[0];e.currentTarget.value="";if(!file)return;
   setReadingCA(true);setCaError("");
   try{setCombat(readCombatExport(await readLocalFile(file)));}
   catch(err){setCaError(err.message);}
   finally{setReadingCA(false);}
 }
 async function loadBank(e){
   const file=e.currentTarget.files?.[0];e.currentTarget.value="";if(!file)return;
   setReadingBank(true);setBankError("");
   try {
     setBank(readBankExport(await readLocalFile(file)));setShow(40);setFilter("all");setQuery("");
     if(!market) {
       setPriceState("Loading the public price snapshot…");
       try {
         const r=await fetch(base+"data/osrs/market.json",{signal:AbortSignal.timeout(8000),credentials:"omit"});
         if(!r.ok)throw Error();
         const data=await r.json();
         if(!data.items||!Number.isFinite(Date.parse(data.fetchedAt)))throw Error();
         setMarket(data);setPriceState("");
       }catch{setPriceState("Price data unavailable. Clue flags still work. Re-import the file to retry prices.");}
     }
   }catch(err){setBankError(err.message);}
   finally{setReadingBank(false);}
 }
 return <div className="cb">
   <p className="cb-privacy">In RuneLite, install <a href="https://github.com/runelite/plugin-hub/blob/master/plugins/character-export">Character Export</a> and use <strong>Sync Available</strong> and <strong>Open Folder</strong>. Choose only the files below. They stay in this tab and aren’t uploaded or saved by the site.</p>
   <ExportPaths />
   <section className="cb-panel" id="combat" aria-labelledby="combat-title">
    <div className="cb-head"><div><p className="eyebrow">01 / COMBAT</p><h2 id="combat-title">What should I tackle next?</h2></div>{combat&&<button type="button" onClick={()=>{setCombat(null);setCaError("");}}>Clear Combat Achievements</button>}</div>
    <p>Import <code>combat_achievements.json</code>. Get a shortlist of unfinished tasks you can combine into one trip. The starter pool covers six accessible activities, not the full game.</p>
    <label className="cb-field">Combat Achievements export<input type="file" accept=".json,application/json" disabled={readingCA} onChange={loadCombat}/></label>
    {caError&&<p className="cb-alert" role="alert">{caError}</p>}
    {combat&&<>
     <p className="cb-stat" aria-live="polite"><strong>{fmt.format(combat.points)} {combat.points===1?"point":"points"} in export</strong> · {combat.tasks.filter(t=>t.complete).length}/{combat.tasks.length} tasks complete · Captured {date(combat.recorded)}</p>
     <fieldset><legend>Show activities I can access or want to do</legend>
       <div className="cb-chips">{all.map(name=><label key={name}><input type="checkbox" checked={selected.includes(name)} onChange={()=>setSelected(a=>a.includes(name)?a.filter(x=>x!==name):[...a,name])}/>{name}</label>)}</div>
     </fieldset>
     {groups.length ? <div className="cb-grid">{groups.map((g,i)=><article className="cb-card" key={g.name}>
      <p className="cb-kicker">{i===0?"START HERE":`OPTION 0${i+1}`} · {g.available} pts available</p>
      <h3>{g.name}</h3><p>{g.prereq}</p>
      <ul>{g.next.map(t=><li key={t.id}><strong>{t.name} <span>+{t.points}</span></strong><small>{t.step}</small></li>)}</ul>
      <a href={g.source}>Task reference ↗</a>
     </article>)}</div>:<p>No unfinished reviewed tasks match these activities. Pick more activities or check the <a href="https://oldschool.runescape.wiki/w/Combat_Achievements/Tasks_by_boss">full task list</a>.</p>}
     <p className="cb-note">Ranked by points and estimated effort for the first few tasks. Check access and gear yourself; the export does not show partial kill-count progress.</p>
    </>}
   </section>
   <section className="cb-panel" id="bank" aria-labelledby="bank-title">
    <div className="cb-head"><div><p className="eyebrow">02 / BANK</p><h2 id="bank-title">Value and clue-item check</h2></div>{bank&&<button type="button" onClick={()=>{setBank(null);setBankError("");}}>Clear bank</button>}</div>
    <p>Open your bank in-game first, then choose <code>bank.json</code>. Get an estimated GE value and see which items are used for beginner emote clues.</p>
    <label className="cb-field">Bank export<input type="file" accept=".json,application/json" disabled={readingBank} onChange={loadBank}/></label>
    {bankError&&<p className="cb-alert" role="alert">{bankError}</p>}
    {bank&&estimate&&<>
      <p className="cb-stat" aria-live="polite"><strong>{market ? `${fmt.format(estimate.value)} gp estimated` : `${fmt.format(estimate.value)} gp in coins/tokens`}</strong> · {estimate.unpriced} unpriced · Captured {date(bank.recorded)}</p>
      <p className="cb-note">{priceState|| (market ? `Market snapshot: ${date(market.fetchedAt)}. Uses the most recent observed sell-side price as of the snapshot, before GE tax.` : "")} <a href="https://oldschool.runescape.wiki/w/RuneScape:Real-time_Prices">OSRS Wiki price data ↗</a> Market value is informational on Ironman.</p>
      <p className="cb-note">Clue check covers <a href="https://oldschool.runescape.wiki/w/Clue_scroll_(beginner)#Emote_clues">beginner emote items only</a>. No match does not mean an item is safe to sell or drop. Higher clues, Charlie tasks, quests, and STASH contents aren’t checked.</p>
      <div className="cb-tools">
       <label className="cb-field">Find an item<input type="search" value={query} placeholder="e.g. gold ring" onChange={e=>{setQuery(e.target.value);setShow(40);}}/></label>
       <label className="cb-field">Filter bank<select value={filter} onChange={e=>{setFilter(e.target.value);setShow(40);}}>
          <option value="all">All items</option><option value="clues">Beginner emote clues</option><option value="no-clue">No beginner emote match</option><option value="unpriced">Unpriced</option>
       </select></label>
      </div>
      <div className="cb-table" tabIndex={0} aria-label="Bank value table"><table>
        <thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Est. gp</th><th scope="col">Beginner emote clue</th></tr></thead>
        <tbody>{matched.slice(0,show).map(r=><tr key={r.id}><th scope="row">{r.name}</th><td>{fmt.format(r.quantity)}</td><td>{r.worth===null?"Unpriced":fmt.format(r.worth)}</td><td>{r.clue?<span className="cb-keep">Keep · {r.clue}</span>:"No match"}</td></tr>)}</tbody>
      </table></div>
      <p className="cb-note">{matched.length? `Showing ${Math.min(show,matched.length)} of ${matched.length} matching item types.`:"No matching items."}</p>
      {show<matched.length&&<button type="button" onClick={()=>setShow(n=>n+40)}>Show 40 more</button>}
    </>}
   </section>
 </div>;
}
