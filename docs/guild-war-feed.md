# Epic Seven Guild War JSON

Read-only static JSON: `GET /api/v1/epicseven/guild-war.json`. No API key or query parameters. Paths in the payload are relative to the site's origin. The feed is rebuilt with the site from the same evidence entries as the character guides; this is not a live battle database.

- `attack` contains three full hero names. Use exact names to rule out shared heroes across two teams, then check roster availability and the two opposing defenses before suggesting a pair.
- `defense.complete` tells you whether all three defenders were identified. A partial defense is evidence of an observed attack, not an exact counter for any third defender.
- `recorded_win` is one replayed win, not a win-rate estimate. `tracked_matchup` is a dated community sample for that specific matchup, not a guarantee. `guideReviewedOn` dates the guide, not the individual battle. Links point to replays or exact reports.
- The feed intentionally leaves out speculation, unnamed trios, defense-only entries, and other PvP modes.
