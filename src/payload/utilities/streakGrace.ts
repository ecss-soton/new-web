import type { Payload } from 'payload'

import type { StreakGracePeriod } from '../../utilities/games/leaderboard'

interface GracePeriodEntry {
  game?: string | null
  from?: string | null
  to?: string | null
}

/** Streak grace periods an admin configured for a game in the Games global. */
export const getStreakGracePeriods = async (
  payload: Payload,
  game: string,
): Promise<StreakGracePeriod[]> => {
  const settings = (await payload.findGlobal({
    slug: 'games',
    depth: 0,
    overrideAccess: true,
  })) as unknown as { streakGracePeriods?: GracePeriodEntry[] | null }

  const periods: StreakGracePeriod[] = []

  for (const entry of settings.streakGracePeriods ?? []) {
    if (entry.game === game && entry.from && entry.to) {
      periods.push({ from: entry.from, to: entry.to })
    }
  }

  return periods
}
