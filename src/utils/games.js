export const stats = {
  minutes: 'Minutes',
  points: 'Points',
  oreb: 'Off. rebounds',
  dreb: 'Def. rebounds',
  assists: 'Assists',
  steals: 'Steals',
  blocks: 'Blocks',
  turnovers: 'Turnovers',
  fouls: 'Fouls',
  fgm: 'FG made',
  fga: 'FG attempted',
  fg3m: '3PT made',
  fg3a: '3PT attempted',
  ftm: 'FT made',
  fta: 'FT attempted',
}

export const today = () => new Date().toLocaleDateString('sv-SE')
export const newId = () =>
  'g-' +
  (globalThis.crypto?.randomUUID?.() ||
    Date.now() + '-' + Math.random().toString(36).slice(2))
export const three = ({ x, y }) =>
  Math.abs(x - 250) > 220 || Math.hypot(x - 250, y - 52) > 237.5
export function split(shots) {
  const made = shots.filter((s) => s.made)
  return {
    fgm: made.length,
    fga: shots.length,
    fg3m: made.filter(three).length,
    fg3a: shots.filter(three).length,
  }
}
export function validate(g) {
  if (
    !['id', 'playerId', 'playerName', 'date', 'season', 'opponent'].every(
      (k) => typeof g[k] === 'string' && g[k].trim(),
    )
  )
    return 'Enter a player, date, season and opponent.'
  if (
    !/^[a-zA-Z0-9-]+$/.test(g.playerId) ||
    ['all', 'season', 'constructor', 'prototype'].includes(g.playerId) ||
    g.season === 'all'
  )
    return 'Invalid player or season.'
  if (
    !/^\d{4}-\d\d-\d\d$/.test(g.date) ||
    !Number.isFinite(Date.parse(g.date)) ||
    new Date(g.date).toISOString().slice(0, 10) !== g.date ||
    g.date > today()
  )
    return 'Choose a valid date through today.'
  if (!Object.keys(stats).every((k) => Number.isSafeInteger(g[k]) && g[k] >= 0))
    return 'Stats must be non-negative whole numbers.'
  const { fgm, fga, fg3m, fg3a, ftm, fta, shots = [] } = g
  if (fgm > fga || fg3m > fg3a || ftm > fta)
    return 'Makes cannot exceed attempts.'
  if (fg3m > fgm || fg3a - fg3m > fga - fgm)
    return 'Include all three-point makes and misses in field goals.'
  if ((fga || fta) && g.points !== 2 * fgm + fg3m + ftm)
    return 'Points must match the shooting totals.'
  if (
    !Array.isArray(shots) ||
    shots.some(
      (s) =>
        !Number.isFinite(s.x) ||
        s.x < 0 ||
        s.x > 500 ||
        !Number.isFinite(s.y) ||
        s.y < 0 ||
        s.y > 350 ||
        typeof s.made !== 'boolean',
    ) ||
    (shots.length && Object.entries(split(shots)).some(([k, v]) => g[k] !== v))
  )
    return 'Shot chart does not match field goals.'
}

export function restore(raw) {
  const data = JSON.parse(raw)
  if (
    data?.version !== 2 ||
    !Array.isArray(data.games) ||
    !data.games.length ||
    new Set(data.games.map((g) => g.id)).size !== data.games.length
  )
    throw Error('Invalid backup')
  for (const g of data.games) {
    const error = validate(g)
    if (error) throw Error(error)
  }
  return data.games
}
