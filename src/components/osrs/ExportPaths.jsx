export default function ExportPaths({legacy=false}){
  return <details className="osrs-export-paths">
    <summary>Where RuneLite saves the files on Windows</summary>
    <p>Paste a path into File Explorer or the file picker. Replace <code>&lt;charactername&gt;</code> with your character folder.</p>
    <ul>
      <li>Character Export, character-first layout <code>{"%USERPROFILE%\\.runelite\\<charactername>\\character-exporter"}</code></li>
      <li>Character Export, plugin-first layout <code>{"%USERPROFILE%\\.runelite\\character-exporter\\<charactername>"}</code></li>
      {legacy&&<li>Quest State Exporter (single file) <code>{"%USERPROFILE%\\.runelite\\quest-state-exporter"}</code></li>}
    </ul>
  </details>;
}
