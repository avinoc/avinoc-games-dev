# Ironman route progress

Use `makeRouteProgress` for new route steps and supply lists. A step's `done` rule should identify evidence, not display text. Use a completed quest for recipe/access gates, a loaded XP threshold for training, and an explicit character confirmation or recorded metric for actions RuneLite doesn't export. A later quest's in-progress state can prove earlier prerequisites only if the game checks those prerequisites before the quest starts.

Use the active matched quest import, not last-seen data from another character. Keep confirmations in the character's browser-local route profile and editable. No status or number means unknown, not complete or zero. A completed quest is not proof of inventory, a claimed reward, or museum kudos.

When adding a route, test an untouched account, a partly completed account, a completed route, and missing export fields. Test that marking a step complete removes the dependent prep, and that switching characters does not carry over manual confirmations.

Travel destinations live in `src/lib/osrs-route-travel.mjs`. Cover each unfinished stop with a no-tablet option. Attach a source, where to walk from the landing point, and any level, quest, diary, charge, or cooldown it needs. Never assume carried runes or charges, or that starting a quest proves a partial unlock (for example, fairy ring permission). Store confirmed unlocks per matched character, and keep walk-in or rune-free options visible before unconfirmed methods. Travel suggestions are not live pathfinding and do not know the player's current position.
