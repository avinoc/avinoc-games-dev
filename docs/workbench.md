# Project Avinoc workbench

## Staging review

The existing `dev` workflow deploys the staging repository to dev.projectavinoc.com. Do not copy staging's `CNAME` files to production. The public workbench is not ready to ship until its owner has reviewed staging.

- Open the workbench; the first link should open the OSRS quest planner. Epic Seven, Chaos Zero Nightmare, and the existing archive URLs remain reachable.
- Load the example and check Construction: 1,054 training XP to level 10, 1,000 fixed reward XP, 1,300 lamp XP, and projected level 17.
- Mark X Marks the Spot completed; its 300 XP should disappear and Client of Kourend should stay planned.
- Try an empty queue, a custom quest, switching input modes, a refresh, and the mobile layout.
- Run `npm run test:osrs` and `npm run build`. The latter checks the planner arithmetic first.

## Data

The static catalog at `/api/v1/osrs/quests.json` is a versioned, partial, reviewed dataset, not a complete quest database or live feed. Add original structured facts with direct source links to `src/data/osrs-quests.json`. Update its review date after checking the affected entries. Item requirements, combat, and unsupported quest prerequisites are not calculated. Training assumes unboosted stats. The Construction GP estimate uses a user-supplied rate, and no character data leaves the browser.

Next candidates: verify and expand the catalog against an actual quest queue, add permitted and attributed price snapshots, and choose a concrete tool for one watchlist game. Avoid a scheduled feed or a server until there is a demonstrated need and reviewed deployment plan.
