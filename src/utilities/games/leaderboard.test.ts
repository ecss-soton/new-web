import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  computeLeaderboard,
  GAME_LEADERBOARD_CONFIGS,
  normalizeGracePeriods,
  type ScoreRecord,
  type StreakGracePeriod,
} from './leaderboard'

const config = GAME_LEADERBOARD_CONFIGS.wordle
const grace: StreakGracePeriod[] = [{ from: '2026-12-13', to: '2026-12-21' }]

const record = (date: string, solved = true): ScoreRecord => ({
  userId: 'u1',
  displayName: 'Player',
  date,
  solved,
  value: 4,
})

const toRecord = (entry: string | [string, boolean]): ScoreRecord =>
  Array.isArray(entry) ? record(entry[0], entry[1]) : record(entry)

const streaks = (
  dates: Array<string | [string, boolean]>,
  today: string,
  periods: StreakGracePeriod[] = grace,
): { current: number; max: number; games: number } => {
  const records = dates.map(toRecord)
  const [row] = computeLeaderboard(records, config, today, periods)
  return { current: row.currentStreak, max: row.maxStreak, games: row.games }
}

test('without grace periods a missed day breaks the streak', () => {
  const result = streaks(['2026-12-11', '2026-12-12', '2026-12-22'], '2026-12-22', [])
  assert.deepEqual(result, { current: 1, max: 2, games: 3 })
})

test('streak bridges the grace period when solved the day before it', () => {
  const result = streaks(['2026-12-11', '2026-12-12', '2026-12-22'], '2026-12-22')
  assert.deepEqual(result, { current: 3, max: 3, games: 3 })
})

test('streak is kept while nobody has played yet during or right after the grace period', () => {
  const dates = ['2026-12-11', '2026-12-12']
  assert.equal(streaks(dates, '2026-12-21').current, 2)
  assert.equal(streaks(dates, '2026-12-22').current, 2)
  assert.equal(streaks(dates, '2026-12-23').current, 0)
})

test('grace does not apply if the day before the period was not solved or not played', () => {
  assert.equal(
    streaks(['2026-12-11', ['2026-12-12', false], '2026-12-22'], '2026-12-22').current,
    1,
  )
  assert.equal(streaks(['2026-12-11', '2026-12-22'], '2026-12-22').current, 1)
})

test('gaps that extend beyond the grace period still break the streak', () => {
  const result = streaks(['2026-12-12', '2026-12-23'], '2026-12-23')
  assert.deepEqual(result, { current: 1, max: 1, games: 2 })
})

test('plays inside the grace period are kept and gaps between them are forgiven', () => {
  const result = streaks(['2026-12-12', '2026-12-15', '2026-12-18', '2026-12-22'], '2026-12-22')
  assert.deepEqual(result, { current: 4, max: 4, games: 4 })
})

test('grace periods are merged and invalid ones dropped', () => {
  assert.deepEqual(
    normalizeGracePeriods([
      { from: '2026-12-15', to: '2026-12-20' },
      { from: '2026-12-13', to: '2026-12-16' },
      { from: '2026-12-21', to: '2026-12-22' },
      { from: 'nope', to: '2026-12-01' },
      { from: '2026-12-10', to: '2026-12-01' },
    ]),
    [{ from: '2026-12-13', to: '2026-12-22' }],
  )
})
