import { createContext, useContext, useState } from 'react'
import { restore } from '../utils/games'
const key = 'hoopstats.games.v2'
const StatsContext = createContext(null)
function load() {
  try {
    const existing = localStorage.getItem(key)
    // Sample rows in v1 had no ID. Manual entries always had one.
    const games =
      existing === null
        ? JSON.parse(localStorage.getItem('hoopstats.games.v1') || '[]').filter(
            (g) => g.id,
          )
        : JSON.parse(existing)
    if (!Array.isArray(games)) throw Error()
    return { games, existing }
  } catch {
    return {
      games: [],
      error:
        'Could not read your local records. Check browser storage and reload.',
    }
  }
}
export function StatsProvider({ children }) {
  const [state, set] = useState(load)
  const { games, error } = state
  const players = [
    ...new Map(
      games.map((g) => [g.playerId, { id: g.playerId, name: g.playerName }]),
    ).values(),
  ]
  function write(rows) {
    if (error) return false
    try {
      if (localStorage.getItem(key) !== state.existing) throw Error()
      const existing = JSON.stringify(rows)
      localStorage.setItem(key, existing)
      set({ games: rows, existing })
      return true
    } catch {
      alert(
        'Changes were not saved. Check storage space or reload if another tab changed your log.',
      )
      return false
    }
  }
  const saveGame = (g) => write([...games.filter((row) => row.id !== g.id), g])
  const removeGame = (id) =>
    confirm('Delete this game and its shot chart?') &&
    write(games.filter((g) => g.id !== id))
  function backup() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ version: 2, games })], {
        type: 'application/json',
      }),
    )
    a.download = 'hoopstats.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10000)
  }
  async function importGames(file) {
    if (!file) return false
    try {
      const rows = restore(await file.text())
      if (
        confirm(
          'Restore ' +
            rows.length +
            ' game records? This replaces your current log on this browser.',
        )
      )
        return write(rows)
    } catch {
      alert(
        'Could not read this backup. Check the game details and shooting totals. Your log is unchanged.',
      )
    }
    return false
  }
  return (
    <StatsContext.Provider
      value={{
        players,
        games,
        saveGame,
        removeGame,
        error,
        backup,
        importGames,
      }}
    >
      {children}
    </StatsContext.Provider>
  )
}
export const useStats = () => useContext(StatsContext)
