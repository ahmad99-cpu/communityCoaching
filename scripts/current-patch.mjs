/**
 * The current Dota patch, for the data scripts (build-counter-data.mjs, build-lane-data.mjs).
 *
 * Stratz is sometimes weeks late adding a new patch to its list (7.42 and 7.42a were still missing on
 * Dec 8, 2026, so every refresh mixed old- and new-patch games under the old name). PATCH_OVERRIDE
 * fills the gap: set it to the newest patch and when it came out (UTC). Whichever is newer, this or
 * Stratz's newest patch, is used, so once Stratz catches up (or lists a later patch) it wins by itself.
 */
export const PATCH_OVERRIDE = { name: "7.42a", releasedAt: "2026-11-24T23:39:00Z" };

/** The newest patch that is already out: { name, asOfDateTime } (seconds), from Stratz's gameVersions plus the override. */
export function latestPatch(gameVersions) {
  const now = Date.now() / 1000;
  const override = { name: PATCH_OVERRIDE.name, asOfDateTime: Date.parse(PATCH_OVERRIDE.releasedAt) / 1000 };
  return [...gameVersions, override].filter((v) => v.asOfDateTime <= now).sort((a, b) => b.asOfDateTime - a.asOfDateTime)[0];
}
