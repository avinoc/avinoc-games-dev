# Project Avinoc workbench

## Staging review

The existing `dev` workflow deploys the staging repository to dev.projectavinoc.com. Do not copy staging's `CNAME` files to production. The public workbench is not ready to ship until its owner has reviewed staging.

- Open the workbench; the first link should open the OSRS quest planner. Epic Seven, Chaos Zero Nightmare, and the existing archive URLs remain reachable.
- Load the example and check Construction: 1,054 training XP to level 10, 1,000 fixed reward XP, 1,300 lamp XP, and projected level 17.
- Mark X Marks the Spot completed; its 300 XP should disappear and Client of Kourend should stay planned.
- Try an empty queue, a custom quest, switching input modes, a refresh, and the mobile layout.
- Run `npm run test:osrs` and `npm run build`. The latter checks the planner arithmetic first.

## Data

The static catalog at `/api/v1/osrs/quests.json` is a versioned, partial, reviewed dataset, not a complete quest database or live feed. Add original structured facts with direct source links to `src/data/osrs-quests.json`. Update its review date after checking the affected entries. Selected quest-supply lists include Main and Ironman acquisition instructions. Uncovered quest items and unsupported prerequisites require following the source guides. Route packs are independently written preparation aids linked to Mootrius’s guide, not reproductions of that guide. Training assumes unboosted stats. Automatic selectable XP goes to Construction on mains and Herblore on Ironmen. A manually chosen skill stays selected when account mode changes. The Construction GP estimate uses a user-supplied rate, and the plan stays in the browser. An explicit character lookup sends only the entered name to the documented Wise Old Man read endpoint. It never writes or starts tracking. The imported timestamp is displayed; official Jagex JSON can be pasted for accounts or updates that aren’t in the snapshot. No live proxy or credential storage is deployed.

Next candidates: verify and expand the catalog against an actual quest queue, add permitted and attributed price snapshots, and choose a concrete tool for one watchlist game. Avoid a scheduled feed or a server until there is a demonstrated need and reviewed deployment plan.

## Quest progress and event deadlines

The RuneLite Plugin Hub's Quest State Exporter writes a local quest-only JSON. The user chooses the file themselves and the OSRS planner reads it in the browser. Only completed quests that match the planner catalog (or a user-added quest) affect planning. Don't add direct reads of WikiSync endpoints, which the Wiki reserves for its own sites. Keep skill lookup and quest import clearly labeled.

CZN deadlines are reviewed records in `src/data/chaoszero/event-deadlines.ts`. Link each batch to its official notice; distinguish playing, submitting and claiming where the source does. Use an exact UTC time only if published. Maintenance-only dates must not generate clock countdowns or calendar reminders. Verify the dates again before publishing.

## Tools and video workflow

Build one tool that solves an actual play-session problem before adding a new game. Link to established sites for things they already do well. Verify the advice in-game against the current patch where practical; separate tested advice, first impressions, and historical material. Show sources and patch/date on the corresponding article or tool.

One verified tool or guide can support both a short tip and a longer faceless walkthrough. Start with an Ironman supply route: show one easy-to-miss item pickup in the Short, then walk through the route, requirements, and fallback sources in the longer video. Use original gameplay capture and narration or cleared media; link back to the planner and primary references.

## Character workbench staging

Character Export is the preferred opt-in RuneLite plugin for these tools. Its separate exports are processed locally. The quest planner asks for `quests.json` and `character.json` together from the same character folder because the quest file does not include a character name. The earlier single-file quest-only export remains supported. The combat shortlist ranks reviewed tasks that appear incomplete in the selected file, grouped by activity. It does not infer partial kill counts, equipment, or quest access.

Bank valuation joins against the public OSRS Wiki market snapshot in `public/data/osrs/market.json`. Run `node scripts/refresh-osrs-market.mjs` to refresh it before release; it requests the complete public price feed once, with no player data. No-price stacks are excluded, and the stated total uses observed sell prices before tax. Beginner emote clue flags use canonical IDs; no match is not a recommendation to dispose of an item.
