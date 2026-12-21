import type { GlobalConfig } from 'payload/types'

import { GAME_LEADERBOARD_CONFIGS } from '../../utilities/games/leaderboard'
import { GAMES } from '../../utilities/games/registry'

const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const validateDayKey = (value: string | null | undefined): true | string =>
  value && DAY_KEY_PATTERN.test(value) ? true : 'Use the format YYYY-MM-DD.'

export const Games: GlobalConfig = {
  slug: 'games',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'disabledGames',
      type: 'select',
      hasMany: true,
      options: GAMES.map(game => ({
        label: game.title,
        value: game.slug,
      })),
      admin: {
        description:
          'Disabled games are hidden from /games, their pages return 404, and they are left out of the sitemap. Scores and leaderboard preferences are kept.',
      },
    },
    {
      name: 'streakGracePeriods',
      label: 'Streak grace periods',
      type: 'array',
      admin: {
        description:
          'Days in these periods (inclusive, UK dates) do not break a streak, e.g. after an outage. A player only keeps their streak if they solved on the day before the days they missed. Skipped days are not counted as streak days. Leaderboards and stats recalculate immediately.',
      },
      fields: [
        {
          name: 'game',
          type: 'select',
          required: true,
          defaultValue: 'wordle',
          options: Object.values(GAME_LEADERBOARD_CONFIGS).map(config => ({
            label: config.title,
            value: config.slug,
          })),
        },
        {
          type: 'row',
          fields: [
            {
              name: 'from',
              type: 'text',
              required: true,
              validate: validateDayKey,
              admin: { description: 'First forgiven day, YYYY-MM-DD.', width: '50%' },
            },
            {
              name: 'to',
              type: 'text',
              required: true,
              validate: validateDayKey,
              admin: { description: 'Last forgiven day, YYYY-MM-DD.', width: '50%' },
            },
          ],
        },
        {
          name: 'reason',
          type: 'text',
          admin: { description: 'Optional note for admins, e.g. "Site outage".' },
        },
      ],
    },
  ],
}
