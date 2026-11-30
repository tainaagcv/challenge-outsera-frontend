import type { StudiosWithWinCount } from '../../api/schemas'

type Studio = StudiosWithWinCount['studios'][number]

/** D-06: vitórias decrescentes; em empate, nome em ordem alfabética. */
export function selectTopStudios(
  studios: readonly Studio[],
  limit = 3,
): Studio[] {
  return [...studios]
    .sort(
      (a, b) => b.winCount - a.winCount || a.name.localeCompare(b.name, 'en'),
    )
    .slice(0, limit)
}
