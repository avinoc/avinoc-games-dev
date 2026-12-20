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
