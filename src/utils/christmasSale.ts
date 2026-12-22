const START = Date.parse('2026-12-22T00:00:00Z');
const END = Date.parse('2027-02-01T00:00:00Z');
const MAX_TIMEOUT = 2_147_483_647;

/** Valid on a static site, even when users visit a cached page after the promotion. */
export function christmasSaleState(now = Date.now()) {
  const active = now >= START && now < END;
  const boundary = now < START ? START : END;
  return {
    active,
    nextCheckMs: now < END ? Math.min(boundary - now, MAX_TIMEOUT) : null,
  };
}
