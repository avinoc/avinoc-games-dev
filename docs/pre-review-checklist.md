# Before sharing staging for review

This applies to all new or revised pages, not just build cards.

1. **Compare to a real page on this site.** Use the relevant game hub and one related page as the baseline. Reuse their components, typography, spacing, colors, link and panel treatments. A reference from another site can inform the order of information, not replace the site’s look.
2. **Make the first screen answer one question.** Put the recommendation, next step, or action first. Cut repeat explanations and navigation. Keep assumptions that change the recommendation visible; cut everything else from short references rather than hiding it. Link to source material instead. Use disclosures only when the extra content is genuinely needed for a task.
3. **Open the rendered pages before sharing.** Compare actual screenshots against the baseline on desktop (about 1280 px) and a phone (about 390 px). View the initial state and one expanded or working state. Check hierarchy, wrapping, clipping, readability, whether the primary action is easy to find, and whether the illustration depicts the subject named on the page. Click the normal entry link and try key controls. A green build alone is not a visual review.
4. **Read the rendered copy as a player.** Keep recommendations, mechanics, build requirements, and evidence links. Keep checkpoint notes, review commentary, and internal reasoning off player-facing pages; put the actual feature changes in the changelog and review notes in the review handoff.
5. **Record the verification.** Run the build and relevant tests, then confirm the staging URLs after deploy. State what changed and what wasn't verified. Don't request Mark’s visual review while known scanability or styling issues remain. Never publish to production without explicit approval.

Character build cards also have a text budget and source checks in `npm run test:content`, which runs before `npm run build`. This is a guardrail, not a replacement for the rendered comparison.

**Epic Seven and Chaos Zero Nightmare:** Carry the games’ bright anime art direction into their hubs and build pages. Give the correct character illustration and game-specific color accents more prominence; keep the advice short and the layouts aligned. Compare both themes and phone layout.
