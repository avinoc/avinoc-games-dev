# Project Avinoc changelog

Staging can move independently. Publishing to production requires explicit owner approval for each release. Check linked commits for the exact changes.

## Unreleased · 2026-12-20

- Epic Seven: moved the Season 16 Ancient Inheritance primer out of the featured slot and into the archive without changing its URL. Fixed the attribution to Tristen Wulf's original tutorial and labeled the Nil skill ranks and the total Molagora cost separately.
- Discovery: added a generated canonical sitemap and production robots file. The staging robots file requests that crawlers not crawl the preview.
- CZN: left calendar download URLs intact, since the existing file contains the correct deadline.
- Escape from Tarkov: added a Ground Zero PvE extract checklist with five exit notes and a link to the existing map. It does not infer spawn groups, reuse server-derived data, or rehost artwork.
- Path of Exile 2: added a craft-or-buy calculator. Enter your own prices and odds; the probability is illustrative, not game or market data.
- Deferred: the full Tarkov map library and dated PoE2 mechanics guide. Don't assume community extracts or map art can be republished, or that example crafting inputs are current market facts.

- Verified before staging: 77 pages and 46 tests; calculator examples, extract selection/reset, archive attribution, search, sitemap and calendar on desktop and 375 px phone layouts.

## Production · 2026-12-20 · `36a3545`

- Published the redesigned workbench, OSRS planner and character tools, Epic Seven and CZN hubs, and the Nil and Dahlia builds. Preserved all old page URLs.
- Refreshed 4,306 OSRS market quotes and corrected the CZN Full Scale Offensive Season 6 note. Kept the previously deployed version for rollback.
- Built 74 pages, passed 43 checks, exercised key controls on phone and desktop, and confirmed the live pages, search assets, calendars and public OSRS data.
